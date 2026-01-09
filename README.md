# Map Frontend Playground

A comprehensive React playground for comparing major map frontend libraries with a focus on drone geofence scenarios, shape editing, and state machine integration.

## Features

- **4 Map Libraries**: Leaflet, Mapbox/Maplibre, OpenLayers, and Google Maps
- **Drone Scenario Demo**: 4 animated drones flying in/out of geofence and protected areas
- **Zone Editing**: Full editing capabilities for geofence and protected area polygons
- **State Machine Integration**: XState-based state management for complex map interactions
- **Real-time Collision Detection**: Point-in-polygon detection for zone violations
- **Multiple Demo Modes**: Drone scenario, drawing, and tile provider demos

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Clone the repository
2. Install dependencies:

```bash
npm install
```

3. (Optional) For Google Maps, create a `.env` file:

```bash
VITE_GOOGLE_MAPS_API_KEY=your_api_key_here
```

4. Start the development server:

```bash
npm run dev
```

5. Open your browser to `http://localhost:5173`

## Project Structure

```
src/
├── components/
│   ├── Layout/          # Navigation and layout components
│   ├── MapDemos/        # Library-specific demo components
│   ├── Controls/        # UI controls (state machine viz, etc.)
│   ├── DroneScenario/    # Drone scenario components
│   └── Shared/          # Shared components
├── lib/                 # Library adapters (Leaflet, Mapbox, etc.)
├── machines/            # XState state machines
├── hooks/              # React hooks
└── utils/               # Utility functions (animation, collision detection, etc.)
```

## Map Libraries

### Leaflet
- Lightweight and widely adopted
- Uses `leaflet-draw` for shape editing
- Custom markers for drones

### Mapbox/Maplibre
- WebGL-based, high performance
- Uses `@mapbox/mapbox-gl-draw` for editing
- Custom layers for drones

### OpenLayers
- Enterprise-grade, highly flexible
- Native draw/interaction APIs
- Feature-based architecture

### Google Maps
- Industry standard
- Uses DrawingManager for editing
- Requires API key

## Drone Scenario

The drone scenario demonstrates:
- 4 drones following predefined flight paths
- Real-time animation with play/pause/stop controls
- Speed adjustment (0.5x, 1x, 2x, 4x)
- Geofence and protected area zones
- Violation detection and alerts
- Zone editing with full vertex manipulation

## State Machines

The application uses XState for managing complex state:
- **MapInteractionMachine**: Manages drawing and editing states
- **DroneScenarioMachine**: Manages drone animation and zone editing states

## Development

### Build

```bash
npm run build
```

### Preview

```bash
npm run preview
```

## License

MIT
