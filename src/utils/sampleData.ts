import type { FeatureCollection, Polygon, LineString } from 'geojson';

/**
 * Simple polygon examples
 */
export const simplePolygons: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      id: 'square',
      properties: { name: 'Square' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-122.4, 37.8],
            [-122.3, 37.8],
            [-122.3, 37.9],
            [-122.4, 37.9],
            [-122.4, 37.8],
          ],
        ],
      },
    },
    {
      type: 'Feature',
      id: 'triangle',
      properties: { name: 'Triangle' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          [
            [-122.35, 37.75],
            [-122.3, 37.8],
            [-122.4, 37.8],
            [-122.35, 37.75],
          ],
        ],
      },
    },
  ],
};

/**
 * Complex polygon with hole
 */
export const complexPolygon: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      id: 'polygon-with-hole',
      properties: { name: 'Polygon with Hole' },
      geometry: {
        type: 'Polygon',
        coordinates: [
          // Outer ring
          [
            [-122.45, 37.75],
            [-122.35, 37.75],
            [-122.35, 37.85],
            [-122.45, 37.85],
            [-122.45, 37.75],
          ],
          // Inner ring (hole)
          [
            [-122.42, 37.78],
            [-122.38, 37.78],
            [-122.38, 37.82],
            [-122.42, 37.82],
            [-122.42, 37.78],
          ],
        ],
      },
    },
  ],
};

/**
 * Sample polylines (routes)
 */
export const sampleRoutes: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      id: 'route-1',
      properties: { name: 'Route 1', color: '#FF0000' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-122.5, 37.7],
          [-122.4, 37.75],
          [-122.3, 37.8],
          [-122.2, 37.85],
        ],
      },
    },
    {
      type: 'Feature',
      id: 'route-2',
      properties: { name: 'Route 2', color: '#00FF00' },
      geometry: {
        type: 'LineString',
        coordinates: [
          [-122.45, 37.7],
          [-122.35, 37.8],
          [-122.25, 37.9],
        ],
      },
    },
  ],
};

/**
 * Point cluster example
 */
export const pointCluster: FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      id: 'point-1',
      properties: { name: 'Point 1' },
      geometry: {
        type: 'Point',
        coordinates: [-122.4, 37.8],
      },
    },
    {
      type: 'Feature',
      id: 'point-2',
      properties: { name: 'Point 2' },
      geometry: {
        type: 'Point',
        coordinates: [-122.38, 37.82],
      },
    },
    {
      type: 'Feature',
      id: 'point-3',
      properties: { name: 'Point 3' },
      geometry: {
        type: 'Point',
        coordinates: [-122.42, 37.78],
      },
    },
  ],
};
