import { Nav } from '../components/site/Nav';
import { Hero } from '../components/site/Hero';
import { Marquee } from '../components/site/Marquee';
import { ResultsWall } from '../components/site/ResultsWall';
import { Mentors } from '../components/site/Mentors';
import { Services } from '../components/site/Services';
import { Testimonials } from '../components/site/Testimonials';
import { FirstWeek } from '../components/site/FirstWeek';
import { Schedule } from '../components/site/Schedule';
import { Enquiry } from '../components/site/Enquiry';
import { FAQ } from '../components/site/FAQ';
import { Footer } from '../components/site/Footer';

export function Home({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <div className="overflow-x-clip" data-testid="home-page">
      <Nav onNavigate={onNavigate} />
      <Hero />
      <Marquee />
      <ResultsWall />
      <Mentors onOpenHowWeTeach={() => onNavigate('/how-we-teach')} />
      <Services />
      <Testimonials />
      <FirstWeek />
      <Schedule />
      <Enquiry />
      <FAQ />
      <Footer onNavigate={onNavigate} />
    </div>
  );
}
