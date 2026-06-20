import type { DialogueTemplate } from './types';

export const dialogueTemplates: DialogueTemplate[] = [
  { id: 'sell', channel: 'world', text: '{name}：出 {item}，赤土城摊位见。' },
  { id: 'buy', channel: 'world', text: '{name}：收 {item}，价格好说。' },
  { id: 'party', channel: 'world', text: '{name}：{map} 有人组队吗？' },
  { id: 'loot', channel: 'system', text: '系统：{name} 打出了 {item}。' },
  { id: 'contest', channel: 'nearby', text: '{name}：这只 {monster} 我盯半天了。' },
  { id: 'warning', channel: 'world', text: '{name}：黑铁矿洞别空手进去，带药。' },
  { id: 'stall', channel: 'nearby', text: '{name}：摊位刚摆好，药和矿都有。' },
  { id: 'level', channel: 'system', text: '系统：{name} 升到了 {level} 级。' }
];

