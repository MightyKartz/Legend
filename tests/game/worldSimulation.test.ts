import { describe, expect, it } from 'vitest';

import { getMap } from '../../src/game/data/maps';
import {
  createGroundDrop,
  createWorldSimulation,
  getEntity,
  getPlayer,
  getVisibleEntities,
  isPositionBlocked,
  moveEntity,
  pickupGroundDrop,
  transitionEntity
} from '../../src/game/world';

describe('world simulation', () => {
  it('initializes the three MVP maps with the player in red-soil town', () => {
    const world = createWorldSimulation({ playerName: '开荒者' });

    expect(world.maps.map((map) => map.id)).toEqual(['red-soil-town', 'outer-wastes', 'black-iron-mine']);
    expect(getPlayer(world)).toMatchObject({
      type: 'player',
      name: '开荒者',
      mapId: 'red-soil-town',
      position: getMap('red-soil-town').playerSpawn
    });
  });

  it('applies town to wastes to mine transitions through configured gates', () => {
    const world = createWorldSimulation();
    const player = getPlayer(world);

    const townTransition = transitionEntity(world, player.id, { x: 1300, y: 520 });

    expect(townTransition).toMatchObject({ id: 'town-to-wastes', toMapId: 'outer-wastes' });
    expect(getEntity(world, player.id)).toMatchObject({
      mapId: 'outer-wastes',
      position: { x: 160, y: 520 }
    });

    const mineTransition = transitionEntity(world, player.id, { x: 1300, y: 820 });

    expect(mineTransition).toMatchObject({ id: 'wastes-to-mine', toMapId: 'black-iron-mine' });
    expect(getEntity(world, player.id)).toMatchObject({
      mapId: 'black-iron-mine',
      position: { x: 190, y: 760 }
    });
  });

  it('blocks movement into collision rectangles and preserves the prior position', () => {
    const world = createWorldSimulation();
    const player = getPlayer(world);
    const before = { ...player.position };

    const movement = moveEntity(world, player.id, { x: 40, y: 40 });

    expect(isPositionBlocked(getMap('red-soil-town'), { x: 40, y: 40 }, player.radius)).toBe(true);
    expect(movement).toEqual({ moved: false, reason: 'blocked', position: before });
    expect(getEntity(world, player.id)?.position).toEqual(before);
  });

  it('keeps eight to twelve town AI players or NPCs visible', () => {
    const world = createWorldSimulation();

    const visibleTownPopulation = getVisibleEntities(world, 'red-soil-town').filter((entity) =>
      entity.type === 'ai-player' || entity.type === 'npc'
    );

    expect(visibleTownPopulation.length).toBeGreaterThanOrEqual(8);
    expect(visibleTownPopulation.length).toBeLessThanOrEqual(12);
    expect(visibleTownPopulation.some((entity) => entity.type === 'ai-player')).toBe(true);
    expect(visibleTownPopulation.some((entity) => entity.type === 'npc')).toBe(true);
  });

  it('lets nearby players pick up ground drops exactly once', () => {
    const world = createWorldSimulation();
    const player = getPlayer(world);
    player.mapId = 'outer-wastes';
    player.position = { x: 520, y: 470 };

    const drop = createGroundDrop(world, {
      itemId: 'wolf-fang',
      quantity: 2,
      gold: 7,
      mapId: 'outer-wastes',
      position: { x: 528, y: 472 },
      createdAtMs: 1_000
    });

    const pickup = pickupGroundDrop(world, player.id, drop.id, { nowMs: 1_500 });

    expect(pickup).toMatchObject({
      pickedUp: true,
      itemId: 'wolf-fang',
      quantity: 2,
      gold: 7
    });
    expect(getEntity(world, drop.id)).toBeUndefined();
    expect(getPlayer(world).inventory).toContainEqual({ itemId: 'wolf-fang', quantity: 2 });
    expect(getPlayer(world).gold).toBe(7);
    expect(pickupGroundDrop(world, player.id, drop.id)).toEqual({ pickedUp: false, reason: 'missing-drop' });
  });
});
