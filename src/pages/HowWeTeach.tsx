import { ArrowLeft, BookOpen, Check, Stethoscope } from 'lucide-react';
import { Nav } from '../components/site/Nav';
import { Footer } from '../components/site/Footer';
import { SamplePreview } from '../components/site/SamplePreview';
import { TEACHING_PILLARS } from '../data/content';
import { scrollToId } from '../lib/api';

export function HowWeTeach({ onNavigate }: { onNavigate: (path: string) => void }) {
  const bookCall = () => {
    onNavigate('/');
    window.setTimeout(() => scrollToId('book'), 80);
  };

  return (
    <div className="overflow-x-clip min-h-screen bg-[var(--cream)]" data-testid="how-we-teach-page">
      <Nav onNavigate={onNavigate} isSubpage />

      <section className="relative grain overflow-hidden bg-[var(--navy-deep)] text-[var(--cream)] pt-32 pb-20 md:pt-40 md:pb-28">
        <div className="relative max-w-5xl mx-auto px-5 md:px-10">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 text-xs tracking-[0.25em] uppercase text-[var(--gold-soft)] font-semibold hover:text-[var(--gold)] cursor-pointer"
          >
            <ArrowLeft size={14} /> Back to home
          </button>

          <h1 className="font-display font-bold text-4xl sm:text-6xl text-[var(--gold)] mt-6 leading-[1.04] text-balance">
            How we teach at Merit <span className="italic font-semibold">&amp;</span> Minds
          </h1>
          <p className="mt-5 text-base sm:text-xl text-slate-300 max-w-2xl leading-relaxed">
            Every child learns differently. Our sessions pair patient concept building with structured recall—full support for SSC &amp; CBSE students, and high-yield quizzes and flashcards for NEET aspirants.
          </p>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-[var(--cream)]">
        <div className="max-w-5xl mx-auto px-5 md:px-10">
          <p className="eyebrow">Our 4-step rhythm</p>
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-[var(--navy)] mt-3 text-balance">
            From confusion to steady confidence
          </h2>

          <div className="grid sm:grid-cols-2 gap-6 mt-12">
            {TEACHING_PILLARS.map((pillar) => (
              <div
                key={pillar.step}
                className="rounded-[28px] bg-white border border-[var(--line)] p-7 shadow-[0_24px_48px_-38px_rgba(14,30,69,0.35)]"
              >
                <span className="font-display italic text-3xl text-[var(--gold)] font-bold tabular-nums">
                  {pillar.step}
                </span>
                <h3 className="font-display font-semibold text-2xl text-[var(--navy)] mt-3">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-[15px] text-[var(--muted)] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28 bg-[var(--sand)]">
        <div className="max-w-5xl mx-auto px-5 md:px-10">
          <p className="eyebrow">Program breakdown</p>
          <h2 className="font-display font-bold text-3xl sm:text-5xl text-[var(--navy)] mt-3 text-balance">
            What happens inside each session
          </h2>

          <div className="grid md:grid-cols-2 gap-6 mt-12">
            <div className="rounded-[32px] bg-white border border-[var(--line)] p-8">
              <div className="flex items-center gap-3 text-[var(--navy)]">
                <BookOpen size={24} />
                <h3 className="font-display font-bold text-2xl">
                  SSC &amp; CBSE Learning (Grades 1–12)
                </h3>
              </div>
              <p className="mt-2 text-sm text-[#a97c1e] font-semibold">
                1.5-hour Home Visits · 2-hour Live Online Classes · Monthly Mentorship
              </p>

              <ul className="mt-6 space-y-3 text-[15px] text-[var(--ink)]">
                {[
                  'Full academic support for school homework, class tests & finals',
                  'Concept-first explanations tailored to SSC & CBSE textbooks',
                  'Dedicated Science coaching for Std 10 & Biology for Std 11–12',
                  'Neat answer-writing, labelled diagram practice & regular parent sync',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={16} className="text-[var(--gold)] mt-1 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-[32px] bg-[var(--navy)] text-[var(--cream)] border border-[var(--gold)]/60 p-8">
              <div className="flex items-center gap-3 text-[var(--gold)]">
                <Stethoscope size={24} />
                <h3 className="font-display font-bold text-2xl">NEET Mentorship</h3>
              </div>
              <p className="mt-2 text-sm text-[var(--gold-soft)] font-semibold">
                2.5-hour Deep Mentorship Sessions
              </p>

              <ul className="mt-6 space-y-3 text-[15px] text-slate-200">
                {[
                  'High-yield Biology flashcards for fast daily NCERT recall',
                  'Topic-wise MCQ quizzes & timed accuracy drills',
                  'Line-by-line NCERT breakdown with exceptions & diagrams',
                  'Past-year question (PYQ) patterns, mistake logs & weekly targets',
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3">
                    <Check size={16} className="text-[var(--gold)] mt-1 shrink-0" />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap gap-4">
            <button
              type="button"
              onClick={bookCall}
              className="rounded-full bg-[var(--navy)] text-[var(--cream)] font-semibold px-8 py-4 hover:bg-[var(--navy-deep)] transition-colors cursor-pointer"
            >
              Book a free call
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="rounded-full border border-[var(--navy)]/25 bg-white text-[var(--navy)] font-semibold px-8 py-4 hover:bg-[var(--cream)] transition-colors cursor-pointer"
            >
              Back to home
            </button>
          </div>
        </div>
      </section>

      <SamplePreview />

      <Footer onNavigate={onNavigate} />
    </div>
  );
}
