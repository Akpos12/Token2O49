import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Calendar, Check, MapPin, Printer, ShieldCheck } from 'lucide-react';
import { CITY_MAP } from '../data';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import { SmartImage } from '../components/SmartImage';
import { decodeTicketPassPayload } from '../services/controlRoomService';

export function TicketPass() {
  const [searchParams] = useSearchParams();
  const encoded = searchParams.get('p') || '';
  const pass = useMemo(() => (encoded ? decodeTicketPassPayload(encoded) : null), [encoded]);

  if (!pass) {
    return (
      <Section dotted className="min-h-[60vh]">
        <div className="max-w-[540px] mx-auto rounded-[8px] border border-[var(--hairline)] p-8 text-center space-y-4">
          <h1 tabIndex={-1} className="text-[26px] font-semibold text-[var(--ink)]">
            Ticket pass not found
          </h1>
          <p className="text-[14px] text-[var(--ink-soft)] leading-[1.6]">
            This digital pass link appears incomplete or invalid. Check the full URL sent to your
            email address.
          </p>
          <div className="pt-2">
            <Button variant="primary" size="md" to="/">
              Back to TOKEN2049
            </Button>
          </div>
        </div>
      </Section>
    );
  }

  const city = CITY_MAP[pass.citySlug];

  return (
    <div className="bg-[var(--canvas)] text-[var(--ink)]">
      <Section dotted>
        <div className="max-w-[820px] mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
            <Link
              to={`/${city.slug}`}
              className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink-soft)] hover:text-[var(--ink)]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>TOKEN2049 {city.name}</span>
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[6px] border border-[var(--hairline)] text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
          </div>

          {/* Official Digital Pass Card */}
          <article className="rounded-[12px] overflow-hidden border border-[var(--ink)] bg-[var(--canvas)]">
            {/* Dark Navy Pass Banner */}
            <div className="relative bg-[var(--frame)] text-white p-6 sm:p-8 overflow-hidden">
              <div className="header-dots-overlay" aria-hidden="true" />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                <div className="space-y-4">
                  <SmartImage
                    src={city.wordmark}
                    alt={`TOKEN2049 ${city.name}`}
                    height={36}
                    width={140}
                    fallbackLabel={`TOKEN2049 ${city.name}`}
                    className="h-[34px] w-auto object-contain object-left"
                  />
                  <div>
                    <p className="label-kicker text-[var(--accent-light)] mb-1">
                      Official Issued Conference Pass
                    </p>
                    <h1
                      tabIndex={-1}
                      className="text-[28px] sm:text-[34px] font-semibold text-white tracking-[-0.02em] leading-[1.12]"
                    >
                      {pass.tierName}
                    </h1>
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#065f46] text-white text-[11px] font-semibold uppercase tracking-[0.08em]">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Issued · Valid</span>
                  </span>
                  <p className="font-mono text-[14px] font-semibold text-white mt-3">
                    {pass.ticketCode}
                  </p>
                  <p className="text-[12px] text-white/65 mt-0.5">
                    Admits {pass.quantity} {pass.quantity === 1 ? 'delegate' : 'delegates'}
                  </p>
                </div>
              </div>
            </div>

            {/* White Body with QR Check-in */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-8 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <p className="label-kicker text-[var(--ink-soft)] mb-1">Delegate</p>
                    <p className="text-[19px] font-semibold text-[var(--ink)]">{pass.holderName}</p>
                    {pass.company && (
                      <p className="text-[14px] text-[var(--ink-soft)] mt-0.5">{pass.company}</p>
                    )}
                    <p className="text-[13px] text-[var(--ink-soft)] mt-0.5">{pass.holderEmail}</p>
                  </div>

                  <div>
                    <p className="label-kicker text-[var(--ink-soft)] mb-1">Order &amp; Settlement</p>
                    <p className="font-mono text-[13px] font-semibold text-[var(--ink)]">
                      {pass.orderRef}
                    </p>
                    <p className="text-[13px] text-[var(--ink-soft)] mt-1">
                      {pass.paymentAsset === 'COMP'
                        ? 'Complimentary / Guest Pass'
                        : `Paid $${pass.amountUsd.toLocaleString()} USD (${pass.paymentAsset})`}
                    </p>
                    <p className="text-[12px] text-[var(--ink-soft)] mt-0.5">
                      Issued{' '}
                      {new Date(pass.issuedAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>

                <div className="pt-5 border-t border-[var(--hairline)] grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13.5px]">
                  <div className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[var(--ink)]">{city.dates}</p>
                      <p className="text-[var(--ink-soft)] text-[12px]">TOKEN2049 Week: {city.weekDates}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-[var(--ink)]">{city.venue}</p>
                      <p className="text-[var(--ink-soft)] text-[12px]">{city.name}, {city.country}</p>
                    </div>
                  </div>
                </div>

                {pass.txHash && (
                  <div className="pt-4 border-t border-[var(--hairline)]">
                    <p className="label-kicker text-[var(--ink-soft)] mb-1">Verified transaction</p>
                    <p className="font-mono text-[11.5px] text-[var(--ink)] break-all">
                      {pass.txHash}
                    </p>
                  </div>
                )}
              </div>

              <div className="md:col-span-4 flex flex-col items-center gap-3 md:border-l md:border-[var(--hairline)] md:pl-8">
                <div className="p-3.5 rounded-[8px] border border-[var(--hairline)] bg-white">
                  <QRCodeSVG
                    value={pass.ticketCode}
                    size={164}
                    level="M"
                    fgColor="#0a0f1f"
                    bgColor="#ffffff"
                  />
                </div>
                <p className="font-mono text-[12px] font-semibold text-[var(--ink)]">
                  {pass.ticketCode}
                </p>
                <p className="text-[11px] text-[var(--ink-soft)] text-center">
                  Present this QR code and photo ID at registration check-in.
                </p>
              </div>
            </div>

            <div className="px-6 sm:px-8 py-3.5 bg-[#f8faff] border-t border-[var(--hairline)] flex items-center gap-2 text-[12px] text-[var(--ink-soft)]">
              <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0" aria-hidden="true" />
              <span>Official pass issued via TOKEN2049 Control Room.</span>
            </div>
          </article>
        </div>
      </Section>
    </div>
  );
}
