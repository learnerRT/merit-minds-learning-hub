import { ArrowUpRight } from 'lucide-react';
import { useBranding } from '../../context/BrandContext';
import { Reveal } from './Reveal';

export function ResultsWall() {
  const { results } = useBranding();

  if (!results.length) return null;

  return (
    <section
      id="results"
      className="py-14 md:py-18 bg-[var(--cream)] border-b border-[var(--line)]"
      data-testid="results-wall-section"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="eyebrow">Results Wall</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[var(--navy)] mt-2 text-balance">
              Measurable score improvements across boards
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)] max-w-md">
            Consistent 1-on-1 clarity, weekly testing, and concept mastery that parents can see in every report card.
          </p>
        </Reveal>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {results.slice(0, 10).map((item, i) => (
            <Reveal
              key={item.id || `${item.student}-${item.stream}-${i}`}
              delay={i * 0.05}
              className="rounded-[24px] bg-white border border-[var(--line)] p-5 flex flex-col justify-between shadow-[0_20px_40px_-34px_rgba(14,30,69,0.35)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)] font-medium">
                  <span>{item.student}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#a97c1e] font-semibold">{item.stream}</span>
                </div>

                <div className="mt-4 flex items-baseline gap-2 tabular-nums">
                  <span className="text-sm text-[var(--muted)] line-through decoration-[var(--line)]">
                    {item.before}
                  </span>
                  <span className="text-xs text-[var(--muted)]" aria-hidden="true">
                    →
                  </span>
                  <span className="font-display font-bold text-3xl text-[var(--navy)]">
                    {item.after}
                  </span>
                </div>

                <p className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 tabular-nums">
                  <ArrowUpRight size={13} />
                  {item.delta}
                </p>
              </div>

              <p className="mt-4 pt-3 border-t border-[var(--line)]/70 text-xs text-[var(--muted)] leading-relaxed">
                {item.note}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
