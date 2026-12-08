import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, RotateCw, Sparkles } from 'lucide-react';
import { MENTORS, type MentorItem } from '../../data/content';
import { Reveal, SectionHead } from './Reveal';

function Portrait({ m }: { m: MentorItem }) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="relative w-full aspect-square sm:aspect-[4/5] overflow-hidden rounded-[28px] bg-[var(--navy)]">
      {m.photo && !imgErr ? (
        <motion.img
          src={m.photo}
          alt={m.name}
          referrerPolicy="no-referrer"
          onError={() => setImgErr(true)}
          className="absolute inset-0 w-full h-full object-cover object-top"
          initial={{ scale: 1.08 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
      ) : (
        <div className="absolute inset-0 grid place-items-center grain">
          <span className="font-display italic text-[var(--gold)] text-[7rem] leading-none">
            {m.initials}
          </span>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--navy-deep)]/70 via-transparent to-transparent" />
      <span className="absolute bottom-5 left-5 text-[11px] tracking-[0.3em] font-semibold text-[var(--gold-soft)]">
        AGE {m.age}
      </span>
    </div>
  );
}

function MentorCard({
  m,
  i,
  onOpenHowWeTeach,
}: {
  m: MentorItem;
  i: number;
  onOpenHowWeTeach: () => void;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <Reveal delay={i * 0.12} className={i === 1 ? 'lg:translate-y-16' : ''}>
      <div className="flip-scene">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setFlipped((v) => !v);
            }
          }}
          aria-pressed={flipped}
          data-testid={`mentor-card-${i}`}
          className={`flip-card relative cursor-pointer rounded-[32px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${
            flipped ? 'is-flipped' : ''
          }`}
        >
          {/* FRONT FACE */}
          <div className="flip-face grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-6 md:gap-8 bg-white rounded-[32px] p-4 md:p-5 border border-[var(--line)] shadow-[0_30px_60px_-40px_rgba(14,30,69,0.35)]">
            <Portrait m={m} />

            <div className="flex flex-col justify-between py-2 pr-2">
              <div>
                <p className="eyebrow">{m.role}</p>
                <h3 className="font-display font-bold text-3xl text-[var(--navy)] mt-2">
                  {m.name}
                </h3>

                <ul className="mt-5 space-y-2.5">
                  {m.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[15px] text-[var(--ink)]">
                      <CheckCircle2
                        size={16}
                        className="text-[var(--gold)] mt-1 shrink-0"
                      />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>

                {m.focus && (
                  <div
                    className="mt-6 rounded-2xl bg-[var(--navy)] text-[var(--cream)] p-4"
                    data-testid="mentor-private-tutoring"
                  >
                    <p className="flex items-center gap-2 text-xs tracking-[0.25em] font-semibold text-[var(--gold)]">
                      <Sparkles size={15} /> {m.focus.label.toUpperCase()}
                    </p>
                    {m.focus.items.map((x) => (
                      <p key={x} className="font-display text-lg mt-1.5">
                        {x}
                      </p>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-3 border-t border-[var(--line)]/70 flex items-center justify-between text-xs font-semibold text-[#a97c1e]">
                <span>Click card to see how we teach</span>
                <RotateCw size={14} />
              </div>
            </div>
          </div>

          {/* BACK FACE — HOW WE TEACH */}
          <div className="flip-face flip-face-back absolute inset-0 bg-[var(--navy)] text-[var(--cream)] rounded-[32px] p-6 md:p-8 border border-[var(--gold)]/60 shadow-[0_30px_60px_-40px_rgba(9,20,49,0.65)] flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between gap-4">
                <p className="eyebrow !text-[var(--gold-soft)]">Teaching Method</p>
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--gold-soft)] font-semibold">
                  <RotateCw size={13} /> Flip back
                </span>
              </div>

              <h3 className="font-display font-bold text-2xl sm:text-3xl text-[var(--gold)] mt-2">
                {m.howWeTeach.headline}
              </h3>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {m.howWeTeach.summary}
              </p>

              <div className="mt-5 space-y-3">
                {m.howWeTeach.steps.map((step, idx) => (
                  <div
                    key={step.title}
                    className="rounded-2xl bg-white/[0.06] border border-white/10 px-4 py-3"
                  >
                    <p className="text-sm font-semibold text-[var(--gold-soft)]">
                      0{idx + 1}. {step.title}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-200 mt-0.5 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenHowWeTeach();
                }}
                data-testid={`mentor-how-we-teach-link-${i}`}
                className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] text-[var(--navy)] text-xs font-semibold px-4 py-2 hover:bg-[var(--gold-soft)] transition-colors cursor-pointer whitespace-nowrap"
              >
                Full How We Teach guide <ArrowRight size={14} />
              </button>
              <span className="text-xs text-slate-300">Click anywhere on card to return</span>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

export function Mentors({ onOpenHowWeTeach }: { onOpenHowWeTeach: () => void }) {
  return (
    <section
      id="mentors"
      className="py-24 md:py-32 bg-[var(--cream)]"
      data-testid="mentors-section"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-16">
          <div className="max-w-2xl">
            <p className="eyebrow">About us</p>
            <h2 className="font-display font-bold text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.06] tracking-tight mt-3 text-[var(--navy)] text-balance">
              Know Your Mentors
            </h2>
            <p className="mt-4 text-base md:text-lg leading-relaxed text-[var(--muted)]">
              Patient foundations for young learners, focused science for seniors. Click any mentor card to flip and see how we teach.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenHowWeTeach}
            data-testid="open-how-we-teach-btn"
            className="self-start md:self-auto inline-flex items-center gap-2 rounded-full border border-[var(--navy)]/25 bg-white text-[var(--navy)] text-sm font-semibold px-5 py-2.5 hover:border-[var(--gold)] hover:bg-[var(--sand)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            How we teach <ArrowRight size={15} />
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 lg:pb-16">
          {MENTORS.map((m, i) => (
            <MentorCard
              key={m.name}
              m={m}
              i={i}
              onOpenHowWeTeach={onOpenHowWeTeach}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
