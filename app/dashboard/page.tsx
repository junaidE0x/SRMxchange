'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Sun, Moon, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth';
import { getListings } from '@/lib/listings';
import { supabase } from '@/lib/supabase';
import type { CategoryId } from '@/lib/mock-data';
import { ListingCard } from '@/components/listing-card';
import { PostListingModal } from '@/components/post-listing-modal';
import { DashboardShell } from '@/components/dashboard-shell';
import { useSearch } from '@/components/search-context';
import { EASE, SPRING_UI, Reveal } from '@/components/motion';

const filterChips: { id: 'all' | CategoryId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'books', label: 'Books' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'notes', label: 'Notes' },
  { id: 'skills', label: 'Skills' },
  { id: 'tickets', label: 'Tickets' },
  { id: 'giveaways', label: 'Giveaways' },
];

export default function DashboardPage() {
  const router = useRouter();
  const { query } = useSearch();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<any[]>([]);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [modalOpen, setModalOpen] = useState(false);

  async function loadListings(category: string) {
    const { data, error } = await getListings(category);
    if (!error && data) setListings(data);
  }

  async function loadSavedIds(userId: string) {
    try {
      const { data, error } = await supabase
        .from('saved')
        .select('listing_id')
        .eq('user_id', userId);
      if (!error && data) {
        setSavedIds(new Set(data.map((row: any) => String(row.listing_id))));
      }
    } catch (e) {
      console.error('Error loading saved IDs:', e);
    }
  }

  useEffect(() => {
    async function loadData() {
      try {
        const { user, profile } = await getCurrentUser();

        if (!user) {
          router.push('/login');
          return;
        }

        setProfile(profile);
        await Promise.all([
          loadListings(activeCategory),
          loadSavedIds(user.id)
        ]);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  const handleCategoryClick = (catId: string) => {
    if (catId === activeCategory) return;
    setActiveCategory(catId);
    loadListings(catId);
  };

  const filtered = listings.filter((l) => {
    const studentName = l.student?.name || l.profiles?.name || '';
    const searchMatch =
      !query ||
      l.title?.toLowerCase().includes(query.toLowerCase()) ||
      studentName.toLowerCase().includes(query.toLowerCase());
    return searchMatch;
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    if (hour < 21) return 'Good evening';
    return 'Good night';
  };

  const yearText = profile?.year
    ? `${profile.year}${['1', 1].includes(profile.year) ? 'st' : ['2', 2].includes(profile.year) ? 'nd' : ['3', 3].includes(profile.year) ? 'rd' : 'th'} year`
    : '';
  const profileMeta = [profile?.dept, yearText, profile?.reg_no].filter(Boolean).join(', ');

  return (
    <DashboardShell activeNav="browse">
      {/* Greeting */}
      <div className="mb-9 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
            {new Date().getHours() < 21 ? (
              <Sun strokeWidth={1.5} className="h-4 w-4 text-amber-500" />
            ) : (
              <Moon strokeWidth={1.5} className="h-4 w-4 text-cobalt" />
            )}
            {getGreeting()}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.4rem,5vw,3.75rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
            {profile?.name ?? 'Loading...'}
          </h1>
          {profileMeta && (
            <p className="mt-3 text-sm text-muted-foreground">{profileMeta}</p>
          )}
        </div>

        <Reveal delay={0.1} y={14} className="shrink-0 self-start sm:self-auto">
          <Button
            onClick={() => setModalOpen(true)}
            className="group h-12 pl-5 pr-2 text-sm"
          >
            <Plus strokeWidth={1.75} className="h-4 w-4" />
            Post a listing
            <span className="pill-arrow">
              <ArrowUpRight strokeWidth={1.5} className="h-4 w-4" />
            </span>
          </Button>
        </Reveal>
      </div>

      {/* Only appears for accounts that predate the required-number rule */}
      {profile && !profile.phone && (
        <Link
          href="/dashboard/settings"
          className="mb-6 block rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm font-medium text-amber-800 transition-colors hover:bg-amber-500/15 dark:text-amber-200"
        >
          Add your mobile number in Settings so other students can contact you once a request is accepted →
        </Link>
      )}

      {/* Category chips with a sliding ink pill */}
      <div className="scrollbar-hide -mx-1 mb-7 overflow-x-auto px-1 pb-2">
        <div
          role="tablist"
          aria-label="Filter listings by category"
          className="inline-flex items-center gap-1 rounded-full bg-paper/70 p-1.5 shadow-[inset_0_0_0_1px_rgba(14,22,38,0.055)]"
        >
          {filterChips.map((chip) => {
            const active = activeCategory === chip.id;
            return (
              <button
                key={chip.id}
                role="tab"
                aria-selected={active}
                onClick={() => handleCategoryClick(chip.id)}
                className={`no-raise relative shrink-0 rounded-full px-4 py-2 text-[0.8125rem] font-semibold transition-colors duration-300 ease-spring active:scale-[0.97] ${
                  active ? 'text-white' : 'text-muted-foreground hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="filter-pill"
                    className="absolute inset-0 rounded-full bg-solid shadow-[0_14px_26px_-16px_rgba(14,22,38,0.7)]"
                    transition={SPRING_UI}
                  />
                )}
                <span className="relative">{chip.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Listings grid with stagger exit/enter */}
      <AnimatePresence mode="wait">
        {filtered.length > 0 ? (
          <motion.div
            key={activeCategory}
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.055 } },
              exit: { opacity: 0, y: -8, transition: { duration: 0.22, ease: EASE } },
            }}
            initial="hidden"
            animate="show"
            exit="exit"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3"
          >
            {filtered.map((listing, i) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                index={i}
                isSaved={savedIds.has(String(listing.id))}
                onSaveToggle={(saved) => {
                  setSavedIds((prev) => {
                    const next = new Set(prev);
                    if (saved) next.add(String(listing.id));
                    else next.delete(String(listing.id));
                    return next;
                  });
                }}
              />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="surface px-6 py-20 text-center"
          >
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-paper-2 text-muted-foreground">
              <Search strokeWidth={1.5} className="h-6 w-6" />
            </span>
            <p className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-ink">
              {loading ? 'Loading listings...' : 'Nothing here yet.'}
            </p>
            {!loading && (
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
                Try another category, or post the first listing yourself.
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating action button (mobile) */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 20, mass: 0.7 }}
        onClick={() => setModalOpen(true)}
        aria-label="Post a listing"
        className="fixed bottom-24 right-5 z-nav grid h-14 w-14 place-items-center rounded-full bg-cobalt text-white shadow-lift transition-transform duration-500 ease-spring hover:scale-105 active:scale-95 md:hidden"
      >
        <Plus strokeWidth={1.75} className="h-6 w-6" />
      </motion.button>

      <PostListingModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </DashboardShell>
  );
}
