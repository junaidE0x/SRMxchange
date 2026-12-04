'use client'

import { useState } from 'react'
import { updateListing } from '@/lib/listings'
import { getCurrentUser } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { X } from 'lucide-react'

// IMPORTANT: copy these category values exactly from post-listing-modal.tsx
// so edited listings keep matching the feed's category filters.
const CATEGORIES = ['Books', 'Electronics', 'Notes & Study Material', 'Skills', 'Tickets', 'Giveaways']
const TYPES = ['free', 'exchange', 'paid']

interface Props {
  listing: any
  onClose: () => void
  onSaved: (updated: any) => void
}

export function EditListingModal({ listing, onClose, onSaved }: Props) {
  // Pre-fill the form with the listing's current values
  const [form, setForm] = useState({
    title: listing.title ?? '',
    category: listing.category ?? CATEGORIES[0],
    description: listing.description ?? '',
    type: listing.type ?? 'free',
    price: listing.price ? String(listing.price) : '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    if (form.type === 'paid' && (!form.price || Number(form.price) <= 0)) {
      toast.error('Enter a valid price for a paid listing.')
      return
    }

    setSaving(true)
    const { user } = await getCurrentUser()
    if (!user) {
      setSaving(false)
      return
    }

    const { data, error } = await updateListing(listing.id, user.id, form)

    if (error || !data) {
      toast.error(error?.message ?? 'Failed to save changes.')
      setSaving(false)
      return
    }

    toast.success('Listing updated!')
    onSaved({ ...listing, ...data }) // merge so joined fields like profiles/image_url survive
    setSaving(false)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose} // clicking the backdrop closes the modal
    >
      <form
        onSubmit={handleSave}
        onClick={e => e.stopPropagation()} // clicks inside shouldn't close it
        className="glass-strong rounded-3xl p-6 w-full max-w-md space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold">Edit listing</h3>
          <button type="button" onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-title">Title</Label>
          <Input
            id="edit-title"
            value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            maxLength={100}
            required
            className="bg-white/[0.03] border-white/10"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-category">Category</Label>
          <select
            id="edit-category"
            value={form.category}
            onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
            className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-description">Description</Label>
          <textarea
            id="edit-description"
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            maxLength={1000}
            rows={3}
            className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="edit-type">Type</Label>
            <select
              id="edit-type"
              value={form.type}
              onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
              className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm capitalize"
            >
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Price only appears for paid listings */}
          {form.type === 'paid' && (
            <div className="space-y-2">
              <Label htmlFor="edit-price">Price (₹)</Label>
              <Input
                id="edit-price"
                type="number"
                min="1"
                value={form.price}
                onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                className="bg-white/[0.03] border-white/10"
              />
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="w-full bg-gradient-to-r from-violet-600 to-violet-500 text-white rounded-xl"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </div>
  )
}