import { CitySlug } from '../data';

export type CryptoAsset = 'USDC' | 'USDT' | 'ETH' | 'BTC';

export type WalletFamily = 'evm' | 'solana' | 'tron' | 'bitcoin';

export type NetworkId =
  | 'ethereum'
  | 'base'
  | 'arbitrum'
  | 'polygon'
  | 'solana'
  | 'tron'
  | 'bitcoin';

export type PaymentKind = 'tickets' | 'sponsorship' | 'custom';

export type PaymentStatus = 'awaiting' | 'submitted' | 'paid';

export interface NetworkMeta {
  id: NetworkId;
  name: string;
  shortName: string;
  family: WalletFamily;
  chainId?: number;
  explorerTxUrl: (hash: string) => string;
  explorerAddressUrl: (addr: string) => string;
}

export interface AssetOptionMeta {
  asset: CryptoAsset;
  label: string;
  decimals: number;
  isStable: boolean;
  supportedNetworks: NetworkId[];
}

export interface MerchantWallets {
  recipientLabel: string;
  evm: string;
  solana: string;
  tron: string;
  bitcoin: string;
}

export interface PaymentLineItem {
  name: string;
  qty: number;
  unitPrice: number;
}

export interface PaymentLinkPayload {
  v: 1;
  ref: string;
  kind: PaymentKind;
  title: string;
  citySlug?: CitySlug;
  description?: string;
  items: PaymentLineItem[];
  discountUsd?: number;
  amountUsd: number;
  asset: CryptoAsset;
  networkId: NetworkId;
  wallets: Partial<Record<WalletFamily, string>>;
  recipientLabel: string;
  payerName?: string;
  payerEmail?: string;
  company?: string;
  createdAt: string;
  expiresAt?: string;
}

export interface SavedPaymentLink extends PaymentLinkPayload {
  url: string;
  status: PaymentStatus;
  txHash?: string;
  paidNetworkId?: NetworkId;
  paidAsset?: CryptoAsset;
  updatedAt: string;
}

export interface CryptoSpotRates {
  USD: number;
  USDC: number;
  USDT: number;
  ETH: number;
  BTC: number;
  source: 'live' | 'fallback';
  fetchedAt: number;
}

export const MERCHANT_WALLETS_KEY = 'token2049_merchant_wallets_v1';
export const PAYMENT_LINKS_KEY = 'token2049_payment_links_v1';

export const NETWORK_META: Record<NetworkId, NetworkMeta> = {
  ethereum: {
    id: 'ethereum',
    name: 'Ethereum Mainnet',
    shortName: 'Ethereum',
    family: 'evm',
    chainId: 1,
    explorerTxUrl: (hash) => `https://etherscan.io/tx/${encodeURIComponent(hash)}`,
    explorerAddressUrl: (addr) => `https://etherscan.io/address/${encodeURIComponent(addr)}`,
  },
  base: {
    id: 'base',
    name: 'Base',
    shortName: 'Base',
    family: 'evm',
    chainId: 8453,
    explorerTxUrl: (hash) => `https://basescan.org/tx/${encodeURIComponent(hash)}`,
    explorerAddressUrl: (addr) => `https://basescan.org/address/${encodeURIComponent(addr)}`,
  },
  arbitrum: {
    id: 'arbitrum',
    name: 'Arbitrum One',
    shortName: 'Arbitrum',
    family: 'evm',
    chainId: 42161,
    explorerTxUrl: (hash) => `https://arbiscan.io/tx/${encodeURIComponent(hash)}`,
    explorerAddressUrl: (addr) => `https://arbiscan.io/address/${encodeURIComponent(addr)}`,
  },
  polygon: {
    id: 'polygon',
    name: 'Polygon PoS',
    shortName: 'Polygon',
    family: 'evm',
    chainId: 137,
    explorerTxUrl: (hash) => `https://polygonscan.com/tx/${encodeURIComponent(hash)}`,
    explorerAddressUrl: (addr) => `https://polygonscan.com/address/${encodeURIComponent(addr)}`,
  },
  solana: {
    id: 'solana',
    name: 'Solana',
    shortName: 'Solana',
    family: 'solana',
    explorerTxUrl: (hash) => `https://solscan.io/tx/${encodeURIComponent(hash)}`,
    explorerAddressUrl: (addr) => `https://solscan.io/account/${encodeURIComponent(addr)}`,
  },
  tron: {
    id: 'tron',
    name: 'TRON (TRC-20)',
    shortName: 'TRON',
    family: 'tron',
    explorerTxUrl: (hash) => `https://tronscan.org/#/transaction/${encodeURIComponent(hash)}`,
    explorerAddressUrl: (addr) => `https://tronscan.org/#/address/${encodeURIComponent(addr)}`,
  },
  bitcoin: {
    id: 'bitcoin',
    name: 'Bitcoin Network',
    shortName: 'Bitcoin',
    family: 'bitcoin',
    explorerTxUrl: (hash) => `https://mempool.space/tx/${encodeURIComponent(hash)}`,
    explorerAddressUrl: (addr) => `https://mempool.space/address/${encodeURIComponent(addr)}`,
  },
};

