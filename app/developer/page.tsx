import Link from 'next/link'
import { ArrowLeft, Github, Linkedin, Mail } from 'lucide-react'

// Fill these in. Anything you leave empty ('') is hidden automatically.
const DEV = {
  name: 'Junaid Ejazz Ahmed',
  role: 'CSE · 2nd Year',
  bio: 'SRMxchange started as a hackathon project and grew into something I want students to actually use.',
  github: 'https://github.com/junaidE0x', // from your repo URL, check it's the one you want to show
  linkedin: '', // paste your LinkedIn URL
  email: 'ja6412@srmist.edu.in', // use a public-facing address you're happy to share
}

export default function DeveloperPage() {
  const links = [
    { href: DEV.github, label: 'GitHub', icon: Github },
    { href: DEV.linkedin, label: 'LinkedIn', icon: Linkedin },
    { href: DEV.email && `mailto:${DEV.email}`, label: 'Email', icon: Mail },
  ].filter((l) => l.href) // hide any link left blank

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="glass-strong rounded-3xl p-8 max-w-md w-full text-center space-y-5">
        {/* Initial-based avatar; swap for an <img> if you add a photo */}
        <div className="h-20 w-20 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center text-3xl font-bold text-white mx-auto">
          {DEV.name.charAt(0)}
        </div>

        <div>
          <h1 className="text-2xl font-bold">{DEV.name}</h1>
          <p className="text-sm text-muted-foreground mt-1">{DEV.role}</p>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed">{DEV.bio}</p>

        <div className="flex flex-wrap justify-center gap-3">
          {links.map(({ href, label, icon: Icon }) => (
            <a
              key={label}
              href={href as string}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm hover:border-violet-500/50 transition-colors"
            >
              <Icon className="h-4 w-4" /> {label}
            </a>
          ))}
        </div>

        <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
      </div>
    </div>
  )
}