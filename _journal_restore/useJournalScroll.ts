import { useEffect, useState, type RefObject } from 'react';

export type JournalStage =
  | 'ground'
  | 'book'
  | 'left-hand'
  | 'opening'
  | 'reading'
  | 'closing';

export interface JournalScrollState {
  progress: number;
  stage: JournalStage;
  reducedMotion: boolean;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

function stageForProgress(progress: number): JournalStage {
  if (progress < 0.14) return 'ground';
  if (progress < 0.28) return 'book';
  if (progress < 0.38) return 'left-hand';
  if (progress < 0.48) return 'opening';
  if (progress < 0.86) return 'reading';
  return 'closing';
}

export default function useJournalScroll(
  sectionRef: RefObject<HTMLElement | null>,
): JournalScrollState {
  const [reducedMotion, setReducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [progress, setProgress] = useState(reducedMotion ? 1 : 0);
  const [stage, setStage] = useState<JournalStage>(
    reducedMotion ? 'reading' : 'ground',
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onPreferenceChange = () => setReducedMotion(media.matches);
    media.addEventListener('change', onPreferenceChange);
    return () => media.removeEventListener('change', onPreferenceChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setProgress(1);
      setStage('reading');
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const sectionTop = window.scrollY + rect.top;
      const distance = Math.max(1, section.offsetHeight - window.innerHeight);
      const nextProgress = clamp(
        (window.scrollY - sectionTop) / distance,
        0,
        1,
      );

      setProgress((current) =>
        Math.abs(current - nextProgress) > 0.002 ? nextProgress : current,
      );
      setStage(stageForProgress(nextProgress));
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion, sectionRef]);

  return { progress, stage, reducedMotion };
}
