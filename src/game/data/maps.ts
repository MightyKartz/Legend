import type { MapConfig } from './types';

export const maps: MapConfig[] = [
  {
    id: 'red-soil-town',
    name: '赤土主城',
    safeZone: true,
    backgroundAsset: '/assets/maps/red-soil-town.png',
    playerSpawn: { x: 690, y: 610 },
    bounds: { x: 0, y: 0, width: 1440, height: 1024 },
    blocked: [
      { x: 0, y: 0, width: 170, height: 230 },
      { x: 0, y: 500, width: 230, height: 190 },
      { x: 930, y: 150, width: 240, height: 120 },
      { x: 1180, y: 720, width: 230, height: 230 }
    ],
    transitions: [
      {
        id: 'town-to-wastes',
        label: '出城荒原',
        rect: { x: 1240, y: 420, width: 185, height: 235 },
        toMapId: 'outer-wastes',
        spawn: { x: 160, y: 520 }
      }
    ],
    monsterSpawns: []
  },
  {
    id: 'outer-wastes',
    name: '城外荒原',
    safeZone: false,
    backgroundAsset: '/assets/maps/outer-wastes.png',
    playerSpawn: { x: 160, y: 520 },
    bounds: { x: 0, y: 0, width: 1440, height: 1024 },
    blocked: [
      { x: 0, y: 0, width: 110, height: 170 },
      { x: 1180, y: 70, width: 230, height: 170 },
      { x: 620, y: 740, width: 260, height: 90 }
    ],
    transitions: [
      {
        id: 'wastes-to-town',
        label: '回赤土城',
        rect: { x: 0, y: 430, width: 105, height: 210 },
        toMapId: 'red-soil-town',
        spawn: { x: 1210, y: 555 }
      },
      {
        id: 'wastes-to-mine',
        label: '黑铁矿洞',
        rect: { x: 1215, y: 720, width: 205, height: 230 },
        toMapId: 'black-iron-mine',
        spawn: { x: 190, y: 760 }
      }
    ],
    monsterSpawns: [
      { id: 'wolf-a', monsterId: 'waste-wolf', position: { x: 520, y: 470 }, radius: 120 },
      { id: 'worm-a', monsterId: 'sand-burrower', position: { x: 790, y: 350 }, radius: 140 },
      { id: 'bone-a', monsterId: 'bone-soldier', position: { x: 990, y: 650 }, radius: 120 },
      { id: 'elite-a', monsterId: 'waste-elite', position: { x: 1130, y: 410 }, radius: 90 }
    ]
  },
  {
    id: 'black-iron-mine',
    name: '黑铁矿洞',
    safeZone: false,
    backgroundAsset: '/assets/maps/black-iron-mine.png',
    playerSpawn: { x: 190, y: 760 },
    bounds: { x: 0, y: 0, width: 1440, height: 1024 },
    blocked: [
      { x: 0, y: 0, width: 180, height: 260 },
      { x: 400, y: 0, width: 160, height: 250 },
      { x: 900, y: 690, width: 180, height: 210 }
    ],
    transitions: [
      {
        id: 'mine-to-wastes',
        label: '返回荒原',
        rect: { x: 20, y: 690, width: 120, height: 225 },
        toMapId: 'outer-wastes',
        spawn: { x: 1190, y: 780 }
      }
    ],
    monsterSpawns: [
      { id: 'miner-a', monsterId: 'mine-corpse', position: { x: 560, y: 640 }, radius: 110 },
      { id: 'spider-a', monsterId: 'venom-spider', position: { x: 760, y: 430 }, radius: 100 },
      { id: 'foreman-a', monsterId: 'iron-foreman', position: { x: 1010, y: 540 }, radius: 100 },
      { id: 'mine-elite-a', monsterId: 'mine-elite', position: { x: 1130, y: 330 }, radius: 85 }
    ]
  }
];

export const getMap = (id: string): MapConfig => {
  const map = maps.find((candidate) => candidate.id === id);
  if (!map) {
    throw new Error(`Unknown map: ${id}`);
  }
  return map;
};
