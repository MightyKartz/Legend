import { describe, expect, it } from 'vitest';

import { aiProfiles } from '../../src/game/data/aiProfiles';
import type { AiState } from '../../src/game/data/types';
import { AI_STATES, createAiAgent, setAiState, transitionAiState } from '../../src/game/ai';

describe('AI state machine', () => {
  it('declares every MVP AI state', () => {
    expect(AI_STATES).toEqual<AiState[]>([
      'town-wander',
      'idle',
      'stall',
      'farm',
      'return-supply',
      'approach-player',
      'contest-monster',
      'party-invite',
      'world-chat'
    ]);
  });

  it('uses deterministic event priority for state transitions', () => {
    const agent = createAiAgent(aiProfiles[1], { nowMs: 0 });

    setAiState(agent, 'farm', 0);
    expect(transitionAiState(agent, { nowMs: 1_000, lowSupplies: true })).toMatchObject({
      from: 'farm',
      state: 'return-supply'
    });

    expect(transitionAiState(agent, { nowMs: 2_000, atTown: true })).toMatchObject({
      from: 'return-supply',
      state: 'party-invite'
    });

    setAiState(agent, 'idle', 3_000);
    expect(transitionAiState(agent, { nowMs: 3_500, playerNearby: true })).toMatchObject({
      from: 'idle',
      state: 'approach-player'
    });

    expect(transitionAiState(agent, { nowMs: 4_000, playerNearby: true, inviteWanted: true })).toMatchObject({
      from: 'approach-player',
      state: 'party-invite'
    });

    setAiState(agent, 'farm', 5_000);
    expect(transitionAiState(agent, { nowMs: 5_500, contestedMonsterId: 'waste-wolf' })).toMatchObject({
      from: 'farm',
      state: 'contest-monster',
      targetId: 'waste-wolf'
    });

    expect(transitionAiState(agent, { nowMs: 6_000, monsterGone: true })).toMatchObject({
      from: 'contest-monster',
      state: 'farm'
    });

    setAiState(agent, 'town-wander', 7_000);
    expect(transitionAiState(agent, { nowMs: 8_000, worldChatDue: true })).toMatchObject({
      from: 'town-wander',
      state: 'world-chat'
    });

    expect(transitionAiState(agent, { nowMs: 8_500, messageSent: true })).toMatchObject({
      from: 'world-chat',
      state: 'party-invite'
    });
  });
});
