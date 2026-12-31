'use client';

import { signIn } from '@/lib/auth'
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/password-input';
import { LogoMark, Wordmark } from '@/components/logo';
import { EASE, SplitWords } from '@/components/motion';

export default function LoginPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { error } = await signIn({ email, password });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push('/dashboard');
  };

  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-[0.9fr_1.1fr]">
      {/* Editorial side */}
      <aside className="relative hidden overflow-hidden bg-solid p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div
          className="animate-float-soft pointer-events-none absolute -bottom-32 -left-24 h-[28rem] w-[28rem] rounded-full [animation-duration:12s]"
          style={{
            background:
              'radial-gradient(circle, rgba(38,56,232,0.6) 0%, transparent 68%)',
          }}
        />
        <div
          className="animate-float-soft pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full [animation-delay:-4s] [animation-duration:15s]"
          style={{
            background:
              'radial-gradient(circle, rgba(255,176,33,0.28) 0%, transparent 68%)',
          }}
        />

        <Link href="/" className="relative flex w-fit items-center gap-3">
          <LogoMark className="bg-paper text-ink" />
          <span className="font-display text-[1.2rem] font-extrabold tracking-[-0.035em] text-white">
            SRM<span className="text-marigold">xchange</span>
          </span>
        </Link>

        <div className="relative">
          <h2 className="max-w-md font-display text-[clamp(2.8rem,4.4vw,4.25rem)] font-extrabold leading-[0.9] tracking-[-0.05em]">
            <SplitWords text={'Welcome back\nto campus.'} onMount delay={0.25} stagger={0.07} />
          </h2>
          <motion.p
            initial={{ opacity: 0, y: reduce ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.75, ease: EASE }}
            className="mt-6 max-w-sm text-base leading-relaxed text-white/60"
          >
            Sign in to browse, save and post listings with other SRM
            Kattankulathur students.
          </motion.p>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.95, ease: EASE }}
          className="relative text-xs text-white/40"
        >
          Built only for @srmist.edu.in accounts.
        </motion.p>
      </aside>

      {/* Form side */}
      <div className="relative flex flex-col px-5 py-8 sm:px-10">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 lg:hidden">
            <LogoMark />
            <Wordmark />
          </Link>
          <Link
            href="/"
            className="pill pill-ghost group ml-auto h-10 pl-3 pr-4 text-sm"
          >
            <span className="pill-arrow !h-7 !w-7">
              <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
            </span>
            Back home
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center py-10">
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 28, scale: reduce ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.08, ease: EASE }}
            className="w-full max-w-md"
          >
            <div className="bezel">
              <div className="bezel-core p-7 sm:p-9">
                <h1 className="font-display text-[2.2rem] font-extrabold leading-[1] tracking-[-0.04em] text-ink">
                  Sign in
                </h1>
                <p className="mt-3 text-sm text-muted-foreground">
                  Use your SRM email and password.
                </p>

                <form onSubmit={handleLogin} className="mt-8 space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-sm font-semibold text-ink">
                      SRM email
                    </Label>
                    <div className="relative">
                      <Mail
                        strokeWidth={1.5}
                        className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                      />
                      <Input
                        id="email"
                        type="email"
                        placeholder="yourname@srmist.edu.in"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        className="!h-12 pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-semibold text-ink">
                      Password
                    </Label>
                    <PasswordInput
                      id="password"
                      placeholder="Your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                      required
                      className="!h-12"
                    />
                  </div>

                  <AnimatePresence initial={false}>
                    {error && (
                      <motion.p
                        role="alert"
                        initial={{ opacity: 0, y: -6, height: 0 }}
                        animate={{ opacity: 1, y: 0, height: 'auto' }}
                        exit={{ opacity: 0, y: -6, height: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <span className="block rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                          {error}
                        </span>
                      </motion.p>
                    )}
                  </AnimatePresence>

                  <Button
                    type="submit"
                    disabled={loading}
                    size="lg"
                    className="group h-[3.25rem] w-full justify-between pl-7 pr-2.5 text-base"
                  >
                    {loading ? 'Signing in...' : 'Sign in'}
                    <span className="pill-arrow">
                      <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                    </span>
                  </Button>
                </form>

                <div className="mt-7 space-y-2 border-t border-ink/5 pt-6 text-center text-xs text-muted-foreground">
                  <p>Only SRM KTR students can access SRMxchange.</p>
                  <p className="text-sm">
                    New here?{' '}
                    <Link
                      href="/guide"
                      className="font-semibold text-cobalt transition-colors duration-500 ease-spring hover:text-cobalt-deep"
                    >
                      Read the guide and sign up
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
