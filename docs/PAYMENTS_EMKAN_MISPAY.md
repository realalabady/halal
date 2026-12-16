# Emkan + MIS Pay — implementation guide (port to another store)

Source of truth: this repo (`halal`). Stack: React + Vite frontend, Firebase
(Firestore + Cloud Functions v1, Node, TypeScript), multi-tenant
(`stores/{storeId}/...`). Read this whole file before writing code.

The two methods are **completely different in nature**:

| | Emkan (إمكان) | MIS Pay |
|---|---|---|
| Type | Manual "order now, pay later" — **no API** | Real BNPL gateway with API, redirect flow |
| Who collects money | Store owner sends a payment link over WhatsApp by hand | MIS Pay hosted checkout |
| Order doc created | Immediately, `paymentStatus: "pending"` | Only **after** payment confirmed server-to-server |
| Server pieces | Owner email via Resend in `onOrderCreated` | Adapter + generic gateway endpoints + reconcile + webhook + sweep |
| Min amount | none | **145 SAR** (provider rejects lower with `ME13`) |

---

## Part 1 — Emkan (manual, no API)

### Flow
1. Checkout shows "إمكان - قسّمها على 5" as a **manual** method (like cash/bank).
2. Customer confirms → frontend writes order doc directly (`addOrder`) with
   `paymentMethod: "emkan"`, `status: "pending"`, `paymentStatus: "pending"`.
3. Firestore trigger `onOrderCreated` (functions/src/index.ts ~L1087):
   decrements stock, sends normal customer confirmation email, and **if
   `order.paymentMethod === "emkan"`** sends owner a Resend email
   ("new Emkan order awaiting payment", amount + customer phone for WhatsApp).
   On success sets `ownerNotified: true, ownerNotifiedAt`.
4. Owner contacts customer on WhatsApp, sends Emkan payment link (5 installments).
   Owner later marks order paid manually in dashboard.

### Files to port
- `functions/src/resendService.ts` → `sendOwnerEmkanNotification(storeId, order)`
  - Env: `RESEND_API_KEY` (required, else returns `{skipped:true}` silently),
    `RESEND_FROM_EMAIL` (default `onboarding@resend.dev`), `OWNER_EMAIL` (fallback).
  - Recipient = `stores/{storeId}/settings/store` → `store.storeEmail`, fallback
    `OWNER_EMAIL`. Per-store first because functions are shared across stores.
  - Never throws; returns `{ success, skipped?, error? }`.
  - RTL Arabic HTML template, total, customer name/phone/email/address, items table.
- `functions/src/index.ts` — the `if (order.paymentMethod === "emkan")` block in
  `onOrderCreated`, wrapped in try/catch so it never breaks the trigger.
- `npm i resend` in `functions/`.
- `functions/.env.example` + root `.env.example` comments for the 3 env vars.

### Frontend
- `src/constants/paymentGateways.ts`:
  `MANUAL_METHOD_IDS = ["cash", "bank", "emkan"] as const;` plus label
  (`"إمكان - تقسيط"`), description, icon (`Clock` from lucide-react).
- `src/pages/Checkout/Checkout.tsx`:
  - `DEFAULT_PAYMENT_METHODS` includes `{ id: "emkan", name: "إمكان - قسّمها على 5", enabled: true }`.
  - When loading `settings.payment.methods`, **force-append emkan** if missing
    (old stores' saved method lists don't have it).
  - When selected: show `.emkan-details` box — 5 tiles each `formatPrice(total / 5)`
    + note "the store will contact you on WhatsApp with the payment link".
  - Submit button text: `تأكيد الطلب (قيد الانتظار) - {total}`.
  - Order payload: `...(isEmkan ? { paymentStatus: "pending" as const } : {})`.
- `src/pages/OrderConfirmation/OrderConfirmation.tsx`: if
  `order.paymentMethod === "emkan"` show `.confirmation-pending` notice.
- `src/pages/Checkout/Checkout.css`: `.emkan-details` (border `2px solid #6c5ce7`),
  `.emkan-info`, `.emkan-installments` (flex wrap, gap .75rem),
  `.installment`, `.label`, `.amount`, `.emkan-note`. Copy lines ~305–358.
- `Order` type must allow `paymentStatus?: "pending" | "paid" | ...`.

That is all Emkan is. No credentials, no webhook.

---

