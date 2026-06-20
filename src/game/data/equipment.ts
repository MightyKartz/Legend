import type { ConsumableTemplate, EquipmentTemplate, ItemTemplate, MiscItemTemplate } from './types';

export const equipment: EquipmentTemplate[] = [
  { id: 'crude-knife', name: '粗制短刀', slot: 'weapon', quality: 'crude', level: 1, bonuses: { attackMin: 2, attackMax: 5 }, sellValue: 40, flavor: '边城铁匠随手打出的短刃。' },
  { id: 'fine-saber', name: '良品荒砂刀', slot: 'weapon', quality: 'fine', level: 2, bonuses: { attackMin: 5, attackMax: 10, accuracy: 0.03 }, sellValue: 150, flavor: '刀背留着赤砂淬火纹。' },
  { id: 'blackiron-axe', name: '玄铁裂土斧', slot: 'weapon', quality: 'blackIron', level: 4, bonuses: { attackMin: 10, attackMax: 18, critChance: 0.04 }, sellValue: 520, flavor: '斧刃有黑铁矿洞的冷光。' },
  { id: 'redpattern-halberd', name: '赤纹镇火戟', slot: 'weapon', quality: 'redPattern', level: 6, bonuses: { attackMin: 18, attackMax: 30, critChance: 0.07 }, sellValue: 1200, flavor: '玄火纹路在挥动时短暂亮起。' },
  { id: 'crude-coat', name: '粗布护衣', slot: 'armor', quality: 'crude', level: 1, bonuses: { defense: 2, maxHp: 10 }, sellValue: 35, flavor: '挡风多过挡刀。' },
  { id: 'fine-iron-vest', name: '良品铁片衣', slot: 'armor', quality: 'fine', level: 2, bonuses: { defense: 5, maxHp: 24 }, sellValue: 170, flavor: '铁片边缘还沾着赤土。' },
  { id: 'blackiron-armor', name: '玄铁矿甲', slot: 'armor', quality: 'blackIron', level: 5, bonuses: { defense: 10, maxHp: 46 }, sellValue: 680, flavor: '沉，但让人敢往矿洞深处走。' },
  { id: 'crude-cap', name: '粗皮头巾', slot: 'helmet', quality: 'crude', level: 1, bonuses: { defense: 1, accuracy: 0.01 }, sellValue: 28, flavor: '矿工常用的护头布。' },
  { id: 'fine-helm', name: '良品黑钉盔', slot: 'helmet', quality: 'fine', level: 3, bonuses: { defense: 4, maxHp: 12 }, sellValue: 160, flavor: '钉片排列得还算齐整。' },
  { id: 'blackiron-ring', name: '玄铁戒指', slot: 'ring', quality: 'blackIron', level: 4, bonuses: { attackMin: 3, attackMax: 6, accuracy: 0.02 }, sellValue: 440, flavor: '戴上后指节微微发冷。' },
  { id: 'fine-necklace', name: '良品火玉坠', slot: 'necklace', quality: 'fine', level: 3, bonuses: { maxHp: 26, critChance: 0.02 }, sellValue: 260, flavor: '火玉里像封着一粒余烬。' },
  { id: 'redpattern-necklace', name: '赤纹辟邪链', slot: 'necklace', quality: 'redPattern', level: 7, bonuses: { maxHp: 70, defense: 4, critChance: 0.04 }, sellValue: 1500, flavor: '链上刻着镇火符。' }
];

export const consumables: ConsumableTemplate[] = [
  { id: 'small-potion', name: '小瓶回血药', itemType: 'consumable', stackLimit: 99, sellValue: 8, effect: 'heal', amount: 60 },
  { id: 'return-scroll', name: '回城符', itemType: 'consumable', stackLimit: 20, sellValue: 15, effect: 'return-town', amount: 1 }
];

export const miscItems: MiscItemTemplate[] = [
  { id: 'wolf-fang', name: '荒狼牙', itemType: 'trash', stackLimit: 99, sellValue: 6 },
  { id: 'sand-shell', name: '沙虫壳', itemType: 'trash', stackLimit: 99, sellValue: 8 },
  { id: 'bone-chip', name: '腐骨片', itemType: 'trash', stackLimit: 99, sellValue: 9 },
  { id: 'black-ore', name: '黑铁矿', itemType: 'material', stackLimit: 99, sellValue: 18 },
  { id: 'venom-sac', name: '毒囊', itemType: 'trash', stackLimit: 99, sellValue: 16 }
];

export const itemTemplates: ItemTemplate[] = [...equipment, ...consumables, ...miscItems];

export const getItemTemplate = (id: string): ItemTemplate => {
  const item = itemTemplates.find((candidate) => candidate.id === id);
  if (!item) {
    throw new Error(`Unknown item: ${id}`);
  }
  return item;
};

export const isEquipment = (item: ItemTemplate): item is EquipmentTemplate => 'slot' in item;

