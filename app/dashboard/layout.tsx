import { SearchProvider } from '@/components/search-context'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <SearchProvider>{children}</SearchProvider>
}