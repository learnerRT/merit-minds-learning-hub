import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS } from '../../data/content';
import { Reveal, SectionHead } from './Reveal';

export function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="py-20 md:py-28 bg-[var(--cream)] border-t border-[var(--line)]"
      data-testid="faq-section"
    >
      <div className="max-w-4xl mx-auto px-5 md:px-10">
        <SectionHead
          eyebrow="Parent Questions"
          title="Everything parents ask first"
          sub="Clear policies on trial diagnostics, included notes, missed classes, and billing."
        />

        <Reveal className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.question}
                className="rounded-2xl bg-white border border-[var(--line)] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                >
                  <span className="font-display font-semibold text-lg sm:text-xl text-[var(--navy)]">
                    {item.question}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-[var(--gold)] shrink-0 transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-0 text-sm sm:text-[15px] text-[var(--muted)] leading-relaxed border-t border-[var(--line)]/50">
                    <p className="pt-4">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
