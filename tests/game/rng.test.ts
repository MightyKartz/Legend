import { createSeededRng } from '../../src/game/systems/rng';

describe('seeded RNG', () => {
  it('replays the same sequence for the same seed', () => {
    const first = createSeededRng(20260620);
    const second = createSeededRng(20260620);

    const firstSequence = Array.from({ length: 6 }, () => first.nextFloat());
    const secondSequence = Array.from({ length: 6 }, () => second.nextFloat());

    expect(firstSequence).toEqual(secondSequence);
  });

  it('produces bounded inclusive integers', () => {
    const rng = createSeededRng(7);

    const rolls = Array.from({ length: 40 }, () => rng.nextInt(3, 9));

    expect(rolls.every((roll) => Number.isInteger(roll))).toBe(true);
    expect(rolls.every((roll) => roll >= 3 && roll <= 9)).toBe(true);
    expect(new Set(rolls).size).toBeGreaterThan(1);
  });
});
