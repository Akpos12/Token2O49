import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { TICKET_TIERS, CityInfo } from '../data';
import { Button } from './Button';

interface TicketModalProps {
  open: boolean;
  onClose: () => void;
  city: CityInfo;
  cart: Record<string, number>;
  onUpdateCart: (tierId: string, delta: number) => void;
  onClearCart: () => void;
}

export function TicketModal({
  open,
  onClose,
  city,
  cart,
  onUpdateCart,
  onClearCart,
}: TicketModalProps) {
  const [checkedOutCount, setCheckedOutCount] = useState<number | null>(null);

  useEffect(() => {
    if (!open) {
      setCheckedOutCount(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const totalCount = TICKET_TIERS.reduce((sum, t) => sum + (cart[t.id] || 0), 0);
  const totalPrice = TICKET_TIERS.reduce((sum, t) => sum + (cart[t.id] || 0) * t.price, 0);

  const handleCheckout = () => {
    if (totalCount === 0) return;
    setCheckedOutCount(totalCount);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#05070F]/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[680px] max-h-[90vh] overflow-y-auto bg-[var(--canvas)] border border-[var(--hairline)] rounded-[8px]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 p-6 border-b border-[var(--hairline)]">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-2">
              TOKEN2049 {city.name} · {city.dates}
            </p>
            <h2
              id="ticket-modal-title"
              className="text-[22px] sm:text-[24px] font-semibold text-[var(--ink)]"
            >
              Reserve your passes
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ticket modal"
            className="w-9 h-9 rounded-[4px] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink)] hover:bg-[rgba(0,0,0,0.05)] transition-colors duration-200 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {checkedOutCount !== null ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-[#0A0F1F] flex items-center justify-center mx-auto">
                <Check className="w-6 h-6 text-[#99D1FF]" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <h3 className="text-[18px] font-light text-[var(--ink)]">
                {checkedOutCount} {checkedOutCount === 1 ? 'pass' : 'passes'} held
              </h3>
              <p className="text-[15px] text-[var(--ink-soft)] max-w-[46ch] mx-auto">
                Your selection for TOKEN2049 {city.name} totaling{' '}
                <span className="text-[var(--ink)] font-semibold tabular-nums">
                  ${totalPrice.toLocaleString()}
                </span>{' '}
                is saved locally in your browser. No payment has been charged.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Button
                  variant="primary"
                  size="sm"
                  to={`/${city.slug}/tickets`}
                  onClick={onClose}
                >
                  Generate payment link
                </Button>
                <Button variant="secondary" size="sm" onClick={() => setCheckedOutCount(null)}>
                  Modify passes
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onClearCart();
                    setCheckedOutCount(null);
                  }}
                >
                  Clear selection
                </Button>
              </div>
            </div>
          ) : (
            <>
              {TICKET_TIERS.map((tier) => {
                const qty = cart[tier.id] || 0;
                const isSelected = qty > 0;
                return (
                  <div
                    key={tier.id}
                    className={`p-5 rounded-[6px] border transition-colors duration-200 ${
                      isSelected
                        ? 'border-[var(--ink)] bg-[var(--canvas)]'
                        : 'border-[var(--hairline)] bg-[var(--canvas)]'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 mb-1">
                          <span className="text-[16px] font-semibold text-[var(--ink)]">
                            {tier.name}
                          </span>
                          <span className="text-[11px] uppercase tracking-[0.1em] text-[var(--ink-soft)]">
                            · {tier.label}
                          </span>
                        </div>
                        <p className="text-[14px] text-[var(--ink-soft)] leading-[1.5]">
                          {tier.description}
                        </p>
                        <p className="mt-2 text-[12px] text-[var(--ink-soft)]">
                          {tier.perks.join(' · ')}
                        </p>
                      </div>

                      <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 shrink-0">
                        <span className="text-[20px] font-semibold text-[var(--ink)] tabular-nums">
                          ${tier.price.toLocaleString()}
                        </span>
                        <div className="flex items-center border border-[var(--hairline)] rounded-[4px]">
                          <button
                            type="button"
                            onClick={() => onUpdateCart(tier.id, -1)}
                            disabled={qty === 0}
                            aria-label={`Remove one ${tier.name}`}
                            className="w-9 h-9 flex items-center justify-center text-[var(--ink)] disabled:opacity-30 hover:bg-[rgba(0,0,0,0.05)] transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span
                            className="w-9 text-center text-[14px] font-semibold text-[var(--ink)] tabular-nums"
                            aria-label={`${qty} ${tier.name} selected`}
                          >
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateCart(tier.id, 1)}
                            aria-label={`Add one ${tier.name}`}
                            className="w-9 h-9 flex items-center justify-center text-[var(--ink)] hover:bg-[rgba(0,0,0,0.05)] transition-colors duration-200 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Running total & checkout */}
              <div className="pt-4 border-t border-[var(--hairline)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div aria-live="polite" aria-atomic="true">
                  <p className="label-kicker text-[var(--ink-soft)]">
                    Running total · {totalCount} {totalCount === 1 ? 'pass' : 'passes'}
                  </p>
                  <p className="text-[26px] font-semibold text-[var(--ink)] tabular-nums mt-0.5">
                    ${totalPrice.toLocaleString()}{' '}
                    <span className="text-[13px] font-normal text-[var(--ink-soft)]">USD</span>
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="lg"
                  disabled={totalCount === 0}
                  onClick={handleCheckout}
                  className="disabled:opacity-40 disabled:cursor-not-allowed disabled:animate-none"
                >
                  {totalCount > 0 ? `Hold ${totalCount} ${totalCount === 1 ? 'pass' : 'passes'}` : 'Select a pass'}
                </Button>
              </div>

              <p className="text-[12px] text-[var(--ink-soft)]">
                Prices are listed in USD excluding applicable local taxes. Super early bird allocations close without prior notice once tier capacity is reached.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
