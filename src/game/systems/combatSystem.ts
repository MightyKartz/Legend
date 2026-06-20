import type { Stats } from '../data/types';
import type { Rng } from './rng';

export interface Combatant {
  id?: string;
  stats: Stats;
}

export interface AttackResult {
  attackerId?: string;
  defenderId?: string;
  hit: boolean;
  critical: boolean;
  damage: number;
  defenderHpAfter: number;
  defenderDefeated: boolean;
}

const clampChance = (value: number): number => Math.min(1, Math.max(0, value));

export const resolveAttack = (
  attacker: Combatant,
  defender: Combatant,
  rng: Rng
): AttackResult => {
  const defenderHp = Math.max(0, defender.stats.hp);
  const attackerId = attacker.id;
  const defenderId = defender.id;

  if (defenderHp === 0 || rng.nextFloat() >= clampChance(attacker.stats.accuracy)) {
    return {
      attackerId,
      defenderId,
      hit: false,
      critical: false,
      damage: 0,
      defenderHpAfter: defenderHp,
      defenderDefeated: defenderHp === 0
    };
  }

  const attackMin = Math.min(attacker.stats.attackMin, attacker.stats.attackMax);
  const attackMax = Math.max(attacker.stats.attackMin, attacker.stats.attackMax);
  const baseDamage = rng.nextInt(attackMin, attackMax);
  const mitigatedDamage = Math.max(1, baseDamage - defender.stats.defense);
  const critical = rng.nextFloat() < clampChance(attacker.stats.critChance);
  const damage = critical ? mitigatedDamage * 2 : mitigatedDamage;
  const defenderHpAfter = Math.max(0, defenderHp - damage);

  return {
    attackerId,
    defenderId,
    hit: true,
    critical,
    damage,
    defenderHpAfter,
    defenderDefeated: defenderHpAfter === 0
  };
};
