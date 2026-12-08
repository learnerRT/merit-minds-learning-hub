import React from 'react';
import { motion } from 'motion/react';

export function Reveal({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MaskLine({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <span className="block overflow-hidden">
      <motion.span
        className="block"
        initial={{ y: '110%' }}
        animate={{ y: '0%' }}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function SectionHead({
  eyebrow,
  title,
  sub,
  light = false,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  light?: boolean;
}) {
  return (
    <Reveal className="mb-12 md:mb-16 max-w-2xl">
      <p className={`eyebrow ${light ? '!text-[var(--gold-soft)]' : ''}`}>{eyebrow}</p>
      <h2
        className={`font-display font-bold text-4xl sm:text-5xl lg:text-[3.35rem] leading-[1.06] tracking-tight mt-3 text-balance ${
          light ? 'text-[var(--cream)]' : 'text-[var(--navy)]'
        }`}
      >
        {title}
      </h2>
      {sub && (
        <p
          className={`mt-4 text-base md:text-lg leading-relaxed ${
            light ? 'text-slate-300' : 'text-[var(--muted)]'
          }`}
        >
          {sub}
        </p>
      )}
    </Reveal>
  );
}
