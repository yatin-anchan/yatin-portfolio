export function startFlame(hero: HTMLElement): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  let v = 1;
  let target = 1;
  let next = 0;
  let raf = 0;
  let last = -1;

  const tick = (t: number) => {
    const lit = hero.dataset.lantern === 'on';

    if (lit) {
      if (t > next) {
        target = 0.5 + Math.random() * 0.5;
        if (Math.random() < 0.1) target = 0.35;
        next = t + 40 + Math.random() * 140;
      }
    } else {
      target = 1;
    }
    v += (target - v) * 0.25;

    if (Math.abs(v - last) > 0.004) {
      hero.style.setProperty('--flame', v.toFixed(3));
      last = v;
    }
    raf = requestAnimationFrame(tick);
  };

  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}