import { useState } from 'react';
import { BookOpen, Check, RotateCw, Stethoscope } from 'lucide-react';
import { SAMPLE_FLASHCARDS, SAMPLE_SCIENCE_NOTE } from '../../data/content';

export function SamplePreview() {
  const [tab, setTab] = useState<'neet' | 'boards'>('neet');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const card = SAMPLE_FLASHCARDS[cardIdx];

  return (
    <section className="py-20 md:py-28 bg-[var(--cream)] border-t border-[var(--line)]">
      <div className="max-w-5xl mx-auto px-5 md:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="eyebrow">Inside our sessions</p>
            <h2 className="font-display font-bold text-3xl sm:text-5xl text-[var(--navy)] mt-3 text-balance">
              Preview sample flashcards &amp; notes
            </h2>
          </div>

          <div className="inline-flex rounded-full bg-white border border-[var(--line)] p-1.5 self-start">
            <button
              type="button"
              onClick={() => setTab('neet')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'neet'
                  ? 'bg-[var(--navy)] text-[var(--gold)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              <Stethoscope size={14} /> NEET Flashcards
            </button>
            <button
              type="button"
              onClick={() => setTab('boards')}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === 'boards'
                  ? 'bg-[var(--navy)] text-[var(--gold)]'
                  : 'text-[var(--muted)]'
              }`}
            >
              <BookOpen size={14} /> SSC / CBSE Notes
            </button>
          </div>
        </div>

        {tab === 'neet' ? (
          <div className="mt-10">
            <div className="flip-scene max-w-2xl">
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
                className={`flip-card relative cursor-pointer min-h-[240px] rounded-[28px] ${
                  flipped ? 'is-flipped' : ''
                }`}
              >
                <div className="flip-face min-h-[240px] rounded-[28px] bg-white border border-[var(--line)] p-7 md:p-9 flex flex-col justify-between shadow-[0_24px_48px_-38px_rgba(14,30,69,0.35)]">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#a97c1e]">
                      <span>{card.topic}</span>
                      <span className="tabular-nums">
                        Card {cardIdx + 1} of {SAMPLE_FLASHCARDS.length}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-[var(--navy)] mt-4 leading-snug">
                      {card.question}
                    </h3>
                  </div>

                  <p className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#a97c1e]">
                    <RotateCw size={13} /> Click card to flip for NCERT answer &amp; memory cue
                  </p>
                </div>

                <div className="flip-face flip-face-back absolute inset-0 rounded-[28px] bg-[var(--navy)] text-[var(--cream)] border border-[var(--gold)] p-7 md:p-9 flex flex-col justify-between">
                  <div>
                    <p className="text-xs font-semibold text-[var(--gold-soft)]">{card.topic}</p>
                    <p className="font-display font-semibold text-xl sm:text-2xl text-[var(--gold)] mt-3 leading-snug">
                      {card.answer}
                    </p>
                    <p className="mt-4 text-sm text-slate-200 leading-relaxed">{card.cue}</p>
                  </div>

                  <p className="mt-4 text-xs text-[var(--gold-soft)] inline-flex items-center gap-1.5">
                    <RotateCw size={13} /> Click to return to question
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {SAMPLE_FLASHCARDS.map((c, idx) => (
                <button
                  key={c.topic}
                  type="button"
                  onClick={() => {
                    setCardIdx(idx);
                    setFlipped(false);
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                    cardIdx === idx
                      ? 'bg-[var(--navy)] text-[var(--gold)] border-[var(--navy)]'
                      : 'bg-white text-[var(--ink)] border-[var(--line)] hover:border-[var(--gold)]'
                  }`}
                >
                  {c.topic}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-10 max-w-2xl rounded-[28px] bg-white border border-[var(--line)] p-7 md:p-9 shadow-[0_24px_48px_-38px_rgba(14,30,69,0.35)]">
            <p className="text-xs font-semibold text-[#a97c1e] uppercase tracking-wider">
              {SAMPLE_SCIENCE_NOTE.board}
            </p>
            <h3 className="font-display font-bold text-2xl text-[var(--navy)] mt-2">
              {SAMPLE_SCIENCE_NOTE.title}
            </h3>
            <ul className="mt-5 space-y-3">
              {SAMPLE_SCIENCE_NOTE.points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-sm sm:text-[15px] text-[var(--ink)] leading-relaxed">
                  <Check size={16} className="text-[var(--gold)] mt-1 shrink-0" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
