import { MessageCircle } from 'lucide-react';
import { waLink } from '../../lib/api';
import { useBranding } from '../../context/BrandContext';
import { Logo } from './Nav';
import { Reveal } from './Reveal';

export function Footer({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { whatsappNumber, serviceAreas } = useBranding();

  return (
    <>
      <section
        className="relative grain overflow-hidden bg-[var(--navy-deep)] py-24 md:py-32 text-center"
        data-testid="urgent-section"
      >
        <Reveal className="relative max-w-3xl mx-auto px-5">
          <h2 className="font-display font-bold text-4xl sm:text-6xl text-[var(--gold)]">
            Urgent <span className="italic font-semibold">question?</span>
          </h2>
          <p className="mt-4 text-slate-300 text-base md:text-lg">
            Text us on WhatsApp — we reply right away.
          </p>
          <a
            href={waLink('Hello Merit & Minds, I have a query about tuition.', whatsappNumber)}
            target="_blank"
            rel="noreferrer"
            data-testid="urgent-whatsapp-btn"
            className="mt-10 inline-flex items-center gap-3 rounded-full bg-[#16a34a] text-white text-xl font-semibold px-9 py-5 hover:bg-[#15803d] hover:scale-[1.03] transition-[transform,background-color] duration-300"
          >
            <MessageCircle size={20} /> +91 84335 85827
          </a>
        </Reveal>
      </section>

      <footer
        className="bg-[var(--cream)] border-t border-[var(--line)]"
        data-testid="site-footer"
      >
        <div className="max-w-7xl mx-auto px-5 md:px-10 py-10 flex flex-col md:flex-row gap-6 items-center justify-between">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-left cursor-pointer"
          >
            <Logo />
          </button>

          <div className="text-center md:text-right">
            <p className="text-xs text-[var(--muted)] mb-1">{serviceAreas}</p>
            <p className="text-sm text-[var(--muted)] flex flex-wrap items-center justify-center md:justify-end gap-2">
              <span>© {new Date().getFullYear()} Merit &amp; Minds Learning Academy</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('/how-we-teach')}
                data-testid="footer-how-we-teach-link"
                className="underline hover:text-[var(--navy)] cursor-pointer"
              >
                How we teach
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => onNavigate('/admin')}
                data-testid="footer-mentor-login-link"
                className="underline hover:text-[var(--navy)] cursor-pointer"
              >
                Mentor login
              </button>
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
