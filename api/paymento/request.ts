import {
  ApiRequest,
  ApiResponse,
  computeAuthoritativeTicketTotal,
  getPaymentoApiKey,
  getSafeBaseUrl,
  PAYMENTO_API_BASE,
  PAYMENTO_PAY_BASE,
  readJsonBody,
  sanitizeOrderId,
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
      message: 'Paymento checkout is temporarily unavailable. Please try again shortly.',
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

  const kind = body.kind === 'tickets' || body.kind === 'sponsorship' ? body.kind : 'custom';

  let finalAmountUsd: number | null = null;
  if (
    kind === 'tickets' &&
    Array.isArray(body.items) &&
    body.items.length > 0 &&
    body.items.every((i) => i && typeof (i as Record<string, unknown>).id === 'string')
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

  const additionalData: { key: string; value: string }[] = [];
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

  const paymentoPayload: Record<string, unknown> = {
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
    let json: {
      success?: boolean;
      message?: string;
      error?: string;
      code?: string;
      body?: { token?: string } | string;
    } = {};
    if (rawText.trim()) {
      try {
        json = JSON.parse(rawText) as typeof json;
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
