import type { StatBonus, Stats } from '../data/types';

export interface ProgressionState {
  level: number;
  xp: number;
  xpToNextLevel: number;
}

export interface CreateProgressionOptions {
  level?: number;
  xp?: number;
}

export type LevelStats = Required<StatBonus>;

export const MAX_LEVEL = 10;

const XP_TO_NEXT_LEVEL: Record<number, number> = {
  1: 50,
  2: 85,
  3: 130,
  4: 190,
  5: 270,
  6: 380,
  7: 520,
  8: 700,
  9: 920,
  10: 0
};

const clampLevel = (level: number): number => Math.min(MAX_LEVEL, Math.max(1, Math.floor(level)));

export const xpToNextLevel = (level: number): number => XP_TO_NEXT_LEVEL[clampLevel(level)];

export const createProgression = (
  options: CreateProgressionOptions = {}
): ProgressionState => {
  const level = clampLevel(options.level ?? 1);
  const xp = level === MAX_LEVEL ? 0 : Math.max(0, Math.floor(options.xp ?? 0));

  return {
    level,
    xp,
    xpToNextLevel: xpToNextLevel(level)
  };
};

export const addExperience = (
  progression: ProgressionState,
  amount: number
): ProgressionState => {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`Experience amount must be non-negative: ${amount}`);
  }

  let level = clampLevel(progression.level);
  let xp = level === MAX_LEVEL ? 0 : Math.max(0, Math.floor(progression.xp));
  let remaining = Math.floor(amount);

  while (level < MAX_LEVEL && remaining > 0) {
    const needed = xpToNextLevel(level) - xp;

    if (remaining < needed) {
      xp += remaining;
      remaining = 0;
    } else {
      remaining -= needed;
      level += 1;
      xp = 0;
    }
  }

  if (level === MAX_LEVEL) {
    xp = 0;
  }

  return {
    level,
    xp,
    xpToNextLevel: xpToNextLevel(level)
  };
};

export const getLevelStats = (level: number): LevelStats => {
  const normalizedLevel = clampLevel(level);
  const growthSteps = normalizedLevel - 1;

  return {
    maxHp: growthSteps * 18,
    attackMin: Math.floor(growthSteps * 1.2),
    attackMax: Math.floor(growthSteps * 1.8),
    defense: Math.floor(growthSteps * 0.9),
    accuracy: growthSteps * 0.006,
    critChance: growthSteps * 0.003,
    moveSpeed: Math.floor(growthSteps / 3)
  };
};

export const applyLevelStats = (baseStats: Stats, level: number): Stats => {
  const bonuses = getLevelStats(level);
  const maxHp = baseStats.maxHp + bonuses.maxHp;

  return {
    maxHp,
    hp: Math.min(maxHp, baseStats.hp + bonuses.maxHp),
    attackMin: baseStats.attackMin + bonuses.attackMin,
    attackMax: baseStats.attackMax + bonuses.attackMax,
    defense: baseStats.defense + bonuses.defense,
    accuracy: baseStats.accuracy + bonuses.accuracy,
    critChance: baseStats.critChance + bonuses.critChance,
    moveSpeed: baseStats.moveSpeed + bonuses.moveSpeed,
    attackIntervalMs: baseStats.attackIntervalMs
  };
};
