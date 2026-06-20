import type { NpcConfig, ShopConfig } from './types';

export const shops: ShopConfig[] = [
  {
    id: 'town-general',
    name: '杂货铺',
    itemIds: ['small-potion', 'return-scroll'],
    buyMultiplier: 1,
    sellMultiplier: 0.55
  },
  {
    id: 'town-smith',
    name: '铁匠铺',
    itemIds: ['crude-knife', 'crude-coat', 'crude-cap'],
    buyMultiplier: 1.15,
    sellMultiplier: 0.5
  }
];

export const npcs: NpcConfig[] = [
  { id: 'npc-general', name: '杂货商人·老铁', role: 'merchant', mapId: 'red-soil-town', position: { x: 535, y: 470 }, shopId: 'town-general' },
  { id: 'npc-smith', name: '铁匠铺·梁师傅', role: 'repair', mapId: 'red-soil-town', position: { x: 190, y: 710 }, shopId: 'town-smith' },
  { id: 'npc-storage', name: '仓库管事·阿箐', role: 'storage', mapId: 'red-soil-town', position: { x: 780, y: 530 } },
  { id: 'npc-guide', name: '边城引路人', role: 'guide', mapId: 'red-soil-town', position: { x: 1030, y: 780 } }
];

export const getShop = (id: string): ShopConfig => {
  const shop = shops.find((candidate) => candidate.id === id);
  if (!shop) {
    throw new Error(`Unknown shop: ${id}`);
  }
  return shop;
};

