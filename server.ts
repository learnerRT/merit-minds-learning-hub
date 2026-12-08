import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

const DEFAULT_SLOTS = [
  '8am – 9am',
  '9am – 10am',
  '10am – 11am',
  '11am – 12pm',
  '2pm – 3pm',
  '3pm – 4pm',
  '4pm – 5pm',
  '5pm – 6pm',
  '6pm – 7pm',
] as const;

interface AdminRecord {
  email: string;
  passwordHash: string;
  salt: string;
}

interface BookingRecord {
  id: string;
  name: string;
  phone: string;
  date: string;
  slot: string;
  note: string;
  diagnostic?: boolean;
  created_at: string;
  archived?: boolean;
}

interface EnquiryRecord {
  id: string;
  parent_name: string;
  phone: string;
  board: 'CBSE' | 'SSC';
  grade: string;
  subjects: string;
  message: string;
  diagnostic?: boolean;
  created_at: string;
  archived?: boolean;
}

interface AlertRecord {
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

interface BrandingRecord {
  logoDataUrl: string | null;
  updatedAt: string | null;
  whatsappNumber: string;
  serviceAreas: string;
}

interface ResultRecord {
  id: string;
  student: string;
  stream: string;
  before: string;
  after: string;
  delta: string;
  note: string;
}

interface TestimonialRecord {
  id: string;
  quote: string;
  name: string;
  detail: string;
}

interface StoreData {
  admin: AdminRecord | null;
  branding: BrandingRecord;
  bookings: BookingRecord[];
  enquiries: EnquiryRecord[];
  alerts: AlertRecord[];
  results: ResultRecord[];
  testimonials: TestimonialRecord[];
}

const DEFAULT_SERVICE_AREAS =
  'Home visits across Mumbai & Thane · Live online classes across India';

const DEFAULT_RESULTS: ResultRecord[] = [
  {
    id: 'res-1',
    student: 'Std 10 · SSC',
    stream: 'Science',
    before: '66%',
    after: '94%',
    delta: '+28% jump',
    note: '4 months of structured weekly testing & diagram mastery',
  },
  {
    id: 'res-2',
    student: 'Std 10 · CBSE',
    stream: 'Science',
    before: '71%',
    after: '96%',
    delta: '+25% gain',
    note: 'Full NCERT support & board paper writing drills',
  },
  {
    id: 'res-3',
    student: 'Std 12 · HSC/CBSE',
    stream: 'Biology',
    before: '64%',
    after: '93%',
    delta: '+29% jump',
    note: 'Line-by-line revision & high-yield flowcharts',
  },
  {
    id: 'res-4',
    student: 'NEET Aspirant',
    stream: 'Biology Score',
    before: '235',
    after: '340 / 360',
    delta: '+105 marks',
    note: 'Flashcards, timed quizzes & PYQ error tracking',
  },
  {
    id: 'res-5',
    student: 'Grades 5–8',
    stream: 'Mathematics',
    before: '62%',
    after: '95%',
    delta: '+33% leap',
    note: 'Patient 1-on-1 home visits & daily practice loops',
  },
];

const DEFAULT_TESTIMONIALS: TestimonialRecord[] = [
  {
    id: 'test-1',
    quote:
      'The teaching was truly great. Complex NEET concepts and NCERT nuances were explained with such clarity that my confidence and accuracy in mock tests grew every single week.',
    name: 'Divya',
    detail: 'NEET · Biology Mentorship',
  },
  {
    id: 'test-2',
    quote:
      'Exceptional teaching from day one. Having structured quizzes, flashcards, and clear explanations kept my NEET preparation steady, focused, and completely stress-free.',
    name: 'Dhruvin Singhania',
    detail: 'NEET · Mentorship & Practice',
  },
  {
    id: 'test-3',
    quote:
      'The teaching for Standard 12th was wonderful. Every Biology chapter was broken down patiently step by step, making even tough diagrams and processes easy to remember.',
    name: 'Raj Kanak Mishra',
    detail: 'Standard 12 · Biology',
  },
  {
    id: 'test-4',
    quote:
      'Outstanding teaching for Standard 10th. Concepts were taught so thoughtfully from the basics that Science stopped feeling overwhelming and became a strength before boards.',
    name: 'Sneha Kakkar',
    detail: 'Standard 10 · Science',
  },
];

function emptyStore(): StoreData {
  return {
    admin: null,
    branding: {
      logoDataUrl: null,
      updatedAt: null,
      whatsappNumber: '918433585827',
      serviceAreas: DEFAULT_SERVICE_AREAS,
    },
    bookings: [],
    enquiries: [],
    alerts: [],
    results: [...DEFAULT_RESULTS],
    testimonials: [...DEFAULT_TESTIMONIALS],
  };
}

function readStore(): StoreData {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return emptyStore();
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const base = emptyStore();
    return {
      admin: parsed.admin ?? null,
      branding: {
        logoDataUrl: parsed.branding?.logoDataUrl ?? null,
        updatedAt: parsed.branding?.updatedAt ?? null,
        whatsappNumber: parsed.branding?.whatsappNumber || '918433585827',
        serviceAreas: parsed.branding?.serviceAreas || DEFAULT_SERVICE_AREAS,
      },
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : base.bookings,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : base.enquiries,
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : base.alerts,
      results: Array.isArray(parsed.results) ? parsed.results : base.results,
      testimonials: Array.isArray(parsed.testimonials)
        ? parsed.testimonials
        : base.testimonials,
    };
  } catch {
    return emptyStore();
  }
}

