import { useState } from 'react';
import type { FeatureCollection } from 'geojson';

interface GeoJSONLoaderProps {
  onLoad: (geojson: FeatureCollection) => void;
}

export function GeoJSONLoader({ onLoad }: GeoJSONLoaderProps) {
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const geojson = JSON.parse(text) as FeatureCollection;
        if (geojson.type === 'FeatureCollection') {
          onLoad(geojson);
          setError(null);
        } else {
          setError('Invalid GeoJSON format');
        }
      } catch (err) {
        setError('Failed to parse GeoJSON file');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="bg-white p-4 rounded shadow-lg">
      <h3 className="text-sm font-semibold mb-2">Load GeoJSON</h3>
      <input
        type="file"
        accept=".geojson,.json"
        onChange={handleFileChange}
        className="text-sm"
      />
      {error && <p className="text-red-600 text-xs mt-2">{error}</p>}
    </div>
  );
}
