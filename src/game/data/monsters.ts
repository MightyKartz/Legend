import type { MonsterConfig } from './types';

export const monsters: MonsterConfig[] = [
  {
    id: 'waste-wolf',
    name: '荒狼',
    mapIds: ['outer-wastes'],
    level: 1,
    stats: { maxHp: 38, hp: 38, attackMin: 4, attackMax: 8, defense: 1, accuracy: 0.82, critChance: 0.04, moveSpeed: 60, attackIntervalMs: 1300 },
    xp: 14,
    dropTableId: 'wastes-basic',
    elite: false
  },
  {
    id: 'sand-burrower',
    name: '沙虫',
    mapIds: ['outer-wastes'],
    level: 2,
    stats: { maxHp: 52, hp: 52, attackMin: 5, attackMax: 10, defense: 2, accuracy: 0.78, critChance: 0.03, moveSpeed: 45, attackIntervalMs: 1500 },
    xp: 18,
    dropTableId: 'wastes-basic',
    elite: false
  },
  {
    id: 'bone-soldier',
    name: '腐骨兵',
    mapIds: ['outer-wastes'],
    level: 3,
    stats: { maxHp: 66, hp: 66, attackMin: 7, attackMax: 13, defense: 3, accuracy: 0.8, critChance: 0.05, moveSpeed: 48, attackIntervalMs: 1450 },
    xp: 25,
    dropTableId: 'wastes-armed',
    elite: false
  },
  {
    id: 'waste-elite',
    name: '荒原精英',
    mapIds: ['outer-wastes'],
    level: 5,
    stats: { maxHp: 140, hp: 140, attackMin: 12, attackMax: 20, defense: 5, accuracy: 0.85, critChance: 0.08, moveSpeed: 54, attackIntervalMs: 1350 },
    xp: 70,
    dropTableId: 'wastes-elite',
    elite: true
  },
  {
    id: 'mine-corpse',
    name: '矿尸',
    mapIds: ['black-iron-mine'],
    level: 4,
    stats: { maxHp: 92, hp: 92, attackMin: 10, attackMax: 17, defense: 5, accuracy: 0.82, critChance: 0.04, moveSpeed: 42, attackIntervalMs: 1550 },
    xp: 42,
    dropTableId: 'mine-basic',
    elite: false
  },
  {
    id: 'venom-spider',
    name: '毒蛛',
    mapIds: ['black-iron-mine'],
    level: 5,
    stats: { maxHp: 86, hp: 86, attackMin: 12, attackMax: 19, defense: 4, accuracy: 0.88, critChance: 0.1, moveSpeed: 70, attackIntervalMs: 1250 },
    xp: 48,
    dropTableId: 'mine-basic',
    elite: false
  },
  {
    id: 'iron-foreman',
    name: '黑铁监工',
    mapIds: ['black-iron-mine'],
    level: 6,
    stats: { maxHp: 132, hp: 132, attackMin: 14, attackMax: 24, defense: 7, accuracy: 0.84, critChance: 0.08, moveSpeed: 46, attackIntervalMs: 1450 },
    xp: 65,
    dropTableId: 'mine-armed',
    elite: false
  },
  {
    id: 'mine-elite',
    name: '矿洞精英',
    mapIds: ['black-iron-mine'],
    level: 8,
    stats: { maxHp: 240, hp: 240, attackMin: 20, attackMax: 34, defense: 10, accuracy: 0.9, critChance: 0.12, moveSpeed: 52, attackIntervalMs: 1320 },
    xp: 140,
    dropTableId: 'mine-elite',
    elite: true
  }
];

export const getMonster = (id: string): MonsterConfig => {
  const monster = monsters.find((candidate) => candidate.id === id);
  if (!monster) {
    throw new Error(`Unknown monster: ${id}`);
  }
  return monster;
};