export const WALLET_FAMILY_META: Record<
  WalletFamily,
  { label: string; networksLabel: string; placeholder: string; helpText: string }
> = {
  evm: {
    label: 'EVM Wallet (0x)',
    networksLabel: 'Ethereum · Base · Arbitrum · Polygon',
    placeholder: '0x...',
    helpText: 'One public 0x address works across Ethereum, Base, Arbitrum, and Polygon.',
  },
  solana: {
    label: 'Solana Wallet',
    networksLabel: 'Solana (SPL USDC)',
    placeholder: 'Base58 Solana address',
    helpText: 'Accepts low-fee SPL USDC transfers directly to your Solana wallet.',
  },
  tron: {
    label: 'TRON Wallet',
    networksLabel: 'TRON (TRC-20 USDT)',
    placeholder: 'T...',
    helpText: 'Accepts TRC-20 USDT transfers directly to your TRON address.',
  },
  bitcoin: {
    label: 'Bitcoin Wallet',
    networksLabel: 'Bitcoin Mainnet (BTC)',
    placeholder: 'bc1...',
    helpText: 'Supports SegWit (bc1...), legacy (1...), and P2SH (3...) addresses.',
  },
};

export const ASSET_OPTIONS: Record<CryptoAsset, AssetOptionMeta> = {
  USDT: {
    asset: 'USDT',
    label: 'USDT',
    decimals: 6,
    isStable: true,
    supportedNetworks: ['tron', 'ethereum', 'arbitrum'],
  },
  USDC: {
    asset: 'USDC',
    label: 'USDC',
    decimals: 6,
    isStable: true,
    supportedNetworks: ['base', 'ethereum', 'arbitrum', 'polygon', 'solana'],
  },
  ETH: {
    asset: 'ETH',
    label: 'ETH',
    decimals: 18,
    isStable: false,
    supportedNetworks: ['ethereum', 'base', 'arbitrum'],
  },
  BTC: {
    asset: 'BTC',
    label: 'BTC',
    decimals: 8,
    isStable: false,
    supportedNetworks: ['bitcoin'],
  },
};

export const ASSET_LIST: CryptoAsset[] = ['USDT', 'USDC', 'ETH', 'BTC'];

export const TOKEN_CONTRACTS: Partial<Record<CryptoAsset, Partial<Record<NetworkId, string>>>> = {
  USDC: {
    ethereum: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
    base: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    arbitrum: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
    polygon: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359',
    solana: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  },
  USDT: {
    ethereum: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
    arbitrum: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9',
    tron: 'TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t',
  },
};

export const DEFAULT_MERCHANT_WALLETS: MerchantWallets = {
  recipientLabel: 'TOKEN2049',
  evm: '',
  solana: '',
  tron: '',
  bitcoin: '',
};

const FALLBACK_RATES: CryptoSpotRates = {
  USD: 1,
  USDC: 1,
  USDT: 1,
  ETH: 3200,
  BTC: 95000,
  source: 'fallback',
  fetchedAt: 0,
};

let cachedRates: CryptoSpotRates | null = null;

export function isValidWalletAddress(family: WalletFamily, raw: string): boolean {
  const addr = raw.trim();
  if (!addr) return false;
  switch (family) {
    case 'evm':
      return /^0x[a-fA-F0-9]{40}$/.test(addr);
    case 'solana':
      return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr);
    case 'tron':
      return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(addr);
    case 'bitcoin':
      return /^(bc1[ac-hj-np-z02-9]{11,71}|[13][a-km-zA-HJ-NP-Z1-9]{25,34})$/.test(addr);
  }
}

export function loadMerchantWallets(): MerchantWallets {
  try {
    const raw = window.localStorage.getItem(MERCHANT_WALLETS_KEY);
    if (!raw) return { ...DEFAULT_MERCHANT_WALLETS };
    const parsed = JSON.parse(raw) as Partial<MerchantWallets>;
    return {
      recipientLabel: (parsed.recipientLabel || DEFAULT_MERCHANT_WALLETS.recipientLabel).trim(),
      evm: (parsed.evm || '').trim(),
      solana: (parsed.solana || '').trim(),
      tron: (parsed.tron || '').trim(),
      bitcoin: (parsed.bitcoin || '').trim(),
    };
  } catch {
    return { ...DEFAULT_MERCHANT_WALLETS };
  }
}

