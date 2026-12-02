import type { CSSProperties } from 'react';
import rightHand from '../../../assets/First-Person Expedition Hand.png';
import leftHand from '../../../assets/Cinematic Hand in Page-Turning Gesture.png';

interface JournalHandsProps {
  bookProgress: number;
  leftHandProgress: number;
  closingProgress: number;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export default function JournalHands({
  bookProgress,
  leftHandProgress,
  closingProgress,
}: JournalHandsProps) {
  const right = clamp(bookProgress, 0, 1);
  const left = clamp(leftHandProgress * (1 - clamp(closingProgress, 0, 1)), 0, 1);
  const style = {
    '--right-hand': right.toFixed(4),
    '--left-hand': left.toFixed(4),
  } as CSSProperties;

  return (
    <div className="journal-hands" style={style} aria-hidden="true">
      <img
        className="journal-hands__right"
        src={rightHand}
        alt=""
        draggable={false}
        decoding="async"
      />
      <img
        className="journal-hands__left"
        src={leftHand}
        alt=""
        draggable={false}
        decoding="async"
      />
    </div>
  );
}
