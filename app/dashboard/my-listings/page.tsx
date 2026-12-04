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
import { PageTransition } from '@/components/page-transition';
import { useSearch } from '@/components/search-context';
import { toast } from 'sonner';

export default function MyListingsPage() {
  const { query } = useSearch(); // ✅ shared search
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

  // ✅ filter against shared query
  const q = query.trim().toLowerCase();
  const visibleListings = listings.filter(
    (l) =>
      !q ||
      l.title?.toLowerCase().includes(q) ||
      l.category?.toLowerCase().includes(q) ||
      l.description?.toLowerCase().includes(q)
  );

  return (
    <PageTransition>
      <DashboardShell activeNav="listings">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold">My Listings</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {loading
                ? 'Loading your listings...'
                : `${visibleListings.length} ${visibleListings.length === 1 ? 'listing' : 'listings'}`}
            </p>
          </div>
          <Button
            onClick={() => setModalOpen(true)}
            className="btn-press bg-gradient-to-r from-violet-600 to-violet-500 hover:from-violet-500 hover:to-violet-400 text-white rounded-xl shadow-lg shadow-violet-500/20 transition-transform hover:scale-105"
          >
            <Plus className="h-4 w-4 mr-1.5" /> New Listing
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground animate-pulse">Loading listings...</p>
          </div>
        ) : visibleListings.length > 0 ? (
          <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            <AnimatePresence>
              {visibleListings.map((listing, i) => (
                <div key={listing.id} className="relative group">
                  <ListingCard
                    listing={listing}
                    index={i}
                    variant="owned"
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    exitAnimation
                  />
                </div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="text-center py-20">
            <Package className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-50" />
            <p className="text-muted-foreground">
              {q
                ? 'No listings match your search.'
                : "You haven't posted any listings yet."}
            </p>
            {!q && (
              <Button
                onClick={() => setModalOpen(true)}
                className="mt-4 btn-press bg-gradient-to-r from-violet-600 to-violet-500 text-white rounded-xl"
              >
                <Plus className="h-4 w-4 mr-1.5" /> Post your first listing
              </Button>
            )}
          </div>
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
    </PageTransition>
  );
}