export function saveMerchantWallets(wallets: MerchantWallets): void {
  try {
    const cleaned: MerchantWallets = {
      recipientLabel: wallets.recipientLabel.trim() || 'TOKEN2049',
      evm: wallets.evm.trim(),
      solana: wallets.solana.trim(),
      tron: wallets.tron.trim(),
      bitcoin: wallets.bitcoin.trim(),
    };
    window.localStorage.setItem(MERCHANT_WALLETS_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage errors
  }
}

export function getWalletMapFromMerchant(wallets: MerchantWallets): Partial<Record<WalletFamily, string>> {
  const out: Partial<Record<WalletFamily, string>> = {};
  if (isValidWalletAddress('evm', wallets.evm)) out.evm = wallets.evm.trim();
  if (isValidWalletAddress('solana', wallets.solana)) out.solana = wallets.solana.trim();
  if (isValidWalletAddress('tron', wallets.tron)) out.tron = wallets.tron.trim();
  if (isValidWalletAddress('bitcoin', wallets.bitcoin)) out.bitcoin = wallets.bitcoin.trim();
  return out;
}

export function getConfiguredWalletCount(wallets: MerchantWallets): number {
  return Object.keys(getWalletMapFromMerchant(wallets)).length;
}

export function loadSavedPaymentLinks(): SavedPaymentLink[] {
  try {
    const raw = window.localStorage.getItem(PAYMENT_LINKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as SavedPaymentLink[];
  } catch {
    return [];
  }
}

export function savePaymentLinksList(links: SavedPaymentLink[]): void {
  try {
    window.localStorage.setItem(PAYMENT_LINKS_KEY, JSON.stringify(links.slice(0, 50)));
  } catch {
    // Ignore storage errors
  }
}

export function upsertSavedPaymentLink(
  payload: PaymentLinkPayload,
  url: string,
  overrides?: Partial<Pick<SavedPaymentLink, 'status' | 'txHash' | 'paidAsset' | 'paidNetworkId'>>
): SavedPaymentLink {
  const list = loadSavedPaymentLinks();
  const idx = list.findIndex((item) => item.ref === payload.ref);
  const now = new Date().toISOString();
  const existing = idx >= 0 ? list[idx] : undefined;
  const saved: SavedPaymentLink = {
    ...payload,
    url,
    status: overrides?.status ?? existing?.status ?? 'awaiting',
    txHash: overrides?.txHash ?? existing?.txHash,
    paidAsset: overrides?.paidAsset ?? existing?.paidAsset,
    paidNetworkId: overrides?.paidNetworkId ?? existing?.paidNetworkId,
    updatedAt: now,
  };
  if (idx >= 0) {
    list[idx] = saved;
  } else {
    list.unshift(saved);
  }
  savePaymentLinksList(list);
  return saved;
}

export function updateSavedPaymentLinkStatus(
  ref: string,
  patch: Partial<Pick<SavedPaymentLink, 'status' | 'txHash' | 'paidAsset' | 'paidNetworkId'>>
): SavedPaymentLink[] {
  const list = loadSavedPaymentLinks();
  const now = new Date().toISOString();
  const next = list.map((item) =>
    item.ref === ref
      ? {
          ...item,
          ...patch,
          updatedAt: now,
        }
      : item
  );
  savePaymentLinksList(next);
  return next;
}

export function deleteSavedPaymentLink(ref: string): SavedPaymentLink[] {
  const next = loadSavedPaymentLinks().filter((item) => item.ref !== ref);
  savePaymentLinksList(next);
  return next;
}

function encodeUtf8Base64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeUtf8Base64Url(b64url: string): string {
  const normalized = b64url.trim().replace(/\s+/g, '');
  if (!normalized || !/^[A-Za-z0-9\-_=]+$/.test(normalized)) {
    throw new Error('Invalid payment payload encoding.');
  }
  const b64 = normalized.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodePaymentPayload(payload: PaymentLinkPayload): string {
  return encodeUtf8Base64Url(JSON.stringify(payload));
}

export function decodePaymentPayload(encoded: string): PaymentLinkPayload | null {
  try {
    const raw = JSON.parse(decodeUtf8Base64Url(encoded)) as Partial<PaymentLinkPayload>;
    if (raw.v !== 1 || !raw.ref || typeof raw.amountUsd !== 'number' || !raw.asset || !raw.networkId) {
      return null;
    }
    if (!ASSET_OPTIONS[raw.asset] || !NETWORK_META[raw.networkId]) {
      return null;
    }
    if (!Number.isFinite(raw.amountUsd) || raw.amountUsd < 0) {
      return null;
    }

    const sanitizedWallets: Partial<Record<WalletFamily, string>> = {};
    if (raw.wallets && typeof raw.wallets === 'object') {
      (['evm', 'solana', 'tron', 'bitcoin'] as WalletFamily[]).forEach((family) => {
        const candidate = raw.wallets?.[family];
        if (typeof candidate === 'string' && isValidWalletAddress(family, candidate)) {
          sanitizedWallets[family] = candidate.trim();
        }
      });
    }

    const safeItems = Array.isArray(raw.items)
      ? raw.items
          .filter(
            (item) =>
              item &&
              typeof item.name === 'string' &&
              typeof item.qty === 'number' &&
              typeof item.unitPrice === 'number'
          )
          .map((item) => ({
            name: item.name,
            qty: Math.max(0, item.qty),
            unitPrice: Math.max(0, item.unitPrice),
          }))
      : [];

    return {
      v: 1,
      ref: String(raw.ref).slice(0, 64),
      kind: raw.kind === 'tickets' || raw.kind === 'sponsorship' ? raw.kind : 'custom',
      title: typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 140) : 'Crypto Payment',
      citySlug:
        raw.citySlug === 'dubai' || raw.citySlug === 'new-york' || raw.citySlug === 'singapore'
          ? raw.citySlug
          : undefined,
      description: typeof raw.description === 'string' ? raw.description.slice(0, 500) : undefined,
      items: safeItems,
      discountUsd: typeof raw.discountUsd === 'number' && raw.discountUsd > 0 ? raw.discountUsd : undefined,
      amountUsd: raw.amountUsd,
      asset: raw.asset,
      networkId: raw.networkId,
      wallets: sanitizedWallets,
      recipientLabel:
        typeof raw.recipientLabel === 'string' && raw.recipientLabel.trim()
          ? raw.recipientLabel.trim().slice(0, 80)
          : 'TOKEN2049',
      payerName: typeof raw.payerName === 'string' ? raw.payerName.slice(0, 120) : undefined,
      payerEmail: typeof raw.payerEmail === 'string' ? raw.payerEmail.slice(0, 160) : undefined,
      company: typeof raw.company === 'string' ? raw.company.slice(0, 120) : undefined,
      createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
      expiresAt: typeof raw.expiresAt === 'string' ? raw.expiresAt : undefined,
    };
  } catch {
    return null;
  }
}

export function buildPaymentLinkUrl(payload: PaymentLinkPayload): string {
  const encoded = encodePaymentPayload(payload);
  const origin = window.location.origin;
  const pathname = window.location.pathname;
  return `${origin}${pathname}#/pay?p=${encoded}`;
}

export function generatePaymentReference(prefix = 'PAY'): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `T2049-${prefix}-${num}`;
}

export function getFallbackRates(): CryptoSpotRates {
  return { ...FALLBACK_RATES, fetchedAt: Date.now() };
}

export async function fetchCryptoSpotRates(force = false): Promise<CryptoSpotRates> {
  if (!force && cachedRates && Date.now() - cachedRates.fetchedAt < 60_000) {
    return cachedRates;
  }
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum&vs_currencies=usd',
      { signal: controller.signal }
    );
    window.clearTimeout(timeoutId);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      bitcoin?: { usd?: number };
      ethereum?: { usd?: number };
    };
    const eth = Number(data?.ethereum?.usd);
    const btc = Number(data?.bitcoin?.usd);
    if (!Number.isFinite(eth) || eth <= 0 || !Number.isFinite(btc) || btc <= 0) {
      throw new Error('Invalid spot price payload');
    }
    cachedRates = {
      USD: 1,
      USDC: 1,
      USDT: 1,
      ETH: eth,
      BTC: btc,
      source: 'live',
      fetchedAt: Date.now(),
    };
    return cachedRates;
  } catch {
    return cachedRates || getFallbackRates();
  }
}

