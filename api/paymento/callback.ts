import { ApiRequest, ApiResponse, getSafeBaseUrl } from '../_paymento.js';

function readParam(req: ApiRequest, key: string, maxLen: number): string {
  const fromQuery = req.query?.[key];
  const rawFromQuery = Array.isArray(fromQuery) ? fromQuery[0] : fromQuery;
  if (typeof rawFromQuery === 'string' && rawFromQuery.trim()) {
    return rawFromQuery.trim().slice(0, maxLen);
  }
  try {
    const parsedUrl = new URL(req.url || '/', getSafeBaseUrl(req));
    const val = parsedUrl.searchParams.get(key);
    return val ? val.trim().slice(0, maxLen) : '';
  } catch {
    return '';
  }
}

export default function handler(req: ApiRequest, res: ApiResponse): void {
  const params = new URLSearchParams();
  const token = readParam(req, 'token', 160);
  const orderId = readParam(req, 'orderId', 64);
  const status = readParam(req, 'status', 16);

  if (token) params.set('token', token);
  if (orderId) params.set('orderId', orderId);
  if (status) params.set('status', status);

  const qs = params.toString();
  res.statusCode = 302;
  res.setHeader('Location', `/#/paymento/return${qs ? `?${qs}` : ''}`);
  res.end();
}
