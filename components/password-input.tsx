'use client';

import { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';

// Password field with a lock icon on the left and a show/hide toggle on the right.
// Accepts the same props as <Input> (value, onChange, id, name, placeholder, etc.)
type Props = Omit<React.ComponentProps<typeof Input>, 'type'>;

export function PasswordInput({ className = '', ...props }: Props) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <Lock
        className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        strokeWidth={1.5}
      />
      <Input
        {...props}
        type={show ? 'text' : 'password'}
        // pl-10 leaves room for the lock icon, pr-11 for the eye button
        className={`pl-10 pr-11 ${className}`}
      />
      <button
        type="button" // important: stops the click from submitting the form
        onClick={() => setShow((s) => !s)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors duration-300 ease-spring hover:bg-ink/[0.05] hover:text-ink"
      >
        {show ? <EyeOff className="h-4 w-4" strokeWidth={1.5} /> : <Eye className="h-4 w-4" strokeWidth={1.5} />}
      </button>
    </div>
  );
}
