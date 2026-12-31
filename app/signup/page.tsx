'use client';

import { signUp } from '@/lib/auth'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Mail, User, Hash, ArrowUpRight, Check, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/password-input';
import { LogoMark, Wordmark } from '@/components/logo';
import { EASE, SplitWords } from '@/components/motion';
import { hasAcceptedGuide } from '@/lib/guide';
import { normalizePhone, formatPhone } from '@/lib/phone';
import { supabase } from '@/lib/supabase';

const DEPARTMENTS = [
  'CSE','ECE','EEE','MECH','CIVIL','IT','AIDS','AIML','AERO','AUTO','BME','BT','CHE','EIE','MTR','CTECH','NWC','CINTEL','DSBS','GEN','FPE','NT','MATHS','PHY','CHEM','ENG','TAMIL','COM','ECO','CSAF','PSY','SOC','CA','VISCOM','JMC','MBA','LAW','MBBS','BDS','PHARMACY','NURSING','PHYSIOTHERAPY','OT','AHS','PUBLIC_HEALTH','HOTEL_MGMT'
];
const YEARS = ['1', '2', '3', '4', '5', '6'];

export default function SignupPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    regNo: '',
    phone: '',
    dept: '',
    year: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [resent, setResent] = useState(false);

  // Force users to read the guide before signing up
  useEffect(() => {
    if (!hasAcceptedGuide()) router.replace('/guide')
  }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (formData.password.length < 7) {
      setError('Password must be at least 7 characters.');
      return;
    }
    if (!formData.email.endsWith('@srmist.edu.in')) {
      setError('Only @srmist.edu.in email addresses are allowed.');
      return;
    }
    // '' (empty) and null (invalid) are both rejected
    if (!normalizePhone(formData.phone)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setLoading(true);

    const { error, needsConfirmation } = await signUp({
      email: formData.email,
      password: formData.password,
      name: formData.name,
      regNo: formData.regNo,
      dept: formData.dept,
      year: formData.year,
      phone: formData.phone,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    if (needsConfirmation) setShowConfirmation(true);
    else router.push('/dashboard');
  };

  const handleResend = async () => {
    const { error } = await supabase.auth.resend({ type: 'signup', email: formData.email });
    if (error) setError('Could not resend yet. Please wait a minute and try again.');
    else setResent(true);
  };

  if (showConfirmation) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 26, scale: reduce ? 1 : 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, ease: EASE }}
          className="w-full max-w-md"
        >
          <div className="bezel">
            <div className="bezel-core space-y-5 p-8 text-center sm:p-10">
              <motion.span
                initial={{ scale: 0.4, rotate: -12 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: 'spring', stiffness: 260, damping: 18 }}
                className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[color:var(--tint-books-bg)] text-cobalt"
              >
                <Mail strokeWidth={1.5} className="h-7 w-7" />
              </motion.span>
              <h2 className="font-display text-[2rem] font-extrabold leading-[1] tracking-[-0.04em] text-ink">
                Check your SRM email
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We sent a confirmation link to{' '}
                <span className="font-semibold text-ink">{formData.email}</span>. Click it to activate your account.
              </p>
              <p className="text-xs text-muted-foreground">
                Can&apos;t find it? Check your spam or junk folder.
              </p>
              {error && (
                <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}
              <Button
                variant="outline"
                onClick={handleResend}
                disabled={resent}
                className="h-12 w-full"
              >
                {resent ? (
                  <>
                    <Check strokeWidth={1.75} className="h-4 w-4 text-[color:var(--tint-skills-fg)]" />
                    Sent again. Check your inbox
                  </>
                ) : (
                  'Resend email'
                )}
              </Button>
              <Link
                href="/login"
                className="pill-raise block text-sm font-semibold text-cobalt hover:text-cobalt-deep"
              >
                Back to login
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] px-5 py-8 sm:px-10">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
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

      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.85, ease: EASE }}
        className="mx-auto mt-10 w-full max-w-xl"
      >
        <div className="mb-8 max-w-lg">
          <h1 className="font-display text-[clamp(2.6rem,6vw,4rem)] font-extrabold leading-[0.92] tracking-[-0.05em] text-ink">
            <SplitWords text="Join your campus." onMount delay={0.08} stagger={0.07} />
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Create an account with your SRM email. It takes a minute.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 30, scale: reduce ? 1 : 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.12, ease: EASE }}
        >
          <div className="bezel">
            <div className="bezel-core p-6 sm:p-9">
              <form onSubmit={handleSignup} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-ink">Full name</Label>
                  <div className="relative">
                    <User strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="name"
                      name="name"
                      placeholder="e.g. Aarav Sharma"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      className="!h-12 pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold text-ink">SRM email</Label>
                  <div className="relative">
                    <Mail strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="ab1234@srmist.edu.in"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      className="!h-12 pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="regNo" className="text-sm font-semibold text-ink">Registration number</Label>
                  <div className="relative">
                    <Hash strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="regNo"
                      name="regNo"
                      placeholder="RA2211003010123"
                      value={formData.regNo}
                      onChange={handleChange}
                      required
                      className="!h-12 pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-sm font-semibold text-ink">Mobile Number</Label>
                  <div className="relative">
                    <Phone strokeWidth={1.5} className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+91 98745 43210"
                      value={formData.phone}
                      onChange={handleChange}
                      onBlur={() => {
                        const n = normalizePhone(formData.phone);
                        if (n) setFormData(p => ({ ...p, phone: formatPhone(n) }));
                      }}
                      required
                      className="!h-12 pl-10"
                    />
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Your number is only shared when a request between you and another student is accepted. It is never shown publicly.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="dept" className="text-sm font-semibold text-ink">Department</Label>
                    <select
                      id="dept"
                      name="dept"
                      value={formData.dept}
                      onChange={handleChange}
                      required
                      className="field h-12"
                    >
                      <option value="" disabled>Select</option>
                      {DEPARTMENTS.map(d => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="year" className="text-sm font-semibold text-ink">Year</Label>
                    <select
                      id="year"
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      required
                      className="field h-12"
                    >
                      <option value="" disabled>Select</option>
                      {YEARS.map((y, index) => (
                        <option key={y} value={y}>{y}{['st', 'nd', 'rd', 'th', 'th', 'th'][index]} year</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-sm font-semibold text-ink">Password</Label>
                    <PasswordInput
                      id="password"
                      name="password"
                      placeholder="At least 7 characters"
                      value={formData.password}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                      className="!h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-sm font-semibold text-ink">Confirm password</Label>
                    <PasswordInput
                      id="confirmPassword"
                      name="confirmPassword"
                      placeholder="Repeat your password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      autoComplete="new-password"
                      required
                      className="!h-12"
                    />
                  </div>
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
                  {loading ? 'Creating account...' : 'Create account'}
                  <span className="pill-arrow">
                    <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                  </span>
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-cobalt hover:text-cobalt-deep">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
