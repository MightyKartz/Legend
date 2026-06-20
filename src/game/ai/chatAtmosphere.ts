import { dialogueTemplates } from '../data/dialogueTemplates';
import type { AiProfile, DialogueTemplate } from '../data/types';

export interface ChatAtmosphere {
  minWorldCooldownMs: number;
  maxWorldCooldownMs: number;
  nextWorldChatAtMs: number;
  lastWorldChatAtMs?: number;
  speakerCursor: number;
  random: () => number;
}

export interface CreateChatAtmosphereOptions {
  nowMs?: number;
  minWorldCooldownMs?: number;
  maxWorldCooldownMs?: number;
  random?: () => number;
}

export interface ChatGenerateContext {
  speaker: AiProfile;
  mapName: string;
  itemName: string;
}

export interface TickWorldChatOptions {
  nowMs: number;
  speakers: AiProfile[];
  mapName?: string;
  itemName?: string;
  templateId?: string;
  generateText?: (context: ChatGenerateContext) => string | undefined;
}

export interface ChatMessage {
  id: string;
  channel: 'world' | 'nearby' | 'system';
  speakerId: string;
  speakerName: string;
  text: string;
  createdAtMs: number;
  generatedBy: 'provider' | 'template';
}

const DEFAULT_MIN_WORLD_COOLDOWN_MS = 10_000;
const DEFAULT_MAX_WORLD_COOLDOWN_MS = 30_000;

export const createChatAtmosphere = (options: CreateChatAtmosphereOptions = {}): ChatAtmosphere => {
  const minWorldCooldownMs = options.minWorldCooldownMs ?? DEFAULT_MIN_WORLD_COOLDOWN_MS;
  const maxWorldCooldownMs = options.maxWorldCooldownMs ?? DEFAULT_MAX_WORLD_COOLDOWN_MS;
  const random = options.random ?? Math.random;
  const nowMs = options.nowMs ?? 0;

  return {
    minWorldCooldownMs,
    maxWorldCooldownMs,
    nextWorldChatAtMs: nowMs + rollCooldown(minWorldCooldownMs, maxWorldCooldownMs, random),
    speakerCursor: 0,
    random
  };
};

export const tickWorldChat = (
  chat: ChatAtmosphere,
  options: TickWorldChatOptions
): ChatMessage | undefined => {
  if (options.nowMs < chat.nextWorldChatAtMs || options.speakers.length === 0) {
    return undefined;
  }

  const speaker = options.speakers[chat.speakerCursor % options.speakers.length];
  chat.speakerCursor += 1;

  const mapName = options.mapName ?? '赤土荒原';
  const itemName = options.itemName ?? '黑铁矿';
  const providerText = tryGenerateText(options.generateText, { speaker, mapName, itemName });
  const generatedBy = providerText ? 'provider' : 'template';
  const text =
    providerText ??
    renderTemplate(selectWorldTemplate(speaker, options.templateId), {
      name: speaker.name,
      map: mapName,
      item: itemName
    });

  chat.lastWorldChatAtMs = options.nowMs;
  chat.nextWorldChatAtMs =
    options.nowMs + rollCooldown(chat.minWorldCooldownMs, chat.maxWorldCooldownMs, chat.random);

  return {
    id: `world-${options.nowMs}-${speaker.id}`,
    channel: 'world',
    speakerId: speaker.id,
    speakerName: speaker.name,
    text,
    createdAtMs: options.nowMs,
    generatedBy
  };
};

const tryGenerateText = (
  generateText: TickWorldChatOptions['generateText'],
  context: ChatGenerateContext
): string | undefined => {
  if (!generateText) {
    return undefined;
  }

  try {
    const text = generateText(context)?.trim();
    return text ? text : undefined;
  } catch {
    return undefined;
  }
};

const selectWorldTemplate = (speaker: AiProfile, templateId?: string): DialogueTemplate => {
  const requested = templateId
    ? dialogueTemplates.find((template) => template.id === templateId && template.channel === 'world')
    : undefined;
  if (requested) {
    return requested;
  }

  const byStateId =
    speaker.preferredState === 'party-invite'
      ? 'party'
      : speaker.preferredState === 'stall'
        ? 'sell'
        : speaker.preferredState === 'farm'
          ? 'buy'
          : 'warning';

  const template = dialogueTemplates.find((candidate) => candidate.id === byStateId && candidate.channel === 'world');
  return template ?? { id: 'profile-line', channel: 'world', text: `{name}：${speaker.lines[0] ?? '有人在吗？'}` };
};

const renderTemplate = (template: DialogueTemplate, values: Record<string, string>): string =>
  template.text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? '');

const rollCooldown = (minMs: number, maxMs: number, random: () => number): number => {
  const floor = Math.max(DEFAULT_MIN_WORLD_COOLDOWN_MS, Math.min(minMs, maxMs));
  const ceiling = Math.max(floor, Math.min(DEFAULT_MAX_WORLD_COOLDOWN_MS, Math.max(minMs, maxMs)));
  const boundedRandom = Math.min(1, Math.max(0, random()));
  return Math.round(floor + (ceiling - floor) * boundedRandom);
};

