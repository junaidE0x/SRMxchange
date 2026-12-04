'use client'

import { useState } from 'react'
import { Lock, Eye, EyeOff } from 'lucide-react'
import { Input } from '@/components/ui/input'

// Password field with a lock icon on the left and a show/hide toggle on the right.
// Accepts the same props as <Input> (value, onChange, id, name, placeholder, etc.)
type Props = Omit<React.ComponentProps<typeof Input>, 'type'>

export function PasswordInput({ className = '', ...props }: Props) {
  const [show, setShow] = useState(false)

  return (
    <div className="relative">
      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
      <Input
        {...props}
        type={show ? 'text' : 'password'}
        // pl-10 leaves room for the lock icon, pr-10 for the eye button
        className={`pl-10 pr-10 ${className}`}
      />
      <button
        type="button" // important: stops the click from submitting the form
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  )
}