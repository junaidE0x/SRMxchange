'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getCurrentUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { DashboardShell } from '@/components/dashboard-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { User, Shield, ArrowUpRight } from 'lucide-react';
import { normalizePhone, formatPhone } from '@/lib/phone';
import { StaggerItem, staggerParent } from '@/components/motion';

const YEARS = ['1', '2', '3', '4', '5', '6'];

export default function SettingsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [form, setForm] = useState({
    name: '',
    dept: '',
    year: '',
    phone: '',
    show_email: false,
    show_reg_no: false,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const { profile } = await getCurrentUser();
      if (profile) {
        setProfile(profile);
        setForm({
          name: profile.name ?? '',
          dept: profile.dept ?? '',
          year: profile.year ? String(profile.year) : '',
          phone: formatPhone(profile.phone),
          show_email: Boolean(profile.show_email),
          show_reg_no: Boolean(profile.show_reg_no),
        });
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    const phone = normalizePhone(form.phone);
    if (!phone) {
      toast.error('A valid 10-digit mobile number is required.');
      return;
    }

    setLoading(true);
    const [pub, priv] = await Promise.all([
      supabase.from('profiles')
        .update({ name: form.name, dept: form.dept, year: parseInt(form.year) })
        .eq('id', profile.id),
      supabase.from('profile_private')
        .update({
          phone,
          show_email: form.show_email,
          show_reg_no: form.show_reg_no,
        })
        .eq('id', profile.id),
    ]);

    if (pub.error || priv.error) {
      toast.error('Failed to save changes.');
    } else {
      setForm(p => ({ ...p, phone: formatPhone(phone) }));
      toast.success('Profile updated!');
    }
    setLoading(false);
  };

  return (
    <DashboardShell activeNav="settings">
      <div className="mb-9">
        <h1 className="font-display text-[clamp(2.4rem,5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
          Settings
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Manage your profile and decide what other students can see.
        </p>
      </div>

      <motion.div
        className="max-w-xl space-y-6"
        variants={staggerParent}
        initial="hidden"
        animate="show"
      >
        {/* Profile Section */}
        <StaggerItem>
          <section className="surface space-y-5 p-6 sm:p-7">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--tint-books-bg)] text-cobalt">
                <User strokeWidth={1.5} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold tracking-[-0.025em] text-ink">Profile</h2>
                <p className="text-xs text-muted-foreground">
                  Your public information
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-ink">Display name</Label>
              <Input value={profile?.name ?? ''} disabled />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-ink">Department</Label>
                <Input value={profile?.dept ?? ''} disabled />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-ink">Year</Label>
                <Input value={profile?.year ?? ''} disabled />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="settings-phone" className="text-sm font-semibold text-ink">Mobile Number (required)</Label>
              <Input
                id="settings-phone"
                value={form.phone}
                onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                onBlur={() => {
                  const n = normalizePhone(form.phone);
                  if (n) setForm(p => ({ ...p, phone: formatPhone(n) }));
                }}
                placeholder="+91 98745 43210"
                inputMode="tel"
              />
              <p className="text-xs leading-relaxed text-muted-foreground">
                Shared with another student only when a request between you is accepted. Required so people can contact you.
              </p>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-ink">Registration number</Label>
              <Input value={profile?.reg_no ?? ''} disabled />
              <p className="text-xs text-muted-foreground">
                You cannot change this.
              </p>
            </div>
          </section>
        </StaggerItem>

        {/* Privacy Section */}
        <StaggerItem>
          <section className="surface space-y-6 p-6 sm:p-7">
            <div className="flex items-center gap-3.5">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--tint-skills-bg)] text-[color:var(--tint-skills-fg)]">
                <Shield strokeWidth={1.5} className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-xl font-bold tracking-[-0.025em] text-ink">Privacy</h2>
                <p className="text-xs text-muted-foreground">
                  Control what others see about you
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {[
                {
                  key: 'show_email',
                  label: 'Show SRM email',
                  description: 'Visible on your listing detail page'
                },
                {
                  key: 'show_reg_no',
                  label: 'Show registration number',
                  description: 'Visible on your public profile'
                },
              ].map(({ key, label, description }) => {
                const on = Boolean(form[key as keyof typeof form]);
                return (
                  <div key={key} className="flex items-center justify-between gap-5">
                    <div>
                      <p className="text-sm font-semibold text-ink">{label}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      aria-label={label}
                      onClick={() => setForm(p => ({ ...p, [key]: !p[key as keyof typeof p] }))}
                      className={`no-raise relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-500 ease-spring ${
                        on ? 'bg-cobalt' : 'bg-ink/15'
                      }`}
                    >
                      <motion.span
                        animate={{ x: on ? 24 : 4 }}
                        transition={{ type: 'spring', stiffness: 620, damping: 34, mass: 0.6 }}
                        className="inline-block h-5 w-5 rounded-full bg-paper shadow-[0_4px_10px_-4px_rgba(14,22,38,0.5)]"
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            <p className="border-t border-ink/5 pt-5 text-xs leading-relaxed text-muted-foreground">
              Your mobile number is never shown publicly. It is shared only
              when a request between you and another student is accepted. Your
              email and registration number are shared only if you turn them on.
            </p>
          </section>
        </StaggerItem>

        <StaggerItem>
          <Button
            onClick={handleSave}
            disabled={loading}
            size="lg"
            className="group h-[3.25rem] w-full justify-between pl-7 pr-2.5 text-base"
          >
            {loading ? 'Saving...' : 'Save changes'}
            <span className="pill-arrow">
              <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
            </span>
          </Button>
        </StaggerItem>
      </motion.div>
    </DashboardShell>
  );
}
