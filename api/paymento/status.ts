import {
  ApiRequest,
  ApiResponse,
  getPaymentoApiKey,
  PAYMENTO_PAY_BASE,
  sendJson,
} from '../_paymento.js';

export default function handler(req: ApiRequest, res: ApiResponse): void {
  if (req.method !== 'GET') {
    sendJson(res, 405, { success: false, message: 'Method not allowed.' });
    return;
  }

  const apiKey = getPaymentoApiKey();
  sendJson(res, 200, {
    configured: apiKey.length > 0,
    provider: 'paymento',
    payBaseUrl: PAYMENTO_PAY_BASE,
  });
}
