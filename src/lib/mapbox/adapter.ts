import maplibregl from 'maplibre-gl';
import MapboxDraw from '@mapbox/mapbox-gl-draw';
import type {
  MapAdapter,
  DroneMapAdapter,
  MapOptions,
  MapInstance,
  ZoneStyle,
} from '../../machines/types';
import type { Polygon, Feature } from 'geojson';

export class MapboxAdapter implements DroneMapAdapter {
  private map: maplibregl.Map | null = null;
  private draw: MapboxDraw | null = null;
  private drones: Map<string, maplibregl.Marker> = new Map();
  private zones: Map<string, string> = new Map(); // Store source IDs
  private onShapeDrawnCallback?: (feature: Feature) => void;
  private onShapeEditedCallback?: (feature: Feature) => void;
  private onZoneEditedCallbacks: Map<string, (polygon: Polygon) => void> = new Map();

  initialize(container: HTMLElement, options: MapOptions): MapInstance {
    this.map = new maplibregl.Map({
      container,
      style: 'https://demotiles.maplibre.org/style.json',
      center: [options.center[0], options.center[1]],
      zoom: options.zoom,
    });

    this.draw = new MapboxDraw({
      displayControlsDefault: false,
      controls: {
        polygon: true,
        line_string: true,
        trash: true,
      },
    });

    this.map.addControl(this.draw);

    this.map.on('draw.create', (e) => {
      const feature = e.features[0] as Feature;
      this.onShapeDrawnCallback?.(feature);
    });

    this.map.on('draw.update', (e) => {
      const feature = e.features[0] as Feature;
      this.onShapeEditedCallback?.(feature);
    });

    return this.map as MapInstance;
  }

  addGeoJSON(geojson: Feature): void {
    if (!this.map || !this.draw) return;
    this.draw.add(geojson);
  }

  setDrawMode(enabled: boolean, type: 'polygon' | 'polyline'): void {
    if (!this.draw) return;
    if (enabled) {
      this.draw.changeMode(`draw_${type === 'polygon' ? 'polygon' : 'line_string'}`);
    } else {
      this.draw.changeMode('simple_select');
    }
  }

  setEditMode(enabled: boolean, featureId?: string): void {
    if (!this.draw) return;
    if (enabled && featureId) {
      const feature = this.draw.get(featureId);
      if (feature) {
        this.draw.changeMode('direct_select', { featureIds: [featureId] });
      }
    } else {
      this.draw.changeMode('simple_select');
    }
  }

  onShapeDrawn(callback: (feature: Feature) => void): void {
    this.onShapeDrawnCallback = callback;
  }

  onShapeEdited(callback: (feature: Feature) => void): void {
    this.onShapeEditedCallback = callback;
  }

  destroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  // Drone-specific methods
  addDrone(id: string, position: [number, number], heading: number): void {
    if (!this.map) return;

    const el = document.createElement('div');
    el.className = 'drone-marker';
    el.style.width = '20px';
    el.style.height = '20px';
    el.style.backgroundColor = '#3B82F6';
    el.style.border = '2px solid white';
    el.style.borderRadius = '50%';
    el.style.boxShadow = '0 2px 4px rgba(0,0,0,0.3)';
    el.style.transform = `rotate(${heading}deg)`;
    el.style.transformOrigin = 'center';

    const marker = new maplibregl.Marker(el)
      .setLngLat(position)
      .addTo(this.map);

    this.drones.set(id, marker);
  }

  updateDronePosition(id: string, position: [number, number], heading: number): void {
    const marker = this.drones.get(id);
    if (!marker) return;

    marker.setLngLat(position);
    const el = marker.getElement();
    if (el) {
      el.style.transform = `rotate(${heading}deg)`;
    }
  }

  removeDrone(id: string): void {
    const marker = this.drones.get(id);
    if (marker) {
      marker.remove();
      this.drones.delete(id);
    }
  }

  addZone(id: string, polygon: Polygon, style: ZoneStyle): void {
    if (!this.map) return;

    const sourceId = `zone-${id}`;
    const layerId = `zone-${id}-fill`;
    const outlineId = `zone-${id}-outline`;

    this.map.addSource(sourceId, {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: polygon,
      },
    });

    this.map.addLayer({
      id: layerId,
      type: 'fill',
      source: sourceId,
      paint: {
        'fill-color': style.fillColor,
        'fill-opacity': style.fillOpacity,
      },
    });

    this.map.addLayer({
      id: outlineId,
      type: 'line',
      source: sourceId,
      paint: {
        'line-color': style.strokeColor,
        'line-width': style.strokeWidth,
        'line-opacity': style.strokeOpacity,
      },
    });

    this.zones.set(id, sourceId);
  }

  updateZone(id: string, polygon: Polygon): void {
    const sourceId = this.zones.get(id);
    if (!this.map || !sourceId) return;

    const source = this.map.getSource(sourceId) as maplibregl.GeoJSONSource;
    if (source) {
      source.setData({
        type: 'Feature',
        geometry: polygon,
      });
    }
  }

  setZoneEditable(id: string, editable: boolean): void {
    if (!this.map || !this.draw) return;

    const sourceId = this.zones.get(id);
    if (!sourceId) return;

    // For Mapbox, we need to add the zone to the draw control for editing
    if (editable) {
      const source = this.map.getSource(sourceId) as maplibregl.GeoJSONSource;
      if (source) {
        source.getData().then((data: any) => {
          if (data.type === 'FeatureCollection' && data.features.length > 0) {
            const feature = data.features[0];
            // Set a unique ID if not present
            if (!feature.id) {
              feature.id = sourceId;
            }
            this.draw?.add(feature);
            this.draw?.changeMode('direct_select', { featureIds: [feature.id] });
            
            // Listen for updates
            this.map?.on('draw.update', (e: any) => {
              if (e.features && e.features.length > 0) {
                const updatedFeature = e.features[0];
                if (updatedFeature.id === feature.id && updatedFeature.geometry.type === 'Polygon') {
                  const callback = this.onZoneEditedCallbacks.get(id);
                  callback?.(updatedFeature.geometry as Polygon);
                }
              }
            });
          }
        });
      }
    } else {
      // Remove from draw control
      const allFeatures = this.draw.getAll();
      const featureToRemove = allFeatures.features.find((f: any) => f.id === sourceId);
      if (featureToRemove) {
        this.draw.delete(featureToRemove.id);
      }
    }
  }

  onZoneEdited(id: string, callback: (polygon: Polygon) => void): void {
    this.onZoneEditedCallbacks.set(id, callback);
  }

  checkPointInPolygon(point: [number, number], polygon: Polygon): boolean {
    // Simple ray casting algorithm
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
