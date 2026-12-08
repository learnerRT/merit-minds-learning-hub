import { FIRST_WEEK_STEPS } from '../../data/content';
import { Reveal } from './Reveal';

export function FirstWeek() {
  return (
    <section
      className="py-16 md:py-20 bg-[var(--sand)] border-y border-[var(--line)]"
      data-testid="first-week-section"
    >
      <div className="max-w-6xl mx-auto px-5 md:px-10">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="eyebrow">Simple Onboarding</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[var(--navy)] mt-2 text-balance">
              Your first week at Merit &amp; Minds
            </h2>
          </div>
          <p className="text-sm text-[var(--muted)] max-w-md">
            Start gently with a short call and a diagnostic check so you feel confident before committing.
          </p>
        </Reveal>

        <div className="grid md:grid-cols-3 gap-5">
          {FIRST_WEEK_STEPS.map((item, i) => (
            <Reveal
              key={item.step}
              delay={i * 0.08}
              className="rounded-[26px] bg-white border border-[var(--line)] p-6 shadow-[0_20px_40px_-34px_rgba(14,30,69,0.3)]"
            >
              <span className="font-display italic font-bold text-3xl text-[var(--gold)] tabular-nums">
                {item.step}
              </span>
              <h3 className="font-display font-semibold text-xl text-[var(--navy)] mt-2.5">
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)] leading-relaxed">{item.detail}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
