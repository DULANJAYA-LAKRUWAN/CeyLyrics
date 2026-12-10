import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://ceylyrics.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CeyLyrics — AI-First Sri Lankan Music Knowledge Platform',
    template: '%s | CeyLyrics',
  },
  description: 'The definitive digital home for Sri Lankan music. Explore Sinhala & Tamil lyrics, guitar chords, karaoke, artist encyclopedias, and AI natural language search.',
  keywords: ['Sinhala lyrics', 'Tamil lyrics', 'Guitar chords Sri Lanka', 'Amaradeva', 'Kasun Kalhara', 'Victor Ratnayake', 'Sarala Gee', 'CeyLyrics'],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'CeyLyrics — AI-Powered Sri Lankan Music Ecosystem',
    description: 'Preserving, organizing, and enriching Sri Lankan music with lyrics, chords, karaoke, and AI search.',
    url: siteUrl,
    siteName: 'CeyLyrics',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CeyLyrics — Sri Lankan Lyrics, Chords & Karaoke',
    description: 'Explore Sinhala lyrics, Singlish transliterations, guitar chords, and synced karaoke.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#07090E] text-slate-100 min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
