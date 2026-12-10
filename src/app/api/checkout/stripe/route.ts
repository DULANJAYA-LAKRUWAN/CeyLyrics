import { NextRequest, NextResponse } from 'next/server';
import { BillingCycle, PlanId, PRICING_TIERS } from '@/lib/monetization';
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
    const email = typeof body?.email === 'string' && body.email.includes('@') ? body.email.trim() : undefined;

    const tier = PRICING_TIERS.find((t) => t.id === planId);
    if (!tier) {
      return NextResponse.json({ success: false, error: 'Invalid plan selected.' }, { status: 400 });
    }

    const stripeSecret = process.env.STRIPE_SECRET_KEY;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const unitAmountCents = Math.round(
      (billingCycle === 'yearly' ? tier.priceUsdYearly : tier.priceUsdMonthly) * 100
    );

    if (!stripeSecret) {
      return NextResponse.json({
        success: true,
        configured: false,
        mode: 'sandbox-preview',
        planName: `${tier.name} (${billingCycle})`,
        amountUsd: (unitAmountCents / 100).toFixed(2),
        message: 'STRIPE_SECRET_KEY is not set in .env yet. Use Instant Sandbox Preview or add STRIPE_SECRET_KEY.',
      });
    }

    const orderId = `CEY-STR-${planId.toUpperCase()}-${Date.now()}`;
    const params = new URLSearchParams();
    params.append('mode', 'subscription');
    params.append('success_url', `${siteUrl}/pricing?status=success&provider=stripe&session_id={CHECKOUT_SESSION_ID}`);
    params.append('cancel_url', `${siteUrl}/pricing?status=cancelled&provider=stripe`);
    params.append('line_items[0][quantity]', '1');
    params.append('line_items[0][price_data][currency]', 'usd');
    params.append('line_items[0][price_data][unit_amount]', String(unitAmountCents));
    params.append('line_items[0][price_data][recurring][interval]', billingCycle === 'yearly' ? 'year' : 'month');
    params.append('line_items[0][price_data][product_data][name]', `${tier.name} (${billingCycle})`);
    params.append('metadata[orderId]', orderId);
    params.append('metadata[plan]', planId);
    params.append('metadata[billingCycle]', billingCycle);
    if (email) {
      params.append('customer_email', email);
    }

    const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${stripeSecret}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await stripeRes.json();
    if (!stripeRes.ok || !data?.url) {
      return NextResponse.json(
        { success: false, error: data?.error?.message || 'Stripe Checkout session creation failed.' },
        { status: 502 }
      );
    }

    createOrder({
      orderId,
      provider: 'stripe',
      plan: planId,
      billingCycle,
      currency: 'USD',
      amount: unitAmountCents / 100,
      email: email || 'listener@ceylyrics.com',
      externalSessionId: data.id,
    });

    return NextResponse.json({
      success: true,
      configured: true,
      mode: 'stripe-live',
      orderId,
      checkoutUrl: data.url,
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to initialize Stripe Checkout.' }, { status: 400 });
  }
}
