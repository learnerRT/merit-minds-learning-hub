import React, { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Archive,
  Award,
  Bell,
  CheckCheck,
  CheckCircle2,
  Copy,
  Globe,
  ImagePlus,
  Loader2,
  LogOut,
  MapPin,
  MessageCircle,
  Plus,
  Quote,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  apiRequest,
  getAuthToken,
  setAuthToken,
  waLink,
} from '../lib/api';
import { useBranding } from '../context/BrandContext';
import type { ResultHighlight, TestimonialItem } from '../data/content';
import { useToast } from '../components/ui/Toast';
import { Logo } from '../components/site/Nav';

interface AuthStatus {
  envConfigured: boolean;
  needsSetup: boolean;
}

interface BookingItem {
  id: string;
  name: string;
  phone: string;
  date: string;
  slot: string;
  note: string;
  diagnostic?: boolean;
  created_at: string;
}

interface EnquiryItem {
  id: string;
  parent_name: string;
  phone: string;
  board: string;
  grade: string;
  subjects: string;
  message: string;
  diagnostic?: boolean;
  created_at: string;
}

interface AlertItem {
  id: string;
  type: 'booking' | 'enquiry';
  refId: string;
  title: string;
  summary: string;
  phone: string;
  whatsappText: string;
  read: boolean;
  created_at: string;
}

interface BrandingResponse {
  logoDataUrl: string | null;
  updatedAt: string | null;
  whatsappNumber: string;
  serviceAreas: string;
}

