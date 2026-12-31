'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { getCurrentUser } from '@/lib/auth';
import { toggleSaved } from '@/lib/listings';
import { DashboardShell } from '@/components/dashboard-shell';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowUpRight, Bookmark, Check, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { getDetailImage } from '@/lib/images';
import { EASE, Reveal } from '@/components/motion';

const categoryTint: Record<string, { bg: string; fg: string }> = {
  books: { bg: 'var(--tint-books-bg)', fg: 'var(--tint-books-fg)' },
  Books: { bg: 'var(--tint-books-bg)', fg: 'var(--tint-books-fg)' },
  electronics: { bg: 'var(--tint-electronics-bg)', fg: 'var(--tint-electronics-fg)' },
  Electronics: { bg: 'var(--tint-electronics-bg)', fg: 'var(--tint-electronics-fg)' },
  notes: { bg: 'var(--tint-notes-bg)', fg: 'var(--tint-notes-fg)' },
  Notes: { bg: 'var(--tint-notes-bg)', fg: 'var(--tint-notes-fg)' },
  'Notes & Study Material': { bg: 'var(--tint-notes-bg)', fg: 'var(--tint-notes-fg)' },
  skills: { bg: 'var(--tint-skills-bg)', fg: 'var(--tint-skills-fg)' },
  Skills: { bg: 'var(--tint-skills-bg)', fg: 'var(--tint-skills-fg)' },
  tickets: { bg: 'var(--tint-tickets-bg)', fg: 'var(--tint-tickets-fg)' },
  Tickets: { bg: 'var(--tint-tickets-bg)', fg: 'var(--tint-tickets-fg)' },
  giveaways: { bg: 'var(--tint-giveaways-bg)', fg: 'var(--tint-giveaways-fg)' },
  Giveaways: { bg: 'var(--tint-giveaways-bg)', fg: 'var(--tint-giveaways-fg)' },
};

const categoryLabels: Record<string, string> = {
  books: 'Books',
  electronics: 'Electronics',
  notes: 'Notes & Study Material',
  skills: 'Skills',
  tickets: 'Event Tickets',
  giveaways: 'Giveaways',
};

const prettyCategory = (value?: string) => {
  if (!value) return 'Listing';
  return categoryLabels[value.toLowerCase()] ?? value;
};

function DetailSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10" aria-hidden="true">
      <div className="bezel h-fit">
        <div className="bezel-core min-h-[300px] animate-pulse bg-paper-2 sm:min-h-[440px]" />
      </div>
      <div className="space-y-5 pt-2">
        <div className="flex gap-2">
          <span className="h-6 w-20 animate-pulse rounded-full bg-paper-2" />
          <span className="h-6 w-16 animate-pulse rounded-full bg-paper-2" />
        </div>
        <div className="h-12 w-11/12 animate-pulse rounded-2xl bg-paper-2" />
        <div className="h-10 w-28 animate-pulse rounded-2xl bg-paper-2" />
        <div className="space-y-2.5 pt-2">
          <div className="h-4 w-full animate-pulse rounded-full bg-paper-2" />
          <div className="h-4 w-10/12 animate-pulse rounded-full bg-paper-2" />
        </div>
        <div className="h-20 w-full animate-pulse rounded-[1.5rem] bg-paper-2" />
        <div className="h-14 w-full animate-pulse rounded-full bg-paper-2" />
      </div>
    </div>
  );
}

