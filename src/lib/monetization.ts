import crypto from 'crypto';
import { cookies } from 'next/headers';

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
  const items: AffiliateGearItem[] = [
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
  return items;
}

export interface ProSession {
  typ: 'pro_session';
  plan: Exclude<PlanId, 'free'>;
  billingCycle: BillingCycle;
  currency: CurrencyCode;
  provider: 'payhere' | 'stripe' | 'sandbox';
  email: string;
  exp: number;
}

export const PRO_COOKIE_NAME = 'ceylyrics_pro';
const PRO_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const VALID_PRO_PLANS = new Set<Exclude<PlanId, 'free'>>(['pro', 'artist', 'api']);

function getMonetizationSecret(): Buffer {
  const baseSecret =
    process.env.CEYLYRICS_PRO_SECRET ||
    process.env.CEYLYRICS_SESSION_SECRET ||
    (process.env.NODE_ENV !== 'production' ? 'ceylyrics-dev-only-pro-secret-change-me' : '');

  if (!baseSecret) {
    throw new Error('CEYLYRICS_PRO_SECRET or CEYLYRICS_SESSION_SECRET must be set in production.');
  }

  // Domain-separated HMAC key isolated from admin session cookies
  return crypto.createHmac('sha256', baseSecret).update('ceylyrics:pro_session:v1').digest();
}

export function signProSessionToken(payload: Omit<ProSession, 'exp' | 'typ'>): string {
  const fullPayload: ProSession = {
    ...payload,
    typ: 'pro_session',
    exp: Math.floor(Date.now() / 1000) + PRO_TTL_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', getMonetizationSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyProSessionToken(token: string | undefined): ProSession | null {
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  try {
    const expectedSig = crypto.createHmac('sha256', getMonetizationSecret()).update(encoded).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8')) as Partial<ProSession>;
    if (
      parsed.typ !== 'pro_session' ||
      !parsed.plan ||
      !VALID_PRO_PLANS.has(parsed.plan) ||
      typeof parsed.exp !== 'number' ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return parsed as ProSession;
  } catch {
    return null;
  }
}

export async function getProSession(): Promise<ProSession | null> {
  const cookieStore = await cookies();
  return verifyProSessionToken(cookieStore.get(PRO_COOKIE_NAME)?.value);
}

export function md5Upper(input: string): string {
  return crypto.createHash('md5').update(input).digest('hex').toUpperCase();
}

/**
 * Official PayHere Checkout MD5 signature:
 * UPPER(MD5(merchant_id + order_id + amount_formatted + currency + UPPER(MD5(merchant_secret))))
 */
export function generatePayHereHash(params: {
  merchantId: string;
  orderId: string;
  amount: number;
  currency: 'LKR' | 'USD';
  merchantSecret: string;
}): string {
  const formattedAmount = params.amount.toFixed(2);
  const hashedSecret = md5Upper(params.merchantSecret);
  return md5Upper(`${params.merchantId}${params.orderId}${formattedAmount}${params.currency}${hashedSecret}`);
}

export function verifyPayHereIpnSignature(params: {
  merchantId: string;
  orderId: string;
  payhereAmount: string;
  payhereCurrency: string;
  statusCode: string;
  md5sig: string;
  merchantSecret: string;
}): boolean {
  const hashedSecret = md5Upper(params.merchantSecret);
  const localSig = md5Upper(
    `${params.merchantId}${params.orderId}${params.payhereAmount}${params.payhereCurrency}${params.statusCode}${hashedSecret}`
  );
  const a = Buffer.from(localSig, 'utf-8');
  const b = Buffer.from(params.md5sig.toUpperCase(), 'utf-8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
