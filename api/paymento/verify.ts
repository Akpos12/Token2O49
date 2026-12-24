import {
  ApiRequest,
  ApiResponse,
  getPaymentoApiKey,
  ORDER_STATUS_LABELS,
  PAYMENTO_API_BASE,
  readJsonBody,
  sendJson,
} from '../_paymento.js';

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { success: false, message: 'Method not allowed.' });
    return;
  }

  const apiKey = getPaymentoApiKey();
  if (!apiKey) {
    sendJson(res, 503, {
      success: false,
      configured: false,
      message: 'Paymento verification is temporarily unavailable. Please try again shortly.',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch (error) {
    sendJson(res, 413, {
      success: false,
      message: error instanceof Error ? error.message : 'Invalid request payload.',
    });
    return;
  }

  const rawToken = body.token;
  const token = typeof rawToken === 'string' ? rawToken.trim() : '';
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
    let json: {
      success?: boolean;
      message?: string;
      body?: {
        token?: string;
        orderId?: string;
        orderStatus?: number;
        settlement?: Record<string, unknown>;
      };
    } = {};
    if (rawText.trim()) {
      try {
        json = JSON.parse(rawText) as typeof json;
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
