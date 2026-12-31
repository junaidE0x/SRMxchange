'use client';

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { categories, listings as sampleListings } from '@/lib/mock-data';
import { EASE } from '@/components/motion';

const tints: Record<string, { bg: string; fg: string }> = {
  books: { bg: 'var(--tint-books-bg)', fg: 'var(--tint-books-fg)' },
  electronics: { bg: 'var(--tint-electronics-bg)', fg: 'var(--tint-electronics-fg)' },
  notes: { bg: 'var(--tint-notes-bg)', fg: 'var(--tint-notes-fg)' },
  skills: { bg: 'var(--tint-skills-bg)', fg: 'var(--tint-skills-fg)' },
  tickets: { bg: 'var(--tint-tickets-bg)', fg: 'var(--tint-tickets-fg)' },
  giveaways: { bg: 'var(--tint-giveaways-bg)', fg: 'var(--tint-giveaways-fg)' },
};

const ordinal = (year: number) =>
  `${year}${year === 1 ? 'st' : year === 2 ? 'nd' : year === 3 ? 'rd' : 'th'} year`;

function ExchangeSlip({
  listing,
  delay,
  rest,
  hover,
  className,
  px,
  py,
  depthX,
  depthY,
}: {
  listing: (typeof sampleListings)[number];
  delay: number;
  rest: number;
  hover: number;
  className?: string;
  px: MotionValue<number>;
  py: MotionValue<number>;
  depthX: number;
  depthY: number;
}) {
  const reduce = useReducedMotion();
  const cat = categories.find((c) => c.id === listing.category);
  const tint = tints[listing.category] ?? tints.books;
  const price =
    listing.type === 'paid' && listing.price
      ? `₹${listing.price}`
      : listing.type === 'free'
        ? 'Free'
        : 'Exchange';
  const initials = listing.student.name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2);

  const x = useTransform(px, (v) => v * depthX);
  const y = useTransform(py, (v) => v * depthY);

  return (
    <motion.div className={className} style={{ x, y }}>
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 70, rotate: rest + (rest >= 0 ? 9 : -9), scale: 0.94 }}
        animate={{ opacity: 1, y: 0, rotate: rest, scale: 1 }}
        whileHover={
          reduce
            ? undefined
            : { rotate: hover, y: -8, scale: 1.02, transition: { type: 'spring', stiffness: 260, damping: 22 } }
        }
        transition={{ duration: 1, delay, ease: EASE }}
        className="origin-center"
      >
        <div className="animate-float-soft" style={{ animationDelay: `${delay}s` }}>
          <div className="bezel">
            <div className="bezel-core p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="tag" style={{ backgroundColor: tint.bg, color: tint.fg }}>
                  {cat?.label ?? listing.category}
                </span>
                <span className="font-display text-lg font-bold tracking-tight text-ink">
                  {price}
                </span>
              </div>

              <p className="mt-5 font-display text-[1.45rem] font-bold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[1.65rem]">
                {listing.title}
              </p>

              <div className="mt-5 flex items-center gap-2.5">
                <span
                  className="grid h-8 w-8 place-items-center rounded-full text-[0.65rem] font-bold text-white"
                  style={{ backgroundColor: tint.fg }}
                >
                  {initials}
                </span>
                <div className="text-xs leading-tight text-muted-foreground">
                  <p className="font-semibold text-ink">{listing.student.name}</p>
                  <p className="mt-0.5">
                    {listing.student.dept}, {ordinal(listing.student.year)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Seal({ px, py }: { px: MotionValue<number>; py: MotionValue<number> }) {
  const reduce = useReducedMotion();
  const x = useTransform(px, (v) => v * -22);
  const y = useTransform(py, (v) => v * -16);

  return (
    <motion.div
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.4, rotate: -40 }}
      animate={{ opacity: 1, scale: 1, rotate: 0 }}
      transition={{ delay: 0.9, duration: 1, ease: EASE }}
      className="absolute -top-6 right-0 z-30 hidden h-28 w-28 place-items-center rounded-full bg-marigold text-ink shadow-[0_20px_36px_-16px_rgba(255,176,33,0.95)] lg:grid"
    >
      <svg
        viewBox="0 0 120 120"
        className={`h-[104px] w-[104px] ${reduce ? '' : 'animate-spin-slow'}`}
        aria-hidden="true"
      >
        <defs>
          <path d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" id="seal-circle" />
        </defs>
        <text
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '9.5px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            fill: '#0e1626',
          }}
        >
          <textPath href="#seal-circle" startOffset="0">
            PASS IT ON · CAMPUS ONLY ·
          </textPath>
        </text>
      </svg>
      <span className="absolute grid h-10 w-10 place-items-center rounded-full bg-solid text-marigold">
        <ArrowUpRight strokeWidth={1.75} className="h-4 w-4" />
      </span>
    </motion.div>
  );
}

/**
 * Z-axis cascade of listing slips for the hero.
 * Desktop: overlapping cards with a gentle pointer parallax and hover straightening.
 * Mobile: a clean vertical stack (no rotations, no parallax).
 */
export function HeroCascade() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 110, damping: 18, mass: 0.6 });
  const py = useSpring(my, { stiffness: 110, damping: 18, mass: 0.6 });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div
      className="relative hidden sm:block lg:h-[560px]"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
    >
      <Seal px={px} py={py} />

      <div className="space-y-5 lg:space-y-0">
        <ExchangeSlip
          listing={sampleListings[0]}
          delay={0.4}
          rest={-5}
          hover={-1.5}
          px={px}
          py={py}
          depthX={-16}
          depthY={11}
          className="lg:absolute lg:left-0 lg:top-8 lg:z-10 lg:w-[70%]"
        />
        <ExchangeSlip
          listing={sampleListings[1]}
          delay={0.54}
          rest={3.5}
          hover={0.5}
          px={px}
          py={py}
          depthX={14}
          depthY={-9}
          className="lg:absolute lg:right-0 lg:top-[150px] lg:z-20 lg:w-[62%]"
        />
        <ExchangeSlip
          listing={sampleListings[3]}
          delay={0.68}
          rest={-2}
          hover={1}
          px={px}
          py={py}
          depthX={-8}
          depthY={13}
          className="lg:absolute lg:bottom-0 lg:left-[2%] lg:z-30 lg:w-[62%]"
        />
      </div>
    </div>
  );
}
