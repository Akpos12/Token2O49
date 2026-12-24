import { CitySlug } from '../data';

export interface PaymentoStatusResponse {
  configured: boolean;
  provider: 'paymento';
  payBaseUrl: string;
}

export interface CreatePaymentoInput {
  kind: 'tickets' | 'sponsorship' | 'custom';
  orderId: string;
  fiatAmount: number;
  title: string;
  citySlug?: CitySlug;
  items?: { id?: string; name: string; qty: number; unitPrice: number }[];
  promoCode?: string;
  emailAddress?: string;
  payerName?: string;
  company?: string;
  expiryHours?: number;
  riskSpeed?: 0 | 1;
}

export interface CreatePaymentoResult {
  success: true;
  token: string;
  orderId: string;
  amountUsd: number;
  checkoutUrl: string;
}

export interface VerifyPaymentoResult {
  success: boolean;
  message: string;
  token: string;
  orderId: string;
  orderStatus?: number;
  statusLabel: string;
  isPaid: boolean;
  isWaiting: boolean;
  isFailed: boolean;
  settlement: Record<string, unknown> | null;
}

export interface StoredPaymentoOrder {
  token: string;
  orderId: string;
  checkoutUrl: string;
  title: string;
  citySlug?: CitySlug;
  amountUsd: number;
  payerName?: string;
  payerEmail?: string;
  company?: string;
  itemsSummary?: string;
  proofSubmitted?: boolean;
  createdAt: string;
}

const PAYMENTO_ORDERS_KEY = 'token2049_paymento_orders_v1';

export function savePaymentoOrderRecord(record: StoredPaymentoOrder): void {
  try {
    const existing = loadPaymentoOrders();
    const filtered = existing.filter(
      (item) => item.token !== record.token && item.orderId !== record.orderId
    );
    window.localStorage.setItem(
      PAYMENTO_ORDERS_KEY,
      JSON.stringify([record, ...filtered].slice(0, 50))
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadPaymentoOrders(): StoredPaymentoOrder[] {
  try {
    const raw = window.localStorage.getItem(PAYMENTO_ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredPaymentoOrder[]) : [];
  } catch {
    return [];
  }
}

export function findPaymentoOrder(token?: string, orderId?: string): StoredPaymentoOrder | undefined {
  const orders = loadPaymentoOrders();
  if (token) {
    const byToken = orders.find((o) => o.token === token);
    if (byToken) return byToken;
  }
  if (orderId) {
    return orders.find((o) => o.orderId === orderId);
  }
  return undefined;
}

export function markPaymentoOrderProofSubmitted(token: string): void {
  try {
    const updated = loadPaymentoOrders().map((item) =>
      item.token === token ? { ...item, proofSubmitted: true } : item
    );
    window.localStorage.setItem(PAYMENTO_ORDERS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
}

export async function fetchPaymentoStatus(): Promise<PaymentoStatusResponse> {
  try {
    const res = await fetch('/api/paymento/status');
    if (!res.ok) {
      return { configured: false, provider: 'paymento', payBaseUrl: 'https://pay.paymento.io' };
    }
    return (await res.json()) as PaymentoStatusResponse;
  } catch {
    return { configured: false, provider: 'paymento', payBaseUrl: 'https://pay.paymento.io' };
  }
}

export async function createPaymentoCheckout(
  input: CreatePaymentoInput
): Promise<CreatePaymentoResult> {
  const res = await fetch('/api/paymento/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const data = (await res.json()) as Partial<CreatePaymentoResult> & {
    success?: boolean;
    message?: string;
  };
  if (!res.ok || !data.success || !data.token || !data.checkoutUrl) {
    throw new Error(data.message || 'Unable to create Paymento checkout session.');
  }
  return data as CreatePaymentoResult;
}

export async function verifyPaymentoCheckout(token: string): Promise<VerifyPaymentoResult> {
  const res = await fetch('/api/paymento/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });
  const data = (await res.json()) as Partial<VerifyPaymentoResult> & { message?: string };
  if (!res.ok && !data.statusLabel) {
    throw new Error(data.message || 'Unable to verify Paymento checkout status.');
  }
  return {
    success: Boolean(data.success),
    message: data.message || '',
    token: data.token || token,
    orderId: data.orderId || '',
    orderStatus: data.orderStatus,
    statusLabel: data.statusLabel || 'Unknown',
    isPaid: Boolean(data.isPaid),
    isWaiting: Boolean(data.isWaiting),
    isFailed: Boolean(data.isFailed),
    settlement: data.settlement || null,
  };
}
