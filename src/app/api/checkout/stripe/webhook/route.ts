import { NextRequest, NextResponse } from 'next/server';
import { verifyStripeWebhookSignature } from '@/lib/monetization';
import { markOrderPaid } from '@/lib/orderStore';

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ success: false, error: 'Stripe webhook secret not configured.' }, { status: 503 });
  }

  const rawBody = await request.text();
  const sigHeader = request.headers.get('stripe-signature');

  if (!verifyStripeWebhookSignature(rawBody, sigHeader, webhookSecret)) {
    return NextResponse.json({ success: false, error: 'Invalid Stripe webhook signature.' }, { status: 400 });
  }

  try {
    const event = JSON.parse(rawBody);
    if (event?.type === 'checkout.session.completed') {
      const session = event.data?.object;
      if (session?.payment_status === 'paid') {
        const orderId = session?.metadata?.orderId || '';
        const sessionId = session?.id || '';
        if (orderId || sessionId) {
          markOrderPaid(orderId, sessionId);
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ success: false, error: 'Malformed Stripe event payload.' }, { status: 400 });
  }
}
