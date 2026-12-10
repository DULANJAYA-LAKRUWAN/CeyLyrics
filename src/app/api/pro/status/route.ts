import { NextRequest, NextResponse } from 'next/server';
import {
  BillingCycle,
  CurrencyCode,
  getProSession,
  getProTtlSeconds,
  PlanId,
  PRO_COOKIE_NAME,
  signProSessionToken,
} from '@/lib/monetization';

export async function GET() {
  const session = await getProSession();
  const demoModeEnabled = process.env.NODE_ENV !== 'production' || process.env.ALLOW_PRO_DEMO === 'true';
  return NextResponse.json(
    {
      success: true,
      isPro: Boolean(session),
      session,
      demoModeEnabled,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(request: NextRequest) {
  const demoModeEnabled = process.env.NODE_ENV !== 'production' || process.env.ALLOW_PRO_DEMO === 'true';
  if (!demoModeEnabled) {
    return NextResponse.json(
      { success: false, error: 'Sandbox Pro activation is disabled in production. Use PayHere or Stripe checkout.' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const rawPlan = body?.plan as PlanId;
    const plan: Exclude<PlanId, 'free'> =
      rawPlan === 'artist' || rawPlan === 'api' || rawPlan === 'pro' ? rawPlan : 'pro';
    const billingCycle: BillingCycle = body?.billingCycle === 'yearly' ? 'yearly' : 'monthly';
    const currency: CurrencyCode = body?.currency === 'USD' ? 'USD' : 'LKR';
    const email = typeof body?.email === 'string' && body.email.includes('@') ? body.email.trim() : 'member@ceylyrics.com';

    const token = signProSessionToken({
      plan,
      billingCycle,
      currency,
      provider: 'sandbox',
      email,
    });

    const response = NextResponse.json({
      success: true,
      isPro: true,
      plan,
      billingCycle,
      currency,
      provider: 'sandbox',
    });

    response.cookies.set(PRO_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: getProTtlSeconds(billingCycle),
    });

    return response;
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid Pro activation payload.' }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, isPro: false });
  response.cookies.set(PRO_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return response;
}
