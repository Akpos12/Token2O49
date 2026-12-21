import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Check,
  Cloud,
  Copy,
  ExternalLink,
  Link2,
  LogOut,
  ShieldCheck,
  Trash2,
  Wallet,
} from 'lucide-react';
import { CITIES, CitySlug } from '../data';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import { useAuth } from '../contexts/AuthContext';
import {
  createCloudPaymentLink,
  deleteCloudPaymentLink,
  loadCloudMerchantProfile,
  loadCloudPaymentLinks,
  saveCloudMerchantProfile,
  updateCloudPaymentLinkStatus,
} from '../services/firestorePayments';
import {
  ASSET_LIST,
  ASSET_OPTIONS,
  buildPaymentLinkUrl,
  copyTextToClipboard,
  CryptoAsset,
  deleteSavedPaymentLink,
  generatePaymentReference,
  getConfiguredWalletCount,
  getWalletMapFromMerchant,
  isValidWalletAddress,
  loadMerchantWallets,
  loadSavedPaymentLinks,
  MerchantWallets,
  NETWORK_META,
  NetworkId,
  PaymentKind,
  PaymentLinkPayload,
  SavedPaymentLink,
  saveMerchantWallets,
  shortenAddress,
  updateSavedPaymentLinkStatus,
  upsertSavedPaymentLink,
  WALLET_FAMILY_META,
  WalletFamily,
} from '../utils/cryptoPayments';

const EXPIRY_OPTIONS = [
  { value: 0, label: 'No expiry' },
  { value: 1, label: '1 hour' },
  { value: 24, label: '24 hours' },
  { value: 48, label: '48 hours' },
  { value: 168, label: '7 days' },
];

const PRESET_TEMPLATES: {
  id: string;
  label: string;
  kind: PaymentKind;
  title: string;
  amount: string;
  description: string;
}[] = [
  {
    id: 'ticket-single',
    label: '1× Pass',
    kind: 'tickets',
    title: 'TOKEN2049 General Pass',
    amount: '999',
    description: 'Single conference delegate pass settlement.',
  },
  {
    id: 'gold-deposit',
    label: 'Gold Sponsor',
    kind: 'sponsorship',
    title: 'TOKEN2049 Gold Sponsorship Deposit',
    amount: '25000',
    description: 'Initial deposit to reserve Gold sponsorship booth allocation.',
  },
  {
    id: 'platinum-deposit',
    label: 'Platinum Sponsor',
    kind: 'sponsorship',
    title: 'TOKEN2049 Platinum Sponsorship',
    amount: '75000',
    description: 'Prime exhibition build and delegate package settlement.',
  },
  {
    id: 'side-event',
    label: 'Side Event',
    kind: 'custom',
    title: 'TOKEN2049 Week Official Side Event',
    amount: '5000',
    description: 'Official calendar listing and hospitality suite fee.',
  },
];

