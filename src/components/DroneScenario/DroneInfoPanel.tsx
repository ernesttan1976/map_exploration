import type { Drone } from '../../machines/types';

interface DroneInfoPanelProps {
  drone: Drone | null;
  onClose: () => void;
}

export function DroneInfoPanel({ drone, onClose }: DroneInfoPanelProps) {
  if (!drone) return null;

  return (
    <div className="bg-white p-4 rounded shadow-lg">
      <div className="flex justify-between items-center mb-2">
        <h3 className="text-sm font-semibold">Drone Info</h3>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
        >
          ×
        </button>
      </div>
      <div className="space-y-1 text-sm">
        <div>
          <span className="font-semibold">ID:</span> {drone.id}
        </div>
        <div>
          <span className="font-semibold">Position:</span>{' '}
          {drone.position[1].toFixed(6)}, {drone.position[0].toFixed(6)}
        </div>
        <div>
          <span className="font-semibold">Heading:</span> {drone.heading.toFixed(1)}°
        </div>
        <div>
          <span className="font-semibold">Speed:</span> {drone.speed.toFixed(1)} m/s
        </div>
        <div>
          <span className="font-semibold">Progress:</span>{' '}
          {(drone.pathProgress * 100).toFixed(1)}%
        </div>
        <div>
          <span className="font-semibold">Status:</span>{' '}
          <span
            className={`${
              drone.status === 'violation'
                ? 'text-red-600'
                : drone.status === 'safe'
                ? 'text-green-600'
                : 'text-blue-600'
            }`}
          >
            {drone.status}
          </span>
        </div>
      </div>
    </div>
  );
}
