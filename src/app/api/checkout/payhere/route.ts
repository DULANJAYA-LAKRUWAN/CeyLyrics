import { NextRequest, NextResponse } from 'next/server';
import {
  BillingCycle,
  generatePayHereHash,
  PlanId,
  PRICING_TIERS,
} from '@/lib/monetization';
import { createOrder } from '@/lib/orderStore';

const VALID_PLANS = new Set<Exclude<PlanId, 'free'>>(['pro', 'artist', 'api']);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const requestedPlan = body?.plan;
    if (requestedPlan && !VALID_PLANS.has(requestedPlan)) {
      return NextResponse.json({ success: false, error: 'Invalid plan selected.' }, { status: 400 });
    }
    const planId: Exclude<PlanId, 'free'> = requestedPlan || 'pro';
    const billingCycle: BillingCycle = body?.billingCycle === 'yearly' ? 'yearly' : 'monthly';
    const currency: 'LKR' | 'USD' = body?.currency === 'USD' ? 'USD' : 'LKR';
    const email = typeof body?.email === 'string' && body.email.includes('@') ? body.email.trim() : 'listener@ceylyrics.com';

    const tier = PRICING_TIERS.find((t) => t.id === planId);
    if (!tier) {
      return NextResponse.json({ success: false, error: 'Invalid plan selected.' }, { status: 400 });
    }

    const amount =
      currency === 'LKR'
        ? billingCycle === 'yearly'
          ? tier.priceLkrYearly
          : tier.priceLkrMonthly
        : billingCycle === 'yearly'
          ? tier.priceUsdYearly
          : tier.priceUsdMonthly;

    const orderId = `CEY-${planId.toUpperCase()}-${Date.now()}`;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const merchantId = process.env.PAYHERE_MERCHANT_ID;
    const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
    const isSandbox = process.env.PAYHERE_SANDBOX !== 'false';

    if (!merchantId || !merchantSecret) {
      return NextResponse.json({
        success: true,
        configured: false,
        mode: 'sandbox-preview',
        orderId,
        amount,
        currency,
        planName: `${tier.name} (${billingCycle})`,
        message: 'PayHere Merchant credentials are not set in .env yet. Use Instant Sandbox Preview or add PAYHERE_MERCHANT_ID & PAYHERE_MERCHANT_SECRET.',
      });
    }

    createOrder({
      orderId,
      provider: 'payhere',
      plan: planId,
      billingCycle,
      currency,
      amount,
      email,
    });

    const hash = generatePayHereHash({
      merchantId,
      orderId,
      amount,
      currency,
      merchantSecret,
    });

    const checkoutUrl = isSandbox
      ? 'https://sandbox.payhere.lk/pay/checkout'
      : 'https://www.payhere.lk/pay/checkout';

    return NextResponse.json({
      success: true,
      configured: true,
      mode: isSandbox ? 'payhere-sandbox' : 'payhere-live',
      checkoutUrl,
      fields: {
        merchant_id: merchantId,
        return_url: `${siteUrl}/pricing?status=success&provider=payhere&order=${orderId}`,
        cancel_url: `${siteUrl}/pricing?status=cancelled&provider=payhere`,
        notify_url: `${siteUrl}/api/checkout/payhere/notify`,
        order_id: orderId,
        items: `${tier.name} — ${billingCycle}`,
        currency,
        amount: amount.toFixed(2),
        first_name: 'CeyLyrics',
        last_name: 'Member',
        email,
        phone: '0770000000',
        address: 'Colombo',
        city: 'Colombo',
        country: 'Sri Lanka',
        hash,
      },
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to prepare PayHere checkout.' }, { status: 400 });
  }
}
