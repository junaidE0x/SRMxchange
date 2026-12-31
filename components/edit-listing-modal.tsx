'use client'

import { useState } from 'react'
import { updateListing } from '@/lib/listings'
import { getCurrentUser } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/modal'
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
    onSaved({ ...listing, ...data })
    setSaving(false)
    onClose()
  }

  return (
    <Modal open onClose={onClose} label="Edit listing" className="max-w-md">
      <form onSubmit={handleSave} className="space-y-5 p-6 sm:p-7">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-extrabold tracking-[-0.035em] text-ink">
            Edit listing
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="no-raise grid h-10 w-10 place-items-center rounded-full bg-paper-2 text-ink transition-all duration-500 ease-spring hover:rotate-90 hover:bg-paper-2"
          >
            <X strokeWidth={1.5} className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-title" className="text-sm font-semibold text-ink">Title</Label>
          <Input
            id="edit-title"
            value={form.title}
            onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
            maxLength={100}
            required
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-category" className="text-sm font-semibold text-ink">Category</Label>
          <select
            id="edit-category"
            value={form.category}
            onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
            className="field h-11"
          >
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-description" className="text-sm font-semibold text-ink">Description</Label>
          <textarea
            id="edit-description"
            value={form.description}
            onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
            maxLength={1000}
            rows={3}
            className="field"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="edit-type" className="text-sm font-semibold text-ink">Type</Label>
            <select
              id="edit-type"
              value={form.type}
              onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
              className="field h-11 capitalize"
            >
              {TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {form.type === 'paid' && (
            <div className="space-y-2">
              <Label htmlFor="edit-price" className="text-sm font-semibold text-ink">Price (₹)</Label>
              <Input
                id="edit-price"
                type="number"
                min="1"
                value={form.price}
                onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
              />
            </div>
          )}
        </div>

        <Button
          type="submit"
          disabled={saving}
          className="h-12 w-full"
        >
          {saving ? 'Saving...' : 'Save changes'}
        </Button>
      </form>
    </Modal>
  )
}
