import { MARQUEE } from '../../data/content';

export function Marquee() {
  const items = [...MARQUEE, ...MARQUEE];

  return (
    <div
      className="bg-[var(--navy)] border-y border-[var(--gold)]/25 py-4 overflow-hidden select-none"
      aria-label="Programs offered"
    >
      <div className="marquee-track flex w-max items-center gap-10 whitespace-nowrap">
        {items.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="flex items-center gap-10 text-xs tracking-[0.32em] uppercase text-[var(--gold-soft)] font-semibold"
          >
            <span>{label}</span>
            <span className="h-1 w-1 rounded-full bg-[var(--gold)]/60" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}
