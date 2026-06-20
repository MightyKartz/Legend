import type { DropTable } from './types';

export const dropTables: DropTable[] = [
  {
    id: 'wastes-basic',
    goldMin: 6,
    goldMax: 16,
    entries: [
      { itemId: 'small-potion', chance: 0.28, min: 1, max: 2 },
      { itemId: 'crude-knife', chance: 0.14, min: 1, max: 1 },
      { itemId: 'crude-coat', chance: 0.12, min: 1, max: 1 },
      { itemId: 'wolf-fang', chance: 0.55, min: 1, max: 3 },
      { itemId: 'sand-shell', chance: 0.36, min: 1, max: 2 }
    ]
  },
  {
    id: 'wastes-armed',
    goldMin: 12,
    goldMax: 26,
    entries: [
      { itemId: 'fine-saber', chance: 0.18, min: 1, max: 1 },
      { itemId: 'fine-iron-vest', chance: 0.14, min: 1, max: 1 },
      { itemId: 'fine-helm', chance: 0.12, min: 1, max: 1 },
      { itemId: 'small-potion', chance: 0.3, min: 1, max: 2 },
      { itemId: 'bone-chip', chance: 0.55, min: 1, max: 3 }
    ]
  },
  {
    id: 'wastes-elite',
    goldMin: 45,
    goldMax: 95,
    entries: [
      { itemId: 'blackiron-axe', chance: 0.32, min: 1, max: 1 },
      { itemId: 'blackiron-ring', chance: 0.26, min: 1, max: 1 },
      { itemId: 'return-scroll', chance: 0.36, min: 1, max: 2 },
      { itemId: 'black-ore', chance: 0.75, min: 2, max: 5 }
    ]
  },
  {
    id: 'mine-basic',
    goldMin: 22,
    goldMax: 46,
    entries: [
      { itemId: 'fine-saber', chance: 0.16, min: 1, max: 1 },
      { itemId: 'fine-necklace', chance: 0.14, min: 1, max: 1 },
      { itemId: 'black-ore', chance: 0.62, min: 1, max: 4 },
      { itemId: 'venom-sac', chance: 0.42, min: 1, max: 2 },
      { itemId: 'small-potion', chance: 0.2, min: 1, max: 2 }
    ]
  },
  {
    id: 'mine-armed',
    goldMin: 38,
    goldMax: 78,
    entries: [
      { itemId: 'blackiron-axe', chance: 0.24, min: 1, max: 1 },
      { itemId: 'blackiron-armor', chance: 0.2, min: 1, max: 1 },
      { itemId: 'blackiron-ring', chance: 0.18, min: 1, max: 1 },
      { itemId: 'black-ore', chance: 0.7, min: 2, max: 5 }
    ]
  },
  {
    id: 'mine-elite',
    goldMin: 110,
    goldMax: 210,
    entries: [
      { itemId: 'redpattern-halberd', chance: 0.36, min: 1, max: 1 },
      { itemId: 'redpattern-necklace', chance: 0.28, min: 1, max: 1 },
      { itemId: 'blackiron-armor', chance: 0.34, min: 1, max: 1 },
      { itemId: 'return-scroll', chance: 0.7, min: 1, max: 2 },
      { itemId: 'black-ore', chance: 0.9, min: 4, max: 8 }
    ]
  }
];

export const getDropTable = (id: string): DropTable => {
  const table = dropTables.find((candidate) => candidate.id === id);
  if (!table) {
    throw new Error(`Unknown drop table: ${id}`);
  }
  return table;
};

