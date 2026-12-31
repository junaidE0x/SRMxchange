'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowUpRight, BookOpen, ShieldCheck, Ban, Handshake, Lock, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { acceptGuide } from '@/lib/guide'
import { LogoMark, Wordmark } from '@/components/logo'
import { EASE, Reveal, ScrollProgress, SplitWords } from '@/components/motion'

// ---- Edit the content here ----
const HOW_TO = [
  { title: 'Create your account', text: 'Sign up with your @srmist.edu.in email. This keeps SRMxchange limited to SRM students. After the first signup/login, you may click "Browse Listings" to login to your account and view the listings without signing up again.' },
  { title: 'Post a listing', text: 'Add a clear title, the right category, an honest description and, if you like, a photo. Mark it as Free, Exchange or Paid.' },
  { title: 'Browse and request', text: 'Filter by category, search, and tap "Request to Connect" on anything you want.' },
  { title: 'Connect safely', text: 'When the owner accepts your request, their contact details and mobile number are revealed. Arrange the exchange from there.' },
]

const POSTING_RULES = [
  'Only post items, notes or skills that you own or have the right to share.',
  'Describe the item honestly, including its condition. Use a real photo of the actual item.',
  'Each student can have up to 5 active listings at a time. Delete a listing once the item is gone.',
  'Choose the correct category and price type. No joke, prank or duplicate listings.',
  'Listings containing banned words are blocked automatically, and listings may be removed at any time if they break these rules.',
]

const PROHIBITED = [
  'Weapons, alcohol, drugs, vaping products or anything illegal on campus.',
  'Stolen, counterfeit or pirated items, including pirated books and software.',
  'Adult, explicit, violent or hateful content, in text or images.',
  'Leaked exam papers, answer keys or assignment-for-hire services.',
  'Scams, investment schemes or "guaranteed money" offers.',
]

const SAFETY = [
  'Meet in public, busy campus places such as the library, canteen or block entrances, and preferably in daylight.',
  'Check the item before you pay. Never send money in advance for something you haven\'t seen.',
  'Never share your password or OTPs with anyone, and no one from SRMxchange will ask for them.',
  'Be respectful. Harassment or pressuring other students gets your account removed.',
  'If something feels off, walk away and tell a faculty member or campus security.',
]

const PRIVACY = [
  'Your mobile number is required to sign up. It is never shown publicly and is shared only when a request between you and another student is accepted. Your email and registration number are shared only if you turn them on in Settings.',
  'Your name, department and year appear on your listings.',
  'You can change what you share, or delete your listings, at any time.',
]

const tones = {
  cobalt: 'bg-[color:var(--tint-books-bg)] text-cobalt',
  red: 'bg-[color:var(--tint-tickets-bg)] text-[color:var(--tint-tickets-fg)]',
  green: 'bg-[color:var(--tint-skills-bg)] text-[color:var(--tint-skills-fg)]',
  amber: 'bg-[color:var(--tint-notes-bg)] text-[color:var(--tint-notes-fg)]',
}

