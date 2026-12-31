"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Cpu,
  FileText,
  Sparkles,
  Ticket,
  Gift,
  ArrowUpRight,
  ArrowRight,
  Zap,
  MessageCircle,
  Search,
} from "lucide-react";
import { categories } from "@/lib/mock-data";
import { SiteNav } from "@/components/site-nav";
import { LogoMark, Wordmark } from "@/components/logo";
import { HeroCascade } from "@/components/hero-cascade";
import {
  CountUp,
  EASE,
  Magnetic,
  Reveal,
  SplitWords,
  StaggerItem,
  staggerItem,
  staggerParent,
} from "@/components/motion";
import { supabase } from "@/lib/supabase";

const iconMap: Record<string, typeof BookOpen> = {
  BookOpen,
  Cpu,
  FileText,
  Sparkles,
  Ticket,
  Gift,
};

const tints: Record<string, { bg: string; fg: string }> = {
  books: { bg: "var(--tint-books-bg)", fg: "var(--tint-books-fg)" },
  electronics: {
    bg: "var(--tint-electronics-bg)",
    fg: "var(--tint-electronics-fg)",
  },
  notes: { bg: "var(--tint-notes-bg)", fg: "var(--tint-notes-fg)" },
  skills: { bg: "var(--tint-skills-bg)", fg: "var(--tint-skills-fg)" },
  tickets: { bg: "var(--tint-tickets-bg)", fg: "var(--tint-tickets-fg)" },
  giveaways: { bg: "var(--tint-giveaways-bg)", fg: "var(--tint-giveaways-fg)" },
};

const steps = [
  {
    icon: Zap,
    title: "Post",
    desc: "List your book, notes, electronics, or skills in under 60 seconds.",
  },
  {
    icon: Search,
    title: "Discover",
    desc: "Browse listings filtered by category, department, and price.",
  },
  {
    icon: MessageCircle,
    title: "Connect",
    desc: "Send a request and coordinate pickup right on campus.",
  },
];

const marqueeItems = [
  "Textbooks",
  "Lab records",
  "Arduino kits",
  "Fest passes",
  "Handwritten notes",
  "Calculators",
  "Figma sessions",
  "Drawing boards",
  "Hostel essentials",
  "Project components",
];

// Edit this text freely. Each string becomes one paragraph.
const ABOUT_TITLE = "Why I built SRMxchange";
const ABOUT_PARAGRAPHS = [
  "Every semester, SRM students end up with things they no longer need: textbooks, notes, spare electronics, event tickets they can't use. Meanwhile, someone a few blocks away is looking for exactly that.",
  "Right now this happens through scattered WhatsApp groups and communities. Nothing is searchable, nobody is verified, and good stuff gets lost in the scroll. I wanted one place built only for SRM students where listing something takes under a minute.",
  "SRMxchange is my attempt at that: verified SRM-only access, simple categories, and a request flow that keeps your contact details private until you choose to share them.",
];

const heroParent = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.12 } },
};

const heroItem = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.85, ease: EASE } },
};

