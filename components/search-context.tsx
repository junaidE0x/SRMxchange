'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

// Shared search text. The default value means pages outside the provider
// (like the listing detail page) still work, they just can't search.
const SearchContext = createContext({ query: '', setQuery: (_q: string) => {} })

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [query, setQuery] = useState('')
  const pathname = usePathname()

  // Clear the search when you move to another page, so a leftover
  // "ravi" in Requests doesn't silently filter your Saved page
  useEffect(() => { setQuery('') }, [pathname])

  return (
    <SearchContext.Provider value={{ query, setQuery }}>
      {children}
    </SearchContext.Provider>
  )
}

export const useSearch = () => useContext(SearchContext)