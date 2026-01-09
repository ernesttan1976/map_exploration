import { Map, View } from 'ol';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';
import { Draw, Modify } from 'ol/interaction';
import { GeoJSON } from 'ol/format';
import { Style, Fill, Stroke, Circle } from 'ol/style';
import { Point } from 'ol/geom';
import { Feature } from 'ol';
import type { Geometry } from 'ol/geom';
import type {
  MapAdapter,
  DroneMapAdapter,
  MapOptions,
  MapInstance,
  ZoneStyle,
} from '../../machines/types';
import type { Polygon, Feature } from 'geojson';

export class OpenLayersAdapter implements DroneMapAdapter {
  private map: Map | null = null;
  private droneSource: VectorSource;
  private zoneSource: VectorSource;
  private drawSource: VectorSource;
  private drones: Map<string, Feature<Geometry>> = new Map();
  private zones: Map<string, Feature<Geometry>> = new Map();
  private draw: Draw | null = null;
  private modify: Modify | null = null;
  private onShapeDrawnCallback?: (feature: Feature) => void;
  private onShapeEditedCallback?: (feature: Feature) => void;
  private onZoneEditedCallbacks: Map<string, (polygon: Polygon) => void> = new Map();
  private geoJsonFormat: GeoJSON;

  constructor() {
    this.droneSource = new VectorSource();
    this.zoneSource = new VectorSource();
    this.drawSource = new VectorSource();
    this.geoJsonFormat = new GeoJSON();
  }

  initialize(container: HTMLElement, options: MapOptions): MapInstance {
    this.map = new Map({
      target: container,
      layers: [
        new TileLayer({
          source: new OSM(),
        }),
        new VectorLayer({
          source: this.zoneSource,
        }),
        new VectorLayer({
          source: this.droneSource,
        }),
        new VectorLayer({
          source: this.drawSource,
        }),
      ],
      view: new View({
        center: [options.center[0], options.center[1]],
        zoom: options.zoom,
        projection: 'EPSG:4326',
      }),
    });

    this.modify = new Modify({ source: this.drawSource });
    this.map.addInteraction(this.modify);

    this.modify.on('modifyend', (e) => {
      e.features.forEach((feature) => {
        const geoJson = this.geoJsonFormat.writeFeatureObject(feature) as Feature;
        this.onShapeEditedCallback?.(geoJson);
      });
    });

    return this.map as MapInstance;
  }

  addGeoJSON(geojson: Feature): void {
    if (!this.map) return;
    const feature = this.geoJsonFormat.readFeature(geojson);
    this.drawSource.addFeature(feature);
  }

  setDrawMode(enabled: boolean, type: 'polygon' | 'polyline'): void {
    if (!this.map) return;

    if (this.draw) {
      this.map.removeInteraction(this.draw);
      this.draw = null;
    }

    if (enabled) {
      this.draw = new Draw({
        source: this.drawSource,
        type: type === 'polygon' ? 'Polygon' : 'LineString',
      });

      this.draw.on('drawend', (e) => {
        const feature = e.feature;
        const geoJson = this.geoJsonFormat.writeFeatureObject(feature) as Feature;
        this.onShapeDrawnCallback?.(geoJson);
      });

      this.map.addInteraction(this.draw);
    }
  }

  setEditMode(enabled: boolean, featureId?: string): void {
    // Edit mode is handled by modify interaction
  }

  onShapeDrawn(callback: (feature: Feature) => void): void {
    this.onShapeDrawnCallback = callback;
  }

  onShapeEdited(callback: (feature: Feature) => void): void {
    this.onShapeEditedCallback = callback;
  }

  destroy(): void {
    if (this.map) {
      this.map.setTarget(undefined);
      this.map = null;
    }
  }

  // Drone-specific methods
  addDrone(id: string, position: [number, number], heading: number): void {
    const point = new Point(position);
    const feature = new Feature({
      geometry: point,
      id,
      heading,
    });

    feature.setStyle(
      new Style({
        image: new Circle({
          radius: 10,
          fill: new Fill({ color: '#3B82F6' }),
          stroke: new Stroke({ color: 'white', width: 2 }),
        }),
      })
    );

    this.droneSource.addFeature(feature);
    this.drones.set(id, feature);
  }

  updateDronePosition(id: string, position: [number, number], heading: number): void {
    const feature = this.drones.get(id);
    if (!feature) return;

    const geometry = feature.getGeometry();
    if (geometry) {
      geometry.setCoordinates(position);
    }
    feature.set('heading', heading);
  }

  removeDrone(id: string): void {
    const feature = this.drones.get(id);
    if (feature) {
      this.droneSource.removeFeature(feature);
      this.drones.delete(id);
    }
  }

  addZone(id: string, polygon: Polygon, style: ZoneStyle): void {
    const feature = this.geoJsonFormat.readFeature({
      type: 'Feature',
      geometry: polygon,
      properties: { id },
    }) as Feature<Geometry>;

    feature.setStyle(
      new Style({
        fill: new Fill({
          color: style.fillColor + Math.round(style.fillOpacity * 255).toString(16).padStart(2, '0'),
        }),
        stroke: new Stroke({
          color: style.strokeColor,
          width: style.strokeWidth,
        }),
      })
    );

    this.zoneSource.addFeature(feature);
    this.zones.set(id, feature);
  }

  updateZone(id: string, polygon: Polygon): void {
    const feature = this.zones.get(id);
    if (!feature) return;

    const newFeature = this.geoJsonFormat.readFeature({
      type: 'Feature',
      geometry: polygon,
      properties: { id },
    }) as Feature<Geometry>;

    feature.setGeometry(newFeature.getGeometry() || null);
  }

  setZoneEditable(id: string, editable: boolean): void {
    const feature = this.zones.get(id);
    if (!feature || !this.modify) return;

    if (editable) {
      // Add to modify source temporarily for editing
      if (!this.drawSource.getFeatures().includes(feature)) {
        this.drawSource.addFeature(feature);
      }
      this.modify.setActive(true);
      
      // Listen for modifications
      const modifyEnd = () => {
        const geoJson = this.geoJsonFormat.writeFeatureObject(feature) as Feature;
        if (geoJson.geometry.type === 'Polygon') {
          const callback = this.onZoneEditedCallbacks.get(id);
          callback?.(geoJson.geometry);
        }
      };
      
      feature.on('change', modifyEnd);
    } else {
      this.drawSource.removeFeature(feature);
      this.modify.setActive(false);
    }
  }

  onZoneEdited(id: string, callback: (polygon: Polygon) => void): void {
    this.onZoneEditedCallbacks.set(id, callback);
  }

  checkPointInPolygon(point: [number, number], polygon: Polygon): boolean {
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
}
