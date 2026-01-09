import { Loader } from '@googlemaps/js-api-loader';
import type {
  MapAdapter,
  DroneMapAdapter,
  MapOptions,
  MapInstance,
  ZoneStyle,
} from '../../machines/types';
import type { Polygon, Feature } from 'geojson';

export class GoogleMapsAdapter implements DroneMapAdapter {
  private map: google.maps.Map | null = null;
  private drones: Map<string, google.maps.Marker> = new Map();
  private zones: Map<string, google.maps.Polygon> = new Map();
  private drawingManager: google.maps.drawing.DrawingManager | null = null;
  private onShapeDrawnCallback?: (feature: Feature) => void;
  private onShapeEditedCallback?: (feature: Feature) => void;
  private onZoneEditedCallbacks: Map<string, (polygon: Polygon) => void> = new Map();
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || '';
  }

  async initialize(container: HTMLElement, options: MapOptions): Promise<MapInstance> {
    if (!this.apiKey) {
      throw new Error('Google Maps API key is required. Set VITE_GOOGLE_MAPS_API_KEY in your .env file');
    }

    const loader = new Loader({
      apiKey: this.apiKey,
      version: 'weekly',
      libraries: ['drawing', 'geometry'],
    });

    await loader.load();

    // @ts-ignore - google.maps is loaded dynamically
    this.map = new google.maps.Map(container, {
      center: { lat: options.center[1], lng: options.center[0] },
      zoom: options.zoom,
    });

    // @ts-ignore - google.maps is loaded dynamically
    this.drawingManager = new google.maps.drawing.DrawingManager({
      drawingMode: null,
      drawingControl: true,
      drawingControlOptions: {
        position: google.maps.ControlPosition.TOP_CENTER,
        drawingModes: [google.maps.drawing.OverlayType.POLYGON, google.maps.drawing.OverlayType.POLYLINE],
      },
    });

    this.drawingManager.setMap(this.map);

    google.maps.event.addListener(this.drawingManager, 'overlaycomplete', (e: any) => {
      const overlay = e.overlay;
      const geoJson = this.googleMapsToGeoJSON(overlay);
      this.onShapeDrawnCallback?.(geoJson);

      if (overlay instanceof google.maps.Polygon || overlay instanceof google.maps.Polyline) {
        overlay.setEditable(true);
        google.maps.event.addListener(overlay.getPath(), 'set_at', () => {
          const updatedGeoJson = this.googleMapsToGeoJSON(overlay);
          this.onShapeEditedCallback?.(updatedGeoJson);
        });
        google.maps.event.addListener(overlay.getPath(), 'insert_at', () => {
          const updatedGeoJson = this.googleMapsToGeoJSON(overlay);
          this.onShapeEditedCallback?.(updatedGeoJson);
        });
      }
    });

    return this.map as MapInstance;
  }

  addGeoJSON(geojson: Feature): void {
    if (!this.map) return;
    const overlay = this.geoJSONToGoogleMaps(geojson);
    if (overlay) {
      overlay.setMap(this.map);
    }
  }

  setDrawMode(enabled: boolean, type: 'polygon' | 'polyline'): void {
    if (!this.drawingManager) return;
    if (enabled) {
      const mode = type === 'polygon' 
        ? google.maps.drawing.OverlayType.POLYGON 
        : google.maps.drawing.OverlayType.POLYLINE;
      this.drawingManager.setDrawingMode(mode);
    } else {
      this.drawingManager.setDrawingMode(null);
    }
  }

  setEditMode(enabled: boolean, featureId?: string): void {
    // Edit mode is handled by setting editable property
  }

  onShapeDrawn(callback: (feature: Feature) => void): void {
    this.onShapeDrawnCallback = callback;
  }

  onShapeEdited(callback: (feature: Feature) => void): void {
    this.onShapeEditedCallback = callback;
  }

  destroy(): void {
    if (this.map) {
      // Google Maps doesn't have a remove method, just clear references
      this.map = null;
    }
  }

  // Drone-specific methods
  addDrone(id: string, position: [number, number], heading: number): void {
    if (!this.map) return;

    const marker = new google.maps.Marker({
      position: { lat: position[1], lng: position[0] },
      map: this.map,
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: 10,
        fillColor: '#3B82F6',
        fillOpacity: 1,
        strokeColor: 'white',
        strokeWeight: 2,
        rotation: heading,
      },
    });

    this.drones.set(id, marker);
  }

  updateDronePosition(id: string, position: [number, number], heading: number): void {
    const marker = this.drones.get(id);
    if (!marker) return;

    marker.setPosition({ lat: position[1], lng: position[0] });
    if (marker.getIcon()) {
      const icon = marker.getIcon() as google.maps.Symbol;
      if (icon) {
        icon.rotation = heading;
        marker.setIcon(icon);
      }
    }
  }

  removeDrone(id: string): void {
    const marker = this.drones.get(id);
    if (marker) {
      marker.setMap(null);
      this.drones.delete(id);
    }
  }

  addZone(id: string, polygon: Polygon, style: ZoneStyle): void {
    if (!this.map) return;

    const paths = polygon.coordinates[0].map(
      (coord) => new google.maps.LatLng(coord[1], coord[0])
    );

    const zone = new google.maps.Polygon({
      paths,
      map: this.map,
      fillColor: style.fillColor,
      fillOpacity: style.fillOpacity,
      strokeColor: style.strokeColor,
      strokeWeight: style.strokeWidth,
      strokeOpacity: style.strokeOpacity,
    });

    this.zones.set(id, zone);
  }

  updateZone(id: string, polygon: Polygon): void {
    const zone = this.zones.get(id);
    if (!zone) return;

    const paths = polygon.coordinates[0].map(
      (coord) => new google.maps.LatLng(coord[1], coord[0])
    );
    zone.setPaths(paths);
  }

  setZoneEditable(id: string, editable: boolean): void {
    const zone = this.zones.get(id);
    if (!zone) return;

    zone.setEditable(editable);
    zone.setDraggable(editable);

    if (editable) {
      const callback = this.onZoneEditedCallbacks.get(id);
      if (callback) {
        google.maps.event.addListener(zone.getPath(), 'set_at', () => {
          const geoJson = this.googleMapsPolygonToGeoJSON(zone);
          callback(geoJson);
        });
        google.maps.event.addListener(zone.getPath(), 'insert_at', () => {
          const geoJson = this.googleMapsPolygonToGeoJSON(zone);
          callback(geoJson);
        });
      }
    }
  }

  onZoneEdited(id: string, callback: (polygon: Polygon) => void): void {
    this.onZoneEditedCallbacks.set(id, callback);
  }

  checkPointInPolygon(point: [number, number], polygon: Polygon): boolean {
    if (typeof google === 'undefined' || !google.maps) {
      // Fallback to simple ray casting if Google Maps API not loaded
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

    const latlng = new google.maps.LatLng(point[1], point[0]);
    const paths = polygon.coordinates[0].map(
      (coord) => new google.maps.LatLng(coord[1], coord[0])
    );
    const poly = new google.maps.Polygon({ paths });
    return google.maps.geometry.poly.containsLocation(latlng, poly);
  }

  private googleMapsToGeoJSON(overlay: any): Feature {
    if (overlay instanceof google.maps.Polygon) {
      return this.googleMapsPolygonToGeoJSON(overlay);
    } else if (overlay instanceof google.maps.Polyline) {
      const path = overlay.getPath();
      const coordinates: [number, number][] = [];
      path.forEach((latlng: google.maps.LatLng) => {
        coordinates.push([latlng.lng(), latlng.lat()]);
      });
      return {
        type: 'Feature',
        geometry: {
          type: 'LineString',
          coordinates,
        },
      };
    }
    throw new Error('Unsupported overlay type');
  }

  private googleMapsPolygonToGeoJSON(polygon: google.maps.Polygon): Feature {
    const path = polygon.getPath();
    const coordinates: [number, number][] = [];
    path.forEach((latlng: google.maps.LatLng) => {
      coordinates.push([latlng.lng(), latlng.lat()]);
    });
    // Close the polygon
    if (coordinates.length > 0 && coordinates[0] !== coordinates[coordinates.length - 1]) {
      coordinates.push(coordinates[0]);
    }
    return {
      type: 'Feature',
      geometry: {
        type: 'Polygon',
        coordinates: [coordinates],
      },
    };
  }

  private geoJSONToGoogleMaps(geojson: Feature): google.maps.Polygon | google.maps.Polyline | null {
    if (!this.map) return null;

    if (geojson.geometry.type === 'Polygon') {
      const polygon = geojson.geometry;
      const paths = polygon.coordinates[0].map(
        (coord) => new google.maps.LatLng(coord[1], coord[0])
      );
      return new google.maps.Polygon({
        paths,
        map: this.map,
      });
    } else if (geojson.geometry.type === 'LineString') {
      const lineString = geojson.geometry;
      const path = lineString.coordinates.map(
        (coord) => new google.maps.LatLng(coord[1], coord[0])
      );
      return new google.maps.Polyline({
        path,
        map: this.map,
      });
    }

    return null;
  }
}
