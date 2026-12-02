import { useEffect, useRef, useState } from 'react';
import {
  fetchPublicProfile,
  type PublicProfile,
} from '../../lib/profileApi';
import { paginateAboutContent } from './pagination';
import JournalScene from './JournalScene';
import useJournalScroll from './useJournalScroll';
import './css/AboutJournalSection.css';

export default function AboutJournalSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const scroll = useJournalScroll(sectionRef);

  useEffect(() => {
    const controller = new AbortController();

    void fetchPublicProfile(controller.signal)
      .then((result) => {
        setProfile(result);
        setError('');
      })
      .catch((reason: unknown) => {
        if (controller.signal.aborted) return;
        setError(
          reason instanceof Error
            ? reason.message
            : 'Unable to load About Me content.',
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  const pages = paginateAboutContent(profile?.aboutContent ?? null);
  const pageCount = Math.max(1, pages.length);
  const sectionHeight = `calc(${pageCount + 3} * 100svh)`;

  return (
    <section
      id="about"
      ref={sectionRef}
      className="about-journal"
      style={{ height: sectionHeight }}
      aria-label="About Me"
    >
      {loading ? (
        <div className="about-journal__state" role="status">
          Opening the expedition journal...
        </div>
      ) : error ? (
        <div className="about-journal__state" role="alert">
          <p>Unable to open the journal.</p>
          <p>{error}</p>
        </div>
      ) : pages.length === 0 ? (
        <div className="about-journal__state">
          <p>No About Me journal entries are available yet.</p>
        </div>
      ) : (
        <div className="about-journal__sticky">
          <JournalScene
            pages={pages}
            progress={scroll.progress}
            stage={scroll.stage}
            reducedMotion={scroll.reducedMotion}
          />
        </div>
      )}
    </section>
  );
}
