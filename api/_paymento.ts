import type { IncomingMessage, ServerResponse } from 'node:http';

export const PAYMENTO_API_BASE = 'https://api.paymento.io/v1';
export const PAYMENTO_PAY_BASE = 'https://pay.paymento.io';

export type CitySlug = 'dubai' | 'new-york' | 'singapore';

export const CANONICAL_TICKET_PRICES: Record<CitySlug, Record<string, number>> = {
  dubai: {
    'super-early-bird': 399,
    'general-release': 599,
    'special-access': 4999,
  },
  'new-york': {
    'super-early-bird': 599,
    'general-release': 1299,
    'special-access': 5999,
  },
  singapore: {
    'super-early-bird': 399,
    'general-release': 699,
    'special-access': 4999,
  },
};

export const ORDER_STATUS_LABELS: Record<number, string> = {
  0: 'Initialize',
  1: 'Pending',
  2: 'PartialPaid',
  3: 'WaitingToConfirm',
  4: 'Timeout',
  5: 'UserCanceled',
  6: 'Revert',
  7: 'Paid',
  8: 'Approve',
  9: 'Reject',
  10: 'Refunded',
};

export interface ApiRequest extends IncomingMessage {
  body?: unknown;
  query?: Record<string, string | string[] | undefined>;
}

export type ApiResponse = ServerResponse;

export function getPaymentoApiKey(): string {
  return (process.env.PAYMENTO_API_KEY || '').trim();
}

export function getHeaderValue(req: ApiRequest, name: string): string | undefined {
  const raw = req.headers[name.toLowerCase()];
  if (Array.isArray(raw)) return raw[0];
  return typeof raw === 'string' ? raw : undefined;
}

export function getSafeBaseUrl(req: ApiRequest): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured && /^https?:\/\//i.test(configured) && configured !== 'MY_APP_URL') {
    return configured.replace(/\/+$/, '');
  }
  const forwardedProto = getHeaderValue(req, 'x-forwarded-proto')?.split(',')[0]?.trim();
  const proto = forwardedProto === 'https' || forwardedProto === 'http' ? forwardedProto : 'https';
  const hostHeader = (
    getHeaderValue(req, 'x-forwarded-host') ||
    getHeaderValue(req, 'host') ||
    'localhost:3000'
  )
    .split(',')[0]
    .trim();
  const safeHost = /^[a-zA-Z0-9.:-]+$/.test(hostHeader) ? hostHeader : 'localhost:3000';
  return `${proto}://${safeHost}`;
}

export function sanitizeOrderId(raw: unknown): string {
  if (typeof raw !== 'string') {
    return `T2049-PAY-${Date.now().toString().slice(-6)}`;
  }
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned || `T2049-PAY-${Date.now().toString().slice(-6)}`;
}

export function computeAuthoritativeTicketTotal(body: Record<string, unknown>): number | null {
  const citySlug = body.citySlug;
  if (citySlug !== 'dubai' && citySlug !== 'new-york' && citySlug !== 'singapore') {
    return null;
  }
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return null;
  }

  const cityCatalog = CANONICAL_TICKET_PRICES[citySlug];
  let passCount = 0;
  let subtotal = 0;

  for (const rawItem of body.items) {
    if (!rawItem || typeof rawItem !== 'object') return null;
    const item = rawItem as Record<string, unknown>;
    const tierId = typeof item.id === 'string' ? item.id : '';
    const qty = typeof item.qty === 'number' ? Math.floor(item.qty) : 0;
    const unitPrice = cityCatalog[tierId];
    if (!unitPrice || !Number.isFinite(qty) || qty < 1 || qty > 20) {
      return null;
    }
    passCount += qty;
    subtotal += unitPrice * qty;
  }

  if (passCount <= 0 || subtotal <= 0) return null;

  const groupDiscount = passCount >= 5 ? Math.round(subtotal * 0.1) : 0;
  const afterGroup = subtotal - groupDiscount;
  const promoCode = typeof body.promoCode === 'string' ? body.promoCode.trim().toUpperCase() : '';
  const promoDiscount = promoCode === 'TOKEN10' ? Math.round(afterGroup * 0.1) : 0;
  return Math.max(1, afterGroup - promoDiscount);
}

export function sendJson(res: ApiResponse, statusCode: number, payload: unknown): void {
  const body = JSON.stringify(payload);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(body);
}

const MAX_BODY_BYTES = 64 * 1024;

export async function readJsonBody(req: ApiRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    const trimmed = req.body.trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    const trimmed = req.body.toString('utf8').trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
      return {};
    }
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      throw new Error('Request payload too large.');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}
