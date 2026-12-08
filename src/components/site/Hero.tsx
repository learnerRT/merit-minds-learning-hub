import { useRef, type MouseEvent } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import { MaskLine } from './Reveal';
import { scrollToId } from '../../lib/api';

export function Hero() {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const ampY = useTransform(scrollYProgress, [0, 1], ['0%', '35%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [10, -10]), {
    stiffness: 60,
    damping: 18,
  });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), {
    stiffness: 60,
    damping: 18,
  });

  const onMove = (e: MouseEvent<HTMLElement>) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section
      id="top"
      ref={ref}
      onMouseMove={onMove}
      data-testid="hero-section"
      className="relative grain overflow-hidden bg-[var(--navy-deep)] text-[var(--cream)] pt-[72px] min-h-[100svh] flex items-center [perspective:1200px]"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,#1a3172_0%,transparent_60%)]" />

      <motion.div
        style={{ y: ampY, rotateX: rx, rotateY: ry }}
        aria-hidden="true"
        className="absolute right-[-6vw] top-[8vh] font-display italic text-[var(--gold)] opacity-[0.12] leading-none select-none text-[70vw] md:text-[44vw] [transform-style:preserve-3d]"
      >
        &amp;
      </motion.div>

      <motion.div
        style={{ y: textY }}
        className="relative max-w-7xl mx-auto px-5 md:px-10 w-full py-16"
      >
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.9 }}
          className="text-xs tracking-[0.4em] text-[var(--gold-soft)] font-semibold"
        >
          SSC · CBSE · GRADES 1–12 · NEET
        </motion.p>

        <h1
          className="font-display font-bold text-[var(--gold)] mt-6 text-[17vw] sm:text-7xl lg:text-[9.5rem] leading-[0.92] tracking-tight"
          data-testid="hero-title"
        >
          <MaskLine delay={0.3}>
            Merit <span className="italic font-semibold">&amp;</span>
          </MaskLine>
          <MaskLine delay={0.45}>Minds</MaskLine>
        </h1>

        <p className="text-xs tracking-[0.42em] text-slate-300 mt-4 font-semibold">
          LEARNING ACADEMY
        </p>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.9, duration: 0.9 }}
          className="origin-left h-px w-28 bg-[var(--gold)] my-10"
        />

        <blockquote
          className="font-display text-2xl sm:text-3xl lg:text-[2.6rem] leading-snug max-w-3xl text-[var(--cream)]"
          data-testid="hero-quote"
        >
          <MaskLine delay={0.95}>“We turn confusion into clarity</MaskLine>
          <MaskLine delay={1.05}>and build confidence, guiding learners</MaskLine>
          <MaskLine delay={1.15}>
            <span className="italic text-[var(--gold-soft)]">
              to love learning for life.”
            </span>
          </MaskLine>
        </blockquote>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.35, duration: 0.7 }}
          className="mt-12 flex flex-wrap gap-4"
        >
          <button
            type="button"
            onClick={() => scrollToId('book')}
            data-testid="hero-book-call-btn"
            className="rounded-full bg-[var(--gold)] text-[var(--navy)] font-semibold px-8 py-4 hover:bg-[var(--gold-soft)] hover:-translate-y-0.5 transition-[transform,background-color] duration-300 cursor-pointer whitespace-nowrap"
          >
            Book a free call
          </button>
          <button
            type="button"
            onClick={() => scrollToId('services')}
            data-testid="hero-see-fees-btn"
            className="rounded-full border border-[var(--gold)]/60 text-[var(--gold)] font-semibold px-8 py-4 hover:bg-[var(--gold)]/10 transition-colors duration-300 cursor-pointer whitespace-nowrap"
          >
            See fees
          </button>
        </motion.div>
      </motion.div>

      <motion.button
        type="button"
        onClick={() => scrollToId('results')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.7 }}
        className="absolute bottom-8 right-6 md:right-10 flex items-center gap-2 text-xs tracking-[0.3em] text-slate-300 cursor-pointer"
        data-testid="hero-scroll-cue"
      >
        SCROLL <ArrowDown size={14} className="animate-bounce" />
      </motion.button>
    </section>
  );
}