## Part 2 — MIS Pay (real gateway)

MIS Pay plugs into a **generic gateway framework**. Port the framework first,
then the MIS Pay adapter. If the target store already has this framework
(Tabby/Tamara/Paymob/Madfu via `GATEWAY_ADAPTERS`), only do steps 2.3+.

### 2.1 Architecture

```
Browser Checkout
  └─ callable paymentGatewayCreateCheckout({gateway:"mispay", items, total, ...})
       ├─ computeOrderPricing (server prices; client total only validated)
       ├─ write pending_payments/{orderRef} {status:"CREATED", draft, amount, ...}
       ├─ adapter.createCheckout → MIS Pay /start-checkout → {url, trackId}
       └─ return {redirectUrl, orderRef}
  └─ sessionStorage.pendingGatewayPayment = {gateway, orderRef}; location.assign(url)

MIS Pay page → customer pays → browser back to
  {storefront}/payment/return/mispay?ref={orderRef}   (callbackUri)
  └─ PaymentReturn page → callable paymentGatewayResolveReturn → reconcileGatewayPayment
       └─ adapter.getStatus(trackId) → GET /track-checkout/{trackId}
            paid → verify amount → tx.create(stores/{id}/orders/{orderRef}) from draft
                   (+ pending.status = "RECONCILED")

Also calling reconcileGatewayPayment (all idempotent, same function):
  - mispayWebhook (HTTP, unsigned, fired ONCE, no retry)
  - mispayReturn  (HTTP, alt return handler: decrypts ?_= blob)
  - paymentReconcileSweep (pubsub every 5 min — the real guarantee)
```

Core rules (do not break them):
- **Never trust return URL or webhook payload.** Status always comes from
  `track-checkout` server-to-server.
- **Order doc only created after paid**, with doc id = `orderRef`, via
  `tx.create` inside a transaction → double creation impossible
  (ALREADY_EXISTS / gRPC code 6 is treated as success). `onOrderCreated`
  then decrements stock and emails as usual.
- Amount mismatch (> 0.01) → pending marked `FAILED`, no order.
- Stock re-checked in tx; shortfall still creates order with `stockShortfall: true`
  (paid order is never dropped).
- Credentials passed as args to every adapter fn — **no module-level state**
  (functions are shared by all stores; a warm container must not leak keys).

### 2.2 Generic framework files (copy as-is, adjust imports)
| File | Role |
|---|---|
| `functions/src/gatewayTypes.ts` | `GatewayAdapter` interface, `CreateCheckoutInput`, `GatewayStatusResult`, `GatewayAuthError`, `GatewayDeclinedError` |
| `functions/src/gatewayHttp.ts` | `gatewayRequest()` (node-fetch, 20s timeout, JSON/form, redacted logging), `GatewayHttpError`, `describeGatewayError()` |
| `functions/src/storePaths.ts` | `settingsRef`, `storeDoc`, `pendingPaymentRef`, `pendingPaymentsCol` |
| `functions/src/gatewayStore.ts` | load creds (doc `credentials.{field}` → legacy root field → env `MISPAY_APP_SECRET` style), write creds (resets connection to `untested` + deletes `tokenCache` on change), `recordConnectionResult`, `syncPublicStatus` (mirrors secret-free status to `settings/store.paymentGateways.mispay`), `markGatewayUnhealthy`, `buildGatewayContext` (storefront base URL from `stores/{id}.domain` → `settings/store.store.storeUrl` → `STOREFRONT_BASE_URL`) |
| `functions/src/gatewayRegistry.ts` | `GATEWAY_ADAPTERS` closed map, `GATEWAY_SECRET_FIELDS` (`mispay: ["appSecret"]`), `requireAdapter()` |
| `functions/src/paymentGatewayApi.ts` | `buildPaymentGatewayFunctions(deps)` → all callables + HTTP fns + sweep |
| `functions/src/paymentReconcile.ts` | `reconcileGatewayPayment(storeId, orderRef)`, `expirePendingPayment` |
| `functions/src/orderPricing.ts` | `computeOrderPricing(storeId, items, fulfillment)` → `{items, subtotal, shippingCost, vat, total}` (VAT from `settings/store.payment.vatRate`, prices VAT-inclusive), `validateOrderAmountFromPricing` |
| `functions/src/invoiceSnapshot.ts` | optional: invoice fields stamped on draft |
| `functions/src/mockGateway.ts` | optional: `mockpay` adapter for emulator only |

