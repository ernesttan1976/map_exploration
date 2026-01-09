import { useMachine } from '@xstate/react';
import { mapInteractionMachine } from '../machines/mapInteractionMachine';

/**
 * Hook for map interaction state machine
 */
export function useMapInteraction() {
  const [state, send] = useMachine(mapInteractionMachine);

  return {
    state,
    send,
    isDrawing: state.matches('drawing'),
    isEditing: state.matches('editing'),
    isIdle: state.matches('idle'),
    selectedFeature: state.context.selectedFeature,
    drawnFeatures: state.context.drawnFeatures,
  };
}
