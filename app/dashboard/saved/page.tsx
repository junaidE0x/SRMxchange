'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { getCurrentUser } from '@/lib/auth';
import { getSavedListings } from '@/lib/listings';
import { DashboardShell } from '@/components/dashboard-shell';
import { ListingCard } from '@/components/listing-card';
import { useSearch } from '@/components/search-context';
import { toast } from 'sonner';
import { Bookmark } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Reveal } from '@/components/motion';

function unwrapListing(row: any) {
  const nested = row?.listings ?? row?.listing;
  if (Array.isArray(nested)) return nested[0] ?? null;
  return nested ?? null;
}

export default function SavedPage() {
  const router = useRouter();
  const { query } = useSearch();
  const [saved, setSaved] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const { user } = await getCurrentUser();
        if (!user) {
          router.push('/login');
          return;
        }

        const { data, error } = await getSavedListings(user.id);
        if (error) {
          console.error('Failed to fetch saved listings:', error);
          toast.error('Could not load saved listings.');
          setSaved([]);
        } else {
          setSaved(data || []);
        }
      } catch (err) {
        console.error('Failed to fetch saved listings:', err);
        toast.error('Could not load saved listings.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  const unsave = async (savedId: string) => {
    const { error } = await supabase.from('saved').delete().eq('id', savedId);
    if (!error) {
      setSaved((prev) => prev.filter((s) => s.id !== savedId));
      toast.success('Removed from saved.');
    } else {
      toast.error('Failed to remove from saved.');
    }
  };

  const validSaved = saved
    .map((s) => ({ ...s, listings: unwrapListing(s) }))
    .filter((s) => s && s.listings);

  const q = query.trim().toLowerCase();
  const visibleSaved = validSaved.filter(
    (s) =>
      !q ||
      s.listings?.title?.toLowerCase().includes(q) ||
      s.listings?.profiles?.name?.toLowerCase().includes(q) ||
      s.listings?.student?.name?.toLowerCase().includes(q)
  );

  return (
    <DashboardShell activeNav="saved">
      <div className="mb-8">
        <h1 className="font-display text-[clamp(2.4rem,5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
          Saved
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {loading
            ? 'Loading saved listings...'
            : q
              ? `${visibleSaved.length} of ${validSaved.length} bookmarked`
              : `${validSaved.length} ${validSaved.length === 1 ? 'listing' : 'listings'} bookmarked`}
        </p>
      </div>

      {loading ? (
        <div className="surface px-6 py-20 text-center text-muted-foreground">
          Loading saved listings...
        </div>
      ) : validSaved.length === 0 ? (
        <Reveal className="surface mx-auto max-w-md px-6 py-16 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-paper-2 text-muted-foreground">
            <Bookmark strokeWidth={1.5} className="h-6 w-6" />
          </span>
          <p className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-ink">
            Nothing saved yet
          </p>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
            Tap the bookmark icon on any listing to keep it here for later.
          </p>
          <Link href="/dashboard">
            <Button className="mt-6 h-11 px-6">Explore listings</Button>
          </Link>
        </Reveal>
      ) : visibleSaved.length === 0 ? (
        <div className="surface px-6 py-20 text-center">
          <p className="font-display text-xl font-bold tracking-[-0.02em] text-ink">
            No saved listings match your search.
          </p>
        </div>
      ) : (
        <motion.div
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06 } } }}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleSaved.map((s, i) => (
              <ListingCard
                key={s.id}
                listing={s.listings}
                index={i}
                variant="saved"
                exitAnimation
                onUnsave={() => unsave(s.id)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </DashboardShell>
  );
}
