import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { CitySlug } from '../data';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  CryptoAsset,
  MerchantWallets,
  NetworkId,
  PaymentKind,
  PaymentStatus,
  SavedPaymentLink,
} from '../utils/cryptoPayments';

export interface CloudMerchantProfile extends MerchantWallets {
  defaultAsset: CryptoAsset;
  defaultNetworkId: NetworkId;
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]+$/;

function sanitizeRefId(raw: string): string {
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  return cleaned && VALID_ID_RE.test(cleaned) ? cleaned : `T2049-PAY-${Date.now()}`;
}

export async function loadCloudMerchantProfile(
  uid: string
): Promise<CloudMerchantProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      recipientLabel: typeof d.recipientLabel === 'string' ? d.recipientLabel : 'TOKEN2049',
      evm: typeof d.evm === 'string' ? d.evm : '',
      solana: typeof d.solana === 'string' ? d.solana : '',
      tron: typeof d.tron === 'string' ? d.tron : '',
      bitcoin: typeof d.bitcoin === 'string' ? d.bitcoin : '',
      defaultAsset:
        d.defaultAsset === 'USDT' ||
        d.defaultAsset === 'USDC' ||
        d.defaultAsset === 'ETH' ||
        d.defaultAsset === 'BTC'
          ? d.defaultAsset
          : 'USDT',
      defaultNetworkId:
        d.defaultNetworkId === 'ethereum' ||
        d.defaultNetworkId === 'base' ||
        d.defaultNetworkId === 'arbitrum' ||
        d.defaultNetworkId === 'polygon' ||
        d.defaultNetworkId === 'solana' ||
        d.defaultNetworkId === 'tron' ||
        d.defaultNetworkId === 'bitcoin'
          ? d.defaultNetworkId
          : 'ethereum',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudMerchantProfile(
  uid: string,
  profile: CloudMerchantProfile
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const existing = await getDoc(ref);

    const safePayload = {
      recipientLabel: (profile.recipientLabel.trim() || 'TOKEN2049').slice(0, 80),
      evm: profile.evm.trim().slice(0, 64),
      solana: profile.solana.trim().slice(0, 64),
      tron: profile.tron.trim().slice(0, 64),
      bitcoin: profile.bitcoin.trim().slice(0, 90),
      defaultAsset: profile.defaultAsset,
      defaultNetworkId: profile.defaultNetworkId,
      updatedAt: serverTimestamp(),
    };

    if (existing.exists()) {
      await updateDoc(ref, safePayload);
    } else {
      await setDoc(ref, {
        uid,
        ...safePayload,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadCloudPaymentLinks(uid: string): Promise<SavedPaymentLink[]> {
  const path = `users/${uid}/paymentLinks`;
  try {
    const q = query(
      collection(db, 'users', uid, 'paymentLinks'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const records: SavedPaymentLink[] = snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const createdIso =
        d.createdAt && typeof d.createdAt.toDate === 'function'
          ? (d.createdAt.toDate() as Date).toISOString()
          : new Date().toISOString();
      const updatedIso =
        d.updatedAt && typeof d.updatedAt.toDate === 'function'
          ? (d.updatedAt.toDate() as Date).toISOString()
          : createdIso;

      return {
        v: 1,
        ref: String(d.ref || docSnap.id),
        kind: (d.kind === 'tickets' || d.kind === 'sponsorship' ? d.kind : 'custom') as PaymentKind,
        title: String(d.title || 'Crypto Payment'),
        citySlug:
          d.citySlug === 'dubai' || d.citySlug === 'singapore' || d.citySlug === 'new-york'
            ? (d.citySlug as CitySlug)
            : undefined,
        description: typeof d.description === 'string' ? d.description : undefined,
        items: [{ name: String(d.title || 'Crypto Payment'), qty: 1, unitPrice: Number(d.amountUsd) || 0 }],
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
            : 'ethereum'
        ) as NetworkId,
        wallets: {},
        recipientLabel: 'TOKEN2049',
        payerName: typeof d.payerName === 'string' ? d.payerName : undefined,
        payerEmail: typeof d.payerEmail === 'string' ? d.payerEmail : undefined,
        company: typeof d.company === 'string' ? d.company : undefined,
        url: String(d.url || ''),
        status: (
          d.status === 'paid' || d.status === 'submitted' ? d.status : 'awaiting'
        ) as PaymentStatus,
        txHash: typeof d.txHash === 'string' ? d.txHash : undefined,
        createdAt: createdIso,
        updatedAt: updatedIso,
      };
    });

    return records.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createCloudPaymentLink(
  uid: string,
  link: SavedPaymentLink,
  profileFallback: CloudMerchantProfile
): Promise<void> {
  const safeRef = sanitizeRefId(link.ref);
  const path = `users/${uid}/paymentLinks/${safeRef}`;
  try {
    // Guarantee parent merchant profile exists first (Master Gate invariant)
    const parentSnap = await getDoc(doc(db, 'users', uid));
    if (!parentSnap.exists()) {
      await saveCloudMerchantProfile(uid, profileFallback);
    }

    const docData: Record<string, unknown> = {
      ownerId: uid,
      ref: safeRef,
      kind: link.kind,
      title: link.title.trim().slice(0, 140),
      amountUsd: Math.max(0.01, Math.min(10000000, Number(link.amountUsd) || 0.01)),
      asset: link.asset,
      networkId: link.networkId,
      url: link.url.slice(0, 4096),
      status: 'awaiting',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (link.citySlug) docData.citySlug = link.citySlug;
    if (link.description?.trim()) docData.description = link.description.trim().slice(0, 500);
    if (link.payerName?.trim()) docData.payerName = link.payerName.trim().slice(0, 120);
    if (link.payerEmail?.trim()) docData.payerEmail = link.payerEmail.trim().slice(0, 160);
    if (link.company?.trim()) docData.company = link.company.trim().slice(0, 120);

    await setDoc(doc(db, 'users', uid, 'paymentLinks', safeRef), docData);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCloudPaymentLinkStatus(
  uid: string,
  linkRef: string,
  patch: {
    status: PaymentStatus;
    txHash?: string;
    asset?: CryptoAsset;
    networkId?: NetworkId;
  }
): Promise<void> {
  const safeRef = sanitizeRefId(linkRef);
  const path = `users/${uid}/paymentLinks/${safeRef}`;
  try {
    const updatePayload: Record<string, unknown> = {
      status: patch.status,
      updatedAt: serverTimestamp(),
    };
    if (patch.txHash !== undefined && patch.txHash.trim()) {
      updatePayload.txHash = patch.txHash.trim().slice(0, 160);
    }
    if (patch.asset) updatePayload.asset = patch.asset;
    if (patch.networkId) updatePayload.networkId = patch.networkId;

    await updateDoc(doc(db, 'users', uid, 'paymentLinks', safeRef), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCloudPaymentLink(uid: string, linkRef: string): Promise<void> {
  const safeRef = sanitizeRefId(linkRef);
  const path = `users/${uid}/paymentLinks/${safeRef}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'paymentLinks', safeRef));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
