import type { Polygon, Feature } from 'geojson';

export interface Drone {
  id: string;
  position: [number, number]; // [lng, lat]
  heading: number; // degrees (0-360)
  speed: number; // m/s
  pathProgress: number; // 0-1
  status: 'flying' | 'violation' | 'safe';
}

export interface Violation {
  droneId: string;
  zoneId: 'geofence' | 'protected';
  type: 'entered' | 'exited';
  timestamp: number;
}

export interface ZoneStyle {
  fillColor: string;
  fillOpacity: number;
  strokeColor: string;
  strokeWidth: number;
  strokeOpacity: number;
}

export interface MapOptions {
  center: [number, number];
  zoom: number;
}

export interface MapInstance {
  // Base map instance - library specific
  [key: string]: any;
}

export interface MapAdapter {
  initialize(container: HTMLElement, options: MapOptions): MapInstance | Promise<MapInstance>;
  addGeoJSON(geojson: Feature): void;
  setDrawMode(enabled: boolean, type: 'polygon' | 'polyline'): void;
  setEditMode(enabled: boolean, featureId?: string): void;
  onShapeDrawn(callback: (feature: Feature) => void): void;
  onShapeEdited(callback: (feature: Feature) => void): void;
  destroy(): void;
}

export interface DroneMapAdapter extends MapAdapter {
  // Drone-specific methods
  addDrone(id: string, position: [number, number], heading: number): void;
  updateDronePosition(id: string, position: [number, number], heading: number): void;
  removeDrone(id: string): void;
  addZone(id: string, polygon: Polygon, style: ZoneStyle): void;
  updateZone(id: string, polygon: Polygon): void;
  setZoneEditable(id: string, editable: boolean): void;
  onZoneEdited(id: string, callback: (polygon: Polygon) => void): void;
  checkPointInPolygon(point: [number, number], polygon: Polygon): boolean;
}

export interface DroneScenarioContext {
  drones: Drone[];
  geofence: Polygon;
  protectedArea: Polygon;
  violations: Violation[];
  selectedDroneId: string | null;
  animationSpeed: number; // multiplier (0.5, 1, 2, 4)
}
