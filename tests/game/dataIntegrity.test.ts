import { aiProfiles } from '../../src/game/data/aiProfiles';
import { dropTables } from '../../src/game/data/drops';
import { equipment, itemTemplates } from '../../src/game/data/equipment';
import { maps } from '../../src/game/data/maps';
import { monsters } from '../../src/game/data/monsters';
import { shops } from '../../src/game/data/shops';
import type { EquipmentSlot, ItemQuality } from '../../src/game/data/types';

const validSlots = new Set<EquipmentSlot>(['weapon', 'armor', 'helmet', 'ring', 'necklace']);
const validQualities = new Set<ItemQuality>(['crude', 'fine', 'blackIron', 'redPattern']);

describe('game data integrity', () => {
  it('keeps monster drop table references valid', () => {
    const dropTableIds = new Set(dropTables.map((table) => table.id));

    expect(monsters.every((monster) => dropTableIds.has(monster.dropTableId))).toBe(true);
  });

  it('keeps equipment slots and qualities inside the configured unions', () => {
    expect(equipment.every((item) => validSlots.has(item.slot))).toBe(true);
    expect(equipment.every((item) => validQualities.has(item.quality))).toBe(true);
  });

  it('keeps shop item ids and map transitions valid', () => {
    const itemIds = new Set(itemTemplates.map((item) => item.id));
    const mapIds = new Set(maps.map((map) => map.id));

    expect(shops.every((shop) => shop.itemIds.every((itemId) => itemIds.has(itemId)))).toBe(true);
    expect(
      maps.every((map) => map.transitions.every((transition) => mapIds.has(transition.toMapId)))
    ).toBe(true);
  });

  it('has enough AI profiles for a populated MMO atmosphere', () => {
    expect(aiProfiles).toHaveLength(24);
  });
});
