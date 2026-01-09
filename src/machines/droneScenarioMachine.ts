import { setup, assign } from 'xstate';
import type { Polygon } from 'geojson';
import type { DroneScenarioContext, Violation } from './types';

export const droneScenarioMachine = setup({
  types: {
    context: {} as DroneScenarioContext,
    events: {} as
      | { type: 'PLAY' }
      | { type: 'PAUSE' }
      | { type: 'STOP' }
      | { type: 'START_EDIT_GEOFENCE' }
      | { type: 'START_EDIT_PROTECTED' }
      | { type: 'SAVE_EDIT'; zoneId: 'geofence' | 'protected'; polygon: Polygon }
      | { type: 'CANCEL_EDIT' }
      | { type: 'UPDATE_DRONES'; drones: DroneScenarioContext['drones'] }
      | { type: 'ADD_VIOLATION'; violation: Violation }
      | { type: 'SET_SPEED'; speed: number }
      | { type: 'SELECT_DRONE'; droneId: string | null },
  },
}).createMachine({
  id: 'droneScenario',
  initial: 'idle',
  context: {
    drones: [],
    geofence: {
      type: 'Polygon',
      coordinates: [[]],
    },
    protectedArea: {
      type: 'Polygon',
      coordinates: [[]],
    },
    violations: [],
    selectedDroneId: null,
    animationSpeed: 1,
  },
  states: {
    idle: {
      on: {
        PLAY: {
          target: 'playing',
        },
        START_EDIT_GEOFENCE: {
          target: 'editingGeofence',
        },
        START_EDIT_PROTECTED: {
          target: 'editingProtectedArea',
        },
        UPDATE_DRONES: {
          actions: assign({
            drones: ({ event }) => event.drones,
          }),
        },
        SET_SPEED: {
          actions: assign({
            animationSpeed: ({ event }) => event.speed,
          }),
        },
        SELECT_DRONE: {
          actions: assign({
            selectedDroneId: ({ event }) => event.droneId,
          }),
        },
      },
    },
    playing: {
      on: {
        PAUSE: {
          target: 'paused',
        },
        STOP: {
          target: 'idle',
        },
        START_EDIT_GEOFENCE: {
          target: 'editingGeofence',
        },
        START_EDIT_PROTECTED: {
          target: 'editingProtectedArea',
        },
        UPDATE_DRONES: {
          actions: assign({
            drones: ({ event }) => event.drones,
          }),
        },
        ADD_VIOLATION: {
          actions: assign({
            violations: ({ context, event }) => [
              ...context.violations,
              event.violation,
            ],
          }),
        },
        SET_SPEED: {
          actions: assign({
            animationSpeed: ({ event }) => event.speed,
          }),
        },
        SELECT_DRONE: {
          actions: assign({
            selectedDroneId: ({ event }) => event.droneId,
          }),
        },
      },
    },
    paused: {
      on: {
        PLAY: {
          target: 'playing',
        },
        STOP: {
          target: 'idle',
        },
        START_EDIT_GEOFENCE: {
          target: 'editingGeofence',
        },
        START_EDIT_PROTECTED: {
          target: 'editingProtectedArea',
        },
        UPDATE_DRONES: {
          actions: assign({
            drones: ({ event }) => event.drones,
          }),
        },
        SET_SPEED: {
          actions: assign({
            animationSpeed: ({ event }) => event.speed,
          }),
        },
        SELECT_DRONE: {
          actions: assign({
            selectedDroneId: ({ event }) => event.droneId,
          }),
        },
      },
    },
    editingGeofence: {
      on: {
        SAVE_EDIT: {
          target: 'idle',
          guard: ({ event }) => event.zoneId === 'geofence',
          actions: assign({
            geofence: ({ event }) => event.polygon,
          }),
        },
        CANCEL_EDIT: {
          target: 'idle',
        },
      },
    },
    editingProtectedArea: {
      on: {
        SAVE_EDIT: {
          target: 'idle',
          guard: ({ event }) => event.zoneId === 'protected',
          actions: assign({
            protectedArea: ({ event }) => event.polygon,
          }),
        },
        CANCEL_EDIT: {
          target: 'idle',
        },
      },
    },
  },
});
