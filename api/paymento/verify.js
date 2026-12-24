const PAYMENTO_API_BASE = 'https://api.paymento.io/v1';
const MAX_BODY_BYTES = 64 * 1024;

const ORDER_STATUS_LABELS = {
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

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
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
      message: 'Paymento verification is temporarily unavailable. Please try again shortly.',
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

  const token = typeof body.token === 'string' ? body.token.trim() : '';
  if (!/^[a-zA-Z0-9_-]{8,160}$/.test(token)) {
    sendJson(res, 400, {
      success: false,
      message: 'Invalid Paymento payment token.',
    });
    return;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    const apiRes = await fetch(`${PAYMENTO_API_BASE}/payment/verify`, {
      method: 'POST',
      headers: {
        'Api-Key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ token }),
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const rawText = await apiRes.text();
    let json = {};
    if (rawText.trim()) {
      try {
        json = JSON.parse(rawText);
      } catch {
        sendJson(res, 502, {
          success: false,
          message: 'Paymento verification returned an unexpected response. Please try again.',
        });
        return;
      }
    }

    const orderStatus = typeof json.body?.orderStatus === 'number' ? json.body.orderStatus : undefined;
    const statusLabel =
      orderStatus !== undefined ? ORDER_STATUS_LABELS[orderStatus] || `Status ${orderStatus}` : 'Unknown';
    const isPaid = Boolean(json.success || orderStatus === 7 || orderStatus === 8);
    const isWaiting = orderStatus === 1 || orderStatus === 2 || orderStatus === 3;
    const isFailed = orderStatus === 4 || orderStatus === 5 || orderStatus === 9 || orderStatus === 10;

    sendJson(res, 200, {
      success: Boolean(json.success),
      message: json.message || '',
      token: json.body?.token || token,
      orderId: json.body?.orderId || '',
      orderStatus,
      statusLabel,
      isPaid,
      isWaiting,
      isFailed,
      settlement: json.body?.settlement || null,
    });
  } catch (error) {
    const isTimeout = error instanceof Error && error.name === 'AbortError';
    const detail = error instanceof Error ? error.message.trim() : '';
    sendJson(res, 502, {
      success: false,
      message: isTimeout
        ? 'Paymento verification timed out. Please try again.'
        : detail || 'Unable to verify payment with Paymento.',
    });
  }
}
