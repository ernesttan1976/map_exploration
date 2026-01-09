import { useEffect, useRef } from 'react';
import { useMachine } from '@xstate/react';
import { droneScenarioMachine } from '../../machines/droneScenarioMachine';
import { initializeDrones, updateDronePositions, createAnimationState, pauseAnimation, resumeAnimation, setAnimationSpeed } from '../../utils/droneAnimation';
import { checkCollision, getViolationType } from '../../utils/collisionDetection';
import { dronePaths, defaultGeofence, defaultProtectedArea } from '../../utils/dronePaths';
import type { DroneMapAdapter, ZoneStyle } from '../../machines/types';
import { DroneControls } from './DroneControls';
import { ZoneEditor } from './ZoneEditor';
import { ViolationAlert } from './ViolationAlert';
import { DroneInfoPanel } from './DroneInfoPanel';

interface DroneScenarioDemoProps {
  adapter: DroneMapAdapter;
}

const geofenceStyle: ZoneStyle = {
  fillColor: '#3B82F6',
  fillOpacity: 0.2,
  strokeColor: '#2563EB',
  strokeWidth: 2,
  strokeOpacity: 0.8,
};

const protectedAreaStyle: ZoneStyle = {
  fillColor: '#EF4444',
  fillOpacity: 0.3,
  strokeColor: '#DC2626',
  strokeWidth: 2,
  strokeOpacity: 1,
};

export function DroneScenarioDemo({ adapter }: DroneScenarioDemoProps) {
  const [state, send] = useMachine(droneScenarioMachine);
  const animationStateRef = useRef(createAnimationState(state.context.animationSpeed));
  const animationFrameRef = useRef<number | null>(null);
  const previousViolationsRef = useRef<Set<string>>(new Set());

  // Initialize drones and zones
  useEffect(() => {
    const drones = initializeDrones(dronePaths);
    send({ type: 'UPDATE_DRONES', drones });

    // Add zones to map
    adapter.addZone('geofence', defaultGeofence, geofenceStyle);
    adapter.addZone('protected', defaultProtectedArea, protectedAreaStyle);

    // Add initial drone positions
    drones.forEach((drone) => {
      adapter.addDrone(drone.id, drone.position, drone.heading);
    });

    // Set up zone edit callbacks
    adapter.onZoneEdited('geofence', (polygon) => {
      send({
        type: 'SAVE_EDIT',
        zoneId: 'geofence',
        polygon,
      });
    });

    adapter.onZoneEdited('protected', (polygon) => {
      send({
        type: 'SAVE_EDIT',
        zoneId: 'protected',
        polygon,
      });
    });

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [adapter, send]);

  // Animation loop
  useEffect(() => {
    if (!state.matches('playing')) {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      return;
    }

    const animate = () => {
      const updatedDrones = updateDronePositions(
        state.context.drones,
        dronePaths,
        animationStateRef.current
      );

      // Check collisions and update drone status
      const dronesWithStatus = updatedDrones.map((drone) => {
        const collision = checkCollision(
          drone.position,
          state.context.geofence,
          state.context.protectedArea
        );

        const violationType = getViolationType(collision);
        let status: 'flying' | 'violation' | 'safe' = 'flying';
        if (violationType) {
          status = 'violation';
        } else if (collision.inGeofence && !collision.inProtectedArea) {
          status = 'safe';
        }

        // Check for new violations
        if (violationType) {
          const violationKey = `${drone.id}-${violationType}`;
          if (!previousViolationsRef.current.has(violationKey)) {
            previousViolationsRef.current.add(violationKey);
            send({
              type: 'ADD_VIOLATION',
              violation: {
                droneId: drone.id,
                zoneId: violationType === 'protected_enter' ? 'protected' : 'geofence',
                type: violationType === 'protected_enter' ? 'entered' : 'exited',
                timestamp: Date.now(),
              },
            });
          }
        }

        // Update drone on map
        adapter.updateDronePosition(drone.id, drone.position, drone.heading);

        return { ...drone, status };
      });

      send({ type: 'UPDATE_DRONES', drones: dronesWithStatus });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [state.matches('playing'), state.context.drones.length, adapter, send, state.context.geofence, state.context.protectedArea]);

  // Handle state changes
  useEffect(() => {
    if (state.matches('playing') && animationStateRef.current.isPaused) {
      animationStateRef.current = resumeAnimation(animationStateRef.current);
    } else if (!state.matches('playing') && !animationStateRef.current.isPaused) {
      animationStateRef.current = pauseAnimation(animationStateRef.current);
    }
  }, [state.value]);

  // Handle speed changes
  useEffect(() => {
    animationStateRef.current = setAnimationSpeed(
      animationStateRef.current,
      state.context.animationSpeed
    );
  }, [state.context.animationSpeed]);

  // Handle zone editing
  useEffect(() => {
    if (state.matches('editingGeofence')) {
      adapter.setZoneEditable('geofence', true);
      adapter.setZoneEditable('protected', false);
    } else if (state.matches('editingProtectedArea')) {
      adapter.setZoneEditable('geofence', false);
      adapter.setZoneEditable('protected', true);
    } else {
      adapter.setZoneEditable('geofence', false);
      adapter.setZoneEditable('protected', false);
    }
  }, [state.value, adapter]);

  // Update zones when they change
  useEffect(() => {
    adapter.updateZone('geofence', state.context.geofence);
  }, [state.context.geofence, adapter]);

  useEffect(() => {
    adapter.updateZone('protected', state.context.protectedArea);
  }, [state.context.protectedArea, adapter]);

  const selectedDrone = state.context.selectedDroneId
    ? state.context.drones.find((d) => d.id === state.context.selectedDroneId)
    : null;

  return (
    <div className="absolute top-4 right-4 z-10 space-y-2 max-w-xs">
      <DroneControls
        isPlaying={state.matches('playing')}
        isPaused={state.matches('paused')}
        speed={state.context.animationSpeed}
        onPlay={() => send({ type: 'PLAY' })}
        onPause={() => send({ type: 'PAUSE' })}
        onStop={() => {
          send({ type: 'STOP' });
          previousViolationsRef.current.clear();
        }}
        onSpeedChange={(speed) => send({ type: 'SET_SPEED', speed })}
      />
      <ZoneEditor
        onEditGeofence={() => send({ type: 'START_EDIT_GEOFENCE' })}
        onEditProtected={() => send({ type: 'START_EDIT_PROTECTED' })}
        onSave={() => {
          // Save is handled by zone edit callbacks
          send({ type: 'CANCEL_EDIT' });
        }}
        onCancel={() => send({ type: 'CANCEL_EDIT' })}
        isEditingGeofence={state.matches('editingGeofence')}
        isEditingProtected={state.matches('editingProtectedArea')}
      />
      <ViolationAlert violations={state.context.violations} />
      {selectedDrone && (
        <DroneInfoPanel
          drone={selectedDrone}
          onClose={() => send({ type: 'SELECT_DRONE', droneId: null })}
        />
      )}
    </div>
  );
}