export function calculateCryptoAmount(amountUsd: number, asset: CryptoAsset, rates: CryptoSpotRates): number {
  if (amountUsd <= 0) return 0;
  const price = rates[asset] || FALLBACK_RATES[asset];
  return amountUsd / price;
}

export function formatCryptoAmount(amount: number, asset: CryptoAsset): string {
  if (asset === 'USDC' || asset === 'USDT') {
    return amount.toFixed(2);
  }
  if (asset === 'ETH') {
    return amount.toFixed(6);
  }
  return amount.toFixed(8);
}

export function decimalToAtomicUnits(amountStr: string, decimals: number): bigint {
  const clean = amountStr.trim().replace(/,/g, '');
  if (!/^\d+(\.\d+)?$/.test(clean)) return 0n;
  const [whole, frac = ''] = clean.split('.');
  const paddedFrac = (frac + '0'.repeat(decimals)).slice(0, decimals);
  return BigInt(whole) * 10n ** BigInt(decimals) + BigInt(paddedFrac || '0');
}

export function buildPaymentUri(params: {
  asset: CryptoAsset;
  networkId: NetworkId;
  address: string;
  amount: number;
  ref: string;
}): string {
  const { asset, networkId, address, amount, ref } = params;
  const formatted = formatCryptoAmount(amount, asset);
  const net = NETWORK_META[networkId];
  const tokenContract = TOKEN_CONTRACTS[asset]?.[networkId];

  if (networkId === 'bitcoin') {
    return `bitcoin:${address}?amount=${formatted}&label=${encodeURIComponent(ref)}`;
  }

  if (networkId === 'solana') {
    const query = new URLSearchParams({
      amount: formatted,
      label: ref,
    });
    if (tokenContract) query.set('spl-token', tokenContract);
    return `solana:${address}?${query.toString()}`;
  }

  if (net.family === 'evm' && net.chainId) {
    if (asset === 'ETH') {
      const wei = decimalToAtomicUnits(formatted, 18);
      return `ethereum:${address}@${net.chainId}?value=${wei.toString()}`;
    }
    if (tokenContract) {
      const units = decimalToAtomicUnits(formatted, ASSET_OPTIONS[asset].decimals);
      return `ethereum:${tokenContract}@${net.chainId}/transfer?address=${address}&uint256=${units.toString()}`;
    }
  }

  // TRON and any fallback return the raw address for maximum wallet compatibility
  return address;
}