export function PaymentLinks() {
  const [searchParams] = useSearchParams();
  const { user, isOwner, authReady, authError, signOut } = useAuth();

  const [wallets, setWallets] = useState<MerchantWallets>(() => loadMerchantWallets());
  const [walletErrors, setWalletErrors] = useState<Partial<Record<WalletFamily, string>>>({});
  const [walletSavedBanner, setWalletSavedBanner] = useState(false);
  const [syncingCloud, setSyncingCloud] = useState(false);
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);

  const [links, setLinks] = useState<SavedPaymentLink[]>(() => loadSavedPaymentLinks());

  // Generator form state (USDT / USDC stablecoins prioritized first)
  const [kind, setKind] = useState<PaymentKind>('custom');
  const [citySlug, setCitySlug] = useState<CitySlug | ''>('dubai');
  const [title, setTitle] = useState('');
  const [amountUsd, setAmountUsd] = useState('');
  const [refInput, setRefInput] = useState(() => generatePaymentReference('PAY'));
  const [description, setDescription] = useState('');
  const [payerName, setPayerName] = useState('');
  const [payerEmail, setPayerEmail] = useState('');
  const [company, setCompany] = useState('');
  const [asset, setAsset] = useState<CryptoAsset>('USDT');
  const [networkId, setNetworkId] = useState<NetworkId>('tron');
  const [expiryHours, setExpiryHours] = useState(48);

  const [formError, setFormError] = useState('');
  const [generatedLink, setGeneratedLink] = useState<SavedPaymentLink | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sync wallet profile and payment link history when signed in as owner
  useEffect(() => {
    if (!authReady || !user || !isOwner) {
      setSyncingCloud(false);
      return;
    }

    let active = true;
    setSyncingCloud(true);
    setCloudNotice(null);

    Promise.all([loadCloudMerchantProfile(user.uid), loadCloudPaymentLinks(user.uid)])
      .then(([profile, cloudLinks]) => {
        if (!active) return;
        if (profile) {
          setWallets({
            recipientLabel: profile.recipientLabel,
            evm: profile.evm,
            solana: profile.solana,
            tron: profile.tron,
            bitcoin: profile.bitcoin,
          });
          setAsset(profile.defaultAsset);
          setNetworkId(profile.defaultNetworkId);
          saveMerchantWallets(profile);
        }
        setLinks(cloudLinks);
      })
      .catch(() => {
        if (!active) return;
        setCloudNotice('Could not sync cloud records right now. Changes are saved locally.');
      })
      .finally(() => {
        if (active) setSyncingCloud(false);
      });

    return () => {
      active = false;
    };
  }, [authReady, user]);

  // Pre-fill from query params (e.g. from Partners page)
  useEffect(() => {
    const qKind = searchParams.get('kind');
    const qTitle = searchParams.get('title');
    const qAmount = searchParams.get('amount');
    const qCity = searchParams.get('city');
    const qCompany = searchParams.get('company');
    const qEmail = searchParams.get('email');

    if (qKind === 'tickets' || qKind === 'sponsorship' || qKind === 'custom') {
      setKind(qKind);
    }
    if (qTitle) setTitle(qTitle);
    if (qAmount) setAmountUsd(qAmount);
    if (qCity === 'dubai' || qCity === 'singapore' || qCity === 'new-york') {
      setCitySlug(qCity);
    }
    if (qCompany) setCompany(qCompany);
    if (qEmail) setPayerEmail(qEmail);
  }, [searchParams]);

  const validWalletMap = useMemo(() => getWalletMapFromMerchant(wallets), [wallets]);
  const configuredCount = useMemo(() => getConfiguredWalletCount(wallets), [wallets]);
  const supportedNetworks = ASSET_OPTIONS[asset].supportedNetworks;

  const handleSaveWallets = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Partial<Record<WalletFamily, string>> = {};
    (['evm', 'solana', 'tron', 'bitcoin'] as WalletFamily[]).forEach((family) => {
      const value = wallets[family].trim();
      if (value && !isValidWalletAddress(family, value)) {
        nextErrors[family] = `Enter a valid ${WALLET_FAMILY_META[family].label} address.`;
      }
    });
    setWalletErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    saveMerchantWallets(wallets);
    if (isOwner && user) {
      await saveCloudMerchantProfile(user.uid, {
        ...wallets,
        defaultAsset: asset,
        defaultNetworkId: networkId,
      });
    }
    setWalletSavedBanner(true);
    window.setTimeout(() => setWalletSavedBanner(false), 3000);
  };

  const handleSelectAsset = (nextAsset: CryptoAsset) => {
    setAsset(nextAsset);
    const nets = ASSET_OPTIONS[nextAsset].supportedNetworks;
    if (!nets.includes(networkId)) {
      setNetworkId(nets[0]);
    }
  };

  const handleApplyTemplate = (tpl: (typeof PRESET_TEMPLATES)[number]) => {
    setKind(tpl.kind);
    setTitle(tpl.title);
    setAmountUsd(tpl.amount);
    setDescription(tpl.description);
    setRefInput(
      generatePaymentReference(
        tpl.kind === 'sponsorship' ? 'SPN' : tpl.kind === 'tickets' ? 'TKT' : 'PAY'
      )
    );
    setFormError('');
  };

  const handleGenerateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const parsedAmount = Number(amountUsd.replace(/,/g, '').trim());
    if (!title.trim()) {
      setFormError('Enter a payment title or description.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Enter a valid USD amount greater than 0.');
      return;
    }

    const family = NETWORK_META[networkId].family;
    const latestWalletMap = getWalletMapFromMerchant(wallets);
    if (!latestWalletMap[family]) {
      setFormError(
        `Add a valid ${WALLET_FAMILY_META[family].label} above before generating a ${asset} (${NETWORK_META[networkId].shortName}) payment link.`
      );
      return;
    }

    // Persist wallets automatically when creating a link so checkout & history stay in sync
    saveMerchantWallets(wallets);

    const ref = refInput.trim() || generatePaymentReference('PAY');
    const payload: PaymentLinkPayload = {
      v: 1,
      ref,
      kind,
      title: title.trim(),
      citySlug: citySlug || undefined,
      description: description.trim() || undefined,
      items: [{ name: title.trim(), qty: 1, unitPrice: Math.round(parsedAmount * 100) / 100 }],
      amountUsd: Math.round(parsedAmount * 100) / 100,
      asset,
      networkId,
      wallets: latestWalletMap,
      recipientLabel: wallets.recipientLabel.trim() || 'TOKEN2049',
      payerName: payerName.trim() || undefined,
      payerEmail: payerEmail.trim() || undefined,
      company: company.trim() || undefined,
      createdAt: new Date().toISOString(),
      expiresAt:
        expiryHours > 0
          ? new Date(Date.now() + expiryHours * 3600 * 1000).toISOString()
          : undefined,
    };

    const url = buildPaymentLinkUrl(payload);
    const saved = upsertSavedPaymentLink(payload, url, { status: 'awaiting' });
    setGeneratedLink(saved);
    if (isOwner && user) {
      await createCloudPaymentLink(user.uid, saved, {
        ...wallets,
        defaultAsset: asset,
        defaultNetworkId: networkId,
      });
      const freshCloud = await loadCloudPaymentLinks(user.uid);
      setLinks(freshCloud);
    } else {
      setLinks(loadSavedPaymentLinks());
    }
    setRefInput(
      generatePaymentReference(kind === 'sponsorship' ? 'SPN' : kind === 'tickets' ? 'TKT' : 'PAY')
    );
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

  const handleMarkPaid = async (link: SavedPaymentLink) => {
    if (link.status === 'paid') return;
    if (isOwner && user) {
      await updateCloudPaymentLinkStatus(user.uid, link.ref, { status: 'paid' });
      const freshCloud = await loadCloudPaymentLinks(user.uid);
      setLinks(freshCloud);
    } else {
      setLinks(updateSavedPaymentLinkStatus(link.ref, { status: 'paid' }));
    }
    if (generatedLink?.ref === link.ref) {
      setGeneratedLink({ ...generatedLink, status: 'paid' });
    }
  };

  const handleDelete = async (ref: string) => {
    if (isOwner && user) {
      await deleteCloudPaymentLink(user.uid, ref);
      const freshCloud = await loadCloudPaymentLinks(user.uid);
      setLinks(freshCloud);
    } else {
      setLinks(deleteSavedPaymentLink(ref));
    }
    if (generatedLink?.ref === ref) {
      setGeneratedLink(null);
    }
  };

  const totalCollectedUsd = links
    .filter((l) => l.status === 'paid')
    .reduce((sum, l) => sum + l.amountUsd, 0);

  return (
    <div className="bg-[var(--canvas)] text-[var(--ink)]">
      {/* Header */}
      <Section className="pb-[28px] lg:pb-[36px]" dotted>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-3">
              Non-custodial crypto billing · Zero KYC
            </p>
            <h1
              tabIndex={-1}
              className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.025em] leading-[1.1] text-[var(--ink)]"
            >
              Crypto Payment Links
            </h1>
            <p className="mt-3 text-[15px] text-[var(--ink-soft)] max-w-[64ch]">
              Generate shareable, wallet-to-wallet payment links for passes, sponsorships, booths,
              or custom invoices. Funds go straight to your own public wallet addresses — no KYC, no
              accounts, and no third-party gateway fees.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t lg:border-t-0 pt-4 lg:pt-0 border-[var(--hairline)]">
            <div>
              <p className="label-kicker text-[var(--ink-soft)]">Active wallets</p>
              <p className="text-[22px] font-semibold text-[var(--ink)] tabular-nums">
                {configuredCount} / 4
              </p>
            </div>
            <div className="w-px h-8 bg-[var(--hairline)]" aria-hidden="true" />
            <div>
              <p className="label-kicker text-[var(--ink-soft)]">Links created</p>
              <p className="text-[22px] font-semibold text-[var(--ink)] tabular-nums">
                {links.length}
              </p>
            </div>
            <div className="w-px h-8 bg-[var(--hairline)]" aria-hidden="true" />
            <div>
              <p className="label-kicker text-[var(--ink-soft)]">Marked paid</p>
              <p className="text-[22px] font-semibold text-[var(--ink)] tabular-nums">
                ${totalCollectedUsd.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        {/* Cloud Sync bar — shown only when signed in as the owner */}
        {isOwner && user && (
          <div className="mt-8 rounded-[8px] border border-[var(--hairline)] bg-[#f8faff] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Cloud className="w-5 h-5 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-[13.5px] font-semibold text-[var(--ink)]">
                  Signed in as {user.email || user.displayName}
                </p>
                <p className="text-[12px] text-[var(--ink-soft)] mt-0.5">
                  {syncingCloud
                    ? 'Syncing wallets and payment links from your account…'
                    : 'Your receiving wallets and payment link history are saved privately to your account across devices.'}
                </p>
                {(authError || cloudNotice) && (
                  <p role="alert" className="text-[12px] text-[#b91c1c] mt-1">
                    {authError || cloudNotice}
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0 flex flex-wrap items-center gap-2">
              <Button variant="primary" size="sm" to="/control-room">
                <span>Open Control Room</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Button>
              <Button variant="secondary" size="sm" type="button" onClick={() => void signOut()}>
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign out</span>
              </Button>
            </div>
          </div>
        )}
      </Section>

      {/* Section 1: Receiving Wallets Setup */}
      <Section className="pt-0 lg:pt-0">
        <form
          onSubmit={handleSaveWallets}
          className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 sm:p-8 space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-[6px] border border-[var(--hairline)] bg-[#f4f7fc] flex items-center justify-center text-[var(--accent)] shrink-0">
                <Wallet className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <p className="label-kicker text-[var(--accent)] mb-1">Step 1 · One-time setup</p>
                <h2 className="text-[22px] font-semibold text-[var(--ink)]">
                  Your receiving wallet addresses
                </h2>
                <p className="text-[13px] text-[var(--ink-soft)] mt-1 max-w-[60ch]">
                  Only public receiving addresses are ever stored locally in your browser — never
                  enter seed phrases or private keys. Add at least one address below to start
                  generating payable links.
                </p>
              </div>
            </div>
            <Button variant="secondary" size="md" type="submit" className="shrink-0">
              {walletSavedBanner ? (
                <>
                  <Check className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                  <span>Wallets saved</span>
                </>
              ) : (
                <span>Save wallets</span>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="md:col-span-2">
              <label htmlFor="wallet-label" className="block label-kicker text-[var(--ink)] mb-2">
                Display recipient name (shown on checkout page)
              </label>
              <input
                id="wallet-label"
                type="text"
                value={wallets.recipientLabel}
                onChange={(e) => setWallets((prev) => ({ ...prev, recipientLabel: e.target.value }))}
                placeholder="TOKEN2049 Treasury"
                className="w-full max-w-[420px] px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
              />
            </div>

            {(['evm', 'solana', 'tron', 'bitcoin'] as WalletFamily[]).map((family) => {
              const meta = WALLET_FAMILY_META[family];
              const isValid = Boolean(validWalletMap[family]);
              return (
                <div key={family} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`wallet-${family}`} className="label-kicker text-[var(--ink)]">
                      {meta.label}
                    </label>
                    <span
                      className={`text-[11px] font-medium ${
                        isValid ? 'text-[#065f46]' : 'text-[var(--ink-soft)]'
                      }`}
                    >
                      {isValid ? 'Ready' : meta.networksLabel}
                    </span>
                  </div>
                  <input
                    id={`wallet-${family}`}
                    type="text"
                    value={wallets[family]}
                    onChange={(e) => {
                      setWallets((prev) => ({ ...prev, [family]: e.target.value }));
                      if (walletErrors[family]) {
                        setWalletErrors((prev) => ({ ...prev, [family]: undefined }));
                      }
                    }}
                    placeholder={meta.placeholder}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] font-mono text-[13px] text-[var(--ink)]"
                  />
                  {walletErrors[family] ? (
                    <p role="alert" className="text-[12px] text-[#b91c1c]">
                      {walletErrors[family]}
                    </p>
                  ) : (
                    <p className="text-[12px] text-[var(--ink-soft)]">{meta.helpText}</p>
                  )}
                </div>
              );
            })}
          </div>
        </form>
      </Section>

      {/* Section 2: Create Custom Payment Link */}
      <Section bordered>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7">
            <form
              onSubmit={handleGenerateLink}
              noValidate
              className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 sm:p-8 space-y-6"
            >
              <div>
                <p className="label-kicker text-[var(--accent)] mb-1">Step 2 · Create link</p>
                <h2 className="text-[22px] font-semibold text-[var(--ink)]">
                  Generate a shareable payment link
                </h2>
                <p className="text-[13px] text-[var(--ink-soft)] mt-1">
                  Every link encodes the order total, line items, and your configured wallet
                  addresses directly into the URL — share it via Telegram, X, WhatsApp, or email.
                </p>
              </div>

              {/* Stablecoin quick focus */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="label-kicker text-[var(--ink-soft)] mr-1">Recommended:</span>
                {(['USDT', 'USDC'] as CryptoAsset[]).map((coin) => {
                  const isActive = asset === coin;
                  return (
                    <button
                      key={coin}
                      type="button"
                      onClick={() => handleSelectAsset(coin)}
                      aria-pressed={isActive}
                      className={`px-3.5 py-1.5 rounded-[4px] border text-[12px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--ink)] text-white border-[var(--ink)]'
                          : 'bg-[#f4f7fc] text-[var(--accent-deep)] border-[#c9d8f5] hover:border-[var(--accent)]'
                      }`}
                    >
                      {coin} {coin === 'USDT' ? '(TRC-20 · ERC-20 · Arbitrum)' : '(Base · ERC-20 · Solana)'}
                    </button>
                  );
                })}
              </div>

              {/* Quick presets */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="label-kicker text-[var(--ink-soft)] mr-1">Presets:</span>
                {PRESET_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="px-3 py-1.5 rounded-[4px] border border-[var(--hairline)] text-[12px] font-medium text-[var(--ink)] hover:border-[var(--ink)] hover:bg-[#f4f7fc] transition-colors cursor-pointer"
                  >
                    {tpl.label} (${Number(tpl.amount).toLocaleString()})
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pl-kind" className="block label-kicker text-[var(--ink)] mb-2">
                    Payment type
                  </label>
                  <select
                    id="pl-kind"
                    value={kind}
                    onChange={(e) => setKind(e.target.value as PaymentKind)}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)] bg-[var(--canvas)]"
                  >
                    <option value="tickets">Ticket order</option>
                    <option value="sponsorship">Sponsorship / Booth</option>
                    <option value="custom">Custom invoice</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pl-city" className="block label-kicker text-[var(--ink)] mb-2">
                    Event edition
                  </label>
                  <select
                    id="pl-city"
                    value={citySlug}
                    onChange={(e) => setCitySlug(e.target.value as CitySlug | '')}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)] bg-[var(--canvas)]"
                  >
                    <option value="">Global / General</option>
                    {CITIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        TOKEN2049 {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pl-title" className="block label-kicker text-[var(--ink)] mb-2">
                    Payment title *
                  </label>
                  <input
                    id="pl-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. 2× VIP Passes or Gold Sponsor Deposit"
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                  />
                </div>

                <div>
                  <label htmlFor="pl-amount" className="block label-kicker text-[var(--ink)] mb-2">
                    Amount (USD) *
                  </label>
                  <input
                    id="pl-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={amountUsd}
                    onChange={(e) => setAmountUsd(e.target.value)}
                    placeholder="1999"
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)] tabular-nums"
                  />
                </div>

                <div>
                  <label htmlFor="pl-ref" className="block label-kicker text-[var(--ink)] mb-2">
                    Reference ID
                  </label>
                  <input
                    id="pl-ref"
                    type="text"
                    value={refInput}
                    onChange={(e) => setRefInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] font-mono text-[13px] text-[var(--ink)]"
                  />
                </div>

                <div>
                  <label htmlFor="pl-asset" className="block label-kicker text-[var(--ink)] mb-2">
                    Default currency
                  </label>
                  <select
                    id="pl-asset"
                    value={asset}
                    onChange={(e) => handleSelectAsset(e.target.value as CryptoAsset)}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)] bg-[var(--canvas)]"
                  >
                    {ASSET_LIST.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pl-network" className="block label-kicker text-[var(--ink)] mb-2">
                    Default network
                  </label>
                  <select
                    id="pl-network"
                    value={networkId}
                    onChange={(e) => setNetworkId(e.target.value as NetworkId)}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)] bg-[var(--canvas)]"
                  >
                    {supportedNetworks.map((netId) => (
                      <option key={netId} value={netId}>
                        {NETWORK_META[netId].name}
                        {validWalletMap[NETWORK_META[netId].family] ? '' : ' (wallet needed)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="pl-payer" className="block label-kicker text-[var(--ink)] mb-2">
                    Client name (optional)
                  </label>
                  <input
                    id="pl-payer"
                    type="text"
                    value={payerName}
                    onChange={(e) => setPayerName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                  />
                </div>

                <div>
                  <label htmlFor="pl-company" className="block label-kicker text-[var(--ink)] mb-2">
                    Company (optional)
                  </label>
                  <input
                    id="pl-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Northstar Ventures"
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                  />
                </div>

                <div>
                  <label htmlFor="pl-email" className="block label-kicker text-[var(--ink)] mb-2">
                    Client email (optional)
                  </label>
                  <input
                    id="pl-email"
                    type="email"
                    value={payerEmail}
                    onChange={(e) => setPayerEmail(e.target.value)}
                    placeholder="billing@company.com"
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                  />
                </div>

                <div>
                  <label htmlFor="pl-expiry" className="block label-kicker text-[var(--ink)] mb-2">
                    Link expiry
                  </label>
                  <select
                    id="pl-expiry"
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)] bg-[var(--canvas)]"
                  >
                    {EXPIRY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="pl-desc" className="block label-kicker text-[var(--ink)] mb-2">
                    Invoice note / memo (optional)
                  </label>
                  <textarea
                    id="pl-desc"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Displayed to the payer on the checkout page."
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[14px] text-[var(--ink)]"
                  />
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-[13px] text-[#b91c1c] font-medium">
                  {formError}
                </p>
              )}

              <Button variant="primary" size="lg" type="submit" className="w-full sm:w-auto">
                <Link2 className="w-4 h-4" aria-hidden="true" />
                <span>Generate payment link</span>
              </Button>
            </form>
          </div>

          {/* Right column: Live Generated Link Card */}
          <aside className="lg:col-span-5 lg:sticky lg:top-[112px]">
            {generatedLink ? (
              <div className="rounded-[8px] border border-[var(--ink)] bg-[var(--canvas)] p-6 space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="label-kicker text-[#065f46] mb-1">Link ready to share</p>
                    <h3 className="text-[20px] font-semibold text-[var(--ink)]">
                      {generatedLink.title}
                    </h3>
                    <p className="text-[13px] text-[var(--ink-soft)] mt-0.5 font-mono">
                      {generatedLink.ref}
                    </p>
                  </div>
                  <span className="text-[22px] font-semibold text-[var(--ink)] tabular-nums shrink-0">
                    ${generatedLink.amountUsd.toLocaleString()}
                  </span>
                </div>

                <div className="flex justify-center p-4 rounded-[8px] border border-[var(--hairline)] bg-white">
                  <QRCodeSVG
                    value={generatedLink.url}
                    size={172}
                    level="M"
                    fgColor="#0a0f1f"
                    bgColor="#ffffff"
                  />
                </div>

                <div>
                  <p className="label-kicker text-[var(--ink-soft)] mb-1.5">Shareable checkout URL</p>
                  <div className="p-3 rounded-[6px] border border-[var(--hairline)] bg-[#f8faff] font-mono text-[11.5px] text-[var(--ink)] break-all max-h-[84px] overflow-y-auto select-all">
                    {generatedLink.url}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <Button
                    variant="primary"
                    size="md"
                    type="button"
                    onClick={() => handleCopy('generated', generatedLink.url)}
                    className="flex-1"
                  >
                    {copiedKey === 'generated' ? (
                      <Check className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>{copiedKey === 'generated' ? 'Copied URL' : 'Copy link'}</span>
                  </Button>
                  <a
                    href={generatedLink.url}
                    className="inline-flex items-center justify-center gap-2 px-5 h-[42px] rounded-full border border-[var(--hairline)] text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors whitespace-nowrap"
                  >
                    <span>Open page</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                <p className="text-[12px] text-[var(--ink-soft)]">
                  Default: {generatedLink.asset} on {NETWORK_META[generatedLink.networkId].name}
                  {' · '}Receiving wallet:{' '}
                  <span className="font-mono text-[var(--ink)]">
                    {shortenAddress(
                      generatedLink.wallets[NETWORK_META[generatedLink.networkId].family] || ''
                    )}
                  </span>
                </p>
              </div>
            ) : (
              <div className="rounded-[8px] border border-dashed border-[var(--hairline)] bg-[#f8faff] p-8 space-y-4">
                <div className="w-11 h-11 rounded-[6px] border border-[var(--hairline)] bg-white flex items-center justify-center text-[var(--accent)]">
                  <Link2 className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="text-[18px] font-semibold text-[var(--ink)]">
                  How zero-KYC payment links work
                </h3>
                <ul className="space-y-2.5 text-[13.5px] text-[var(--ink-soft)] leading-[1.5]">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Add your own public EVM, Solana, TRON, or Bitcoin wallet address once.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Generate a link for any ticket order, sponsorship deposit, or custom invoice.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Send the link to your payer — they scan the QR or pay directly from their wallet.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Verify the transaction hash directly on the public blockchain explorer.</span>
                  </li>
                </ul>
              </div>
            )}
          </aside>
        </div>
      </Section>

      {/* Section 3: Saved Payment Links History */}
      <Section bordered>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="label-kicker text-[var(--ink-soft)] mb-2">History</p>
            <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Generated payment links
            </h2>
          </div>
          <Link
            to="/dubai/tickets"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--accent)] hover:text-[var(--accent-deep)]"
          >
            <span>Or book tickets to auto-generate</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {links.length === 0 ? (
          <div className="rounded-[8px] border border-[var(--hairline)] p-8 text-center text-[14px] text-[var(--ink-soft)]">
            No payment links created yet. Save a receiving wallet above and generate your first
            link — ticket checkouts will also appear here automatically.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[8px] border border-[var(--hairline)]">
            <table className="w-full text-left border-collapse min-w-[760px]">
              <thead className="bg-[#f8faff] border-b border-[var(--hairline)]">
                <tr className="label-kicker text-[var(--ink-soft)]">
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Amount</th>
                  <th className="py-3.5 px-4">Default chain</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--hairline)] text-[13.5px]">
                {links.map((item) => {
                  const net = NETWORK_META[item.paidNetworkId || item.networkId];
                  return (
                    <tr key={item.ref} className="hover:bg-[#f8faff]/60">
                      <td className="py-3.5 px-4 font-mono text-[12.5px] font-medium text-[var(--ink)] whitespace-nowrap">
                        {item.ref}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[var(--ink)]">{item.title}</p>
                        {item.company && (
                          <p className="text-[12px] text-[var(--ink-soft)]">{item.company}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[var(--ink)] tabular-nums whitespace-nowrap">
                        ${item.amountUsd.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--ink-soft)] whitespace-nowrap">
                        {item.paidAsset || item.asset} · {net.shortName}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {item.status === 'paid' ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-[4px] border text-[11px] font-semibold uppercase tracking-[0.06em] bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]">
                            Paid
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleMarkPaid(item)}
                            title="Click to confirm and mark paid"
                            className={`inline-flex items-center px-2.5 py-1 rounded-[4px] border text-[11px] font-semibold uppercase tracking-[0.06em] cursor-pointer ${
                              item.status === 'submitted'
                                ? 'bg-[#fffbeb] text-[#92400e] border-[#fde68a] hover:bg-[#fef3c7]'
                                : 'bg-[#f4f7fc] text-[var(--accent-deep)] border-[#c9d8f5] hover:border-[var(--accent)]'
                            }`}
                          >
                            {item.status === 'submitted' ? 'Tx submitted · Mark paid' : 'Awaiting · Mark paid'}
                          </button>
                        )}
                        {item.txHash && (
                          <a
                            href={net.explorerTxUrl(item.txHash)}
                            target="_blank"
                            rel="noreferrer"
                            className="ml-2 inline-flex items-center gap-1 text-[11px] text-[var(--accent)] hover:underline"
                          >
                            <span>Tx</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy(item.ref, item.url)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] border border-[var(--hairline)] text-[12px] font-medium text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                          >
                            {copiedKey === item.ref ? (
                              <Check className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{copiedKey === item.ref ? 'Copied' : 'Copy'}</span>
                          </button>
                          <a
                            href={item.url}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[4px] border border-[var(--hairline)] text-[12px] font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                          >
                            <span>Open</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.ref)}
                            aria-label={`Delete payment link ${item.ref}`}
                            className="w-8 h-8 rounded-[4px] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-soft)] hover:text-[#b91c1c] hover:border-[#fecaca] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>
    </div>
  );
}
