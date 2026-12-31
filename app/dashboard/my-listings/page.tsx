'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getUserListings, deleteListing } from '@/lib/listings';
import { getCurrentUser } from '@/lib/auth';
import { ListingCard } from '@/components/listing-card';
import { PostListingModal } from '@/components/post-listing-modal';
import { EditListingModal } from '@/components/edit-listing-modal';
import { DashboardShell } from '@/components/dashboard-shell';
import { useSearch } from '@/components/search-context';
import { Reveal } from '@/components/motion';
import { toast } from 'sonner';

export default function MyListingsPage() {
  const { query } = useSearch();
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);

  const handleSaved = (updated: any) => {
    setListings((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
  };

  useEffect(() => {
    async function load() {
      try {
        const { user } = await getCurrentUser();
        if (!user) return;
        const { data, error } = await getUserListings(user.id);
        if (!error && data) setListings(data);
      } catch (err) {
        console.error('Error loading my listings:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleDelete = async (id: string) => {
    const { error } = await deleteListing(id);
    if (!error) {
      setListings((prev) => prev.filter((l) => l.id !== id));
      toast.success('Listing deleted.');
    } else {
      toast.error('Failed to delete listing.');
    }
  };

  const handleEdit = (idOrListing: any) => {
    const listing =
      typeof idOrListing === 'string'
        ? listings.find((l) => l.id === idOrListing)
        : idOrListing;
    if (listing) setEditing(listing);
  };

  const q = query.trim().toLowerCase();
  const visibleListings = listings.filter(
    (l) =>
      !q ||
      l.title?.toLowerCase().includes(q) ||
      l.category?.toLowerCase().includes(q) ||
      l.description?.toLowerCase().includes(q)
  );

  return (
    <DashboardShell activeNav="listings">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[clamp(2.4rem,5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
            My listings
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {loading
              ? 'Loading your listings...'
              : `${visibleListings.length} ${visibleListings.length === 1 ? 'listing' : 'listings'}`}
          </p>
        </div>
        <Reveal delay={0.1} y={14} className="shrink-0 self-start sm:self-auto">
          <Button
            onClick={() => setModalOpen(true)}
            className="h-12 pl-5 pr-5 text-sm"
          >
            <Plus strokeWidth={1.75} className="h-4 w-4" /> New listing
          </Button>
        </Reveal>
      </div>

      {loading ? (
        <div className="surface px-6 py-20 text-center text-muted-foreground">
          Loading listings...
        </div>
      ) : visibleListings.length > 0 ? (
        <motion.div
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.055 } } }}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleListings.map((listing, i) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                index={i}
                variant="owned"
                exitAnimation
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <Reveal className="surface px-6 py-20 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-paper-2 text-muted-foreground">
            <Package strokeWidth={1.5} className="h-6 w-6" />
          </span>
          <p className="mt-4 font-display text-xl font-bold tracking-[-0.02em] text-ink">
            {q ? 'No listings match your search.' : 'No listings yet.'}
          </p>
          {!q && (
            <>
              <p className="mx-auto mt-2 max-w-xs text-sm text-muted-foreground">
                Have a spare textbook or lab kit? List it and someone on campus
                can use it.
              </p>
              <Button onClick={() => setModalOpen(true)} className="mt-6 h-12 px-6">
                <Plus strokeWidth={1.75} className="h-4 w-4" /> Post your first listing
              </Button>
            </>
          )}
        </Reveal>
      )}

      <PostListingModal open={modalOpen} onClose={() => setModalOpen(false)} />

      {editing && (
        <EditListingModal
          listing={editing}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
    </DashboardShell>
  );
}
