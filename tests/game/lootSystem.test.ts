import { getDropTable } from '../../src/game/data/drops';
import { getItemTemplate, isEquipment } from '../../src/game/data/equipment';
import { getMonster } from '../../src/game/data/monsters';
import { rollLoot } from '../../src/game/systems/lootSystem';
import type { Rng } from '../../src/game/systems/rng';

const alwaysDropMaxRng: Rng = {
  nextFloat: () => 0,
  nextInt: (_min, max) => max
};

describe('lootSystem.rollLoot', () => {
  it('uses the configured monster drop table for gold and item quantities', () => {
    const monster = getMonster('waste-wolf');
    const table = getDropTable(monster.dropTableId);

    const loot = rollLoot(monster.id, alwaysDropMaxRng);

    expect(loot.gold).toBe(table.goldMax);
    expect(loot.items).toEqual(
      table.entries.map((entry) => ({
        itemId: entry.itemId,
        quantity: entry.max
      }))
    );
  });

  it('can roll red-pattern equipment from elite mine monsters', () => {
    const loot = rollLoot('mine-elite', alwaysDropMaxRng);
    const qualities = loot.items
      .map((item) => getItemTemplate(item.itemId))
      .filter(isEquipment)
      .map((item) => item.quality);

    expect(qualities).toContain('redPattern');
  });

  it('does not reference LLM, chat, dialogue, or text provider hooks', () => {
    const source = rollLoot.toString();

    expect(source).not.toMatch(/\b(llm|chat|dialogue|textProvider|aiProvider)\b/i);
  });
});
