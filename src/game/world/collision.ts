import type { MapConfig, Position, Rect } from '../data/types';

export type MovementBlockReason = 'bounds' | 'blocked';

export const containsPoint = (rect: Rect, position: Position): boolean =>
  position.x >= rect.x &&
  position.x <= rect.x + rect.width &&
  position.y >= rect.y &&
  position.y <= rect.y + rect.height;

const containsCircleCenter = (rect: Rect, position: Position, radius: number): boolean =>
  position.x >= rect.x - radius &&
  position.x <= rect.x + rect.width + radius &&
  position.y >= rect.y - radius &&
  position.y <= rect.y + rect.height + radius;

export const getMovementBlockReason = (
  map: MapConfig,
  position: Position,
  radius = 0
): MovementBlockReason | undefined => {
  const insideBounds =
    position.x - radius >= map.bounds.x &&
    position.x + radius <= map.bounds.x + map.bounds.width &&
    position.y - radius >= map.bounds.y &&
    position.y + radius <= map.bounds.y + map.bounds.height;

  if (!insideBounds) {
    return 'bounds';
  }

  return map.blocked.some((rect) => containsCircleCenter(rect, position, radius)) ? 'blocked' : undefined;
};

export const isPositionBlocked = (map: MapConfig, position: Position, radius = 0): boolean =>
  getMovementBlockReason(map, position, radius) !== undefined;

