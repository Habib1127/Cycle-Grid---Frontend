/**
 * Root Next.js App Router Layout
 * ------------------------------
 * Loads Google Fonts (Bricolage Grotesque, DM Sans, IBM Plex Mono), global
 * Tailwind CSS variables, Theme/Auth providers, and the AI assistant widget.
 */

import type { Metadata } from 'next';
import { Bricolage_Grotesque, DM_Sans, IBM_Plex_Mono } from 'next/font/google';
import { ThemeProvider } from '@/lib/theme';
import { AuthProvider } from '@/lib/auth';
import { AiAssistant } from '@/components/AiAssistant';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['500', '600', '700'],
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  weight: ['400', '500', '600', '700'],
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'CycleGrid — Smart Waste Collection & Recycling Platform',
  description:
    'Request waste pickups, schedule operators, track verified payments, and measure recycling impact across your city.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="bg-canvas text-ink antialiased">
        <ThemeProvider>
          <AuthProvider>
            {children}
            <AiAssistant />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
