'use client';

import {
  animate,
  motion,
  MotionConfig,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  type MotionStyle,
  type Variants,
} from 'framer-motion';
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';

/** One shared spring-like ease for every transition on the site. */
export const EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];
export const SPRING_UI = { type: 'spring', stiffness: 320, damping: 30, mass: 0.7 } as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/* ── Scroll reveal ─────────────────────────────────────────────────────── */

type RevealProps = {
  children: ReactNode;
  className?: string;
  style?: MotionStyle;
  delay?: number;
  y?: number;
  blur?: boolean;
  once?: boolean;
};

export function Reveal({
  children,
  className,
  style,
  delay = 0,
  y = 26,
  blur = false,
  once = true,
}: RevealProps) {
  const reduce = useReducedMotion();
  const hidden: Record<string, any> = { opacity: 0, y: reduce ? 0 : y };
  if (blur && !reduce) hidden.filter = 'blur(8px)';
  return (
    <motion.div
      className={className}
      style={style}
      initial={hidden}
      whileInView={{ opacity: 1, y: 0, filter: blur ? 'blur(0px)' : undefined }}
      viewport={{ once, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.85, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/* ── Masked word-by-word display type ──────────────────────────────────── */

type SplitWordsProps = {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  onMount?: boolean;
  once?: boolean;
};

export function SplitWords({
  text,
  className = '',
  delay = 0,
  stagger = 0.055,
  onMount = false,
  once = true,
}: SplitWordsProps) {
  const reduce = useReducedMotion();
  const lines = text.split('\n');
  const container: Variants = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : stagger,
        delayChildren: reduce ? 0 : delay,
      },
    },
  };
  const word: Variants = reduce
    ? { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.3, delay } } }
    : {
        hidden: { y: '118%', rotate: 2.5, opacity: 0 },
        show: { y: '0%', rotate: 0, opacity: 1, transition: { duration: 0.95, ease: EASE } },
      };
  const view = onMount
    ? { animate: 'show' as const }
    : { whileInView: 'show' as const, viewport: { once, margin: '0px 0px -12% 0px' } };

  return (
    <motion.span
      className={`block ${className}`}
      variants={container}
      initial="hidden"
      aria-label={text.replace(/\n/g, ' ')}
      {...view}
    >
      {lines.map((line, li) => (
        <span
          key={li}
          aria-hidden="true"
          className="-mb-[0.13em] block overflow-hidden pb-[0.13em] pt-[0.02em]"
        >
          {line.split(' ').map((w, wi) => (
            <motion.span
              key={`${li}-${wi}`}
              variants={word}
              className="mr-[0.2em] inline-block origin-bottom-left will-change-transform"
            >
              {w}
            </motion.span>
          ))}
        </span>
      ))}
    </motion.span>
  );
}

/* ── Staggered groups ──────────────────────────────────────────────────── */

export const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export const cardVariants: Variants = {
  hidden: { opacity: 0, y: 26, scale: 0.985 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: EASE, delay: Math.min(i, 9) * 0.05 },
  }),
  exit: { opacity: 0, scale: 0.96, y: -8, transition: { duration: 0.24, ease: EASE } },
};

export function StaggerItem({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: MotionStyle;
}) {
  return (
    <motion.div variants={staggerItem} className={className} style={style}>
      {children}
    </motion.div>
  );
}

/* ── Number ticker for the stats band ──────────────────────────────────── */

export function CountUp({
  value,
  suffix = '',
  className = '',
}: {
  value: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.6,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, value, reduce]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
      {suffix}
    </span>
  );
}

/* ── Magnetic wrapper for primary pills ────────────────────────────────── */

export function Magnetic({
  children,
  className = '',
  strength = 0.16,
  max = 7,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
  max?: number;
}) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 20, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 220, damping: 20, mass: 0.5 });

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) * strength;
    const dy = (e.clientY - (r.top + r.height / 2)) * strength;
    x.set(Math.max(-max, Math.min(max, dx)));
    y.set(Math.max(-max, Math.min(max, dy)));
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      className={`inline-flex ${className}`}
      style={{ x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.div>
  );
}

/* ── Reading progress hairline ─────────────────────────────────────────── */

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-progress h-[3px] origin-left bg-gradient-to-r from-cobalt via-cobalt to-marigold"
    />
  );
}
