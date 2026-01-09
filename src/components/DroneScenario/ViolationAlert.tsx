import type { Violation } from '../../machines/types';

interface ViolationAlertProps {
  violations: Violation[];
}

export function ViolationAlert({ violations }: ViolationAlertProps) {
  if (violations.length === 0) return null;

  const recentViolations = violations.slice(-5).reverse(); // Show last 5, most recent first

  return (
    <div className="bg-red-50 border border-red-200 p-4 rounded shadow-lg">
      <h3 className="text-sm font-semibold text-red-800 mb-2">
        Zone Violations ({violations.length})
      </h3>
      <div className="space-y-1 max-h-40 overflow-y-auto">
        {recentViolations.map((violation, idx) => (
          <div
            key={`${violation.droneId}-${violation.timestamp}-${idx}`}
            className="text-xs text-red-700"
          >
            <span className="font-semibold">{violation.droneId}</span> -{' '}
            {violation.type === 'entered' ? 'Entered' : 'Exited'}{' '}
            {violation.zoneId === 'geofence' ? 'geofence' : 'protected area'}
            {' - '}
            {new Date(violation.timestamp).toLocaleTimeString()}
          </div>
        ))}
      </div>
    </div>
  );
}
