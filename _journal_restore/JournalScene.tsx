import type { CSSProperties } from 'react';
import { useEffect } from 'react';
import JournalBook from './JournalBook';
import JournalHands from './JournalHands';
import JournalPageTurn from './JournalPageTurn';
import type { JournalPageData } from './pagination';
import type { JournalStage } from './useJournalScroll';
import groundImage from '../../../assets/Hiker’s Boots on a Sunlit Trail.png';
import foregroundImage from '../../../assets/foreground.png';
import closedJournal from '../../../assets/Weathered Mountain Expedition Journal.png';
import openJournal from '../../../assets/Weathered Cairn-Style Leather Journal.png';
import rightHand from '../../../assets/First-Person Expedition Hand.png';
import leftHand from '../../../assets/Cinematic Hand in Page-Turning Gesture.png';
import curlingPage from '../../../assets/Curling Aged Parchment Page.png';

interface JournalSceneProps {
  pages: JournalPageData[];
  progress: number;
  stage: JournalStage;
  reducedMotion: boolean;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export default function JournalScene({
  pages,
  progress,
  stage,
  reducedMotion,
}: JournalSceneProps) {
  useEffect(() => {
    const criticalAssets = [
      groundImage,
      closedJournal,
      openJournal,
      rightHand,
      leftHand,
      curlingPage,
      foregroundImage,
    ];
    const links = criticalAssets.map((asset) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = asset;
      document.head.appendChild(link);
      return link;
    });

    return () => {
      links.forEach((link) => link.remove());
    };
  }, []);

  const bookProgress = clamp((progress - 0.14) / 0.14, 0, 1);
  const leftHandProgress = clamp((progress - 0.28) / 0.10, 0, 1);
  const openProgress = clamp((progress - 0.38) / 0.10, 0, 1);
  const closingProgress = clamp((progress - 0.86) / 0.14, 0, 1);
  const cameraProgress = clamp(progress / 0.14, 0, 1);

  const style = {
    '--camera': cameraProgress.toFixed(4),
    '--open-progress': openProgress.toFixed(4),
  } as CSSProperties;

  return (
    <div
      className={`journal-scene journal-scene--${stage}${reducedMotion ? ' journal-scene--reduced' : ''}`}
      style={style}
      aria-label="About Yatin Anchan expedition journal"
    >
      <div className="journal-scene__sky" aria-hidden="true" />
      <div className="journal-scene__ground" aria-hidden="true">
        <img src={groundImage} alt="" draggable={false} />
      </div>
      <div className="journal-scene__foreground" aria-hidden="true">
        <img src={foregroundImage} alt="" draggable={false} />
      </div>

      <div className="journal-scene__book-position">
        <JournalHands
          bookProgress={bookProgress}
          leftHandProgress={leftHandProgress}
          closingProgress={closingProgress}
        />
        <JournalBook
          openProgress={openProgress}
          closingProgress={closingProgress}
        />
        {openProgress > 0.08 && closingProgress < 0.96 && pages.length > 0 && (
          <JournalPageTurn
            pages={pages}
            progress={progress}
            reducedMotion={reducedMotion}
          />
        )}
      </div>
    </div>
  );
}
