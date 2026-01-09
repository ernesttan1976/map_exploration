import type { Drone } from '../machines/types';
import type { DronePath } from './dronePaths';
import { interpolateAlongLine, bearing } from './geojson';

export interface AnimationState {
  startTime: number;
  pausedTime: number;
  isPaused: boolean;
  speed: number; // multiplier
}

/**
 * Initialize animation state
 */
export function createAnimationState(speed: number = 1): AnimationState {
  return {
    startTime: Date.now(),
    pausedTime: 0,
    isPaused: false,
    speed,
  };
}

/**
 * Update animation state when paused
 */
export function pauseAnimation(state: AnimationState): AnimationState {
  if (state.isPaused) return state;
  return {
    ...state,
    isPaused: true,
    pausedTime: Date.now(),
  };
}

/**
 * Update animation state when resumed
 */
export function resumeAnimation(state: AnimationState): AnimationState {
  if (!state.isPaused) return state;
  const pauseDuration = Date.now() - state.pausedTime;
  return {
    ...state,
    isPaused: false,
    startTime: state.startTime + pauseDuration,
    pausedTime: 0,
  };
}

/**
 * Update animation state speed
 */
export function setAnimationSpeed(
  state: AnimationState,
  speed: number
): AnimationState {
  const now = Date.now();
  const elapsed = state.isPaused
    ? state.pausedTime - state.startTime
    : now - state.startTime;

  return {
    ...state,
    speed,
    startTime: now - elapsed / speed,
    pausedTime: state.isPaused ? now : 0,
  };
}

/**
 * Calculate current drone positions based on animation state
 */
export function updateDronePositions(
  drones: Drone[],
  paths: DronePath[],
  animationState: AnimationState
): Drone[] {
  if (animationState.isPaused) {
    return drones;
  }

  const now = Date.now();
  const elapsed = (now - animationState.startTime) * animationState.speed;

  return drones.map((drone) => {
    const path = paths.find((p) => p.id === drone.id);
    if (!path) return drone;

    const progress = Math.min(1, elapsed / (path.duration * 1000));
    const position = interpolateAlongLine(
      path.path.coordinates as [number, number][],
      progress
    );

    // Calculate heading based on direction of travel
    let heading = drone.heading;
    if (progress < 1) {
      const currentIndex = Math.floor(
        progress * (path.path.coordinates.length - 1)
      );
      const nextIndex = Math.min(
        currentIndex + 1,
        path.path.coordinates.length - 1
      );
      const current = path.path.coordinates[currentIndex] as [number, number];
      const next = path.path.coordinates[nextIndex] as [number, number];
      heading = bearing(current, next);
    }

    return {
      ...drone,
      position: [position[1], position[0]], // Convert to [lng, lat]
      heading,
      pathProgress: progress,
    };
  });
}

/**
 * Initialize drones from paths
 */
export function initializeDrones(paths: DronePath[]): Drone[] {
  return paths.map((path) => {
    const startCoord = path.path.coordinates[0] as [number, number];
    const endCoord =
      path.path.coordinates.length > 1
        ? (path.path.coordinates[1] as [number, number])
        : startCoord;
    const heading = bearing(startCoord, endCoord);

    return {
      id: path.id,
      position: [startCoord[1], startCoord[0]], // Convert to [lng, lat]
      heading,
      speed: path.speed,
      pathProgress: 0,
      status: 'flying',
    };
  });
}
