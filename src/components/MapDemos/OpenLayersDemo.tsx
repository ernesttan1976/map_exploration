import { useEffect, useRef, useState } from 'react';
import { useMapInstance } from '../../hooks/useMapInstance';
import { OpenLayersAdapter } from '../../lib/openlayers/adapter';
import { DroneScenarioDemo } from '../DroneScenario/DroneScenarioDemo';
import { MapWrapper } from '../Shared/MapWrapper';
import { StateMachineViz } from '../Controls/StateMachineViz';
import { useMapInteraction } from '../../hooks/useMapInteraction';

export function OpenLayersDemo() {
  const { containerRef } = useMapInstance();
  const adapterRef = useRef<OpenLayersAdapter | null>(null);
  const [adapter, setAdapter] = useState<OpenLayersAdapter | null>(null);
  const { state, send, isDrawing, isEditing } = useMapInteraction();
  const [demoMode, setDemoMode] = useState<'drone' | 'draw' | 'tiles'>('drone');

  useEffect(() => {
    if (!containerRef.current || adapterRef.current) return;

    const openLayersAdapter = new OpenLayersAdapter();
    openLayersAdapter.initialize(containerRef.current, {
      center: [-122.4, 37.8],
      zoom: 12,
    });

    adapterRef.current = openLayersAdapter;
    setAdapter(openLayersAdapter);

    openLayersAdapter.onShapeDrawn((feature) => {
      send({ type: 'COMPLETE_DRAW', feature });
    });

    openLayersAdapter.onShapeEdited((feature) => {
      // Handle shape edited
    });

    return () => {
      if (adapterRef.current) {
        adapterRef.current.destroy();
        adapterRef.current = null;
        setAdapter(null);
      }
    };
  }, [containerRef, send]);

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
