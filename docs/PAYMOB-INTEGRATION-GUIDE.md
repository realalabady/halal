# Paymob — Integration Guide (hand-off spec)

> Written after a full live integration against a **Saudi (KSA)** Paymob account.
> Everything below is either from Paymob's own docs or **proven empirically against
> live credentials**. Gotchas marked **[VERIFIED]** cost real debugging time —
> read section 5 before writing any code.
>
> Platform-neutral. The reference implementation was React + Firebase Cloud
> Functions, but nothing here depends on that stack.

---

## 1. Decide these first (ask the merchant)

| Question | Why it matters |
|---|---|
| **Which region?** KSA / Egypt / UAE / Oman | Different API host AND different checkout host. Wrong host = 404 on every call. |
| **Test or live?** | Determined by key prefix, not by host. Same host both ways. |
| **Which payment methods?** Card / Apple Pay / Tamara / Tabby / wallets | Each is a separate "integration ID" in their dashboard. See §5.1 — you probably cannot have all of them on one checkout page. |
| **Webhook or polling?** | Webhook = HMAC SHA-512 verification work. Polling = a scheduled reconcile job. Both are valid; pick one and commit. |
| **Does the store already have direct Tamara/Tabby?** | If yes, **do not** route them through Paymob. See §5.1. |

---

## 2. Credentials you need from the merchant

From **Accept Dashboard → Settings → API Keys**:

| Name | Shape | Secret? |
|---|---|---|
| Secret Key | `sk_test_…` / `sk_live_…` | **Yes** — server only |
| Public Key | `pk_test_…` / `pk_live_…` (KSA: `sau_pk_live_…`) | No — by design it goes in the checkout URL |
| API Key | long JWT-looking string | **Yes** — server only |

From **Settings → Payment Integrations**: one **Integration ID** per method
(a 5-digit number). Collect them all, labelled. Store them as a
comma-separated list — the merchant will add and remove methods over time and
you do not want a code change for that.

Storage: treat Secret Key and API Key like passwords. Mask them in any admin UI
(show last 4 only). Public Key and Integration IDs can render in plain text.

---

## 3. API contract

### 3.1 Hosts

| Region | API host | Checkout host |
|---|---|---|
| KSA | `https://ksa.paymob.com` | `https://ksa.checkout.paymob.com` |
| Egypt | `https://accept.paymob.com` | `https://eg.checkout.paymob.com` |
| UAE | `https://uae.paymob.com` | `https://uae.checkout.paymob.com` |
| Oman | `https://oman.paymob.com` | `https://om.checkout.paymob.com` |

Test and live share a host. The key prefix decides the mode. **Validate the
prefix against the merchant's declared environment at save time** — a `sk_live_`
key in a "test" config silently charges real cards.

### 3.2 Create Intention (the one call that matters)

```
POST {API_HOST}/v1/intention/
Authorization: Token {secretKey}
Content-Type: application/json
```

```jsonc
{
  "amount": 360000,                  // REQUIRED. cents/halalas. Math.round(sar * 100)
  "currency": "SAR",                 // REQUIRED
  "payment_methods": [37591, 37590], // REQUIRED. integration IDs as NUMBERS (names also accepted)
  "billing_data": {                  // first_name, last_name, email are REQUIRED
    "first_name": "Ahmed",
    "last_name":  "Ali",
    "email":      "buyer@example.com",
    "phone_number": "+966512345678", // E.164 — see §5.3
    "street": "…", "building": "1", "city": "Riyadh",
    "state": "Riyadh", "country": "SAU",
    "apartment": "NA", "floor": "NA" // "NA" is Paymob's own placeholder convention
  },
  "special_reference": "ORDER-1234", // your order ref; comes back as merchant_order_id
  "expiration": 3600,                // seconds
  "redirection_url": "https://store.example/pay/return",
  "notification_url": "https://…"    // only if doing webhooks
  // "items": [...]                  // OMIT — see §5.2
}
```

Response (the two fields you need):

