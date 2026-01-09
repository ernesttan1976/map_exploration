import { setup, assign } from 'xstate';
import type { Feature } from 'geojson';

export const mapInteractionMachine = setup({
  types: {
    context: {} as {
      selectedFeature: Feature | null;
      drawnFeatures: Feature[];
    },
    events: {} as
      | { type: 'START_DRAW'; shapeType: 'polygon' | 'polyline' }
      | { type: 'COMPLETE_DRAW'; feature: Feature }
      | { type: 'SELECT_SHAPE'; feature: Feature }
      | { type: 'CANCEL' }
      | { type: 'DELETE_SHAPE'; featureId: string }
      | { type: 'RESET' },
  },
}).createMachine({
  id: 'mapInteraction',
  initial: 'idle',
  context: {
    selectedFeature: null,
    drawnFeatures: [],
  },
  states: {
    idle: {
      on: {
        START_DRAW: {
          target: 'drawing',
        },
        SELECT_SHAPE: {
          target: 'editing',
          actions: assign({
            selectedFeature: ({ event }) => event.feature,
          }),
        },
      },
    },
    drawing: {
      on: {
        COMPLETE_DRAW: {
          target: 'idle',
          actions: assign({
            drawnFeatures: ({ context, event }) => [
              ...context.drawnFeatures,
              event.feature,
            ],
          }),
        },
        CANCEL: {
          target: 'idle',
        },
      },
    },
    editing: {
      on: {
        CANCEL: {
          target: 'idle',
          actions: assign({
            selectedFeature: null,
          }),
        },
        DELETE_SHAPE: {
          target: 'idle',
          actions: assign({
            selectedFeature: null,
            drawnFeatures: ({ context, event }) =>
              context.drawnFeatures.filter(
                (f) => f.id !== event.featureId
              ),
          }),
        },
      },
    },
  },
  on: {
    RESET: {
      target: '.idle',
      actions: assign({
        selectedFeature: null,
        drawnFeatures: [],
      }),
    },
  },
});
