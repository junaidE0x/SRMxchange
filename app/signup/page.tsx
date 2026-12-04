'use client';

import { signUp } from '@/lib/auth'
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { GraduationCap, ArrowLeft, Mail, User, Hash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PasswordInput } from '@/components/password-input';
import { hasAcceptedGuide } from '@/lib/guide';
import { supabase } from '@/lib/supabase';

const DEPARTMENTS = [
  'CSE',
  'ECE',
  'EEE',
  'MECH',
  'CIVIL',
  'IT',
  'AIDS',
  'AIML',
  'AERO',
  'AUTO',
  'BME',
  'BT',
  'CHE',
  'EIE',
  'MTR',
  'CTECH',
  'NWC',
  'CINTEL',
  'DSBS',
  'GEN',
  'FPE',
  'NT',
  'MATHS',
  'PHY',
  'CHEM',
  'ENG',
  'TAMIL',
  'COM',
  'ECO',
  'CSAF',
  'PSY',
  'SOC',
  'CA',
  'VISCOM',
  'JMC',
  'MBA',
  'LAW',
  'MBBS',
  'BDS',
  'PHARMACY',
  'NURSING',
  'PHYSIOTHERAPY',
  'OT',
  'AHS',
  'PUBLIC_HEALTH',
  'HOTEL_MGMT'
];
const YEARS = ['1', '2', '3', '4', '5', '6'];

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    regNo: '',
    dept: '',
    year: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [resent, setResent] = useState(false);

  // ✅ Force users to read the guide before signing up
  useEffect(() => {
    if (!hasAcceptedGuide()) router.replace('/guide')
  }, [router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Basic validation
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

    setLoading(true);

    const { error, needsConfirmation } = await signUp({
      email: formData.email,
      password: formData.password,
      name: formData.name,
      regNo: formData.regNo,
      dept: formData.dept,
      year: formData.year,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setLoading(false);
    // Confirmation on: show the "check your email" screen. Off: go straight in.
    if (needsConfirmation) setShowConfirmation(true);
    else router.push('/dashboard');
  };

  // Lets people request another email if the first one doesn't arrive
  const handleResend = async () => {
    const { error } = await supabase.auth.resend({ type: 'signup', email: formData.email });
    if (error) setError('Could not resend yet. Please wait a minute and try again.');
    else setResent(true);
  };

  if (showConfirmation) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="glass-strong rounded-3xl p-8 max-w-md w-full text-center space-y-4">
          <div className="h-16 w-16 rounded-full bg-violet-500/20 flex items-center justify-center mx-auto">
            <Mail className="h-8 w-8 text-violet-400" />
          </div>
          <h2 className="text-2xl font-bold">Check your SRM email</h2>
          <p className="text-sm text-muted-foreground">
            We sent a confirmation link to{' '}
            <span className="text-violet-400">{formData.email}</span>. Click it to activate your account.
          </p>
          <p className="text-xs text-muted-foreground">Can't find it? Check your spam or junk folder.</p>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button variant="outline" onClick={handleResend} disabled={resent} className="w-full">
            {resent ? 'Sent again. Check your inbox' : 'Resend email'}
          </Button>
          <Link href="/login" className="block text-sm text-violet-400 hover:text-violet-300">
            Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden py-12">
      {/* Animated blobs */}
      <motion.div
        animate={{ x: [0, 30, 0], y: [0, -20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-violet-600/20 blur-[100px]"
      />
      <motion.div
        animate={{ x: [0, -30, 0], y: [0, 30, 0] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-cyan-500/20 blur-[100px]"
      />

      <div className="absolute top-6 left-6">
        <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back home
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md"
      >
        <div className="glass-strong rounded-3xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="inline-flex h-14 w-14 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 items-center justify-center mb-4">
              <GraduationCap className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold">Create your account</h1>
            <p className="mt-2 text-sm text-muted-foreground">Join the SRM KTR exchange community</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  name="name"
                  placeholder="Aarav Sharma"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="pl-10 bg-white/[0.03] border-white/10 focus-visible:ring-violet-500/50"
                />
              </div>
            </div>

            {/* SRM Email */}
            <div className="space-y-2">
              <Label htmlFor="email">SRM Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="ab1234@srmist.edu.in"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="pl-10 bg-white/[0.03] border-white/10 focus-visible:ring-violet-500/50"
                />
              </div>
            </div>

            {/* Registration Number */}
            <div className="space-y-2">
              <Label htmlFor="regNo">Registration Number</Label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="regNo"
                  name="regNo"
                  placeholder="REGISTRATION NUMBER"
                  value={formData.regNo}
                  onChange={handleChange}
                  required
                  className="pl-10 bg-white/[0.03] border-white/10 focus-visible:ring-violet-500/50"
                />
              </div>
            </div>

            {/* Dept + Year side by side */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="dept">Department</Label>
                <select
                  id="dept"
                  name="dept"
                  value={formData.dept}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                >
                  <option value="" disabled className="bg-zinc-900 text-white">Select</option>
                  {DEPARTMENTS.map(d => (
                    <option key={d} value={d} className="bg-zinc-900 text-white">{d}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <select
                  id="year"
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                >
                  <option value="" disabled className="bg-zinc-900 text-white">Select</option>
                  {YEARS.map((y, index) => (
                    <option key={y} value={y} className="bg-zinc-900 text-white">{y}{['st', 'nd', 'rd', 'th', 'th', 'th'][index]} Year</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <PasswordInput
                id="password"
                name="password"
                placeholder="Min. 6 characters"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
                className="bg-white/[0.03] border-white/10 focus-visible:ring-violet-500/50"
              />
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <PasswordInput
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Repeat your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
                className="bg-white/[0.03] border-white/10 focus-visible:ring-violet-500/50"
              />
            </div>

            {/* Error */}
            {error && (
              <p className="text-sm text-red-400 text-center">{error}</p>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white rounded-xl py-2.5 transition-transform hover:scale-[1.02] shadow-lg shadow-violet-500/20"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="text-violet-400 hover:text-violet-300 transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}