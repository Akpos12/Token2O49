import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Printer,
  RefreshCw,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { Section } from '../components/Section';
import { Button } from '../components/Button';
import {
  ASSET_OPTIONS,
  buildPaymentUri,
  calculateCryptoAmount,
  copyTextToClipboard,
  CryptoAsset,
  CryptoSpotRates,
  decimalToAtomicUnits,
  decodePaymentPayload,
  EVM_CHAIN_PARAMS,
  fetchCryptoSpotRates,
  formatCryptoAmount,
  getAvailableOptionsForWallets,
  getErc20TransferCalldata,
  getFallbackRates,
  getInjectedEthereum,
  loadSavedPaymentLinks,
  NETWORK_META,
  NetworkId,
  PaymentStatus,
  shortenAddress,
  TOKEN_CONTRACTS,
  updateSavedPaymentLinkStatus,
} from '../utils/cryptoPayments';
import { useAuth } from '../contexts/AuthContext';
import { updateCloudPaymentLinkStatus } from '../services/firestorePayments';
import { submitPaymentProof } from '../services/controlRoomService';

export function Pay() {
  const { user, isOwner } = useAuth();
  const [searchParams] = useSearchParams();
  const encoded = searchParams.get('p') || '';
  const payload = useMemo(() => (encoded ? decodePaymentPayload(encoded) : null), [encoded]);

  const availableOptions = useMemo(
    () => (payload ? getAvailableOptionsForWallets(payload.wallets) : []),
    [payload]
  );

  const [selectedAsset, setSelectedAsset] = useState<CryptoAsset>('USDC');
  const [selectedNetwork, setSelectedNetwork] = useState<NetworkId>('base');
  const [qrMode, setQrMode] = useState<'uri' | 'address'>('uri');
  const [rates, setRates] = useState<CryptoSpotRates>(() => getFallbackRates());
  const [loadingRates, setLoadingRates] = useState(false);

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [txInput, setTxInput] = useState('');
  const [payerName, setPayerName] = useState('');
  const [payerEmail, setPayerEmail] = useState('');
  const [payerCompany, setPayerCompany] = useState('');
  const [fromWallet, setFromWallet] = useState('');
  const [submittingProof, setSubmittingProof] = useState(false);
  const [proofSent, setProofSent] = useState(false);
  const [submittedTx, setSubmittedTx] = useState<string>('');
  const [status, setStatus] = useState<PaymentStatus>('awaiting');
  const [txError, setTxError] = useState('');
  const [walletBusy, setWalletBusy] = useState(false);
  const [walletFeedback, setWalletFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    if (!payload) return;
    setPayerName(payload.payerName || '');
    setPayerEmail(payload.payerEmail || '');
    setPayerCompany(payload.company || '');
    setProofSent(false);
    // Initialize asset & network from payload if valid, else first available configured wallet
    const matchAsset = availableOptions.find((o) => o.asset === payload.asset);
    if (matchAsset) {
      setSelectedAsset(payload.asset);
      setSelectedNetwork(
        matchAsset.networks.includes(payload.networkId)
          ? payload.networkId
          : matchAsset.networks[0]
      );
    } else if (availableOptions[0]) {
      setSelectedAsset(availableOptions[0].asset);
      setSelectedNetwork(availableOptions[0].networks[0]);
    }

    // Load any saved local status for this reference
    const existing = loadSavedPaymentLinks().find((item) => item.ref === payload.ref);
    if (existing) {
      setStatus(existing.status);
      if (existing.txHash) {
        setSubmittedTx(existing.txHash);
        setTxInput(existing.txHash);
      }
      if (existing.paidAsset) setSelectedAsset(existing.paidAsset);
      if (existing.paidNetworkId) setSelectedNetwork(existing.paidNetworkId);
    } else {
      setStatus('awaiting');
      setSubmittedTx('');
      setTxInput('');
    }
    setWalletFeedback(null);
    setTxError('');
  }, [payload, availableOptions]);

  useEffect(() => {
    let active = true;
    setLoadingRates(true);
    fetchCryptoSpotRates().then((nextRates) => {
      if (active) {
        setRates(nextRates);
        setLoadingRates(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRefreshRates = async () => {
    setLoadingRates(true);
    const next = await fetchCryptoSpotRates(true);
    setRates(next);
    setLoadingRates(false);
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

  if (!payload) {
    return (
      <Section dotted className="min-h-[60vh]">
        <div className="max-w-[560px] mx-auto rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-8 text-center space-y-5">
          <div className="w-12 h-12 rounded-full border border-[var(--hairline)] bg-[#f4f7fc] flex items-center justify-center mx-auto text-[var(--ink)]">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <h1 tabIndex={-1} className="text-[26px] font-semibold tracking-[-0.02em] text-[var(--ink)]">
            Payment link not found
          </h1>
          <p className="text-[14px] leading-[1.6] text-[var(--ink-soft)]">
            This crypto payment link appears incomplete or invalid. Please check the full URL you
            received, or book your passes directly from the event tickets page.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {isOwner && (
              <Button variant="primary" size="md" to="/payments">
                <span>Open Payment Links</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            )}
            <Button variant={isOwner ? 'secondary' : 'primary'} size="md" to="/dubai/tickets">
              <span>Book Passes</span>
            </Button>
          </div>
        </div>
      </Section>
    );
  }

  const activeNetMeta = NETWORK_META[selectedNetwork];
  const receivingAddress = payload.wallets[activeNetMeta.family] || '';
  const activeNetworksForAsset =
    availableOptions.find((o) => o.asset === selectedAsset)?.networks || [];
  const cryptoAmount = calculateCryptoAmount(payload.amountUsd, selectedAsset, rates);
  const cryptoAmountStr = formatCryptoAmount(cryptoAmount, selectedAsset);
  const paymentUri = receivingAddress
    ? buildPaymentUri({
        asset: selectedAsset,
        networkId: selectedNetwork,
        address: receivingAddress,
        amount: cryptoAmount,
        ref: payload.ref,
      })
    : '';
  const qrValue = qrMode === 'uri' && paymentUri ? paymentUri : receivingAddress;
  const currentUrl = window.location.href;
  const isExpired = Boolean(payload.expiresAt && new Date(payload.expiresAt).getTime() < Date.now());
  const isEvm = activeNetMeta.family === 'evm';
  const hasTokenContract = Boolean(TOKEN_CONTRACTS[selectedAsset]?.[selectedNetwork]);
  const supportsDeepLink = selectedNetwork !== 'tron' && Boolean(paymentUri);

  const handleSelectAsset = (asset: CryptoAsset) => {
    setSelectedAsset(asset);
    setWalletFeedback(null);
    const matching = availableOptions.find((o) => o.asset === asset);
    if (matching && !matching.networks.includes(selectedNetwork)) {
      setSelectedNetwork(matching.networks[0]);
    }
  };

  const handlePayWithBrowserWallet = async () => {
    setWalletFeedback(null);
    const ethereum = getInjectedEthereum();
    if (!ethereum) {
      setWalletFeedback({
        type: 'err',
        text: 'No browser wallet detected. Scan the QR code with your mobile wallet or copy the address below.',
      });
      return;
    }
    if (!receivingAddress || !isEvm) return;

    setWalletBusy(true);
    try {
      const accounts = (await ethereum.request({ method: 'eth_requestAccounts' })) as string[];
      const from = accounts?.[0];
      if (!from) throw new Error('Wallet connection declined.');

      const chainParams = EVM_CHAIN_PARAMS[selectedNetwork];
      if (chainParams) {
        try {
          await ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: chainParams.chainIdHex }],
          });
        } catch (switchErr) {
          const errCode = (switchErr as { code?: number })?.code;
          if (errCode === 4902) {
            await ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: chainParams.chainIdHex,
                  chainName: chainParams.chainName,
                  rpcUrls: chainParams.rpcUrls,
                  blockExplorerUrls: chainParams.blockExplorerUrls,
                  nativeCurrency: {
                    name: chainParams.symbol,
                    symbol: chainParams.symbol,
                    decimals: 18,
                  },
                },
              ],
            });
          } else {
            throw switchErr;
          }
        }
      }

      let txHash: string;
      if (selectedAsset === 'ETH') {
        const wei = decimalToAtomicUnits(cryptoAmountStr, 18);
        txHash = (await ethereum.request({
          method: 'eth_sendTransaction',
          params: [
            {
              from,
              to: receivingAddress,
              value: `0x${wei.toString(16)}`,
            },
          ],
        })) as string;
      } else {
        const contract = TOKEN_CONTRACTS[selectedAsset]?.[selectedNetwork];
        if (!contract) throw new Error('Token contract unavailable on this network.');
        const units = decimalToAtomicUnits(cryptoAmountStr, ASSET_OPTIONS[selectedAsset].decimals);
        const data = getErc20TransferCalldata(receivingAddress, units);
        txHash = (await ethereum.request({
          method: 'eth_sendTransaction',
          params: [
            {
              from,
              to: contract,
              data,
              value: '0x0',
            },
          ],
        })) as string;
      }

      if (txHash) {
        setSubmittedTx(txHash);
        setTxInput(txHash);
        setStatus('submitted');
        updateSavedPaymentLinkStatus(payload.ref, {
          status: 'submitted',
          txHash,
          paidAsset: selectedAsset,
          paidNetworkId: selectedNetwork,
        });
        if (from) setFromWallet(from);
        if (isOwner && user) {
          void updateCloudPaymentLinkStatus(user.uid, payload.ref, {
            status: 'submitted',
            txHash,
            asset: selectedAsset,
            networkId: selectedNetwork,
          }).catch(() => {
            // Link may belong to another merchant; local record already updated
          });
        }
        // Automatically notify owner Control Room if buyer identity is already available
        if (payerName.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payerEmail.trim())) {
          void submitPaymentProof({
            ref: payload.ref,
            title: payload.title,
            citySlug: payload.citySlug,
            amountUsd: payload.amountUsd,
            asset: selectedAsset,
            networkId: selectedNetwork,
            txHash,
            fromWallet: from,
            payerName: payerName.trim(),
            payerEmail: payerEmail.trim(),
            company: payerCompany.trim() || undefined,
            itemsSummary: payload.items.map((i) => `${i.qty}× ${i.name}`).join(', '),
          })
            .then(() => setProofSent(true))
            .catch(() => {
              // Buyer can still submit manually below
            });
        }
        setWalletFeedback({
          type: 'ok',
          text: 'Transaction broadcast from your wallet. Confirm your name & email below so the organizer can issue your ticket.',
        });
      }
    } catch (err) {
      const rawMsg = (err as { message?: string })?.message || '';
      const msg =
        /did not match the expected pattern/i.test(rawMsg)
          ? 'Your wallet could not process that transaction request. Verify the network and wallet address, or copy the address and pay manually below.'
          : rawMsg || 'Transaction cancelled or failed.';
      setWalletFeedback({ type: 'err', text: msg });
    } finally {
      setWalletBusy(false);
    }
  };

  const handleSubmitTxHash = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = txInput.trim();
    if (payerName.trim().length < 2) {
      setTxError('Please enter your full name so the organizer knows who made this payment.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payerEmail.trim())) {
      setTxError('Please enter a valid email address to receive your issued ticket.');
      return;
    }
    if (cleaned.length < 12) {
      setTxError('Please enter a valid transaction hash or signature.');
      return;
    }
    setTxError('');
    setSubmittingProof(true);

    try {
      await submitPaymentProof({
        ref: payload.ref,
        title: payload.title,
        citySlug: payload.citySlug,
        amountUsd: payload.amountUsd,
        asset: selectedAsset,
        networkId: selectedNetwork,
        txHash: cleaned,
        fromWallet: fromWallet.trim() || undefined,
        payerName: payerName.trim(),
        payerEmail: payerEmail.trim(),
        company: payerCompany.trim() || undefined,
        itemsSummary: payload.items.map((i) => `${i.qty}× ${i.name}`).join(', '),
      });

      setSubmittedTx(cleaned);
      setStatus('submitted');
      setProofSent(true);
      updateSavedPaymentLinkStatus(payload.ref, {
        status: 'submitted',
        txHash: cleaned,
        paidAsset: selectedAsset,
        paidNetworkId: selectedNetwork,
      });
      if (isOwner && user) {
        void updateCloudPaymentLinkStatus(user.uid, payload.ref, {
          status: 'submitted',
          txHash: cleaned,
          asset: selectedAsset,
          networkId: selectedNetwork,
        }).catch(() => {
          // Ignore if owner record missing
        });
      }
    } catch {
      setTxError('Unable to send payment confirmation right now. Please try again.');
    } finally {
      setSubmittingProof(false);
    }
  };

  const statusConfig: Record<PaymentStatus, { label: string; className: string }> = {
    awaiting: {
      label: isExpired ? 'Link expired' : 'Awaiting transfer',
      className: isExpired
        ? 'bg-[#fef2f2] text-[#991b1b] border-[#fecaca]'
        : 'bg-[#f4f7fc] text-[var(--accent-deep)] border-[#c9d8f5]',
    },
    submitted: {
      label: 'Tx submitted — verify onchain',
      className: 'bg-[#fffbeb] text-[#92400e] border-[#fde68a]',
    },
    paid: {
      label: 'Marked paid',
      className: 'bg-[#ecfdf5] text-[#065f46] border-[#a7f3d0]',
    },
  };

  return (
    <div className="bg-[var(--canvas)] text-[var(--ink)]">
      <Section className="pb-[28px] lg:pb-[36px]" dotted>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-3">
              <span className="label-kicker text-[var(--ink-soft)]">
                Direct Crypto Payment · No KYC
              </span>
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-[4px] border text-[11px] font-semibold uppercase tracking-[0.06em] ${statusConfig[status].className}`}
              >
                {statusConfig[status].label}
              </span>
            </div>
            <h1
              tabIndex={-1}
              className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.025em] leading-[1.12] text-[var(--ink)]"
            >
              {payload.title}
            </h1>
            <p className="mt-2.5 text-[14px] text-[var(--ink-soft)]">
              Ref <span className="font-mono font-semibold text-[var(--ink)]">{payload.ref}</span>
              {' · '}To <span className="text-[var(--ink)] font-medium">{payload.recipientLabel}</span>
              {payload.expiresAt && (
                <>
                  {' · '}
                  {isExpired ? 'Expired ' : 'Valid until '}
                  {new Date(payload.expiresAt).toLocaleString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleCopy('link', currentUrl)}
              className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[6px] border border-[var(--hairline)] bg-[var(--canvas)] text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              {copiedKey === 'link' ? (
                <Check className="w-4 h-4 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{copiedKey === 'link' ? 'Link copied' : 'Copy payment link'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 h-[40px] rounded-[6px] border border-[var(--hairline)] bg-[var(--canvas)] text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </Section>

      <Section className="pt-0 lg:pt-0">
        {availableOptions.length === 0 ? (
          <div className="max-w-[680px] rounded-[8px] border border-[#fecaca] bg-[#fef2f2] p-6 space-y-4">
            <h2 className="text-[18px] font-semibold text-[#991b1b]">
              No receiving wallet address attached
            </h2>
            <p className="text-[14px] text-[#7f1d1d] leading-[1.6]">
              This payment link is not active right now. Please request a fresh checkout link or
              book passes directly on the tickets page.
            </p>
            {isOwner ? (
              <Button variant="primary" size="md" to="/payments">
                <span>Configure receiving wallets</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button variant="primary" size="md" to="/dubai/tickets">
                <span>Book Passes</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Left column: Payment instructions, QR code, wallet actions */}
            <div className="lg:col-span-7 space-y-6">
              {/* Token & Network Selector */}
              <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="label-kicker text-[var(--accent)] mb-1">Step 1 · Choose currency &amp; network</p>
                    <h2 className="text-[19px] font-semibold text-[var(--ink)]">
                      Send directly to wallet
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={handleRefreshRates}
                    className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] cursor-pointer w-fit"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingRates ? 'animate-spin' : ''}`} aria-hidden="true" />
                    <span>
                      {rates.source === 'live' ? 'Live spot rate' : 'Approx. rate'}
                    </span>
                  </button>
                </div>

                {/* Asset pills */}
                <div className="flex flex-wrap gap-2">
                  {availableOptions.map(({ asset }) => {
                    const active = selectedAsset === asset;
                    return (
                      <button
                        key={asset}
                        type="button"
                        onClick={() => handleSelectAsset(asset)}
                        aria-pressed={active}
                        className={`px-4 py-2 rounded-[6px] border text-[13px] font-semibold transition-colors duration-200 cursor-pointer ${
                          active
                            ? 'bg-[var(--ink)] text-white border-[var(--ink)]'
                            : 'bg-[var(--canvas)] text-[var(--ink)] border-[var(--hairline)] hover:border-[var(--ink)]'
                        }`}
                      >
                        {asset}
                      </button>
                    );
                  })}
                </div>

                {/* Network tabs */}
                {activeNetworksForAsset.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {activeNetworksForAsset.map((netId) => {
                      const active = selectedNetwork === netId;
                      return (
                        <button
                          key={netId}
                          type="button"
                          onClick={() => {
                            setSelectedNetwork(netId);
                            setWalletFeedback(null);
                          }}
                          aria-pressed={active}
                          className={`px-3.5 py-1.5 rounded-[4px] border text-[12px] font-medium transition-colors duration-200 cursor-pointer ${
                            active
                              ? 'bg-[#f4f7fc] text-[var(--accent-deep)] border-[var(--accent)]'
                              : 'bg-[var(--canvas)] text-[var(--ink-soft)] border-[var(--hairline)] hover:text-[var(--ink)]'
                          }`}
                        >
                          {NETWORK_META[netId].name}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* QR + Exact Amount + Receiving Address */}
                <div className="pt-5 border-t border-[var(--hairline)] grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                  <div className="sm:col-span-5 flex flex-col items-center gap-3">
                    <div className="p-4 rounded-[8px] border border-[var(--hairline)] bg-white">
                      <QRCodeSVG
                        value={qrValue}
                        size={184}
                        level="M"
                        includeMargin={false}
                        fgColor="#0a0f1f"
                        bgColor="#ffffff"
                      />
                    </div>
                    <div className="inline-flex rounded-[4px] border border-[var(--hairline)] overflow-hidden text-[11px] font-medium">
                      <button
                        type="button"
                        onClick={() => setQrMode('uri')}
                        className={`px-3 py-1.5 cursor-pointer transition-colors ${
                          qrMode === 'uri'
                            ? 'bg-[var(--ink)] text-white'
                            : 'bg-white text-[var(--ink-soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        Payment URI
                      </button>
                      <button
                        type="button"
                        onClick={() => setQrMode('address')}
                        className={`px-3 py-1.5 cursor-pointer transition-colors ${
                          qrMode === 'address'
                            ? 'bg-[var(--ink)] text-white'
                            : 'bg-white text-[var(--ink-soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        Address only
                      </button>
                    </div>
                  </div>

                  <div className="sm:col-span-7 space-y-4">
                    <div>
                      <p className="label-kicker text-[var(--ink-soft)] mb-1.5">Exact amount to send</p>
                      <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] bg-[#f8faff]">
                        <div className="min-w-0">
                          <span className="text-[20px] font-semibold text-[var(--ink)] tabular-nums">
                            {cryptoAmountStr}
                          </span>{' '}
                          <span className="text-[13px] font-semibold text-[var(--accent)]">
                            {selectedAsset}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy('amount', cryptoAmountStr)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border border-[var(--hairline)] bg-white text-[12px] font-medium text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer shrink-0"
                        >
                          {copiedKey === 'amount' ? (
                            <Check className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>{copiedKey === 'amount' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      {!ASSET_OPTIONS[selectedAsset].isStable && (
                        <p className="mt-1.5 text-[12px] text-[var(--ink-soft)]">
                          1 {selectedAsset} ≈ ${rates[selectedAsset].toLocaleString('en-US', { maximumFractionDigits: 2 })} USD
                          {rates.source === 'fallback' ? ' (reference estimate — refresh for live quote)' : ''}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className="label-kicker text-[var(--ink-soft)] mb-1.5">
                        {activeNetMeta.name} receiving address
                      </p>
                      <div className="px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] bg-[#f8faff] space-y-2.5">
                        <p className="font-mono text-[12.5px] leading-[1.45] text-[var(--ink)] break-all select-all">
                          {receivingAddress}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCopy('address', receivingAddress)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[4px] border border-[var(--hairline)] bg-white text-[12px] font-medium text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
                          >
                            {copiedKey === 'address' ? (
                              <Check className="w-3.5 h-3.5 text-[var(--accent)]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span>{copiedKey === 'address' ? 'Address copied' : 'Copy address'}</span>
                          </button>
                          <a
                            href={activeNetMeta.explorerAddressUrl(receivingAddress)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[12px] font-medium text-[var(--ink-soft)] hover:text-[var(--accent)]"
                          >
                            <span>Explorer</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                      <p className="mt-2 text-[12px] text-[var(--ink-soft)] leading-[1.45]">
                        Send <span className="font-medium text-[var(--ink)]">{selectedAsset}</span> only on{' '}
                        <span className="font-medium text-[var(--ink)]">{activeNetMeta.name}</span>.
                        Double-check {shortenAddress(receivingAddress)} before confirming.
                      </p>
                    </div>

                    {/* Wallet action buttons */}
                    <div className="flex flex-col gap-2.5 pt-1">
                      {isEvm && (selectedAsset === 'ETH' || hasTokenContract) && (
                        <Button
                          variant="primary"
                          size="md"
                          type="button"
                          disabled={walletBusy}
                          onClick={handlePayWithBrowserWallet}
                          className="w-full"
                        >
                          <Wallet className="w-4 h-4" aria-hidden="true" />
                          <span>{walletBusy ? 'Waiting for wallet…' : 'Pay with browser wallet'}</span>
                        </Button>
                      )}
                      {supportsDeepLink && (
                        <a
                          href={paymentUri}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 h-[42px] rounded-full border border-[var(--hairline)] bg-white text-[13px] font-medium text-[var(--ink)] hover:border-[var(--ink)] transition-colors duration-200 whitespace-nowrap"
                        >
                          <span>Open in wallet app</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {walletFeedback && (
                      <p
                        role="status"
                        className={`text-[12.5px] leading-[1.45] ${
                          walletFeedback.type === 'ok' ? 'text-[#065f46] font-medium' : 'text-[#b91c1c]'
                        }`}
                      >
                        {walletFeedback.text}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Step 2: Submit Transaction Hash */}
              <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 space-y-4">
                <div>
                  <p className="label-kicker text-[var(--accent)] mb-1">Step 2 · Confirm settlement</p>
                  <h2 className="text-[19px] font-semibold text-[var(--ink)]">
                    Submit transaction hash
                  </h2>
                  <p className="text-[13px] text-[var(--ink-soft)] mt-1">
                    After broadcasting your transfer, paste the transaction hash so the recipient can
                    verify it directly on the blockchain explorer.
                  </p>
                </div>

                {submittedTx && (
                  <div className="p-4 rounded-[6px] border border-[#a7f3d0] bg-[#ecfdf5] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#065f46]">
                        {proofSent ? 'Payment proof sent to organizer' : 'Transaction recorded'}
                      </p>
                      <p className="font-mono text-[12.5px] text-[#064e3b] break-all mt-0.5">
                        {submittedTx}
                      </p>
                      {proofSent && payerEmail && (
                        <p className="text-[12px] text-[#065f46] mt-1">
                          Once verified onchain, your ticket will be issued for <strong>{payerEmail}</strong>.
                        </p>
                      )}
                    </div>
                    <a
                      href={activeNetMeta.explorerTxUrl(submittedTx)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 h-[36px] rounded-[6px] bg-white border border-[#6ee7b7] text-[12px] font-semibold text-[#065f46] hover:bg-[#d1fae5] shrink-0 whitespace-nowrap"
                    >
                      <span>Verify on explorer</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}

                <form onSubmit={handleSubmitTxHash} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="pay-payer-name" className="block label-kicker text-[var(--ink-soft)] mb-1.5">
                        Your full name *
                      </label>
                      <input
                        id="pay-payer-name"
                        type="text"
                        value={payerName}
                        onChange={(e) => {
                          setPayerName(e.target.value);
                          if (txError) setTxError('');
                        }}
                        placeholder="Alex Rivera"
                        className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[13.5px] text-[var(--ink)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pay-payer-email" className="block label-kicker text-[var(--ink-soft)] mb-1.5">
                        Your email (for ticket) *
                      </label>
                      <input
                        id="pay-payer-email"
                        type="email"
                        value={payerEmail}
                        onChange={(e) => {
                          setPayerEmail(e.target.value);
                          if (txError) setTxError('');
                        }}
                        placeholder="alex@company.com"
                        className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[13.5px] text-[var(--ink)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pay-payer-company" className="block label-kicker text-[var(--ink-soft)] mb-1.5">
                        Company (optional)
                      </label>
                      <input
                        id="pay-payer-company"
                        type="text"
                        value={payerCompany}
                        onChange={(e) => setPayerCompany(e.target.value)}
                        placeholder="Northstar Ventures"
                        className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] text-[13.5px] text-[var(--ink)]"
                      />
                    </div>
                    <div>
                      <label htmlFor="pay-from-wallet" className="block label-kicker text-[var(--ink-soft)] mb-1.5">
                        Wallet sent from (optional)
                      </label>
                      <input
                        id="pay-from-wallet"
                        type="text"
                        value={fromWallet}
                        onChange={(e) => setFromWallet(e.target.value)}
                        placeholder="Helps speed up verification"
                        className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] font-mono text-[12.5px] text-[var(--ink)]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                    <div className="flex-1 min-w-0">
                      <label htmlFor="pay-tx-hash" className="block label-kicker text-[var(--ink-soft)] mb-1.5">
                        Transaction hash / signature *
                      </label>
                      <input
                        id="pay-tx-hash"
                        type="text"
                        value={txInput}
                        onChange={(e) => {
                          setTxInput(e.target.value);
                          if (txError) setTxError('');
                        }}
                        placeholder={
                          selectedNetwork === 'bitcoin'
                            ? '64-character Bitcoin TXID'
                            : selectedNetwork === 'solana'
                              ? 'Solana transaction signature'
                              : selectedNetwork === 'tron'
                                ? 'TRON TRC-20 transaction ID'
                                : '0x...'
                        }
                        className="w-full px-3.5 py-2.5 rounded-[6px] border border-[var(--hairline)] focus:border-[var(--focus)] font-mono text-[13px] text-[var(--ink)]"
                      />
                    </div>
                    <Button
                      variant="primary"
                      size="md"
                      type="submit"
                      disabled={submittingProof}
                      className="shrink-0"
                    >
                      {submittingProof
                        ? 'Sending…'
                        : proofSent
                          ? 'Update proof'
                          : 'I have paid — notify owner'}
                    </Button>
                  </div>
                </form>
                {txError && (
                  <p role="alert" className="text-[12px] text-[#b91c1c]">
                    {txError}
                  </p>
                )}
              </div>
            </div>

            {/* Right column: Payment Summary */}
            <aside className="lg:col-span-5 lg:sticky lg:top-[112px] space-y-4">
              <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--canvas)] p-6 space-y-5">
                <div className="pb-4 border-b border-[var(--hairline)]">
                  <p className="label-kicker text-[var(--ink-soft)]">Payment summary</p>
                  <p className="text-[18px] font-semibold text-[var(--ink)] mt-1">{payload.title}</p>
                  {payload.description && (
                    <p className="text-[13px] text-[var(--ink-soft)] mt-1.5 leading-[1.5]">
                      {payload.description}
                    </p>
                  )}
                </div>

                {(payload.payerName || payload.company || payload.payerEmail) && (
                  <div className="text-[13px] space-y-0.5 pb-4 border-b border-[var(--hairline)]">
                    <p className="label-kicker text-[var(--ink-soft)] mb-1.5">Billed to</p>
                    {payload.payerName && (
                      <p className="font-semibold text-[var(--ink)]">{payload.payerName}</p>
                    )}
                    {payload.company && (
                      <p className="text-[var(--ink-soft)]">{payload.company}</p>
                    )}
                    {payload.payerEmail && (
                      <p className="text-[var(--ink-soft)]">{payload.payerEmail}</p>
                    )}
                  </div>
                )}

                <div className="space-y-3 text-[14px]">
                  {payload.items.map((item, idx) => (
                    <div key={`${item.name}-${idx}`} className="flex items-start justify-between gap-3">
                      <span className="text-[var(--ink)]">
                        {item.qty} × {item.name}
                      </span>
                      <span className="font-medium text-[var(--ink)] tabular-nums shrink-0">
                        ${(item.qty * item.unitPrice).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {payload.discountUsd && payload.discountUsd > 0 && (
                    <div className="flex items-center justify-between text-[13px] text-[var(--accent-deep)]">
                      <span>Discounts applied</span>
                      <span className="tabular-nums">−${payload.discountUsd.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-[var(--hairline)] space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[14px] font-semibold text-[var(--ink)]">Total (USD)</span>
                    <span className="text-[28px] font-semibold text-[var(--ink)] tabular-nums leading-none">
                      ${payload.amountUsd.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between text-[13px] text-[var(--ink-soft)]">
                    <span>Selected network due</span>
                    <span className="font-semibold text-[var(--accent)] tabular-nums">
                      {cryptoAmountStr} {selectedAsset} · {activeNetMeta.shortName}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--hairline)] flex items-start gap-2.5 text-[12px] text-[var(--ink-soft)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--accent)] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Non-custodial peer-to-peer settlement. Zero KYC, no middleman fees — funds go
                    directly from your wallet to {payload.recipientLabel}.
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[13px]">
                <Link
                  to={payload.citySlug ? `/${payload.citySlug}/tickets` : isOwner ? '/payments' : '/dubai/tickets'}
                  className="inline-flex items-center gap-1.5 text-[var(--ink-soft)] hover:text-[var(--ink)]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{payload.citySlug ? 'Back to tickets' : isOwner ? 'Payment links' : 'Back to tickets'}</span>
                </Link>
                {isOwner && (
                  <Link
                    to="/payments"
                    className="text-[var(--accent)] hover:text-[var(--accent-deep)] font-medium"
                  >
                    Create another link
                  </Link>
                )}
              </div>
            </aside>
          </div>
        )}
      </Section>
    </div>
  );
}
