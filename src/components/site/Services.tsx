import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Clock, Home, MapPin, MonitorPlay, RotateCw, Stethoscope } from 'lucide-react';
import { feesFor, SERVICES, type FeeItem, type ServiceItem } from '../../data/content';
import { useBranding } from '../../context/BrandContext';
import { PlanFinder } from './PlanFinder';
import { Reveal, SectionHead } from './Reveal';

const ICONS = {
  Home,
  MonitorPlay,
  Stethoscope,
};

function ServiceTab({
  s,
  active,
  onClick,
}: {
  s: ServiceItem;
  active: boolean;
  onClick: () => void;
}) {
  const Icon = ICONS[s.icon];
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={`service-tab-${s.key}`}
      className={`text-left rounded-3xl p-6 md:p-7 border transition-[background-color,color,transform,box-shadow] duration-500 hover:-translate-y-1 cursor-pointer ${
        active
          ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--gold)] shadow-[0_30px_50px_-30px_rgba(14,30,69,0.6)]'
          : 'bg-white text-[var(--ink)] border-[var(--line)]'
      }`}
    >
      <Icon
        size={30}
        strokeWidth={1.6}
        className={active ? 'text-[var(--gold)]' : 'text-[var(--navy)]'}
      />
      <h3 className="font-display font-semibold text-2xl mt-5">{s.title}</h3>
      <p className={`mt-2 text-[15px] ${active ? 'text-slate-300' : 'text-[var(--muted)]'}`}>
        {s.text}
      </p>
    </button>
  );
}

function FeeCard({
  f,
  i,
  max,
}: {
  f: FeeItem;
  i: number;
  max: number;
}) {
  const [flipped, setFlipped] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, delay: i * 0.04 }}
      className="flip-scene"
    >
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
        data-testid={`fee-card-${i}`}
        className={`flip-card relative cursor-pointer min-h-[268px] rounded-3xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${
          flipped ? 'is-flipped' : ''
        }`}
      >
        {/* FRONT FACE */}
        <div
          className={`flip-face relative h-full min-h-[268px] rounded-3xl p-6 border flex flex-col justify-between ${
            f.featured
              ? 'bg-[var(--navy)] text-[var(--cream)] border-[var(--gold)]/60'
              : 'bg-white border-[var(--line)] text-[var(--ink)]'
          }`}
        >
          {f.tag && (
            <span className="absolute -top-3 left-6 rounded-full bg-[var(--gold)] text-[var(--navy)] text-xs font-semibold px-3 py-1">
              {f.tag}
            </span>
          )}

          <div>
            <p className={`text-sm ${f.featured ? 'text-[var(--gold)]' : 'text-[var(--muted)]'}`}>
              {f.grades}
            </p>
            <p className="font-display text-xl mt-1">{f.level}</p>

            <p className="mt-4 tabular-nums">
              <span
                className="font-display font-bold text-4xl"
                data-testid={`fee-price-${i}`}
              >
                ₹{f.price}
              </span>
              <span
                className={`text-sm ml-1 ${
                  f.featured ? 'text-slate-300' : 'text-[var(--muted)]'
                }`}
              >
                /{f.unit}
              </span>
            </p>

            <div className="flex gap-1.5 mt-5">
              {Array.from({ length: 6 }).map((_, k) => (
                <span
                  key={k}
                  className={`h-1.5 flex-1 rounded-full ${
                    k <= Math.round((i / Math.max(max - 1, 1)) * 5)
                      ? 'bg-[var(--gold)]'
                      : f.featured
                        ? 'bg-white/15'
                        : 'bg-[var(--sand)]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div
            className={`mt-5 pt-3 border-t flex items-center justify-between text-xs font-semibold ${
              f.featured
                ? 'border-white/15 text-[var(--gold-soft)]'
                : 'border-[var(--line)]/70 text-[#a97c1e]'
            }`}
          >
            <span>Click for hours &amp; what’s included</span>
            <RotateCw size={13} />
          </div>
        </div>

        {/* BACK FACE — HOURS & WHAT'S INCLUDED */}
        <div className="flip-face flip-face-back absolute inset-0 rounded-3xl p-6 border border-[var(--gold)] bg-[var(--navy-deep)] text-[var(--cream)] flex flex-col justify-between overflow-y-auto">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--gold-soft)]">
                <Clock size={13} />
                {f.duration}
              </span>
              <RotateCw size={13} className="text-[var(--gold-soft)] shrink-0" />
            </div>

            <h4 className="font-display font-semibold text-lg text-[var(--gold)] mt-2.5">
              {f.includedTitle}
            </h4>

            <ul className="mt-3 space-y-1.5">
              {f.included.map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs text-slate-200 leading-snug">
                  <Check size={13} className="text-[var(--gold)] mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-3 pt-2.5 border-t border-white/15 text-[11px] text-slate-300 flex items-center justify-between">
            <span>{f.grades} · ₹{f.price}/{f.unit}</span>
            <span className="text-[var(--gold-soft)] font-semibold">Click to flip back</span>
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export function Services() {
  const { serviceAreas } = useBranding();
  const [svc, setSvc] = useState<'home' | 'online' | 'neet'>('home');
  const [board, setBoard] = useState<'SSC' | 'CBSE'>('CBSE');

  const fees = feesFor(svc, board);
  const note = SERVICES.find((s) => s.key === svc)?.note ?? '';

  return (
    <section
      id="services"
      className="py-24 md:py-36 bg-[var(--sand)]"
      data-testid="services-section"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10">
        <SectionHead
          eyebrow="Services & Fees"
          title="Choose how your child learns"
          sub="Pick a service and board — click any session fee card to flip and inspect hours and what is included."
        />

        <Reveal className="grid md:grid-cols-3 gap-4 md:gap-5">
          {SERVICES.map((s) => (
            <ServiceTab
              key={s.key}
              s={s}
              active={svc === s.key}
              onClick={() => setSvc(s.key)}
            />
          ))}
        </Reveal>

        <p
          className="mt-5 flex items-center justify-center gap-2 text-xs sm:text-sm text-[var(--navy)] font-medium text-center"
          data-testid="service-areas-line"
        >
          <MapPin size={15} className="text-[#a97c1e] shrink-0" />
          <span>{serviceAreas}</span>
        </p>

        {svc !== 'neet' && (
          <div className="flex justify-center mt-10">
            <div
              className="inline-flex rounded-full bg-white border border-[var(--line)] p-1.5"
              data-testid="board-toggle"
            >
              {(['SSC', 'CBSE'] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBoard(b)}
                  data-testid={`board-${b.toLowerCase()}-btn`}
                  className={`relative rounded-full px-6 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    board === b ? 'text-[var(--navy)]' : 'text-[var(--muted)]'
                  }`}
                >
                  {board === b && (
                    <motion.span
                      layoutId="boardPill"
                      className="absolute inset-0 rounded-full bg-[var(--gold)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative">{b} Board</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <p className="text-center text-[var(--muted)] text-sm mt-5" data-testid="fees-note">
          {note}
        </p>

        {svc === 'home' && (
          <p
            className="text-center text-[var(--navy)] text-sm mt-1 font-medium"
            data-testid="home-visit-rule"
          >
            Std 10 home tutoring is Science only · Std 11–12 is Biology only.
          </p>
        )}

        <motion.div
          layout
          className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-10"
        >
          <AnimatePresence mode="popLayout">
            {fees.map((f, i) => (
              <FeeCard
                key={`${svc}-${board}-${f.grades}-${f.unit}-${i}`}
                f={f}
                i={i}
                max={fees.length}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        <PlanFinder />
      </div>
    </section>
  );
}
