import { NextRequest, NextResponse } from 'next/server';
import { verifyPayHereIpnSignature } from '@/lib/monetization';
import { getOrderById, markOrderPaid } from '@/lib/orderStore';

export async function POST(request: NextRequest) {
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET;
  if (!merchantSecret) {
    return NextResponse.json({ success: false, error: 'PayHere not configured.' }, { status: 503 });
  }

  try {
    const formData = await request.formData();
    const merchantId = String(formData.get('merchant_id') || '');
    const orderId = String(formData.get('order_id') || '');
    const payhereAmount = String(formData.get('payhere_amount') || '');
    const payhereCurrency = String(formData.get('payhere_currency') || '');
    const statusCode = String(formData.get('status_code') || '');
    const md5sig = String(formData.get('md5sig') || '');

    const expectedMerchantId = process.env.PAYHERE_MERCHANT_ID;
    if (expectedMerchantId && merchantId !== expectedMerchantId) {
      return NextResponse.json({ success: false, error: 'Merchant mismatch.' }, { status: 400 });
    }

    const valid = verifyPayHereIpnSignature({
      merchantId,
      orderId,
      payhereAmount,
      payhereCurrency,
      statusCode,
      md5sig,
      merchantSecret,
    });

    if (!valid) {
      return NextResponse.json({ success: false, error: 'Invalid signature.' }, { status: 400 });
    }

    const order = getOrderById(orderId);
    if (order) {
      const amountMatches = Math.abs(Number(payhereAmount) - order.amount) < 0.01;
      const currencyMatches = payhereCurrency.toUpperCase() === order.currency.toUpperCase();
      if (!amountMatches || !currencyMatches) {
        return NextResponse.json(
          { success: false, error: 'Order amount or currency mismatch.' },
          { status: 400 }
        );
      }
      if (statusCode === '2') {
        markOrderPaid(orderId);
      }
    }

    // status_code === '2' indicates completed payment in PayHere IPN
    return NextResponse.json({
      success: true,
      verified: true,
      orderId,
      paid: statusCode === '2',
    });
  } catch {
    return NextResponse.json({ success: false, error: 'Invalid IPN payload.' }, { status: 400 });
  }
}
