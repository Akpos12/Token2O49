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

async function readJsonSafely<T>(res: Response): Promise<{ ok: boolean; data: T | null; rawText: string }> {
  const rawText = await res.text();
  const trimmed = rawText.trim();
  if (!trimmed || trimmed.startsWith('<')) {
    return { ok: false, data: null, rawText };
  }
  try {
    return { ok: true, data: JSON.parse(trimmed) as T, rawText };
  } catch {
    return { ok: false, data: null, rawText };
  }
}

export async function fetchPaymentoStatus(): Promise<PaymentoStatusResponse> {
  try {
    const res = await fetch('/api/paymento/status', {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return { configured: false, provider: 'paymento', payBaseUrl: 'https://pay.paymento.io' };
    }
    const parsed = await readJsonSafely<PaymentoStatusResponse>(res);
    if (!parsed.ok || !parsed.data || typeof parsed.data.configured !== 'boolean') {
      return { configured: false, provider: 'paymento', payBaseUrl: 'https://pay.paymento.io' };
    }
    return parsed.data;
  } catch {
    return { configured: false, provider: 'paymento', payBaseUrl: 'https://pay.paymento.io' };
  }
}

export async function createPaymentoCheckout(
  input: CreatePaymentoInput
): Promise<CreatePaymentoResult> {
  const res = await fetch('/api/paymento/request', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(input),
  });
  const parsed = await readJsonSafely<
    Partial<CreatePaymentoResult> & {
      success?: boolean;
      message?: string;
      error?: string;
      detail?: string;
    }
  >(res);
  if (!parsed.ok || !parsed.data) {
    throw new Error(
      'Paymento checkout is temporarily unavailable on this host. Please refresh the page and try again.'
    );
  }
  const data = parsed.data;
  const serverMessage = [data.message, data.error, data.detail]
    .find((value) => typeof value === 'string' && value.trim().length > 0)
    ?.trim();
  if (!res.ok || !data.success || !data.token || !data.checkoutUrl) {
    const fallback = !res.ok
      ? `Unable to create Paymento checkout session (HTTP ${res.status}).`
      : 'Unable to create Paymento checkout session. Please try again.';
    throw new Error(serverMessage || fallback);
  }
  return data as CreatePaymentoResult;
}

export async function verifyPaymentoCheckout(token: string): Promise<VerifyPaymentoResult> {
  const cleanToken = token.trim();
  const res = await fetch('/api/paymento/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ token: cleanToken }),
  });
  const parsed = await readJsonSafely<Partial<VerifyPaymentoResult> & { message?: string }>(res);
  if (!parsed.ok || !parsed.data) {
    throw new Error('Unable to verify Paymento checkout status right now.');
  }
  const data = parsed.data;
  if (!res.ok && !data.statusLabel) {
    throw new Error(data.message || 'Unable to verify Paymento checkout status.');
  }
  return {
    success: Boolean(data.success),
    message: data.message || '',
    token: data.token || cleanToken,
    orderId: data.orderId || '',
    orderStatus: data.orderStatus,
    statusLabel: data.statusLabel || 'Unknown',
    isPaid: Boolean(data.isPaid),
    isWaiting: Boolean(data.isWaiting),
    isFailed: Boolean(data.isFailed),
    settlement: data.settlement || null,
  };
}
