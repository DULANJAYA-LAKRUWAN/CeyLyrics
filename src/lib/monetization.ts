import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { BillingCycle, CurrencyCode, PlanId } from './monetizationData';

export {
  PRICING_TIERS,
  getAffiliateGear,
  type PlanId,
  type BillingCycle,
  type CurrencyCode,
  type PricingTier,
  type AffiliateGearItem,
} from './monetizationData';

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
const PRO_MONTHLY_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const PRO_YEARLY_TTL_SECONDS = 60 * 60 * 24 * 365; // 365 days
const VALID_PRO_PLANS = new Set<Exclude<PlanId, 'free'>>(['pro', 'artist', 'api']);

export function getProTtlSeconds(billingCycle: BillingCycle): number {
  return billingCycle === 'yearly' ? PRO_YEARLY_TTL_SECONDS : PRO_MONTHLY_TTL_SECONDS;
}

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
  const ttlSeconds = getProTtlSeconds(payload.billingCycle);
  const fullPayload: ProSession = {
    ...payload,
    typ: 'pro_session',
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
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

/**
 * Verifies Stripe-Signature header (HMAC-SHA256 with 5-minute replay tolerance).
 */
export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string
): boolean {
  if (!signatureHeader) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(',').map((kv) => {
      const [k, v] = kv.split('=');
      return [k?.trim(), v?.trim()];
    })
  );
  const timestamp = Number(parts['t']);
  const v1 = parts['v1'];
  if (!Number.isFinite(timestamp) || !v1) return false;

  // Reject signatures older than 5 minutes
  if (Math.abs(Math.floor(Date.now() / 1000) - timestamp) > 300) {
    return false;
  }

  const expected = crypto
    .createHmac('sha256', webhookSecret)
    .update(`${timestamp}.${rawBody}`, 'utf-8')
    .digest('hex');

  const a = Buffer.from(expected, 'utf-8');
  const b = Buffer.from(v1, 'utf-8');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
