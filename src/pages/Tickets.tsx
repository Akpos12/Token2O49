import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Minus,
  Plus,
  Printer,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  CITIES,
  CITY_TICKET_TIERS,
  CityInfo,
  CitySlug,
  FAQ_ITEMS,
} from '../data';
import { Section } from '../components/Section';
import { Accordion } from '../components/Accordion';
import { Button } from '../components/Button';
import { PayWithCryptoCard } from '../components/PayWithCryptoCard';
import {
  ASSET_OPTIONS,
  buildPaymentLinkUrl,
  copyTextToClipboard,
  CryptoAsset,
  getWalletMapFromMerchant,
  isValidWalletAddress,
  loadMerchantWallets,
  MerchantWallets,
  NETWORK_META,
  NetworkId,
  PaymentLinkPayload,
  saveMerchantWallets,
  shortenAddress,
  upsertSavedPaymentLink,
  WALLET_FAMILY_META,
} from '../utils/cryptoPayments';
import { useAuth } from '../contexts/AuthContext';
import {
  createCloudPaymentLink,
  loadCloudMerchantProfile,
  saveCloudMerchantProfile,
} from '../services/firestorePayments';
import {
  createPaymentoCheckout,
  markPaymentoOrderProofSubmitted,
  savePaymentoOrderRecord,
  verifyPaymentoCheckout,
  VerifyPaymentoResult,
} from '../services/paymentoService';
import { submitPaymentProof } from '../services/controlRoomService';

interface SavedBooking {
  reference: string;
  citySlug: CitySlug;
  cityName: string;
  dates: string;
  venue: string;
  items: { id: string; name: string; qty: number; price: number }[];
  subtotal: number;
  groupDiscount: number;
  promoDiscount: number;
  promoCode: string | null;
  total: number;
  paymentMethod: string;
  paymentProvider: 'paymento' | 'direct';
  paymentoToken?: string;
  paymentNetwork: NetworkId;
  paymentLinkUrl: string;
  receivingAddress: string;
  attendee: {
    fullName: string;
    email: string;
    company: string;
    jobTitle: string;
    country: string;
    assignLater: boolean;
  };
  createdAt: string;
}

const BOOKINGS_STORAGE_KEY = 'token2049_saved_bookings';

interface TicketsProps {
  city: CityInfo;
  cartByCity: Record<CitySlug, Record<string, number>>;
  onUpdateCart: (citySlug: CitySlug, tierId: string, delta: number) => void;
  onClearCityCart: (citySlug: CitySlug) => void;
}

const COUNTRIES = [
  'United States',
  'United Arab Emirates',
  'Singapore',
  'United Kingdom',
  'Switzerland',
  'Germany',
  'France',
  'Hong Kong',
  'Japan',
  'South Korea',
  'Australia',
  'Canada',
  'Netherlands',
  'India',
  'Other',
];

