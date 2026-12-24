import {
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { CITY_MAP, CitySlug } from '../data';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { CryptoAsset, NetworkId } from '../utils/cryptoPayments';

export type ReviewStatus = 'pending' | 'verified' | 'issued' | 'rejected';
export type TicketStatus = 'valid' | 'checked-in' | 'revoked';
export type TicketPaymentAsset = CryptoAsset | 'COMP';

export interface SiteVisitRecord {
  id: string;
  path: string;
  citySlug?: CitySlug;
  device: 'desktop' | 'mobile';
  createdAtIso: string;
}

export interface PaymentSubmissionRecord {
  id: string;
  ref: string;
  title: string;
  citySlug?: CitySlug;
  amountUsd: number;
  asset: CryptoAsset;
  networkId: NetworkId;
  txHash: string;
  fromWallet?: string;
  payerName: string;
  payerEmail: string;
  company?: string;
  itemsSummary?: string;
  reviewStatus: ReviewStatus;
  issuedTicketCode?: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface IssuedTicketRecord {
  ticketCode: string;
  orderRef: string;
  citySlug: CitySlug;
  tierName: string;
  quantity: number;
  holderName: string;
  holderEmail: string;
  company?: string;
  amountUsd: number;
  paymentAsset: TicketPaymentAsset;
  txHash?: string;
  status: TicketStatus;
  issuedBy: string;
  createdAtIso: string;
  updatedAtIso: string;
  passUrl: string;
}

export interface TicketPassPayload {
  v: 1;
  ticketCode: string;
  orderRef: string;
  citySlug: CitySlug;
  tierName: string;
  quantity: number;
  holderName: string;
  holderEmail: string;
  company?: string;
  amountUsd: number;
  paymentAsset: TicketPaymentAsset;
  txHash?: string;
  issuedAt: string;
}

const VISIT_SESSION_KEY = 'token2049_visit_logged_v1';

function randomShortId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  const ts = Date.now().toString(36).toUpperCase();
  return `${prefix}-${ts}-${rand}`.slice(0, 64);
}

function sanitizeId(raw: string, fallbackPrefix = 'ID'): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned.length > 0 ? cleaned : randomShortId(fallbackPrefix);
}

