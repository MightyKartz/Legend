import { resolveAttack } from '../../src/game/systems/combatSystem';
import type { Rng } from '../../src/game/systems/rng';
import type { Stats } from '../../src/game/data/types';

const attackerStats: Stats = {
  maxHp: 100,
  hp: 100,
  attackMin: 10,
  attackMax: 14,
  defense: 0,
  accuracy: 0.9,
  critChance: 0.2,
  moveSpeed: 60,
  attackIntervalMs: 1200
};

const defenderStats: Stats = {
  maxHp: 50,
  hp: 50,
  attackMin: 1,
  attackMax: 2,
  defense: 3,
  accuracy: 0.5,
  critChance: 0,
  moveSpeed: 40,
  attackIntervalMs: 1400
};

const scriptedRng = (floats: number[], integerRoll: number): Rng => {
  let floatIndex = 0;

  return {
    nextFloat: () => floats[floatIndex++] ?? 0,
    nextInt: () => integerRoll
  };
};

describe('combatSystem.resolveAttack', () => {
  it('resolves a deterministic hit, critical, damage, and remaining HP', () => {
    const result = resolveAttack(
      { id: 'player', stats: attackerStats },
      { id: 'monster', stats: defenderStats },
      scriptedRng([0.1, 0.05], 12)
    );

    expect(result).toEqual({
      attackerId: 'player',
      defenderId: 'monster',
      hit: true,
      critical: true,
      damage: 18,
      defenderHpAfter: 32,
      defenderDefeated: false
    });
  });

  it('does not roll damage when the attack misses', () => {
    const rng: Rng = {
      nextFloat: () => 0.95,
      nextInt: () => {
        throw new Error('damage should not be rolled on a miss');
      }
    };

    const result = resolveAttack(
      { id: 'player', stats: attackerStats },
      { id: 'monster', stats: defenderStats },
      rng
    );

    expect(result.hit).toBe(false);
    expect(result.critical).toBe(false);
    expect(result.damage).toBe(0);
    expect(result.defenderHpAfter).toBe(defenderStats.hp);
  });
});
