import './globals.css';
import type { Metadata } from 'next';
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { MotionProvider } from '@/components/motion';
import { ThemeProvider, ThemeToggle, themeInitScript } from '@/components/theme-toggle';

const display = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const body = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'SRMxchange — SRM KTR Student Resource Exchange',
  description: 'Exchange smarter, study better. The marketplace for SRM Kattankulathur students.',
  openGraph: {
    title: 'SRMxchange — SRM KTR Student Resource Exchange',
    description: 'Exchange smarter, study better. The marketplace for SRM Kattankulathur students.',
  },
  viewport: 'width=device-width, initial-scale=1',
  themeColor: '#F2F4F8',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <body className="bg-background text-foreground antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Fixed silver-paper light. Static, cheap to paint, never scrolls. */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div
            className="absolute -left-[14%] -top-[20%] h-[46rem] w-[46rem] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(38,56,232,0.10) 0%, transparent 62%)',
            }}
          />
          <div
            className="absolute -right-[10%] -top-[12%] h-[38rem] w-[38rem] rounded-full"
            style={{
              background: 'radial-gradient(circle, rgba(255,176,33,0.15) 0%, transparent 60%)',
            }}
          />
        </div>

        <ThemeProvider defaultTheme="light">
          <MotionProvider>{children}</MotionProvider>
          <ThemeToggle />
          <Toaster position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
