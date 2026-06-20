import {
  addExperience,
  createProgression,
  getLevelStats,
  xpToNextLevel
} from '../../src/game/systems/progressionSystem';
import { addItem, createInventory, getItemQuantity } from '../../src/game/systems/inventorySystem';
import {
  buyItem,
  getShopPrice,
  repairAll,
  sellItemToShop
} from '../../src/game/systems/shopSystem';

describe('progressionSystem', () => {
  it('levels up through configured XP thresholds and caps at level 10', () => {
    const leveled = addExperience(createProgression(), xpToNextLevel(1) + 5);

    expect(leveled.level).toBe(2);
    expect(leveled.xp).toBe(5);
    expect(leveled.xpToNextLevel).toBe(xpToNextLevel(2));
    expect(getLevelStats(2).maxHp).toBeGreaterThan(getLevelStats(1).maxHp);

    const capped = addExperience(createProgression({ level: 9, xp: 0 }), 100_000);

    expect(capped.level).toBe(10);
    expect(capped.xp).toBe(0);
    expect(capped.xpToNextLevel).toBe(0);
  });
});

describe('shopSystem', () => {
  it('buys configured shop items, sells loot, and repairs damaged equipment', () => {
    const startingInventory = createInventory({ gold: 120 });
    const potionPrice = getShopPrice('town-general', 'small-potion', 'buy');

    const bought = buyItem(startingInventory, 'town-general', 'small-potion', 3);

    expect(bought.goldSpent).toBe(potionPrice * 3);
    expect(bought.inventory.gold).toBe(120 - potionPrice * 3);
    expect(getItemQuantity(bought.inventory, 'small-potion')).toBe(3);

    const withLoot = addItem(bought.inventory, 'wolf-fang', 2);
    const sold = sellItemToShop(withLoot, 'town-general', 'wolf-fang', 2);

    expect(sold.goldGained).toBe(getShopPrice('town-general', 'wolf-fang', 'sell') * 2);
    expect(getItemQuantity(sold.inventory, 'wolf-fang')).toBe(0);

    const repaired = repairAll(
      sold.inventory,
      {
        weapon: { current: 20, max: 50 },
        armor: { current: 50, max: 50 }
      },
      { costPerPoint: 2 }
    );

    expect(repaired.repairCost).toBe(60);
    expect(repaired.durability.weapon?.current).toBe(50);
    expect(repaired.inventory.gold).toBe(sold.inventory.gold - 60);
  });
});
