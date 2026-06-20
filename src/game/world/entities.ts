import type {
  AiState,
  EntityType,
  Faction,
  MapId,
  NpcConfig,
  Position,
  Stats
} from '../data/types';

export interface InventoryStack {
  itemId: string;
  quantity: number;
}

interface BaseWorldEntity {
  id: string;
  type: EntityType;
  name: string;
  mapId: MapId;
  position: Position;
  radius: number;
  faction: Faction;
  visible: boolean;
  createdAtMs: number;
}

export interface PlayerEntity extends BaseWorldEntity {
  type: 'player';
  faction: 'player';
  inventory: InventoryStack[];
  gold: number;
}

export interface MonsterEntity extends BaseWorldEntity {
  type: 'monster';
  faction: 'monster';
  monsterId: string;
  level: number;
  stats: Stats;
  xp: number;
  dropTableId: string;
  elite: boolean;
  spawnId: string;
}

export interface AiPlayerEntity extends BaseWorldEntity {
  type: 'ai-player';
  faction: 'player';
  aiProfileId: string;
  state: AiState;
  preferredState: AiState;
  tone: string;
  lines: string[];
}

export interface NpcEntity extends BaseWorldEntity {
  type: 'npc';
  faction: 'neutral';
  npcId: string;
  role: NpcConfig['role'];
  shopId?: string;
}

export interface DropEntity extends BaseWorldEntity {
  type: 'drop';
  faction: 'neutral';
  itemId?: string;
  itemName: string;
  quantity: number;
  gold: number;
  ownerId?: string;
}

export type WorldEntity = PlayerEntity | MonsterEntity | AiPlayerEntity | NpcEntity | DropEntity;

