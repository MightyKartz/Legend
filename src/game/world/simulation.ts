import { aiProfiles } from '../data/aiProfiles';
import { getItemTemplate } from '../data/equipment';
import { getMap, maps } from '../data/maps';
import { getMonster } from '../data/monsters';
import { npcs } from '../data/shops';
import type { MapConfig, MapId, MapTransition, Position } from '../data/types';
import { addItem, createInventory } from '../systems/inventorySystem';
import { containsPoint, getMovementBlockReason, type MovementBlockReason } from './collision';
import type {
  AiPlayerEntity,
  DropEntity,
  InventoryStack,
  MonsterEntity,
  NpcEntity,
  PlayerEntity,
  WorldEntity
} from './entities';

export interface WorldSimulation {
  maps: MapConfig[];
  entities: WorldEntity[];
  playerId: string;
  currentMapId: MapId;
  nextEntityId: number;
}

export interface CreateWorldSimulationOptions {
  playerName?: string;
  nowMs?: number;
  visibleTownAiCount?: number;
}

export interface MovementResult {
  moved: boolean;
  position: Position;
  reason?: MovementBlockReason | 'missing-entity';
}

export interface CreateGroundDropOptions {
  itemId?: string;
  quantity?: number;
  gold?: number;
  mapId: MapId;
  position: Position;
  ownerId?: string;
  createdAtMs?: number;
}

export interface PickupResult {
  pickedUp: boolean;
  reason?: 'missing-player' | 'missing-drop' | 'wrong-map' | 'too-far';
  itemId?: string;
  quantity?: number;
  gold?: number;
  pickedAtMs?: number;
}

const DEFAULT_PLAYER_ID = 'player-local';
const DEFAULT_TOWN_AI_VISIBLE = 8;
const PICKUP_RADIUS = 48;

export const createWorldSimulation = (options: CreateWorldSimulationOptions = {}): WorldSimulation => {
  const nowMs = options.nowMs ?? 0;
  const town = getMap('red-soil-town');
  const player: PlayerEntity = {
    id: DEFAULT_PLAYER_ID,
    type: 'player',
    name: options.playerName ?? '赤土新客',
    mapId: town.id,
    position: { ...town.playerSpawn },
    radius: 18,
    faction: 'player',
    visible: true,
    createdAtMs: nowMs,
    inventory: [],
    gold: 0
  };

  const npcEntities = npcs.map<NpcEntity>((npc) => ({
    id: npc.id,
    type: 'npc',
    name: npc.name,
    mapId: npc.mapId,
    position: { ...npc.position },
    radius: 18,
    faction: 'neutral',
    visible: true,
    createdAtMs: nowMs,
    npcId: npc.id,
    role: npc.role,
    shopId: npc.shopId
  }));

  const visibleTownNpcCount = npcEntities.filter((npc) => npc.mapId === town.id && npc.visible).length;
  const maxVisibleTownAiCount = Math.max(0, 12 - visibleTownNpcCount);
  const visibleTownAiCount = Math.max(
    0,
    Math.min(options.visibleTownAiCount ?? DEFAULT_TOWN_AI_VISIBLE, maxVisibleTownAiCount)
  );
  let townAiSeen = 0;
  const aiEntities = aiProfiles.map<AiPlayerEntity>((profile) => {
    const isTownAi = profile.activeMapId === 'red-soil-town';
    const visible = !isTownAi || townAiSeen < visibleTownAiCount;
    if (isTownAi) {
      townAiSeen += 1;
    }

    return {
      id: profile.id,
      type: 'ai-player',
      name: profile.name,
      mapId: profile.activeMapId,
      position: { ...profile.position },
      radius: 17,
      faction: 'player',
      visible,
      createdAtMs: nowMs,
      aiProfileId: profile.id,
      state: profile.preferredState,
      preferredState: profile.preferredState,
      tone: profile.tone,
      lines: [...profile.lines]
    };
  });

  const monsterEntities = maps.flatMap((map) =>
    map.monsterSpawns.map<MonsterEntity>((spawn) => {
      const monster = getMonster(spawn.monsterId);

      return {
        id: `monster-${spawn.id}`,
        type: 'monster',
        name: monster.name,
        mapId: map.id,
        position: { ...spawn.position },
        radius: monster.elite ? 24 : 20,
        faction: 'monster',
        visible: true,
        createdAtMs: nowMs,
        monsterId: monster.id,
        level: monster.level,
        stats: { ...monster.stats },
        xp: monster.xp,
        dropTableId: monster.dropTableId,
        elite: monster.elite,
        spawnId: spawn.id
      };
    })
  );

  return {
    maps: [...maps],
    entities: [player, ...npcEntities, ...aiEntities, ...monsterEntities],
    playerId: player.id,
    currentMapId: town.id,
    nextEntityId: 1
  };
};

