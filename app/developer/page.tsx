'use client'

import Link from 'next/link'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, Github, Linkedin, Mail } from 'lucide-react'
import { EASE, Reveal, SplitWords, staggerItem } from '@/components/motion'

// Fill these in. Anything you leave empty ('') is hidden automatically.
const DEV = {
  name: 'Junaid Ejazz Ahmed',
  role: 'NWC · 2nd Year',
  bio: 'SRMxchange started as a hackathon project and grew into something I want students to actually use.',
  github: 'https://github.com/junaidE0x', // from your repo URL, check it's the one you want to show
  linkedin: '', // paste your LinkedIn URL
  email: 'ja6412@srmist.edu.in', // use a public-facing address you're happy to share
}

export default function DeveloperPage() {
  const reduce = useReducedMotion()
  const links = [
    { href: DEV.github, label: 'GitHub', icon: Github },
    { href: DEV.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: DEV.email && `mailto:${DEV.email}`, label: 'Email', icon: Mail },
  ].filter((l) => l.href) // hide any link left blank

  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-5 py-12">
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 26, scale: reduce ? 1 : 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: EASE }}
        className="w-full max-w-lg"
      >
        <div className="bezel">
          <div className="bezel-core p-8 sm:p-10">
            <div className="flex items-start justify-between gap-6">
              <motion.span
                initial={{ scale: 0.5, rotate: -10, opacity: 0 }}
                animate={{ scale: 1, rotate: 0, opacity: 1 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 240, damping: 18, mass: 0.7 }}
                className="grid h-20 w-20 shrink-0 place-items-center rounded-[1.5rem] bg-solid font-display text-4xl font-extrabold text-marigold shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"
              >
                {DEV.name.charAt(0)}
              </motion.span>
              <Link href="/" className="pill pill-ghost group h-10 pl-3 pr-4 text-sm">
                <span className="pill-arrow !h-7 !w-7">
                  <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
                </span>
                Back home
              </Link>
            </div>

            <h1 className="mt-8 font-display text-[clamp(2.2rem,5vw,3.25rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
              <SplitWords text={DEV.name} onMount delay={0.15} stagger={0.06} />
            </h1>
            <Reveal delay={0.35} y={12}>
              <p className="mt-2 text-sm font-medium text-muted-foreground">{DEV.role}</p>
            </Reveal>

            <Reveal delay={0.42} y={14}>
              <p className="mt-6 text-base leading-relaxed text-ink/75">{DEV.bio}</p>
            </Reveal>

            <motion.div
              className="mt-8 flex flex-wrap gap-2.5"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.5 } } }}
            >
              {links.map(({ href, label, icon: Icon }) => (
                <motion.a
                  key={label}
                  variants={staggerItem}
                  href={href as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pill pill-ghost group h-11 pl-4 pr-2 text-sm"
                >
                  <Icon strokeWidth={1.5} className="h-4 w-4" />
                  {label}
                </motion.a>
              ))}
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