function writeStore(data: StoreData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + SESSION_TTL_MS }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token: string): { email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!safeEqualHex(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

interface AuthedRequest extends Request {
  mentorEmail?: string;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ detail: 'Mentor sign-in required.' });
    return;
  }
  const verified = verifyToken(token);
  if (!verified) {
    res.status(401).json({ detail: 'Session expired. Please sign in again.' });
    return;
  }
  req.mentorEmail = verified.email;
  next();
}

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidLogoDataUrl(url: string): boolean {
  if (url.length > 2_000_000) return false;
  const rasterMatch = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/.test(url);
  if (rasterMatch) return true;
  if (url.startsWith('data:image/svg+xml;base64,')) {
    try {
      const b64 = url.slice('data:image/svg+xml;base64,'.length);
      const svg = Buffer.from(b64, 'base64').toString('utf8');
      const lower = svg.toLowerCase();
      if (
        lower.includes('<script') ||
        lower.includes('javascript:') ||
        lower.includes('<foreignobject') ||
        /\bon[a-z]+\s*=/.test(lower)
      ) {
        return false;
      }
      return lower.includes('<svg');
    } catch {
      return false;
    }
  }
  return false;
}

const sseClients = new Set<Response>();

function broadcastAlert(alert: AlertRecord): void {
  const payload = `event: alert\ndata: ${JSON.stringify(alert)}\n\n`;
  for (const client of sseClients) {
    try {
      client.write(payload);
    } catch {
      sseClients.delete(client);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2.5mb' }));

  // Public branding endpoint (Header, Footer, Browser Tab Favicon, Service Areas)
  app.get('/api/branding', (_req, res) => {
    const store = readStore();
    res.json({
      logoDataUrl: store.branding.logoDataUrl,
      updatedAt: store.branding.updatedAt,
      whatsappNumber: store.branding.whatsappNumber,
      serviceAreas: store.branding.serviceAreas,
    });
  });

  // Public results & testimonials endpoint
  app.get('/api/content', (_req, res) => {
    const store = readStore();
    res.json({
      results: store.results,
      testimonials: store.testimonials,
    });
  });

  // Public slots endpoint (up to 5 bookings per slot)
  const MAX_BOOKINGS_PER_SLOT = 5;

  app.get('/api/slots', (req, res) => {
    const date = cleanText(req.query.date, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ detail: 'Valid YYYY-MM-DD date is required.' });
      return;
    }
    const store = readStore();
    const counts = new Map<string, number>();
    for (const b of store.bookings) {
      if (!b.archived && b.date === date) {
        counts.set(b.slot, (counts.get(b.slot) ?? 0) + 1);
      }
    }
    res.json({
      date,
      capacity: MAX_BOOKINGS_PER_SLOT,
      slots: DEFAULT_SLOTS.map((slot) => {
        const bookedCount = counts.get(slot) ?? 0;
        const remaining = Math.max(0, MAX_BOOKINGS_PER_SLOT - bookedCount);
        return {
          slot,
          bookedCount,
          remaining,
          capacity: MAX_BOOKINGS_PER_SLOT,
          available: remaining > 0,
        };
      }),
    });
  });

  // Public booking creation + instant mentor alert
  app.post('/api/bookings', (req, res) => {
    const name = cleanText(req.body?.name, 100);
    const phone = cleanText(req.body?.phone, 24);
    const date = cleanText(req.body?.date, 10);
    const slot = cleanText(req.body?.slot, 40);
    const note = cleanText(req.body?.note, 400);

    if (name.length < 2) {
      res.status(400).json({ detail: 'Please enter your name (at least 2 characters).' });
      return;
    }
    if (phone.length < 8) {
      res.status(400).json({ detail: 'Please enter a valid phone number.' });
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      res.status(400).json({ detail: 'Please choose a valid date.' });
      return;
    }
    if (!DEFAULT_SLOTS.includes(slot as (typeof DEFAULT_SLOTS)[number])) {
      res.status(400).json({ detail: 'Please select a valid time slot.' });
      return;
    }

    const store = readStore();
    const currentCount = store.bookings.filter(
      (b) => !b.archived && b.date === date && b.slot === slot,
    ).length;
    if (currentCount >= MAX_BOOKINGS_PER_SLOT) {
      res.status(409).json({ detail: 'This time slot is completely booked. Please choose another hour.' });
      return;
    }

    const diagnostic = Boolean(req.body?.diagnostic);
    const now = new Date().toISOString();
    const booking: BookingRecord = {
      id: crypto.randomUUID(),
      name,
      phone,
      date,
      slot,
      note,
      diagnostic,
      created_at: now,
    };

    const diagLabel = diagnostic ? ' + 15-min Diagnostic Trial' : '';
    const whatsappText = `New Call Booking${diagLabel} — Merit & Minds\nParent: ${name}\nPhone: ${phone}\nDate: ${date}\nSlot: ${slot}${note ? `\nNote: ${note}` : ''}`;
    const alert: AlertRecord = {
      id: crypto.randomUUID(),
      type: 'booking',
      refId: booking.id,
      title: `New call booked by ${name}`,
      summary: `${date} · ${slot}${diagnostic ? ' · Requested 15-min Diagnostic' : ''}${note ? ` · ${note}` : ''}`,
      phone,
      whatsappText,
      read: false,
      created_at: now,
    };

    store.bookings.unshift(booking);
    store.alerts.unshift(alert);
    store.alerts = store.alerts.slice(0, 100);
    writeStore(store);
    broadcastAlert(alert);

    res.status(201).json({
      booking,
      whatsappText,
      whatsappNumber: store.branding.whatsappNumber,
    });
  });

  // Public enquiry creation + instant mentor alert
  app.post('/api/enquiries', (req, res) => {
    const parent_name = cleanText(req.body?.parent_name, 100);
    const phone = cleanText(req.body?.phone, 24);
    const rawBoard = cleanText(req.body?.board, 10);
    const board: 'CBSE' | 'SSC' = rawBoard === 'SSC' ? 'SSC' : 'CBSE';
    const grade = cleanText(req.body?.grade, 60);
    const subjects = cleanText(req.body?.subjects, 140);
    const message = cleanText(req.body?.message, 600);

    if (parent_name.length < 2) {
      res.status(400).json({ detail: "Please enter the parent's name." });
      return;
    }
    if (phone.length < 8) {
      res.status(400).json({ detail: 'Please enter a valid phone number.' });
      return;
    }
    if (!grade) {
      res.status(400).json({ detail: "Please enter the child's grade or stream." });
      return;
    }

    const diagnostic = Boolean(req.body?.diagnostic);
    const now = new Date().toISOString();
    const enquiry: EnquiryRecord = {
      id: crypto.randomUUID(),
      parent_name,
      phone,
      board,
      grade,
      subjects,
      message,
      diagnostic,
      created_at: now,
    };

    const diagLabel = diagnostic ? ' (Requested 15-min Diagnostic)' : '';
    const whatsappText = `New Parent Enquiry${diagLabel} — Merit & Minds\nParent: ${parent_name}\nPhone: ${phone}\nBoard: ${board}\nGrade: ${grade}${subjects ? `\nSubjects: ${subjects}` : ''}${message ? `\nMessage: ${message}` : ''}`;
    const alert: AlertRecord = {
      id: crypto.randomUUID(),
      type: 'enquiry',
      refId: enquiry.id,
      title: `New enquiry from ${parent_name}`,
      summary: `${board} · ${grade}${subjects ? ` · ${subjects}` : ''}${diagnostic ? ' · 15-min Diagnostic' : ''}`,
      phone,
      whatsappText,
      read: false,
      created_at: now,
    };

    const store = readStore();
    store.enquiries.unshift(enquiry);
    store.alerts.unshift(alert);
    store.alerts = store.alerts.slice(0, 100);
    writeStore(store);
    broadcastAlert(alert);

    res.status(201).json({
      enquiry,
      whatsappText,
      whatsappNumber: store.branding.whatsappNumber,
    });
  });

  // Auth status (never exposes secrets)
  app.get('/api/auth/status', (_req, res) => {
    const store = readStore();
    const envConfigured = Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim());
    const needsSetup = !envConfigured && !store.admin;
    res.json({ envConfigured, needsSetup });
  });

  // One-time mentor account claim when ADMIN_PASSWORD env is unset
  app.post('/api/auth/setup', (req, res) => {
    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    if (envPassword) {
      res.status(403).json({ detail: 'Mentor credentials are managed via environment secrets.' });
      return;
    }

    const store = readStore();
    if (store.admin) {
      res.status(403).json({ detail: 'Mentor account is already configured. Please sign in.' });
      return;
    }

    const email = cleanText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !email.includes('@')) {
      res.status(400).json({ detail: 'Please enter a valid mentor email.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ detail: 'Password must be at least 8 characters.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    store.admin = { email, passwordHash, salt };
    writeStore(store);

    const token = signToken(email);
    res.status(201).json({ email, token });
  });

  // Mentor login
  app.post('/api/auth/login', (req, res) => {
    const email = cleanText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      res.status(400).json({ detail: 'Email and password are required.' });
      return;
    }

    const envPassword = process.env.ADMIN_PASSWORD?.trim();
    const envEmail = (process.env.ADMIN_EMAIL?.trim() || 'mentor@meritandminds.in').toLowerCase();

    if (envPassword) {
      const emailOk = safeEqualHex(email, envEmail);
      const passHashA = crypto.createHash('sha256').update(password).digest('hex');
      const passHashB = crypto.createHash('sha256').update(envPassword).digest('hex');
      const passOk = safeEqualHex(passHashA, passHashB);
      if (!emailOk || !passOk) {
        res.status(401).json({ detail: 'Invalid email or password.' });
        return;
      }
      const token = signToken(envEmail);
      res.json({ email: envEmail, token });
      return;
    }

    const store = readStore();
    if (!store.admin) {
      res.status(409).json({ detail: 'Mentor account not claimed yet. Please complete setup first.' });
      return;
    }

    const emailOk = safeEqualHex(email, store.admin.email.toLowerCase());
    const attemptedHash = hashPassword(password, store.admin.salt);
    const passOk = safeEqualHex(attemptedHash, store.admin.passwordHash);
    if (!emailOk || !passOk) {
      res.status(401).json({ detail: 'Invalid email or password.' });
      return;
    }

    const token = signToken(store.admin.email);
    res.json({ email: store.admin.email, token });
  });

  app.get('/api/auth/me', requireAdmin, (req: AuthedRequest, res) => {
    res.json({ email: req.mentorEmail });
  });

  app.post('/api/auth/logout', (_req, res) => {
    res.json({ ok: true });
  });

  // Protected mentor dashboard routes
  app.get('/api/admin/bookings', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json(store.bookings.filter((b) => !b.archived));
  });

  app.get('/api/admin/enquiries', requireAdmin, (_req, res) => {
    const store = readStore();
    res.json(store.enquiries.filter((e) => !e.archived));
  });

  app.get('/api/admin/alerts', requireAdmin, (_req, res) => {
    const store = readStore();
    const unreadCount = store.alerts.filter((a) => !a.read).length;
    res.json({ alerts: store.alerts, unreadCount });
  });

  app.patch('/api/admin/alerts/:id/read', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 80);
    const store = readStore();
    const target = store.alerts.find((a) => a.id === id);
    if (target) {
      target.read = true;
      writeStore(store);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/alerts/read-all', requireAdmin, (_req, res) => {
    const store = readStore();
    for (const alert of store.alerts) {
      alert.read = true;
    }
    writeStore(store);
    res.json({ ok: true });
  });

  app.get('/api/admin/alerts/stream', requireAdmin, (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(': connected\n\n');

    sseClients.add(res);
    const heartbeat = setInterval(() => {
      try {
        res.write(': ping\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 25_000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 80);
    const store = readStore();
    const item = store.bookings.find((b) => b.id === id);
    if (item) {
      item.archived = true;
      writeStore(store);
    }
    res.json({ ok: true });
  });

  app.delete('/api/admin/enquiries/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 80);
    const store = readStore();
    const item = store.enquiries.find((e) => e.id === id);
    if (item) {
      item.archived = true;
      writeStore(store);
    }
    res.json({ ok: true });
  });

  app.post('/api/admin/branding', requireAdmin, (req, res) => {
    const store = readStore();
    const logoDataUrl = req.body?.logoDataUrl;
    const whatsappRaw = req.body?.whatsappNumber;
    const areasRaw = req.body?.serviceAreas;

    if (logoDataUrl === null) {
      store.branding.logoDataUrl = null;
      store.branding.updatedAt = new Date().toISOString();
    } else if (typeof logoDataUrl === 'string') {
      if (!isValidLogoDataUrl(logoDataUrl)) {
        res.status(400).json({
          detail: 'Please upload a valid PNG, JPG, WebP, or safe SVG image under 1.5 MB.',
        });
        return;
      }
      store.branding.logoDataUrl = logoDataUrl;
      store.branding.updatedAt = new Date().toISOString();
    }

    if (typeof whatsappRaw === 'string') {
      const digits = whatsappRaw.replace(/\D/g, '').slice(0, 15);
      if (digits.length >= 10) {
        store.branding.whatsappNumber = digits;
      }
    }

    if (typeof areasRaw === 'string') {
      const cleanedAreas = cleanText(areasRaw, 180);
      if (cleanedAreas.length >= 3) {
        store.branding.serviceAreas = cleanedAreas;
      }
    }

    writeStore(store);
    res.json(store.branding);
  });

  app.post('/api/admin/results', requireAdmin, (req, res) => {
    const student = cleanText(req.body?.student, 60);
    const stream = cleanText(req.body?.stream, 60);
    const before = cleanText(req.body?.before, 30);
    const after = cleanText(req.body?.after, 30);
    const delta = cleanText(req.body?.delta, 40);
    const note = cleanText(req.body?.note, 140);

    if (!student || !stream || !before || !after) {
      res.status(400).json({ detail: 'Student, subject, before score, and after score are required.' });
      return;
    }

    const store = readStore();
    const record: ResultRecord = {
      id: crypto.randomUUID(),
      student,
      stream,
      before,
      after,
      delta: delta || 'Improved',
      note: note || 'Consistent 1-on-1 mentoring & practice',
    };
    store.results.unshift(record);
    writeStore(store);
    res.status(201).json({ results: store.results });
  });

  app.delete('/api/admin/results/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 80);
    const store = readStore();
    store.results = store.results.filter((r) => r.id !== id);
    writeStore(store);
    res.json({ results: store.results });
  });

  app.post('/api/admin/testimonials', requireAdmin, (req, res) => {
    const name = cleanText(req.body?.name, 80);
    const detail = cleanText(req.body?.detail, 80);
    const quote = cleanText(req.body?.quote, 500);

    if (!name || !detail || quote.length < 10) {
      res.status(400).json({ detail: 'Name, grade/stream detail, and quote are required.' });
      return;
    }

    const store = readStore();
    const record: TestimonialRecord = {
      id: crypto.randomUUID(),
      name,
      detail,
      quote,
    };
    store.testimonials.unshift(record);
    writeStore(store);
    res.status(201).json({ testimonials: store.testimonials });
  });

  app.delete('/api/admin/testimonials/:id', requireAdmin, (req, res) => {
    const id = cleanText(req.params.id, 80);
    const store = readStore();
    store.testimonials = store.testimonials.filter((t) => t.id !== id);
    writeStore(store);
    res.json({ testimonials: store.testimonials });
  });

  if (!IS_PROD) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Merit & Minds Learning Academy server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
