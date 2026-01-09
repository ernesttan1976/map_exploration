import { useEffect, useRef, useState } from 'react';
import { useMapInstance } from '../../hooks/useMapInstance';
import { GoogleMapsAdapter } from '../../lib/googlemaps/adapter';
import { DroneScenarioDemo } from '../DroneScenario/DroneScenarioDemo';
import { MapWrapper } from '../Shared/MapWrapper';
import { StateMachineViz } from '../Controls/StateMachineViz';
import { useMapInteraction } from '../../hooks/useMapInteraction';

export function GoogleMapsDemo() {
  const { containerRef } = useMapInstance();
  const adapterRef = useRef<GoogleMapsAdapter | null>(null);
  const [adapter, setAdapter] = useState<GoogleMapsAdapter | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { state, send, isDrawing, isEditing } = useMapInteraction();
  const [demoMode, setDemoMode] = useState<'drone' | 'draw' | 'tiles'>('drone');

  useEffect(() => {
    if (!containerRef.current || adapterRef.current) return;

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
    const googleMapsAdapter = new GoogleMapsAdapter(apiKey);

    googleMapsAdapter
      .initialize(containerRef.current, {
        center: [-122.4, 37.8],
        zoom: 12,
      })
      .then(() => {
        adapterRef.current = googleMapsAdapter;
        setAdapter(googleMapsAdapter);

        googleMapsAdapter.onShapeDrawn((feature) => {
          send({ type: 'COMPLETE_DRAW', feature });
        });

        googleMapsAdapter.onShapeEdited((feature) => {
          // Handle shape edited
        });
      })
      .catch((err) => {
        setError(err.message || 'Failed to initialize Google Maps');
      });

    return () => {
      if (adapterRef.current) {
        adapterRef.current.destroy();
        adapterRef.current = null;
        setAdapter(null);
      }
    };
  }, [containerRef, send]);

  if (error) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 p-4 rounded">
          <h2 className="text-red-800 font-semibold">Error</h2>
          <p className="text-red-600">{error}</p>
          <p className="text-sm text-red-500 mt-2">
            Please set VITE_GOOGLE_MAPS_API_KEY in your .env file
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <div className="bg-gray-100 p-2 flex gap-2">
        <button
          onClick={() => setDemoMode('drone')}
          className={`px-3 py-1 rounded ${
            demoMode === 'drone' ? 'bg-blue-500 text-white' : 'bg-white'
          }`}
        >
          Drone Scenario
        </button>
        <button
          onClick={() => setDemoMode('draw')}
          className={`px-3 py-1 rounded ${
            demoMode === 'draw' ? 'bg-blue-500 text-white' : 'bg-white'
          }`}
        >
          Drawing Demo
        </button>
        <button
          onClick={() => setDemoMode('tiles')}
          className={`px-3 py-1 rounded ${
            demoMode === 'tiles' ? 'bg-blue-500 text-white' : 'bg-white'
          }`}
        >
          Tiles Demo
        </button>
      </div>
      <div className="flex-1 relative">
        <MapWrapper>
          <div ref={containerRef} className="w-full h-full" />
          {adapter && demoMode === 'drone' && (
            <DroneScenarioDemo adapter={adapter} />
          )}
        </MapWrapper>
        <div className="absolute bottom-4 left-4 z-10">
          <StateMachineViz currentState={state.value as string} />
        </div>
      </div>
    </div>
  );
}
