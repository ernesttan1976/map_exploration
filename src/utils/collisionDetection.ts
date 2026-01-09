import type { Polygon, Point } from 'geojson';
import { pointInPolygon } from './geojson';

export interface CollisionResult {
  inGeofence: boolean;
  inProtectedArea: boolean;
  isViolation: boolean;
}

/**
 * Check if a point collides with zones
 */
export function checkCollision(
  point: Point['coordinates'],
  geofence: Polygon,
  protectedArea: Polygon
): CollisionResult {
  const inGeofence = pointInPolygon(point, geofence);
  const inProtectedArea = pointInPolygon(point, protectedArea);
  const isViolation = inProtectedArea || !inGeofence;

  return {
    inGeofence,
    inProtectedArea,
    isViolation,
  };
}

/**
 * Determine violation type based on collision result
 */
export function getViolationType(
  result: CollisionResult
): 'geofence_exit' | 'protected_enter' | null {
  if (result.inProtectedArea) {
    return 'protected_enter';
  }
  if (!result.inGeofence) {
    return 'geofence_exit';
  }
  return null;
}
