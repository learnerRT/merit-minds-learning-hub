import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { scrollToId, waLink } from '../../lib/api';
import { useBranding } from '../../context/BrandContext';

const LINKS: [string, string][] = [
  ['mentors', 'Mentors'],
  ['results', 'Results'],
  ['services', 'Services & Fees'],
  ['testimonials', 'Stories'],
  ['book', 'Book a Call'],
  ['contact', 'Contact'],
];

export function Logo({ light = false }: { light?: boolean }) {
  const { logoDataUrl } = useBranding();

  return (
    <div className="flex items-center gap-3 shrink-0">
      {logoDataUrl && (
        <img
          src={logoDataUrl}
          alt="Merit & Minds Learning Academy logo"
          referrerPolicy="no-referrer"
          className="h-9 w-9 rounded-lg object-contain shrink-0 bg-white/90 p-0.5 border border-[var(--line)]"
        />
      )}
      <div className="leading-none whitespace-nowrap">
        <div className="font-display font-bold text-2xl text-[var(--gold)]">
          Merit <span className="italic font-semibold">&amp;</span> Minds
        </div>
        <div
          className={`text-[10px] tracking-[0.38em] mt-1 font-semibold ${
            light ? 'text-slate-200' : 'text-[var(--navy)]'
          }`}
        >
          LEARNING ACADEMY
        </div>
      </div>
    </div>
  );
}

export function Nav({
  onNavigate,
  isSubpage = false,
}: {
  onNavigate: (path: string) => void;
  isSubpage?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { whatsappNumber } = useBranding();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const go = (id: string) => {
    setOpen(false);
    if (isSubpage) {
      onNavigate('/');
      window.setTimeout(() => scrollToId(id), 80);
      return;
    }
    scrollToId(id);
  };

  return (
    <motion.header
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.75, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed top-0 inset-x-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        scrolled
          ? 'bg-[#fbf9f4]/90 backdrop-blur-xl shadow-[0_1px_0_#e7dcc6]'
          : 'bg-[#fbf9f4]'
      }`}
      data-testid="site-nav"
    >
      <div className="max-w-7xl mx-auto px-5 md:px-10 h-[72px] flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => (isSubpage ? onNavigate('/') : go('top'))}
          data-testid="nav-logo"
          className="text-left shrink-0 cursor-pointer"
        >
          <Logo />
        </button>

        <nav className="hidden lg:flex items-center gap-7 text-[15px] font-medium text-[var(--ink)]">
          {LINKS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => go(id)}
              data-testid={`nav-link-${id}`}
              className="relative group whitespace-nowrap shrink-0 cursor-pointer py-1"
            >
              {label}
              <span className="absolute -bottom-0.5 left-0 h-px w-full bg-[var(--gold)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <a
            href={waLink('Hello Merit & Minds, I have a query about tuition.', whatsappNumber)}
            target="_blank"
            rel="noreferrer"
            data-testid="nav-whatsapp-btn"
            className="rounded-full bg-[#16a34a] text-white text-sm font-semibold px-5 py-2.5 hover:bg-[#15803d] transition-colors whitespace-nowrap shrink-0"
          >
            WhatsApp
          </a>
          <button
            type="button"
            className="lg:hidden p-2 cursor-pointer"
            onClick={() => setOpen((v) => !v)}
            data-testid="nav-menu-toggle"
            aria-label="Menu"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          className="lg:hidden border-t border-[var(--line)] bg-[var(--cream)] px-5 py-4 flex flex-col gap-3"
          data-testid="nav-mobile-menu"
        >
          {LINKS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => go(id)}
              data-testid={`nav-mobile-link-${id}`}
              className="text-left font-display text-xl text-[var(--navy)] py-1.5 cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </motion.header>
  );
}
