import { NextRequest, NextResponse } from 'next/server';
import {
  BillingCycle,
  getProTtlSeconds,
  PlanId,
  PRO_COOKIE_NAME,
  signProSessionToken,
} from '@/lib/monetization';
import { getOrderByExternalSession, getOrderById, markOrderPaid } from '@/lib/orderStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const provider = body?.provider === 'stripe' || body?.provider === 'payhere' ? body.provider : null;

    if (!provider) {
      return NextResponse.json({ success: false, error: 'Invalid payment provider.' }, { status: 400 });
    }

    if (provider === 'payhere') {
      const orderId = typeof body?.orderId === 'string' ? body.orderId.trim() : '';
      if (!orderId) {
        return NextResponse.json({ success: false, error: 'Missing orderId.' }, { status: 400 });
      }

      const order = getOrderById(orderId);
      if (!order || order.status !== 'PAID') {
        return NextResponse.json(
          {
            success: false,
            pending: true,
            error: 'Waiting for PayHere payment confirmation (IPN). Please refresh in a few seconds.',
          },
          { status: 202 }
        );
      }

      const token = signProSessionToken({
        plan: order.plan,
        billingCycle: order.billingCycle,
        currency: order.currency,
        provider: 'payhere',
        email: order.email,
      });
      const response = NextResponse.json({ success: true, isPro: true, plan: order.plan });
      response.cookies.set(PRO_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: getProTtlSeconds(order.billingCycle),
      });
      return response;
    }

    // Stripe checkout session verification
    const sessionId = typeof body?.sessionId === 'string' ? body.sessionId.trim() : '';
    if (!sessionId) {
      return NextResponse.json({ success: false, error: 'Missing Stripe sessionId.' }, { status: 400 });
    }

    const existingOrder = getOrderByExternalSession(sessionId);
    if (existingOrder && existingOrder.status === 'PAID') {
      const token = signProSessionToken({
        plan: existingOrder.plan,
        billingCycle: existingOrder.billingCycle,
        currency: 'USD',
        provider: 'stripe',
        email: existingOrder.email,
      });
      const response = NextResponse.json({ success: true, isPro: true, plan: existingOrder.plan });
      response.cookies.set(PRO_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: getProTtlSeconds(existingOrder.billingCycle),
      });
      return response;
    }

    const stripeSecret = process.env.STRIPE_SECRET_KEY;
    if (!stripeSecret) {
      return NextResponse.json({ success: false, error: 'Stripe is not configured.' }, { status: 503 });
    }

    const stripeRes = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`,
      {
        headers: { Authorization: `Bearer ${stripeSecret}` },
      }
    );
    const session = await stripeRes.json();

    if (!stripeRes.ok || session?.payment_status !== 'paid') {
      return NextResponse.json(
        { success: false, error: 'Stripe payment has not been completed yet.' },
        { status: 402 }
      );
    }

    const rawPlan = session?.metadata?.plan as PlanId | undefined;
    const plan: Exclude<PlanId, 'free'> =
      rawPlan === 'artist' || rawPlan === 'api' ? rawPlan : 'pro';
    const billingCycle: BillingCycle =
      session?.metadata?.billingCycle === 'yearly' ? 'yearly' : 'monthly';
    const email =
      session?.customer_details?.email ||
      session?.customer_email ||
      existingOrder?.email ||
      'member@ceylyrics.com';

    if (session?.metadata?.orderId || sessionId) {
      markOrderPaid(session?.metadata?.orderId || '', sessionId);
    }

    const token = signProSessionToken({
      plan,
      billingCycle,
      currency: 'USD',
      provider: 'stripe',
      email,
    });

    const response = NextResponse.json({ success: true, isPro: true, plan });
    response.cookies.set(PRO_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: getProTtlSeconds(billingCycle),
    });
    return response;
  } catch {
    return NextResponse.json({ success: false, error: 'Failed to verify payment session.' }, { status: 400 });
  }
}
