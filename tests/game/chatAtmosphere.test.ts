import { describe, expect, it } from 'vitest';

import { aiProfiles } from '../../src/game/data/aiProfiles';
import { createChatAtmosphere, tickWorldChat } from '../../src/game/ai';

describe('chat atmosphere', () => {
  it('emits world chat only after a ten to thirty second cooldown', () => {
    const chat = createChatAtmosphere({ nowMs: 0, random: () => 0 });

    expect(chat.nextWorldChatAtMs).toBe(10_000);
    expect(tickWorldChat(chat, { nowMs: 9_999, speakers: aiProfiles })).toBeUndefined();

    const message = tickWorldChat(chat, {
      nowMs: 10_000,
      speakers: aiProfiles,
      mapName: '城外荒原',
      itemName: '黑铁矿'
    });

    expect(message).toMatchObject({
      channel: 'world',
      speakerId: aiProfiles[0].id,
      generatedBy: 'template'
    });
    expect(message?.text).toContain(aiProfiles[0].name);
    expect(chat.nextWorldChatAtMs).toBeGreaterThanOrEqual(20_000);
    expect(chat.nextWorldChatAtMs).toBeLessThanOrEqual(40_000);
  });

  it('falls back to template text when generated text is unavailable', () => {
    const chat = createChatAtmosphere({ nowMs: 0, random: () => 0 });

    const message = tickWorldChat(chat, {
      nowMs: 10_000,
      speakers: [aiProfiles[4]],
      mapName: '黑铁矿洞',
      itemName: '小瓶回血药',
      generateText: () => {
        throw new Error('provider offline');
      }
    });

    expect(message).toMatchObject({
      channel: 'world',
      speakerId: 'ai-feng',
      generatedBy: 'template'
    });
    expect(message?.text).toContain('风中残烛');
    expect(message?.text.length).toBeGreaterThan(8);
  });
});
