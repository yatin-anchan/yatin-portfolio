import Header from '../../components/Header';
import HeroSection from '../../components/HeroSection';
import AboutJournalSection from '../../components/about/AboutJournalSection';

export default function HomePage() {
  return (
    <main className="homepage">
      <Header />
      <HeroSection />
      <AboutJournalSection />
    </main>
  );
}