import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { TurfArenaProvider } from '@/context/TurfArenaContext';
import { AppShell } from '@/components/AppShell';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Turf Arena — Book Premier Football, Cricket & Multi-Sport Turfs',
  description:
    'Discover and book floodlit football, box cricket, badminton, and padel turf arenas with instant slot checkout, club management, and owner schedule operations.',
  openGraph: {
    title: 'Turf Arena — Book Premier Football, Cricket & Multi-Sport Turfs',
    description:
      'Discover and book floodlit football, box cricket, badminton, and padel turf arenas with instant slot checkout, club management, and owner schedule operations.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Turf Arena — Book Premier Football, Cricket & Multi-Sport Turfs',
    description:
      'Discover and book floodlit football, box cricket, badminton, and padel turf arenas with instant slot checkout, club management, and owner schedule operations.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakartaSans.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased bg-[#FAF8F5] text-[#141e18]">
        <TurfArenaProvider>
          <AppShell>{children}</AppShell>
        </TurfArenaProvider>
      </body>
    </html>
  );
}
