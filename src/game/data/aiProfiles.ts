import type { AiProfile } from './types';

const townPositions = [
  { x: 370, y: 455 },
  { x: 645, y: 390 },
  { x: 785, y: 650 },
  { x: 970, y: 510 },
  { x: 470, y: 715 },
  { x: 1110, y: 705 },
  { x: 820, y: 315 },
  { x: 260, y: 560 },
  { x: 620, y: 760 },
  { x: 910, y: 790 },
  { x: 520, y: 570 },
  { x: 1015, y: 360 }
];

export const aiProfiles: AiProfile[] = [
  ['ai-chen', '刀口老陈', '老玩家，爱提醒新人', 'stall', '收黑铁矿，价格好说。'],
  ['ai-qing', '阿青', '轻快，喜欢组队', 'party-invite', '荒原有人一起刷吗？'],
  ['ai-mute', '无名客', '少话，常挂机', 'idle', '摆摊中，便宜卖了。'],
  ['ai-boss', '驼队老板', '商人口吻', 'stall', '收药瓶、收矿石，量大私聊。'],
  ['ai-feng', '风中残烛', '谨慎，常劝退', 'world-chat', '矿洞别一个人硬冲。'],
  ['ai-ying', '影刺', '酷，短句', 'town-wander', '路过。'],
  ['ai-red', '红土哥会', '行会招人口吻', 'world-chat', '红土哥会收活人。'],
  ['ai-small', '小贩', '热络吆喝', 'stall', '小瓶回血药，刚补的货。'],
  ['ai-crazy', '狂刀客', '自信，爱吹', 'farm', '荒原精英刚被我砍了。'],
  ['ai-shovel', '黑石矿工', '朴实，谈矿', 'return-supply', '矿洞里面今天不太平。'],
  ['ai-snow', '白砂', '冷静，报点', 'world-chat', '东边有精英刷新。'],
  ['ai-lamp', '灯下人', '慢悠悠', 'idle', '城里有火，心里就稳。'],
  ['ai-wolf', '狼牙', '野外刷怪党', 'farm', '荒狼牙一组有人收没？'],
  ['ai-moss', '青苔客', '矿洞常客', 'farm', '毒蛛爆过好项链。'],
  ['ai-liu', '六叔', '老练，偏交易', 'stall', '玄铁装备可换矿。'],
  ['ai-yan', '烟火', '爱聊天', 'world-chat', '主城今天还挺热闹。'],
  ['ai-bone', '骨铃', '怪谈口吻', 'town-wander', '晚上别听矿洞里的敲声。'],
  ['ai-rust', '锈刀', '缺钱，卖货', 'stall', '便宜出一把良品刀。'],
  ['ai-mill', '磨石', '沉稳，打铁', 'idle', '修装备别拖到零耐久。'],
  ['ai-bitter', '苦砂', '吐槽抢怪', 'contest-monster', '这怪我追半天了。'],
  ['ai-copper', '铜铃', '新人友好', 'party-invite', '新来的先买药。'],
  ['ai-ghost', '荒魂听客', '神神叨叨', 'world-chat', '玄火又亮了一下。'],
  ['ai-river', '断河', '简短实用', 'farm', '矿洞掉落比荒原好。'],
  ['ai-stone', '石庙', '行会老人', 'world-chat', '有事世界喊，别闷头死。']
].map(([id, name, tone, preferredState, line], index) => ({
  id,
  name,
  tone,
  preferredState,
  activeMapId: index < 12 ? 'red-soil-town' : index < 18 ? 'outer-wastes' : 'black-iron-mine',
  position: index < 12 ? townPositions[index] : { x: 330 + (index % 6) * 145, y: 360 + (index % 4) * 120 },
  lines: [line]
})) as AiProfile[];

