# Design System: نبض (NABD) - Arabic Smartphone & Smartwatch Store

> RTL-first (Arabic primary, `dir="rtl"`). Trust-first device retail: phones (iPhone, Galaxy, Pixel) and Apple Watch.
> This file is the single source of truth for the visual system. Values are
> exact; adapt component code to these tokens rather than inventing new ones.

## 0. Brand

- **Name:** نبض / NABD ("pulse") — the heartbeat a watch reads and the always-on phone in your hand.
- **Mark:** a soft squircle (phone screen / watch face) cut by a single pulse line, with a small crown notch on the edge. Component: `src/components/BrandMark/BrandMark.tsx`; favicon: `public/favicon.svg`. Same geometry everywhere, never redrawn.
- **Lockup:** mark + Arabic wordmark (Tajawal 800, tracking -0.02em), mark on the inline-start side.
- **Voice:** concrete and calm. Say what is true (أصلي، مختوم، ضمان الوكيل، 7 أيام استبدال)، no superlatives.
- **Default name** lives in `src/constants/brand.ts`; the live store name comes from Firestore `storeInfo.storeName` (Dashboard → Settings).

## 1. Visual Theme & Atmosphere

A calm, confident, **"daily-app balanced"** storefront (Density 4) with **offset
asymmetric** composition (Variance 8) and **fluid spring-physics** motion
(Motion 6). The mood is *precise hardware retail*: cool zinc neutrals, one warm
signal accent, real device photography doing the heavy lifting. The home hero is a
dark "stage" where the device is the light source; everything below returns to the
light canvas. Expensive through restraint, not decoration.

Supports light and dark. Light is the default retail canvas; dark is a true
theme (not inverted grays), stamped via `:root[data-theme="dark"]`.

## 2. Color Palette & Roles

**Light (default)**
- **Zinc Canvas** (`#f4f4f5`) - Primary page canvas
- **Pure Surface** (`#FFFFFF`) - Cards, product tiles, sheets
- **Ink** (`#18181b`) - Primary text (never `#000`)
- **Graphite** (`#5f5f68`) - Secondary text, metadata, prices-strikethrough
- **Hairline** (`#e4e4e7`) - 1px borders, dividers
- **Signal Orange** (`#b8461a`) - SINGLE accent: CTAs, active nav, focus rings, active chips. White on this fill measures ~5.3:1 (AA).
- **On-Accent** (`--on-primary`, `#FFFFFF`) - the ONLY text/icon color allowed on a `--primary` fill.
- **Stage** (`#111113`) - Home hero only: dark stage with a faint orange radial glow from the text side.
- Status colors (delivered green, pending amber) are semantic only, never decorative.

**Dark**
- **Deep Zinc** (`#0e0e10`) - Page canvas (not pure black)
- **Zinc Surface** (`#18181b`) - Cards
- **Light Text** (`#f4f4f5`) - Primary text
- **Ash** (`#a1a1aa`) - Secondary text
- **Hairline Dark** (`rgba(244,244,245,0.10)`)
- **Signal Orange** lifts to `#ec8a5f`, and `--on-primary` flips to `#2a1208` so accent fills stay legible

Rules: max **1** accent. No purple/blue neon, no gradient text, no oversaturation.
One palette throughout — cool zinc only, no warm-gray drift.

## 3. Typography Rules

Arabic-first, so Latin defaults from the generic skill are swapped for
Arabic-capable type. Numerals (prices) use a mono for tabular alignment.

- **Display (Arabic):** `Tajawal` 700/800 — track-tight, weight-driven hierarchy, restrained scale via `clamp(1.6rem, 4vw, 3rem)`
- **Body (Arabic):** `IBM Plex Sans Arabic` 400/500 — leading `1.75`, comfortable measure (~60–65 Arabic chars)
- **Numerals / Mono:** `Geist Mono` (tabular-nums) — prices, order IDs, quantities, timestamps
- **Latin:** `Geist` for model names and spec chips ("Apple Watch Series 10", "256GB"); `Geist Mono` for step indices and numerals. Both loaded in `index.html`.
- **Banned:** `Inter`, `Times/Georgia/Garamond`, generic system serif. No serif anywhere in this UI.

