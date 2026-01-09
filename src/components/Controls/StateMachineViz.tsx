import { ReactNode } from 'react';

interface StateMachineVizProps {
  currentState: string;
  children?: ReactNode;
}

export function StateMachineViz({
  currentState,
  children,
}: StateMachineVizProps) {
  return (
    <div className="bg-white p-4 rounded shadow-lg">
      <h3 className="text-sm font-semibold mb-2">State Machine</h3>
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full bg-green-500"></div>
        <span className="text-sm font-mono">{currentState}</span>
      </div>
      {children}
    </div>
  );
}
