function getHeaderValue(req, name) {
  const raw = req.headers?.[name.toLowerCase()];
  if (Array.isArray(raw)) return raw[0];
  return typeof raw === 'string' ? raw : undefined;
}

function getSafeBaseUrl(req) {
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

function readParam(req, key, maxLen) {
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

export default function handler(req, res) {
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
