'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Package, MessageCircle, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { supabase } from '@/lib/supabase';
import { getCurrentUser } from '@/lib/auth';

type NotifType = 'request' | 'listing' | 'system';

interface AppNotification {
  id: string;
  type: NotifType;
  title: string;
  description: string;
  time: string;
  read: boolean;
  href?: string;
}

const SPRING: any = [0.32, 0.72, 0, 1];

const iconMap = {
  request: MessageCircle,
  listing: Package,
  system: Info,
};

const colorMap = {
  request: 'text-cobalt bg-[color:var(--tint-books-bg)]',
  listing: 'text-[color:var(--tint-electronics-fg)] bg-[color:var(--tint-electronics-bg)]',
  system: 'text-[color:var(--tint-notes-fg)] bg-[color:var(--tint-notes-bg)]',
};

function readKey(userId: string) {
  return `rex-notif-read-${userId}`;
}

function loadReadIds(userId: string): Set<string> {
  try {
    const raw = localStorage.getItem(readKey(userId));
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function saveReadIds(userId: string, ids: Set<string>) {
  localStorage.setItem(readKey(userId), JSON.stringify(Array.from(ids)));
}

function timeAgo(iso?: string | null) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return formatDistanceToNow(date, { addSuffix: true });
}

function listingTitle(row: any) {
  const nested = row?.listings ?? row?.listing;
  const listing = Array.isArray(nested) ? nested[0] : nested;
  return listing?.title || 'a listing';
}

function profileName(row: any) {
  const nested = row?.profiles ?? row?.profile;
  const profile = Array.isArray(nested) ? nested[0] : nested;
  return profile?.name || 'A student';
}

export function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  const unread = notifications.filter((n) => !n.read).length;

  const loadNotifications = async (uid: string) => {
    const readIds = loadReadIds(uid);

    const incomingQuery = await supabase
      .from('requests')
      .select(`
        id, status, created_at, from_user, to_user, listing_id,
        listings(title),
        profiles!requests_from_user_fkey(name)
      `)
      .eq('to_user', uid)
      .order('created_at', { ascending: false })
      .limit(20);

    let incoming: any[] | null = null;
    if (!incomingQuery.error && incomingQuery.data) {
      incoming = incomingQuery.data;
    } else {
      const fallback = await supabase
        .from('requests')
        .select('id, status, created_at, from_user, to_user, listing_id')
        .eq('to_user', uid)
        .limit(20);
      incoming = fallback.data;
    }

    const outgoingQuery = await supabase
      .from('requests')
      .select(`id, status, created_at, from_user, to_user, listing_id, listings(title)`)
      .eq('from_user', uid)
      .neq('status', 'pending')
      .order('created_at', { ascending: false })
      .limit(10);

    let outgoing: any[] | null = outgoingQuery.data;
    if (outgoingQuery.error) {
      const fallback = await supabase
        .from('requests')
        .select('id, status, created_at, from_user, to_user, listing_id')
        .eq('from_user', uid)
        .neq('status', 'pending')
        .limit(10);
      outgoing = fallback.data;
    }

    const rows = incoming || [];
    const rawListingIds = [...rows, ...(outgoing || [])]
      .map((r: any) => r.listing_id)
      .filter(Boolean);
    const listingIds = rawListingIds.filter((v, i, a) => a.indexOf(v) === i);

    const rawUserIds = rows.map((r: any) => r.from_user).filter(Boolean);
    const fromUserIds = rawUserIds.filter((v, i, a) => a.indexOf(v) === i);

    const needsListings = [...rows, ...(outgoing || [])].some((r: any) => !listingTitle(r) || listingTitle(r) === 'a listing');
    const needsNames = rows.some((r: any) => profileName(r) === 'A student');

    let listingsMap = new Map<string, any>();
    let profilesMap = new Map<string, any>();

    if (needsListings && listingIds.length) {
      const { data } = await supabase.from('listings').select('id, title').in('id', listingIds);
      listingsMap = new Map((data || []).map((l: any) => [String(l.id), l]));
    }
    if (needsNames && fromUserIds.length) {
      const { data } = await supabase.from('profiles').select('id, name').in('id', fromUserIds);
      profilesMap = new Map((data || []).map((p: any) => [String(p.id), p]));
    }

    const mappedIncoming: AppNotification[] = rows.map((req: any) => {
      const listing = listingsMap.get(String(req.listing_id));
      const profile = profilesMap.get(String(req.from_user));
      const title = listing?.title || listingTitle(req);
      const name = profile?.name || profileName(req);
      const pending = req.status === 'pending' || !req.status;
      return {
        id: `in-${req.id}`,
        type: 'request' as const,
        title: pending ? 'New connection request' : `Request ${req.status}`,
        description: pending
          ? `${name} wants to connect on "${title}"`
          : `${name}'s request for "${title}" is ${req.status}`,
        time: timeAgo(req.created_at),
        read: readIds.has(`in-${req.id}`) || !pending,
        href: '/dashboard/requests',
      };
    });

    const mappedOutgoing: AppNotification[] = (outgoing || []).map((req: any) => {
      const listing = listingsMap.get(String(req.listing_id));
      const title = listing?.title || listingTitle(req);
      return {
        id: `out-${req.id}`,
        type: 'listing' as const,
        title: `Request ${req.status}`,
        description: `Your request for "${title}" was ${req.status}`,
        time: timeAgo(req.created_at),
        read: readIds.has(`out-${req.id}`),
        href: '/dashboard/requests',
      };
    });

    const combined = [...mappedIncoming, ...mappedOutgoing].slice(0, 20);
    setNotifications(combined);
  };

  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        const { user } = await getCurrentUser();
        if (!user || cancelled) return;

        setUserId(user.id);
        await loadNotifications(user.id);

        // Remove any existing channel first before creating a new one
        if (channelRef.current) {
          await supabase.removeChannel(channelRef.current);
          channelRef.current = null;
        }
        if (cancelled) return;

        channelRef.current = supabase
          .channel(`requests-notif-${user.id}-${Date.now()}`)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'requests', filter: `to_user=eq.${user.id}` },
            () => loadNotifications(user.id)
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'requests', filter: `from_user=eq.${user.id}` },
            () => loadNotifications(user.id)
          )
          .subscribe();
      } catch (err) {
        // A failed load shows "No notifications" instead of an endless spinner
        console.error('Notifications failed to load:', err);
      } finally {
        // Runs on success, failure and no-user alike, so the spinner can never get stuck
        if (!cancelled) setLoading(false);
      }
    }

    init();

    return () => {
      cancelled = true;
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const markAllRead = () => {
    if (!userId) return;
    const ids = new Set(notifications.map((n) => n.id));
    saveReadIds(userId, ids);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const openNotification = (n: AppNotification) => {
    if (userId && !n.read) {
      const ids = loadReadIds(userId);
      ids.add(n.id);
      saveReadIds(userId, ids);
      setNotifications((prev) =>
        prev.map((item) => (item.id === n.id ? { ...item, read: true } : item))
      );
    }
    setOpen(false);
    if (n.href) router.push(n.href);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => {
          setOpen((v) => !v);
          if (userId) loadNotifications(userId);
        }}
        aria-label="Notifications"
        className="no-raise group grid h-11 w-11 place-items-center rounded-full bg-paper/80 ring-1 ring-ink/5 transition-all duration-500 ease-spring hover:bg-paper hover:ring-cobalt/40 hover:shadow-[0_10px_24px_-14px_rgba(38,56,232,0.8)] active:scale-95"
      >
        <Bell strokeWidth={1.5} className="h-4 w-4 text-ink transition-colors duration-300 group-hover:text-cobalt" />
        {unread > 0 && (
          <span className="absolute right-2.5 top-2.5 flex">
            <span className="animate-pulse-dot h-2.5 w-2.5 rounded-full bg-cobalt" />
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.35, ease: SPRING }}
            className="absolute right-0 z-50 mt-3 w-[20rem] overflow-hidden rounded-[1.75rem] bg-paper shadow-float ring-1 ring-ink/5 sm:w-80"
          >
            <div className="flex items-center justify-between border-b border-ink/5 px-5 py-4">
              <span className="font-display text-base font-bold tracking-[-0.02em] text-ink">
                Notifications
              </span>
              {unread > 0 && (
                <button
                  onClick={markAllRead}
                  className="no-raise text-xs font-semibold text-cobalt transition-colors hover:text-cobalt-deep"
                >
                  Mark all read
                </button>
              )}
            </div>
            <div className="scrollbar-hide max-h-80 overflow-y-auto">
              {loading ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">Loading...</p>
              ) : notifications.length === 0 ? (
                <p className="px-5 py-10 text-center text-sm leading-relaxed text-muted-foreground">
                  No notifications yet. You will see connection requests here.
                </p>
              ) : (
                notifications.map((n) => {
                  const Icon = iconMap[n.type];
                  return (
                    <button
                      type="button"
                      key={n.id}
                      onClick={() => openNotification(n)}
                      className={`no-raise flex w-full gap-3 border-b border-ink/[0.04] px-5 py-3.5 text-left transition-colors hover:bg-paper-2 ${
                        !n.read ? 'bg-paper-2' : ''
                      }`}
                    >
                      <div className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${colorMap[n.type]}`}>
                        <Icon strokeWidth={1.5} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold leading-tight text-ink">{n.title}</p>
                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{n.description}</p>
                        {n.time && <p className="mt-1.5 text-[0.68rem] text-muted-foreground/70">{n.time}</p>}
                      </div>
                      {!n.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cobalt" />}
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