export default function Home() {
  const reduce = useReducedMotion();
  const [counts, setCounts] = useState<Record<string, number>>({
    books: 0,
    electronics: 0,
    notes: 0,
    skills: 0,
    tickets: 0,
    giveaways: 0,
  });
  const [dbStats, setDbStats] = useState<{
    students: number;
    listings: number;
  } | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const { data } = await supabase.rpc("get_public_stats");
        if (!data) return;

        const newCounts: Record<string, number> = {
          books: 0,
          electronics: 0,
          notes: 0,
          skills: 0,
          tickets: 0,
          giveaways: 0,
        };
        Object.entries(data.by_category ?? {}).forEach(([cat, n]) => {
          if (cat in newCounts) newCounts[cat] = Number(n);
        });
        setCounts(newCounts);
        setDbStats({
          students: Number(data.students),
          listings: Number(data.listings),
        });
      } catch (err) {
        console.error("Error loading stats:", err);
      }
    }
    loadStats();
  }, []);

  const dynamicStats = [
    { label: "Students", value: dbStats?.students ?? 0, icon: UsersIcon },
    {
      label: "Active listings",
      value: dbStats?.listings ?? 0,
      icon: PackageIcon,
    },
    { label: "Categories", value: 6, icon: LayersIcon },
  ];

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden">
      <SiteNav />

      {/* Hero — editorial split */}
      <section className="relative mx-auto max-w-7xl px-5 pb-20 pt-14 sm:px-8 md:pb-28 md:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          <motion.div
            className="relative z-10"
            variants={heroParent}
            initial="hidden"
            animate="show"
          >
            <motion.div
              variants={heroItem}
              className="inline-flex items-center gap-2.5 rounded-full bg-paper/75 py-2 pl-3.5 pr-4 text-[0.8rem] font-medium text-muted-foreground shadow-[inset_0_0_0_1px_rgba(14,22,38,0.06)]"
            >
              <span className="status-dot" />
              Open to SRM Kattankulathur students
            </motion.div>

            <h1 className="mt-7 font-display text-[clamp(4rem,10.5vw,8.5rem)] font-extrabold leading-[0.86] tracking-[-0.055em] text-ink">
              <SplitWords
                text="Skip the Scroll."
                onMount
                delay={0.08}
                stagger={0.1}
              />
            </h1>

            <motion.p
              variants={heroItem}
              className="mt-8 max-w-lg text-lg leading-relaxed text-ink/75 sm:text-xl"
            >
              The campus-only marketplace for textbooks, notes, lab kits and
              fest passes. Trade them with students a few blocks away, not
              strangers on the internet.
            </motion.p>

            <motion.div
              variants={heroItem}
              className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center"
            >
              <Magnetic>
                <Link
                  href="/guide"
                  className="pill pill-primary group h-[3.5rem] pl-7 pr-2.5 text-[0.95rem]"
                >
                  Get started
                  <span className="pill-arrow">
                    <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                  </span>
                </Link>
              </Magnetic>
              <Link
                href="/dashboard"
                className="pill pill-ghost pill-raise group h-[3.5rem] pl-7 pr-5 text-[0.95rem]"
              >
                Browse listings
                <ArrowRight
                  strokeWidth={1.5}
                  className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:translate-x-1"
                />
              </Link>
            </motion.div>

            <motion.ul
              variants={heroItem}
              className="mt-9 hidden gap-2.5 text-sm text-muted-foreground sm:flex sm:flex-row sm:flex-wrap sm:gap-x-7"
            >
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
                Verified @srmist.edu.in accounts
              </li>
              <li className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-marigold" />
                Contact stays private until both sides accept
              </li>
            </motion.ul>
          </motion.div>

          <HeroCascade />
        </div>
      </section>

      {/* Marquee — one quiet ambient band of what moves on campus */}
      <section aria-hidden="true" className="border-y border-ink/[0.07] py-5">
        <div className="marquee-host mask-fade-x overflow-hidden">
          <div className="animate-marquee flex w-max items-center">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {marqueeItems.map((item) => (
                  <span
                    key={`${copy}-${item}`}
                    className="mx-5 inline-flex items-center gap-5 font-display text-lg font-bold tracking-[-0.02em] text-ink/65 sm:mx-6 sm:text-xl"
                  >
                    {item}
                    <span className="h-1.5 w-1.5 rounded-full bg-marigold" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8 md:pt-28">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.25rem] bg-solid px-7 py-10 text-white sm:px-12 sm:py-12">
            <div
              className="animate-float-soft pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full [animation-duration:11s]"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,176,33,0.28) 0%, transparent 68%)",
              }}
            />
            <div className="relative grid items-end gap-10 md:grid-cols-[1fr_auto]">
              <div>
                <h2 className="font-display text-3xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-4xl">
                  <SplitWords
                    text={"Built only for\nSRM Kattankulathur."}
                    stagger={0.05}
                  />
                </h2>
                <Reveal delay={0.2} y={18}>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/60">
                    No outside sellers. No shipping. Just students on the same
                    campus passing things along.
                  </p>
                </Reveal>
              </div>

              <motion.div
                className="grid grid-cols-3 gap-6 sm:gap-10"
                variants={staggerParent}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "0px 0px -20% 0px" }}
              >
                {dynamicStats.map((stat) => (
                  <motion.div
                    key={stat.label}
                    variants={staggerItem}
                    className="min-w-[5rem] border-l border-white/15 pl-4 sm:pl-6"
                  >
                    <p className="font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
                      <CountUp value={stat.value} />
                    </p>
                    <p className="mt-2 text-xs text-white/55 sm:text-sm">
                      {stat.label}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Categories — asymmetrical bento */}
      <section
        id="browse"
        className="relative mx-auto max-w-7xl scroll-mt-24 px-5 py-24 sm:px-8 md:py-36"
      >
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-[clamp(2.4rem,5vw,4.25rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
              <SplitWords
                text="Find it in the right corner of campus."
                stagger={0.04}
              />
            </h2>
            <Reveal delay={0.15} y={18}>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                Six categories, all from SRM students. Pick a shelf and see what
                is moving this week.
              </p>
            </Reveal>
          </div>
          <Reveal
            delay={0.2}
            y={18}
            className="shrink-0 self-start md:self-auto"
          >
            <Link
              href="/dashboard"
              className="pill pill-ghost group h-12 pl-5 pr-2 text-sm"
            >
              Open the marketplace
              <span className="pill-arrow">
                <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
              </span>
            </Link>
          </Reveal>
        </div>

        <motion.div
          className="grid gap-4 lg:grid-cols-12"
          variants={staggerParent}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -70px 0px" }}
        >
          {categories.map((cat) => {
            const Icon = iconMap[cat.icon];
            const tint = tints[cat.id] ?? tints.books;
            const featured = cat.id === "books";
            return (
              <StaggerItem
                key={cat.id}
                className={`h-full ${
                  cat.id === "books"
                    ? "lg:col-span-6 lg:row-span-2"
                    : cat.id === "electronics" || cat.id === "notes"
                      ? "lg:col-span-3"
                      : "lg:col-span-6"
                }`}
              >
                <Link href="/dashboard" className="group block h-full">
                  <div className="bezel h-full transition-transform duration-700 ease-spring group-hover:-translate-y-1.5">
                    <div
                      className="bezel-core relative flex h-full min-h-[178px] flex-col justify-between overflow-hidden p-6 sm:p-7"
                      style={{ backgroundColor: tint.bg }}
                    >
                      {featured && (
                        <BookOpen
                          strokeWidth={0.7}
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-10 -right-8 h-64 w-64 opacity-[0.16] transition-transform duration-1000 ease-spring group-hover:-rotate-6 group-hover:scale-105"
                          style={{ color: tint.fg }}
                        />
                      )}

                      <div className="flex items-start justify-between">
                        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-paper/70 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.8)] transition-transform duration-700 ease-spring group-hover:-rotate-6 group-hover:scale-105">
                          <Icon
                            strokeWidth={1.5}
                            className="h-5 w-5"
                            style={{ color: tint.fg }}
                          />
                        </span>
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-paper/55 text-ink transition-all duration-500 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-paper">
                          <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                        </span>
                      </div>

                      <div className="relative mt-8">
                        <h3
                          className={
                            featured
                              ? "font-display text-[2rem] font-bold leading-[0.95] tracking-[-0.035em] text-ink sm:text-[2.75rem]"
                              : "font-display text-xl font-bold leading-tight tracking-[-0.025em] text-ink"
                          }
                        >
                          {cat.label}
                        </h3>
                        <p className="mt-2 text-sm text-ink/60">
                          <CountUp value={counts[cat.id] ?? 0} />{" "}
                          {(counts[cat.id] ?? 0) === 1 ? "listing" : "listings"}
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </motion.div>
      </section>

      {/* How it works — a real sequence, so it gets numbers */}
      <section
        id="how"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-24 sm:px-8 md:pb-36"
      >
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-solid px-7 py-12 text-white sm:px-14 sm:py-16">
            <div
              className="animate-float-soft pointer-events-none absolute -left-28 bottom-0 h-80 w-80 rounded-full [animation-duration:13s]"
              style={{
                background:
                  "radial-gradient(circle, rgba(38,56,232,0.55) 0%, transparent 68%)",
              }}
            />

            <div className="relative grid gap-12 md:grid-cols-[1fr_1.15fr] md:items-end">
              <div>
                <h2 className="font-display text-[clamp(2.3rem,4.2vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
                  <SplitWords
                    text={"Three steps from\nspare to shared."}
                    stagger={0.05}
                  />
                </h2>
                <Reveal delay={0.18} y={18}>
                  <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60 sm:text-base">
                    No shipping, no payment gateway. You list it, someone nearby
                    asks for it, and you meet on campus.
                  </p>
                </Reveal>
              </div>

              <motion.div
                className="grid gap-8 sm:grid-cols-3"
                variants={staggerParent}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: "0px 0px -15% 0px" }}
              >
                {steps.map((step, i) => (
                  <motion.div
                    key={step.title}
                    variants={staggerItem}
                    className="relative border-t border-white/15 pt-5"
                  >
                    <motion.span
                      aria-hidden="true"
                      className="absolute -top-px left-0 h-px w-full origin-left bg-marigold"
                      initial={{ scaleX: reduce ? 1 : 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.9,
                        delay: 0.25 + i * 0.16,
                        ease: EASE,
                      }}
                    />
                    <div className="flex items-center justify-between">
                      <span className="font-display text-5xl font-extrabold tracking-[-0.05em] text-marigold">
                        {i + 1}
                      </span>
                      <step.icon
                        strokeWidth={1.5}
                        className="h-5 w-5 text-white/50"
                      />
                    </div>
                    <h3 className="mt-5 font-display text-2xl font-bold tracking-[-0.02em]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/60">
                      {step.desc}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* About */}
      <section
        id="about"
        className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-24 sm:px-8 md:pb-32"
      >
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <h2 className="font-display text-[clamp(2.4rem,4.6vw,4rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
              <SplitWords text={ABOUT_TITLE} stagger={0.06} />
            </h2>
            <Reveal delay={0.15} y={18}>
              <Link
                href="/developer"
                className="pill pill-ghost pill-raise group mt-8 h-12 pl-5 pr-2 text-sm"
              >
                Meet the developer
                <span className="pill-arrow">
                  <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                </span>
              </Link>
            </Reveal>
          </div>

          <div className="space-y-5">
            {ABOUT_PARAGRAPHS.map((p, i) => (
              <Reveal key={i} delay={0.08 + i * 0.08} y={22} blur={i === 0}>
                <p
                  className={
                    i === 0
                      ? "text-lg leading-relaxed text-ink sm:text-xl"
                      : "text-base leading-relaxed text-muted-foreground sm:text-lg"
                  }
                >
                  {p}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 md:pb-32">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-cobalt px-7 py-12 text-white sm:px-14 sm:py-16">
            <div
              className="animate-float-soft pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full [animation-duration:12s]"
              style={{
                background:
                  "radial-gradient(circle, rgba(255,176,33,0.45) 0%, transparent 66%)",
              }}
            />
            <div className="relative flex flex-col gap-9 md:flex-row md:items-end md:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-[clamp(2.3rem,4.6vw,3.9rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
                  <SplitWords
                    text={"Your shelf could be\nsomeone’s semester."}
                    stagger={0.05}
                  />
                </h2>
                <Reveal delay={0.18} y={18}>
                  <p className="mt-5 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
                    Post a textbook, a lab kit or a skill in under a minute. A
                    student a few blocks away might need it today.
                  </p>
                </Reveal>
              </div>
              <Reveal delay={0.24} y={18} className="shrink-0">
                <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                  <Magnetic>
                    <Link
                      href="/dashboard"
                      className="pill group h-[3.5rem] bg-paper pl-7 pr-2.5 text-[0.95rem] text-ink shadow-[0_20px_40px_-20px_rgba(14,22,38,0.55)] hover:bg-paper"
                    >
                      Open the marketplace
                      <span className="pill-arrow bg-ink/[0.07]">
                        <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                      </span>
                    </Link>
                  </Magnetic>
                  <Link
                    href="/guide"
                    className="pill pill-raise group h-[3.5rem] border border-white/25 bg-white/10 pl-7 pr-5 text-[0.95rem] text-white hover:bg-white/15"
                  >
                    Read the rules
                    <ArrowRight
                      strokeWidth={1.5}
                      className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="px-4 pb-4 sm:px-6 sm:pb-6">
        <Reveal
          y={16}
          className="mx-auto flex max-w-7xl flex-col gap-5 rounded-[2rem] bg-paper/70 px-6 py-7 shadow-[inset_0_0_0_1px_rgba(14,22,38,0.05)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-9"
        >
          <div className="flex items-center gap-3">
            <LogoMark />
            <div>
              <Wordmark />
              <p className="mt-1 text-xs text-muted-foreground">
                Exchange smarter, study better.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground sm:text-sm">
            <p>Built for SRM Kattankulathur</p>
            <Link
              href="/guide"
              className="font-medium text-ink transition-colors duration-500 ease-spring hover:text-cobalt"
            >
              Guide and rules
            </Link>
          </div>
        </Reveal>
      </footer>
    </div>
  );
}

/* Small stroke icons for the stats band, kept at 1.5px like the rest */
function UsersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function PackageIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m7.5 4.27 9 5.15" />
      <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="m3.3 7 8.7 5 8.7-5" />
      <path d="M12 22V12" />
    </svg>
  );
}
function LayersIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m12 2 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </svg>
  );
}
