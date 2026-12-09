export type PlanId = 'free' | 'pro' | 'artist' | 'api';
export type BillingCycle = 'monthly' | 'yearly';
export type CurrencyCode = 'LKR' | 'USD';

export interface PricingTier {
  id: PlanId;
  name: string;
  tagline: string;
  badge?: string;
  priceLkrMonthly: number;
  priceLkrYearly: number;
  priceUsdMonthly: number;
  priceUsdYearly: number;
  features: string[];
  ctaLabel: string;
  highlighted?: boolean;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'free',
    name: 'Listener Free',
    tagline: 'Everything you need to sing along and explore Sri Lankan music.',
    priceLkrMonthly: 0,
    priceLkrYearly: 0,
    priceUsdMonthly: 0,
    priceUsdYearly: 0,
    features: [
      '1,095+ Sinhala, Singlish & English lyrics',
      'Interactive guitar & piano chord charts',
      'Synchronized Karaoke Studio playback',
      'Up to 5 saved offline stage setlists',
      '3 AI semantic & meaning queries / day',
    ],
    ctaLabel: 'Current Free Tier',
  },
  {
    id: 'pro',
    name: 'CeyLyrics Pro',
    tagline: 'Built for gigging musicians, vocalists, YouTube creators & superfans.',
    badge: 'Most Popular',
    highlighted: true,
    priceLkrMonthly: 490,
    priceLkrYearly: 4500,
    priceUsdMonthly: 4.99,
    priceUsdYearly: 45,
    features: [
      '100% Ad-Free across Lyrics, Chords & Karaoke',
      'Printable Vector PDF Chord & Stage Sheets',
      'Unlimited Offline Stage Setlists & Vault',
      'Unlimited AI Semantic & Meaning Assistant',
      '1-Click .LRC & .SRT YouTube Subtitle Exports',
    ],
    ctaLabel: 'Upgrade to Pro',
  },
  {
    id: 'artist',
    name: 'CeyLyrics for Artists',
    tagline: 'Official artist verification, analytics & direct fan monetization.',
    badge: 'B2B Creator',
    priceLkrMonthly: 2500,
    priceLkrYearly: 24000,
    priceUsdMonthly: 19.99,
    priceUsdYearly: 190,
    features: [
      'Verified Artist Badge across all tracks',
      'Priority lyrics & official ChordPro publishing',
      'Pin concert tickets & merch links on song pages',
      'Search & chord transposition analytics desk',
      'Whitelisted YouTube lyric video partnership',
    ],
    ctaLabel: 'Claim Artist Profile',
  },
  {
    id: 'api',
    name: 'Enterprise Data API',
    tagline: 'Commercial licensing for karaoke venues, TV/radio & AI labs.',
    priceLkrMonthly: 14500,
    priceLkrYearly: 145000,
    priceUsdMonthly: 49,
    priceUsdYearly: 490,
    features: [
      '1,000 req/min REST JSON catalog & phonetic API',
      'Synchronized karaoke timestamps & ChordPro feed',
      'Commercial venue & broadcast licensing',
      'Dedicated webhook & dataset sync support',
    ],
    ctaLabel: 'Request API Access',
  },
];

export interface AffiliateGearItem {
  id: string;
  name: string;
  category: 'Capo' | 'Guitar' | 'Tuner' | 'Audio';
  reason: string;
  priceLkr: string;
  priceUsd: string;
  url: string;
}

export function getAffiliateGear(suggestedCapo = 0): AffiliateGearItem[] {
  const amazonTag = process.env.NEXT_PUBLIC_AMAZON_TAG || 'ceylyrics-20';
  return [
    {
      id: 'capo-pro',
      name: 'D’Addario NS Tri-Action Guitar Capo',
      category: 'Capo',
      reason:
        suggestedCapo > 0
          ? `Recommended for this track (Capo Fret ${suggestedCapo}) for buzz-free acoustic tone.`
          : 'Essential for quick key changes on Sinhala acoustic & Sarala Gee tracks.',
      priceLkr: 'LKR 4,800',
      priceUsd: '$19.95',
      url: `https://www.amazon.com/s?k=D%27Addario+NS+Guitar+Capo&tag=${encodeURIComponent(amazonTag)}`,
    },
    {
      id: 'tuner-clip',
      name: 'Snark SN5X Clip-On Chromatic Tuner',
      category: 'Tuner',
      reason: 'Fast, stage-ready tuning for acoustic guitar, ukulele & bass.',
      priceLkr: 'LKR 3,500',
      priceUsd: '$14.99',
      url: `https://www.amazon.com/s?k=Snark+Clip+On+Guitar+Tuner&tag=${encodeURIComponent(amazonTag)}`,
    },
    {
      id: 'guitar-acoustic',
      name: 'Yamaha F310 Full-Size Acoustic Guitar',
      category: 'Guitar',
      reason: 'Sri Lanka’s favorite warm-tone acoustic guitar for beginners & campfire jams.',
      priceLkr: 'LKR 58,000',
      priceUsd: '$179.99',
      url: `https://www.amazon.com/s?k=Yamaha+F310+Acoustic+Guitar&tag=${encodeURIComponent(amazonTag)}`,
    },
    {
      id: 'mic-karaoke',
      name: 'Audio-Technica ATR2100x-USB Studio Mic',
      category: 'Audio',
      reason: 'Crystal-clear USB/XLR vocals for home karaoke & YouTube Sinhala covers.',
      priceLkr: 'LKR 24,500',
      priceUsd: '$79.00',
      url: `https://www.amazon.com/s?k=Audio-Technica+ATR2100x+USB&tag=${encodeURIComponent(amazonTag)}`,
    },
  ];
}
