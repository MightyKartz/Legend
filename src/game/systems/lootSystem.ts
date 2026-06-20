import { getDropTable } from '../data/drops';
import { getItemTemplate, isEquipment } from '../data/equipment';
import { getMonster } from '../data/monsters';
import type { Rng } from './rng';

export interface LootItem {
  itemId: string;
  quantity: number;
}

export interface LootRoll {
  monsterId: string;
  dropTableId: string;
  gold: number;
  items: LootItem[];
  equipmentIds: string[];
  consumables: LootItem[];
  vendorTrash: LootItem[];
}

export const rollLoot = (monsterId: string, rng: Rng): LootRoll => {
  const monster = getMonster(monsterId);
  const table = getDropTable(monster.dropTableId);
  const items: LootItem[] = [];
  const equipmentIds: string[] = [];
  const consumables: LootItem[] = [];
  const vendorTrash: LootItem[] = [];

  for (const entry of table.entries) {
    if (rng.nextFloat() >= entry.chance) {
      continue;
    }

    const item = { itemId: entry.itemId, quantity: rng.nextInt(entry.min, entry.max) };
    const template = getItemTemplate(entry.itemId);

    items.push(item);

    if (isEquipment(template)) {
      equipmentIds.push(template.id);
    } else if (template.itemType === 'consumable') {
      consumables.push(item);
    } else {
      vendorTrash.push(item);
    }
  }

  return {
    monsterId,
    dropTableId: table.id,
    gold: rng.nextInt(table.goldMin, table.goldMax),
    items,
    equipmentIds,
    consumables,
    vendorTrash
  };
};
