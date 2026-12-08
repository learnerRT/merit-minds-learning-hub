import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { apiRequest, waLink } from '../../lib/api';
import { useBranding } from '../../context/BrandContext';
import { useToast } from '../ui/Toast';
import { MonthCalendar, ymd } from './MonthCalendar';
import { Reveal, SectionHead } from './Reveal';

interface SlotItem {
  slot: string;
  bookedCount: number;
  remaining: number;
  capacity: number;
  available: boolean;
}

function niceDate(d: string): string {
  return new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

function parseStartHour(slot: string): number {
  const match = slot.match(/^(\d+)(am|pm)/i);
  if (!match) return 0;
  let hr = Number(match[1]);
  const mer = match[2].toLowerCase();
  if (mer === 'pm' && hr !== 12) hr += 12;
  if (mer === 'am' && hr === 12) hr = 0;
  return hr;
}

export function Schedule() {
  const toast = useToast();
  const { whatsappNumber } = useBranding();
  const [date, setDate] = useState(() => ymd(new Date()));
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [slot, setSlot] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', note: '', diagnostic: true });
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const [confirmedWa, setConfirmedWa] = useState<{ summary: string; waText: string } | null>(
    null,
  );

  useEffect(() => {
    let live = true;
    setSlot('');
    apiRequest<{ slots: SlotItem[] }>(`/slots?date=${encodeURIComponent(date)}`)
      .then((r) => {
        if (live) setSlots(Array.isArray(r.slots) ? r.slots : []);
      })
      .catch(() => {
        if (live) setSlots([]);
      });
    return () => {
      live = false;
    };
  }, [date, reload]);

  const isToday = date === ymd(new Date());
  const hourNow = new Date().getHours();
  const visibleSlots = slots.filter(
    (s) => !(isToday && parseStartHour(s.slot) <= hourNow),
  );
  const hasAnyAvailable = visibleSlots.some((s) => s.available && s.remaining > 0);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!slot) {
      toast.error('Please pick a free hour first.');
      return;
    }
    setBusy(true);
    try {
      const res = await apiRequest<{ whatsappText: string }>('/bookings', {
        method: 'POST',
        body: JSON.stringify({ ...form, date, slot }),
      });
      const summary = `${niceDate(date)}, ${slot}`;
      toast.success(`Booked! We'll call you on ${summary}. Mentor alerted.`);
      setConfirmedWa({ summary, waText: res.whatsappText });
      setForm({ name: '', phone: '', note: '', diagnostic: true });
      setReload((v) => v + 1);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to book slot.');
      setReload((v) => v + 1);
    }
    setBusy(false);
  };

  return (
    <section
      id="book"
      className="py-24 md:py-36 bg-[var(--cream)]"
      data-testid="schedule-section"
    >
      <div className="max-w-6xl mx-auto px-5 md:px-10">
        <SectionHead
          eyebrow="Talk to us"
          title="Schedule a call"
          sub="Choose a date, pick an hour with open spots (up to 5 bookings per slot), and we'll call you."
        />

        <Reveal className="grid lg:grid-cols-[340px_1fr] gap-6 md:gap-8 bg-white rounded-[32px] border border-[var(--line)] p-4 md:p-6 shadow-[0_30px_60px_-45px_rgba(14,30,69,0.4)]">
          <MonthCalendar value={date} onChange={setDate} />

          <div className="p-2 md:p-4">
            <h3
              className="font-display text-2xl text-[var(--navy)]"
              data-testid="slots-heading"
            >
              Slots on {niceDate(date)}
            </h3>

            {visibleSlots.length === 0 ? (
              <p className="mt-4 text-[var(--muted)]" data-testid="no-slots-msg">
                No remaining slots on this day. Try another date or{' '}
                <a
                  className="underline text-[#15803d]"
                  href={waLink(
                    "Hello Merit & Minds, I'd like to schedule a call.",
                    whatsappNumber,
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  WhatsApp us
                </a>
                .
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mt-5 tabular-nums">
                  {visibleSlots.map((s) => {
                    const isFull = !s.available || s.remaining <= 0;
                    const isSelected = slot === s.slot && !isFull;

                    return (
                      <button
                        key={s.slot}
                        type="button"
                        disabled={isFull}
                        onClick={() => setSlot(s.slot)}
                        data-testid={`slot-btn-${s.slot}`}
                        className={`rounded-xl border py-2.5 px-3 text-left transition-colors ${
                          isFull
                            ? 'bg-red-50 border-red-300 text-red-700 cursor-not-allowed'
                            : isSelected
                              ? 'bg-[var(--navy)] text-[var(--gold)] border-[var(--navy)] cursor-pointer'
                              : 'bg-[var(--cream)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--gold)] cursor-pointer'
                        }`}
                      >
                        <span className="block text-sm font-semibold">{s.slot}</span>
                        <span
                          className={`block text-[11px] font-medium mt-0.5 ${
                            isFull
                              ? 'text-red-600 font-semibold'
                              : isSelected
                                ? 'text-[var(--gold-soft)]'
                                : 'text-[var(--muted)]'
                          }`}
                        >
                          {isFull
                            ? 'Completely booked'
                            : `${s.remaining} ${s.remaining === 1 ? 'spot' : 'spots'} remaining`}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {!hasAnyAvailable && (
                  <p className="mt-4 text-sm text-red-700" data-testid="no-slots-msg">
                    All slots on this date are completely booked. Try another date or{' '}
                    <a
                      className="underline font-medium"
                      href={waLink(
                        "Hello Merit & Minds, I'd like to schedule a call.",
                        whatsappNumber,
                      )}
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp us
                    </a>
                    .
                  </p>
                )}
              </>
            )}

            {slot && (
              <form
                onSubmit={submit}
                className="mt-6 pt-6 border-t border-[var(--line)] grid sm:grid-cols-2 gap-4"
                data-testid="booking-form"
              >
                <input
                  required
                  minLength={2}
                  className="field"
                  placeholder="Parent's name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  data-testid="booking-name-input"
                />
                <input
                  required
                  minLength={8}
                  type="tel"
                  className="field"
                  placeholder="Phone number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  data-testid="booking-phone-input"
                />
                <input
                  className="field sm:col-span-2"
                  placeholder="Child's grade & board (optional)"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  data-testid="booking-note-input"
                />
                <label className="sm:col-span-2 flex items-center gap-3 rounded-xl bg-[var(--cream)] border border-[var(--line)] px-4 py-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.diagnostic}
                    onChange={(e) => setForm({ ...form, diagnostic: e.target.checked })}
                    className="h-4 w-4 accent-[var(--navy)]"
                    data-testid="booking-diagnostic-checkbox"
                  />
                  <span className="text-sm text-[var(--ink)]">
                    Include a free <strong>15-minute diagnostic check</strong> to assess my child’s current foundation
                  </span>
                </label>
                <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={busy}
                    data-testid="booking-submit-btn"
                    className="rounded-full bg-[var(--navy)] text-[var(--cream)] font-semibold px-7 py-3.5 flex items-center gap-2 hover:bg-[var(--navy-deep)] transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {busy && <Loader2 size={16} className="animate-spin" />}
                    Confirm {slot}
                  </button>
                </div>
              </form>
            )}

            {confirmedWa && (
              <div
                className="mt-6 rounded-2xl bg-[var(--sand)] border border-[var(--line)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                data-testid="booking-confirmed-banner"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--navy)]">
                      Call booked for {confirmedWa.summary}
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      Our mentors received your booking alert. Want an instant reply on WhatsApp too?
                    </p>
                  </div>
                </div>
                <a
                  href={waLink(confirmedWa.waText, whatsappNumber)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#16a34a] text-white text-xs font-semibold px-4 py-2.5 hover:bg-[#15803d] transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle size={15} />
                  Send WhatsApp Alert
                </a>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
