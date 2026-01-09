import type { LineString } from 'geojson';

export interface DronePath {
  id: string;
  name: string;
  path: LineString;
  duration: number; // seconds
  speed: number; // m/s
}

/**
 * Default geofence - large operational boundary
 * Centered around San Francisco area
 */
export const defaultGeofence: GeoJSON.Polygon = {
  type: 'Polygon',
  coordinates: [
    [
      [-122.5, 37.7],
      [-122.3, 37.7],
      [-122.3, 37.9],
      [-122.5, 37.9],
      [-122.5, 37.7],
    ],
  ],
};

/**
 * Default protected area - restricted zone
 * Smaller area within the geofence
 */
export const defaultProtectedArea: GeoJSON.Polygon = {
  type: 'Polygon',
  coordinates: [
    [
      [-122.42, 37.78],
      [-122.38, 37.78],
      [-122.38, 37.82],
      [-122.42, 37.82],
      [-122.42, 37.78],
    ],
  ],
};

/**
 * 4 Drone flight paths
 * Paths are designed to intersect with zones to demonstrate violations
 */
export const dronePaths: DronePath[] = [
  {
    id: 'drone-1',
    name: 'Drone Alpha',
    path: {
      type: 'LineString',
      coordinates: [
        [-122.52, 37.75], // Start outside geofence
        [-122.48, 37.76],
        [-122.45, 37.77],
        [-122.42, 37.78], // Enters geofence
        [-122.40, 37.79],
        [-122.38, 37.80], // Enters protected area
        [-122.36, 37.81],
        [-122.34, 37.82], // Exits protected area
        [-122.32, 37.83],
        [-122.30, 37.84], // Exits geofence
        [-122.28, 37.85],
      ],
    },
    duration: 120, // 2 minutes
    speed: 10, // 10 m/s
  },
  {
    id: 'drone-2',
    name: 'Drone Beta',
    path: {
      type: 'LineString',
      coordinates: [
        [-122.35, 37.75],
        [-122.37, 37.76],
        [-122.39, 37.77],
        [-122.40, 37.78], // Enters geofence
        [-122.40, 37.79],
        [-122.40, 37.80], // Enters protected area
        [-122.40, 37.81],
        [-122.40, 37.82], // Exits protected area
        [-122.40, 37.83],
        [-122.40, 37.84], // Exits geofence
        [-122.40, 37.85],
      ],
    },
    duration: 100, // ~1.67 minutes
    speed: 12, // 12 m/s
  },
  {
    id: 'drone-3',
    name: 'Drone Gamma',
    path: {
      type: 'LineString',
      coordinates: [
        [-122.45, 37.85],
        [-122.43, 37.84],
        [-122.41, 37.83],
        [-122.39, 37.82], // Enters geofence
        [-122.37, 37.81],
        [-122.35, 37.80], // Stays within geofence, avoids protected
        [-122.33, 37.79],
        [-122.31, 37.78],
        [-122.29, 37.77], // Exits geofence
        [-122.27, 37.76],
      ],
    },
    duration: 90, // 1.5 minutes
    speed: 15, // 15 m/s
  },
  {
    id: 'drone-4',
    name: 'Drone Delta',
    path: {
      type: 'LineString',
      coordinates: [
        [-122.32, 37.75],
        [-122.34, 37.76],
        [-122.36, 37.77],
        [-122.38, 37.78], // Enters geofence
        [-122.39, 37.79], // Enters protected area
        [-122.40, 37.80],
        [-122.41, 37.81], // Exits protected area
        [-122.42, 37.82],
        [-122.43, 37.83],
        [-122.44, 37.84], // Exits geofence
        [-122.45, 37.85],
      ],
    },
    duration: 110, // ~1.83 minutes
    speed: 11, // 11 m/s
  },
];
