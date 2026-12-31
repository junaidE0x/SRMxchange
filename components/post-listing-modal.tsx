'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Upload, Trash2, Loader2, BookOpen, Cpu, FileText, Ticket, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Modal } from '@/components/modal';
import { SPRING_UI } from '@/components/motion';
import { toast } from 'sonner';
import { categories } from '@/lib/mock-data';
import type { CategoryId, ListingType } from '@/lib/mock-data';
import { createListing } from '@/lib/listings';
import { getCurrentUser } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

const iconMap: Record<string, typeof BookOpen> = {
  BookOpen, Cpu, FileText, Sparkles, Ticket, Gift,
};

const types: { id: ListingType; label: string }[] = [
  { id: 'free', label: 'Free' },
  { id: 'exchange', label: 'Exchange' },
  { id: 'paid', label: 'Paid' },
];

export function PostListingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('books');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<ListingType>('free');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [listingCount, setListingCount] = useState<number>(0);
  const MAX = 5;

  useEffect(() => {
    async function fetchCount() {
      const { user } = await getCurrentUser();
      if (!user) return;

      const { count } = await supabase
        .from('listings')
        .select('id', { count: 'exact', head: true })
        .eq('posted_by', user.id)
        .in('status', ['active', 'under_review']);

      setListingCount(count ?? 0);
    }
    if (open) {
      fetchCount();
    }
  }, [open]);

  // Image states
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Only JPEG, PNG and WebP images allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5MB.');
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const uploadToCloudinary = async (file: File): Promise<string | null> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'rexchange_listings');

    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
      );
      const data = await res.json();

      if (!res.ok || data.error) {
        console.error('Cloudinary error:', data.error);
        toast.error(`Image upload failed: ${data.error?.message ?? res.status}`);
        return null;
      }

      // Image moderation is off until Google Vision billing is enabled.
      // When it is, call /api/moderate-image here with { imageUrl: data.secure_url }.
      return data.secure_url as string;
    } catch (err) {
      console.error('Upload error:', err);
      toast.error('Could not reach the image server. Check your connection.');
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setIsUploading(true);

    const { user } = await getCurrentUser();
    if (!user) {
      toast.error('You must be logged in to post.');
      setLoading(false);
      setIsUploading(false);
      return;
    }

    let imageUrl = null;
    if (imageFile) {
      const uploadResult = await uploadToCloudinary(imageFile);
      if (!uploadResult) {
        setLoading(false);
        setIsUploading(false);
        return;
      }
      imageUrl = uploadResult;
    }

    const { error, flagged } = await createListing({
      title,
      category,
      description,
      type,
      price: type === 'paid' ? price : undefined,
      postedBy: user.id,
      imageUrl,
    });

    if (flagged) {
      toast.error(error?.message || 'Your listing contains inappropriate content and cannot be posted.');
      setLoading(false);
      setIsUploading(false);
      return;
    }

    if (error) {
      console.error('Insert failed:', error);
      toast.error(error.message || 'Failed to post listing.');
      setLoading(false);
      setIsUploading(false);
      return;
    }

    toast.success('Listing posted successfully!');

    setLoading(false);
    setIsUploading(false);
    setTitle('');
    setDescription('');
    setPrice('');
    setType('free');
    removeImage();
    onClose();
    window.location.reload();
  };

  return (
    <Modal open={open} onClose={onClose} label="Post a listing" className="max-w-lg">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink/[0.05] bg-paper px-6 py-5">
        <div>
          <h2 className="font-display text-2xl font-extrabold tracking-[-0.035em] text-ink">
            Post a listing
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Takes under a minute. Honest details help.
          </p>
        </div>
        <button
          onClick={onClose}
          aria-label="Close"
          className="no-raise grid h-10 w-10 place-items-center rounded-full bg-paper-2 text-ink transition-all duration-500 ease-spring hover:rotate-90 hover:bg-paper-2"
        >
          <X strokeWidth={1.5} className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 px-6 pb-7 pt-5">
        <div className="space-y-2">
          <Label htmlFor="title" className="text-sm font-semibold text-ink">
            Title
          </Label>
          <Input
            id="title"
            placeholder="e.g. Calculus by Thomas, 3rd sem"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        <div className="space-y-2.5">
          <Label className="text-sm font-semibold text-ink">Category</Label>
          <div className="grid grid-cols-3 gap-2">
            {categories.map((cat) => {
              const Icon = iconMap[cat.icon];
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat.id)}
                  className={`no-raise relative flex flex-col items-center gap-1.5 rounded-2xl px-2 py-3.5 text-xs font-semibold active:scale-[0.97] ${
                    active
                      ? 'text-white'
                      : 'bg-paper-2 text-muted-foreground hover:bg-paper-2 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="post-cat-pill"
                      className="absolute inset-0 rounded-2xl bg-solid shadow-[0_16px_28px_-18px_rgba(14,22,38,0.8)]"
                      transition={SPRING_UI}
                    />
                  )}
                  <Icon
                    strokeWidth={1.5}
                    className={`relative h-5 w-5 ${active ? 'text-marigold' : ''}`}
                  />
                  <span className="relative">{cat.id === 'tickets' ? 'Tickets' : cat.label.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="description" className="text-sm font-semibold text-ink">
            Description
          </Label>
          <Textarea
            id="description"
            placeholder="Describe the item, condition, pickup location on campus..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={1000}
            required
            rows={4}
          />
        </div>

        <div className="space-y-2.5">
          <Label className="text-sm font-semibold text-ink">Type</Label>
          <div className="flex gap-1 rounded-full bg-paper-2 p-1">
            {types.map((t) => {
              const active = type === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setType(t.id)}
                  className={`no-raise relative flex-1 rounded-full py-2.5 text-sm font-semibold transition-colors duration-300 ease-spring ${
                    active ? 'text-ink' : 'text-muted-foreground hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="post-type-pill"
                      className="absolute inset-0 rounded-full bg-paper shadow-[0_8px_18px_-12px_rgba(14,22,38,0.45)]"
                      transition={SPRING_UI}
                    />
                  )}
                  <span className="relative">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence initial={false}>
          {type === 'paid' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
              className="overflow-hidden"
            >
              <div className="space-y-2 pb-1">
                <Label htmlFor="price" className="text-sm font-semibold text-ink">
                  Price (₹)
                </Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="e.g. 250"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Image Upload Section */}
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-ink">
            Photo <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <label className="group relative flex h-36 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border-2 border-dashed border-ink/10 bg-paper-2 transition-colors duration-500 ease-spring hover:border-cobalt/40 hover:bg-paper-2">
            {imagePreview ? (
              <>
                <motion.img
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.32, 0.72, 0, 1] }}
                  src={imagePreview}
                  className="h-full w-full object-cover"
                  alt="Preview"
                />
                <button
                  type="button"
                  aria-label="Remove photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeImage();
                  }}
                  className="no-raise absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-paper text-ink shadow-float transition-transform duration-500 ease-spring hover:scale-105 active:scale-95"
                >
                  <Trash2 strokeWidth={1.5} className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-paper shadow-[inset_0_0_0_1px_rgba(14,22,38,0.06)] transition-transform duration-500 ease-spring group-hover:-translate-y-0.5">
                  <Upload strokeWidth={1.5} className="h-5 w-5 text-ink" />
                </span>
                <span className="text-sm font-semibold text-ink">Add a photo of the item</span>
                <span className="text-xs">JPEG, PNG or WebP, up to 5 MB</span>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Listing slots */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Listings used</span>
            <span className={`font-semibold tabular-nums ${listingCount >= MAX ? 'text-red-600' : 'text-ink'}`}>
              {listingCount} of {MAX}
            </span>
          </div>
          <div className="flex gap-1.5">
            {Array.from({ length: MAX }).map((_, i) => (
              <span
                key={i}
                className="h-1.5 flex-1 rounded-full transition-colors duration-500 ease-spring"
                style={{
                  backgroundColor: i < listingCount
                    ? listingCount >= MAX ? '#dc2626' : 'var(--ink)'
                    : 'rgba(14,22,38,0.08)',
                }}
              />
            ))}
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading || isUploading || listingCount >= MAX}
          className="h-12 w-full text-sm disabled:hover:scale-100"
        >
          {(loading || isUploading) && <Loader2 className="h-4 w-4 animate-spin" />}
          {listingCount >= MAX
            ? `Limit reached (${MAX} max)`
            : isUploading
              ? 'Uploading...'
              : loading
                ? 'Posting...'
                : 'Post listing'}
        </Button>
      </form>
    </Modal>
  );
}
