import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useBranding } from '../../context/BrandContext';
import { Reveal, SectionHead } from './Reveal';

export function Testimonials() {
  const { testimonials } = useBranding();
  const [idx, setIdx] = useState(0);
  const n = testimonials.length;

  useEffect(() => {
    if (idx >= n && n > 0) setIdx(0);
  }, [idx, n]);

  useEffect(() => {
    if (n <= 1) return;
    const t = window.setInterval(() => setIdx((v) => (v + 1) % n), 7000);
    return () => window.clearInterval(t);
  }, [idx, n]);

  if (!n) return null;
  const t = testimonials[idx % n];

  return (
    <section
      id="testimonials"
      className="relative grain overflow-hidden py-24 md:py-36 bg-[var(--navy)]"
      data-testid="testimonials-section"
    >
      <div className="relative max-w-5xl mx-auto px-5 md:px-10">
        <SectionHead
          light
          eyebrow="In their words"
          title="Stories from our families"
        />

        <Reveal className="relative">
          <div className="relative rounded-[36px] bg-[var(--cream)] p-8 md:p-14 min-h-[320px] flex flex-col justify-between">
            <Quote
              size={56}
              className="text-[var(--gold)] absolute -top-7 left-8 md:left-14 bg-[var(--navy)] rounded-full p-3"
            />

            <div className="grid mt-2">
              <AnimatePresence mode="wait" initial={false}>
                <motion.figure
                  key={t.id || t.name}
                  className="[grid-area:1/1]"
                  data-testid="testimonial-active"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                >
                  <blockquote className="font-display text-2xl md:text-4xl leading-snug text-[var(--navy)]">
                    “{t.quote}”
                  </blockquote>

                  <figcaption className="mt-8 flex items-center gap-4">
                    <span className="h-px w-10 bg-[var(--gold)]" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[var(--ink)]">{t.name}</p>
                      <p className="text-sm text-[var(--muted)]">{t.detail}</p>
                    </div>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <div className="mt-10 pt-6 border-t border-[var(--line)] flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                {testimonials.map((item, k) => (
                  <button
                    key={item.id || item.name}
                    type="button"
                    onClick={() => setIdx(k)}
                    aria-label={`View story from ${item.name}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      k === idx
                        ? 'w-8 bg-[var(--navy)]'
                        : 'w-2 bg-[var(--line)] hover:bg-[var(--gold)]'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIdx((v) => (v - 1 + n) % n)}
                  aria-label="Previous story"
                  data-testid="testimonial-prev-btn"
                  className="h-10 w-10 grid place-items-center rounded-full border border-[var(--line)] text-[var(--navy)] hover:bg-[var(--sand)] transition-colors cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => setIdx((v) => (v + 1) % n)}
                  aria-label="Next story"
                  data-testid="testimonial-next-btn"
                  className="h-10 w-10 grid place-items-center rounded-full border border-[var(--line)] text-[var(--navy)] hover:bg-[var(--sand)] transition-colors cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
