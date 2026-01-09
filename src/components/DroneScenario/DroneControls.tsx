interface DroneControlsProps {
  isPlaying: boolean;
  isPaused: boolean;
  speed: number;
  onPlay: () => void;
  onPause: () => void;
  onStop: () => void;
  onSpeedChange: (speed: number) => void;
}

export function DroneControls({
  isPlaying,
  isPaused,
  speed,
  onPlay,
  onPause,
  onStop,
  onSpeedChange,
}: DroneControlsProps) {
  const speedOptions = [0.5, 1, 2, 4];

  return (
    <div className="bg-white p-4 rounded shadow-lg space-y-3">
      <h3 className="text-sm font-semibold">Animation Controls</h3>
      <div className="flex gap-2">
        {!isPlaying && (
          <button
            onClick={onPlay}
            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Play
          </button>
        )}
        {isPlaying && (
          <button
            onClick={onPause}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600"
          >
            Pause
          </button>
        )}
        <button
          onClick={onStop}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Stop
        </button>
      </div>
      <div>
        <label className="block text-sm mb-1">Speed</label>
        <div className="flex gap-2">
          {speedOptions.map((s) => (
            <button
              key={s}
              onClick={() => onSpeedChange(s)}
              className={`px-3 py-1 rounded ${
                speed === s
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