export function shortenAddress(addr: string, start = 6, end = 6): string {
  if (!addr || addr.length <= start + end + 3) return addr;
  return `${addr.slice(0, start)}...${addr.slice(-end)}`;
}

export function getErc20TransferCalldata(recipient: string, amountUnits: bigint): string {
  const cleanRecipient = recipient.trim().replace(/^0x/i, '').toLowerCase().padStart(64, '0');
  const hexAmount = amountUnits.toString(16).padStart(64, '0');
  return `0xa9059cbb${cleanRecipient}${hexAmount}`;
}

export function getAvailableOptionsForWallets(
  wallets: Partial<Record<WalletFamily, string>>
): { asset: CryptoAsset; networks: NetworkId[] }[] {
  const out: { asset: CryptoAsset; networks: NetworkId[] }[] = [];
  for (const asset of ASSET_LIST) {
    const nets = ASSET_OPTIONS[asset].supportedNetworks.filter(
      (netId) => Boolean(wallets[NETWORK_META[netId].family])
    );
    if (nets.length > 0) {
      out.push({ asset, networks: nets });
    }
  }
  return out;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
}

export function getInjectedEthereum(): EthereumProvider | null {
  const win = window as unknown as { ethereum?: EthereumProvider };
  return win.ethereum ?? null;
}

export const EVM_CHAIN_PARAMS: Partial<
  Record<
    NetworkId,
    { chainIdHex: string; chainName: string; rpcUrls: string[]; blockExplorerUrls: string[]; symbol: string }
  >
> = {
  ethereum: {
    chainIdHex: '0x1',
    chainName: 'Ethereum Mainnet',
    rpcUrls: ['https://cloudflare-eth.com'],
    blockExplorerUrls: ['https://etherscan.io'],
    symbol: 'ETH',
  },
  base: {
    chainIdHex: '0x2105',
    chainName: 'Base',
    rpcUrls: ['https://mainnet.base.org'],
    blockExplorerUrls: ['https://basescan.org'],
    symbol: 'ETH',
  },
  arbitrum: {
    chainIdHex: '0xa4b1',
    chainName: 'Arbitrum One',
    rpcUrls: ['https://arb1.arbitrum.io/rpc'],
    blockExplorerUrls: ['https://arbiscan.io'],
    symbol: 'ETH',
  },
  polygon: {
    chainIdHex: '0x89',
    chainName: 'Polygon PoS',
    rpcUrls: ['https://polygon-rpc.com'],
    blockExplorerUrls: ['https://polygonscan.com'],
    symbol: 'POL',
  },
};
