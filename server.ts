import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PAYMENTO_API_BASE = 'https://api.paymento.io/v1';
const PAYMENTO_PAY_BASE = 'https://pay.paymento.io';

type CitySlug = 'dubai' | 'new-york' | 'singapore';

const CANONICAL_TICKET_PRICES: Record<CitySlug, Record<string, number>> = {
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

const ORDER_STATUS_LABELS: Record<number, string> = {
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

function getPaymentoApiKey(): string {
  return (process.env.PAYMENTO_API_KEY || '').trim();
}

function getSafeBaseUrl(req: Request): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured && /^https?:\/\//i.test(configured) && configured !== 'MY_APP_URL') {
    return configured.replace(/\/+$/, '');
  }
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const proto = forwardedProto === 'https' || forwardedProto === 'http' ? forwardedProto : req.protocol || 'http';
  const hostHeader = (req.get('x-forwarded-host') || req.get('host') || 'localhost:3000').split(',')[0].trim();
  const safeHost = /^[a-zA-Z0-9.:-]+$/.test(hostHeader) ? hostHeader : 'localhost:3000';
  return `${proto}://${safeHost}`;
}

function sanitizeOrderId(raw: unknown): string {
  if (typeof raw !== 'string') {
    return `T2049-PAY-${Date.now().toString().slice(-6)}`;
  }
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned || `T2049-PAY-${Date.now().toString().slice(-6)}`;
}

function computeAuthoritativeTicketTotal(body: Record<string, unknown>): number | null {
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

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/paymento/status', (_req: Request, res: Response) => {
    const apiKey = getPaymentoApiKey();
    res.json({
      configured: apiKey.length > 0,
      provider: 'paymento',
      payBaseUrl: PAYMENTO_PAY_BASE,
    });
  });

  app.post('/api/paymento/request', async (req: Request, res: Response) => {
    const apiKey = getPaymentoApiKey();
    if (!apiKey) {
      res.status(503).json({
        success: false,
        configured: false,
        message: 'Paymento checkout is temporarily unavailable. Please try again shortly.',
      });
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<string, unknown>;
    const kind = body.kind === 'tickets' || body.kind === 'sponsorship' ? body.kind : 'custom';

    let finalAmountUsd: number | null = null;
    if (kind === 'tickets' && Array.isArray(body.items) && body.items.length > 0 && body.items.every((i) => i && typeof (i as Record<string, unknown>).id === 'string')) {
      finalAmountUsd = computeAuthoritativeTicketTotal(body);
    }

    if (finalAmountUsd === null) {
      const candidate = Number(body.fiatAmount);
      if (Number.isFinite(candidate) && candidate > 0 && candidate <= 10_000_000) {
        finalAmountUsd = Math.round(candidate * 100) / 100;
      }
    }

    if (finalAmountUsd === null || finalAmountUsd <= 0) {
      res.status(400).json({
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

    const expiryHours = typeof body.expiryHours === 'number' && body.expiryHours > 0 && body.expiryHours <= 720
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
          res.status(502).json({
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
        res.status(apiRes.status >= 400 && apiRes.status < 500 ? apiRes.status : 502).json({
          success: false,
          message: upstreamMessage,
          code: json.code,
        });
        return;
      }

      res.json({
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
      res.status(502).json({
        success: false,
        message: isTimeout
          ? 'Paymento gateway timed out. Please try again.'
          : detail || 'Unable to reach Paymento gateway. Please try again.',
      });
    }
  });

  app.post('/api/paymento/verify', async (req: Request, res: Response) => {
    const apiKey = getPaymentoApiKey();
    if (!apiKey) {
      res.status(503).json({
        success: false,
        configured: false,
        message: 'Paymento verification is temporarily unavailable. Please try again shortly.',
      });
      return;
    }

    const rawToken = (req.body as { token?: unknown } | undefined)?.token;
    const token = typeof rawToken === 'string' ? rawToken.trim() : '';
    if (!/^[a-zA-Z0-9_-]{8,160}$/.test(token)) {
      res.status(400).json({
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
          res.status(502).json({
            success: false,
            message: 'Paymento verification returned an unexpected response. Please try again.',
          });
          return;
        }
      }

      const orderStatus = typeof json.body?.orderStatus === 'number' ? json.body.orderStatus : undefined;
      const statusLabel = orderStatus !== undefined ? ORDER_STATUS_LABELS[orderStatus] || `Status ${orderStatus}` : 'Unknown';
      const isPaid = Boolean(json.success || orderStatus === 7 || orderStatus === 8);
      const isWaiting = orderStatus === 1 || orderStatus === 2 || orderStatus === 3;
      const isFailed = orderStatus === 4 || orderStatus === 5 || orderStatus === 9 || orderStatus === 10;

      res.json({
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
      res.status(502).json({
        success: false,
        message: isTimeout
          ? 'Paymento verification timed out. Please try again.'
          : detail || 'Unable to verify payment with Paymento.',
      });
    }
  });

  // Paymento returnUrl callback bridge for BrowserRouter SPA
  app.get('/api/paymento/callback', (req: Request, res: Response) => {
    const params = new URLSearchParams();
    if (typeof req.query.token === 'string' && req.query.token.trim()) {
      params.set('token', req.query.token.trim().slice(0, 160));
    }
    if (typeof req.query.orderId === 'string' && req.query.orderId.trim()) {
      params.set('orderId', req.query.orderId.trim().slice(0, 64));
    }
    if (typeof req.query.status === 'string' && req.query.status.trim()) {
      params.set('status', req.query.status.trim().slice(0, 16));
    }
    const qs = params.toString();
    res.redirect(302, `/paymento/return${qs ? `?${qs}` : ''}`);
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    process.env.DISABLE_HMR = 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        watch: null,
      },
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (!transformed?.code) {
          next();
          return;
        }
        const patched = transformed.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled */'
          )
          .replace('await wsTransport.connect(handlers);', 'return;')
          .replace('wsTransport.send(data);', '/* HMR disabled */');
        res.status(200).set({
          'Content-Type': 'application/javascript; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.send(patched);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ success: false, message: 'API endpoint not found.' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`TOKEN2049 server running on http://0.0.0.0:${port}`);
  });
}

startServer();