Prices always `font-variant-numeric: tabular-nums;` so columns align.

## 4. Component Stylings

- **Buttons:** Flat, no outer glow. Primary = Signal Orange fill with `--on-primary` label, `border-radius: 10px`, tactile `translateY(1px)` on `:active`. Secondary = ghost with Hairline border. Min height `44px`. One primary CTA per view.
- **Product cards:** Pure Surface, `border-radius: 20px`, `1px Hairline` border, **diffused** shadow `0 1px 2px rgba(28,28,30,.04), 0 8px 24px -12px rgba(28,28,30,.10)`. Image top, generous internal padding (`16px`), price in mono, one-line title clamp. Hover: lift `-4px` + shadow deepen (spring). No borders *and* heavy shadow both — pick elevation intent.
- **Inputs (checkout/forms):** Label above, `12px` radius, `1px Hairline`, focus ring = 2px Signal Orange. Error text below in a muted red, never shouting. Keep the existing RTL field layout.
- **Loaders:** Skeleton shimmer matching the exact card/list dimensions. Kill circular spinners on page/list loads.
- **Empty states:** Composed — a line-art glyph + one calm sentence + one action (e.g. empty cart → "ابدأ التسوق"). Not bare "لا يوجد".
- **Badges:** Sale/new as small pill chips, Signal Orange text on `--primary-tint` `rgba(184,70,26,.10)`.

## 5. Layout Principles

- CSS Grid first; contain in `max-width: 1320px` centered with fluid gutters.
- **Home hero:** asymmetric split (featured device + headline), NOT centered, NOT a carousel of stock banners. Headline may use the inline-image technique (a small rounded product photo sitting inline at type-height between words).
- **Product grid:** responsive `repeat(auto-fill, minmax(260px, 1fr))` — never a rigid "3 equal cards" row.
- **Category feature row:** 2-column zig-zag or horizontal scroll, not 3 equal boxes.
- No overlapping elements; every element in its own spatial zone.
- Full-height sections use `min-h-[100dvh]`, never `h-screen`.
- Respect RTL: logical properties (`margin-inline`, `padding-inline`, `inset-inline`) so mirroring is correct.

## 6. Motion & Interaction

- Spring physics (`stiffness ~100, damping ~20`) for hovers, sheet/menu open, add-to-cart.
- Staggered cascade on product-grid mount (40–60ms waterfall), not instant paint.
- Add-to-cart: brief count bump on the cart icon (scale pulse), toast confirmation.
- Animate only `transform` / `opacity`. Never `top/left/width/height`.
- One subtle perpetual micro-loop max (e.g. a slow shimmer on a "limited offer" chip) — restraint over motion for a retail store.
- Respect `prefers-reduced-motion`.

## 7. Anti-Patterns (Banned)

- No emojis in the UI chrome.
- No `Inter`, no generic serif, no pure `#000000`.
- No neon / outer-glow shadows, no purple-blue "AI" gradients, no gradient headline text.
- No rigid 3-equal-card feature rows, no centered hero, no banner carousels.
- No overlapping text/imagery.
- No custom mouse cursors, no "اسحب للأسفل" / scroll-arrow filler.
- No broken placeholder images — use real product images or a neutral SVG placeholder (replace the current `via.placeholder.com` usage).
- No AI copy clichés ("الأفضل", "بلا حدود", "احترافي") stacked meaninglessly.
- No fake round stats.

## Implementation Order (for the redesign pass)

1. **Global theme layer** — CSS custom properties for the palette + type + radii + shadows in the root stylesheet; wire `@font-face`/font links (Tajawal, IBM Plex Sans Arabic, Geist Mono). This cascades everywhere.
2. **Primitives** — buttons, inputs, cards, badges, skeletons.
3. **Header / nav + footer** — spacing, hairlines, active-accent.
4. **Home** — asymmetric hero, product grid, category zig-zag.
5. **Product listing + detail** — grid tiles, gallery, sticky buy box.
6. **Cart / Checkout / Order confirmation** — align to the primitives (checkout logic already done; visual pass only).
7. **Admin dashboard** — sans-only, denser tokens, mono numerals.
