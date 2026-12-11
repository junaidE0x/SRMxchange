'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ArrowRight, BookOpen, ShieldCheck, Ban, Handshake, Lock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { acceptGuide } from '@/lib/guide'

// ---- Edit the content here ----
const HOW_TO = [
  { title: 'Create your account', text: 'Sign up with your @srmist.edu.in email. This keeps SRMxchange limited to SRM students.' },
  { title: 'Post a listing', text: 'Add a clear title, the right category, an honest description and, if you like, a photo. Mark it as Free, Exchange or Paid.' },
  { title: 'Browse and request', text: 'Filter by category, search, and tap "Request to Connect" on anything you want.' },
  { title: 'Connect safely', text: 'When the owner accepts your request, contact details they chose to share are revealed. Arrange the exchange from there.' },
  { title: 'NOTE', text: 'After the first signup/login, you may click "Browse Listings" to login to your account and view the listings without signing up again.' }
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
  'Your phone number and email are never shown publicly. They are revealed only to a student whose request you accept, and only if you turned sharing on in Settings.',
  'Your name, department and year appear on your listings.',
  'You can change what you share, or delete your listings, at any time.',
]

function Section({ icon: Icon, title, items, tone = 'violet' }: {
  icon: any; title: string; items: string[]; tone?: 'violet' | 'red' | 'cyan'
}) {
  const tones = {
    violet: 'bg-violet-500/20 text-violet-400',
    red: 'bg-red-500/20 text-red-400',
    cyan: 'bg-cyan-500/20 text-cyan-400',
  }
  return (
    <section className="glass-strong rounded-2xl p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </div>
        <h2 className="text-lg font-semibold">{title}</h2>
      </div>
      <ul className="space-y-2.5 text-sm text-muted-foreground leading-relaxed list-disc pl-5">
        {items.map((t) => <li key={t}>{t}</li>)}
      </ul>
    </section>
  )
}

export default function GuidePage() {
  const router = useRouter()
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
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="max-w-3xl mx-auto space-y-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>

        <header>
          <h1 className="text-3xl sm:text-4xl font-bold">Welcome to <span className="gradient-text">SRMxchange</span></h1>
          <p className="mt-3 text-muted-foreground">
            A quick guide to how it works and the rules that keep it safe for everyone. Please read it through before you sign up.
          </p>
        </header>

        {/* How to use */}
        <section className="glass-strong rounded-2xl p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-9 w-9 rounded-lg bg-violet-500/20 text-violet-400 flex items-center justify-center">
              <BookOpen className="h-4 w-4" />
            </div>
            <h2 className="text-lg font-semibold">How to use SRMxchange</h2>
          </div>
          <ol className="space-y-4">
            {HOW_TO.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-white text-xs font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <Section icon={ShieldCheck} title="Posting rules" items={POSTING_RULES} />
        <Section icon={Ban} title="Not allowed" items={PROHIBITED} tone="red" />
        <Section icon={Handshake} title="Exchanging safely" items={SAFETY} tone="cyan" />
        <Section icon={Lock} title="Your privacy" items={PRIVACY} />

        <p className="text-xs text-muted-foreground leading-relaxed">
          SRMxchange is a student-built platform that connects students. Exchanges happen directly between students, and the platform isn't a party to them. Accounts and listings that break these rules may be removed without notice.
        </p>

        {/* Sentinel: when this scrolls into view, the user has reached the end */}
        <div ref={endRef} />

        <div className="glass-strong rounded-2xl p-6 space-y-4">
          <label className={`flex items-start gap-3 text-sm ${reachedEnd ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}>
            <input
              type="checkbox"
              checked={agreed}
              disabled={!reachedEnd}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-violet-500"
            />
            <span>I have read the guide and agree to follow these rules and policies.</span>
          </label>
          {!reachedEnd && (
            <p className="text-xs text-muted-foreground">Scroll to the end of the guide to continue.</p>
          )}
          <Button
            onClick={handleContinue}
            disabled={!agreed}
            className="w-full bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white rounded-xl py-3 disabled:opacity-50"
          >
            Agree &amp; continue to sign up <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-violet-400 hover:text-violet-300">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}