interface InteractionControlsProps {
  onStartDraw: (type: 'polygon' | 'polyline') => void;
  onReset: () => void;
  isDrawing: boolean;
  isEditing: boolean;
}

export function InteractionControls({
  onStartDraw,
  onReset,
  isDrawing,
  isEditing,
}: InteractionControlsProps) {
  return (
    <div className="bg-white p-4 rounded shadow-lg space-y-2">
      <h3 className="text-sm font-semibold mb-2">Drawing Controls</h3>
      <div className="flex gap-2">
        <button
          onClick={() => onStartDraw('polygon')}
          disabled={isDrawing || isEditing}
          className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300"
        >
          Draw Polygon
        </button>
        <button
          onClick={() => onStartDraw('polyline')}
          disabled={isDrawing || isEditing}
          className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300"
        >
          Draw Line
        </button>
        <button
          onClick={onReset}
          className="px-3 py-1 bg-red-500 text-white rounded"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
