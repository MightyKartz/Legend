import { getItemTemplate, isEquipment } from '../data/equipment';
import type { EquipmentSlot } from '../data/types';

export interface InventorySlot {
  itemId: string;
  quantity: number;
}

export type EquipmentLoadout = Partial<Record<EquipmentSlot, string>>;

export interface InventoryState {
  gold: number;
  slots: InventorySlot[];
  equipment: EquipmentLoadout;
  maxSlots: number;
}

export interface CreateInventoryOptions {
  gold?: number;
  slots?: InventorySlot[];
  equipment?: EquipmentLoadout;
  maxSlots?: number;
}

export interface EquipResult {
  inventory: InventoryState;
  equippedItemId: string;
  unequippedItemId?: string;
}

export interface SellInventoryResult {
  inventory: InventoryState;
  goldGained: number;
}

const DEFAULT_MAX_SLOTS = 30;

const assertPositiveQuantity = (quantity: number): void => {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new Error(`Quantity must be a positive integer: ${quantity}`);
  }
};

const cloneSlots = (slots: InventorySlot[]): InventorySlot[] =>
  slots.map((slot) => ({ ...slot }));

const getStackLimit = (itemId: string): number => {
  const template = getItemTemplate(itemId);
  return isEquipment(template) ? 1 : template.stackLimit;
};

export const createInventory = (options: CreateInventoryOptions = {}): InventoryState => ({
  gold: options.gold ?? 0,
  slots: cloneSlots(options.slots ?? []),
  equipment: { ...(options.equipment ?? {}) },
  maxSlots: options.maxSlots ?? DEFAULT_MAX_SLOTS
});

export const getItemQuantity = (inventory: InventoryState, itemId: string): number =>
  inventory.slots
    .filter((slot) => slot.itemId === itemId)
    .reduce((total, slot) => total + slot.quantity, 0);

export const addItem = (
  inventory: InventoryState,
  itemId: string,
  quantity = 1
): InventoryState => {
  assertPositiveQuantity(quantity);

  const stackLimit = getStackLimit(itemId);
  const slots = cloneSlots(inventory.slots);
  let remaining = quantity;

  if (stackLimit > 1) {
    for (const slot of slots) {
      if (slot.itemId !== itemId || slot.quantity >= stackLimit) {
        continue;
      }

      const added = Math.min(stackLimit - slot.quantity, remaining);
      slot.quantity += added;
      remaining -= added;

      if (remaining === 0) {
        return { ...inventory, slots };
      }
    }
  }

  while (remaining > 0) {
    if (slots.length >= inventory.maxSlots) {
      throw new Error(`Inventory is full while adding ${itemId}`);
    }

    const added = Math.min(stackLimit, remaining);
    slots.push({ itemId, quantity: added });
    remaining -= added;
  }

  return { ...inventory, slots };
};

export const removeItem = (
  inventory: InventoryState,
  itemId: string,
  quantity = 1
): InventoryState => {
  assertPositiveQuantity(quantity);

  if (getItemQuantity(inventory, itemId) < quantity) {
    throw new Error(`Not enough ${itemId} in inventory`);
  }

  const slots = cloneSlots(inventory.slots);
  let remaining = quantity;

  for (let index = 0; index < slots.length && remaining > 0; index += 1) {
    const slot = slots[index];

    if (!slot || slot.itemId !== itemId) {
      continue;
    }

    const removed = Math.min(slot.quantity, remaining);
    slot.quantity -= removed;
    remaining -= removed;
  }

  return { ...inventory, slots: slots.filter((slot) => slot.quantity > 0) };
};

export const equipItem = (inventory: InventoryState, itemId: string): EquipResult => {
  const template = getItemTemplate(itemId);

  if (!isEquipment(template)) {
    throw new Error(`${itemId} is not equipment`);
  }

  const removed = removeItem(inventory, itemId, 1);
  const unequippedItemId = removed.equipment[template.slot];
  const withUnequipped = unequippedItemId ? addItem(removed, unequippedItemId, 1) : removed;

  return {
    inventory: {
      ...withUnequipped,
      equipment: {
        ...withUnequipped.equipment,
        [template.slot]: itemId
      }
    },
    equippedItemId: itemId,
    unequippedItemId
  };
};

export const sellInventoryItem = (
  inventory: InventoryState,
  itemId: string,
  quantity = 1,
  multiplier = 1
): SellInventoryResult => {
  assertPositiveQuantity(quantity);

  const template = getItemTemplate(itemId);
  const goldGained = Math.floor(template.sellValue * quantity * multiplier);
  const withoutItems = removeItem(inventory, itemId, quantity);

  return {
    inventory: { ...withoutItems, gold: withoutItems.gold + goldGained },
    goldGained
  };
};