export default function ListingDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const reduce = useReducedMotion();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!id) return;
      const { user } = await getCurrentUser();
      if (user) {
        setCurrentUserId(user.id);
        const { data: savedRow } = await supabase
          .from('saved')
          .select('id')
          .eq('user_id', user.id)
          .eq('listing_id', id)
          .maybeSingle();
        if (savedRow) setIsSaved(true);
      }

      const { data, error } = await supabase
        .from('listings')
        .select(`*, profiles(name, dept, year)`)
        .eq('id', id)
        .single();

      if (error || !data) {
        setLoading(false);
        return;
      }

      setListing(data);
      setLoading(false);
    }
    load();
  }, [id]);

  const handleToggleSave = async () => {
    if (!currentUserId || !listing) {
      toast.error('Please log in to save listings.');
      return;
    }
    const { saved, error } = await toggleSaved(currentUserId, listing.id);
    if (error) {
      toast.error('Failed to update saved listing.');
      return;
    }
    setIsSaved(saved);
    toast.success(saved ? 'Listing saved!' : 'Removed from saved.');
  };

  const handleRequest = async () => {
    if (!currentUserId || !listing) return;
    setRequesting(true);

    const { error } = await supabase.from('requests').insert({
      listing_id: listing.id,
      from_user: currentUserId,
      to_user: listing.posted_by,
      status: 'pending',
    });

    if (error) {
      toast.error(
        error.code === '42501' ? 'Add your mobile number in Settings before sending requests.'
        : error.code === '23505' ? 'You have already requested this listing.'
        : 'Failed to send request.'
      );
    } else {
      toast.success(`Request sent! ${listing.profiles?.name || 'Student'} will be notified.`);
    }
    setRequesting(false);
  };

  if (loading) {
    return (
      <DashboardShell activeNav="browse">
        <DetailSkeleton />
      </DashboardShell>
    );
  }

  if (!listing) {
    return (
      <DashboardShell activeNav="browse">
        <div className="surface px-6 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <p className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">
              This listing is gone.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              It may have been removed by the owner.
            </p>
            <Link href="/dashboard">
              <Button variant="outline" className="mt-6">
                Back to browse
              </Button>
            </Link>
          </motion.div>
        </div>
      </DashboardShell>
    );
  }

  const poster = listing.profiles;
  const tint = categoryTint[listing.category] ?? { bg: 'var(--tint-books-bg)', fg: 'var(--tint-books-fg)' };
  const isOwner = currentUserId === listing.posted_by;
  const imageSrc = listing.image_url ? getDetailImage(listing.image_url) : undefined;
  const posterInitials =
    poster?.name
      ?.split(' ')
      .filter(Boolean)
      .map((n: string) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?';

  const priceNode =
    listing.type === 'paid' && listing.price ? (
      <p className="font-display text-5xl font-extrabold tracking-[-0.045em] text-ink">
        ₹{listing.price}
      </p>
    ) : listing.type === 'free' ? (
      <p className="font-display text-5xl font-extrabold tracking-[-0.045em] text-ink">
        Free
      </p>
    ) : (
      <p className="font-display text-5xl font-extrabold tracking-[-0.045em] text-ink">
        Exchange
      </p>
    );

  const stagger = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
  };
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
  };

  return (
    <DashboardShell activeNav="browse">
      {/* Top bar */}
      <div className="mb-7 flex items-center justify-between">
        <button
          onClick={() => router.back()}
          className="pill pill-ghost group h-10 pl-3 pr-4 text-sm"
        >
          <span className="pill-arrow !h-7 !w-7">
            <ArrowLeft strokeWidth={1.5} className="h-4 w-4" />
          </span>
          Back
        </button>

        <button
          onClick={handleToggleSave}
          className={`pill h-10 pl-4 pr-4 text-sm ${
            isSaved ? 'pill-ink' : 'pill-ghost'
          }`}
          aria-pressed={isSaved}
        >
          <motion.span
            key={isSaved ? 'on' : 'off'}
            initial={{ scale: 0.6, y: -2 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 18, mass: 0.5 }}
            className="grid place-items-center"
          >
            <Bookmark
              strokeWidth={1.5}
              className={`h-4 w-4 ${isSaved ? 'fill-marigold text-marigold' : ''}`}
            />
          </motion.span>
          {isSaved ? 'Saved' : 'Save'}
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
        {/* Visual */}
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 20, scale: reduce ? 1 : 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="bezel h-fit"
        >
          <div
            className="bezel-core relative flex min-h-[300px] items-center justify-center overflow-hidden sm:min-h-[440px]"
            style={{ backgroundColor: tint.bg }}
          >
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={listing.title}
                className="h-full w-full object-contain"
              />
            ) : (
              <>
                <span
                  className="font-display text-[10rem] font-extrabold leading-none opacity-[0.2] sm:text-[15rem]"
                  style={{ color: tint.fg }}
                >
                  {listing.title?.charAt(0).toUpperCase()}
                </span>
                <span
                  className="absolute bottom-6 left-6 tag"
                  style={{ backgroundColor: tint.bg, color: tint.fg }}
                >
                  {prettyCategory(listing.category)}
                </span>
              </>
            )}
          </div>
        </motion.div>

        {/* Details */}
        <motion.div
          className="lg:pt-2"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={item} className="flex flex-wrap items-center gap-2">
            <span
              className="tag"
              style={{ backgroundColor: tint.bg, color: tint.fg }}
            >
              {prettyCategory(listing.category)}
            </span>
            <span className="tag bg-ink/[0.055] capitalize text-ink">
              {listing.type}
            </span>
            {listing.status === 'under_review' && (
              <span className="tag bg-[color:var(--tint-notes-bg)] text-[color:var(--tint-notes-fg)]">Under review</span>
            )}
          </motion.div>

          <motion.h1
            variants={item}
            className="mt-5 font-display text-[clamp(2.2rem,4.4vw,3.6rem)] font-extrabold leading-[0.98] tracking-[-0.04em] text-ink"
          >
            {listing.title}
          </motion.h1>

          <motion.div variants={item} className="mt-5">{priceNode}</motion.div>

          {listing.description && (
            <motion.p
              variants={item}
              className="mt-6 max-w-xl text-base leading-relaxed text-ink/75 sm:text-lg"
            >
              {listing.description}
            </motion.p>
          )}

          {/* Posted by */}
          <motion.div
            variants={item}
            className="mt-8 flex items-center gap-3.5 rounded-[1.5rem] bg-paper/75 p-4 shadow-[inset_0_0_0_1px_rgba(14,22,38,0.06)]"
          >
            <span
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-bold"
              style={{ backgroundColor: tint.bg, color: tint.fg }}
            >
              {posterInitials}
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-ink">{poster?.name ?? 'Unknown student'}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {[poster?.dept, poster?.year ? `Year ${poster.year}` : '']
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-[color:var(--tint-skills-bg)] px-3 py-1.5 text-[0.7rem] font-semibold text-[color:var(--tint-skills-fg)]">
              <Check strokeWidth={2} className="h-3 w-3" />
              SRM verified
            </span>
          </motion.div>

          {/* CTA */}
          {!isOwner && (
            <motion.div variants={item}>
              <Button
                onClick={handleRequest}
                disabled={requesting}
                size="lg"
                className="group mt-6 h-14 w-full justify-between pl-7 pr-2.5 text-base"
              >
                {requesting ? 'Sending request...' : 'Request to connect'}
                <span className="pill-arrow">
                  {requesting ? (
                    <Loader2 strokeWidth={1.5} className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
                  )}
                </span>
              </Button>
            </motion.div>
          )}

          {isOwner && (
            <motion.div variants={item}>
              <p className="mt-6 rounded-full bg-ink/[0.045] px-5 py-3.5 text-center text-sm text-muted-foreground">
                This is your listing.
              </p>
            </motion.div>
          )}

          <motion.p variants={item} className="mt-5 text-xs text-muted-foreground">
            Posted{' '}
            {listing.created_at
              ? new Date(listing.created_at).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })
              : 'recently'}
          </motion.p>
        </motion.div>
      </div>
    </DashboardShell>
  );
}
