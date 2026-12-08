import React, { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, MessageCircle, Send } from 'lucide-react';
import { apiRequest, waLink } from '../../lib/api';
import { useBranding } from '../../context/BrandContext';
import { useToast } from '../ui/Toast';
import { Reveal, SectionHead } from './Reveal';

const EMPTY = {
  parent_name: '',
  phone: '',
  board: 'CBSE' as 'CBSE' | 'SSC',
  grade: '',
  subjects: '',
  message: '',
  diagnostic: true,
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-[var(--ink)]">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

export function Enquiry() {
  const toast = useToast();
  const { whatsappNumber, enquiryDraft, setEnquiryDraft } = useBranding();
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [sentAlertText, setSentAlertText] = useState<string | null>(null);

  useEffect(() => {
    if (!enquiryDraft) return;
    setF((prev) => ({
      ...prev,
      board: enquiryDraft.board,
      grade: enquiryDraft.grade,
      subjects: enquiryDraft.subjects,
      message: enquiryDraft.message,
      diagnostic: enquiryDraft.diagnostic ?? true,
    }));
    setEnquiryDraft(null);
  }, [enquiryDraft, setEnquiryDraft]);

  const set =
    (k: 'parent_name' | 'phone' | 'board' | 'grade' | 'subjects' | 'message') =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF({ ...f, [k]: e.target.value });

  const waText = `Hello Merit & Minds, I'm a parent (${f.parent_name || '—'}). My child is in ${f.board} ${f.grade || '—'} and needs help with ${f.subjects || '—'}.${f.diagnostic ? ' (Interested in a 15-min diagnostic trial)' : ''} ${f.message}`;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest<{ whatsappText: string }>('/enquiries', {
        method: 'POST',
        body: JSON.stringify(f),
      });
      toast.success('Thank you! Your enquiry has been sent to our mentors.');
      setSentAlertText(res.whatsappText);
      setF(EMPTY);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to send enquiry.');
    }
    setBusy(false);
  };

  return (
    <section
      id="contact"
      className="py-24 md:py-36 bg-[var(--sand)]"
      data-testid="enquiry-section"
    >
      <div className="max-w-4xl mx-auto px-5 md:px-10">
        <SectionHead
          eyebrow="Enquire"
          title="Tell us about your child"
          sub="Share the board, grade and subjects, and our mentors are notified immediately."
        />

        <Reveal>
          <form
            onSubmit={submit}
            className="bg-white rounded-[32px] border border-[var(--line)] p-6 md:p-10 grid sm:grid-cols-2 gap-5 shadow-[0_30px_60px_-45px_rgba(14,30,69,0.4)]"
            data-testid="enquiry-form"
          >
            <Field label="Parent's name">
              <input
                required
                minLength={2}
                className="field"
                value={f.parent_name}
                onChange={set('parent_name')}
                data-testid="enquiry-name-input"
              />
            </Field>

            <Field label="Phone number">
              <input
                required
                minLength={8}
                type="tel"
                className="field"
                value={f.phone}
                onChange={set('phone')}
                data-testid="enquiry-phone-input"
              />
            </Field>

            <Field label="Board">
              <select
                className="field"
                value={f.board}
                onChange={set('board')}
                data-testid="enquiry-board-select"
              >
                <option value="CBSE">CBSE</option>
                <option value="SSC">SSC</option>
              </select>
            </Field>

            <Field label="Child's grade">
              <input
                required
                className="field"
                placeholder="e.g. Grade 8"
                value={f.grade}
                onChange={set('grade')}
                data-testid="enquiry-grade-input"
              />
            </Field>

            <div className="sm:col-span-2">
              <Field label="Subjects">
                <input
                  className="field"
                  placeholder="e.g. Maths, Science"
                  value={f.subjects}
                  onChange={set('subjects')}
                  data-testid="enquiry-subjects-input"
                />
              </Field>
            </div>

            <div className="sm:col-span-2">
              <Field label="Message">
                <textarea
                  rows={4}
                  className="field resize-none"
                  value={f.message}
                  onChange={set('message')}
                  data-testid="enquiry-message-input"
                />
              </Field>
            </div>

            <label className="sm:col-span-2 flex items-center gap-3 rounded-xl bg-[var(--cream)] border border-[var(--line)] px-4 py-3 cursor-pointer">
              <input
                type="checkbox"
                checked={f.diagnostic}
                onChange={(e) => setF({ ...f, diagnostic: e.target.checked })}
                className="h-4 w-4 accent-[var(--navy)]"
                data-testid="enquiry-diagnostic-checkbox"
              />
              <span className="text-sm text-[var(--ink)]">
                Request a free <strong>15-minute diagnostic check / trial session</strong>
              </span>
            </label>

            <div className="sm:col-span-2 flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="rounded-full bg-[var(--navy)] text-[var(--cream)] font-semibold px-7 py-3.5 flex items-center gap-2 hover:bg-[var(--navy-deep)] hover:-translate-y-0.5 transition-[transform,background-color] cursor-pointer disabled:opacity-60"
                data-testid="enquiry-submit-btn"
              >
                {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Send enquiry
              </button>

              <a
                href={waLink(waText, whatsappNumber)}
                target="_blank"
                rel="noreferrer"
                data-testid="enquiry-whatsapp-btn"
                className="rounded-full bg-[#16a34a] text-white font-semibold px-7 py-3.5 flex items-center gap-2 hover:bg-[#15803d] transition-colors"
              >
                <MessageCircle size={16} />
                Send via WhatsApp
              </a>
            </div>

            {sentAlertText && (
              <div
                className="sm:col-span-2 rounded-2xl bg-[var(--sand)] border border-[var(--line)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                data-testid="enquiry-confirmed-banner"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 size={20} className="text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--navy)]">
                      Enquiry logged &amp; mentor alerted
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      Our mentors see this in their portal right away. You can also ping us on WhatsApp.
                    </p>
                  </div>
                </div>
                <a
                  href={waLink(sentAlertText, whatsappNumber)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#16a34a] text-white text-xs font-semibold px-4 py-2.5 hover:bg-[#15803d] transition-colors whitespace-nowrap shrink-0"
                >
                  <MessageCircle size={15} />
                  Alert on WhatsApp
                </a>
              </div>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
