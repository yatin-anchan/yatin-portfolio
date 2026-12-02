import type { CSSProperties } from 'react';
import closedJournal from '../../../assets/Weathered Mountain Expedition Journal.png';
import openJournal from '../../../assets/Weathered Cairn-Style Leather Journal.png';

interface JournalBookProps {
  openProgress: number;
  closingProgress: number;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export default function JournalBook({
  openProgress,
  closingProgress,
}: JournalBookProps) {
  const opening = clamp(openProgress, 0, 1);
  const closing = clamp(closingProgress, 0, 1);
  const open = clamp(opening * (1 - closing), 0, 1);
  const style = {
    '--book-open': open.toFixed(4),
  } as CSSProperties;

  return (
    <div className="journal-book" style={style}>
      <img
        className="journal-book__closed"
        src={closedJournal}
        alt=""
        draggable={false}
        decoding="async"
      />
      <img
        className="journal-book__open"
        src={openJournal}
        alt=""
        draggable={false}
        decoding="async"
      />
    </div>
  );
}
