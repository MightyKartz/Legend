import Phaser from 'phaser';
import { aiProfiles } from '../data/aiProfiles';
import { dialogueTemplates } from '../data/dialogueTemplates';
import { equipment, getItemTemplate, isEquipment } from '../data/equipment';
import { maps, getMap } from '../data/maps';
import { monsters, getMonster } from '../data/monsters';
import { npcs } from '../data/shops';
import type { EquipmentSlot, MapId, MonsterConfig, Position, Stats } from '../data/types';
import { resolveAttack } from '../systems/combatSystem';
import { rollLoot } from '../systems/lootSystem';
import { createSeededRng } from '../systems/rng';
import { createDomUi, type DomUi, type UiItem, type UiSnapshot } from '../ui/domUi';

interface RuntimeEntity {
  id: string;
  kind: 'player' | 'monster' | 'ai' | 'npc' | 'drop';
  name: string;
  mapId: MapId;
  position: Position;
  stats?: Stats;
  monsterId?: string;
  itemId?: string;
  quantity?: number;
  gold?: number;
  elite?: boolean;
  destination?: Position;
  nextAttackAt?: number;
  deadUntil?: number;
  label?: Phaser.GameObjects.Text;
  shape?: Phaser.GameObjects.Arc | Phaser.GameObjects.Rectangle;
}

interface InventoryStack {
  id: string;
  itemId: string;
  quantity: number;
}

const baseStats: Stats = {
  maxHp: 180,
  hp: 180,
  attackMin: 14,
  attackMax: 22,
  defense: 4,
  accuracy: 0.86,
  critChance: 0.07,
  moveSpeed: 185,
  attackIntervalMs: 820
};

export class GameScene extends Phaser.Scene {
  private ui?: DomUi;
  private currentMapId: MapId = 'red-soil-town';
  private player!: RuntimeEntity;
  private entities: RuntimeEntity[] = [];
  private graphicsGroup: Phaser.GameObjects.Group | undefined;
  private background?: Phaser.GameObjects.Image;
  private selectedId?: string;
  private inventoryOpen = true;
  private vendorOpen = false;
  private selectedItemId?: string;
  private pendingPickupId?: string;
  private rng = createSeededRng(20260620);
  private inventory: InventoryStack[] = [
    { id: 'stack-potion', itemId: 'small-potion', quantity: 23 },
    { id: 'stack-scroll', itemId: 'return-scroll', quantity: 3 },
    { id: 'stack-knife', itemId: 'crude-knife', quantity: 1 },
    { id: 'stack-coat', itemId: 'crude-coat', quantity: 1 },
    { id: 'stack-ore', itemId: 'black-ore', quantity: 3 }
  ];
  private equipped: Partial<Record<EquipmentSlot, string>> = {
    weapon: 'crude-knife',
    armor: 'crude-coat'
  };
  private gold = 58732;
  private level = 1;
  private xp = 0;
  private chatLines: UiSnapshot['chat'] = [];
  private nextWorldChatAt = 0;
  private lastUiUpdate = 0;

  constructor() {
    super('GameScene');
  }

  preload() {
    for (const map of maps) {
      this.load.image(map.id, map.backgroundAsset);
    }
    this.load.image('sprite-player', '/assets/sprites/player.png');
    this.load.image('sprite-ai', '/assets/sprites/ai.png');
    this.load.image('sprite-npc', '/assets/sprites/npc.png');
    this.load.image('sprite-monster', '/assets/sprites/monster.png');
    this.load.image('sprite-elite', '/assets/sprites/elite.png');
    this.load.image('sprite-drop-gold', '/assets/sprites/drop-gold.png');
    this.load.image('sprite-drop-item', '/assets/sprites/drop-item.png');
  }