export function Tickets({ city, cartByCity, onUpdateCart, onClearCityCart }: TicketsProps) {
  const { user, isOwner, authReady } = useAuth();
  const tiers = CITY_TICKET_TIERS[city.slug];
  const cityCart = cartByCity[city.slug] || {};

  const [step, setStep] = useState<'method' | 'select' | 'details' | 'confirmed'>('method');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [country, setCountry] = useState(
    city.slug === 'dubai' ? 'United Arab Emirates' : city.slug === 'singapore' ? 'Singapore' : 'United States'
  );
  const [assignLater, setAssignLater] = useState(false);
  const [checkoutProvider, setCheckoutProvider] = useState<'paymento' | 'direct'>('paymento');
  const [submittingCheckout, setSubmittingCheckout] = useState(false);
  const [verifyingStatus, setVerifyingStatus] = useState(false);
  const [paymentoVerifyResult, setPaymentoVerifyResult] = useState<VerifyPaymentoResult | null>(null);
  const [cryptoAsset, setCryptoAsset] = useState<CryptoAsset>('USDT');
  const [networkId, setNetworkId] = useState<NetworkId>('tron');
  const [merchantWallets, setMerchantWallets] = useState<MerchantWallets>(() => loadMerchantWallets());
  const [agreedTerms, setAgreedTerms] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedBooking, setConfirmedBooking] = useState<SavedBooking | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sync saved wallets & default stablecoin preference when signed in as owner
  useEffect(() => {
    if (!authReady || !user || !isOwner) return;
    let active = true;
    loadCloudMerchantProfile(user.uid)
      .then((profile) => {
        if (!active || !profile) return;
        setMerchantWallets({
          recipientLabel: profile.recipientLabel,
          evm: profile.evm,
          solana: profile.solana,
          tron: profile.tron,
          bitcoin: profile.bitcoin,
        });
        setCryptoAsset(profile.defaultAsset);
        setNetworkId(profile.defaultNetworkId);
        saveMerchantWallets(profile);
      })
      .catch(() => {
        // Fallback to localStorage wallets
      });
    return () => {
      active = false;
    };
  }, [authReady, user, isOwner]);

  // Reset confirmation view cleanly when switching cities
  useEffect(() => {
    setStep('method');
    setConfirmedBooking(null);
    setErrors({});
    setMerchantWallets(loadMerchantWallets());
    setCountry(
      city.slug === 'dubai' ? 'United Arab Emirates' : city.slug === 'singapore' ? 'Singapore' : 'United States'
    );
  }, [city.slug]);

  const handleSelectCryptoAsset = (nextAsset: CryptoAsset) => {
    setCryptoAsset(nextAsset);
    const nets = ASSET_OPTIONS[nextAsset].supportedNetworks;
    if (!nets.includes(networkId)) {
      setNetworkId(nets[0]);
    }
    if (errors.wallet) setErrors((p) => ({ ...p, wallet: '' }));
  };

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const totals = useMemo(() => {
    const items = tiers
      .map((tier) => ({
        id: tier.id,
        name: tier.name,
        qty: cityCart[tier.id] || 0,
        price: tier.price,
      }))
      .filter((i) => i.qty > 0);
    const passCount = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.qty * i.price, 0);
    const groupDiscount = passCount >= 5 ? Math.round(subtotal * 0.1) : 0;
    const afterGroup = subtotal - groupDiscount;
    const promoDiscount = appliedPromo === 'TOKEN10' ? Math.round(afterGroup * 0.1) : 0;
    const total = Math.max(0, afterGroup - promoDiscount);
    return { items, passCount, subtotal, groupDiscount, promoDiscount, total };
  }, [tiers, cityCart, appliedPromo]);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoFeedback({ type: 'err', text: 'Enter a promo code to apply.' });
      return;
    }
    if (code === 'TOKEN10') {
      setAppliedPromo(code);
      setPromoFeedback({ type: 'ok', text: 'TOKEN10 applied — 10% off your order.' });
    } else {
      setAppliedPromo(null);
      setPromoFeedback({ type: 'err', text: 'Code not recognized. Try TOKEN10 for 10% off.' });
    }
  };

  const handleContinueToDetails = () => {
    if (totals.passCount === 0) return;
    setStep('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (totals.passCount === 0) {
      nextErrors.passes = 'Please select at least one pass.';
    }
    if (fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter the primary attendee or billing contact name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Please enter a valid work email address.';
    }
    if (company.trim().length < 2) {
      nextErrors.company = 'Please enter your company or project name.';
    }

    const activeFamily = NETWORK_META[networkId].family;
    const rawWallet = merchantWallets[activeFamily].trim();
    if (checkoutProvider === 'direct' && !isValidWalletAddress(activeFamily, rawWallet)) {
      nextErrors.wallet = `Enter a valid ${WALLET_FAMILY_META[activeFamily].label} address to generate your payable crypto link.`;
    }
    if (!agreedTerms) {
      nextErrors.terms = 'Please accept the Terms and Conditions to continue.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const reference = `T2049-${city.code}-${randomDigits}`;

    if (checkoutProvider === 'paymento') {
      setSubmittingCheckout(true);
      try {
        const session = await createPaymentoCheckout({
          kind: 'tickets',
          orderId: reference,
          fiatAmount: totals.total,
          title: `TOKEN2049 ${city.name} Passes`,
          citySlug: city.slug,
          items: totals.items.map((item) => ({
            id: item.id,
            name: item.name,
            qty: item.qty,
            unitPrice: item.price,
          })),
          promoCode: appliedPromo || undefined,
          emailAddress: email.trim(),
          payerName: fullName.trim(),
          company: company.trim(),
          expiryHours: 48,
        });

        const itemsSummary = totals.items.map((item) => `${item.qty}× ${item.name}`).join(', ');
        savePaymentoOrderRecord({
          token: session.token,
          orderId: session.orderId,
          checkoutUrl: session.checkoutUrl,
          title: `TOKEN2049 ${city.name} Passes`,
          citySlug: city.slug,
          amountUsd: session.amountUsd,
          payerName: fullName.trim(),
          payerEmail: email.trim(),
          company: company.trim(),
          itemsSummary,
          createdAt: new Date().toISOString(),
        });

        const paymentPayload: PaymentLinkPayload = {
          v: 1,
          ref: session.orderId,
          kind: 'tickets',
          title: `TOKEN2049 ${city.name} Passes`,
          citySlug: city.slug,
          description: `${city.dates} · ${city.venue}`,
          items: totals.items.map((item) => ({
            name: item.name,
            qty: item.qty,
            unitPrice: item.price,
          })),
          discountUsd: totals.groupDiscount + totals.promoDiscount || undefined,
          amountUsd: session.amountUsd,
          asset: 'USDT',
          networkId: 'tron',
          wallets: {},
          recipientLabel: 'TOKEN2049 · Paymento',
          payerName: fullName.trim(),
          payerEmail: email.trim(),
          company: company.trim(),
          createdAt: new Date().toISOString(),
          expiresAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        };
        const savedLink = upsertSavedPaymentLink(paymentPayload, session.checkoutUrl, {
          status: 'awaiting',
        });

        if (isOwner && user) {
          void createCloudPaymentLink(user.uid, savedLink, {
            ...merchantWallets,
            defaultAsset: cryptoAsset,
            defaultNetworkId: networkId,
          }).catch(() => {});
        }

        const booking: SavedBooking = {
          reference: session.orderId,
          citySlug: city.slug,
          cityName: city.name,
          dates: city.dates,
          venue: city.venue,
          items: totals.items,
          subtotal: totals.subtotal,
          groupDiscount: totals.groupDiscount,
          promoDiscount: totals.promoDiscount,
          promoCode: appliedPromo,
          total: session.amountUsd,
          paymentMethod: 'Paymento Hosted Crypto Checkout',
          paymentProvider: 'paymento',
          paymentoToken: session.token,
          paymentNetwork: networkId,
          paymentLinkUrl: session.checkoutUrl,
          receivingAddress: 'Paymento Gateway',
          attendee: {
            fullName: fullName.trim(),
            email: email.trim(),
            company: company.trim(),
            jobTitle: jobTitle.trim() || 'Delegate',
            country,
            assignLater,
          },
          createdAt: new Date().toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
        };

        try {
          const existingRaw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
          const existing: SavedBooking[] = existingRaw ? JSON.parse(existingRaw) : [];
          window.localStorage.setItem(
            BOOKINGS_STORAGE_KEY,
            JSON.stringify([booking, ...existing].slice(0, 10))
          );
        } catch {
          // Ignore storage errors
        }

        setPaymentoVerifyResult(null);
        setConfirmedBooking(booking);
        setStep('confirmed');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        const rawMsg = err instanceof Error ? err.message : '';
        const friendlyMsg = /did not match the expected pattern/i.test(rawMsg)
          ? 'Paymento checkout could not be reached right now. Please try again shortly.'
          : rawMsg || 'Unable to start Paymento checkout.';
        setErrors({ submit: friendlyMsg });
      } finally {
        setSubmittingCheckout(false);
      }
      return;
    }

    // Direct P2P wallet fallback
    saveMerchantWallets(merchantWallets);
    const validWalletMap = getWalletMapFromMerchant(merchantWallets);
    const paymentPayload: PaymentLinkPayload = {
      v: 1,
      ref: reference,
      kind: 'tickets',
      title: `TOKEN2049 ${city.name} Passes`,
      citySlug: city.slug,
      description: `${city.dates} · ${city.venue}`,
      items: totals.items.map((item) => ({
        name: item.name,
        qty: item.qty,
        unitPrice: item.price,
      })),
      discountUsd: totals.groupDiscount + totals.promoDiscount || undefined,
      amountUsd: totals.total,
      asset: cryptoAsset,
      networkId,
      wallets: validWalletMap,
      recipientLabel: merchantWallets.recipientLabel.trim() || 'TOKEN2049',
      payerName: fullName.trim(),
      payerEmail: email.trim(),
      company: company.trim(),
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
    };

    const paymentLinkUrl = buildPaymentLinkUrl(paymentPayload);
    const savedLink = upsertSavedPaymentLink(paymentPayload, paymentLinkUrl, { status: 'awaiting' });

    if (isOwner && user) {
      void saveCloudMerchantProfile(user.uid, {
        ...merchantWallets,
        defaultAsset: cryptoAsset,
        defaultNetworkId: networkId,
      })
        .then(() =>
          createCloudPaymentLink(user.uid, savedLink, {
            ...merchantWallets,
            defaultAsset: cryptoAsset,
            defaultNetworkId: networkId,
          })
        )
        .catch(() => {
          // Local link already created cleanly
        });
    }

    const booking: SavedBooking = {
      reference,
      citySlug: city.slug,
      cityName: city.name,
      dates: city.dates,
      venue: city.venue,
      items: totals.items,
      subtotal: totals.subtotal,
      groupDiscount: totals.groupDiscount,
      promoDiscount: totals.promoDiscount,
      promoCode: appliedPromo,
      total: totals.total,
      paymentMethod: `${cryptoAsset} · ${NETWORK_META[networkId].shortName}`,
      paymentProvider: 'direct',
      paymentNetwork: networkId,
      paymentLinkUrl,
      receivingAddress: rawWallet,
      attendee: {
        fullName: fullName.trim(),
        email: email.trim(),
        company: company.trim(),
        jobTitle: jobTitle.trim() || 'Delegate',
        country,
        assignLater,
      },
      createdAt: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    };

    try {
      const existingRaw = window.localStorage.getItem(BOOKINGS_STORAGE_KEY);
      const existing: SavedBooking[] = existingRaw ? JSON.parse(existingRaw) : [];
      window.localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify([booking, ...existing].slice(0, 10)));
    } catch {
      // Ignore storage errors
    }

    setConfirmedBooking(booking);
    setStep('confirmed');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleVerifyPaymentoInline = async () => {
    if (!confirmedBooking?.paymentoToken) return;
    setVerifyingStatus(true);
    try {
      const verified = await verifyPaymentoCheckout(confirmedBooking.paymentoToken);
      setPaymentoVerifyResult(verified);
      if (verified.isPaid) {
        markPaymentoOrderProofSubmitted(verified.token);
        try {
          await submitPaymentProof({
            ref: confirmedBooking.reference,
            title: `TOKEN2049 ${confirmedBooking.cityName} Passes`,
            citySlug: confirmedBooking.citySlug,
            amountUsd: confirmedBooking.total,
            asset: 'USDT',
            networkId: 'tron',
            txHash: `paymento-${verified.token}`,
            payerName: confirmedBooking.attendee.fullName,
            payerEmail: confirmedBooking.attendee.email,
            company: confirmedBooking.attendee.company,
            itemsSummary: confirmedBooking.items.map((i) => `${i.qty}× ${i.name}`).join(', '),
          });
        } catch {
          // Best-effort control room log
        }
      }
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : '';
      setErrors((p) => ({
        ...p,
        submit: rawMsg && !/did not match the expected pattern/i.test(rawMsg)
          ? rawMsg
          : 'Unable to check Paymento status right now. Please try again shortly.',
      }));
    } finally {
      setVerifyingStatus(false);
    }
  };

  const faqAccordionItems = FAQ_ITEMS.map((item) => ({
    id: item.id,
    title: item.question,
    content: item.answer,
  }));

  const cryptoOptions: { id: CryptoAsset; title: string; subtitle: string; badge?: string }[] = [
    {
      id: 'USDT',
      title: 'USDT',
      subtitle: 'TRON (TRC-20) · Ethereum · Arbitrum',
      badge: 'Recommended',
    },
    {
      id: 'USDC',
      title: 'USDC',
      subtitle: 'Base · Ethereum · Arbitrum · Solana',
      badge: 'Recommended',
    },
    {
      id: 'ETH',
      title: 'ETH',
      subtitle: 'Ethereum Mainnet · Base · Arbitrum',
    },
    {
      id: 'BTC',
      title: 'BTC',
      subtitle: 'Bitcoin Network · Direct settlement',
    },
  ];

  return (
    <div className="bg-[var(--canvas)] text-[var(--ink)]">
      {/* Page header */}
      <Section className="pb-[28px] lg:pb-[36px]" dotted>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-3">
              TOKEN2049 {city.name} · {city.dates} · {city.venue}
            </p>
            <h1
              tabIndex={-1}
              className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.025em] leading-[1.1] text-[var(--ink)]"
            >
              Book your passes
            </h1>
            <p className="mt-3 text-[15px] text-[var(--ink-soft)] max-w-[60ch]">
              Select your pass tier for TOKEN2049 {city.name}. Teams registering 5 or more passes
              automatically receive 10% off.
            </p>
          </div>

          {/* City switcher tabs */}
          <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Choose event city">
            {CITIES.map((c) => {
              const active = c.slug === city.slug;
              return (
                <Link
                  key={c.slug}
                  to={`/${c.slug}/tickets`}
                  className={`px-4 py-2 rounded-[6px] text-[12px] font-medium whitespace-nowrap transition-colors duration-200 border ${
                    active
                      ? 'bg-[var(--ink)] text-white border-[var(--ink)]'
                      : 'bg-[var(--canvas)] text-[var(--ink)] border-[var(--hairline)] hover:border-[var(--ink)]'
                  }`}
                >
                  {c.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Clean 4-step indicator */}
        <ol className="mt-8 pt-6 border-t border-[var(--hairline)] flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px]">
          {[
            { id: 'method', num: '01', label: 'Payment Method' },
            { id: 'select', num: '02', label: 'Select Passes' },
            { id: 'details', num: '03', label: 'Registration' },
            { id: 'confirmed', num: '04', label: 'Checkout Ready' },
          ].map((s, idx) => {
            const order = ['method', 'select', 'details', 'confirmed'];
            const currentIdx = order.indexOf(step);
            const isCurrent = step === s.id;
            const isDone = currentIdx > idx;
            return (
              <li
                key={s.id}
                className={`inline-flex items-center gap-2.5 ${
                  isCurrent ? 'text-[var(--ink)] font-semibold' : isDone ? 'text-[var(--accent)] font-medium' : 'text-[var(--ink-soft)]'
                }`}
              >
                <span className="tabular-nums text-[11px]">{isDone ? '✓' : s.num}</span>
                <span>{s.label}</span>
              </li>
            );
          })}
        </ol>
      </Section>

      {/* Main Booking Grid */}
      <Section className="pt-0 lg:pt-0">
        {step === 'confirmed' && confirmedBooking ? (
          <div className="max-w-[780px] rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 sm:p-10 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[var(--hairline)]">
              <div className="space-y-2">
                <div className="w-11 h-11 rounded-full bg-[var(--frame)] flex items-center justify-center mb-3">
                  <Check className="w-5 h-5 text-[var(--accent-light)]" strokeWidth={2.5} aria-hidden="true" />
                </div>
                <p className="label-kicker text-[var(--accent)]">
                  {confirmedBooking.paymentProvider === 'paymento'
                    ? 'Paymento crypto checkout ready'
                    : 'Zero-KYC crypto payment link generated'}
                </p>
                <h2 className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                  {confirmedBooking.paymentProvider === 'paymento'
                    ? `Complete crypto payment for ${confirmedBooking.cityName}`
                    : `Payment link ready for ${confirmedBooking.cityName}`}
                </h2>
                <p className="text-[14px] text-[var(--ink-soft)]">
                  Reference <span className="font-mono text-[var(--ink)] font-semibold">{confirmedBooking.reference}</span> · {confirmedBooking.createdAt}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-[6px] border border-[var(--hairline)] text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>Print receipt</span>
              </button>
            </div>

            {/* Generated Payment Link + QR Card */}
            <div className="rounded-[8px] border border-[var(--ink)] bg-[#f8faff] p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-4 flex justify-center">
                <div className="p-3 rounded-[8px] border border-[var(--hairline)] bg-white">
                  <QRCodeSVG
                    value={confirmedBooking.paymentLinkUrl}
                    size={150}
                    level="M"
                    fgColor="#0a0f1f"
                    bgColor="#ffffff"
                  />
                </div>
              </div>
              <div className="sm:col-span-8 space-y-3.5 min-w-0">
                <div>
                  <p className="label-kicker text-[var(--accent)] mb-1">
                    {confirmedBooking.paymentProvider === 'paymento'
                      ? 'Paymento checkout URL'
                      : 'Shareable payment link'}
                  </p>
                  <p className="font-mono text-[11.5px] leading-[1.45] text-[var(--ink)] bg-white border border-[var(--hairline)] rounded-[6px] p-3 break-all max-h-[76px] overflow-y-auto select-all">
                    {confirmedBooking.paymentLinkUrl}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={confirmedBooking.paymentLinkUrl}
                    target={confirmedBooking.paymentProvider === 'paymento' ? '_blank' : undefined}
                    rel={confirmedBooking.paymentProvider === 'paymento' ? 'noopener noreferrer' : undefined}
                    className="btn-cta-pulse inline-flex items-center justify-center gap-1.5 px-5 h-[40px] rounded-full bg-[var(--accent)] hover:bg-[var(--accent-deep)] text-white text-[12px] font-medium uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
                  >
                    <span>
                      {confirmedBooking.paymentProvider === 'paymento'
                        ? 'Pay with Paymento'
                        : 'Open payment page'}
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                  <Button
                    variant="secondary"
                    size="sm"
                    type="button"
                    onClick={() => handleCopy('paylink', confirmedBooking.paymentLinkUrl)}
                  >
                    {copiedKey === 'paylink' ? (
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'paylink' ? 'Copied link' : 'Copy link'}</span>
                  </Button>
                  {confirmedBooking.paymentProvider === 'paymento' && confirmedBooking.paymentoToken && (
                    <Button
                      variant="secondary"
                      size="sm"
                      type="button"
                      disabled={verifyingStatus}
                      onClick={() => void handleVerifyPaymentoInline()}
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${verifyingStatus ? 'animate-spin' : ''}`}
                        aria-hidden="true"
                      />
                      <span>{verifyingStatus ? 'Checking…' : 'Verify status'}</span>
                    </Button>
                  )}
                </div>

                {paymentoVerifyResult && (
                  <p
                    role="status"
                    className={`text-[12.5px] font-medium px-3 py-2 rounded-[6px] border ${
                      paymentoVerifyResult.isPaid
                        ? 'bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]'
                        : 'bg-white text-[var(--ink)] border-[var(--hairline)]'
                    }`}
                  >
                    Paymento status: {paymentoVerifyResult.statusLabel}
                    {paymentoVerifyResult.isPaid
                      ? ' — Confirmed! Your pass booking has been recorded.'
                      : ' — Complete your crypto transfer on Paymento, then click Verify status.'}
                  </p>
                )}

                <p className="text-[12px] text-[var(--ink-soft)]">
                  {confirmedBooking.paymentProvider === 'paymento' ? (
                    <>Gateway: <span className="font-medium text-[var(--ink)]">Paymento Hosted Crypto Checkout</span> (USDT · USDC · BTC · ETH · SOL)</>
                  ) : (
                    <>
                      Receiving wallet:{' '}
                      <span className="font-mono text-[var(--ink)]">
                        {shortenAddress(confirmedBooking.receivingAddress)}
                      </span>{' '}
                      ({confirmedBooking.paymentMethod})
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-[14px]">
              <div>
                <p className="label-kicker text-[var(--ink-soft)] mb-2">Event details</p>
                <p className="font-semibold text-[var(--ink)]">TOKEN2049 {confirmedBooking.cityName}</p>
                <p className="text-[var(--ink-soft)] mt-0.5">{confirmedBooking.dates}</p>
                <p className="text-[var(--ink-soft)]">{confirmedBooking.venue}</p>
              </div>
              <div>
                <p className="label-kicker text-[var(--ink-soft)] mb-2">Primary contact</p>
                <p className="font-semibold text-[var(--ink)]">{confirmedBooking.attendee.fullName}</p>
                <p className="text-[var(--ink-soft)] mt-0.5">{confirmedBooking.attendee.jobTitle} · {confirmedBooking.attendee.company}</p>
                <p className="text-[var(--ink-soft)]">{confirmedBooking.attendee.email}</p>
              </div>
            </div>

            <div className="border-t border-[var(--hairline)] pt-6 space-y-3">
              <p className="label-kicker text-[var(--ink-soft)]">Passes reserved</p>
              {confirmedBooking.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-[14px]">
                  <span className="text-[var(--ink)]">
                    {item.qty} × {item.name}
                  </span>
                  <span className="font-medium text-[var(--ink)] tabular-nums">
                    ${(item.qty * item.price).toLocaleString()}
                  </span>
                </div>
              ))}
              {confirmedBooking.groupDiscount > 0 && (
                <div className="flex items-center justify-between text-[14px] text-[var(--accent-deep)]">
                  <span>Group discount (5+ passes, 10%)</span>
                  <span className="tabular-nums">−${confirmedBooking.groupDiscount.toLocaleString()}</span>
                </div>
              )}
              {confirmedBooking.promoDiscount > 0 && (
                <div className="flex items-center justify-between text-[14px] text-[var(--accent-deep)]">
                  <span>Promo code ({confirmedBooking.promoCode})</span>
                  <span className="tabular-nums">−${confirmedBooking.promoDiscount.toLocaleString()}</span>
                </div>
              )}
              <div className="pt-4 border-t border-[var(--hairline)] flex items-baseline justify-between">
                <span className="text-[14px] font-semibold text-[var(--ink)]">Total (USD)</span>
                <span className="text-[26px] font-semibold text-[var(--ink)] tabular-nums">
                  ${confirmedBooking.total.toLocaleString()}
                </span>
              </div>
              <p className="text-[12px] text-[var(--ink-soft)] pt-1">
                Payment method: <span className="text-[var(--ink)] font-medium">{confirmedBooking.paymentMethod}</span>.
                Processed securely via Paymento Commerce.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {isOwner && (
                <Button variant="primary" size="md" to="/payments">
                  <Link2 className="w-4 h-4" aria-hidden="true" />
                  <span>Manage all payment links</span>
                </Button>
              )}
              <Button variant={isOwner ? 'secondary' : 'primary'} size="md" to={`/${city.slug}`}>
                <span>Back to {city.name}</span>
              </Button>
              <button
                type="button"
                onClick={() => {
                  onClearCityCart(city.slug);
                  setAppliedPromo(null);
                  setPromoInput('');
                  setPromoFeedback(null);
                  setStep('method');
                }}
                className="text-[13px] font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] px-3 py-2 cursor-pointer"
              >
                Start a new booking
              </button>
            </div>
          </div>
        ) : step === 'method' ? (
          <div className="max-w-[520px] mx-auto py-4 sm:py-8 space-y-5">
            <div className="space-y-1.5">
              <p className="label-kicker text-[var(--ink-soft)]">Step 01 · Choose how to pay</p>
              <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
                Select payment method
              </h2>
              <p className="text-[14px] text-[var(--ink-soft)]">
                Click below to continue to pass selection and registration for TOKEN2049 {city.name}.
              </p>
            </div>

            <PayWithCryptoCard
              selected
              onClick={() => {
                setCheckoutProvider('paymento');
                if (errors.wallet || errors.submit) {
                  setErrors((p) => ({ ...p, wallet: '', submit: '' }));
                }
                setStep('select');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              subtitle="Processed by Paymento Commerce."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left column: Pass Selection OR Attendee Details Form */}
            <div className="lg:col-span-8 space-y-5">
              {step === 'select' ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                    <button
                      type="button"
                      onClick={() => setStep('method')}
                      className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] transition-colors duration-200 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Change payment method</span>
                    </button>
                    <span className="text-[12.5px] font-medium text-[var(--ink-soft)]">
                      Paying via{' '}
                      <span className="text-[var(--ink)] font-semibold">
                        {checkoutProvider === 'paymento' ? 'Paymento Commerce' : 'Direct wallet link'}
                      </span>
                    </span>
                  </div>

                  {tiers.map((tier) => {
                    const qty = cityCart[tier.id] || 0;
                    const selected = qty > 0;
                    const isVip = tier.id === 'special-access';
                    const bannerText = isVip
                      ? 'LIMITED AVAILABILITY'
                      : tier.id === 'super-early-bird'
                        ? 'FULL CONFERENCE ACCESS'
                        : tier.label.toUpperCase();

                    return (
                      <div
                        key={tier.id}
                        className={`rounded-[14px] overflow-hidden transition-all duration-200 shadow-[0_8px_24px_rgba(10,15,31,0.08)] ${
                          selected
                            ? isVip
                              ? 'ring-2 ring-[#C4936E] ring-offset-2 ring-offset-white'
                              : 'ring-2 ring-[#3B82F6] ring-offset-2 ring-offset-white'
                            : ''
                        }`}
                      >
                        {/* Colored top banner strip */}
                        <div
                          className={`px-5 py-2 text-center text-[11.5px] sm:text-[12px] font-bold uppercase tracking-[0.07em] text-[#0A0F1F] ${
                            isVip ? 'bg-[#C4936E]' : 'bg-[#A4CEFF]'
                          }`}
                        >
                          {bannerText}
                        </div>

                        {/* Dark body */}
                        <div
                          className={`p-6 sm:p-7 flex flex-col gap-5 ${
                            isVip
                              ? 'bg-gradient-to-b from-[#131210] via-[#161310] to-[#211912]'
                              : 'bg-gradient-to-b from-[#142661] to-[#0C1842]'
                          }`}
                        >
                          {/* Header row: Title + USD price */}
                          <div className="flex items-start justify-between gap-4">
                            <h2 className="text-[26px] sm:text-[32px] font-extrabold uppercase tracking-[-0.015em] leading-[1.02] text-white max-w-[14ch]">
                              {tier.name}
                            </h2>

                            <div className="text-right shrink-0">
                              <div className="text-[22px] sm:text-[26px] font-extrabold uppercase tracking-[-0.01em] text-white tabular-nums leading-none whitespace-nowrap">
                                USD ${tier.price.toLocaleString()}
                              </div>
                              {tier.originalPrice && (
                                <div
                                  className={`text-[12.5px] line-through tabular-nums mt-1.5 ${
                                    isVip ? 'text-[#C99B79]/60' : 'text-white/55'
                                  }`}
                                >
                                  USD ${tier.originalPrice.toLocaleString()}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Description */}
                          <p
                            className={`text-[13.5px] leading-[1.55] max-w-[56ch] -mt-1 ${
                              isVip ? 'text-[#C99B79]/80' : 'text-white/75'
                            }`}
                          >
                            {tier.description}
                          </p>

                          {/* Perks list */}
                          <ul className="space-y-2">
                            {tier.perks.map((perk) => (
                              <li
                                key={perk}
                                className={`text-[14.5px] leading-[1.45] font-medium ${
                                  isVip ? 'text-[#CFA07C]' : 'text-white/95'
                                }`}
                              >
                                {perk}
                              </li>
                            ))}
                          </ul>

                          {/* Bottom row: availability / label + quantity stepper */}
                          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-white/10">
                            <span
                              className={`text-[12px] font-bold uppercase tracking-[0.06em] ${
                                isVip
                                  ? 'text-[#CFA07C] underline underline-offset-4 decoration-[#CFA07C]/70'
                                  : 'text-[#A4CEFF]'
                              }`}
                            >
                              {tier.availability}
                            </span>

                            <div className="flex items-center gap-3">
                              <div
                                className={`flex items-center rounded-[6px] border ${
                                  isVip
                                    ? 'border-[#C4936E]/45 bg-[#C4936E]/10'
                                    : 'border-white/25 bg-white/10'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => onUpdateCart(city.slug, tier.id, -1)}
                                  disabled={qty === 0}
                                  aria-label={`Remove one ${tier.name}`}
                                  className={`w-9 h-9 flex items-center justify-center disabled:opacity-30 transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed ${
                                    isVip
                                      ? 'text-[#F3DFCE] hover:bg-[#C4936E]/20'
                                      : 'text-white hover:bg-white/15'
                                  }`}
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span
                                  className="w-9 text-center text-[14px] font-bold text-white tabular-nums"
                                  aria-label={`${qty} ${tier.name} selected`}
                                >
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onUpdateCart(city.slug, tier.id, 1)}
                                  aria-label={`Add one ${tier.name}`}
                                  className={`w-9 h-9 flex items-center justify-center transition-colors duration-200 cursor-pointer ${
                                    isVip
                                      ? 'text-[#F3DFCE] hover:bg-[#C4936E]/20'
                                      : 'text-white hover:bg-white/15'
                                  }`}
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <ArrowRight
                                className={`w-5 h-5 hidden sm:block ${
                                  isVip ? 'text-[#CFA07C]' : 'text-white/85'
                                }`}
                                aria-hidden="true"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Promo code row */}
                  <div className="pt-2">
                    <form
                      onSubmit={handleApplyPromo}
                      noValidate
                      className="flex flex-col sm:flex-row sm:items-center gap-3"
                    >
                      <label
                        htmlFor="promo-code-input"
                        className="text-[14px] sm:text-[15px] font-extrabold uppercase tracking-[0.02em] text-[#4A5568] whitespace-nowrap shrink-0"
                      >
                        Promo Code
                      </label>
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="ENTER PROMO"
                        className="flex-1 min-w-0 h-[44px] px-4 rounded-[6px] border border-[#CBD5E1] bg-white focus:border-[var(--focus)] text-[14px] font-medium text-[#0A0F1F] placeholder:text-[#94A3B8] text-center sm:text-left uppercase tracking-[0.04em]"
                      />
                      <button
                        type="submit"
                        className="h-[44px] px-6 rounded-[6px] border border-[#E2E8F0] bg-white hover:border-[#0A0F1F] text-[#0A0F1F] text-[13px] font-bold uppercase tracking-[0.05em] transition-colors cursor-pointer shrink-0"
                      >
                        Apply
                      </button>
                    </form>
                    {promoFeedback && (
                      <p
                        role="status"
                        className={`mt-2.5 text-[13px] ${
                          promoFeedback.type === 'ok' ? 'text-[var(--accent-deep)] font-medium' : 'text-[#b91c1c]'
                        }`}
                      >
                        {promoFeedback.text}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <form id="booking-details-form" onSubmit={handleSubmitRegistration} noValidate className="space-y-6">
                  <button
                    type="button"
                    onClick={() => setStep('select')}
                    className="inline-flex items-center gap-2 text-[13px] font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] transition-colors duration-200 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back to pass selection</span>
                  </button>

                  {/* Attendee details */}
                  <div className="rounded-[8px] border border-[var(--hairline)] p-6 space-y-5 bg-[var(--canvas)]">
                    <div>
                      <h2 className="text-[20px] font-semibold text-[var(--ink)]">Primary attendee details</h2>
                      <p className="text-[13px] text-[var(--ink-soft)] mt-1">
                        Pass credentials and confirmation receipt will be linked to this email address.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="bk-fullname" className="block label-kicker text-[var(--ink)] mb-2">
                          Full name *
                        </label>
                        <input
                          id="bk-fullname"
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                          }}
                          placeholder="Alex Rivera"
                          className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                        />
                        {errors.fullName && (
                          <p role="alert" className="mt-1.5 text-[12px] text-[#b91c1c]">{errors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="bk-email" className="block label-kicker text-[var(--ink)] mb-2">
                          Work email *
                        </label>
                        <input
                          id="bk-email"
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                          }}
                          placeholder="alex@company.com"
                          className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                        />
                        {errors.email && (
                          <p role="alert" className="mt-1.5 text-[12px] text-[#b91c1c]">{errors.email}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="bk-company" className="block label-kicker text-[var(--ink)] mb-2">
                          Company / Organization *
                        </label>
                        <input
                          id="bk-company"
                          type="text"
                          value={company}
                          onChange={(e) => {
                            setCompany(e.target.value);
                            if (errors.company) setErrors((p) => ({ ...p, company: '' }));
                          }}
                          placeholder="Northstar Ventures"
                          className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                        />
                        {errors.company && (
                          <p role="alert" className="mt-1.5 text-[12px] text-[#b91c1c]">{errors.company}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="bk-role" className="block label-kicker text-[var(--ink)] mb-2">
                          Job title
                        </label>
                        <input
                          id="bk-role"
                          type="text"
                          value={jobTitle}
                          onChange={(e) => setJobTitle(e.target.value)}
                          placeholder="Managing Partner"
                          className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label htmlFor="bk-country" className="block label-kicker text-[var(--ink)] mb-2">
                          Country / Region
                        </label>
                        <select
                          id="bk-country"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)] bg-[var(--canvas)]"
                        >
                          {COUNTRIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <label className="flex items-start gap-3 pt-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={assignLater}
                        onChange={(e) => setAssignLater(e.target.checked)}
                        className="mt-1 accent-[var(--accent)]"
                      />
                      <span className="text-[13px] text-[var(--ink-soft)] leading-[1.5]">
                        Assign additional team member names later (free name reassignment up to 14 days before {city.dates}).
                      </span>
                    </label>
                  </div>

                  {/* Crypto Payment */}
                  <div className="rounded-[8px] border border-[var(--hairline)] p-6 space-y-4 bg-[var(--canvas)]">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="label-kicker text-[var(--accent)] mb-1">
                          Payment Method
                        </p>
                        <h2 className="text-[20px] font-semibold text-[var(--ink)]">
                          Pay with Crypto
                        </h2>
                        <p className="text-[13px] text-[var(--ink-soft)] mt-1">
                          Processed securely by Paymento Commerce. No receiving wallet address is needed — you’ll get a payment link and QR code on the next step.
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-[6px] border border-[var(--hairline)] bg-[#f4f7fc] flex items-center justify-center text-[var(--ink)] shrink-0">
                        <Wallet className="w-4 h-4" aria-hidden="true" />
                      </div>
                    </div>

                    <PayWithCryptoCard
                      selected
                      compact
                      subtitle="Processed by Paymento Commerce."
                    />

                    <p className="text-[12.5px] text-[var(--ink-soft)] leading-[1.5]">
                      Pay with USDT, USDC, Bitcoin, Ethereum, Solana, or other supported cryptocurrencies on the hosted Paymento checkout page.
                    </p>

                    <label className="flex items-start gap-3 pt-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreedTerms}
                        onChange={(e) => {
                          setAgreedTerms(e.target.checked);
                          if (errors.terms) setErrors((p) => ({ ...p, terms: '' }));
                        }}
                        className="mt-1 accent-[var(--accent)]"
                      />
                      <span className="text-[13px] text-[var(--ink-soft)] leading-[1.5]">
                        I agree to the TOKEN2049{' '}
                        <Link to="/terms-conditions" className="underline text-[var(--ink)] hover:text-[var(--accent)]">
                          Terms and Conditions
                        </Link>{' '}
                        and{' '}
                        <Link to="/privacy-policy" className="underline text-[var(--ink)] hover:text-[var(--accent)]">
                          Privacy Policy
                        </Link>
                        .
                      </span>
                    </label>
                    {errors.terms && (
                      <p role="alert" className="text-[12px] text-[#b91c1c]">{errors.terms}</p>
                    )}
                    {errors.submit && (
                      <p role="alert" className="text-[12.5px] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] rounded-[6px] px-3.5 py-2.5">
                        {errors.submit}
                      </p>
                    )}
                  </div>
                </form>
              )}
            </div>

            {/* Right column: Sticky live Order Summary */}
            <aside className="lg:col-span-4 lg:sticky lg:top-[112px]">
              <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 space-y-5">
                <div className="pb-4 border-b border-[var(--hairline)]">
                  <p className="label-kicker text-[var(--ink-soft)]">Order summary</p>
                  <p className="text-[17px] font-semibold text-[var(--ink)] mt-1">
                    TOKEN2049 {city.name}
                  </p>
                  <p className="text-[13px] text-[var(--ink-soft)] mt-0.5">
                    {city.dates} · {city.venue}
                  </p>
                </div>

                {totals.items.length === 0 ? (
                  <p className="text-[14px] text-[var(--ink-soft)] py-2">
                    Select one or more passes to see your order total.
                  </p>
                ) : (
                  <div className="space-y-3 text-[14px]">
                    {totals.items.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-3">
                        <span className="text-[var(--ink)]">
                          {item.qty} × {item.name}
                        </span>
                        <span className="font-medium text-[var(--ink)] tabular-nums shrink-0">
                          ${(item.qty * item.price).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {totals.passCount > 0 && totals.passCount < 5 && (
                  <p className="text-[12px] text-[var(--ink-soft)] pt-1">
                    Add {5 - totals.passCount} more {5 - totals.passCount === 1 ? 'pass' : 'passes'} to unlock the automatic 10% group discount.
                  </p>
                )}

                {(totals.groupDiscount > 0 || totals.promoDiscount > 0) && (
                  <div className="pt-3 border-t border-[var(--hairline)] space-y-2 text-[13px]">
                    {totals.groupDiscount > 0 && (
                      <div className="flex items-center justify-between text-[var(--accent-deep)]">
                        <span>Group discount (10%)</span>
                        <span className="tabular-nums">−${totals.groupDiscount.toLocaleString()}</span>
                      </div>
                    )}
                    {totals.promoDiscount > 0 && (
                      <div className="flex items-center justify-between text-[var(--accent-deep)]">
                        <span>Promo ({appliedPromo})</span>
                        <span className="tabular-nums">−${totals.promoDiscount.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="pt-4 border-t border-[var(--hairline)] flex items-baseline justify-between">
                  <span className="text-[14px] font-semibold text-[var(--ink)]">
                    Total ({totals.passCount} {totals.passCount === 1 ? 'pass' : 'passes'})
                  </span>
                  <span className="text-[28px] font-semibold text-[var(--ink)] tabular-nums leading-none">
                    ${totals.total.toLocaleString()}
                  </span>
                </div>

                {step === 'select' ? (
                  <Button
                    variant="primary"
                    size="lg"
                    disabled={totals.passCount === 0}
                    onClick={handleContinueToDetails}
                    className="w-full disabled:opacity-40 disabled:cursor-not-allowed disabled:animate-none"
                  >
                    <span>Continue to registration</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="lg"
                    type="submit"
                    form="booking-details-form"
                    disabled={submittingCheckout}
                    className="w-full disabled:opacity-50"
                  >
                    <span>
                      {submittingCheckout
                        ? 'Creating checkout…'
                        : checkoutProvider === 'paymento'
                          ? 'Continue to Paymento Checkout'
                          : 'Generate payment link'}
                    </span>
                    <Link2 className="w-4 h-4" aria-hidden="true" />
                  </Button>
                )}

                <div className="pt-2 flex items-start gap-2.5 text-[12px] text-[var(--ink-soft)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Secure crypto checkout processed by Paymento Commerce (USDT, USDC, ETH, BTC, and SOL).
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </Section>

      {/* Booking FAQ */}
      <Section bordered>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="label-kicker text-[var(--ink-soft)] mb-3">Ticketing FAQ</p>
            <h2 className="text-[28px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink)]">
              Registration questions
            </h2>
          </div>
          <div className="lg:col-span-8">
            <Accordion items={faqAccordionItems} />
          </div>
        </div>
      </Section>
    </div>
  );
}