```jsonc
{
  "client_secret": "sau_csk_live_…",
  "id": "pi_…",
  "intention_order_id": 123456789,   // use as your provider reference
  "payment_methods": [               // echo of what Paymob accepted — read this when debugging
    { "integration_id": 37579, "name": "Tamara", "live": true, "currency": "SAR" }
  ]
}
```

Then redirect the buyer to:

```
{CHECKOUT_HOST}/?publicKey={publicKey}&clientSecret={client_secret}
```

### 3.3 Auth token (needed only for inquiry)

```
POST {API_HOST}/api/auth/tokens
{ "api_key": "<apiKey>" }
→ { "profile": …, "token": "…" }
```

### 3.4 Transaction inquiry (status polling)

```
POST {API_HOST}/api/ecommerce/orders/transaction_inquiry
{ "auth_token": "<token>", "order_id": 123456789 }
// or { "auth_token": "<token>", "merchant_order_id": "ORDER-1234" }
```

Map the response to your own states **in this precedence order** — a refunded
transaction also has `success: true`, so checking `success` first is wrong:

```js
function mapState(txn) {
  if (!txn || txn.id == null)                      return "pending"; // 404 = not attempted yet
  if (txn.is_refunded === true || txn.is_refund)   return "refunded";
  if (txn.is_voided   === true || txn.is_void)     return "cancelled";
  if (txn.pending     === true)                    return "pending";
  if (txn.success     === true)                    return "paid";
  return "failed";
}
```

Useful extra fields: `amount_cents`, `txn_response_code`, `data.message`,
`source_data.type`, `source_data.sub_type`, `source_data.pan`, `payment_method`.

### 3.5 Refunds

**Dashboard only.** Paymob publishes no refund API contract for this flow. Do
not build a refund button that silently does nothing — either omit it or label
it "refund in Paymob dashboard".

### 3.6 Webhook (only if you chose webhooks)

Paymob POSTs to `notification_url` and appends an `hmac` query parameter.
Verify: concatenate **20 specific fields in lexicographic order** of their
names, HMAC-SHA-512 with the merchant's HMAC secret, compare to the `hmac`
param. Reject on mismatch. Get the exact field list from the current docs — it
differs per callback type and is the single most common source of
"webhook always fails" tickets.

---

## 4. Build plan

Minimum viable shape, in order:

1. **Settings storage** — a record holding `secretKey`, `publicKey`, `apiKey`,
   `integrationIds` (string), `environment` (`test`/`live`), `enabled` (bool).
2. **`testConnection()`** — do two real, side-effect-free calls:
   - `POST /api/auth/tokens` → validates the API key.
   - `POST /v1/intention/` with `payment_methods: [0]` (an impossible ID).
     `401/403` ⇒ secret key is bad. `400/404` ⇒ secret key was **accepted**
     (it only rejected the integration ID) ⇒ pass.
   Also locally assert the key prefix matches `environment`, and that at least
   one integration ID parses.
3. **`createCheckout(order)`** → §3.2, return `{ redirectUrl, providerRef }`.
   Persist `providerRef` (`intention_order_id`) on the order **before**
   redirecting.
4. **`getStatus(providerRef)`** → §3.4. Treat HTTP 404 as `pending`, not as an
   error — Paymob 404s an intention nobody has paid yet.
5. **Return handler** — the buyer lands back on `redirection_url`. **Do not
   trust its query params.** Call `getStatus` server-side and decide from that.
6. **Reconcile job** — every ~5 min, re-poll every order that is still
   `pending` and older than N minutes. This is what saves you when the buyer
   closes the tab mid-payment. Required if you skipped webhooks; still a good
   idea if you didn't.

Helpers worth unit-testing (all of these had bugs on first write):

```js
toCents(sar)              // Math.round(sar * 100)
parseIntegrationIds(str)  // split on /[\s,;]+/, numeric strings → Number
splitName(fullName)       // first/last, cap each at 50 chars, never empty
toE164(mobile)            // see §5.3
keyMatchesEnvironment(key, env)
mapState(txn)             // §3.4 — test the refund-before-success ordering
```

---

## 5. Gotchas

### 5.1 Tamara renders ONLY when it is the sole integration ID **[VERIFIED]**

This is the big one. Tested on a live KSA account at 3,600.00 SAR:

