import { ReactNode } from 'react';

interface MapWrapperProps {
  children?: ReactNode;
  className?: string;
}

export function MapWrapper({ children, className = '' }: MapWrapperProps) {
  return (
    <div className={`w-full h-full relative ${className}`}>
      {children}
    </div>
  );
}
