'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { getCurrentUser } from '@/lib/auth'
import { formatPhone } from '@/lib/phone'
import { useSearch } from '@/components/search-context'
import { DashboardShell } from '@/components/dashboard-shell'
import { Modal } from '@/components/modal'
import { Button } from '@/components/ui/button'
import { SPRING_UI, EASE, staggerItem } from '@/components/motion'
import { toast } from 'sonner'
import { X, Mail, Hash, MessageCircle } from 'lucide-react'

type Tab = 'received' | 'sent'

const REQUEST_SELECT = `
  id, status, created_at, from_user, to_user, listing_id,
  listings(title, category),
  requester:profiles!requests_from_user_fkey(name, dept, year),
  owner:profiles!requests_to_user_fkey(name, dept, year)
`

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-[color:var(--tint-notes-bg)] text-[color:var(--tint-notes-fg)]',
  accepted: 'bg-[color:var(--tint-skills-bg)] text-[color:var(--tint-skills-fg)]',
  declined: 'bg-[color:var(--tint-tickets-bg)] text-[color:var(--tint-tickets-fg)]',
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`tag capitalize ${STATUS_STYLES[status] ?? STATUS_STYLES.pending}`}>
      {status}
    </span>
  )
}

function formatDate(iso?: string) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function RequestsPage() {
  const { query } = useSearch()
  const [userId, setUserId] = useState<string | null>(null)
  const [requests, setRequests] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('received')

  const [selected, setSelected] = useState<any>(null)
  const [contact, setContact] = useState<any>(null)
  const [contactLoading, setContactLoading] = useState(false)

  useEffect(() => {
    async function load() {
      const { user } = await getCurrentUser()
      if (!user) { setLoading(false); return }
      setUserId(user.id)

      const { data, error } = await supabase
        .from('requests')
        .select(REQUEST_SELECT)
        .or(`from_user.eq.${user.id},to_user.eq.${user.id}`)
        .order('created_at', { ascending: false })

      if (error) toast.error('Could not load requests.')
      else setRequests(data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  const received = useMemo(() => requests.filter(r => r.to_user === userId), [requests, userId])
  const sent = useMemo(() => requests.filter(r => r.from_user === userId), [requests, userId])
  const pendingReceived = received.filter(r => r.status === 'pending').length

  const otherPerson = (r: any) => (r.to_user === userId ? r.requester : r.owner)

  const q = query.trim().toLowerCase()
  const list = (tab === 'received' ? received : sent).filter(r =>
    !q ||
    otherPerson(r)?.name?.toLowerCase().includes(q) ||
    r.listings?.title?.toLowerCase().includes(q)
  )

  const openDetails = async (req: any) => {
    setSelected(req)
    setContact(null)

    if (req.status !== 'accepted') return
    setContactLoading(true)
    const otherId = req.to_user === userId ? req.from_user : req.to_user

    const { data } = await supabase.rpc('get_contact', { other_id: otherId })
    const row = Array.isArray(data) ? data[0] : data

    setContact(row ? { email: row.contact_email, phone: row.contact_phone, reg_no: row.contact_reg_no } : null)
    setContactLoading(false)
  }

  const updateStatus = async (req: any, status: 'accepted' | 'declined') => {
    const { error } = await supabase
      .from('requests')
      .update({ status })
      .eq('id', req.id)
      .eq('to_user', userId)

    if (error) {
      toast.error(
        error.code === '42501' ? 'Add your mobile number in Settings before accepting requests.'
        : 'Could not update the request.'
      )
      return
    }

    const updated = { ...req, status }
    setRequests(prev => prev.map(r => (r.id === req.id ? updated : r)))

    if (status === 'accepted') {
      toast.success('Request accepted.')
      openDetails(updated)
    } else {
      toast.success('Request declined.')
    }
  }

  const person = selected ? otherPerson(selected) : null
  const isReceived = selected?.to_user === userId
  const personInitials =
    person?.name
      ?.split(' ')
      .filter(Boolean)
      .map((n: string) => n[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?'

  return (
    <DashboardShell activeNav="requests">
      <div className="mb-8">
        <h1 className="font-display text-[clamp(2.4rem,5vw,3.5rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-ink">
          Requests
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Accept a request to share contact details and arrange a pickup.
        </p>
      </div>

      {/* Tabs with sliding thumb */}
      <div
        role="tablist"
        aria-label="Request folders"
        className="mb-7 inline-flex rounded-full bg-paper/70 p-1 shadow-[inset_0_0_0_1px_rgba(14,22,38,0.055)]"
      >
        {([
          ['received', 'Received', received.length],
          ['sent', 'Sent', sent.length],
        ] as const).map(([key, label, count]) => {
          const active = tab === key
          return (
            <button
              key={key}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(key)}
              className={`no-raise relative flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-300 ease-spring ${
                active ? 'text-ink' : 'text-muted-foreground hover:text-ink'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="requests-tab"
                  className="absolute inset-0 rounded-full bg-paper shadow-[0_8px_18px_-12px_rgba(14,22,38,0.45)]"
                  transition={SPRING_UI}
                />
              )}
              <span className="relative flex items-center gap-2">
                {label}
                <span className="text-xs tabular-nums opacity-70">{count}</span>
                {key === 'received' && pendingReceived > 0 && (
                  <span className="h-2 w-2 rounded-full bg-cobalt" />
                )}
              </span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="surface px-6 py-20 text-center text-muted-foreground">
          Loading requests...
        </div>
      ) : list.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE }}
          className="surface px-6 py-20 text-center"
        >
          <p className="font-display text-xl font-bold tracking-[-0.02em] text-ink">
            {q
              ? `No requests match "${query}".`
              : tab === 'received'
                ? 'No requests received yet.'
                : "You haven't sent any requests yet."}
          </p>
        </motion.div>
      ) : (
        <motion.div
          key={tab}
          className="space-y-3.5"
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
          }}
          initial="hidden"
          animate="show"
        >
          {list.map(req => {
            const p = otherPerson(req)
            const initials =
              p?.name
                ?.split(' ')
                .filter(Boolean)
                .map((n: string) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase() || '?'
            return (
              <motion.div
                key={req.id}
                variants={staggerItem}
                className="surface flex flex-col justify-between gap-4 p-5 transition-transform duration-500 ease-spring hover:-translate-y-0.5 sm:flex-row sm:items-center sm:p-6"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[color:var(--tint-books-bg)] text-sm font-bold text-cobalt">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{p?.name ?? 'Unknown student'}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {[p?.dept, p?.year ? `Year ${p.year}` : '', formatDate(req.created_at)]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                    <p className="mt-2 truncate text-sm text-muted-foreground">
                      {tab === 'received' ? 'Wants: ' : 'You asked for: '}
                      <span className="font-medium text-ink">{req.listings?.title ?? 'Listing removed'}</span>
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {tab === 'received' && req.status === 'pending' ? (
                    <>
                      <Button size="sm" onClick={() => updateStatus(req, 'accepted')} className="px-4">
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(req, 'declined')}
                        className="px-4 !text-red-600"
                      >
                        Decline
                      </Button>
                    </>
                  ) : (
                    <StatusBadge status={req.status} />
                  )}
                  <Button size="sm" variant="outline" onClick={() => openDetails(req)} className="no-raise px-4">
                    View details
                  </Button>
                </div>
              </motion.div>
            )
          })}
        </motion.div>
      )}

      {/* Details modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        label="Request details"
        className="max-w-sm"
      >
        {selected && (
          <div className="space-y-5 p-6 sm:p-7">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-solid font-display text-lg font-bold text-marigold">
                  {personInitials}
                </span>
                <div>
                  <p className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
                    {person?.name ?? 'Unknown student'}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {[person?.dept, person?.year ? `Year ${person.year}` : ''].filter(Boolean).join(', ')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="no-raise grid h-9 w-9 place-items-center rounded-full bg-paper-2 text-ink transition-all duration-500 ease-spring hover:rotate-90 hover:bg-paper-2"
              >
                <X strokeWidth={1.5} className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 rounded-[1.5rem] bg-paper-2 p-4 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Listing</span>
                <span className="text-right font-medium text-ink">{selected.listings?.title ?? 'Removed'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">{isReceived ? 'Received' : 'Sent'}</span>
                <span className="text-ink">{formatDate(selected.created_at)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={selected.status} />
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              {selected.status === 'pending' && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {isReceived
                    ? 'Their contact details are shared once you accept this request.'
                    : 'Contact details unlock once they accept your request.'}
                </p>
              )}
              {selected.status === 'declined' && (
                <p className="text-xs text-muted-foreground">This request was declined.</p>
              )}
              {selected.status === 'accepted' && (
                contactLoading ? (
                  <p className="text-xs text-muted-foreground">Loading contact details...</p>
                ) : contact && (contact.phone || contact.email || contact.reg_no) ? (
                  <div className="space-y-3 rounded-[1.5rem] bg-paper-2 p-4">
                    {contact.phone && (
                      <a
                        href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2.5 font-medium text-[color:var(--tint-skills-fg)] hover:underline"
                      >
                        <MessageCircle strokeWidth={1.5} className="h-4 w-4" /> WhatsApp: {formatPhone(contact.phone)}
                      </a>
                    )}
                    {contact.email && (
                      <p className="flex items-center gap-2.5 break-all text-ink">
                        <Mail strokeWidth={1.5} className="h-4 w-4 text-cobalt" /> {contact.email}
                      </p>
                    )}
                    {contact.reg_no && (
                      <p className="flex items-center gap-2.5 text-muted-foreground">
                        <Hash strokeWidth={1.5} className="h-4 w-4" /> {contact.reg_no}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs italic leading-relaxed text-muted-foreground">
                    This student hasn&apos;t shared contact details. Reach out through SRM channels.
                  </p>
                )
              )}
            </div>

            <Button onClick={() => setSelected(null)} className="h-12 w-full">
              Close
            </Button>
          </div>
        )}
      </Modal>
    </DashboardShell>
  )
}
