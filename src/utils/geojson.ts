import type { Polygon, Point, Feature, FeatureCollection } from 'geojson';

/**
 * Check if a point is inside a polygon using ray casting algorithm
 */
export function pointInPolygon(
  point: Point['coordinates'],
  polygon: Polygon
): boolean {
  const [x, y] = point;
  let inside = false;

  for (const ring of polygon.coordinates) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i];
      const [xj, yj] = ring[j];

      const intersect =
        yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
      if (intersect) inside = !inside;
    }
  }

  return inside;
}

/**
 * Calculate distance between two points in meters (Haversine formula)
 */
export function distance(
  point1: [number, number],
  point2: [number, number]
): number {
  const R = 6371000; // Earth radius in meters
  const [lat1, lon1] = point1;
  const [lat2, lon2] = point2;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculate bearing between two points in degrees
 */
export function bearing(
  point1: [number, number],
  point2: [number, number]
): number {
  const [lat1, lon1] = point1;
  const [lat2, lon2] = point2;

  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const lat1Rad = (lat1 * Math.PI) / 180;
  const lat2Rad = (lat2 * Math.PI) / 180;

  const y = Math.sin(dLon) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLon);

  let brng = Math.atan2(y, x);
  brng = (brng * 180) / Math.PI;
  brng = (brng + 360) % 360;

  return brng;
}

/**
 * Interpolate a point along a polyline at a given progress (0-1)
 */
export function interpolateAlongLine(
  coordinates: [number, number][],
  progress: number
): [number, number] {
  if (coordinates.length === 0) {
    throw new Error('Coordinates array is empty');
  }
  if (coordinates.length === 1) {
    return coordinates[0];
  }

  // Clamp progress to [0, 1]
  const clampedProgress = Math.max(0, Math.min(1, progress));

  // Calculate total length
  let totalLength = 0;
  const segmentLengths: number[] = [];
  for (let i = 0; i < coordinates.length - 1; i++) {
    const len = distance(coordinates[i], coordinates[i + 1]);
    segmentLengths.push(len);
    totalLength += len;
  }

  if (totalLength === 0) {
    return coordinates[0];
  }

  // Find the segment and position within it
  const targetLength = totalLength * clampedProgress;
  let accumulatedLength = 0;

  for (let i = 0; i < segmentLengths.length; i++) {
    if (accumulatedLength + segmentLengths[i] >= targetLength) {
      const segmentProgress =
        (targetLength - accumulatedLength) / segmentLengths[i];
      const [lat1, lon1] = coordinates[i];
      const [lat2, lon2] = coordinates[i + 1];

      return [
        lat1 + (lat2 - lat1) * segmentProgress,
        lon1 + (lon2 - lon1) * segmentProgress,
      ];
    }
    accumulatedLength += segmentLengths[i];
  }

  // If we reach here, return the last point
  return coordinates[coordinates.length - 1];
}