  create() {
    const uiRoot = document.getElementById('ui-root');
    if (!uiRoot) {
      throw new Error('Missing #ui-root');
    }

    this.player = {
      id: 'player',
      kind: 'player',
      name: '孤影行者',
      mapId: 'red-soil-town',
      position: { ...getMap('red-soil-town').playerSpawn },
      stats: { ...baseStats }
    };

    this.ui = createDomUi(uiRoot, {
      onToggleInventory: () => {
        this.inventoryOpen = !this.inventoryOpen;
        this.pushUi();
      },
      onToggleVendor: () => {
        this.vendorOpen = !this.vendorOpen;
        this.pushUi();
      },
      onUsePotion: () => this.usePotion(),
      onReturnTown: () => this.returnTown(),
      onSelectItem: (itemId) => {
        this.selectedItemId = itemId;
        this.pushUi();
      },
      onEquipItem: (itemId) => this.equipItem(itemId),
      onSellItem: (itemId) => this.sellItem(itemId),
      onBuyPotion: () => this.buyPotion(),
      onRepair: () => this.addChat('系统', '装备已经修理完毕。', 'system')
    });

    this.input.keyboard?.on('keydown-I', () => {
      this.inventoryOpen = !this.inventoryOpen;
      this.pushUi();
    });
    this.input.keyboard?.on('keydown-C', () => {
      this.inventoryOpen = true;
      this.pushUi();
    });
    this.input.keyboard?.on('keydown-F1', () => this.usePotion());
    this.input.keyboard?.on('keydown-F4', () => this.returnTown());

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.event.target instanceof HTMLElement && pointer.event.target.closest('#ui-root')) {
        return;
      }
      this.handleWorldClick({ x: pointer.x, y: pointer.y });
    });

    this.addChat('系统', '欢迎来到赤土主城。先补药，再出城。', 'system');
    this.addChat('世界', '刀口老陈：收黑铁矿，价格好说。', 'world');
    this.addChat('世界', '阿青：荒原有人一起刷吗？', 'world');
    this.loadMap('red-soil-town', getMap('red-soil-town').playerSpawn);
  }

  update(time: number, delta: number) {
    this.moveEntity(this.player, delta);
    this.updateAi(delta);
    this.updateCombat(time);
    this.updateRespawns(time);
    this.resolvePendingPickup();
    this.checkMapTransitions();
    this.drawEntities();
    if (time >= this.nextWorldChatAt) {
      this.emitWorldChat(time);
    }
    if (time - this.lastUiUpdate > 120) {
      this.pushUi();
      this.lastUiUpdate = time;
    }
  }

  private loadMap(mapId: MapId, spawn: Position) {
    this.currentMapId = mapId;
    this.player.mapId = mapId;
    this.player.position = { ...spawn };
    this.player.destination = undefined;
    this.selectedId = undefined;
    this.vendorOpen = false;
    this.background?.destroy();
    this.background = this.add.image(720, 512, mapId).setDisplaySize(1440, 1024).setDepth(-10);
    this.graphicsGroup?.clear(true, true);
    this.graphicsGroup = this.add.group();
    this.entities = [this.player, ...this.createMapEntities(mapId)];
    this.addChat('系统', `进入 ${getMap(mapId).name}`, 'system');
    this.drawEntities();
    this.pushUi();
  }

  private createMapEntities(mapId: MapId): RuntimeEntity[] {
    const map = getMap(mapId);
    const monsterEntities = map.monsterSpawns.map((spawn) => {
      const monster = getMonster(spawn.monsterId);
      return this.createMonsterEntity(monster, spawn.position, spawn.id);
    });

    const npcEntities = npcs
      .filter((npc) => npc.mapId === mapId)
      .map<RuntimeEntity>((npc) => ({
        id: npc.id,
        kind: 'npc',
        name: npc.name,
        mapId,
        position: npc.position
      }));

    const aiEntities = aiProfiles
      .filter((profile) => profile.activeMapId === mapId || (mapId === 'red-soil-town' && aiProfiles.indexOf(profile) < 12))
      .slice(0, mapId === 'red-soil-town' ? 12 : 6)
      .map<RuntimeEntity>((profile) => ({
        id: profile.id,
        kind: 'ai',
        name: profile.name,
        mapId,
        position: { ...profile.position },
        destination: { ...profile.position }
      }));

    return [...monsterEntities, ...npcEntities, ...aiEntities];
  }

  private createMonsterEntity(monster: MonsterConfig, position: Position, spawnId: string): RuntimeEntity {
    return {
      id: `monster-${spawnId}`,
      kind: 'monster',
      name: monster.name,
      mapId: monster.mapIds[0],
      position: { ...position },
      stats: { ...monster.stats },
      monsterId: monster.id,
      elite: monster.elite,
      nextAttackAt: 0
    };
  }

  private handleWorldClick(position: Position) {
    const clickable = [...this.visibleEntities()]
      .filter((entity) => {
        if (entity.kind === 'monster') {
          return Boolean(entity.stats && entity.stats.hp > 0);
        }
        return entity.kind === 'drop' || entity.kind === 'npc';
      })
      .sort((a, b) => this.distance(a.position, position) - this.distance(b.position, position))[0];

    if (clickable && this.distance(clickable.position, position) < 46) {
      if (clickable.kind === 'monster' && clickable.stats && clickable.stats.hp > 0) {
        this.selectedId = clickable.id;
        this.player.destination = clickable.position;
        this.addChat('附近', `锁定 ${clickable.name}`, 'nearby');
      }
      if (clickable.kind === 'drop') {
        this.pickDrop(clickable);
      }
      if (clickable.kind === 'npc') {
        this.vendorOpen = true;
        this.addChat('附近', `${clickable.name}：补给好了再出门。`, 'nearby');
      }
      this.pushUi();
      return;
    }

    this.player.destination = this.clampToMap(position);
    this.selectedId = undefined;
  }

  private updateCombat(time: number) {
    const target = this.entities.find((entity) => entity.id === this.selectedId);
    if (!target?.stats || !this.player.stats || target.stats.hp <= 0) {
      return;
    }

    const distance = this.distance(this.player.position, target.position);
    if (distance > 105) {
      this.player.destination = target.position;
      return;
    }
    this.player.destination = undefined;

    if ((this.player.nextAttackAt ?? 0) <= time) {
      const attack = resolveAttack(
        { id: this.player.id, stats: this.player.stats },
        { id: target.id, stats: target.stats },
        this.rng
      );
      target.stats.hp = attack.defenderHpAfter;
      this.floatText(
        target.position,
        attack.hit ? `${attack.critical ? '暴击 ' : ''}-${attack.damage}` : '未命中',
        attack.critical ? '#ffdd64' : '#ffffff'
      );
      this.player.nextAttackAt = time + this.player.stats.attackIntervalMs;
      if (attack.defenderDefeated) {
        this.killMonster(target, time);
      }
    }

    if (this.currentMapId !== 'red-soil-town' && (target.nextAttackAt ?? 0) <= time && target.stats.hp > 0) {
      const attack = resolveAttack(
        { id: target.id, stats: target.stats },
        { id: this.player.id, stats: this.player.stats },
        this.rng
      );
      this.player.stats.hp = attack.defenderHpAfter;
      this.floatText(this.player.position, attack.hit ? `-${attack.damage}` : '闪避', '#ff8b6a');
      target.nextAttackAt = time + target.stats.attackIntervalMs;
      if (this.player.stats.hp <= 0) {
        this.addChat('系统', '你被打回了赤土主城，装备耐久下降。', 'system');
        this.player.stats.hp = Math.round(this.player.stats.maxHp * 0.65);
        this.loadMap('red-soil-town', getMap('red-soil-town').playerSpawn);
      }
    }
  }

  private killMonster(monster: RuntimeEntity, time: number) {
    const monsterConfig = monster.monsterId ? getMonster(monster.monsterId) : undefined;
    const gainedXp = monsterConfig?.xp ?? 10;
    this.xp += gainedXp;
    if (this.xp >= this.level * 100) {
      this.xp = this.xp - this.level * 100;
      this.level += 1;
      if (this.player.stats) {
        this.player.stats.maxHp += 18;
        this.player.stats.hp = this.player.stats.maxHp;
        this.player.stats.attackMin += 2;
        this.player.stats.attackMax += 3;
      }
      this.addChat('系统', `孤影行者 升到了 ${this.level} 级。`, 'system');
    }

    this.addChat('系统', `击败 ${monster.name}，获得 ${gainedXp} 经验。`, 'system');
    monster.deadUntil = time + 9000;
    this.spawnDrops(monster);
    this.selectedId = undefined;
  }

  private spawnDrops(monster: RuntimeEntity) {
    if (!monster.monsterId) {
      return;
    }
    const loot = rollLoot(monster.monsterId, this.rng);
    const drops: RuntimeEntity[] = [
      {
        id: `drop-gold-${Date.now()}`,
        kind: 'drop',
        name: `${loot.gold} 金币`,
        mapId: this.currentMapId,
        position: { x: monster.position.x + 24, y: monster.position.y + 10 },
        gold: loot.gold
      }
    ];
    loot.items.forEach((lootItem, index) => {
      const item = getItemTemplate(lootItem.itemId);
      drops.push({
        id: `drop-item-${Date.now()}-${index}`,
        kind: 'drop',
        name: lootItem.quantity > 1 ? `${item.name} x${lootItem.quantity}` : item.name,
        mapId: this.currentMapId,
        position: {
          x: monster.position.x - 28 + index * 18,
          y: monster.position.y + 18 + index * 6
        },
        itemId: lootItem.itemId,
        quantity: lootItem.quantity
      });
      this.addChat('系统', `掉落 ${item.name}。`, 'system');
    });
    this.entities.push(...drops);
  }

  private pickDrop(drop: RuntimeEntity) {
    if (this.distance(this.player.position, drop.position) > 86) {
      this.player.destination = drop.position;
      this.pendingPickupId = drop.id;
      return;
    }
    if (drop.gold) {
      this.gold += drop.gold;
      this.addChat('系统', `拾取 ${drop.gold} 金币。`, 'system');
    }
    if (drop.itemId) {
      this.addInventory(drop.itemId, drop.quantity ?? 1);
      this.selectedItemId = drop.itemId;
      this.addChat('系统', `拾取 ${getItemTemplate(drop.itemId).name}。`, 'system');
    }
    this.entities = this.entities.filter((entity) => entity.id !== drop.id);
    this.pendingPickupId = undefined;
  }

  private resolvePendingPickup() {
    if (!this.pendingPickupId) {
      return;
    }
    const drop = this.entities.find((entity) => entity.id === this.pendingPickupId);
    if (!drop || drop.kind !== 'drop') {
      this.pendingPickupId = undefined;
      return;
    }
    if (this.distance(this.player.position, drop.position) <= 86) {
      this.pickDrop(drop);
    }
  }

  private addInventory(itemId: string, quantity: number) {
    const item = getItemTemplate(itemId);
    if (!isEquipment(item)) {
      const stack = this.inventory.find((candidate) => candidate.itemId === itemId);
      if (stack) {
        stack.quantity += quantity;
        return;
      }
    }
    this.inventory.push({ id: `${itemId}-${Date.now()}-${Math.random()}`, itemId, quantity });
  }

  private equipItem(stackIdOrItemId: string) {
    const stack = this.inventory.find((candidate) => candidate.id === stackIdOrItemId || candidate.itemId === stackIdOrItemId);
    if (!stack) return;
    const item = getItemTemplate(stack.itemId);
    if (!isEquipment(item)) return;
    this.equipped[item.slot] = item.id;
    this.selectedItemId = stack.id;
    this.addChat('系统', `装备 ${item.name}。`, 'system');
    this.recalculateStats();
    this.pushUi();
  }

  private sellItem(stackIdOrItemId: string) {
    const stack = this.inventory.find((candidate) => candidate.id === stackIdOrItemId || candidate.itemId === stackIdOrItemId);
    if (!stack) return;
    const item = getItemTemplate(stack.itemId);
    this.gold += item.sellValue * stack.quantity;
    this.inventory = this.inventory.filter((candidate) => candidate.id !== stack.id);
    this.addChat('系统', `出售 ${item.name}，获得 ${item.sellValue * stack.quantity} 金币。`, 'system');
    this.selectedItemId = undefined;
    this.pushUi();
  }

  private buyPotion() {
    if (this.gold < 18) {
      this.addChat('系统', '金币不够。', 'system');
      return;
    }
    this.gold -= 18;
    this.addInventory('small-potion', 3);
    this.addChat('系统', '购买 3 瓶小瓶回血药。', 'system');
  }

  private usePotion() {
    const potion = this.inventory.find((item) => item.itemId === 'small-potion' && item.quantity > 0);
    if (!potion || !this.player.stats) {
      this.addChat('系统', '没有回血药。', 'system');
      return;
    }
    potion.quantity -= 1;
    if (potion.quantity <= 0) {
      this.inventory = this.inventory.filter((item) => item.id !== potion.id);
    }
    this.player.stats.hp = Math.min(this.player.stats.maxHp, this.player.stats.hp + 60);
    this.addChat('系统', '使用小瓶回血药。', 'system');
  }

  private returnTown() {
    const scroll = this.inventory.find((item) => item.itemId === 'return-scroll' && item.quantity > 0);
    if (!scroll && this.currentMapId !== 'red-soil-town') {
      this.addChat('系统', '没有回城符。', 'system');
      return;
    }
    if (scroll) {
      scroll.quantity -= 1;
      if (scroll.quantity <= 0) {
        this.inventory = this.inventory.filter((item) => item.id !== scroll.id);
      }
    }
    this.loadMap('red-soil-town', getMap('red-soil-town').playerSpawn);
  }

  private recalculateStats() {
    const hpBefore = this.player.stats?.hp ?? baseStats.hp;
    const stats = { ...baseStats };
    for (const itemId of Object.values(this.equipped)) {
      if (!itemId) continue;
      const item = getItemTemplate(itemId);
      if (!isEquipment(item)) continue;
      stats.maxHp += item.bonuses.maxHp ?? 0;
      stats.attackMin += item.bonuses.attackMin ?? 0;
      stats.attackMax += item.bonuses.attackMax ?? 0;
      stats.defense += item.bonuses.defense ?? 0;
      stats.accuracy += item.bonuses.accuracy ?? 0;
      stats.critChance += item.bonuses.critChance ?? 0;
      stats.moveSpeed += item.bonuses.moveSpeed ?? 0;
    }
    stats.hp = Math.min(stats.maxHp, hpBefore);
    this.player.stats = stats;
  }

  private updateAi(delta: number) {
    for (const ai of this.visibleEntities().filter((entity) => entity.kind === 'ai')) {
      if (!ai.destination || this.distance(ai.position, ai.destination) < 8) {
        if (Math.random() < 0.01) {
          ai.destination = this.clampToMap({
            x: ai.position.x + Phaser.Math.Between(-90, 90),
            y: ai.position.y + Phaser.Math.Between(-70, 70)
          });
        }
      }
      this.moveEntity(ai, delta, 42);
    }
  }

  private updateRespawns(time: number) {
    for (const monster of this.entities.filter((entity) => entity.kind === 'monster' && entity.deadUntil)) {
      if ((monster.deadUntil ?? 0) <= time && monster.monsterId) {
        const config = getMonster(monster.monsterId);
        monster.stats = { ...config.stats };
        monster.deadUntil = undefined;
      }
    }
  }

  private checkMapTransitions() {
    const map = getMap(this.currentMapId);
    for (const transition of map.transitions) {
      const { rect } = transition;
      if (
        this.player.position.x >= rect.x &&
        this.player.position.x <= rect.x + rect.width &&
        this.player.position.y >= rect.y &&
        this.player.position.y <= rect.y + rect.height
      ) {
        this.loadMap(transition.toMapId, transition.spawn);
        return;
      }
    }
  }

  private moveEntity(entity: RuntimeEntity, delta: number, speedOverride?: number) {
    if (!entity.destination) return;
    const speed = speedOverride ?? entity.stats?.moveSpeed ?? 120;
    const distance = this.distance(entity.position, entity.destination);
    if (distance < 3) {
      entity.destination = undefined;
      return;
    }
    const amount = Math.min(distance, (speed * delta) / 1000);
    const angle = Math.atan2(entity.destination.y - entity.position.y, entity.destination.x - entity.position.x);
    const next = {
      x: entity.position.x + Math.cos(angle) * amount,
      y: entity.position.y + Math.sin(angle) * amount
    };
    if (!this.isBlocked(next)) {
      entity.position = this.clampToMap(next);
    } else {
      entity.destination = undefined;
    }
  }

  private drawEntities() {
    this.graphicsGroup?.clear(true, true);
    this.graphicsGroup = this.add.group();
    for (const entity of this.visibleEntities()) {
      if (entity.kind === 'monster' && (!entity.stats || entity.stats.hp <= 0)) {
        continue;
      }
      const radius = entity.kind === 'drop' ? 8 : entity.kind === 'monster' && entity.elite ? 18 : 14;
      const sprite = this.add
        .image(entity.position.x, entity.position.y, this.spriteKey(entity))
        .setDepth(entity.position.y)
        .setDisplaySize(entity.kind === 'drop' ? 30 : entity.kind === 'monster' && entity.elite ? 58 : 48, entity.kind === 'drop' ? 30 : 60);
      if (entity.id === this.selectedId) {
        sprite.setTint(0xffe08a);
      }
      const labelText = entity.kind === 'drop' ? entity.name : `${entity.name}`;
      const label = this.add
        .text(entity.position.x, entity.position.y - radius - 22, labelText, {
          fontFamily: 'Noto Sans SC, Microsoft YaHei, sans-serif',
          fontSize: entity.kind === 'drop' ? '13px' : '14px',
          color: entity.kind === 'monster' ? '#f1d08a' : entity.kind === 'npc' ? '#ffe05d' : '#a4ff6d',
          stroke: '#000000',
          strokeThickness: 3,
          align: 'center'
        })
        .setOrigin(0.5);
      this.graphicsGroup.addMultiple([sprite, label]);
      if (entity.stats && entity.kind === 'monster') {
        const hpPercent = entity.stats.hp / entity.stats.maxHp;
        const barBack = this.add.rectangle(entity.position.x, entity.position.y - radius - 6, 44, 5, 0x140908);
        const bar = this.add.rectangle(entity.position.x - 22 + 22 * hpPercent, entity.position.y - radius - 6, 44 * hpPercent, 5, 0xc83a2a);
        this.graphicsGroup.addMultiple([barBack, bar]);
      }
    }
  }

  private visibleEntities(): RuntimeEntity[] {
    return this.entities.filter((entity) => entity.mapId === this.currentMapId);
  }

  private emitWorldChat(time: number) {
    const profile = aiProfiles[Math.floor(Math.random() * aiProfiles.length)];
    const template = dialogueTemplates[Math.floor(Math.random() * dialogueTemplates.length)];
    const item = equipment[Math.floor(Math.random() * equipment.length)];
    const map = getMap(this.currentMapId);
    const monster = monsters[Math.floor(Math.random() * monsters.length)];
    const text = template.text
      .replace('{name}', profile.name)
      .replace('{item}', item.name)
      .replace('{map}', map.name)
      .replace('{monster}', monster.name)
      .replace('{level}', String(this.level + 1));
    this.addChat(template.channel === 'system' ? '系统' : template.channel === 'nearby' ? '附近' : '世界', text, template.channel);
    this.nextWorldChatAt = time + Phaser.Math.Between(10000, 30000);
  }

  private addChat(channel: string, text: string, tone: UiSnapshot['chat'][number]['tone']) {
    this.chatLines.push({ channel, text, tone });
    this.chatLines = this.chatLines.slice(-30);
    this.pushUi();
  }

  private pushUi() {
    if (!this.ui || !this.player.stats) return;
    this.ui.update(this.snapshot());
  }

  private snapshot(): UiSnapshot {
    const map = getMap(this.currentMapId);
    const target = this.entities.find((entity) => entity.id === this.selectedId);
    const targetHpPercent = target?.stats ? Math.round((target.stats.hp / target.stats.maxHp) * 100) : 100;
    const inventory = this.inventory.map((stack) => this.toUiItem(stack));
    const equipped = Object.fromEntries(
      Object.entries(this.equipped).map(([slot, itemId]) => {
        const stack: InventoryStack = { id: itemId, itemId, quantity: 1 };
        return [slot, this.toUiItem(stack)];
      })
    ) as Partial<Record<EquipmentSlot, UiItem>>;

    return {
      playerName: this.player.name,
      level: this.level,
      hp: this.player.stats?.hp ?? 0,
      maxHp: this.player.stats?.maxHp ?? 1,
      xpPercent: Math.round((this.xp / (this.level * 100)) * 100),
      gold: this.gold,
      mapId: this.currentMapId,
      mapName: map.name,
      targetName: target?.name ?? '杂货商人·老铁',
      targetHpPercent,
      zoneSafety: map.safeZone ? '安全区' : '危险区',
      position: `${Math.round(this.player.position.x)}, ${Math.round(this.player.position.y)}`,
      inventoryOpen: this.inventoryOpen,
      vendorOpen: this.vendorOpen,
      selectedItemId: this.selectedItemId,
      inventory,
      equipped,
      chat: this.chatLines,
      hotbar: [
        { key: 'F1', label: '回血药', count: this.countItem('small-potion'), cooldown: 0 },
        { key: 'F2', label: '回城符', count: this.countItem('return-scroll'), cooldown: 0 },
        { key: 'F3', label: '火符', count: 12, cooldown: 0 },
        { key: 'F4', label: '烈斩', count: 1, cooldown: 0 },
        { key: 'F5', label: '整理', count: 1, cooldown: 0 },
        { key: 'F6', label: '交易', count: 1, cooldown: 0 }
      ],
      nearbyNames: this.visibleEntities()
        .filter((entity) => entity.kind === 'ai' || entity.kind === 'npc')
        .map((entity) => entity.name)
    };
  }

  private toUiItem(stack: InventoryStack): UiItem {
    const item = getItemTemplate(stack.itemId);
    const quality = isEquipment(item) ? item.quality : 'crude';
    const stats = isEquipment(item)
      ? Object.entries(item.bonuses).map(([key, value]) => `${this.statLabel(key)} +${value}`)
      : [item.itemType === 'consumable' ? '可使用' : '可出售'];
    return {
      id: stack.id,
      name: item.name,
      quality,
      slot: isEquipment(item) ? item.slot : undefined,
      quantity: stack.quantity,
      stats,
      sellValue: item.sellValue * stack.quantity
    };
  }

  private countItem(itemId: string): number {
    return this.inventory.filter((item) => item.itemId === itemId).reduce((sum, item) => sum + item.quantity, 0);
  }

  private statLabel(key: string): string {
    const labels: Record<string, string> = {
      maxHp: '生命',
      attackMin: '最小攻击',
      attackMax: '最大攻击',
      defense: '防御',
      accuracy: '命中',
      critChance: '暴击',
      moveSpeed: '移速'
    };
    return labels[key] ?? key;
  }

  private spriteKey(entity: RuntimeEntity): string {
    if (entity.kind === 'player') return 'sprite-player';
    if (entity.kind === 'monster') return entity.elite ? 'sprite-elite' : 'sprite-monster';
    if (entity.kind === 'npc') return 'sprite-npc';
    if (entity.kind === 'drop') return entity.gold ? 'sprite-drop-gold' : 'sprite-drop-item';
    return 'sprite-ai';
  }

  private floatText(position: Position, text: string, color: string) {
    const label = this.add
      .text(position.x, position.y - 46, text, {
        fontFamily: 'Noto Sans SC, Microsoft YaHei, sans-serif',
        fontSize: '18px',
        color,
        stroke: '#000000',
        strokeThickness: 4
      })
      .setOrigin(0.5);
    this.tweens.add({
      targets: label,
      y: label.y - 42,
      alpha: 0,
      duration: 780,
      onComplete: () => label.destroy()
    });
  }

  private isBlocked(position: Position): boolean {
    return getMap(this.currentMapId).blocked.some(
      (rect) =>
        position.x >= rect.x &&
        position.x <= rect.x + rect.width &&
        position.y >= rect.y &&
        position.y <= rect.y + rect.height
    );
  }

  private clampToMap(position: Position): Position {
    const bounds = getMap(this.currentMapId).bounds;
    return {
      x: Phaser.Math.Clamp(position.x, bounds.x + 22, bounds.x + bounds.width - 22),
      y: Phaser.Math.Clamp(position.y, bounds.y + 22, bounds.y + bounds.height - 22)
    };
  }

  private distance(a: Position, b: Position): number {
    return Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
  }
}
