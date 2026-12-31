'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Bookmark, Pencil, Trash2, ArrowUpRight } from 'lucide-react';
import { categories } from '@/lib/mock-data';
import { toggleSaved } from '@/lib/listings';
import { getCurrentUser } from '@/lib/auth';
import { toast } from 'sonner';
import { getCardImage } from '@/lib/images';
import { cardVariants } from '@/components/motion';

const categoryTint: Record<string, { bg: string; fg: string }> = {
  books: { bg: 'var(--tint-books-bg)', fg: 'var(--tint-books-fg)' },
  electronics: { bg: 'var(--tint-electronics-bg)', fg: 'var(--tint-electronics-fg)' },
  notes: { bg: 'var(--tint-notes-bg)', fg: 'var(--tint-notes-fg)' },
  skills: { bg: 'var(--tint-skills-bg)', fg: 'var(--tint-skills-fg)' },
  tickets: { bg: 'var(--tint-tickets-bg)', fg: 'var(--tint-tickets-fg)' },
  giveaways: { bg: 'var(--tint-giveaways-bg)', fg: 'var(--tint-giveaways-fg)' },
};

const typeLabels: Record<string, string> = {
  free: 'Free',
  exchange: 'Exchange',
  paid: 'Paid',
};

interface ListingCardProps {
  listing: any;
  index?: number;
  variant?: 'default' | 'owned' | 'saved';
  isSaved?: boolean;
  onSaveToggle?: (saved: boolean) => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onUnsave?: (id: string) => void;
  exitAnimation?: boolean;
}