function Section({ icon: Icon, title, items, tone = 'cobalt' }: {
  icon: any; title: string; items: string[]; tone?: keyof typeof tones
}) {
  return (
    <Reveal className="bezel">
      <div className="bezel-core p-6 sm:p-8">
        <div className="mb-5 flex items-center gap-3.5">
          <span className={`grid h-11 w-11 place-items-center rounded-2xl ${tones[tone]}`}>
            <Icon strokeWidth={1.5} className="h-5 w-5" />
          </span>
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">{title}</h2>
        </div>
        <ul className="space-y-3 text-sm leading-relaxed text-ink/75 sm:text-[0.95rem]">
          {items.map((t) => (
            <li key={t} className="flex gap-3">
              <span className="mt-[0.55rem] h-1.5 w-1.5 shrink-0 rounded-full bg-ink/25" />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </div>
    </Reveal>
  )
}

export default function GuidePage() {
  const router = useRouter()
  const reduce = useReducedMotion()
  const endRef = useRef<HTMLDivElement>(null)
  const [reachedEnd, setReachedEnd] = useState(false)
  const [agreed, setAgreed] = useState(false)

  // Unlocks the checkbox once the user has scrolled to the bottom of the guide
  useEffect(() => {
    const el = endRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setReachedEnd(true) },
      { threshold: 1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const handleContinue = () => {
    acceptGuide()
    router.push('/signup')
  }

  return (
    <div className="min-h-[100dvh] px-5 py-8 sm:px-8 sm:py-10">
      <ScrollProgress />

      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <LogoMark />
            <Wordmark />
          </Link>
          <Link href="/" className="pill pill-ghost group h-10 pl-3 pr-4 text-sm">
            <span className="pill-arrow !h-7 !w-7">
              <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
            </span>
            Back home
          </Link>
        </div>

        <header className="pb-4 pt-6 sm:pt-10">
          <h1 className="font-display text-[clamp(2.6rem,6vw,4.25rem)] font-extrabold leading-[0.92] tracking-[-0.05em] text-ink">
            <SplitWords text={'Read this before\nyou sign up.'} onMount delay={0.08} stagger={0.06} />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
            className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
          >
            A quick guide to how SRMxchange works and the rules that keep it
            safe for everyone. Please read it through before you sign up.
          </motion.p>
        </header>

        {/* How to use */}
        <Reveal className="bezel">
          <div className="bezel-core p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3.5">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--tint-books-bg)] text-cobalt">
                <BookOpen strokeWidth={1.5} className="h-5 w-5" />
              </span>
              <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">
                How to use SRMxchange
              </h2>
            </div>
            <ol className="relative space-y-5">
              {/* Connector that draws down as the steps enter */}
              <motion.span
                aria-hidden="true"
                className="absolute bottom-4 left-4 top-4 w-px origin-top bg-ink/10"
                initial={{ scaleY: reduce ? 1 : 0 }}
                whileInView={{ scaleY: 1 }}
                viewport={{ once: true, margin: '0px 0px -10% 0px' }}
                transition={{ duration: 1.2, delay: 0.25, ease: EASE }}
              />
              {HOW_TO.map((s, i) => (
                <motion.li
                  key={s.title}
                  initial={{ opacity: 0, y: reduce ? 0 : 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '0px 0px -8% 0px' }}
                  transition={{ duration: 0.65, delay: 0.1 + i * 0.05, ease: EASE }}
                  className="relative flex gap-4"
                >
                  <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-solid font-display text-sm font-bold text-white">
                    {i + 1}
                  </span>
                  <div className="pt-0.5">
                    <p className="font-semibold text-ink">{s.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:text-[0.95rem]">
                      {s.text}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ol>
          </div>
        </Reveal>

        <Section icon={ShieldCheck} title="Posting rules" items={POSTING_RULES} tone="cobalt" />
        <Section icon={Ban} title="Not allowed" items={PROHIBITED} tone="red" />
        <Section icon={Handshake} title="Exchanging safely" items={SAFETY} tone="green" />
        <Section icon={Lock} title="Your privacy" items={PRIVACY} tone="amber" />

        <p className="px-2 text-xs leading-relaxed text-muted-foreground">
          SRMxchange is a student-built platform that connects students. Exchanges happen directly between students, and the platform isn&apos;t a party to them. Accounts and listings that break these rules may be removed without notice.
        </p>

        {/* Sentinel: when this scrolls into view, the user has reached the end */}
        <div ref={endRef} />

        <Reveal className="bezel">
          <div className="bezel-core space-y-5 p-6 sm:p-8">
            <label className={`flex items-start gap-3.5 text-sm leading-relaxed transition-colors duration-500 ease-spring ${reachedEnd ? 'cursor-pointer text-ink' : 'cursor-not-allowed text-muted-foreground opacity-60'}`}>
              <input
                type="checkbox"
                checked={agreed}
                disabled={!reachedEnd}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-md accent-cobalt"
              />
              <span>I have read the guide and agree to follow these rules and policies.</span>
            </label>
            <AnimatePresence initial={false}>
              {!reachedEnd && (
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="overflow-hidden text-xs text-muted-foreground"
                >
                  Scroll to the end of the guide to continue.
                </motion.p>
              )}
            </AnimatePresence>
            <Button
              onClick={handleContinue}
              disabled={!agreed}
              size="lg"
              className="group h-[3.25rem] w-full justify-between pl-7 pr-2.5 text-base"
            >
              {agreed ? (
                <>
                  Agree and continue to sign up
                  <span className="pill-arrow">
                    <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                  </span>
                </>
              ) : (
                'Agree and continue to sign up'
              )}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-cobalt hover:text-cobalt-deep">
                Sign in
              </Link>
            </p>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
