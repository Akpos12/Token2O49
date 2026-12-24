const PAYMENTO_PAY_BASE = 'https://pay.paymento.io';

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export default function handler(req, res) {
  if (req.method !== 'GET') {
    sendJson(res, 405, { success: false, message: 'Method not allowed.' });
    return;
  }

  const apiKey = (process.env.PAYMENTO_API_KEY || '').trim();
  sendJson(res, 200, {
    configured: apiKey.length > 0,
    provider: 'paymento',
    payBaseUrl: PAYMENTO_PAY_BASE,
  });
}
