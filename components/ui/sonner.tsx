'use client';

import { Toaster as Sonner } from 'sonner';
import { useTheme } from '@/components/theme-toggle';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme } = useTheme();

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast !rounded-2xl !border-0 !bg-paper !text-ink !shadow-float !text-sm !font-medium',
          description: 'group-[.toast]:!text-muted-foreground',
          actionButton: 'group-[.toast]:!bg-solid group-[.toast]:!text-white',
          cancelButton: 'group-[.toast]:!bg-paper-2 group-[.toast]:!text-ink',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