function fmt(iso: string): string {
  if (!iso) return '';
  return new Date(iso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function Login({
  needsSetup,
  onDone,
  onNavigate,
}: {
  needsSetup: boolean;
  onDone: (user: { email: string }) => void;
  onNavigate: (path: string) => void;
}) {
  const [email, setEmail] = useState(needsSetup ? 'mentor@meritandminds.in' : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr('');

    if (needsSetup && password !== confirmPassword) {
      setErr('Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      const endpoint = needsSetup ? '/auth/setup' : '/auth/login';
      const data = await apiRequest<{ email: string; token: string }>(endpoint, {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setAuthToken(data.token);
      onDone({ email: data.email });
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : 'Unable to sign in.');
    }
    setBusy(false);
  };

  return (
    <div className="min-h-screen grid place-items-center bg-[var(--navy-deep)] px-5 py-10">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-[var(--cream)] rounded-[28px] p-8 border border-[var(--line)]"
        data-testid="admin-login-form"
      >
        <Logo />

        <h1 className="font-display text-3xl text-[var(--navy)] mt-8">
          {needsSetup ? 'Set mentor password' : 'Mentor login'}
        </h1>
        {needsSetup && (
          <p className="text-xs text-[var(--muted)] mt-2 leading-relaxed">
            First-time setup: claim your mentor portal password to receive live enquiry alerts and manage the academy logo.
          </p>
        )}

        <input
          className="field mt-6"
          type="email"
          required
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          data-testid="admin-email-input"
        />
        <input
          className="field mt-3"
          type="password"
          required
          minLength={needsSetup ? 8 : 1}
          placeholder={needsSetup ? 'Create password (min 8 chars)' : 'Password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          data-testid="admin-password-input"
        />

        {needsSetup && (
          <input
            className="field mt-3"
            type="password"
            required
            minLength={8}
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            data-testid="admin-confirm-password-input"
          />
        )}

        {err && (
          <p className="text-sm text-red-700 mt-3" data-testid="admin-login-error">
            {err}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full mt-6 rounded-full bg-[var(--navy)] text-[var(--cream)] font-semibold py-3.5 flex justify-center items-center gap-2 hover:bg-[var(--navy-deep)] transition-colors cursor-pointer disabled:opacity-60"
          data-testid="admin-login-submit-btn"
        >
          {busy ? <Loader2 className="animate-spin" size={18} /> : needsSetup ? 'Save & sign in' : 'Sign in'}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="block w-full text-center text-sm text-[var(--muted)] mt-5 underline cursor-pointer"
          data-testid="admin-back-home-link"
        >
          Back to website
        </button>
      </form>
    </div>
  );
}

function Row({
  title,
  sub,
  lines,
  phone,
  whatsappGreeting,
  onArchive,
  testid,
}: {
  title: string;
  sub: string;
  lines: (string | undefined)[];
  phone: string;
  whatsappGreeting: string;
  onArchive: () => void;
  testid: string;
}) {
  return (
    <div
      className="bg-white rounded-2xl border border-[var(--line)] p-5 flex flex-col sm:flex-row gap-4 justify-between"
      data-testid={testid}
    >
      <div className="min-w-0">
        <p className="font-display text-xl text-[var(--navy)]">{title}</p>
        <p className="text-sm text-[#a97c1e] font-medium mt-0.5">{sub}</p>
        {lines.filter(Boolean).map((l, i) => (
          <p key={i} className="text-sm text-[var(--ink)] mt-1 break-words">
            {l}
          </p>
        ))}
      </div>

      <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
        <a
          href={waLink(whatsappGreeting, phone)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] text-white text-xs font-semibold px-3.5 py-2 hover:bg-[#15803d] transition-colors whitespace-nowrap"
        >
          <MessageCircle size={14} /> WhatsApp
        </a>
        <button
          type="button"
          onClick={onArchive}
          title="Archive"
          className="h-10 w-10 grid place-items-center rounded-full border border-[var(--line)] hover:bg-[var(--sand)] cursor-pointer"
          data-testid={`${testid}-archive-btn`}
        >
          <Archive size={16} />
        </button>
      </div>
    </div>
  );
}

function Dashboard({
  user,
  envConfigured,
  onLogout,
  onNavigate,
}: {
  user: { email: string };
  envConfigured: boolean;
  onLogout: () => void;
  onNavigate: (path: string) => void;
}) {
  const toast = useToast();
  const {
    logoDataUrl,
    whatsappNumber,
    serviceAreas,
    results,
    testimonials,
    setResults,
    setTestimonials,
    applyBranding,
  } = useBranding();

  const [tab, setTab] = useState<'alerts' | 'bookings' | 'enquiries' | 'content' | 'branding'>(
    'alerts',
  );
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [waNumberInput, setWaNumberInput] = useState(whatsappNumber);
  const [areasInput, setAreasInput] = useState(serviceAreas);
  const [savingBrand, setSavingBrand] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // New Result form
  const [resForm, setResForm] = useState({
    student: '',
    stream: '',
    before: '',
    after: '',
    delta: '',
    note: '',
  });
  const [savingResult, setSavingResult] = useState(false);

  // New Parent Story form
  const [storyForm, setStoryForm] = useState({
    name: '',
    detail: '',
    quote: '',
  });
  const [savingStory, setSavingStory] = useState(false);

  useEffect(() => {
    setWaNumberInput(whatsappNumber);
  }, [whatsappNumber]);

  useEffect(() => {
    setAreasInput(serviceAreas);
  }, [serviceAreas]);

  const load = useCallback(async () => {
    try {
      const [b, e, a] = await Promise.all([
        apiRequest<BookingItem[]>('/admin/bookings'),
        apiRequest<EnquiryItem[]>('/admin/enquiries'),
        apiRequest<{ alerts: AlertItem[]; unreadCount: number }>('/admin/alerts'),
      ]);
      setBookings(Array.isArray(b) ? b : []);
      setEnquiries(Array.isArray(e) ? e : []);
      setAlerts(Array.isArray(a.alerts) ? a.alerts : []);
      setUnreadCount(typeof a.unreadCount === 'number' ? a.unreadCount : 0);
    } catch (err) {
      const status = (err as { status?: number })?.status;
      if (status === 401) {
        onLogout();
      } else {
        toast.error(err instanceof Error ? err.message : 'Unable to load dashboard.');
      }
    }
  }, [onLogout, toast]);

  useEffect(() => {
    void load();
  }, [load]);

  // Live SSE listener so new enquiries & bookings notify mentor login immediately
  useEffect(() => {
    const token = getAuthToken();
    if (!token) return;
    const ctrl = new AbortController();

    const connect = async () => {
      try {
        const res = await fetch('/api/admin/alerts/stream', {
          headers: { Authorization: `Bearer ${token}` },
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) return;
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const frames = buffer.split('\n\n');
          buffer = frames.pop() || '';
          for (const frame of frames) {
            const dataLine = frame.split('\n').find((l) => l.startsWith('data: '));
            if (!dataLine) continue;
            try {
              const incoming = JSON.parse(dataLine.slice(6)) as AlertItem;
              toast.alert(`${incoming.title} — ${incoming.summary}`);
              void load();
            } catch {
              // ignore malformed keepalive
            }
          }
        }
      } catch {
        // stream closed on unmount
      }
    };

    void connect();
    return () => ctrl.abort();
  }, [load, toast]);

  const archive = async (kind: 'bookings' | 'enquiries', id: string) => {
    try {
      await apiRequest(`/admin/${kind}/${encodeURIComponent(id)}`, { method: 'DELETE' });
      toast.success('Archived');
      void load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to archive item.');
    }
  };

  const markAlertRead = async (id: string) => {
    try {
      await apiRequest(`/admin/alerts/${encodeURIComponent(id)}/read`, { method: 'PATCH' });
      void load();
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await apiRequest('/admin/alerts/read-all', { method: 'POST' });
      void load();
    } catch {
      // ignore
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_400_000) {
      toast.error('Please pick a logo image smaller than 1.4 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setSavingBrand(true);
      try {
        const updated = await apiRequest<BrandingResponse>('/admin/branding', {
          method: 'POST',
          body: JSON.stringify({ logoDataUrl }),
        });
        applyBranding(updated);
        toast.success('Academy logo updated in header, footer, and browser tab.');
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'Unable to upload logo.');
      }
      setSavingBrand(false);
    };
    reader.readAsDataURL(file);
  };

  const resetLogo = async () => {
    setSavingBrand(true);
    try {
      const updated = await apiRequest<BrandingResponse>('/admin/branding', {
        method: 'POST',
        body: JSON.stringify({ logoDataUrl: null }),
      });
      applyBranding(updated);
      toast.success('Reset to default Merit & Minds crest.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to reset logo.');
    }
    setSavingBrand(false);
  };

  const saveContactSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSavingBrand(true);
    try {
      const updated = await apiRequest<BrandingResponse>('/admin/branding', {
        method: 'POST',
        body: JSON.stringify({
          whatsappNumber: waNumberInput,
          serviceAreas: areasInput,
        }),
      });
      applyBranding(updated);
      toast.success('WhatsApp alert number & service areas saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save settings.');
    }
    setSavingBrand(false);
  };

  const addResult = async (e: FormEvent) => {
    e.preventDefault();
    setSavingResult(true);
    try {
      const data = await apiRequest<{ results: ResultHighlight[] }>('/admin/results', {
        method: 'POST',
        body: JSON.stringify(resForm),
      });
      setResults(data.results);
      setResForm({ student: '', stream: '', before: '', after: '', delta: '', note: '' });
      toast.success('Student result added to the Results Wall.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to add result.');
    }
    setSavingResult(false);
  };

  const deleteResult = async (id: string) => {
    try {
      const data = await apiRequest<{ results: ResultHighlight[] }>(
        `/admin/results/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      setResults(data.results);
      toast.success('Result removed from wall.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove result.');
    }
  };

  const addTestimonial = async (e: FormEvent) => {
    e.preventDefault();
    setSavingStory(true);
    try {
      const data = await apiRequest<{ testimonials: TestimonialItem[] }>('/admin/testimonials', {
        method: 'POST',
        body: JSON.stringify(storyForm),
      });
      setTestimonials(data.testimonials);
      setStoryForm({ name: '', detail: '', quote: '' });
      toast.success('Parent story published on website.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to add story.');
    }
    setSavingStory(false);
  };

  const deleteTestimonial = async (id: string) => {
    try {
      const data = await apiRequest<{ testimonials: TestimonialItem[] }>(
        `/admin/testimonials/${encodeURIComponent(id)}`,
        { method: 'DELETE' },
      );
      setTestimonials(data.testimonials);
      toast.success('Parent story removed.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove story.');
    }
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard.`);
    } catch {
      toast.error('Unable to copy automatically — please copy from the screen.');
    }
  };

  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const bioTemplate = `Merit & Minds Learning Academy — Personal 1-on-1 mentorship for SSC, CBSE (Grades 1–12) & NEET Biology.\n• Free 15-minute diagnostic included\n• ${serviceAreas}\nBook a call or check fees: ${siteOrigin}`;

  return (
    <div className="min-h-screen bg-[var(--sand)]">
      <header className="bg-[var(--cream)] border-b border-[var(--line)]">
        <div className="max-w-5xl mx-auto px-5 h-[72px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            data-testid="admin-home-link"
            className="text-left cursor-pointer"
          >
            <Logo />
          </button>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setTab('alerts')}
              className="relative inline-flex items-center gap-2 text-sm font-medium text-[var(--navy)] cursor-pointer"
            >
              <Bell size={16} />
              <span className="hidden sm:inline">Alerts</span>
              {unreadCount > 0 && (
                <span className="rounded-full bg-[var(--gold)] text-[var(--navy)] text-xs font-bold px-2 py-0.5 tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 text-sm font-medium text-[var(--ink)] hover:text-[var(--navy)] cursor-pointer"
              data-testid="admin-logout-btn"
            >
              <LogOut size={16} /> Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-5 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl text-[var(--navy)]">Welcome back</h1>
            <p className="text-[var(--muted)] mt-1">{user.email}</p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllRead}
              className="self-start inline-flex items-center gap-2 rounded-full bg-white border border-[var(--line)] px-4 py-2 text-xs font-semibold text-[var(--navy)] hover:bg-[var(--cream)] cursor-pointer"
            >
              <CheckCheck size={14} /> Mark all alerts read ({unreadCount})
            </button>
          )}
        </div>

        <div className="inline-flex flex-wrap rounded-2xl sm:rounded-full bg-white border border-[var(--line)] p-1.5 mt-8 gap-1">
          {(
            [
              ['alerts', `Live alerts (${unreadCount})`],
              ['bookings', `Call bookings (${bookings.length})`],
              ['enquiries', `Enquiries (${enquiries.length})`],
              ['content', 'Results & Stories'],
              ['branding', 'Logo & Settings'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              data-testid={`admin-tab-${k}`}
              className={`rounded-full px-4 sm:px-5 py-2 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                tab === k
                  ? 'bg-[var(--navy)] text-[var(--gold)]'
                  : 'text-[var(--muted)] hover:text-[var(--navy)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-3" data-testid="admin-list">
          {tab === 'alerts' && (
            <>
              {alerts.length === 0 && (
                <p className="text-[var(--muted)]" data-testid="admin-empty">
                  No parent alerts yet. As soon as a parent submits an enquiry or books a call, it appears here immediately.
                </p>
              )}
              {alerts.map((a) => (
                <div
                  key={a.id}
                  className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    a.read
                      ? 'bg-white border-[var(--line)]'
                      : 'bg-[var(--cream)] border-[var(--gold)] shadow-[0_12px_30px_-20px_rgba(14,30,69,0.45)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold">
                      <span className="uppercase tracking-wider text-[#a97c1e]">
                        {a.type === 'booking' ? 'Call Booking' : 'Parent Enquiry'}
                      </span>
                      {!a.read && (
                        <span className="rounded-full bg-[var(--navy)] text-[var(--gold)] px-2 py-0.5 text-[10px]">
                          NEW
                        </span>
                      )}
                      <span className="text-[var(--muted)] font-normal">
                        {fmt(a.created_at)}
                      </span>
                    </div>
                    <p className="font-display text-xl text-[var(--navy)] mt-1">{a.title}</p>
                    <p className="text-sm text-[var(--ink)] mt-0.5">{a.summary}</p>
                    <p className="text-xs text-[var(--muted)] mt-1">Phone: {a.phone}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                      href={waLink(a.whatsappText, whatsappNumber)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#16a34a] text-white text-xs font-semibold px-3.5 py-2 hover:bg-[#15803d]"
                    >
                      <MessageCircle size={14} /> Open in WhatsApp
                    </a>
                    {!a.read && (
                      <button
                        type="button"
                        onClick={() => markAlertRead(a.id)}
                        className="rounded-full border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--navy)] hover:bg-[var(--sand)] cursor-pointer"
                      >
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </>
          )}

          {tab === 'bookings' && (
            <>
              {bookings.length === 0 && (
                <p className="text-[var(--muted)]" data-testid="admin-empty">
                  Nothing here yet.
                </p>
              )}
              {bookings.map((b) => (
                <Row
                  key={b.id}
                  testid={`booking-row-${b.id}`}
                  title={b.name}
                  sub={`${b.date} · ${b.slot}${b.diagnostic ? ' · Includes free 15-min diagnostic' : ''}`}
                  phone={b.phone}
                  whatsappGreeting={`Hello ${b.name}, following up on your Merit & Minds call booked for ${b.date} (${b.slot}).`}
                  lines={[
                    `Phone: ${b.phone}`,
                    b.note ? `Note: ${b.note}` : undefined,
                    `Booked ${fmt(b.created_at)}`,
                  ]}
                  onArchive={() => archive('bookings', b.id)}
                />
              ))}
            </>
          )}

          {tab === 'enquiries' && (
            <>
              {enquiries.length === 0 && (
                <p className="text-[var(--muted)]" data-testid="admin-empty">
                  Nothing here yet.
                </p>
              )}
              {enquiries.map((e) => (
                <Row
                  key={e.id}
                  testid={`enquiry-row-${e.id}`}
                  title={e.parent_name}
                  sub={`${e.board} · ${e.grade}${e.subjects ? ` · ${e.subjects}` : ''}${e.diagnostic ? ' · Free 15-min diagnostic' : ''}`}
                  phone={e.phone}
                  whatsappGreeting={`Hello ${e.parent_name}, thank you for contacting Merit & Minds regarding ${e.board} ${e.grade}.`}
                  lines={[
                    `Phone: ${e.phone}`,
                    e.message || undefined,
                    `Received ${fmt(e.created_at)}`,
                  ]}
                  onArchive={() => archive('enquiries', e.id)}
                />
              ))}
            </>
          )}

          {tab === 'content' && (
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Results Wall Manager */}
              <div className="bg-white rounded-3xl border border-[var(--line)] p-6">
                <div className="flex items-center gap-2 text-[#a97c1e] text-xs font-semibold uppercase tracking-[0.14em]">
                  <Award size={15} /> Results Wall Manager
                </div>
                <h2 className="font-display text-2xl text-[var(--navy)] mt-2">
                  Add a Student Score Jump
                </h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Updates the live Results Wall on the homepage immediately.
                </p>

                <form onSubmit={addResult} className="mt-5 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      className="field"
                      placeholder="Student first name & std"
                      required
                      value={resForm.student}
                      onChange={(e) => setResForm({ ...resForm, student: e.target.value })}
                    />
                    <input
                      className="field"
                      placeholder="Subject / stream (e.g. NEET Bio)"
                      required
                      value={resForm.stream}
                      onChange={(e) => setResForm({ ...resForm, stream: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <input
                      className="field"
                      placeholder="Before (e.g. 58%)"
                      required
                      value={resForm.before}
                      onChange={(e) => setResForm({ ...resForm, before: e.target.value })}
                    />
                    <input
                      className="field"
                      placeholder="After (e.g. 92%)"
                      required
                      value={resForm.after}
                      onChange={(e) => setResForm({ ...resForm, after: e.target.value })}
                    />
                    <input
                      className="field"
                      placeholder="Delta (+34%)"
                      value={resForm.delta}
                      onChange={(e) => setResForm({ ...resForm, delta: e.target.value })}
                    />
                  </div>
                  <input
                    className="field"
                    placeholder="Short mentorship highlight note"
                    value={resForm.note}
                    onChange={(e) => setResForm({ ...resForm, note: e.target.value })}
                  />
                  <button
                    type="submit"
                    disabled={savingResult}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--navy)] text-[var(--cream)] text-sm font-semibold px-5 py-2.5 hover:bg-[var(--navy-deep)] cursor-pointer disabled:opacity-60"
                  >
                    <Plus size={15} /> {savingResult ? 'Adding…' : 'Add to Results Wall'}
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[var(--line)] space-y-2.5">
                  {results.map((r, idx) => (
                    <div
                      key={r.id ?? `${r.student}-${idx}`}
                      className="rounded-2xl bg-[var(--cream)] border border-[var(--line)] px-4 py-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--navy)]">
                          {r.student} · <span className="text-[#a97c1e]">{r.stream}</span>
                        </p>
                        <p className="text-xs text-[var(--ink)] mt-0.5 tabular-nums">
                          {r.before} → {r.after} ({r.delta})
                        </p>
                        <p className="text-xs text-[var(--muted)] mt-0.5 truncate">{r.note}</p>
                      </div>
                      {r.id && (
                        <button
                          type="button"
                          onClick={() => deleteResult(r.id as string)}
                          title="Delete result"
                          className="h-8 w-8 grid place-items-center rounded-full border border-[var(--line)] bg-white text-[var(--muted)] hover:text-red-700 hover:border-red-300 shrink-0 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Parent Stories Manager */}
              <div className="bg-white rounded-3xl border border-[var(--line)] p-6">
                <div className="flex items-center gap-2 text-[#a97c1e] text-xs font-semibold uppercase tracking-[0.14em]">
                  <Quote size={15} /> Parent Stories Manager
                </div>
                <h2 className="font-display text-2xl text-[var(--navy)] mt-2">
                  Add a Parent Quote
                </h2>
                <p className="text-sm text-[var(--muted)] mt-1">
                  Published straight to the Parent Stories section on the homepage.
                </p>

                <form onSubmit={addTestimonial} className="mt-5 space-y-3">
                  <div className="grid sm:grid-cols-2 gap-3">
                    <input
                      className="field"
                      placeholder="Parent or student name"
                      required
                      value={storyForm.name}
                      onChange={(e) => setStoryForm({ ...storyForm, name: e.target.value })}
                    />
                    <input
                      className="field"
                      placeholder="Grade / track (e.g. Std 10 · SSC)"
                      required
                      value={storyForm.detail}
                      onChange={(e) => setStoryForm({ ...storyForm, detail: e.target.value })}
                    />
                  </div>
                  <textarea
                    className="field min-h-[88px] resize-y"
                    placeholder="Parent feedback in their words…"
                    required
                    minLength={10}
                    value={storyForm.quote}
                    onChange={(e) => setStoryForm({ ...storyForm, quote: e.target.value })}
                  />
                  <button
                    type="submit"
                    disabled={savingStory}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--navy)] text-[var(--cream)] text-sm font-semibold px-5 py-2.5 hover:bg-[var(--navy-deep)] cursor-pointer disabled:opacity-60"
                  >
                    <Plus size={15} /> {savingStory ? 'Publishing…' : 'Publish Parent Story'}
                  </button>
                </form>

                <div className="mt-6 pt-5 border-t border-[var(--line)] space-y-2.5">
                  {testimonials.map((t, idx) => (
                    <div
                      key={t.id ?? `${t.name}-${idx}`}
                      className="rounded-2xl bg-[var(--cream)] border border-[var(--line)] px-4 py-3 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--navy)]">
                          {t.name} · <span className="text-[#a97c1e]">{t.detail}</span>
                        </p>
                        <p className="text-xs text-[var(--ink)] mt-1 line-clamp-2">“{t.quote}”</p>
                      </div>
                      {t.id && (
                        <button
                          type="button"
                          onClick={() => deleteTestimonial(t.id as string)}
                          title="Delete story"
                          className="h-8 w-8 grid place-items-center rounded-full border border-[var(--line)] bg-white text-[var(--muted)] hover:text-red-700 hover:border-red-300 shrink-0 cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'branding' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-[var(--line)] p-6">
                  <p className="eyebrow">Academy Logo</p>
                  <h2 className="font-display text-2xl text-[var(--navy)] mt-2">
                    Header, Footer &amp; Browser Tab
                  </h2>
                  <p className="text-sm text-[var(--muted)] mt-2">
                    Upload your academy logo (PNG, JPG, WebP, or SVG). Once uploaded, it appears immediately in the website header, footer, and browser tab icon.
                  </p>

                  <div className="mt-6 flex items-center gap-4 rounded-2xl bg-[var(--cream)] border border-[var(--line)] p-4">
                    <div className="h-16 w-16 rounded-xl bg-[var(--navy-deep)] grid place-items-center overflow-hidden shrink-0 border border-[var(--line)]">
                      {logoDataUrl ? (
                        <img
                          src={logoDataUrl}
                          alt="Uploaded academy logo preview"
                          className="h-full w-full object-contain p-1 bg-white"
                        />
                      ) : (
                        <span className="font-display font-bold text-[var(--gold)] text-lg">
                          M&amp;M
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--navy)]">
                        {logoDataUrl ? 'Custom logo active' : 'Default crest active'}
                      </p>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        Synced across Header, Footer &amp; Browser Tab
                      </p>
                    </div>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoUpload}
                    className="hidden"
                    data-testid="logo-upload-input"
                  />

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      type="button"
                      disabled={savingBrand}
                      onClick={() => fileInputRef.current?.click()}
                      data-testid="logo-upload-btn"
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--navy)] text-[var(--cream)] text-sm font-semibold px-5 py-2.5 hover:bg-[var(--navy-deep)] cursor-pointer disabled:opacity-60"
                    >
                      <ImagePlus size={16} /> Upload Logo
                    </button>
                    {logoDataUrl && (
                      <button
                        type="button"
                        disabled={savingBrand}
                        onClick={resetLogo}
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white text-sm font-semibold text-[var(--ink)] px-4 py-2.5 hover:bg-[var(--sand)] cursor-pointer"
                      >
                        <RotateCcw size={15} /> Reset default
                      </button>
                    )}
                  </div>
                </div>

                <form
                  onSubmit={saveContactSettings}
                  className="bg-white rounded-3xl border border-[var(--line)] p-6 flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div>
                      <p className="eyebrow">WhatsApp &amp; Neighbourhoods</p>
                      <h2 className="font-display text-2xl text-[var(--navy)] mt-2">
                        Alerts &amp; Home Visit Areas
                      </h2>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[var(--navy)] block mb-1.5">
                        Mentor WhatsApp Number (with country code)
                      </label>
                      <input
                        className="field tabular-nums"
                        value={waNumberInput}
                        onChange={(e) => setWaNumberInput(e.target.value)}
                        placeholder="918433585827"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-[var(--navy)] flex items-center gap-1.5 mb-1.5">
                        <MapPin size={13} className="text-[#a97c1e]" />
                        Home Visit Service Areas (shown in Services &amp; Footer)
                      </label>
                      <input
                        className="field"
                        value={areasInput}
                        onChange={(e) => setAreasInput(e.target.value)}
                        placeholder="Home visits across Bandra, Khar & Dadar · Live online across India"
                        maxLength={180}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={savingBrand}
                    className="mt-6 self-start rounded-full bg-[var(--navy)] text-[var(--cream)] text-sm font-semibold px-6 py-2.5 hover:bg-[var(--navy-deep)] cursor-pointer disabled:opacity-60"
                  >
                    Save WhatsApp &amp; areas
                  </button>
                </form>
              </div>

              {/* Setup Checklist & Launch / Share Tools */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl border border-[var(--line)] p-6">
                  <div className="flex items-center gap-2 text-[#a97c1e] text-xs font-semibold uppercase tracking-[0.14em]">
                    <ShieldCheck size={15} /> Readiness Checklist
                  </div>
                  <h2 className="font-display text-2xl text-[var(--navy)] mt-2">
                    Academy Website Status
                  </h2>

                  <ul className="mt-5 space-y-3 text-sm">
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={17}
                        className={logoDataUrl ? 'text-[#16a34a] shrink-0 mt-0.5' : 'text-[#a97c1e] shrink-0 mt-0.5'}
                      />
                      <div>
                        <p className="font-semibold text-[var(--navy)]">
                          Academy Logo: {logoDataUrl ? 'Custom logo uploaded' : 'Using default crest'}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          Upload above anytime to update header, footer, and tab icon together.
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 size={17} className="text-[#16a34a] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-[var(--navy)]">
                          WhatsApp Alerts: +{whatsappNumber}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          Every enquiry and booking link opens pre-filled to this number.
                        </p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2 size={17} className="text-[#16a34a] shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-[var(--navy)]">
                          Service Areas: Active
                        </p>
                        <p className="text-xs text-[var(--muted)]">{serviceAreas}</p>
                      </div>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <CheckCircle2
                        size={17}
                        className={envConfigured ? 'text-[#16a34a] shrink-0 mt-0.5' : 'text-[#a97c1e] shrink-0 mt-0.5'}
                      />
                      <div>
                        <p className="font-semibold text-[var(--navy)]">
                          Mentor Credentials:{' '}
                          {envConfigured ? 'Locked via Secrets' : 'Portal password active'}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          {envConfigured
                            ? 'ADMIN_EMAIL and ADMIN_PASSWORD are set in Secrets.'
                            : 'Optional: add ADMIN_EMAIL and ADMIN_PASSWORD in AI Studio Settings → Secrets for permanent lock across resets.'}
                        </p>
                      </div>
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-3xl border border-[var(--line)] p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-[#a97c1e] text-xs font-semibold uppercase tracking-[0.14em]">
                      <Globe size={15} /> Launch &amp; Share
                    </div>
                    <h2 className="font-display text-2xl text-[var(--navy)] mt-2">
                      Share With Parents
                    </h2>
                    <p className="text-sm text-[var(--muted)] mt-1">
                      Copy your website links or paste the ready-made bio straight into WhatsApp Business or Google Business Profile.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => copyText(siteOrigin, 'Website URL')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--cream)] px-4 py-2 text-xs font-semibold text-[var(--navy)] hover:bg-[var(--sand)] cursor-pointer"
                      >
                        <Copy size={13} /> Copy Website URL
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText(`${siteOrigin}/admin`, 'Mentor Portal URL')}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--cream)] px-4 py-2 text-xs font-semibold text-[var(--navy)] hover:bg-[var(--sand)] cursor-pointer"
                      >
                        <Copy size={13} /> Copy Mentor Login URL
                      </button>
                    </div>

                    <div className="mt-4 rounded-2xl bg-[var(--cream)] border border-[var(--line)] p-3.5 text-xs text-[var(--ink)] whitespace-pre-line">
                      {bioTemplate}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => copyText(bioTemplate, 'WhatsApp / Google bio')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[var(--navy)] text-[var(--cream)] text-xs font-semibold px-4 py-2 hover:bg-[var(--navy-deep)] cursor-pointer"
                    >
                      <Copy size={13} /> Copy WhatsApp &amp; Google Bio
                    </button>
                    <span className="text-[11px] text-[var(--muted)]">
                      Tip: Custom domain can be mapped from AI Studio Publish.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export function Admin({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [user, setUser] = useState<{ email: string } | null>(null);
  const [checked, setChecked] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<AuthStatus>('/auth/status').catch(() => ({
        envConfigured: false,
        needsSetup: false,
      })),
      getAuthToken()
        ? apiRequest<{ email: string }>('/auth/me').catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([status, me]) => {
        if (!active) return;
        setNeedsSetup(status.needsSetup);
        setEnvConfigured(status.envConfigured);
        setUser(me);
        setChecked(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(() => {
    void apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setUser(null);
  }, []);

  if (!checked) {
    return (
      <div className="min-h-screen grid place-items-center bg-[var(--cream)]">
        <Loader2 className="animate-spin text-[var(--navy)]" />
      </div>
    );
  }

  return user ? (
    <Dashboard
      user={user}
      envConfigured={envConfigured}
      onLogout={logout}
      onNavigate={onNavigate}
    />
  ) : (
    <Login
      needsSetup={needsSetup}
      onDone={(u) => {
        setNeedsSetup(false);
        setUser(u);
      }}
      onNavigate={onNavigate}
    />
  );
}
