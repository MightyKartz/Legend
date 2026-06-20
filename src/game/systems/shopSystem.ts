import { getItemTemplate } from '../data/equipment';
import { getShop } from '../data/shops';
import type { EquipmentSlot } from '../data/types';
import { addItem, removeItem } from './inventorySystem';
import type { InventoryState } from './inventorySystem';

export type ShopPriceMode = 'buy' | 'sell';

export interface ShopTransactionResult {
  inventory: InventoryState;
  goldSpent?: number;
  goldGained?: number;
}

export interface DurabilityState {
  current: number;
  max: number;
}

export type EquipmentDurability = Partial<Record<EquipmentSlot, DurabilityState>>;

export interface RepairOptions {
  costPerPoint?: number;
}

export interface RepairResult {
  inventory: InventoryState;
  durability: EquipmentDurability;
  repairCost: number;
}

const assertPositiveQuantity = (quantity: number): void => {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error(`Quantity must be a positive integer: ${quantity}`);
  }
};

export const getShopPrice = (
  shopId: string,
  itemId: string,
  mode: ShopPriceMode
): number => {
  const shop = getShop(shopId);
  const template = getItemTemplate(itemId);

  if (mode === 'buy') {
    if (!shop.itemIds.includes(itemId)) {
      throw new Error(`${itemId} is not sold by ${shopId}`);
    }

    return Math.ceil(template.sellValue * shop.buyMultiplier);
  }

  return Math.floor(template.sellValue * shop.sellMultiplier);
};

export const buyItem = (
  inventory: InventoryState,
  shopId: string,
  itemId: string,
  quantity = 1
): Required<Pick<ShopTransactionResult, 'inventory' | 'goldSpent'>> => {
  assertPositiveQuantity(quantity);

  const goldSpent = getShopPrice(shopId, itemId, 'buy') * quantity;

  if (inventory.gold < goldSpent) {
    throw new Error(`Not enough gold to buy ${quantity} ${itemId}`);
  }

  const withItem = addItem(inventory, itemId, quantity);

  return {
    inventory: { ...withItem, gold: inventory.gold - goldSpent },
    goldSpent
  };
};

export const sellItemToShop = (
  inventory: InventoryState,
  shopId: string,
  itemId: string,
  quantity = 1
): Required<Pick<ShopTransactionResult, 'inventory' | 'goldGained'>> => {
  assertPositiveQuantity(quantity);

  const goldGained = getShopPrice(shopId, itemId, 'sell') * quantity;
  const withoutItem = removeItem(inventory, itemId, quantity);

  return {
    inventory: { ...withoutItem, gold: withoutItem.gold + goldGained },
    goldGained
  };
};

export const repairAll = (
  inventory: InventoryState,
  durability: EquipmentDurability,
  options: RepairOptions = {}
): RepairResult => {
  const costPerPoint = options.costPerPoint ?? 1;
  let missingDurability = 0;
  const repairedEntries = Object.entries(durability).map(([slot, value]) => {
    const current = Math.max(0, Math.min(value.current, value.max));
    const max = Math.max(0, value.max);
    const missing = Math.max(0, max - current);
    missingDurability += missing;

    return [slot, { current: max, max }] as const;
  });
  const repairCost = missingDurability * costPerPoint;

  if (inventory.gold < repairCost) {
    throw new Error(`Not enough gold to repair equipment`);
  }

  return {
    inventory: { ...inventory, gold: inventory.gold - repairCost },
    durability: Object.fromEntries(repairedEntries) as EquipmentDurability,
    repairCost
  };
};
