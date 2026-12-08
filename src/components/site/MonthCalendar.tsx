import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function ymd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export function MonthCalendar({
  value,
  onChange,
}: {
  value: string;
  onChange: (dateStr: string) => void;
}) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const [viewMonth, setViewMonth] = useState(() => {
    const [y, m] = value.split('-').map(Number);
    return new Date(y || today.getFullYear(), (m || today.getMonth() + 1) - 1, 1);
  });

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const canGoPrev =
    year > today.getFullYear() ||
    (year === today.getFullYear() && month > today.getMonth());

  const monthLabel = viewMonth.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });

  const cells: (Date | null)[] = [];
  for (let i = 0; i < firstDay; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(new Date(year, month, d));

  return (
    <div className="rounded-3xl bg-[var(--sand)]/60 border border-[var(--line)] p-4 md:p-5">
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
          aria-label="Previous month"
          className="h-9 w-9 grid place-items-center rounded-full border border-[var(--line)] bg-white text-[var(--navy)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft size={16} />
        </button>

        <p className="font-display font-semibold text-lg text-[var(--navy)]">{monthLabel}</p>

        <button
          type="button"
          onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          aria-label="Next month"
          className="h-9 w-9 grid place-items-center rounded-full border border-[var(--line)] bg-white text-[var(--navy)] cursor-pointer"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-[var(--muted)] mb-2">
        {WEEKDAYS.map((w) => (
          <span key={w} className="py-1">
            {w}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 tabular-nums">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <span key={`empty-${idx}`} />;
          }
          const cellStr = ymd(cell);
          const past = cell < today;
          const selected = cellStr === value;

          return (
            <button
              key={cellStr}
              type="button"
              disabled={past}
              onClick={() => onChange(cellStr)}
              className={`h-10 rounded-xl text-sm font-medium transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                selected
                  ? 'bg-[var(--navy)] text-[var(--gold)] font-semibold'
                  : 'hover:bg-white text-[var(--ink)]'
              }`}
            >
              {cell.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
