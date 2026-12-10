import fs from 'fs';
import path from 'path';
import type { BillingCycle, CurrencyCode, PlanId } from './monetizationData';

export type OrderStatus = 'PENDING' | 'PAID' | 'FAILED';

export interface PaymentOrder {
  orderId: string;
  provider: 'payhere' | 'stripe';
  plan: Exclude<PlanId, 'free'>;
  billingCycle: BillingCycle;
  currency: CurrencyCode;
  amount: number;
  email: string;
  status: OrderStatus;
  externalSessionId?: string;
  createdAt: string;
  paidAt?: string;
}

const ORDERS_FILE_PATH = path.join(process.cwd(), 'src', 'data', 'orders.json');
let memoryOrders: PaymentOrder[] | null = null;

function readOrders(): PaymentOrder[] {
  if (memoryOrders) return memoryOrders;
  try {
    if (fs.existsSync(ORDERS_FILE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(ORDERS_FILE_PATH, 'utf-8'));
      if (Array.isArray(parsed)) {
        memoryOrders = parsed;
        return memoryOrders;
      }
    }
  } catch {
    // fallback to empty in-memory array
  }
  memoryOrders = [];
  return memoryOrders;
}

function writeOrders(orders: PaymentOrder[]): void {
  memoryOrders = orders;
  try {
    fs.writeFileSync(ORDERS_FILE_PATH, JSON.stringify(orders, null, 2), 'utf-8');
  } catch {
    // Graceful fallback on read-only serverless filesystems
  }
}

export function createOrder(
  input: Omit<PaymentOrder, 'status' | 'createdAt'>
): PaymentOrder {
  const orders = readOrders();
  const order: PaymentOrder = {
    ...input,
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  writeOrders([order, ...orders.slice(0, 999)]);
  return order;
}

export function getOrderById(orderId: string): PaymentOrder | null {
  return readOrders().find((o) => o.orderId === orderId) ?? null;
}

export function getOrderByExternalSession(sessionId: string): PaymentOrder | null {
  return readOrders().find((o) => o.externalSessionId === sessionId) ?? null;
}

export function markOrderPaid(orderId: string, externalSessionId?: string): PaymentOrder | null {
  const orders = readOrders();
  const idx = orders.findIndex(
    (o) => o.orderId === orderId || (externalSessionId && o.externalSessionId === externalSessionId)
  );
  if (idx === -1) return null;

  if (orders[idx].status === 'PAID') {
    return orders[idx];
  }

  const updated: PaymentOrder = {
    ...orders[idx],
    status: 'PAID',
    paidAt: new Date().toISOString(),
    externalSessionId: externalSessionId || orders[idx].externalSessionId,
  };
  const next = [...orders];
  next[idx] = updated;
  writeOrders(next);
  return updated;
}
