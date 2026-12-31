'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { LogoMark, Wordmark } from '@/components/logo';
import { EASE } from '@/components/motion';

const links = [
  { href: '/#browse', label: 'Browse' },
  { href: '/#how', label: 'How it works' },
  { href: '/#about', label: 'About' },
  { href: '/guide', label: 'Guide' },
];

export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);
  const { scrollY } = useScroll();
  const reduce = useReducedMotion();

  useMotionValueEvent(scrollY, 'change', (v) => setScrolled(v > 28));

  // Lock page scroll while the mobile menu is open
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Close the menu when the viewport grows past mobile
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-overlay px-4 pt-4 sm:pt-5">
        <nav
          className={`mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 rounded-full pl-4 pr-2 backdrop-blur-2xl transition-[background-color,box-shadow] duration-700 ease-spring sm:pl-5 sm:pr-2.5 ${
            scrolled
              ? 'bg-paper/90 shadow-float ring-1 ring-ink/[0.07]'
              : 'bg-paper/65 shadow-[0_18px_40px_-30px_rgba(14,22,38,0.35)] ring-1 ring-ink/5'
          }`}
        >
          <Link href="/" className="group flex items-center gap-2.5" aria-label="SRMxchange home">
            <LogoMark />
            <Wordmark />
          </Link>

          <div
            className="hidden items-center gap-1 md:flex"
            onMouseLeave={() => setHovered(null)}
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onMouseEnter={() => setHovered(l.href)}
                onFocus={() => setHovered(l.href)}
                onBlur={() => setHovered(null)}
                className="relative rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors duration-300 hover:text-ink"
              >
                {hovered === l.href && (
                  <motion.span
                    layoutId="nav-hover"
                    className="absolute inset-0 rounded-full bg-ink/[0.05]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32, mass: 0.6 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <Link href="/login" className="pill pill-ink pill-raise group h-11 pl-5 pr-2 text-sm">
              <span className="hidden sm:inline">Login with SRM</span>
              <span className="sm:hidden">Log in</span>
              <span className="pill-arrow">
                <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="relative grid h-11 w-11 place-items-center rounded-full bg-paper/80 ring-1 ring-ink/[0.07] transition-colors duration-300 hover:bg-paper active:scale-95 md:hidden"
            >
              <span className="relative block h-3.5 w-4" aria-hidden="true">
                <motion.span
                  className="absolute left-0 top-0 h-[1.6px] w-full rounded-full bg-solid"
                  animate={open ? { y: 6.2, rotate: 45 } : { y: 0, rotate: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                />
                <motion.span
                  className="absolute left-0 top-[6px] h-[1.6px] w-full rounded-full bg-solid"
                  animate={open ? { opacity: 0, scaleX: 0.3 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.3, ease: EASE }}
                />
                <motion.span
                  className="absolute bottom-0 left-0 h-[1.6px] w-full rounded-full bg-solid"
                  animate={open ? { y: -6.2, rotate: -45 } : { y: 0, rotate: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="fixed inset-0 z-nav bg-mist/95 backdrop-blur-2xl md:hidden"
          >
            <div className="flex h-full flex-col overflow-y-auto px-6 pb-8 pt-28 sm:px-10">
              <nav className="flex flex-col" aria-label="Mobile">
                {links.map((l, i) => (
                  <motion.div
                    key={l.href}
                    initial={{ opacity: 0, y: reduce ? 0 : 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.07 + i * 0.06, duration: 0.65, ease: EASE }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="flex items-baseline justify-between border-b border-ink/[0.08] py-5"
                    >
                      <span className="font-display text-[2.2rem] font-extrabold leading-none tracking-[-0.045em] text-ink sm:text-[2.6rem]">
                        {l.label}
                      </span>
                      <span className="font-display text-sm font-bold tabular-nums text-ink/30">
                        0{i + 1}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.36, duration: 0.65, ease: EASE }}
                className="mt-auto space-y-3 pt-10"
              >
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="pill pill-ink pill-raise group h-[3.5rem] w-full justify-between pl-7 pr-2.5 text-base"
                >
                  Login with SRM
                  <span className="pill-arrow">
                    <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                  </span>
                </Link>
                <p className="text-center text-xs text-muted-foreground">
                  Only @srmist.edu.in accounts can sign in.
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
