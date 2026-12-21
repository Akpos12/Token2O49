# Security Specification — TOKEN2049 Crypto Payment Links

## 1. Data Invariants
1. A `MerchantProfile` document at `/users/{userId}` can only be read or written by the authenticated, email-verified user whose `request.auth.uid == userId`.
2. A `PaymentLinkRecord` document at `/users/{userId}/paymentLinks/{linkRef}` can only exist under an existing parent `/users/{userId}` document (checked via `exists()` on create and `get()` on update/read), and its `ownerId` must always match `userId` and `request.auth.uid`.
3. `createdAt` and `uid` / `ownerId` / `ref` are immutable after creation; `createdAt` and `updatedAt` must match `request.time`.
4. All IDs (`userId`, `linkRef`, `uid`, `ownerId`, `ref`) match `^[a-zA-Z0-9_\-]+$` and are bounded to `<= 128` (`<= 64` for `ref`).
5. Every string field enforces strict `.size()` limits matching `firebase-blueprint.json`.
6. No unauthenticated or cross-user reads/writes are permitted anywhere, including `list` queries on `/users/{userId}/paymentLinks`.
7. PII fields (`payerEmail`, `payerName`) live strictly inside the owner-scoped subcollection `/users/{userId}/paymentLinks/{linkRef}` and are never readable by other signed-in users.
8. Unknown shadow/ghost fields are blocked on both `create` (`hasAll` + `hasOnly`) and `update` (`affectedKeys().hasOnly(...)`).
9. Once a payment link reaches the terminal `paid` state, clients cannot mutate it back to an arbitrary payload or change its amount/ref — updates are restricted to verified owner actions.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated read on `/users/alice`**: Expected `PERMISSION_DENIED`.
2. **Cross-user get on `/users/alice` by `bob`**: Expected `PERMISSION_DENIED`.
3. **Spoofed `uid` on profile create** (`uid: "alice"` written by `bob` to `/users/bob`): Expected `PERMISSION_DENIED`.
4. **Shadow/ghost field injection on profile create** (`isAdmin: true`): Expected `PERMISSION_DENIED`.
5. **Unverified email write** (`email_verified: false` creating `/users/bob`): Expected `PERMISSION_DENIED`.
6. **Junk/poisoned document ID** (`/users/bob/paymentLinks/` + 300-char string with `$`): Expected `PERMISSION_DENIED`.
7. **Orphaned payment link create** (creating `/users/bob/paymentLinks/T2049-1` before `/users/bob` exists): Expected `PERMISSION_DENIED`.
8. **Cross-user `list` query** (`bob` listing `/users/alice/paymentLinks`): Expected `PERMISSION_DENIED`.
9. **Immutable field mutation on update** (changing `amountUsd` or `ownerId` or `createdAt` on an existing link): Expected `PERMISSION_DENIED`.
10. **Client-forged timestamp** (`createdAt: new Date(2020, 0, 1)` instead of `serverTimestamp()`): Expected `PERMISSION_DENIED`.
11. **Value poisoning on whitelisted key** (`txHash: 12345` or 2KB string): Expected `PERMISSION_DENIED`.
12. **Mutating a terminal `paid` payment link** (changing `status` from `'paid'` back to `'awaiting'` or altering `txHash`): Expected `PERMISSION_DENIED`.
