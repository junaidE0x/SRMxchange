'use client';

import { useState, useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useSearch } from '@/components/search-context';
import {
  Search, LayoutGrid, Package,
  Inbox, Bookmark, Settings, ChevronDown, User, LogOut,
} from 'lucide-react';
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { NotificationBell } from '@/components/notification-bell';
import { LogoMark, Wordmark } from '@/components/logo';
import { PageTransition } from '@/components/page-transition';
import { SPRING_UI } from '@/components/motion';
import { getCurrentUser, signOut } from '@/lib/auth';

const placeholders: Record<string, string> = {
  browse: 'Search listings, students...',
  listings: 'Search my listings...',
  requests: 'Search by student name...',
  saved: 'Search saved listings...',
};

const navItems = [
  { id: 'browse', label: 'Browse', icon: LayoutGrid, href: '/dashboard' },
  { id: 'listings', label: 'My listings', icon: Package, href: '/dashboard/my-listings' },
  { id: 'requests', label: 'Requests', icon: Inbox, href: '/dashboard/requests' },
  { id: 'saved', label: 'Saved', icon: Bookmark, href: '/dashboard/saved' },
  { id: 'settings', label: 'Settings', icon: Settings, href: '/dashboard/settings' },
];

interface DashboardShellProps {
  children: ReactNode;
  activeNav: string;
  search?: string;
  onSearchChange?: (v: string) => void;
}

export function DashboardShell({ children, activeNav }: DashboardShellProps) {
  const router = useRouter();
  const { query, setQuery } = useSearch();
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    async function loadUser() {
      const { profile } = await getCurrentUser();
      setProfile(profile);
    }
    loadUser();
  }, []);

  const handleLogout = async () => {
    await signOut();
    router.push('/');
  };

  const getInitials = (name?: string) => {
    if (!name) return '..';
    return name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="min-h-[100dvh] bg-background">
      {/* Floating top bar */}
      <header className="sticky top-0 z-overlay px-3 pt-3 sm:px-6 sm:pt-4">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-3 rounded-full bg-paper/80 pl-4 pr-2 shadow-float ring-1 ring-ink/5 backdrop-blur-2xl sm:pl-5 sm:pr-2.5">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5" aria-label="SRMxchange home">
            <LogoMark />
            <Wordmark className="hidden sm:inline" />
          </Link>

          {activeNav !== 'settings' ? (
            <div className="relative max-w-md flex-1">
              <Search
                strokeWidth={1.5}
                className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                placeholder={placeholders[activeNav] ?? 'Search...'}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-10 w-full rounded-full bg-paper-2 pl-10 pr-4 text-sm text-ink outline-none transition-all duration-500 ease-spring placeholder:text-muted-foreground/70 focus:bg-paper focus:shadow-[0_0_0_4px_rgba(38,56,232,0.12),inset_0_0_0_1px_rgba(38,56,232,0.45)]"
              />
            </div>
          ) : (
            <div className="flex-1" />
          )}

          <div className="flex shrink-0 items-center gap-2">
            <NotificationBell />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="no-raise pill pill-ghost group h-11 pl-1.5 pr-2.5 text-sm">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-solid text-[0.68rem] font-bold text-white">
                    {getInitials(profile?.name)}
                  </span>
                  <span className="hidden font-semibold sm:block">
                    {profile?.name?.split(' ')[0] ?? '...'}
                  </span>
                  <ChevronDown
                    strokeWidth={1.5}
                    className="hidden h-3.5 w-3.5 text-muted-foreground transition-transform duration-500 ease-spring group-data-[state=open]:rotate-180 sm:block"
                  />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-56 rounded-2xl border-0 bg-paper p-1.5 text-ink shadow-float ring-1 ring-ink/5"
              >
                <DropdownMenuLabel className="px-3 py-2 text-xs font-medium text-muted-foreground">
                  {profile?.name ?? '...'}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-ink/5" />
                <Link href="/dashboard/settings">
                  <DropdownMenuItem className="cursor-pointer rounded-xl focus:bg-paper-2">
                    <User strokeWidth={1.5} className="mr-2 h-4 w-4" /> Profile
                  </DropdownMenuItem>
                </Link>
                <Link href="/dashboard/my-listings">
                  <DropdownMenuItem className="cursor-pointer rounded-xl focus:bg-paper-2">
                    <Package strokeWidth={1.5} className="mr-2 h-4 w-4" /> My listings
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator className="bg-ink/5" />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer rounded-xl text-red-600 focus:bg-red-50 focus:text-red-600"
                >
                  <LogOut strokeWidth={1.5} className="mr-2 h-4 w-4" /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1320px]">
        {/* Sidebar */}
        <aside className="sticky top-[6.25rem] ml-4 mt-5 hidden h-fit w-56 shrink-0 flex-col gap-1 rounded-[1.75rem] bg-paper/65 p-2.5 shadow-[inset_0_0_0_1px_rgba(14,22,38,0.05),0_20px_40px_-32px_rgba(14,22,38,0.3)] backdrop-blur-xl md:flex">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex items-center gap-3 rounded-full px-4 py-3 text-sm font-semibold transition-colors duration-300 ease-spring active:scale-[0.98] ${
                  active
                    ? 'text-white'
                    : 'text-muted-foreground hover:bg-ink/[0.045] hover:text-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="sidebar-pill"
                    className="absolute inset-0 rounded-full bg-solid shadow-[0_16px_28px_-18px_rgba(14,22,38,0.8)]"
                    transition={SPRING_UI}
                  />
                )}
                <item.icon
                  strokeWidth={1.5}
                  className={`relative h-4 w-4 transition-colors duration-300 ${
                    active ? 'text-marigold' : ''
                  }`}
                />
                <span className="relative">{item.label}</span>
              </Link>
            );
          })}
        </aside>

        {/* Main content — animates on route change while the shell stays still */}
        <main className="min-w-0 flex-1 px-4 pb-40 pt-6 sm:px-7 md:pb-10 md:pt-8">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>

      {/* Floating bottom nav — mobile */}
      <nav className="fixed inset-x-3 bottom-3 z-nav rounded-full bg-paper/90 shadow-float ring-1 ring-ink/5 backdrop-blur-2xl md:hidden">
        <div className="flex h-16 items-center justify-around px-1.5">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center gap-1 rounded-full px-3 py-2 transition-colors duration-300 ${
                  active ? 'text-ink' : 'text-muted-foreground'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="mobile-nav-pill"
                    className="absolute inset-0 rounded-2xl bg-ink/[0.06]"
                    transition={SPRING_UI}
                  />
                )}
                <item.icon
                  strokeWidth={1.5}
                  className={`relative h-5 w-5 transition-colors duration-300 ${
                    active ? 'text-cobalt' : ''
                  }`}
                />
                <span className="relative text-[0.625rem] font-semibold">
                  {item.label.split(' ')[0]}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