Wire in `functions/src/index.ts`:
```ts
const paymentGatewayFns = buildPaymentGatewayFunctions({
  requireStoreId, requireStoreAdmin, parseStoreIdParam,
});
export const paymentGatewaySaveSettings = paymentGatewayFns.paymentGatewaySaveSettings;
export const paymentGatewayTestConnection = paymentGatewayFns.paymentGatewayTestConnection;
export const paymentGatewayGetStatus = paymentGatewayFns.paymentGatewayGetStatus;
export const paymentGatewaySetEnabled = paymentGatewayFns.paymentGatewaySetEnabled;
export const paymentGatewayCreateCheckout = paymentGatewayFns.paymentGatewayCreateCheckout;
export const paymentGatewayResolveReturn = paymentGatewayFns.paymentGatewayResolveReturn;
export const mispayReturn = paymentGatewayFns.mispayReturn;
export const mispayWebhook = paymentGatewayFns.mispayWebhook;
export const paymentReconcileSweep = paymentGatewayFns.paymentReconcileSweep;
```
`requireStoreId(data)` validates `data.storeId` against `/^[a-z0-9][a-z0-9-]{0,63}$/`;
`requireStoreAdmin(data, context)` also checks caller is that store's admin.
Frontend sends storeId via `withStore({...})` (`src/config/store.ts`, `VITE_STORE_ID`).

Firestore:
- `firestore.rules`:
  ```
  match /pending_payments/{paymentId} { allow read, write: if false; }   // top-level, Admin SDK only
  match /stores/{storeId}/settings/store {
    allow read: if true;
    allow write: if isStoreAdmin(storeId) && (resource == null
      ? !('paymentGateways' in request.resource.data)
      : !request.resource.data.diff(resource.data).affectedKeys().hasAny(['paymentGateways']));
  }
  match /stores/{storeId}/settings/{settingId} { allow read, write: if isStoreAdmin(storeId); }
  ```
  → `connected: true` can only be written by server after a real test.
- `firestore.indexes.json`: composite on `pending_payments` (`status` ASC, `createdAt` ASC) — needed by the sweep.

### 2.3 MIS Pay adapter — `functions/src/mispayClient.ts`

Docs: https://doc.mispay.co/docs/api-integration

Hosts:
```ts
sandbox:    "https://api-sandbox.mispay.dev/v1/api"
production: "https://api.mispay.co/v1/api"
```

Credentials: `appId` (not secret), `appSecret` (secret). Environment `sandbox|production`.

Endpoints:
1. **`GET /token`** headers `x-app-id`, `x-app-secret` → `{ result: { token: "<base64 blob>" } }`.
   Blob is **AES-256-GCM encrypted with appSecret**; decrypt → JSON `{ token: "<JWT>", expiration|expiresAt|exp }`.
   JWT valid ~8h. Cache in Firestore `stores/{storeId}/settings/mispay.tokenCache`
   = `{ jwt, expiresAt, environment, appIdHash(sha256 first 16 hex) }`; reuse if
   env + appId hash match and > 5 min left. **Not in memory** (multi-tenant).
