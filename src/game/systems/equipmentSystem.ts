import { getItemTemplate, isEquipment } from '../data/equipment';
import type { EquipmentSlot, StatBonus, Stats } from '../data/types';
import type { EquipmentLoadout } from './inventorySystem';

export type EquipmentRecommendation = 'upgrade' | 'downgrade' | 'sidegrade';

export interface EquipmentComparison {
  slot: EquipmentSlot;
  candidateItemId: string;
  equippedItemId?: string;
  delta: Required<StatBonus>;
  scoreDelta: number;
  recommendation: EquipmentRecommendation;
}

const emptyBonus = (): Required<StatBonus> => ({
  maxHp: 0,
  attackMin: 0,
  attackMax: 0,
  defense: 0,
  accuracy: 0,
  critChance: 0,
  moveSpeed: 0
});

const addBonus = (total: Required<StatBonus>, bonus: StatBonus): Required<StatBonus> => ({
  maxHp: total.maxHp + (bonus.maxHp ?? 0),
  attackMin: total.attackMin + (bonus.attackMin ?? 0),
  attackMax: total.attackMax + (bonus.attackMax ?? 0),
  defense: total.defense + (bonus.defense ?? 0),
  accuracy: total.accuracy + (bonus.accuracy ?? 0),
  critChance: total.critChance + (bonus.critChance ?? 0),
  moveSpeed: total.moveSpeed + (bonus.moveSpeed ?? 0)
});

export const aggregateEquipmentBonuses = (
  equipment: EquipmentLoadout
): Required<StatBonus> => {
  let total = emptyBonus();

  for (const itemId of Object.values(equipment)) {
    if (!itemId) {
      continue;
    }

    const template = getItemTemplate(itemId);

    if (!isEquipment(template)) {
      throw new Error(`${itemId} is not equipment`);
    }

    total = addBonus(total, template.bonuses);
  }

  return total;
};

export const aggregateEquipmentStats = (
  baseStats: Stats,
  equipment: EquipmentLoadout
): Stats => {
  const bonuses = aggregateEquipmentBonuses(equipment);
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

export const getEquipmentScore = (itemId: string): number => {
  const template = getItemTemplate(itemId);

  if (!isEquipment(template)) {
    throw new Error(`${itemId} is not equipment`);
  }

  const bonuses = addBonus(emptyBonus(), template.bonuses);

  return (
    bonuses.maxHp * 0.2 +
    bonuses.attackMin * 2 +
    bonuses.attackMax * 2 +
    bonuses.defense * 3 +
    bonuses.accuracy * 100 +
    bonuses.critChance * 120 +
    bonuses.moveSpeed * 0.25
  );
};

export const compareEquipment = (
  candidateItemId: string,
  equipment: EquipmentLoadout
): EquipmentComparison => {
  const candidate = getItemTemplate(candidateItemId);

  if (!isEquipment(candidate)) {
    throw new Error(`${candidateItemId} is not equipment`);
  }

  const equippedItemId = equipment[candidate.slot];
  const candidateBonus = addBonus(emptyBonus(), candidate.bonuses);
  const equippedBonus = equippedItemId
    ? addBonus(emptyBonus(), getEquipmentTemplate(equippedItemId).bonuses)
    : emptyBonus();
  const scoreDelta = getEquipmentScore(candidateItemId) - (equippedItemId ? getEquipmentScore(equippedItemId) : 0);
  const recommendation: EquipmentRecommendation =
    scoreDelta > 0 ? 'upgrade' : scoreDelta < 0 ? 'downgrade' : 'sidegrade';

  return {
    slot: candidate.slot,
    candidateItemId,
    equippedItemId,
    delta: {
      maxHp: candidateBonus.maxHp - equippedBonus.maxHp,
      attackMin: candidateBonus.attackMin - equippedBonus.attackMin,
      attackMax: candidateBonus.attackMax - equippedBonus.attackMax,
      defense: candidateBonus.defense - equippedBonus.defense,
      accuracy: candidateBonus.accuracy - equippedBonus.accuracy,
      critChance: candidateBonus.critChance - equippedBonus.critChance,
      moveSpeed: candidateBonus.moveSpeed - equippedBonus.moveSpeed
    },
    scoreDelta,
    recommendation
  };
};

const getEquipmentTemplate = (itemId: string) => {
  const template = getItemTemplate(itemId);

  if (!isEquipment(template)) {
    throw new Error(`${itemId} is not equipment`);
  }

  return template;
};
