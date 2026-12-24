const PAYMENTO_API_BASE = 'https://api.paymento.io/v1';
const PAYMENTO_PAY_BASE = 'https://pay.paymento.io';
const MAX_BODY_BYTES = 64 * 1024;

const CANONICAL_TICKET_PRICES = {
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

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

function getHeaderValue(req, name) {
  const raw = req.headers?.[name.toLowerCase()];
  if (Array.isArray(raw)) return raw[0];
  return typeof raw === 'string' ? raw : undefined;
}

function getSafeBaseUrl(req) {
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

function sanitizeOrderId(raw) {
  if (typeof raw !== 'string') {
    return `T2049-PAY-${Date.now().toString().slice(-6)}`;
  }
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned || `T2049-PAY-${Date.now().toString().slice(-6)}`;
}

function computeAuthoritativeTicketTotal(body) {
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
    const tierId = typeof rawItem.id === 'string' ? rawItem.id : '';
    const qty = typeof rawItem.qty === 'number' ? Math.floor(rawItem.qty) : 0;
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

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === 'string') {
    const trimmed = req.body.trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  if (Buffer.isBuffer(req.body)) {
    const trimmed = req.body.toString('utf8').trim();
    if (!trimmed) return {};
    try {
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  const chunks = [];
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
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    sendJson(res, 405, { success: false, message: 'Method not allowed.' });
    return;
  }

  const apiKey = (process.env.PAYMENTO_API_KEY || '').trim();
  if (!apiKey) {
    sendJson(res, 503, {
      success: false,
      configured: false,
      message: 'Paymento checkout is temporarily unavailable. Please try again shortly.',
    });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    sendJson(res, 413, {
      success: false,
      message: error instanceof Error ? error.message : 'Invalid request payload.',
    });
    return;
  }

  const kind = body.kind === 'tickets' || body.kind === 'sponsorship' ? body.kind : 'custom';

  let finalAmountUsd = null;
  if (
    kind === 'tickets' &&
    Array.isArray(body.items) &&
    body.items.length > 0 &&
    body.items.every((i) => i && typeof i.id === 'string')
  ) {
    finalAmountUsd = computeAuthoritativeTicketTotal(body);
  }

  if (finalAmountUsd === null) {
    const candidate = Number(body.fiatAmount);
    if (Number.isFinite(candidate) && candidate > 0 && candidate <= 10_000_000) {
      finalAmountUsd = Math.round(candidate * 100) / 100;
    }
  }

  if (finalAmountUsd === null || finalAmountUsd <= 0) {
    sendJson(res, 400, {
      success: false,
      message: 'A valid USD amount greater than 0 is required.',
    });
    return;
  }

  const orderId = sanitizeOrderId(body.orderId);
  const emailAddress =
    typeof body.emailAddress === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.emailAddress.trim())
      ? body.emailAddress.trim().slice(0, 160)
      : undefined;

  const riskSpeed = body.riskSpeed === 1 ? 1 : 0;
  const baseUrl = getSafeBaseUrl(req);
  const returnUrl = `${baseUrl}/api/paymento/callback`;

  const additionalData = [];
  if (typeof body.title === 'string' && body.title.trim()) {
    additionalData.push({ key: 'title', value: body.title.trim().slice(0, 140) });
  }
  if (typeof body.citySlug === 'string' && ['dubai', 'new-york', 'singapore'].includes(body.citySlug)) {
    additionalData.push({ key: 'edition', value: body.citySlug });
  }
  if (typeof body.payerName === 'string' && body.payerName.trim()) {
    additionalData.push({ key: 'payer_name', value: body.payerName.trim().slice(0, 120) });
  }
  if (typeof body.company === 'string' && body.company.trim()) {
    additionalData.push({ key: 'company', value: body.company.trim().slice(0, 120) });
  }

  const expiryHours =
    typeof body.expiryHours === 'number' && body.expiryHours > 0 && body.expiryHours <= 720
      ? body.expiryHours
      : undefined;

  const paymentoPayload = {
    fiatAmount: finalAmountUsd.toFixed(2),
    fiatCurrency: 'USD',
    orderId,
    returnUrl,
    riskSpeed,
  };

  if (emailAddress) paymentoPayload.emailAddress = emailAddress;
  if (additionalData.length > 0) paymentoPayload.additionalData = additionalData;
  if (expiryHours) {
    paymentoPayload.tokenExpiryDate = new Date(Date.now() + expiryHours * 3600 * 1000).toISOString();
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    const apiRes = await fetch(`${PAYMENTO_API_BASE}/payment/request`, {
      method: 'POST',
      headers: {
        'Api-Key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(paymentoPayload),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const rawText = await apiRes.text();
    let json = {};
    if (rawText.trim()) {
      try {
        json = JSON.parse(rawText);
      } catch {
        console.error('[paymento/request] Non-JSON upstream response:', apiRes.status);
        sendJson(res, 502, {
          success: false,
          message: 'Paymento gateway returned an unexpected non-JSON response. Please try again.',
        });
        return;
      }
    }

    const rawToken =
      typeof json.body === 'string'
        ? json.body
        : json.body && typeof json.body === 'object'
          ? json.body.token
          : undefined;
    const token = typeof rawToken === 'string' ? rawToken.trim() : '';

    if (!apiRes.ok || !json.success || !token) {
      const upstreamMessage =
        (typeof json.message === 'string' && json.message.trim()) ||
        (typeof json.error === 'string' && json.error.trim()) ||
        'Paymento rejected the payment request.';
      console.error('[paymento/request] Upstream rejection:', {
        status: apiRes.status,
        success: Boolean(json.success),
        code: json.code || undefined,
        message: upstreamMessage,
      });
      sendJson(res, apiRes.status >= 400 && apiRes.status < 500 ? apiRes.status : 502, {
        success: false,
        message: upstreamMessage,
        code: json.code,
      });
      return;
    }

    sendJson(res, 200, {
      success: true,
      token,
      orderId,
      amountUsd: finalAmountUsd,
      checkoutUrl: `${PAYMENTO_PAY_BASE}/${encodeURIComponent(token)}`,
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    const detail = error instanceof Error ? error.message.trim() : '';
    console.error('[paymento/request] Gateway fetch error:', error instanceof Error ? error.name : 'unknown', detail);
    sendJson(res, 502, {
      success: false,
      message: isTimeout
        ? 'Paymento gateway timed out. Please try again.'
        : detail || 'Unable to reach Paymento gateway. Please try again.',
    });
  }
}
