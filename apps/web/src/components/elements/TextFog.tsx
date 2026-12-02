import type { CSSProperties } from 'react';

/* ==========================================================================
   Settled ground fog — tuning knobs
   Low, wind-driven mist that hugs the lower scene (behind the text block,
   over the rocks, grass and cairn) plus a light haze around the tree trunk.
   Self-contained: no separate CSS file, so it cannot fail to load.
   It reuses the turbulence filters from HeroSection's <svg><defs>
   (#hero-fog-wisp-1 / #hero-fog-wisp-2) for wispy edges.
   ========================================================================== */

/** How much fog there is (0 = none, 1 = lots): number and size of wisps. */
export const FOG_DENSITY = 0.5;

/** How visible the fog is (0 = invisible, 1 = full strength). Independent of
 *  density. Lower it for a subtler look. */
export const FOG_OPACITY = 0.45;

/** How strongly the shared wind pushes the fog sideways
 *  (0 = ignores wind, 1 = default, 2 = twice as far). */
export const FOG_WIND_PUSH = 0.5;

/** Lowest vertical band the ground fog may sit in (% of hero height). */
const GROUND_TOP = 60;
const GROUND_BOTTOM = 100;

type FogLayer = 'behind' | 'text';

interface WispSpec {
  x: number; // % of hero width (centre)
  y: number; // % of hero height (centre)
  w: number; // "u" units (1% of a 16:9 viewport width)
  h: number;
  duration: number; // s
  delay: number; // s
  parallax: number;
  peak: number;
  driftX: number; // %
  driftY: number; // %
  filter: 1 | 2;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const rand = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

function buildWisps(layer: FogLayer, density: number): WispSpec[] {
  const d = Math.min(1, Math.max(0, density));

  if (layer === 'behind') {
    // Light haze around the tree trunk and lower canopy
    const count = Math.round(lerp(2, 5, d));
    return Array.from({ length: count }, (_, i) => {
      const s = 100 + i * 7;
      return {
        x: lerp(2, 34, rand(s + 1)),
        y: lerp(26, 58, rand(s + 2)),
        w: lerp(20, 32, rand(s + 3)) * lerp(0.85, 1.2, d),
        h: lerp(9, 15, rand(s + 4)) * lerp(0.85, 1.2, d),
        duration: lerp(80, 140, rand(s + 5)),
        delay: -rand(s + 6) * 140,
        parallax: lerp(0.5, 1.4, rand(s + 7)),
        peak: lerp(0.5, 0.85, rand(s + 8)),
        driftX: lerp(-4, 4, rand(s + 9)),
        driftY: lerp(-1.5, 1.5, rand(s + 10)),
        filter: i % 2 === 0 ? 1 : 2,
      };
    });
  }

  // Ground fog: wide, flat wisps spread along the whole lower scene
  const count = Math.round(lerp(7, 18, d));
  const sizeScale = lerp(0.85, 1.25, d);
  return Array.from({ length: count }, (_, i) => {
    const s = 200 + i * 7;
    return {
      x: ((i + rand(s + 1)) / count) * 112 - 6,
      y: lerp(GROUND_TOP, GROUND_BOTTOM, Math.pow(rand(s + 2), 0.85)),
      w: lerp(30, 52, rand(s + 3)) * sizeScale,
      h: lerp(6, 11, rand(s + 4)) * sizeScale,
      duration: lerp(70, 150, rand(s + 5)),
      delay: -rand(s + 6) * 150,
      parallax: lerp(0.5, 1.5, rand(s + 7)),
      peak: lerp(0.65, 1, rand(s + 8)),
      driftX: lerp(-4, 4, rand(s + 9)),
      driftY: lerp(-0.8, 0.8, rand(s + 10)), // barely moves vertically: it stays settled
      filter: i % 2 === 0 ? 1 : 2,
    };
  });
}

const CSS = `
.hero__textfog {
  --fog-rgb: 240, 245, 248;
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: opacity 1.6s ease;
}
.hero__textfog--behind { z-index: 6; }
.hero__textfog--text { z-index: 14; }
:root[data-theme='dark'] .hero__textfog { --fog-rgb: 18, 28, 56; }

.hero__textfog-wisp {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: calc(var(--u, 1vw) * var(--w));
  height: calc(var(--u, 1vw) * var(--h));
  margin: calc(var(--u, 1vw) * var(--h) * -0.5) 0 0 calc(var(--u, 1vw) * var(--w) * -0.5);
  background: radial-gradient(
    ellipse 50% 50% at 50% 50%,
    rgba(var(--fog-rgb), 0.95) 0%,
    rgba(var(--fog-rgb), 0.7) 40%,
    rgba(var(--fog-rgb), 0.28) 72%,
    rgba(var(--fog-rgb), 0) 100%
  );
  /* Wind pushes each wisp sideways by its own parallax; gusts thicken it a little. */
  translate: calc(var(--wind, 0.3) * var(--fog-wind-push, 1) * var(--par) * 5vw) 0;
  opacity: calc(var(--peak) * (0.8 + var(--wind-force, 0.3) * 0.35));
  transition: translate 0.6s linear, opacity 1s linear;
  will-change: transform, translate, opacity;
  animation: hero-textfog-drift 90s ease-in-out infinite alternate;
}
.hero__textfog-wisp--f1 { filter: url(#hero-fog-wisp-1); }
.hero__textfog-wisp--f2 { filter: url(#hero-fog-wisp-2); }

@keyframes hero-textfog-drift {
  from { transform: translate3d(calc(var(--dx) * -1), calc(var(--dy) * -1), 0) scale(0.95, 0.97); }
  to   { transform: translate3d(var(--dx), var(--dy), 0) scale(1.07, 1.03); }
}

@media (max-width: 720px), (max-aspect-ratio: 1/1) {
  .hero__textfog-wisp:nth-child(n + 9) { display: none; }
  .hero__textfog-wisp {
    width: calc(var(--w) * 2.6vw);
    height: calc(var(--h) * 2.6vw);
    margin: calc(var(--h) * -1.3vw) 0 0 calc(var(--w) * -1.3vw);
  }
}
`;

interface TextFogProps {
  /** `behind` = haze around the tree; `text` = settled ground fog under the headline. */
  layer: FogLayer;
  density?: number;
  opacity?: number;
}

function TextFog({ layer, density = FOG_DENSITY, opacity = FOG_OPACITY }: TextFogProps) {
  const wisps = buildWisps(layer, density);

  const rootStyle = {
    opacity,
    '--fog-wind-push': FOG_WIND_PUSH,
  } as CSSProperties;

  return (
    <div className={`hero__textfog hero__textfog--${layer}`} style={rootStyle} aria-hidden="true">
      <style>{CSS}</style>
      {wisps.map((wisp, index) => (
        <span
          key={index}
          className={`hero__textfog-wisp hero__textfog-wisp--f${wisp.filter}`}
          style={{
            '--x': `${wisp.x.toFixed(2)}%`,
            '--y': `${wisp.y.toFixed(2)}%`,
            '--w': wisp.w.toFixed(2),
            '--h': wisp.h.toFixed(2),
            '--par': wisp.parallax.toFixed(2),
            '--peak': wisp.peak.toFixed(2),
            '--dx': `${wisp.driftX.toFixed(2)}%`,
            '--dy': `${wisp.driftY.toFixed(2)}%`,
            animationDuration: `${wisp.duration.toFixed(0)}s`,
            animationDelay: `${wisp.delay.toFixed(0)}s`,
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

export default TextFog;