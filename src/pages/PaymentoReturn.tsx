import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Clock,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import {
  findPaymentoOrder,
  markPaymentoOrderProofSubmitted,
  verifyPaymentoCheckout,
  VerifyPaymentoResult,
} from '../services/paymentoService';
import { submitPaymentProof } from '../services/controlRoomService';
import { updateSavedPaymentLinkStatus } from '../utils/cryptoPayments';
import { useAuth } from '../contexts/AuthContext';

export function PaymentoReturn() {
  const { isOwner } = useAuth();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const orderIdParam = searchParams.get('orderId') || '';

  const [loading, setLoading] = useState(Boolean(token));
  const [error, setError] = useState('');
  const [result, setResult] = useState<VerifyPaymentoResult | null>(null);
  const storedOrder = findPaymentoOrder(token || undefined, orderIdParam || undefined);

  const runVerification = useCallback(async () => {
    if (!token) {
      setLoading(false);
      setError('Missing Paymento payment token in the return URL.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const verified = await verifyPaymentoCheckout(token);
      setResult(verified);

      const resolvedRef = verified.orderId || orderIdParam || storedOrder?.orderId || '';
      if (verified.isPaid) {
        if (resolvedRef) {
          updateSavedPaymentLinkStatus(resolvedRef, {
            status: 'paid',
            txHash: `paymento:${verified.token}`,
          });
        }
        if (storedOrder && !storedOrder.proofSubmitted && storedOrder.payerName && storedOrder.payerEmail) {
          try {
            await submitPaymentProof({
              ref: resolvedRef || storedOrder.orderId,
              title: storedOrder.title,
              citySlug: storedOrder.citySlug,
              amountUsd: storedOrder.amountUsd,
              asset: 'USDT',
              networkId: 'tron',
              txHash: `paymento-${verified.token}`,
              payerName: storedOrder.payerName,
              payerEmail: storedOrder.payerEmail,
              company: storedOrder.company,
              itemsSummary: storedOrder.itemsSummary,
            });
            markPaymentoOrderProofSubmitted(verified.token);
          } catch {
            // Control room recording is best-effort for return page
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify payment status.');
    } finally {
      setLoading(false);
    }
  }, [token, orderIdParam, storedOrder]);

  useEffect(() => {
    void runVerification();
  }, [runVerification]);

  return (
    <Section dotted className="min-h-[65vh]">
      <div className="max-w-[640px] mx-auto rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-7 sm:p-10 space-y-6">
        {loading ? (
          <div className="text-center space-y-4 py-6">
            <div className="w-12 h-12 rounded-full border border-[var(--hairline)] bg-[#f4f7fc] flex items-center justify-center mx-auto text-[var(--accent)]">
              <RefreshCw className="w-5 h-5 animate-spin" aria-hidden="true" />
            </div>
            <h1 tabIndex={-1} className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Verifying Paymento checkout…
            </h1>
            <p className="text-[14px] text-[var(--ink-soft)]">
              Confirming onchain settlement status directly with Paymento for order{' '}
              <span className="font-mono text-[var(--ink)]">
                {orderIdParam || storedOrder?.orderId || token}
              </span>
              .
            </p>
          </div>
        ) : error ? (
          <div className="text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#fef2f2] border border-[#fecaca] flex items-center justify-center mx-auto text-[#b91c1c]">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h1 tabIndex={-1} className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Verification unavailable
            </h1>
            <p className="text-[14px] text-[var(--ink-soft)]">{error}</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {token && (
                <Button variant="primary" size="md" type="button" onClick={() => void runVerification()}>
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>Try again</span>
                </Button>
              )}
              <Button variant="secondary" size="md" to="/dubai/tickets">
                <span>Back to tickets</span>
              </Button>
            </div>
          </div>
        ) : result?.isPaid ? (
          <div className="space-y-6">
            <div className="flex items-start gap-4 pb-5 border-b border-[var(--hairline)]">
              <div className="w-11 h-11 rounded-full bg-[#ecfdf5] border border-[#a7f3d0] flex items-center justify-center text-[#065f46] shrink-0">
                <Check className="w-5 h-5" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <div>
                <p className="label-kicker text-[#065f46] mb-1">
                  Verified by Paymento · {result.statusLabel}
                </p>
                <h1 tabIndex={-1} className="text-[28px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  Crypto payment confirmed
                </h1>
                <p className="text-[14px] text-[var(--ink-soft)] mt-1">
                  Order reference{' '}
                  <span className="font-mono font-semibold text-[var(--ink)]">
                    {result.orderId || orderIdParam || storedOrder?.orderId}
                  </span>
                </p>
              </div>
            </div>

            {storedOrder && (
              <div className="rounded-[6px] border border-[var(--hairline)] bg-[#f8faff] p-4 space-y-1.5 text-[13.5px]">
                <p className="font-semibold text-[var(--ink)]">{storedOrder.title}</p>
                <p className="text-[var(--ink-soft)]">
                  Amount: <span className="font-semibold text-[var(--ink)]">${storedOrder.amountUsd.toLocaleString()} USD</span>
                  {storedOrder.payerName ? ` · ${storedOrder.payerName}` : ''}
                  {storedOrder.company ? ` (${storedOrder.company})` : ''}
                </p>
              </div>
            )}

            <p className="text-[13px] text-[var(--ink-soft)] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Your payment has been cryptographically verified with Paymento. Our team will issue
                your official QR conference pass shortly.
              </span>
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button variant="primary" size="md" to={`/${storedOrder?.citySlug || 'dubai'}`}>
                <span>Return to event hub</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
              {isOwner && (
                <Button variant="secondary" size="md" to="/payments">
                  <span>Payment Links</span>
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-start gap-4 pb-5 border-b border-[var(--hairline)]">
              <div className="w-11 h-11 rounded-full bg-[#fffbeb] border border-[#fde68a] flex items-center justify-center text-[#92400e] shrink-0">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="label-kicker text-[#92400e] mb-1">
                  Paymento Status · {result?.statusLabel || 'Pending'}
                </p>
                <h1 tabIndex={-1} className="text-[28px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  {result?.isFailed ? 'Payment incomplete or expired' : 'Awaiting blockchain confirmation'}
                </h1>
                <p className="text-[14px] text-[var(--ink-soft)] mt-1">
                  Order{' '}
                  <span className="font-mono font-semibold text-[var(--ink)]">
                    {result?.orderId || orderIdParam || storedOrder?.orderId || token}
                  </span>
                </p>
              </div>
            </div>

            <p className="text-[14px] text-[var(--ink-soft)] leading-[1.6]">
              {result?.isFailed
                ? 'This checkout session was canceled, timed out, or rejected before confirmation. You can start a fresh checkout below.'
                : 'If you already sent crypto in Paymento, blockchain confirmations may still be finalizing. Click Refresh status or reopen the checkout page.'}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" size="md" type="button" onClick={() => void runVerification()}>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Refresh status</span>
              </Button>
              {token && !result?.isFailed && (
                <Button
                  variant="secondary"
                  size="md"
                  href={`https://pay.paymento.io/${encodeURIComponent(token)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Resume Paymento checkout</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </Button>
              )}
              <Button variant="secondary" size="md" to={`/${storedOrder?.citySlug || 'dubai'}/tickets`}>
                <span>Back to tickets</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </Section>
  );
}
