import type { Metadata } from 'next';
import {
  Space_Grotesk,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AS Express — Fast, Reliable Global Logistics Solutions | New Delhi',
  description:
    'New Delhi-based domestic and international courier and logistics company operating since 2008. Air express, ocean freight, customs clearance, and e-commerce fulfillment across 12+ global corridors.',
  openGraph: {
    title: 'AS Express — Fast, Reliable Global Logistics Solutions',
    description:
      'End-to-end domestic, air, ocean, and e-commerce shipping from New Delhi to 12+ global corridors since 2008.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AS Express — Fast, Reliable Global Logistics Solutions',
    description:
      'End-to-end domestic, air, ocean, and e-commerce shipping from New Delhi to 12+ global corridors since 2008.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetBrainsMono.variable} dark`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#06070A] text-white antialiased selection:bg-[#FF4F00] selection:text-white"
      >
        {children}
      </body>
    </html>
  );
}
