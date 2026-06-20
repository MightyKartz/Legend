export interface Rng {
  nextFloat: () => number;
  nextInt: (min: number, max: number) => number;
}

export const createSeededRng = (seed: number): Rng => {
  let state = seed >>> 0;

  const nextUint32 = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return (value ^ (value >>> 14)) >>> 0;
  };

  const nextFloat = (): number => nextUint32() / 0x1_0000_0000;

  return {
    nextFloat,
    nextInt: (min, max) => {
      const lower = Math.ceil(min);
      const upper = Math.floor(max);

      if (upper < lower) {
        throw new Error(`Invalid RNG integer range: ${min}..${max}`);
      }

      return lower + Math.floor(nextFloat() * (upper - lower + 1));
    }
  };
};
