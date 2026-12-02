import { useState, type CSSProperties } from 'react';
import JournalPage from './JournalPage';
import type { JournalPageData } from './pagination';

interface JournalPageTurnProps {
  pages: JournalPageData[];
  progress: number;
  reducedMotion: boolean;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export default function JournalPageTurn({
  pages,
  progress,
  reducedMotion,
}: JournalPageTurnProps) {
  const [fallbackIndex, setFallbackIndex] = useState(0);
  const readingProgress = clamp((progress - 0.48) / 0.38, 0, 1);
  const animatedPosition = readingProgress * Math.max(0, pages.length - 1);
  const animatedIndex = Math.floor(animatedPosition);
  const turn = animatedPosition - animatedIndex;

  const currentIndex = reducedMotion
    ? fallbackIndex
    : Math.min(animatedIndex, pages.length - 1);
  const nextIndex = Math.min(currentIndex + 1, pages.length - 1);

  const style = {
    '--page-turn': turn.toFixed(4),
  } as CSSProperties;

  if (reducedMotion) {
    return (
      <div className="journal-page-turn journal-page-turn--reduced">
        <JournalPage blocks={pages[currentIndex].blocks} />
        <div className="journal-page-turn__controls">
          <button
            type="button"
            onClick={() => setFallbackIndex((index) => Math.max(0, index - 1))}
            disabled={currentIndex === 0}
          >
            Previous
          </button>
          <span>
            {currentIndex + 1} / {pages.length}
          </span>
          <button
            type="button"
            onClick={() =>
              setFallbackIndex((index) =>
                Math.min(pages.length - 1, index + 1),
              )
            }
            disabled={currentIndex === pages.length - 1}
          >
            Next
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="journal-page-turn" style={style} aria-live="polite">
      <div className="journal-page-turn__incoming">
        <JournalPage blocks={pages[nextIndex].blocks} />
      </div>
      <div className="journal-page-turn__outgoing">
        <JournalPage blocks={pages[currentIndex].blocks} />
      </div>
    </div>
  );
}
