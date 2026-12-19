import type { CSSProperties } from 'react';

interface SnowFlakeConfig {
  id: number;
  left: string;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  opacity: number;
  layer: 'far' | 'mid' | 'near';
}

const SNOWFLAKES: readonly SnowFlakeConfig[] = [
  // Far depth layer (tiny, gentle, slow)
  { id: 1, left: '4%', sizePx: 2.5, durationSec: 27, delaySec: -4, swayPx: 14, opacity: 0.28, layer: 'far' },
  { id: 2, left: '13%', sizePx: 2, durationSec: 29, delaySec: -16, swayPx: -12, opacity: 0.25, layer: 'far' },
  { id: 3, left: '24%', sizePx: 3, durationSec: 25, delaySec: -9, swayPx: 16, opacity: 0.3, layer: 'far' },
  { id: 4, left: '35%', sizePx: 2, durationSec: 30, delaySec: -21, swayPx: -14, opacity: 0.26, layer: 'far' },
  { id: 5, left: '47%', sizePx: 2.5, durationSec: 26, delaySec: -11, swayPx: 12, opacity: 0.3, layer: 'far' },
  { id: 6, left: '58%', sizePx: 2, durationSec: 28, delaySec: -2, swayPx: -15, opacity: 0.24, layer: 'far' },
  { id: 7, left: '69%', sizePx: 3, durationSec: 24, delaySec: -18, swayPx: 14, opacity: 0.32, layer: 'far' },
  { id: 8, left: '79%', sizePx: 2.5, durationSec: 29, delaySec: -7, swayPx: -12, opacity: 0.27, layer: 'far' },
  { id: 9, left: '89%', sizePx: 2, durationSec: 26, delaySec: -14, swayPx: 10, opacity: 0.28, layer: 'far' },
  { id: 10, left: '96%', sizePx: 3, durationSec: 27, delaySec: -22, swayPx: -16, opacity: 0.26, layer: 'far' },

  // Mid depth layer (balanced speed & sway)
  { id: 11, left: '7%', sizePx: 4, durationSec: 18, delaySec: -3, swayPx: 24, opacity: 0.48, layer: 'mid' },
  { id: 12, left: '16%', sizePx: 3.5, durationSec: 21, delaySec: -12, swayPx: -20, opacity: 0.45, layer: 'mid' },
  { id: 13, left: '27%', sizePx: 4.5, durationSec: 17, delaySec: -6, swayPx: 28, opacity: 0.52, layer: 'mid' },
  { id: 14, left: '38%', sizePx: 3.5, durationSec: 20, delaySec: -15, swayPx: -22, opacity: 0.46, layer: 'mid' },
  { id: 15, left: '49%', sizePx: 4, durationSec: 19, delaySec: -8, swayPx: 22, opacity: 0.5, layer: 'mid' },
  { id: 16, left: '61%', sizePx: 4.5, durationSec: 16, delaySec: -14, swayPx: -26, opacity: 0.52, layer: 'mid' },
  { id: 17, left: '72%', sizePx: 3.5, durationSec: 21, delaySec: -1, swayPx: 20, opacity: 0.44, layer: 'mid' },
  { id: 18, left: '82%', sizePx: 4, durationSec: 18, delaySec: -10, swayPx: -24, opacity: 0.48, layer: 'mid' },
  { id: 19, left: '92%', sizePx: 4.5, durationSec: 19, delaySec: -5, swayPx: 18, opacity: 0.5, layer: 'mid' },
  { id: 20, left: '31%', sizePx: 3.5, durationSec: 22, delaySec: -19, swayPx: -18, opacity: 0.45, layer: 'mid' },
  { id: 21, left: '65%', sizePx: 4, durationSec: 17, delaySec: -11, swayPx: 25, opacity: 0.47, layer: 'mid' },
  { id: 22, left: '43%', sizePx: 3.5, durationSec: 20, delaySec: -17, swayPx: -20, opacity: 0.46, layer: 'mid' },

  // Near depth layer (larger soft bokeh flakes for subtle 3D parallax)
  { id: 23, left: '10%', sizePx: 6, durationSec: 13, delaySec: -2, swayPx: 34, opacity: 0.62, layer: 'near' },
  { id: 24, left: '22%', sizePx: 5.5, durationSec: 14, delaySec: -9, swayPx: -30, opacity: 0.56, layer: 'near' },
  { id: 25, left: '36%', sizePx: 6.5, durationSec: 12, delaySec: -5, swayPx: 36, opacity: 0.6, layer: 'near' },
  { id: 26, left: '53%', sizePx: 5.5, durationSec: 15, delaySec: -11, swayPx: -32, opacity: 0.58, layer: 'near' },
  { id: 27, left: '68%', sizePx: 6, durationSec: 13, delaySec: -7, swayPx: 30, opacity: 0.62, layer: 'near' },
  { id: 28, left: '84%', sizePx: 6.5, durationSec: 14, delaySec: -3, swayPx: -34, opacity: 0.58, layer: 'near' },
  { id: 29, left: '94%', sizePx: 5.5, durationSec: 12, delaySec: -8, swayPx: 26, opacity: 0.55, layer: 'near' },
  { id: 30, left: '18%', sizePx: 5, durationSec: 15, delaySec: -13, swayPx: 28, opacity: 0.54, layer: 'near' },
] as const;

interface SnowfallLayerProps {
  paused: boolean;
}

export function SnowfallLayer({ paused }: SnowfallLayerProps) {
  return (
    <div
      aria-hidden="true"
      className={`snowfall-stage pointer-events-none fixed inset-0 overflow-hidden z-0 transition-opacity duration-300 ${
        paused ? 'snowfall-paused opacity-25' : 'opacity-100'
      }`}
    >
      {SNOWFLAKES.map((flake) => {
        const style = {
          left: flake.left,
          width: `${flake.sizePx}px`,
          height: `${flake.sizePx}px`,
          animationDuration: `${flake.durationSec}s`,
          animationDelay: `${flake.delaySec}s`,
          '--flake-sway': `${flake.swayPx}px`,
          '--flake-opacity': String(flake.opacity),
        } as CSSProperties;

        return (
          <span
            key={flake.id}
            className={`snowflake snowflake-${flake.layer}`}
            style={style}
          />
        );
      })}
    </div>
  );
}
