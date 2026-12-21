import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

// Self-hosted copies of the Google Fonts files (latin subset, variable
// weight; licences in app/fonts/OFL-*.txt), so the build no longer fetches
// fonts.googleapis.com and can't fail when that request does.
const spaceGrotesk = localFont({
  src: './fonts/SpaceGrotesk-latin.woff2',
  weight: '600 700',
  variable: '--font-space-grotesk',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

const plusJakartaSans = localFont({
  src: './fonts/PlusJakartaSans-latin.woff2',
  weight: '400 600',
  variable: '--font-plus-jakarta',
  display: 'swap',
  adjustFontFallback: 'Arial',
});

const jetBrainsMono = localFont({
  src: './fonts/JetBrainsMono-latin.woff2',
  weight: '400 500',
  variable: '--font-jetbrains-mono',
  display: 'swap',
  adjustFontFallback: false,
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
