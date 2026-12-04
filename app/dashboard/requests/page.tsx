'use client'

import { useEffect, useMemo, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { getCurrentUser } from '@/lib/auth'
import { formatPhone } from '@/lib/phone'
import { useSearch } from '@/components/search-context'
import { DashboardShell } from '@/components/dashboard-shell'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { X, Mail, Hash, MessageCircle } from 'lucide-react'

type Tab = 'received' | 'sent'

// One query gets both directions; the aliases tell the two profile joins apart.
// If this errors, check the FK names under Database -> Tables -> requests.
const REQUEST_SELECT = `
  id, status, created_at, from_user, to_user, listing_id,
  listings(title, category),
  requester:profiles!requests_from_user_fkey(name, dept, year),
  owner:profiles!requests_to_user_fkey(name, dept, year)
`

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  accepted: 'bg-green-500/15 text-green-400 border-green-500/30',
  declined: 'bg-red-500/15 text-red-400 border-red-500/30',
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`text-xs px-3 py-1 rounded-full border capitalize ${STATUS_STYLES[status] ?? STATUS_STYLES.pending}`}>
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

  // Details modal state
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

  // Split into the two tabs
  const received = useMemo(() => requests.filter(r => r.to_user === userId), [requests, userId])
  const sent = useMemo(() => requests.filter(r => r.from_user === userId), [requests, userId])
  const pendingReceived = received.filter(r => r.status === 'pending').length

  // The "other person" is the requester on received requests, the owner on sent ones
  const otherPerson = (r: any) => (r.to_user === userId ? r.requester : r.owner)

  // Search by the other person's name or the listing title
  const q = query.trim().toLowerCase()
  const list = (tab === 'received' ? received : sent).filter(r =>
    !q ||
    otherPerson(r)?.name?.toLowerCase().includes(q) ||
    r.listings?.title?.toLowerCase().includes(q)
  )

  const openDetails = async (req: any) => {
    setSelected(req)
    setContact(null)

    // Contact details only load for accepted requests
    if (req.status !== 'accepted') return
    setContactLoading(true)
    const otherId = req.to_user === userId ? req.from_user : req.to_user
    
    // ✅ Use the new RPC function
    const { data } = await supabase.rpc('get_contact', { other_id: otherId })
    const row = Array.isArray(data) ? data[0] : data
    
    // The database has already filtered by status and the show_* toggles
    setContact(row ? { email: row.contact_email, phone: row.contact_phone, reg_no: row.contact_reg_no } : null)
    setContactLoading(false)
  }

  const updateStatus = async (req: any, status: 'accepted' | 'declined') => {
    const { error } = await supabase
      .from('requests')
      .update({ status })
      .eq('id', req.id)
      .eq('to_user', userId) // only the listing owner can respond

    if (error) { toast.error('Could not update the request.'); return }

    const updated = { ...req, status }
    setRequests(prev => prev.map(r => (r.id === req.id ? updated : r)))

    if (status === 'accepted') {
      toast.success('Request accepted.')
      openDetails(updated) // show their contact details straight away
    } else {
      toast.success('Request declined.')
    }
  }

  const person = selected ? otherPerson(selected) : null
  const isReceived = selected?.to_user === userId

  return (
    <DashboardShell activeNav="requests">
      <h2 className="text-xl font-bold mb-6">Requests</h2>

      {/* Tabs */}
      <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-1 mb-6">
        {([
          ['received', 'Received', received.length],
          ['sent', 'Sent', sent.length],
        ] as const).map(([key, label, count]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-4 py-2 text-sm rounded-lg transition-colors flex items-center gap-2 ${
              tab === key ? 'bg-violet-600 text-white' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {label}
            <span className="text-xs opacity-80">{count}</span>
            {/* Dot for received requests waiting on you */}
            {key === 'received' && pendingReceived > 0 && (
              <span className="h-2 w-2 rounded-full bg-red-500" />
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : list.length === 0 ? (
        <p className="text-muted-foreground">
          {q
            ? `No requests match "${query}".`
            : tab === 'received'
              ? 'No requests received yet.'
              : "You haven't sent any requests yet."}
        </p>
      ) : (
        <div className="space-y-4">
          {list.map(req => {
            const p = otherPerson(req)
            return (
              <div key={req.id} className="p-4 rounded-xl border border-white/10 bg-white/[0.03] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium">{p?.name ?? 'Unknown student'}</p>
                  <p className="text-xs text-muted-foreground">
                    {p?.dept} · {p?.year}yr · {formatDate(req.created_at)}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1 truncate">
                    {tab === 'received' ? 'Wants: ' : 'You asked for: '}
                    <span className="text-foreground">{req.listings?.title ?? 'Listing removed'}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Accept / Decline only for pending requests you received */}
                  {tab === 'received' && req.status === 'pending' ? (
                    <>
                      <Button size="sm" onClick={() => updateStatus(req, 'accepted')} className="bg-green-600 hover:bg-green-500 text-white">
                        Accept
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => updateStatus(req, 'declined')} className="border-red-500/50 text-red-400 hover:bg-red-500/10">
                        Decline
                      </Button>
                    </>
                  ) : (
                    <StatusBadge status={req.status} />
                  )}
                  <Button size="sm" variant="outline" onClick={() => openDetails(req)} className="border-white/10">
                    View details
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Details modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#111118] p-6 space-y-5 shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white text-lg font-bold">
                  {person?.name?.charAt(0) ?? '?'}
                </div>
                <div>
                  <p className="font-semibold">{person?.name ?? 'Unknown student'}</p>
                  <p className="text-xs text-muted-foreground">{person?.dept} · Year {person?.year}</p>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Listing</span>
                <span className="text-right">{selected.listings?.title ?? 'Removed'}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">{isReceived ? 'Received' : 'Sent'}</span>
                <span>{formatDate(selected.created_at)}</span>
              </div>
              <div className="flex justify-between items-center gap-3">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={selected.status} />
              </div>
            </div>

            {/* Contact section depends on the status */}
            <div className="space-y-2 text-sm">
              {selected.status === 'pending' && (
                <p className="text-xs text-muted-foreground">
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
                  <>
                    {contact.phone && (
                      <a
                        href={`https://wa.me/${contact.phone.replace(/\D/g, '')}`}
                        target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-green-400 hover:text-green-300"
                      >
                        <MessageCircle className="h-4 w-4" /> WhatsApp: {formatPhone(contact.phone)}
                      </a>
                    )}
                    {contact.email && (
                      <p className="flex items-center gap-2 text-violet-400"><Mail className="h-4 w-4" /> {contact.email}</p>
                    )}
                    {contact.reg_no && (
                      <p className="flex items-center gap-2 text-muted-foreground"><Hash className="h-4 w-4" /> {contact.reg_no}</p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground italic">
                    This student hasn't shared contact details. Reach out through SRM channels.
                  </p>
                )
              )}
            </div>

            <Button onClick={() => setSelected(null)} className="w-full bg-gradient-to-r from-violet-600 to-violet-500 text-white rounded-xl">
              Close
            </Button>
          </div>
        </div>
      )}
    </DashboardShell>
  )
}