export const getEntity = (world: WorldSimulation, entityId: string): WorldEntity | undefined =>
  world.entities.find((entity) => entity.id === entityId);

export const getPlayer = (world: WorldSimulation): PlayerEntity => {
  const player = getEntity(world, world.playerId);
  if (!player || player.type !== 'player') {
    throw new Error('World has no local player entity');
  }
  return player;
};

export const getVisibleEntities = (world: WorldSimulation, mapId: MapId): WorldEntity[] =>
  world.entities.filter((entity) => entity.mapId === mapId && entity.visible);

export const moveEntity = (world: WorldSimulation, entityId: string, target: Position): MovementResult => {
  const entity = getEntity(world, entityId);
  if (!entity) {
    return { moved: false, reason: 'missing-entity', position: { ...target } };
  }

  const map = getMap(entity.mapId);
  const reason = getMovementBlockReason(map, target, entity.radius);
  if (reason) {
    return { moved: false, reason, position: { ...entity.position } };
  }

  entity.position = { ...target };
  return { moved: true, position: { ...entity.position } };
};

export const transitionEntity = (
  world: WorldSimulation,
  entityId: string,
  position: Position = getEntity(world, entityId)?.position ?? { x: 0, y: 0 }
): MapTransition | undefined => {
  const entity = getEntity(world, entityId);
  if (!entity) {
    return undefined;
  }

  const map = getMap(entity.mapId);
  const transition = map.transitions.find((candidate) => containsPoint(candidate.rect, position));
  if (!transition) {
    return undefined;
  }

  entity.mapId = transition.toMapId;
  entity.position = { ...transition.spawn };

  if (entity.type === 'player') {
    world.currentMapId = transition.toMapId;
  }

  return transition;
};

export const createGroundDrop = (world: WorldSimulation, options: CreateGroundDropOptions): DropEntity => {
  const item = options.itemId ? getItemTemplate(options.itemId) : undefined;
  const drop: DropEntity = {
    id: `drop-${world.nextEntityId}`,
    type: 'drop',
    name: item?.name ?? '金币',
    mapId: options.mapId,
    position: { ...options.position },
    radius: 12,
    faction: 'neutral',
    visible: true,
    createdAtMs: options.createdAtMs ?? 0,
    itemId: options.itemId,
    itemName: item?.name ?? '金币',
    quantity: options.quantity ?? (options.itemId ? 1 : 0),
    gold: options.gold ?? 0,
    ownerId: options.ownerId
  };

  world.nextEntityId += 1;
  world.entities.push(drop);
  return drop;
};

export const pickupGroundDrop = (
  world: WorldSimulation,
  playerId: string,
  dropId: string,
  options: { nowMs?: number; pickupRadius?: number } = {}
): PickupResult => {
  const player = getEntity(world, playerId);
  if (!player || player.type !== 'player') {
    return { pickedUp: false, reason: 'missing-player' };
  }

  const drop = getEntity(world, dropId);
  if (!drop || drop.type !== 'drop') {
    return { pickedUp: false, reason: 'missing-drop' };
  }

  if (player.mapId !== drop.mapId) {
    return { pickedUp: false, reason: 'wrong-map' };
  }

  const pickupRadius = options.pickupRadius ?? PICKUP_RADIUS;
  if (distanceBetween(player.position, drop.position) > pickupRadius) {
    return { pickedUp: false, reason: 'too-far' };
  }

  if (drop.itemId && drop.quantity > 0) {
    addInventoryStack(player.inventory, { itemId: drop.itemId, quantity: drop.quantity });
  }
  player.gold += drop.gold;
  world.entities = world.entities.filter((entity) => entity.id !== drop.id);

  return {
    pickedUp: true,
    itemId: drop.itemId,
    quantity: drop.quantity,
    gold: drop.gold,
    pickedAtMs: options.nowMs ?? 0
  };
};

const addInventoryStack = (inventory: InventoryStack[], stack: InventoryStack): void => {
  const updated = addItem(createInventory({ slots: inventory }), stack.itemId, stack.quantity);
  inventory.splice(0, inventory.length, ...updated.slots.map((slot) => ({ ...slot })));
};

const distanceBetween = (a: Position, b: Position): number => Math.hypot(a.x - b.x, a.y - b.y);