2. **`POST /start-checkout`** headers `authorization: Bearer <jwt>`, `x-app-id` → `{ result: { url, trackId } }`.
   Redirect customer to `url` (single-use; don't store/share). Save `trackId` as `providerRef`.
   Body:
   ```ts
   {
     version: "v1.2",                // literal, required by docs
     orderId: orderRef, invoiceId: orderRef,
     serialNumber: randomUUID(),
     // docs: purchaseAmount = totalPrice + shippingAmount + vat - discount
     // store prices are VAT-inclusive → totalPrice = subtotal - vat
     totalPrice: String(round2(subtotal - vat)),
     shippingAmount: String(round2(shipping)),
     vat: String(round2(vat)),
     purchaseAmount: String(round2(total)),
     purchaseCurrency: "SAR",
     lang: "ar" | "en",
     isMobile: false,
     callbackUri: returnUrl,          // {storefront}/payment/return/mispay?ref={orderRef}
     customerDetails: { mobileNumber /* 05XXXXXXXX */, firstName, lastName?, email? },
     shippingDetails: { firstName, lastName?, countryCode: "SA", city, district, line1: street, line2?: building },
     orderDetails: { items: [{ id, sku, nameArabic, nameEnglish, quantity: String, unitPrice: String, imageUrl? }] },
   }
   ```
   **All amounts/quantities as strings.** Reject `amount < 145` before calling.
3. **`GET /track-checkout/{trackId}`** → `{ result: { checkoutId, orderId, purchaseAmount, purchaseCurrency, status } }`.
   Status map: `success→paid`, `canceled|cancelled→cancelled`, `error→failed`,
   `refunded→refunded`, `pending|in-progress|other→pending`. Return `amount` for mismatch check.
4. **`POST /refund`** body `{ purchaseId: trackId, amount: String, currency: "SAR", merchantRefundId: randomUUID() }`.

Codes:
- Status: `MP00` success, `MP01` timeout, `MP02` canceled, `MP03` refunded.
- Errors: `ME01` app id missing, `ME02` secret missing, `ME03` wrong id/secret,
  `ME10`/`ME11` bad/expired token → all = **auth error** (plus HTTP 401/403).
  `ME13` = below minimum. Extract with `/ME\d{2}/` from error body.
- `isAuthError` true → `markGatewayUnhealthy` hides gateway from storefront immediately.

`testConnection` = real `getJwt()` call (GET /token + decrypt). Success only if
secret also decrypts. Never fake `{success:true}`. Arabic messages per ME01/02/03.

**AES-GCM decrypt (unresolved detail):** docs don't specify IV length, tag
position, or key derivation. Current code tries all combos and accepts the first
whose GCM tag verifies (auth tag proves correctness, so no false positive):
- key derivation: `utf8` | `sha256(secret)` | `base64` | `hex` (must be 32 bytes)
- IV length 12 | 16, at start of blob
- tag (16 bytes) suffix | prefix after IV
- plaintext must start with `{`
It logs `[mispay] تخطيط AES-GCM المطابق: iv=.. tag=.. key=..`. **TODO after first
real sandbox call: read that log and pin the single layout in code.**
Exports also: `decryptMisPayCallback(blob, secret)` → `{orderId, code, checkoutId}`,
`appIdMatches(a,b)` (timingSafeEqual), `clearMisPayTokenCache(storeId)`,
`MISPAY_WEBHOOK_IPS`.

Register: `GATEWAY_ADAPTERS[misPayAdapter.id] = misPayAdapter;` and
`GATEWAY_SECRET_FIELDS.mispay = ["appSecret"]`.

### 2.4 MIS Pay HTTP endpoints (in `paymentGatewayApi.ts`)

- **`mispayWebhook`** (POST). Body `{ checkoutId, orderId, code, appId }`.
  Unsigned (no HMAC — only IP allowlist below), sent **once, no retry**.
  Steps: no orderId → 200; look up `pending_payments/{orderId}` (unknown → 200);
  load creds of that store; `appIdMatches(body.appId, creds.appId)` else 200;
  `reconcileGatewayPayment(storeId, orderId)`. **Always reply 200.** Ignore `code`.
  Webhook source IPs (optional allowlist):
  - sandbox `34.166.87.228`, `34.18.98.212`, `34.1.37.179`
  - production `34.166.244.41`, `34.166.229.134`, `34.166.83.56`
- **`mispayReturn`** (GET `?store={storeId}&_={base64 blob}`). Decrypts blob with
  appSecret → `orderId`, reconciles if pending belongs to store, then
  `302 → {storefront}/payment/return/mispay?ref={orderId}`. Store id must be in
  query because the blob is encrypted. Note: current `createCheckout` sends the
  **storefront** URL as `callbackUri`, so this function is only used if the
  merchant registers `https://<region>-<project>.cloudfunctions.net/mispayReturn?store=<storeId>`
  as return URL on MIS Pay's side. Either path works because reconcile is the same.
- **`paymentReconcileSweep`** (pubsub `every 5 minutes`): `pending_payments`
  where `status == "CREATED"` and `createdAt > now-24h`, limit 200 →
  reconcile; if past `expiresAt` (2h TTL) and still not paid → `EXPIRED`.

Give MIS Pay team: webhook URL
`https://<region>-<project>.cloudfunctions.net/mispayWebhook`.
MIS Pay may require **whitelisting server egress IP** (`requiresStaticEgressIp: true`)
→ Cloud Functions need VPC connector + Cloud NAT static IP in production.

### 2.5 Callables used by frontend

| Callable | Auth | Input | Output |
|---|---|---|---|
| `paymentGatewaySaveSettings` | store admin | `{storeId, gateway, credentials, environment, enabled?}` | `{success, changed, message}` — masked secret sent back unchanged = keep stored |
| `paymentGatewayTestConnection` | store admin | `{storeId, gateway}` | `{success, connected, message}` — tests **saved** creds |
| `paymentGatewayGetStatus` | store admin | `{storeId, gateway}` | `{gateway, fields (secrets masked ••••1234), environment, enabled, connection}` + self-heals public mirror |
| `paymentGatewaySetEnabled` | store admin | `{storeId, gateway, enabled}` | `{success, enabled}` |
| `paymentGatewayCreateCheckout` | signed-in user | `{storeId, gateway, items:[{productId,quantity}], total, customer, email, phone, fulfillment, shippingAddress, address{city,district,street,building,nationalAddress}, notes}` | `{redirectUrl, orderRef}` |
| `paymentGatewayResolveReturn` | signed-in owner of payment | `{storeId, gateway, orderRef}` | `{state, orderId?, providerCode?, message}` |

createCheckout details: `orderRef = "mispay-" + 10 hex chars`; phone normalized
to `05XXXXXXXX`; pickup orders send **store address** (parsed from
`settings/store.store.storeAddress` "city، district، street") since gateways
reject empty address; pending doc written **before** provider call; errors:
declined → `failed-precondition` with provider message, auth → mark unhealthy +
"method unavailable", other → `internal` "try again".

Data written:
- `pending_payments/{orderRef}`: `storeId, userId, gateway, environment, status
  (CREATED|RECONCILED|CANCELLED|FAILED|EXPIRED), amount, subtotal,
  shippingAmount, vat, currency, draft{...order fields}, providerRef, redirectUrl,
  createdAt, expiresAt, orderId?, providerCode?, lastError?, amountMismatch?`
- `stores/{storeId}/settings/mispay` (admin-only): `credentials{appId, appSecret},
  environment, enabled, connection{status, message, detail, lastTestedAt,
  lastVerifiedAt}, tokenCache{...}, updatedAt, updatedBy`
- `stores/{storeId}/settings/store.paymentGateways.mispay` (public):
  `enabled, connected, environment, minAmountSAR: 145, lastVerifiedAt`
- Order (after paid): draft + `status:"pending", paymentStatus:"paid", paidAt,
  gateway:"mispay", gatewayRef, gatewayProviderRef (trackId), gatewayStatusCode,
  stockShortfall?`

### 2.6 Frontend files
- `src/constants/paymentGateways.ts` — descriptor:
  ```ts
  {
    id: "mispay", name: "MIS Pay",
    description: "قسّم فاتورتك على أقساط دون فوائد",
    logo: "/payments/mispay.svg", logoAlt: "MIS Pay", fallbackIcon: CalendarClock,
    minAmountSAR: 145, flow: "redirect", requiresStaticEgressIp: true,
    credentialFields: [
      { key: "appId", label: "معرّف التطبيق (App ID)", kind: "text", required: true, secret: false },
      { key: "appSecret", label: "سرّ التطبيق (App Secret)", kind: "password", required: true, secret: true },
      ENVIRONMENT_FIELD, // select sandbox|production
    ],
  }
  ```
  plus `GATEWAY_BY_ID`, `isGatewayId`, `PublicGatewayStatus(Map)`,
  `paymentMethodLabel/Description/Icon`.
- `src/services/paymentGateways.ts` — thin `httpsCallable` wrappers for the 6 callables (all `withStore(...)`).
- `src/components/GatewaySettingsCard/GatewaySettingsCard.tsx` — dashboard card
  rendered from `credentialFields`: save → test connection → enable toggle; shows
  connection status. Used in `src/pages/Dashboard/Settings.tsx` payments tab.
- `src/pages/Checkout/Checkout.tsx`:
  - Read `settings.paymentGateways` fresh each visit (not from persisted zustand).
  - Show gateway only if: in registry ∧ not hidden ∧ `status.connected` ∧
    `status.enabled !== false` ∧ `total >= minAmountSAR`.
  - If selected method disappears, fall back to first available.
  - On submit for gateway: `createGatewayCheckout(...)`, save
    `sessionStorage.pendingGatewayPayment = {gateway, orderRef}`,
    `window.location.assign(redirectUrl)`. **Do not** create order, **do not** clear cart.
- `src/pages/PaymentReturn/PaymentReturn.tsx` + route
  `<Route path="/payment/return/:gateway" element={<PaymentReturn />} />`:
  ref from `?ref=` or sessionStorage; requires login (redirect to
  `/login?redirect=<encoded target>`); polls `resolveGatewayReturn` up to 5×
  every 2s while `pending`; `paid` → clear sessionStorage + cart → navigate
  `/order-confirmation/{orderId}`; failed → keep cart, link back to checkout.
- `public/payments/mispay.svg` logo.

### 2.7 Env / config checklist
- Storefront URL set (`stores/{id}.domain` or dashboard store URL or `STOREFRONT_BASE_URL`) — else createCheckout fails with clear Arabic message.
- Optional env fallbacks: `MISPAY_APP_ID`, `MISPAY_APP_SECRET`.
- `FUNCTIONS_REGION` / `FUNCTIONS_BASE_URL` if not `us-central1`.
- `settings/store.payment.vatRate` (e.g. 15) for correct `vat`/`totalPrice` split.
- Deploy indexes + rules + functions.

### 2.8 Testing
- `functions/scripts/verify-gateways.js` has MIS Pay unit checks: encrypt a blob
  with each layout and assert `decryptMisPayBlob` / `decryptMisPayCallback` work,
  wrong secret throws, `appIdMatches` edge cases (empty, different lengths).
- Emulator: `mockpay` adapter + `mockPayPage` run the full flow locally
  (save → test → appears in checkout → redirect → return → order created).
- Sandbox: save sandbox appId/secret → Test connection → check function log for
  the AES layout line → pin it → place order ≥ 145 SAR → verify order doc
  created with `paymentStatus: "paid"`.

### 2.9 Port order (recommended)
1. Emkan (small, independent).
2. Framework files (2.2) + rules + index + `index.ts` wiring.
3. `mispayClient.ts` + registry entry.
4. Frontend descriptor, services, settings card, checkout branch, PaymentReturn route.
5. Official logos in checkout + footer (Part 3).
6. Deploy, sandbox test, pin AES layout, register webhook URL + static IP with MIS Pay.

---

## Part 3 — Official logos (checkout + footer)

**Requirement:** both methods must show the **official company logo**, in the
checkout payment row **and** in a "payment methods" strip in the site footer.

### 3.1 Current state in `halal` (do NOT copy as-is)
- `public/payments/mispay.svg` is a **placeholder text logo** (comment inside:
  "replace with official file from provider's brand kit"). Do not ship it.
- Emkan has **no logo file**; checkout shows lucide `Clock` icon.
- Footer (`src/components/Footer/Footer.tsx`) has **no** payment logos.

### 3.2 Get the official files
- Source only from the provider: MIS Pay merchant onboarding / brand kit
  (account manager or official site mispay.co), Emkan from Emkan's merchant /
  marketing team or official website. **Do not redraw, recolor, retype or
  AI-generate a logo**, do not hotlink from third-party sites. If the files are
  not available, stop and ask the user to supply them — keep the placeholder
  fallback (icon) until then.
- Prefer SVG; else PNG ≥ 2x display size with transparent background.
- Respect brand guidelines from the kit: clear space, min size, no stretching,
  approved light/dark variant (footer is dark → use the white/reversed variant
  if the kit provides one, otherwise put the logo on a white chip).
- Save as:
  - `public/payments/mispay.svg` (overwrite placeholder)
  - `public/payments/emkan.svg`
  - optional dark variants: `public/payments/mispay-white.svg`, `public/payments/emkan-white.svg`

### 3.3 Checkout: give Emkan a real logo
`PaymentMethodMedia` (`src/components/PaymentMethodMedia/PaymentMethodMedia.tsx`)
renders `<img src={descriptor.logo}>` only for registry gateways, and falls
back to the lucide icon on `onError`. Emkan is manual, so add a logo map for
manual methods in `src/constants/paymentGateways.ts`:

```ts
/** Official logos for manual methods that have a brand (public/payments/). */
const MANUAL_METHOD_LOGOS: Record<string, { src: string; alt: string }> = {
  emkan: { src: "/payments/emkan.svg", alt: "إمكان Emkan" },
};

/** Logo for any payment method (gateway or manual), or null → use icon. */
export function paymentMethodLogo(
  id: string,
): { src: string; alt: string } | null {
  const g = GATEWAY_BY_ID[id];
  if (g) return { src: g.logo, alt: g.logoAlt };
  return MANUAL_METHOD_LOGOS[id] ?? null;
}
```

Then in `PaymentMethodMedia` use `paymentMethodLogo(methodId)` instead of
`GATEWAY_BY_ID[methodId]`; keep `onError → icon` fallback and explicit
`width={64} height={28}` to avoid layout shift.

### 3.4 Footer: "طرق الدفع" strip
Add a strip in `footer-bottom` (above the copyright line) showing the logos of
methods **actually available in this store** — never advertise a method the
customer can't use:
- Emkan: shown if `settings.payment.methods` has `emkan` enabled (checkout
  force-adds it, so effectively always on unless store disables it).
- MIS Pay (and any gateway): shown only if
  `settings/store.paymentGateways.mispay.connected === true && enabled !== false`
  — same rule as checkout (ignore minAmount here).

Sketch (`src/components/Footer/Footer.tsx`):

```tsx
import { useEffect, useState } from "react";
import { getSettings } from "../../services/firestore";
import { paymentMethodLogo, PAYMENT_GATEWAYS } from "../../constants/paymentGateways";
import type { PublicGatewayStatusMap } from "../../constants/paymentGateways";

const [footerMethods, setFooterMethods] = useState<string[]>([]);

useEffect(() => {
  getSettings().then((s) => {
    const manual = (s?.payment?.methods ?? [{ id: "emkan", enabled: true }])
      .filter((m: { id: string; enabled: boolean }) => m.enabled)
      .map((m: { id: string }) => m.id);
    if (!manual.includes("emkan")) manual.push("emkan");   // same as checkout
    const status = ((s as { paymentGateways?: PublicGatewayStatusMap })
      ?.paymentGateways) || {};
    const gateways = PAYMENT_GATEWAYS
      .filter((g) => status[g.id]?.connected && status[g.id]?.enabled !== false)
      .map((g) => g.id);
    setFooterMethods([...manual, ...gateways].filter((id) => paymentMethodLogo(id)));
  }).catch(() => undefined);
}, []);

{footerMethods.length > 0 && (
  <div className="footer-payments" aria-label="طرق الدفع المتاحة">
    <span className="footer-payments-title">طرق الدفع</span>
    <ul>
      {footerMethods.map((id) => {
        const logo = paymentMethodLogo(id)!;
        return (
          <li key={id}>
            <img src={logo.src} alt={logo.alt} width={64} height={28}
                 loading="lazy" decoding="async" />
          </li>
        );
      })}
    </ul>
  </div>
)}
```

`Footer.css`:
```css
.footer-payments { display:flex; flex-wrap:wrap; align-items:center;
  justify-content:center; gap:12px; margin-bottom:14px; }
.footer-payments-title { color: rgba(253,252,249,.6); font-size:14px; }
.footer-payments ul { display:flex; flex-wrap:wrap; gap:10px; list-style:none;
  margin:0; padding:0; }
/* white chip so dark-on-light official logos stay legible on dark footer */
.footer-payments li { background:#fff; border-radius:6px; padding:4px 8px;
  display:flex; align-items:center; }
.footer-payments img { height:24px; width:auto; object-fit:contain; display:block; }
```

Notes:
- Read settings fresh (not from persisted zustand), same reason as checkout:
  a disconnected gateway must disappear.
- If the store already loads settings into a global store on app start, reuse
  that instead of a second `getSettings()` call — but only for `payment.methods`;
  `paymentGateways` must be fresh.
- `alt` text required (accessibility); don't wrap logos in links to provider
  sites unless the brand kit asks for it.
- Check mobile: strip wraps, logos keep aspect ratio, no overflow.

### 3.5 Done when
- `public/payments/mispay.svg` + `public/payments/emkan.svg` are the official
  files (no placeholder comment left).
- Checkout shows real logos for both (Emkan no longer shows `Clock` icon).
- Footer shows "طرق الدفع" strip; MIS Pay appears only after a successful
  connection test; disabling a method in the dashboard removes it from the footer.
