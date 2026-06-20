import {
  addItem,
  createInventory,
  equipItem,
  getItemQuantity,
  sellInventoryItem
} from '../../src/game/systems/inventorySystem';
import {
  aggregateEquipmentStats,
  compareEquipment
} from '../../src/game/systems/equipmentSystem';
import type { Stats } from '../../src/game/data/types';

const baseStats: Stats = {
  maxHp: 100,
  hp: 80,
  attackMin: 4,
  attackMax: 8,
  defense: 2,
  accuracy: 0.75,
  critChance: 0.02,
  moveSpeed: 72,
  attackIntervalMs: 1300
};

describe('inventory and equipment systems', () => {
  it('stacks stackable items, equips weapons, and compares upgrades by slot', () => {
    const withPotions = addItem(createInventory({ gold: 0 }), 'small-potion', 120);

    expect(withPotions.slots.filter((slot) => slot.itemId === 'small-potion')).toEqual([
      { itemId: 'small-potion', quantity: 99 },
      { itemId: 'small-potion', quantity: 21 }
    ]);

    const withFineWeapon = addItem(withPotions, 'fine-saber', 1);
    const equippedFine = equipItem(withFineWeapon, 'fine-saber').inventory;

    expect(equippedFine.equipment.weapon).toBe('fine-saber');
    expect(getItemQuantity(equippedFine, 'fine-saber')).toBe(0);

    const comparison = compareEquipment('blackiron-axe', equippedFine.equipment);

    expect(comparison.slot).toBe('weapon');
    expect(comparison.equippedItemId).toBe('fine-saber');
    expect(comparison.scoreDelta).toBeGreaterThan(0);
    expect(comparison.recommendation).toBe('upgrade');
  });

  it('aggregates equipment bonuses and sells inventory quantities for gold', () => {
    const equipped = equipItem(
      addItem(createInventory({ gold: 0 }), 'blackiron-axe', 1),
      'blackiron-axe'
    ).inventory;
    const stats = aggregateEquipmentStats(baseStats, equipped.equipment);

    expect(stats.attackMin).toBe(14);
    expect(stats.attackMax).toBe(26);
    expect(stats.critChance).toBeCloseTo(0.06);

    const withTrash = addItem(equipped, 'wolf-fang', 3);
    const sold = sellInventoryItem(withTrash, 'wolf-fang', 2);

    expect(sold.goldGained).toBe(12);
    expect(sold.inventory.gold).toBe(12);
    expect(getItemQuantity(sold.inventory, 'wolf-fang')).toBe(1);
  });
});