function detectCitySlug(pathname: string): CitySlug | undefined {
  const first = pathname.split('/').filter(Boolean)[0];
  if (first === 'dubai' || first === 'singapore' || first === 'new-york') return first;
  return undefined;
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
    throw new Error('Invalid ticket pass encoding.');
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

export function buildTicketPassUrl(payload: TicketPassPayload): string {
  const encoded = encodeUtf8Base64Url(JSON.stringify(payload));
  return `${window.location.origin}${window.location.pathname}#/ticket?p=${encoded}`;
}

export function decodeTicketPassPayload(encoded: string): TicketPassPayload | null {
  try {
    const raw = JSON.parse(decodeUtf8Base64Url(encoded)) as Partial<TicketPassPayload>;
    if (
      raw.v !== 1 ||
      !raw.ticketCode ||
      !raw.holderName ||
      !raw.holderEmail ||
      (raw.citySlug !== 'dubai' && raw.citySlug !== 'singapore' && raw.citySlug !== 'new-york')
    ) {
      return null;
    }
    return {
      v: 1,
      ticketCode: String(raw.ticketCode).slice(0, 40),
      orderRef: String(raw.orderRef || '').slice(0, 64),
      citySlug: raw.citySlug,
      tierName: String(raw.tierName || 'Conference Pass').slice(0, 120),
      quantity: Math.max(1, Math.min(100, Number(raw.quantity) || 1)),
      holderName: String(raw.holderName).slice(0, 120),
      holderEmail: String(raw.holderEmail).slice(0, 160),
      company: typeof raw.company === 'string' ? raw.company.slice(0, 120) : undefined,
      amountUsd: Math.max(0, Number(raw.amountUsd) || 0),
      paymentAsset:
        raw.paymentAsset === 'USDT' ||
        raw.paymentAsset === 'USDC' ||
        raw.paymentAsset === 'ETH' ||
        raw.paymentAsset === 'BTC' ||
        raw.paymentAsset === 'COMP'
          ? raw.paymentAsset
          : 'USDT',
      txHash: typeof raw.txHash === 'string' ? raw.txHash.slice(0, 160) : undefined,
      issuedAt: typeof raw.issuedAt === 'string' ? raw.issuedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function buildTicketMailtoHref(ticket: IssuedTicketRecord): string {
  const city = CITY_MAP[ticket.citySlug];
  const subject = `Your TOKEN2049 ${city.name} Pass (${ticket.ticketCode})`;
  const body = [
    `Hi ${ticket.holderName},`,
    '',
    `Your payment has been verified and your official TOKEN2049 ${city.name} pass is ready.`,
    '',
    `Ticket Code: ${ticket.ticketCode}`,
    `Pass Tier: ${ticket.quantity}x ${ticket.tierName}`,
    `Dates: ${city.dates}`,
    `Venue: ${city.venue}`,
    `Order Ref: ${ticket.orderRef}`,
    '',
    `Open and print your digital pass:`,
    ticket.passUrl,
    '',
    `See you in ${city.name}!`,
    `TOKEN2049 Team`,
  ].join('\n');
  return `mailto:${encodeURIComponent(ticket.holderEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Public anonymous visitor tracking (1 write per browser session)
export async function recordSiteVisit(pathname: string): Promise<void> {
  if (pathname.startsWith('/control-room')) return;
  try {
    if (window.sessionStorage.getItem(VISIT_SESSION_KEY)) return;
    window.sessionStorage.setItem(VISIT_SESSION_KEY, '1');
  } catch {
    // Proceed even if sessionStorage is restricted
  }

  const visitId = randomShortId('V');
  const citySlug = detectCitySlug(pathname);
  const device: 'desktop' | 'mobile' = window.innerWidth < 768 ? 'mobile' : 'desktop';
  const safePath = (pathname || '/').slice(0, 120);

  const payload: Record<string, unknown> = {
    id: visitId,
    path: safePath,
    device,
    createdAt: serverTimestamp(),
  };
  if (citySlug) payload.citySlug = citySlug;

  try {
    await setDoc(doc(db, 'siteVisits', visitId), payload);
  } catch {
    // Silent best-effort analytics — never break visitor UX
  }
}

// Public write-only payment proof submission so owner knows WHO paid
export async function submitPaymentProof(input: {
  ref: string;
  title: string;
  citySlug?: CitySlug;
  amountUsd: number;
  asset: CryptoAsset;
  networkId: NetworkId;
  txHash: string;
  fromWallet?: string;
  payerName: string;
  payerEmail: string;
  company?: string;
  itemsSummary?: string;
}): Promise<string> {
  const submissionId = randomShortId('SUB');
  const safeRef = sanitizeId(input.ref, 'PAY');
  const path = `paymentSubmissions/${submissionId}`;

  const docData: Record<string, unknown> = {
    id: submissionId,
    ref: safeRef,
    title: input.title.trim().slice(0, 140) || 'Crypto Payment',
    amountUsd: Math.max(0.01, Math.min(10000000, Number(input.amountUsd) || 0.01)),
    asset: input.asset,
    networkId: input.networkId,
    txHash: input.txHash.trim().slice(0, 160),
    payerName: input.payerName.trim().slice(0, 120),
    payerEmail: input.payerEmail.trim().slice(0, 160),
    reviewStatus: 'pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (input.citySlug) docData.citySlug = input.citySlug;
  if (input.fromWallet?.trim()) docData.fromWallet = input.fromWallet.trim().slice(0, 120);
  if (input.company?.trim()) docData.company = input.company.trim().slice(0, 120);
  if (input.itemsSummary?.trim()) docData.itemsSummary = input.itemsSummary.trim().slice(0, 300);

  try {
    await setDoc(doc(db, 'paymentSubmissions', submissionId), docData);
    return submissionId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadControlRoomVisitors(): Promise<{
  totalVisits: number;
  recentVisits: SiteVisitRecord[];
}> {
  const path = 'siteVisits';
  try {
    const baseQuery = query(
      collection(db, 'siteVisits'),
      where('device', 'in', ['desktop', 'mobile'])
    );
    const countSnap = await getCountFromServer(baseQuery);
    const recentSnap = await getDocs(query(baseQuery, limit(100)));

    const recentVisits: SiteVisitRecord[] = recentSnap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        const createdAtIso =
          d.createdAt && typeof d.createdAt.toDate === 'function'
            ? (d.createdAt.toDate() as Date).toISOString()
            : new Date().toISOString();
        return {
          id: String(d.id || docSnap.id),
          path: String(d.path || '/'),
          citySlug:
            d.citySlug === 'dubai' || d.citySlug === 'singapore' || d.citySlug === 'new-york'
              ? (d.citySlug as CitySlug)
              : undefined,
          device: (d.device === 'mobile' ? 'mobile' : 'desktop') as 'desktop' | 'mobile',
          createdAtIso,
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));

    return {
      totalVisits: countSnap.data().count,
      recentVisits,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadPaymentSubmissions(): Promise<PaymentSubmissionRecord[]> {
  const path = 'paymentSubmissions';
  try {
    const q = query(
      collection(db, 'paymentSubmissions'),
      where('reviewStatus', 'in', ['pending', 'verified', 'issued', 'rejected']),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        const createdAtIso =
          d.createdAt && typeof d.createdAt.toDate === 'function'
            ? (d.createdAt.toDate() as Date).toISOString()
            : new Date().toISOString();
        const updatedAtIso =
          d.updatedAt && typeof d.updatedAt.toDate === 'function'
            ? (d.updatedAt.toDate() as Date).toISOString()
            : createdAtIso;
        return {
          id: String(d.id || docSnap.id),
          ref: String(d.ref || ''),
          title: String(d.title || 'Crypto Payment'),
          citySlug:
            d.citySlug === 'dubai' || d.citySlug === 'singapore' || d.citySlug === 'new-york'
              ? (d.citySlug as CitySlug)
              : undefined,
          amountUsd: Number(d.amountUsd) || 0,
          asset: (
            d.asset === 'USDT' || d.asset === 'USDC' || d.asset === 'ETH' || d.asset === 'BTC'
              ? d.asset
              : 'USDT'
          ) as CryptoAsset,
          networkId: (
            d.networkId === 'ethereum' ||
            d.networkId === 'base' ||
            d.networkId === 'arbitrum' ||
            d.networkId === 'polygon' ||
            d.networkId === 'solana' ||
            d.networkId === 'tron' ||
            d.networkId === 'bitcoin'
              ? d.networkId
              : 'tron'
          ) as NetworkId,
          txHash: String(d.txHash || ''),
          fromWallet: typeof d.fromWallet === 'string' ? d.fromWallet : undefined,
          payerName: String(d.payerName || ''),
          payerEmail: String(d.payerEmail || ''),
          company: typeof d.company === 'string' ? d.company : undefined,
          itemsSummary: typeof d.itemsSummary === 'string' ? d.itemsSummary : undefined,
          reviewStatus: (
            d.reviewStatus === 'verified' ||
            d.reviewStatus === 'issued' ||
            d.reviewStatus === 'rejected'
              ? d.reviewStatus
              : 'pending'
          ) as ReviewStatus,
          issuedTicketCode:
            typeof d.issuedTicketCode === 'string' ? d.issuedTicketCode : undefined,
          createdAtIso,
          updatedAtIso,
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updatePaymentSubmissionStatus(
  submissionId: string,
  reviewStatus: ReviewStatus,
  issuedTicketCode?: string
): Promise<void> {
  const path = `paymentSubmissions/${submissionId}`;
  const patch: Record<string, unknown> = {
    reviewStatus,
    updatedAt: serverTimestamp(),
  };
  if (issuedTicketCode) patch.issuedTicketCode = issuedTicketCode.slice(0, 40);
  try {
    await updateDoc(doc(db, 'paymentSubmissions', submissionId), patch);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePaymentSubmission(submissionId: string): Promise<void> {
  const path = `paymentSubmissions/${submissionId}`;
  try {
    await deleteDoc(doc(db, 'paymentSubmissions', submissionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadIssuedTickets(ownerUid: string): Promise<IssuedTicketRecord[]> {
  const path = 'issuedTickets';
  try {
    const q = query(
      collection(db, 'issuedTickets'),
      where('issuedBy', '==', ownerUid),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        const createdAtIso =
          d.createdAt && typeof d.createdAt.toDate === 'function'
            ? (d.createdAt.toDate() as Date).toISOString()
            : new Date().toISOString();
        const updatedAtIso =
          d.updatedAt && typeof d.updatedAt.toDate === 'function'
            ? (d.updatedAt.toDate() as Date).toISOString()
            : createdAtIso;
        const citySlug: CitySlug =
          d.citySlug === 'singapore' || d.citySlug === 'new-york' ? d.citySlug : 'dubai';
        const paymentAsset: TicketPaymentAsset =
          d.paymentAsset === 'USDT' ||
          d.paymentAsset === 'USDC' ||
          d.paymentAsset === 'ETH' ||
          d.paymentAsset === 'BTC' ||
          d.paymentAsset === 'COMP'
            ? d.paymentAsset
            : 'USDT';
        const ticketCode = String(d.ticketCode || docSnap.id);
        const orderRef = String(d.orderRef || '');
        const tierName = String(d.tierName || 'General Pass');
        const quantity = Number(d.quantity) || 1;
        const holderName = String(d.holderName || '');
        const holderEmail = String(d.holderEmail || '');
        const company = typeof d.company === 'string' ? d.company : undefined;
        const amountUsd = Number(d.amountUsd) || 0;
        const txHash = typeof d.txHash === 'string' ? d.txHash : undefined;

        const passUrl = buildTicketPassUrl({
          v: 1,
          ticketCode,
          orderRef,
          citySlug,
          tierName,
          quantity,
          holderName,
          holderEmail,
          company,
          amountUsd,
          paymentAsset,
          txHash,
          issuedAt: createdAtIso,
        });

        return {
          ticketCode,
          orderRef,
          citySlug,
          tierName,
          quantity,
          holderName,
          holderEmail,
          company,
          amountUsd,
          paymentAsset,
          txHash,
          status: (
            d.status === 'checked-in' || d.status === 'revoked' ? d.status : 'valid'
          ) as TicketStatus,
          issuedBy: String(d.issuedBy || ownerUid),
          createdAtIso,
          updatedAtIso,
          passUrl,
        };
      })
      .sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function issueTicketRecord(input: {
  ownerUid: string;
  orderRef: string;
  citySlug: CitySlug;
  tierName: string;
  quantity: number;
  holderName: string;
  holderEmail: string;
  company?: string;
  amountUsd: number;
  paymentAsset: TicketPaymentAsset;
  txHash?: string;
  submissionId?: string;
}): Promise<IssuedTicketRecord> {
  const cityCode = CITY_MAP[input.citySlug].code;
  const digits = Math.floor(100000 + Math.random() * 900000);
  const ticketCode = `TKT-${cityCode}-${digits}`;
  const path = `issuedTickets/${ticketCode}`;
  const nowIso = new Date().toISOString();

  const docData: Record<string, unknown> = {
    ticketCode,
    orderRef: (input.orderRef.trim() || ticketCode).slice(0, 64),
    citySlug: input.citySlug,
    tierName: input.tierName.trim().slice(0, 120) || 'Conference Pass',
    quantity: Math.max(1, Math.min(100, Math.round(input.quantity) || 1)),
    holderName: input.holderName.trim().slice(0, 120),
    holderEmail: input.holderEmail.trim().slice(0, 160),
    amountUsd: Math.max(0, Math.min(10000000, Number(input.amountUsd) || 0)),
    paymentAsset: input.paymentAsset,
    status: 'valid',
    issuedBy: input.ownerUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (input.company?.trim()) docData.company = input.company.trim().slice(0, 120);
  if (input.txHash?.trim()) docData.txHash = input.txHash.trim().slice(0, 160);

  try {
    await setDoc(doc(db, 'issuedTickets', ticketCode), docData);
    if (input.submissionId) {
      await updatePaymentSubmissionStatus(input.submissionId, 'issued', ticketCode);
    }

    const passUrl = buildTicketPassUrl({
      v: 1,
      ticketCode,
      orderRef: String(docData.orderRef),
      citySlug: input.citySlug,
      tierName: String(docData.tierName),
      quantity: Number(docData.quantity),
      holderName: String(docData.holderName),
      holderEmail: String(docData.holderEmail),
      company: typeof docData.company === 'string' ? docData.company : undefined,
      amountUsd: Number(docData.amountUsd),
      paymentAsset: input.paymentAsset,
      txHash: typeof docData.txHash === 'string' ? docData.txHash : undefined,
      issuedAt: nowIso,
    });

    return {
      ticketCode,
      orderRef: String(docData.orderRef),
      citySlug: input.citySlug,
      tierName: String(docData.tierName),
      quantity: Number(docData.quantity),
      holderName: String(docData.holderName),
      holderEmail: String(docData.holderEmail),
      company: typeof docData.company === 'string' ? docData.company : undefined,
      amountUsd: Number(docData.amountUsd),
      paymentAsset: input.paymentAsset,
      txHash: typeof docData.txHash === 'string' ? docData.txHash : undefined,
      status: 'valid',
      issuedBy: input.ownerUid,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
      passUrl,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateIssuedTicketStatus(
  ticketCode: string,
  status: TicketStatus
): Promise<void> {
  const path = `issuedTickets/${ticketCode}`;
  try {
    await updateDoc(doc(db, 'issuedTickets', ticketCode), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteIssuedTicket(ticketCode: string): Promise<void> {
  const path = `issuedTickets/${ticketCode}`;
  try {
    await deleteDoc(doc(db, 'issuedTickets', ticketCode));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
