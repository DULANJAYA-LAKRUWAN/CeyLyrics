import type { Metadata } from 'next';
import { Inter, Outfit, Noto_Sans_Sinhala, Abhaya_Libre, Noto_Sans_Tamil } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ProStatusProvider } from '@/components/ProStatusProvider';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-outfit',
  display: 'swap',
});

const notoSinhala = Noto_Sans_Sinhala({
  subsets: ['sinhala', 'latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sinhala-body',
  display: 'swap',
});

const abhayaLibre = Abhaya_Libre({
  subsets: ['sinhala', 'latin'],
  weight: ['600', '700', '800'],
  variable: '--font-sinhala-heading',
  display: 'swap',
});

const notoTamil = Noto_Sans_Tamil({
  subsets: ['tamil', 'latin'],
  weight: ['400', '600', '700'],
  variable: '--font-tamil',
  display: 'swap',
});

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
    <html
      lang="en"
      className={`dark ${inter.variable} ${outfit.variable} ${notoSinhala.variable} ${abhayaLibre.variable} ${notoTamil.variable}`}
    >
      <body className="bg-[#07090E] text-slate-100 min-h-screen flex flex-col antialiased">
        <ProStatusProvider>
          <Navbar />
          <main className="flex-1">
            {children}
          </main>
          <Footer />
        </ProStatusProvider>
      </body>
    </html>
  );
}
