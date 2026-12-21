import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Ticket,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import { CITIES, CITY_MAP, CitySlug } from '../data';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import { useAuth } from '../contexts/AuthContext';
import { copyTextToClipboard, NETWORK_META, shortenAddress } from '../utils/cryptoPayments';
import {
  buildTicketMailtoHref,
  deleteIssuedTicket,
  deletePaymentSubmission,
  IssuedTicketRecord,
  issueTicketRecord,
  loadControlRoomVisitors,
  loadIssuedTickets,
  loadPaymentSubmissions,
  PaymentSubmissionRecord,
  SiteVisitRecord,
  TicketPaymentAsset,
  updateIssuedTicketStatus,
  updatePaymentSubmissionStatus,
} from '../services/controlRoomService';

type RoomTab = 'payments' | 'tickets' | 'visitors';

export function ControlRoom() {
  const { user, isOwner, authReady, signingIn, authError, signInWithGoogle, signOut } = useAuth();

  const [tab, setTab] = useState<RoomTab>('payments');
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [totalVisits, setTotalVisits] = useState(0);
  const [recentVisits, setRecentVisits] = useState<SiteVisitRecord[]>([]);
  const [submissions, setSubmissions] = useState<PaymentSubmissionRecord[]>([]);
  const [tickets, setTickets] = useState<IssuedTicketRecord[]>([]);

  const [latestIssuedTicket, setLatestIssuedTicket] = useState<IssuedTicketRecord | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Manual ticket issuing form
  const [citySlug, setCitySlug] = useState<CitySlug>('dubai');
  const [tierName, setTierName] = useState('General Pass');
  const [quantity, setQuantity] = useState('1');
  const [holderName, setHolderName] = useState('');
  const [holderEmail, setHolderEmail] = useState('');
  const [company, setCompany] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [amountUsd, setAmountUsd] = useState('599');
  const [paymentAsset, setPaymentAsset] = useState<TicketPaymentAsset>('USDT');
  const [txHash, setTxHash] = useState('');
  const [issueError, setIssueError] = useState('');

  const refreshAll = useCallback(async () => {
    if (!user || !isOwner) return;
    setLoading(true);
    setLoadError(null);
    try {
      const [visitorData, submissionList, ticketList] = await Promise.all([
        loadControlRoomVisitors(),
        loadPaymentSubmissions(),
        loadIssuedTickets(user.uid),
      ]);
      setTotalVisits(visitorData.totalVisits);
      setRecentVisits(visitorData.recentVisits);
      setSubmissions(submissionList);
      setTickets(ticketList);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load control room records.');
    } finally {
      setLoading(false);
    }
  }, [user, isOwner]);

  useEffect(() => {
    if (!authReady || !isOwner || !user) return;
    void refreshAll();
  }, [authReady, isOwner, user, refreshAll]);

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyTextToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  const visitorMetrics = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const visitsToday = recentVisits.filter((v) => v.createdAtIso.slice(0, 10) === todayStr).length;
    const mobileCount = recentVisits.filter((v) => v.device === 'mobile').length;
    const desktopCount = recentVisits.filter((v) => v.device === 'desktop').length;

    const pathCounts = new Map<string, number>();
    const cityCounts: Record<CitySlug, number> = {
      dubai: 0,
      singapore: 0,
      'new-york': 0,
    };

    for (const v of recentVisits) {
      pathCounts.set(v.path, (pathCounts.get(v.path) || 0) + 1);
      if (v.citySlug) cityCounts[v.citySlug] += 1;
    }

    const topPaths = Array.from(pathCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    return { visitsToday, mobileCount, desktopCount, topPaths, cityCounts };
  }, [recentVisits]);

  const pendingCount = submissions.filter((s) => s.reviewStatus === 'pending').length;
  const totalRevenueUsd = tickets
    .filter((t) => t.status !== 'revoked')
    .reduce((sum, t) => sum + t.amountUsd, 0);
  const totalPassesIssued = tickets
    .filter((t) => t.status !== 'revoked')
    .reduce((sum, t) => sum + t.quantity, 0);

  const handleVerifySubmission = async (sub: PaymentSubmissionRecord) => {
    setBusyId(sub.id);
    try {
      await updatePaymentSubmissionStatus(sub.id, 'verified');
      setSubmissions((prev) =>
        prev.map((item) => (item.id === sub.id ? { ...item, reviewStatus: 'verified' } : item))
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectSubmission = async (sub: PaymentSubmissionRecord) => {
    setBusyId(sub.id);
    try {
      await updatePaymentSubmissionStatus(sub.id, 'rejected');
      setSubmissions((prev) =>
        prev.map((item) => (item.id === sub.id ? { ...item, reviewStatus: 'rejected' } : item))
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleIssueFromSubmission = async (sub: PaymentSubmissionRecord) => {
    if (!user) return;
    setBusyId(sub.id);
    try {
      const issued = await issueTicketRecord({
        ownerUid: user.uid,
        orderRef: sub.ref,
        citySlug: sub.citySlug || 'dubai',
        tierName: sub.itemsSummary || sub.title,
        quantity: 1,
        holderName: sub.payerName,
        holderEmail: sub.payerEmail,
        company: sub.company,
        amountUsd: sub.amountUsd,
        paymentAsset: sub.asset,
        txHash: sub.txHash,
        submissionId: sub.id,
      });
      setTickets((prev) => [issued, ...prev]);
      setSubmissions((prev) =>
        prev.map((item) =>
          item.id === sub.id
            ? { ...item, reviewStatus: 'issued', issuedTicketCode: issued.ticketCode }
            : item
        )
      );
      setLatestIssuedTicket(issued);
      setTab('tickets');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    setBusyId(id);
    try {
      await deletePaymentSubmission(id);
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
    } finally {
      setBusyId(null);
    }
  };

  const handleManualIssueTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setIssueError('');
    if (!user) return;
    if (holderName.trim().length < 2) {
      setIssueError('Enter the ticket holder full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(holderEmail.trim())) {
      setIssueError('Enter a valid email address for the ticket holder.');
      return;
    }
    const qty = Math.max(1, Math.min(100, Number(quantity) || 1));
    const amt = Math.max(0, Number(amountUsd) || 0);

    setBusyId('manual-issue');
    try {
      const issued = await issueTicketRecord({
        ownerUid: user.uid,
        orderRef: orderRef.trim() || `DIRECT-${CITY_MAP[citySlug].code}-${Date.now().toString().slice(-4)}`,
        citySlug,
        tierName: tierName.trim() || 'Conference Pass',
        quantity: qty,
        holderName: holderName.trim(),
        holderEmail: holderEmail.trim(),
        company: company.trim() || undefined,
        amountUsd: amt,
        paymentAsset,
        txHash: txHash.trim() || undefined,
      });
      setTickets((prev) => [issued, ...prev]);
      setLatestIssuedTicket(issued);
      setHolderName('');
      setHolderEmail('');
      setCompany('');
      setOrderRef('');
      setTxHash('');
    } catch (err) {
      setIssueError(err instanceof Error ? err.message : 'Unable to issue ticket.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSetTicketStatus = async (ticketCode: string, status: IssuedTicketRecord['status']) => {
    setBusyId(ticketCode);
    try {
      await updateIssuedTicketStatus(ticketCode, status);
      setTickets((prev) =>
        prev.map((item) => (item.ticketCode === ticketCode ? { ...item, status } : item))
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteTicket = async (ticketCode: string) => {
    setBusyId(ticketCode);
    try {
      await deleteIssuedTicket(ticketCode);
      setTickets((prev) => prev.filter((item) => item.ticketCode !== ticketCode));
      if (latestIssuedTicket?.ticketCode === ticketCode) {
        setLatestIssuedTicket(null);
      }
    } finally {
      setBusyId(null);
    }
  };

  // Owner-only lock screen
  if (!authReady) {
    return (
      <Section dotted className="min-h-[60vh]">
        <div className="max-w-[520px] mx-auto rounded-[8px] border border-[var(--hairline)] p-8 text-center">
          <p className="text-[14px] text-[var(--ink-soft)]">Verifying owner access…</p>
        </div>
      </Section>
    );
  }

  if (!user || !isOwner) {
    return (
      <Section dotted className="min-h-[65vh]">
        <div className="max-w-[500px] mx-auto rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-8 sm:p-10 text-center space-y-5">
          <div className="w-12 h-12 rounded-full bg-[var(--frame)] text-[var(--accent-light)] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <p className="label-kicker text-[var(--accent)]">Restricted Area</p>
            <h1 tabIndex={-1} className="text-[28px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
              Owner Control Room
            </h1>
            <p className="text-[14px] text-[var(--ink-soft)] leading-[1.6]">
              This private area is restricted to the authorized site owner to view visitors, verify
              incoming crypto payments, manage payment links, and issue conference tickets.
            </p>
          </div>

          {authError && (
            <p role="alert" className="text-[13px] text-[#b91c1c] bg-[#fef2f2] border border-[#fecaca] rounded-[6px] px-4 py-2.5">
              {authError}
            </p>
          )}

          <div className="pt-1">
            <Button
              variant="primary"
              size="lg"
              type="button"
              disabled={signingIn}
              onClick={() => void signInWithGoogle()}
              className="w-full"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>{signingIn ? 'Checking authorization…' : 'Sign in as Owner'}</span>
            </Button>
          </div>

          <p className="text-[12px] text-[var(--ink-soft)]">
            All other accounts are automatically blocked at both sign-in and database level.
          </p>
        </div>
      </Section>
    );
  }

  return (
    <div className="bg-[var(--canvas)] text-[var(--ink)]">
      {/* Control Room Header */}
      <Section className="pb-[28px] lg:pb-[36px]" dotted>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <p className="label-kicker text-[var(--accent)] mb-2">
              Owner-Only · {user.email}
            </p>
            <h1
              tabIndex={-1}
              className="text-[32px] sm:text-[42px] font-semibold tracking-[-0.025em] leading-[1.1] text-[var(--ink)]"
            >
              Control Room
            </h1>
            <p className="mt-2.5 text-[15px] text-[var(--ink-soft)] max-w-[62ch]">
              Monitor site visitors, verify incoming crypto payments to see exactly who paid, and
              issue official QR-verified digital tickets.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="sm" type="button" onClick={() => void refreshAll()} disabled={loading}>
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Refresh</span>
            </Button>
            <Button variant="secondary" size="sm" to="/payments">
              <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Payment Links &amp; Wallets</span>
            </Button>
            <Button variant="ghost" size="sm" type="button" onClick={() => void signOut()}>
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </Button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <div className="flex items-center justify-between text-[var(--ink-soft)] mb-2">
              <span className="label-kicker">Total visitors</span>
              <Users className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            </div>
            <p className="text-[30px] font-semibold text-[var(--ink)] tabular-nums leading-none">
              {totalVisits.toLocaleString()}
            </p>
            <p className="text-[12px] text-[var(--ink-soft)] mt-2">
              {visitorMetrics.visitsToday} today (recent 100)
            </p>
          </div>

          <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <div className="flex items-center justify-between text-[var(--ink-soft)] mb-2">
              <span className="label-kicker">Pending payments</span>
              <Wallet className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            </div>
            <p className="text-[30px] font-semibold text-[var(--ink)] tabular-nums leading-none">
              {pendingCount}
            </p>
            <p className="text-[12px] text-[var(--ink-soft)] mt-2">
              {submissions.length} total submissions
            </p>
          </div>

          <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <div className="flex items-center justify-between text-[var(--ink-soft)] mb-2">
              <span className="label-kicker">Tickets issued</span>
              <Ticket className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            </div>
            <p className="text-[30px] font-semibold text-[var(--ink)] tabular-nums leading-none">
              {totalPassesIssued}
            </p>
            <p className="text-[12px] text-[var(--ink-soft)] mt-2">
              {tickets.length} ticket records
            </p>
          </div>

          <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-5">
            <div className="flex items-center justify-between text-[var(--ink-soft)] mb-2">
              <span className="label-kicker">Issued revenue</span>
              <ShieldCheck className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
            </div>
            <p className="text-[30px] font-semibold text-[var(--ink)] tabular-nums leading-none">
              ${totalRevenueUsd.toLocaleString()}
            </p>
            <p className="text-[12px] text-[var(--ink-soft)] mt-2">USD equivalent</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 border-b border-[var(--hairline)] flex flex-wrap gap-6" role="tablist">
          {[
            { id: 'payments' as RoomTab, label: `Incoming Payments (${submissions.length})` },
            { id: 'tickets' as RoomTab, label: `Issue & Manage Tickets (${tickets.length})` },
            { id: 'visitors' as RoomTab, label: `Site Visitors (${totalVisits})` },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`pb-3 text-[14px] font-medium border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'text-[var(--ink)] border-[var(--accent)]'
                    : 'text-[var(--ink-soft)] border-transparent hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {loadError && (
          <p role="alert" className="mt-4 text-[13px] text-[#b91c1c]">
            {loadError}
          </p>
        )}
      </Section>

      {/* Main Tab Body */}
      <Section className="pt-0 lg:pt-0">
        {/* Highlight card for newly issued ticket */}
        {latestIssuedTicket && (
          <div className="mb-8 rounded-[8px] border border-[var(--ink)] bg-[#f8faff] p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-3 flex justify-center">
              <div className="p-3 rounded-[8px] border border-[var(--hairline)] bg-white">
                <QRCodeSVG
                  value={latestIssuedTicket.ticketCode}
                  size={136}
                  level="M"
                  fgColor="#0a0f1f"
                  bgColor="#ffffff"
                />
              </div>
            </div>
            <div className="md:col-span-9 space-y-3 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="label-kicker text-[#065f46] mb-1">Ticket issued &amp; ready to send</p>
                  <h2 className="text-[22px] font-semibold text-[var(--ink)]">
                    {latestIssuedTicket.holderName} · {latestIssuedTicket.quantity}× {latestIssuedTicket.tierName}
                  </h2>
                  <p className="text-[13px] text-[var(--ink-soft)] mt-0.5 font-mono">
                    {latestIssuedTicket.ticketCode} · {CITY_MAP[latestIssuedTicket.citySlug].name} · {latestIssuedTicket.holderEmail}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setLatestIssuedTicket(null)}
                  className="text-[12px] text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="primary"
                  size="sm"
                  type="button"
                  onClick={() => void handleCopy('latest-pass', latestIssuedTicket.passUrl)}
                >
                  {copiedKey === 'latest-pass' ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedKey === 'latest-pass' ? 'Pass link copied' : 'Copy ticket pass link'}</span>
                </Button>
                <a
                  href={buildTicketMailtoHref(latestIssuedTicket)}
                  className="inline-flex items-center gap-1.5 px-4 h-[38px] rounded-full border border-[var(--hairline)] bg-white text-[12px] font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Email ticket to buyer</span>
                </a>
                <a
                  href={latestIssuedTicket.passUrl}
                  className="inline-flex items-center gap-1.5 px-4 h-[38px] rounded-full border border-[var(--hairline)] bg-white text-[12px] font-medium text-[var(--ink)] hover:border-[var(--ink)]"
                >
                  <span>Preview pass</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: INCOMING PAYMENTS (WHO PAID) */}
        {tab === 'payments' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[22px] font-semibold text-[var(--ink)]">
                  Payment submissions
                </h2>
                <p className="text-[13.5px] text-[var(--ink-soft)] mt-0.5">
                  Every buyer who submits their transaction hash on a payment link appears here with
                  their name, email, company, and blockchain explorer link.
                </p>
              </div>
            </div>

            {submissions.length === 0 ? (
              <div className="rounded-[8px] border border-[var(--hairline)] p-10 text-center space-y-3">
                <p className="text-[15px] font-medium text-[var(--ink)]">
                  No payment submissions yet
                </p>
                <p className="text-[13.5px] text-[var(--ink-soft)] max-w-[46ch] mx-auto">
                  When a buyer pays a USDT/USDC payment link and submits their name, email, and
                  transaction hash, their proof will appear right here for one-click ticket issuing.
                </p>
                <div className="pt-1">
                  <Button variant="secondary" size="sm" to="/payments">
                    <span>Create payment link</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {submissions.map((sub) => {
                  const net = NETWORK_META[sub.networkId];
                  const isBusy = busyId === sub.id;
                  return (
                    <article
                      key={sub.id}
                      className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                    >
                      <div className="space-y-2.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            className={`inline-flex items-center px-2.5 py-1 rounded-[4px] border text-[11px] font-semibold uppercase tracking-[0.06em] ${
                              sub.reviewStatus === 'issued'
                                ? 'bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]'
                                : sub.reviewStatus === 'verified'
                                  ? 'bg-[#f4f7fc] text-[var(--accent-deep)] border-[#c9d8f5]'
                                  : sub.reviewStatus === 'rejected'
                                    ? 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]'
                                    : 'bg-[#fffbeb] text-[#92400e] border-[#fde68a]'
                            }`}
                          >
                            {sub.reviewStatus}
                          </span>
                          <span className="font-mono text-[12px] text-[var(--ink-soft)]">
                            {sub.ref}
                          </span>
                          <span className="text-[12px] text-[var(--ink-soft)]">
                            {new Date(sub.createdAtIso).toLocaleString()}
                          </span>
                        </div>

                        <div>
                          <h3 className="text-[18px] font-semibold text-[var(--ink)]">
                            {sub.payerName}{' '}
                            {sub.company && (
                              <span className="text-[var(--ink-soft)] font-normal">
                                · {sub.company}
                              </span>
                            )}
                          </h3>
                          <p className="text-[13.5px] text-[var(--accent-deep)]">{sub.payerEmail}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-[var(--ink-soft)]">
                          <span>
                            Order: <strong className="text-[var(--ink)]">{sub.itemsSummary || sub.title}</strong>
                          </span>
                          <span>
                            Amount: <strong className="text-[var(--ink)] tabular-nums">${sub.amountUsd.toLocaleString()} USD</strong>
                          </span>
                          <span>
                            Method: <strong className="text-[var(--ink)]">{sub.asset} ({net.shortName})</strong>
                          </span>
                          {sub.fromWallet && (
                            <span className="font-mono text-[12px]">
                              From: {shortenAddress(sub.fromWallet)}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-[12px]">
                          <span className="font-mono text-[var(--ink)] bg-[#f8faff] border border-[var(--hairline)] rounded-[4px] px-2.5 py-1 break-all">
                            TX: {sub.txHash}
                          </span>
                          <a
                            href={net.explorerTxUrl(sub.txHash)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-[var(--accent)] hover:underline whitespace-nowrap"
                          >
                            <span>Check on {net.shortName} explorer</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                          {sub.issuedTicketCode && (
                            <span className="font-mono font-semibold text-[#065f46]">
                              Ticket: {sub.issuedTicketCode}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {sub.reviewStatus !== 'issued' && (
                          <Button
                            variant="primary"
                            size="sm"
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleIssueFromSubmission(sub)}
                          >
                            <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Issue ticket</span>
                          </Button>
                        )}
                        {sub.reviewStatus === 'pending' && (
                          <>
                            <Button
                              variant="secondary"
                              size="sm"
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleVerifySubmission(sub)}
                            >
                              Verify
                            </Button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void handleRejectSubmission(sub)}
                              className="px-3 h-[38px] rounded-[6px] border border-[var(--hairline)] text-[12px] font-medium text-[#b91c1c] hover:border-[#fecaca] hover:bg-[#fef2f2] cursor-pointer"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          disabled={isBusy}
                          aria-label={`Delete submission ${sub.ref}`}
                          onClick={() => void handleDeleteSubmission(sub.id)}
                          className="w-9 h-9 rounded-[6px] border border-[var(--hairline)] flex items-center justify-center text-[var(--ink-soft)] hover:text-[#b91c1c] hover:border-[#fecaca] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ISSUE & MANAGE TICKETS */}
        {tab === 'tickets' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4">
              <form
                onSubmit={handleManualIssueTicket}
                className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 space-y-4"
              >
                <div>
                  <p className="label-kicker text-[var(--accent)] mb-1">Direct issuing</p>
                  <h2 className="text-[20px] font-semibold text-[var(--ink)]">Issue a ticket</h2>
                  <p className="text-[12.5px] text-[var(--ink-soft)] mt-1">
                    Issue passes manually for verified buyers, sponsors, or VIP guests.
                  </p>
                </div>

                <div>
                  <label htmlFor="cr-city" className="block label-kicker text-[var(--ink)] mb-1.5">
                    City edition
                  </label>
                  <select
                    id="cr-city"
                    value={citySlug}
                    onChange={(e) => setCitySlug(e.target.value as CitySlug)}
                    className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] text-[14px] bg-white"
                  >
                    {CITIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        TOKEN2049 {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="col-span-2">
                    <label htmlFor="cr-tier" className="block label-kicker text-[var(--ink)] mb-1.5">
                      Pass tier
                    </label>
                    <input
                      id="cr-tier"
                      type="text"
                      value={tierName}
                      onChange={(e) => setTierName(e.target.value)}
                      className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] text-[14px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-qty" className="block label-kicker text-[var(--ink)] mb-1.5">
                      Qty
                    </label>
                    <input
                      id="cr-qty"
                      type="number"
                      min="1"
                      max="100"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] text-[14px]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cr-name" className="block label-kicker text-[var(--ink)] mb-1.5">
                    Holder full name *
                  </label>
                  <input
                    id="cr-name"
                    type="text"
                    value={holderName}
                    onChange={(e) => setHolderName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] text-[14px]"
                  />
                </div>

                <div>
                  <label htmlFor="cr-email" className="block label-kicker text-[var(--ink)] mb-1.5">
                    Holder email *
                  </label>
                  <input
                    id="cr-email"
                    type="email"
                    value={holderEmail}
                    onChange={(e) => setHolderEmail(e.target.value)}
                    placeholder="alex@company.com"
                    className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] text-[14px]"
                  />
                </div>

                <div>
                  <label htmlFor="cr-company" className="block label-kicker text-[var(--ink)] mb-1.5">
                    Company (optional)
                  </label>
                  <input
                    id="cr-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] text-[14px]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cr-amount" className="block label-kicker text-[var(--ink)] mb-1.5">
                      Amount (USD)
                    </label>
                    <input
                      id="cr-amount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={amountUsd}
                      onChange={(e) => setAmountUsd(e.target.value)}
                      className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] text-[14px]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cr-asset" className="block label-kicker text-[var(--ink)] mb-1.5">
                      Method
                    </label>
                    <select
                      id="cr-asset"
                      value={paymentAsset}
                      onChange={(e) => setPaymentAsset(e.target.value as TicketPaymentAsset)}
                      className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] text-[14px] bg-white"
                    >
                      <option value="USDT">USDT</option>
                      <option value="USDC">USDC</option>
                      <option value="ETH">ETH</option>
                      <option value="BTC">BTC</option>
                      <option value="COMP">COMP / Guest</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="cr-ref" className="block label-kicker text-[var(--ink)] mb-1.5">
                    Order ref (optional)
                  </label>
                  <input
                    id="cr-ref"
                    type="text"
                    value={orderRef}
                    onChange={(e) => setOrderRef(e.target.value)}
                    placeholder="Auto-generated"
                    className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] font-mono text-[13px]"
                  />
                </div>

                <div>
                  <label htmlFor="cr-tx" className="block label-kicker text-[var(--ink)] mb-1.5">
                    Transaction hash (optional)
                  </label>
                  <input
                    id="cr-tx"
                    type="text"
                    value={txHash}
                    onChange={(e) => setTxHash(e.target.value)}
                    placeholder="0x... or Tron TXID"
                    className="w-full px-3 py-2 rounded-[6px] border border-[var(--hairline)] font-mono text-[13px]"
                  />
                </div>

                {issueError && (
                  <p role="alert" className="text-[12px] text-[#b91c1c]">
                    {issueError}
                  </p>
                )}

                <Button
                  variant="primary"
                  size="md"
                  type="submit"
                  disabled={busyId === 'manual-issue'}
                  className="w-full"
                >
                  <Ticket className="w-4 h-4" aria-hidden="true" />
                  <span>{busyId === 'manual-issue' ? 'Issuing…' : 'Issue digital pass'}</span>
                </Button>
              </form>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <h2 className="text-[22px] font-semibold text-[var(--ink)]">Issued tickets</h2>

              {tickets.length === 0 ? (
                <div className="rounded-[8px] border border-[var(--hairline)] p-8 text-center text-[14px] text-[var(--ink-soft)]">
                  No tickets issued yet. Approve a payment submission or issue a pass directly using
                  the form.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[8px] border border-[var(--hairline)]">
                  <table className="w-full text-left border-collapse min-w-[720px]">
                    <thead className="bg-[#f8faff] border-b border-[var(--hairline)]">
                      <tr className="label-kicker text-[var(--ink-soft)]">
                        <th className="py-3.5 px-4">Code</th>
                        <th className="py-3.5 px-4">Holder</th>
                        <th className="py-3.5 px-4">Pass</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--hairline)] text-[13px]">
                      {tickets.map((t) => (
                        <tr key={t.ticketCode} className="hover:bg-[#f8faff]/60">
                          <td className="py-3.5 px-4 font-mono text-[12px] font-semibold text-[var(--ink)] whitespace-nowrap">
                            {t.ticketCode}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[var(--ink)]">{t.holderName}</p>
                            <p className="text-[12px] text-[var(--ink-soft)]">{t.holderEmail}</p>
                            {t.company && (
                              <p className="text-[11.5px] text-[var(--ink-soft)]">{t.company}</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="text-[var(--ink)] font-medium">
                              {t.quantity}× {t.tierName}
                            </p>
                            <p className="text-[12px] text-[var(--ink-soft)]">
                              {CITY_MAP[t.citySlug].name} · {t.paymentAsset === 'COMP' ? 'Guest' : `$${t.amountUsd.toLocaleString()} ${t.paymentAsset}`}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <select
                              value={t.status}
                              disabled={busyId === t.ticketCode}
                              onChange={(e) =>
                                void handleSetTicketStatus(
                                  t.ticketCode,
                                  e.target.value as IssuedTicketRecord['status']
                                )
                              }
                              aria-label={`Status for ${t.ticketCode}`}
                              className="px-2.5 py-1 rounded-[4px] border border-[var(--hairline)] bg-white text-[12px] font-medium"
                            >
                              <option value="valid">Valid</option>
                              <option value="checked-in">Checked in</option>
                              <option value="revoked">Revoked</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleCopy(t.ticketCode, t.passUrl)}
                                className="px-2.5 py-1.5 rounded-[4px] border border-[var(--hairline)] text-[12px] font-medium hover:border-[var(--ink)] cursor-pointer"
                              >
                                {copiedKey === t.ticketCode ? 'Copied' : 'Copy'}
                              </button>
                              <a
                                href={buildTicketMailtoHref(t)}
                                aria-label={`Email ${t.holderEmail}`}
                                className="w-8 h-8 rounded-[4px] border border-[var(--hairline)] inline-flex items-center justify-center hover:border-[var(--ink)]"
                              >
                                <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                              </a>
                              <a
                                href={t.passUrl}
                                aria-label={`Open pass ${t.ticketCode}`}
                                className="w-8 h-8 rounded-[4px] border border-[var(--hairline)] inline-flex items-center justify-center hover:border-[var(--ink)]"
                              >
                                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                              </a>
                              <button
                                type="button"
                                disabled={busyId === t.ticketCode}
                                aria-label={`Delete ticket ${t.ticketCode}`}
                                onClick={() => void handleDeleteTicket(t.ticketCode)}
                                className="w-8 h-8 rounded-[4px] border border-[var(--hairline)] inline-flex items-center justify-center text-[var(--ink-soft)] hover:text-[#b91c1c] hover:border-[#fecaca] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SITE VISITORS */}
        {tab === 'visitors' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="rounded-[8px] border border-[var(--hairline)] p-5 space-y-3">
                <p className="label-kicker text-[var(--ink-soft)]">Device breakdown (recent 100)</p>
                <div className="flex items-center justify-between text-[14px]">
                  <span className="inline-flex items-center gap-2 text-[var(--ink)]">
                    <Monitor className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    Desktop
                  </span>
                  <strong className="tabular-nums">{visitorMetrics.desktopCount}</strong>
                </div>
                <div className="flex items-center justify-between text-[14px]">
                  <span className="inline-flex items-center gap-2 text-[var(--ink)]">
                    <Smartphone className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
                    Mobile
                  </span>
                  <strong className="tabular-nums">{visitorMetrics.mobileCount}</strong>
                </div>
              </div>

              <div className="rounded-[8px] border border-[var(--hairline)] p-5 space-y-2.5">
                <p className="label-kicker text-[var(--ink-soft)]">City interest (recent 100)</p>
                {CITIES.map((c) => (
                  <div key={c.slug} className="flex items-center justify-between text-[14px]">
                    <span className="text-[var(--ink)]">{c.name}</span>
                    <strong className="tabular-nums">{visitorMetrics.cityCounts[c.slug]}</strong>
                  </div>
                ))}
              </div>

              <div className="rounded-[8px] border border-[var(--hairline)] p-5 space-y-2">
                <p className="label-kicker text-[var(--ink-soft)]">Top entry pages</p>
                {visitorMetrics.topPaths.length === 0 ? (
                  <p className="text-[13px] text-[var(--ink-soft)]">No visits recorded yet.</p>
                ) : (
                  visitorMetrics.topPaths.slice(0, 5).map(([path, count]) => (
                    <div key={path} className="flex items-center justify-between text-[13px]">
                      <span className="font-mono text-[var(--ink)] truncate pr-2">{path}</span>
                      <strong className="tabular-nums shrink-0">{count}</strong>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div>
              <h2 className="text-[20px] font-semibold text-[var(--ink)] mb-4">
                Recent visitor sessions
              </h2>
              {recentVisits.length === 0 ? (
                <div className="rounded-[8px] border border-[var(--hairline)] p-8 text-center text-[14px] text-[var(--ink-soft)]">
                  No visitor sessions recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto rounded-[8px] border border-[var(--hairline)]">
                  <table className="w-full text-left border-collapse min-w-[540px]">
                    <thead className="bg-[#f8faff] border-b border-[var(--hairline)]">
                      <tr className="label-kicker text-[var(--ink-soft)]">
                        <th className="py-3 px-4">Time</th>
                        <th className="py-3 px-4">Entry page</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4">Device</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--hairline)] text-[13px]">
                      {recentVisits.slice(0, 40).map((v) => (
                        <tr key={v.id}>
                          <td className="py-3 px-4 text-[var(--ink-soft)] whitespace-nowrap">
                            {new Date(v.createdAtIso).toLocaleString()}
                          </td>
                          <td className="py-3 px-4 font-mono text-[12px] text-[var(--ink)]">
                            {v.path}
                          </td>
                          <td className="py-3 px-4 text-[var(--ink-soft)] capitalize">
                            {v.citySlug ? CITY_MAP[v.citySlug].name : 'Global'}
                          </td>
                          <td className="py-3 px-4 text-[var(--ink-soft)] capitalize">
                            {v.device}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Section>

      {/* Bottom quick link */}
      <Section bordered className="py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 text-[13px] text-[var(--ink-soft)]">
          <span>
            Need to share a new USDT/USDC invoice? Open{' '}
            <Link to="/payments" className="text-[var(--accent)] font-medium hover:underline">
              Payment Links
            </Link>
            .
          </span>
          <Link to="/" className="hover:text-[var(--ink)]">
            View public landing page
          </Link>
        </div>
      </Section>
    </div>
  );
}
