import L from 'leaflet';
import 'leaflet-draw';
import type {
  MapAdapter,
  DroneMapAdapter,
  MapOptions,
  MapInstance,
  ZoneStyle,
} from '../../machines/types';
import type { Polygon, Feature } from 'geojson';

// Fix default marker icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

export class LeafletAdapter implements DroneMapAdapter {
  private map: L.Map | null = null;
  private drones: Map<string, L.Marker> = new Map();
  private zones: Map<string, L.Polygon> = new Map();
  private drawControl: L.Control.Draw | null = null;
  private drawnItems: L.FeatureGroup;
  private onShapeDrawnCallback?: (feature: Feature) => void;
  private onShapeEditedCallback?: (feature: Feature) => void;
  private onZoneEditedCallbacks: Map<string, (polygon: Polygon) => void> = new Map();

  constructor() {
    this.drawnItems = L.featureGroup();
  }

  initialize(container: HTMLElement, options: MapOptions): MapInstance {
    this.map = L.map(container, {
      center: [options.center[1], options.center[0]], // Leaflet uses [lat, lng]
      zoom: options.zoom,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(this.map);

    this.drawnItems.addTo(this.map);

    // Set up draw control
    this.drawControl = new L.Control.Draw({
      edit: {
        featureGroup: this.drawnItems,
        remove: true,
      },
      draw: {
        polygon: true,
        polyline: true,
        rectangle: false,
        circle: false,
        marker: false,
      },
    });

    this.map.addControl(this.drawControl);

    // Handle draw events
    this.map.on(L.Draw.Event.CREATED, (e: L.DrawEvents.Created) => {
      const layer = e.layer;
      this.drawnItems.addLayer(layer);
      const geoJson = layer.toGeoJSON() as Feature;
      this.onShapeDrawnCallback?.(geoJson);
    });

    this.map.on(L.Draw.Event.EDITED, () => {
      this.drawnItems.eachLayer((layer) => {
        if (layer instanceof L.Polygon || layer instanceof L.Polyline) {
          const geoJson = layer.toGeoJSON() as Feature;
          this.onShapeEditedCallback?.(geoJson);
        }
      });
    });

    return this.map as MapInstance;
  }

  addGeoJSON(geojson: Feature): void {
    if (!this.map) return;
    const layer = L.geoJSON(geojson);
    this.drawnItems.addLayer(layer);
  }

  setDrawMode(enabled: boolean, type: 'polygon' | 'polyline'): void {
    // Draw mode is handled by the draw control
  }

  setEditMode(enabled: boolean, featureId?: string): void {
    // Edit mode is handled by the draw control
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

    const icon = L.divIcon({
      className: 'drone-marker',
      html: `<div style="transform: rotate(${heading}deg); width: 20px; height: 20px; background: #3B82F6; border: 2px solid white; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });

    const marker = L.marker([position[1], position[0]], { icon });
    marker.addTo(this.map);
    this.drones.set(id, marker);
  }

  updateDronePosition(id: string, position: [number, number], heading: number): void {
    const marker = this.drones.get(id);
    if (!marker || !this.map) return;

    marker.setLatLng([position[1], position[0]]);
    const icon = L.divIcon({
      className: 'drone-marker',
      html: `<div style="transform: rotate(${heading}deg); width: 20px; height: 20px; background: #3B82F6; border: 2px solid white; border-radius: 50%; box-shadow: 0 2px 4px rgba(0,0,0,0.3);"></div>`,
      iconSize: [20, 20],
      iconAnchor: [10, 10],
    });
    marker.setIcon(icon);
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

    const latlngs = polygon.coordinates[0].map((coord) => [coord[1], coord[0]] as [number, number]);
    const zone = L.polygon(latlngs, {
      color: style.strokeColor,
      fillColor: style.fillColor,
      fillOpacity: style.fillOpacity,
      weight: style.strokeWidth,
      opacity: style.strokeOpacity,
    });

    zone.addTo(this.map);
    this.zones.set(id, zone);
  }

  updateZone(id: string, polygon: Polygon): void {
    const zone = this.zones.get(id);
    if (!zone) return;

    const latlngs = polygon.coordinates[0].map((coord) => [coord[1], coord[0]] as [number, number]);
    zone.setLatLngs(latlngs);
  }

  setZoneEditable(id: string, editable: boolean): void {
    const zone = this.zones.get(id);
    if (!zone || !this.map) return;

    if (editable) {
      // Add zone to drawnItems for editing
      if (!this.drawnItems.hasLayer(zone)) {
        this.drawnItems.addLayer(zone);
      }
      
      // Enable edit mode
      if (this.drawControl) {
        const editHandler = (this.drawControl as any)._toolbars?.edit?._modes?.edit?.handler;
        if (editHandler) {
          editHandler.enable();
        }
      }

      // Listen for edit events
      zone.on('edit', () => {
        const geoJson = zone.toGeoJSON() as Feature;
        if (geoJson.geometry.type === 'Polygon') {
          const callback = this.onZoneEditedCallbacks.get(id);
          callback?.(geoJson.geometry);
        }
      });
    } else {
      zone.off('edit');
      this.drawnItems.removeLayer(zone);
    }
  }

  onZoneEdited(id: string, callback: (polygon: Polygon) => void): void {
    this.onZoneEditedCallbacks.set(id, callback);
  }

  checkPointInPolygon(point: [number, number], polygon: Polygon): boolean {
    // Use Leaflet's point in polygon check
    const latlngs = polygon.coordinates[0].map((coord) => [coord[1], coord[0]] as [number, number]);
    const poly = L.polygon(latlngs);
    const latlng = L.latLng(point[1], point[0]);
    return poly.getBounds().contains(latlng) && this.pointInPolygonSimple(latlng, latlngs);
  }

  private pointInPolygonSimple(point: L.LatLng, polygon: [number, number][]): boolean {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i][0], yi = polygon[i][1];
      const xj = polygon[j][0], yj = polygon[j][1];
      const intersect = ((yi > point.lat) !== (yj > point.lat)) &&
        (point.lng < (xj - xi) * (point.lat - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }
}
