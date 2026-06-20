export type MapId = 'red-soil-town' | 'outer-wastes' | 'black-iron-mine';
export type EntityType = 'player' | 'monster' | 'ai-player' | 'npc' | 'drop';
export type Faction = 'player' | 'neutral' | 'monster';
export type EquipmentSlot = 'weapon' | 'armor' | 'helmet' | 'ring' | 'necklace';
export type ItemQuality = 'crude' | 'fine' | 'blackIron' | 'redPattern';
export type ItemType = 'equipment' | 'consumable' | 'trash' | 'material';
export type AiState =
  | 'town-wander'
  | 'idle'
  | 'stall'
  | 'farm'
  | 'return-supply'
  | 'approach-player'
  | 'contest-monster'
  | 'party-invite'
  | 'world-chat';

export interface Position {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Stats {
  maxHp: number;
  hp: number;
  attackMin: number;
  attackMax: number;
  defense: number;
  accuracy: number;
  critChance: number;
  moveSpeed: number;
  attackIntervalMs: number;
}

export interface StatBonus {
  maxHp?: number;
  attackMin?: number;
  attackMax?: number;
  defense?: number;
  accuracy?: number;
  critChance?: number;
  moveSpeed?: number;
}

export interface MapTransition {
  id: string;
  label: string;
  rect: Rect;
  toMapId: MapId;
  spawn: Position;
}

export interface SpawnPoint {
  id: string;
  monsterId: string;
  position: Position;
  radius: number;
}

export interface MapConfig {
  id: MapId;
  name: string;
  safeZone: boolean;
  backgroundAsset: string;
  playerSpawn: Position;
  bounds: Rect;
  blocked: Rect[];
  transitions: MapTransition[];
  monsterSpawns: SpawnPoint[];
}

export interface MonsterConfig {
  id: string;
  name: string;
  mapIds: MapId[];
  level: number;
  stats: Stats;
  xp: number;
  dropTableId: string;
  elite: boolean;
}

export interface EquipmentTemplate {
  id: string;
  name: string;
  slot: EquipmentSlot;
  quality: ItemQuality;
  level: number;
  bonuses: StatBonus;
  sellValue: number;
  flavor: string;
}

export interface ConsumableTemplate {
  id: string;
  name: string;
  itemType: 'consumable';
  stackLimit: number;
  sellValue: number;
  effect: 'heal' | 'return-town';
  amount: number;
}

export interface MiscItemTemplate {
  id: string;
  name: string;
  itemType: 'trash' | 'material';
  stackLimit: number;
  sellValue: number;
}

export type ItemTemplate = EquipmentTemplate | ConsumableTemplate | MiscItemTemplate;

export interface DropEntry {
  itemId: string;
  chance: number;
  min: number;
  max: number;
}

export interface DropTable {
  id: string;
  goldMin: number;
  goldMax: number;
  entries: DropEntry[];
}

export interface NpcConfig {
  id: string;
  name: string;
  role: 'merchant' | 'repair' | 'storage' | 'guide';
  mapId: MapId;
  position: Position;
  shopId?: string;
}

export interface ShopConfig {
  id: string;
  name: string;
  itemIds: string[];
  buyMultiplier: number;
  sellMultiplier: number;
}

export interface AiProfile {
  id: string;
  name: string;
  tone: string;
  preferredState: AiState;
  activeMapId: MapId;
  position: Position;
  lines: string[];
}

export interface DialogueTemplate {
  id: string;
  channel: 'world' | 'nearby' | 'system';
  text: string;
}