| `payment_methods` sent | Paymob accepted | Checkout page rendered |
|---|---|---|
| Tamara alone | Tamara, `live: true` | **Tamara** ✓ |
| Tamara + Tabby | both | Tabby only |
| Tabby + Tamara (reversed) | both | Tabby only — order irrelevant |
| Card + Tamara | both | Card only |
| Card + Apple Pay + Tamara | all three | Card only |

The intention response lists Tamara as live every single time. Paymob's Unified
Checkout page then silently drops the button. **No payload change fixes this.**

**What to do:** do not route Tamara through Paymob at all. Give Paymob
card + Apple Pay (+ Tabby, which coexists fine) and serve Tamara via its own
direct integration. If the store has no direct Tamara, the alternative is one
intention per method — meaning the buyer picks the method on *your* checkout
page and you send a single-method intention. That is more work but it is the
only way to keep Tamara inside Paymob.

Not retested since; re-run the probe in §6 before assuming it still holds.

### 5.2 `items[]` must sum **exactly** to `amount` — so omit it **[VERIFIED]**

If you send `items`, Paymob rejects the intention unless the item amounts total
`amount` to the cent. Any real cart total includes shipping and VAT, so a
single rounding cent kills the whole payment. `items` is optional. Leave it out.

### 5.3 Phone must be E.164 **[VERIFIED]**

Paymob's examples use `+966…`. Many stores normalise Saudi mobiles to local
`05xxxxxxxx`. BNPL providers match the buyer by phone number, and a
country-code-less number fails that match **silently** — no error, just a
worse buyer experience. Convert for Paymob specifically; don't change the
store's shared normaliser:

```js
function toE164Saudi(mobile) {
  const d = (mobile || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("00966")) return `+${d.slice(2)}`;
  if (d.startsWith("966"))   return `+${d}`;
  if (d.startsWith("0"))     return `+966${d.slice(1)}`;
  if (d.startsWith("5") && d.length === 9) return `+966${d}`;
  return `+${d}`;
}
```

### 5.4 One button per integration ID — duplicates are your config **[VERIFIED]**

Two card integration IDs in the list ⇒ two identical "Card" buttons on the
checkout page. Paymob draws exactly one button per ID with no dedup. If the
merchant reports duplicate buttons, the fix is trimming the ID list, not code.

### 5.5 Apple Pay auto-attaches, and hides off Apple devices **[VERIFIED]**

Sending a card integration ID can make Paymob attach its paired Apple Pay ID to
the intention automatically. And Apple Pay is **invisible on Windows/Android** —
it is live and working, it just doesn't render. Do not debug "missing Apple Pay"
from a Windows browser. Test on Safari/iOS.

### 5.6 `redirection_url` is documented as card + wallet only

Per Paymob's docs it is "Supported for Card and Wallet payment methods only."
BNPL methods may redirect to their own completion page instead. Your reconcile
job (§4.6) is what covers this — do not rely on the buyer coming back.

### 5.7 `publicKey` + `clientSecret` in the checkout URL is safe

Merchants will ask. The public key is publishable by design and documented to
go in that URL. The client secret is intention-scoped and single-order and
carries no account authority. Caveat worth stating honestly: it lands in
browser history, referrer headers and proxy logs, and within the `expiration`
window it can reopen that one pay page — but paying still needs a card and OTP.
The `sk_…` secret key and the API key must never leave the server.

### 5.8 Amounts are cents

`amount: 10` is 0.10 SAR, not 10 SAR. Obvious in the docs, easy to miss in code
review.

### 5.9 Intermediated methods break your invoice labels

If a buyer pays with Tabby *through* Paymob, your order's gateway is `paymob`
but the buyer actually took an instalment plan. An invoice that says
"Paymob — 4 payments" under a card-gateway name reads as a bug. Capture the
real provider from inquiry (`source_data.type` / `sub_type` / `payment_method`,
lowercased, substring-match `tamara` / `tabby`) into a separate
`gatewaySubMethod` field, and let only that field declare the instalment count.
Never infer it from the gateway name.

---

## 6. Probe script — write this before you debug anything

