import { useRef, useEffect } from 'react';

/**
 * Hook to manage map instance ref
 */
export function useMapInstance<T = any>() {
  const mapInstanceRef = useRef<T | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (mapInstanceRef.current) {
        // Library-specific cleanup will be handled by adapters
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return { mapInstanceRef, containerRef };
}
