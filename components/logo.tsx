import { cn } from '@/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-grid h-9 w-9 shrink-0 place-items-center rounded-[0.85rem] bg-solid text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]',
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M4 8h13l-3.2-3.2" />
        <path d="M20 16H7l3.2 3.2" />
      </svg>
    </span>
  );
}

export function Wordmark({
  className,
  size = 'md',
}: {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizes = {
    sm: 'text-[1.05rem]',
    md: 'text-[1.2rem]',
    lg: 'text-[1.45rem]',
  }[size];

  return (
    <span
      className={cn(
        'font-display font-extrabold leading-none tracking-[-0.035em] text-ink',
        sizes,
        className
      )}
    >
      SRM<span className="text-cobalt">xchange</span>
    </span>
  );
}