Standalone, no app framework. Creates real intentions and prints what Paymob
actually accepted plus a ready-to-open checkout URL. It never prints the secret
key. Pass credentials by environment variable, not on the command line
(argv is visible to other processes and lands in shell history).

```js
// paymob-probe.js
// usage: PAYMOB_SK=sk_live_… PAYMOB_PK=pk_live_… node paymob-probe.js 3600 "37591,37579"
const API_HOST = "https://ksa.paymob.com";
const CHECKOUT_HOST = "https://ksa.checkout.paymob.com";

const sk = process.env.PAYMOB_SK;
const pk = process.env.PAYMOB_PK;
const [amountArg, comboArg] = process.argv.slice(2);
if (!sk || !pk) { console.error("set PAYMOB_SK and PAYMOB_PK"); process.exit(1); }
console.log("mode:", sk.includes("_live_") ? "LIVE" : "test");

const amount = Math.round(Number(amountArg || 100) * 100);
const ids = (comboArg || "").split(/[\s,;]+/).filter(Boolean);
// one group per ID tests each alone; pass them comma-joined to test the combination
const groups = ids.length > 1 ? [ids] : ids.map((i) => [i]);

(async () => {
  for (const group of groups) {
    const body = {
      amount,
      currency: "SAR",
      payment_methods: group.map((g) => (/^\d+$/.test(g) ? Number(g) : g)),
      billing_data: {
        first_name: "Probe", last_name: "Test", email: "probe@example.com",
        phone_number: "+966512345678", street: "King Fahd Road", building: "1",
        city: "Riyadh", state: "Riyadh", country: "SAU",
        apartment: "NA", floor: "NA",
      },
      special_reference: `probe-${group.join("-")}-${Date.now()}`,
      expiration: 600,
    };
    const res = await fetch(`${API_HOST}/v1/intention/`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Token ${sk}` },
      body: JSON.stringify(body),
    });
    const text = await res.text();
    console.log(`\n=== ${group.join(" + ")} === HTTP ${res.status}`);
    let parsed; try { parsed = JSON.parse(text); } catch { console.log(text); continue; }
    console.log("accepted:", JSON.stringify(parsed.payment_methods));
    if (parsed.client_secret) {
      console.log(`open: ${CHECKOUT_HOST}/?publicKey=${pk}&clientSecret=${parsed.client_secret}`);
    }
  }
})();
```

**The point of the probe:** `payment_methods` in the response tells you what
Paymob's *API* accepted. Opening the URL tells you what its *checkout page*
renders. Those two disagree (§5.1), and only the second one is what the buyer
sees. Always check both.

Probe intentions are unpaid and expire in 600s. No money moves. On a live key
they do appear in the merchant's dashboard as abandoned intentions — tell the
merchant before you run a batch.

---

## 7. Test checklist

- [ ] `testConnection` passes with correct keys, fails with a wrong secret key
- [ ] Key prefix mismatch (`sk_live_` + environment `test`) is rejected at save
- [ ] Integration ID list parses from `"1, 2;3"`
- [ ] Intention created; `providerRef` persisted **before** redirect
- [ ] Checkout page renders every method the merchant expects — **verify in a
      browser, not just in the API response** (§5.1)
- [ ] Apple Pay checked on Safari/iOS, not Windows
- [ ] Phone arrives at Paymob as `+966…`
- [ ] Successful payment flips the order to paid
- [ ] Abandoned payment (close the tab) is picked up by the reconcile job
- [ ] Refunding in the dashboard eventually shows as `refunded` (precedence, §3.4)
- [ ] Invoice labels the real provider for intermediated BNPL (§5.9)
- [ ] Secret key and API key are masked in the admin UI and absent from all logs

---

## 8. Deliberately skipped in the reference build

Document these so the next person knows they are gaps, not oversights:

- **Webhook + HMAC** — polling was chosen instead. The reconcile job covers the
  same ground with less surface area, at up to 5 minutes of latency.
- **Refund API** — not published by Paymob for this flow (§3.5).
- **Credential encryption at rest** — the keys were stored unencrypted in a
  database that only admins could read. Acceptable only if your access model
  genuinely enforces that. Check before copying it.
