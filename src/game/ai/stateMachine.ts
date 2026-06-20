import type { AiProfile } from '../data/types';
import type { AiState, MapId, Position } from '../data/types';

export const AI_STATES: AiState[] = [
  'town-wander',
  'idle',
  'stall',
  'farm',
  'return-supply',
  'approach-player',
  'contest-monster',
  'party-invite',
  'world-chat'
];

export interface AiAgent {
  id: string;
  profileId: string;
  name: string;
  tone: string;
  preferredState: AiState;
  state: AiState;
  previousState?: AiState;
  activeMapId: MapId;
  position: Position;
  lines: string[];
  stateEnteredAtMs: number;
  lastTransitionAtMs: number;
  targetId?: string;
}

export interface CreateAiAgentOptions {
  nowMs?: number;
}

export interface AiTransitionInput {
  nowMs: number;
  playerNearby?: boolean;
  inviteWanted?: boolean;
  contestedMonsterId?: string;
  monsterGone?: boolean;
  lowSupplies?: boolean;
  lowHp?: boolean;
  inventoryFull?: boolean;
  atTown?: boolean;
  worldChatDue?: boolean;
  messageSent?: boolean;
  inviteSent?: boolean;
  wantsToFarm?: boolean;
}

export interface AiStateTransition {
  agentId: string;
  from: AiState;
  state: AiState;
  changed: boolean;
  targetId?: string;
  reason: string;
}

const IDLE_TIMEOUT_MS = 30_000;
const STALL_TIMEOUT_MS = 60_000;

export const createAiAgent = (profile: AiProfile, options: CreateAiAgentOptions = {}): AiAgent => {
  const nowMs = options.nowMs ?? 0;

  return {
    id: profile.id,
    profileId: profile.id,
    name: profile.name,
    tone: profile.tone,
    preferredState: profile.preferredState,
    state: profile.preferredState,
    activeMapId: profile.activeMapId,
    position: { ...profile.position },
    lines: [...profile.lines],
    stateEnteredAtMs: nowMs,
    lastTransitionAtMs: nowMs
  };
};

export const setAiState = (agent: AiAgent, state: AiState, nowMs: number, targetId?: string): AiAgent => {
  agent.previousState = agent.state;
  agent.state = state;
  agent.stateEnteredAtMs = nowMs;
  agent.lastTransitionAtMs = nowMs;
  agent.targetId = targetId;
  return agent;
};

export const transitionAiState = (agent: AiAgent, input: AiTransitionInput): AiStateTransition => {
  const from = agent.state;
  const elapsedMs = Math.max(0, input.nowMs - agent.stateEnteredAtMs);
  const decision = decideNextState(agent, input, elapsedMs);

  if (decision.state !== from || decision.targetId !== agent.targetId) {
    setAiState(agent, decision.state, input.nowMs, decision.targetId);
  }

  return {
    agentId: agent.id,
    from,
    state: agent.state,
    changed: from !== agent.state,
    targetId: agent.targetId,
    reason: decision.reason
  };
};

interface AiStateDecision {
  state: AiState;
  targetId?: string;
  reason: string;
}

const decideNextState = (agent: AiAgent, input: AiTransitionInput, elapsedMs: number): AiStateDecision => {
  if (agent.state === 'return-supply' && input.atTown) {
    return { state: agent.preferredState, reason: 'supply-complete' };
  }

  if (agent.state === 'world-chat' && input.messageSent) {
    return { state: agent.preferredState, reason: 'world-chat-sent' };
  }

  if (agent.state === 'contest-monster' && input.monsterGone) {
    return { state: 'farm', reason: 'contest-ended' };
  }

  if (agent.state === 'party-invite' && input.inviteSent) {
    return { state: 'farm', reason: 'invite-sent' };
  }

  if (agent.state === 'approach-player' && input.playerNearby && input.inviteWanted) {
    return { state: 'party-invite', reason: 'nearby-party-opportunity' };
  }

  if (input.lowSupplies || input.lowHp || input.inventoryFull) {
    return { state: 'return-supply', reason: 'needs-supply' };
  }

  if (input.contestedMonsterId) {
    return { state: 'contest-monster', targetId: input.contestedMonsterId, reason: 'monster-contested' };
  }

  if (input.worldChatDue) {
    return { state: 'world-chat', reason: 'world-chat-due' };
  }

  if (input.playerNearby && agent.state !== 'party-invite') {
    return { state: 'approach-player', reason: 'player-nearby' };
  }

  if (agent.state === 'town-wander' && input.wantsToFarm) {
    return { state: 'farm', reason: 'farm-route-ready' };
  }

  if (agent.state === 'idle' && elapsedMs >= IDLE_TIMEOUT_MS) {
    return { state: agent.preferredState, reason: 'idle-timeout' };
  }

  if (agent.state === 'stall' && elapsedMs >= STALL_TIMEOUT_MS) {
    return { state: 'town-wander', reason: 'stall-timeout' };
  }

  return { state: agent.state, targetId: agent.targetId, reason: 'hold' };
};