export function ListingCard({
  listing,
  index = 0,
  variant = 'default',
  isSaved: initialIsSaved,
  onSaveToggle,
  onEdit,
  onDelete,
  onUnsave,
  exitAnimation = false,
}: ListingCardProps): React.ReactElement {
  const cat = categories.find((c) => c.id === listing.category);
  const tint = categoryTint[listing.category] ?? categoryTint.books;
  const [isSaved, setIsSaved] = useState<boolean>(
    Boolean(initialIsSaved !== undefined ? initialIsSaved : (listing.isSaved || variant === 'saved'))
  );

  useEffect(() => {
    if (initialIsSaved !== undefined) {
      setIsSaved(initialIsSaved);
    }
  }, [initialIsSaved]);

  const student = listing.student || listing.profiles || {};
  const studentName = student.name || 'SRM Student';
  const studentDept = student.dept || '';
  const studentYear = student.year || '';
  const initials =
    studentName
      .split(' ')
      .filter(Boolean)
      .map((n: string) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'S';

  const yearLabel = studentYear
    ? `${studentYear}${['1', 1].includes(studentYear) ? 'st' : ['2', 2].includes(studentYear) ? 'nd' : ['3', 3].includes(studentYear) ? 'rd' : 'th'} year`
    : '';
  const meta = [studentDept, yearLabel].filter(Boolean).join(', ');

  const imageSrc = listing.image_url ? getCardImage(listing.image_url) : undefined;
  const priceLabel =
    listing.type === 'paid' && listing.price
      ? `₹${listing.price}`
      : typeLabels[listing.type] || listing.type;

  const handleSave = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      const { user } = await getCurrentUser();
      if (!user) {
        toast.error('Please log in to save listings.');
        return;
      }
      const { saved, error } = await toggleSaved(user.id, listing.id);
      if (error) {
        toast.error((error as any)?.message || 'Failed to update saved listing.');
        return;
      }
      setIsSaved(saved);
      onSaveToggle?.(saved);
      toast.success(saved ? 'Listing saved!' : 'Removed from saved.');
    } catch (err) {
      console.error('Save error:', err);
      toast.error('Failed to update saved listing.');
    }
  };

  const inner = (
    <div className="group block">
      <div className="bezel card-shimmer transition-transform duration-700 ease-spring group-hover:-translate-y-1.5">
        <div className="bezel-core overflow-hidden">
          <div
            className="relative aspect-[4/3] overflow-hidden"
            style={{ backgroundColor: tint.bg }}
          >
            {imageSrc ? (
              <img
                src={imageSrc}
                alt={listing.title}
                className="h-full w-full object-cover transition-transform duration-700 ease-spring group-hover:scale-[1.04]"
              />
            ) : (
              <>
                <span
                  className="absolute inset-0 grid place-items-center font-display text-[6.5rem] font-extrabold leading-none opacity-[0.22] transition-transform duration-700 ease-spring group-hover:scale-[1.06]"
                  style={{ color: tint.fg }}
                >
                  {listing.title?.charAt(0).toUpperCase()}
                </span>
                <span
                  className="absolute bottom-4 left-4 h-10 w-10 rounded-full transition-transform duration-700 ease-spring group-hover:scale-125"
                  style={{ backgroundColor: tint.fg, opacity: 0.14 }}
                />
              </>
            )}

            {/* Category label */}
            <div className="absolute left-3 top-3">
              <span className="tag bg-paper/90 text-ink shadow-[0_6px_16px_-8px_rgba(14,22,38,0.4)]">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: tint.fg }}
                />
                {cat?.label || listing.category}
              </span>
            </div>

            {/* Price / type label */}
            <div className="absolute bottom-3 left-3">
              <span className="inline-flex h-8 items-center rounded-full bg-paper/95 px-3 font-display text-sm font-bold tracking-tight text-ink shadow-[0_8px_18px_-10px_rgba(14,22,38,0.5)]">
                {priceLabel}
              </span>
            </div>

            {/* Save button for default cards */}
            {variant === 'default' && (
              <button
                type="button"
                onClick={handleSave}
                aria-label={isSaved ? 'Remove from saved' : 'Save listing'}
                aria-pressed={isSaved}
                className="no-raise absolute right-3 top-3 z-20 grid h-9 w-9 place-items-center rounded-full bg-paper/90 text-ink shadow-[0_8px_18px_-10px_rgba(14,22,38,0.5)] transition-transform duration-500 ease-spring hover:scale-105 active:scale-90"
              >
                <motion.span
                  key={isSaved ? 'on' : 'off'}
                  initial={{ scale: 0.55, y: -2 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 18, mass: 0.5 }}
                  className="grid place-items-center"
                >
                  <Bookmark
                    strokeWidth={1.5}
                    className={`h-4 w-4 transition-colors duration-300 ${isSaved ? 'fill-cobalt text-cobalt' : ''}`}
                  />
                </motion.span>
              </button>
            )}

            {/* Actions for owned / saved variants */}
            {variant !== 'default' && (
              <div className="absolute right-3 top-3 z-20 flex items-center gap-2">
                {variant === 'owned' && (
                  <>
                    <button
                      type="button"
                      aria-label="Edit listing"
                      onClick={(e) => { e.preventDefault(); onEdit?.(listing.id); }}
                      className="no-raise grid h-9 w-9 place-items-center rounded-full bg-paper/90 text-ink shadow-[0_8px_18px_-10px_rgba(14,22,38,0.5)] transition-transform duration-500 ease-spring hover:scale-105 active:scale-90"
                    >
                      <Pencil strokeWidth={1.5} className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete listing"
                      onClick={(e) => { e.preventDefault(); onDelete?.(listing.id); }}
                      className="no-raise grid h-9 w-9 place-items-center rounded-full bg-paper/90 text-red-600 shadow-[0_8px_18px_-10px_rgba(14,22,38,0.5)] transition-transform duration-500 ease-spring hover:scale-105 active:scale-90"
                    >
                      <Trash2 strokeWidth={1.5} className="h-4 w-4" />
                    </button>
                  </>
                )}
                {variant === 'saved' && (
                  <button
                    type="button"
                    aria-label="Remove from saved"
                    onClick={(e) => { e.preventDefault(); onUnsave?.(listing.id); }}
                    className="no-raise grid h-9 w-9 place-items-center rounded-full bg-paper/90 text-cobalt shadow-[0_8px_18px_-10px_rgba(14,22,38,0.5)] transition-transform duration-500 ease-spring hover:scale-105 active:scale-90"
                  >
                    <Bookmark strokeWidth={1.5} className="h-4 w-4 fill-cobalt" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 className="truncate font-display text-[1.05rem] font-bold leading-snug tracking-[-0.02em] text-ink">
                {listing.title}
              </h3>
              <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink/[0.05] text-ink transition-all duration-500 ease-spring group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:bg-solid group-hover:text-white">
                <ArrowUpRight strokeWidth={1.5} className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="mt-4 flex items-center gap-2.5">
              <span
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[0.65rem] font-bold"
                style={{ backgroundColor: tint.bg, color: tint.fg }}
              >
                {initials}
              </span>
              <div className="min-w-0 text-xs leading-tight text-muted-foreground">
                <p className="truncate font-semibold text-ink">{studentName}</p>
                {meta && <p className="mt-0.5 truncate">{meta}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      layout={exitAnimation}
      variants={cardVariants}
      custom={index}
      className="h-full"
    >
      <Link href={`/listing/${listing.id}`} className="block h-full">
        {inner}
      </Link>
    </motion.div>
  );
}
