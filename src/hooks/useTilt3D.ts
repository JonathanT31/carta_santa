import { type PointerEvent, useCallback, useRef } from 'react';

interface UseTilt3DOptions {
  maxTiltDeg?: number;
}

export function useTilt3D<T extends HTMLElement>({
  maxTiltDeg = 4,
}: UseTilt3DOptions = {}) {
  const ref = useRef<T | null>(null);
  const frameRef = useRef<number | null>(null);

  const canTilt = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    );
  }, []);

  const handlePointerMove = useCallback(
    (event: PointerEvent<T>) => {
      if (!canTilt()) return;
      const element = ref.current;
      if (!element) return;

      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const px = (event.clientX - rect.left) / rect.width;
      const py = (event.clientY - rect.top) / rect.height;

      const rotateY = (px - 0.5) * (maxTiltDeg * 2);
      const rotateX = (0.5 - py) * (maxTiltDeg * 2);
      const glareX = Math.round(px * 100);
      const glareY = Math.round(py * 100);

      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
      }

      frameRef.current = window.requestAnimationFrame(() => {
        element.style.setProperty('--tilt-rx', `${rotateX.toFixed(2)}deg`);
        element.style.setProperty('--tilt-ry', `${rotateY.toFixed(2)}deg`);
        element.style.setProperty('--glare-x', `${glareX}%`);
        element.style.setProperty('--glare-y', `${glareY}%`);
        element.style.setProperty('--glare-opacity', '1');
      });
    },
    [canTilt, maxTiltDeg],
  );

  const handlePointerLeave = useCallback(() => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    const element = ref.current;
    if (!element) return;
    element.style.setProperty('--tilt-rx', '0deg');
    element.style.setProperty('--tilt-ry', '0deg');
    element.style.setProperty('--glare-opacity', '0');
  }, []);

  return {
    tiltRef: ref,
    tiltHandlers: {
      onPointerMove: handlePointerMove,
      onPointerLeave: handlePointerLeave,
    },
  };
}
