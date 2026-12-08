# UZMIYA 3D: progress

Last updated: 8 Dec 2026 (audit run). Legend: ✅ done and tested · 🚧 partly done · ⬜ not done.

Tested with Playwright (headless Chromium, software WebGL) against the production build at
**1440×900** and **390×844**: 18/18 automated checks pass at both sizes, with no console errors
(scene renders, arrow keys / drag / touch swipe / next button move the rail, Add to bag disabled
until a size is chosen, cart badge updates, size guide, Escape handling, cart lines and qty,
checkout validation, confirmation with order number, cart cleared, localStorage saved).

## Scene
- ✅ One-screen warm light-gray studio, floor shadows, vignette (CSS background + blob shadows)
- ✅ Long metal rail across the upper screen
- ✅ Garments on wooden hangers with metal hooks (tops: hook + neck piece; bottoms: bar + clips)
- ✅ Centre piece faces the viewer, larger, slightly forward; neighbours turn edge-on with perspective
- ✅ Swing physics when the rail moves + gentle idle sway
- ✅ Hanging wooden UZMIYA sign (original wordmark, no reference branding)

## Browsing
- ✅ Drag (mouse) with inertia
- ✅ Touch swipe (tested with CDP touch events at 390×844)
- ✅ Mouse wheel / trackpad (tested Dec 8)
- ✅ Arrow keys
- ✅ ‹ › buttons
- ✅ Click a side garment to centre it / click centre to open (tested Dec 8)
- ✅ Auto-play + pause/play (tested Dec 8: advances when on, holds when paused)
- ✅ 360° "3D" spin button (checked in a screenshot Dec 8)
- ✅ Name, price (Rs), black View pill under the centred item

## Product modal
- ✅ Dim background, white rounded two-column card, close ×
- ✅ Big image + 3 thumbnails (front / side / back) rendered from the 3D model
- ✅ Name, price, colour/fabric, description
- ✅ Sizes XS–XXL, selected = black; Size guide link opens size-guide modal
- ✅ Add to bag disabled until a size is chosen; helper text; confirmation line
- ✅ Wishlist toggle in the modal
- ✅ Phone: bottom sheet (image overflow bug found and fixed)

## Add-to-bag animation
- ✅ Item shrinks and drops into a paper UZMIYA bag that pops up; bag flies to the cart icon; icon bumps (seen in desktop and phone screenshots)
- ✅ Reduced-motion variant (simple fade); not visually tested

## Cart
- ✅ Drawer from the right with brand header, thumbnails, size, − qty +, Remove, Clear bag, subtotal, Checkout
- ✅ Full-screen on phones
- ✅ Saved in localStorage (cart, wishlist, last order)

## Checkout (demo)
- ✅ Form: name, mobile (Pakistani format), optional email, address, city list, payment COD / card (demo fields with validation)
- ✅ Validation with inline errors, focus on first error, errors clear as you fix them
- ✅ Order summary, delivery (Rs 250, free from Rs 10,000)
- ✅ Confirmation screen with order number, demo banners on both screens
- ✅ Card-payment path (demo): errors for empty card/expiry/CVC, then confirmation (tested Dec 8)

## Other
- ✅ Category chips (All / Women / Men / Shirts / Polos & Jerseys / Knitwear / Trousers)
- ✅ Search (tested Dec 8: "knit" shows only knitwear)
- ✅ Wishlist filter (tested Dec 8)
- ✅ Loading screen
- ✅ 18 products (8 Women, 10 Men) in `src/data/products.ts`, 8 procedural garment types with original prints (truck-art border, line art, crescent, script, jersey number, pinstripe, stripes, paisley)
- 🚧 Optional real photo cut-outs (`images`): code path written and documented, **not tested** (no photos yet)

## Accessibility
- ✅ Focus rings, aria labels, dialogs with focus trap + Escape (nested size guide handled)
- ✅ Live region announcements, screen-reader product list (visible on keyboard focus), skip link
- ✅ Reduced motion (tested Dec 8 with emulated preference: auto-play off, no errors)
- ⬜ Not checked with a real screen reader

## Performance
- ✅ Shared geometry per garment type, shared textures/materials, DPR cap, PerformanceMonitor downgrade
- ✅ Low-end mode: 3 items each side instead of 6, no shadows, no antialias (auto-detected; `?quality=low|high`)
- ⬜ 60 FPS not measured on real hardware (test machine uses software WebGL)

## Deploy
- ✅ GitHub Actions workflow builds and publishes `dist/` to `gh-pages` (run succeeded)
- ⬜ **GitHub Pages is not switched on yet.** The REST call to enable it (`POST /repos/.../pages`) is blocked from the automation environment, and the first `deploy-pages` attempt failed with "Not Found" for the same reason. Rayyan: Settings → Pages → Deploy from a branch → `gh-pages` / root → Save. Until then https://ceoraynuc.github.io/uzmiya-3d/ returns 404.

## Media
- ✅ `media/desktop/` and `media/phone/` screenshots, `media/video/uzmiya-flow.mp4` (≈44 s full flow, sped up ×3 because software WebGL records slowly)

## Known issues / ideas for the next run
- Long-sleeve shirt shoulders look slightly boxy where the sleeve meets the body.
- White garments have low contrast in small cart thumbnails.
- On a 2-core machine the auto-detector picks low-end mode (fewer items, no shadows); this may be too aggressive.
- Not yet tested: wheel, click-to-centre on side garments, search, wishlist filter, card payment, reduced motion, real-photo products, live Pages URL.
- Bundle: three.js chunk is ~680 kB (176 kB gzip); could be trimmed.

## Loop log
1. Plan: scaffold, scene, garments, UI. Build passes.
2. Test 1 (screenshot): camera too close, side pieces too frontal, shadows missing on low-end → widened camera, edge-on rotation relative to camera, longer garments.
3. Test 2: neckline gap, autoplay made screenshots flaky → inner neck panel, `?autoplay=0`.
4. Test 3 (full flow desktop + phone): 18/18 pass; bottom-sheet image overflowed text on phone → fixed.
5. Deploy: Pages API blocked → switched workflow to `gh-pages` branch; run succeeds, Pages needs enabling by hand.

## Loop log
| Loop | Date | What changed | Result |
|---|---|---|---|
| 1 | 7 Dec | First build: scene, modal, cart, checkout, media | 18/18 checks pass at 1440×900 and 390×844 |
| 2 | 8 Dec | Audit: tested every 🚧 item (wheel, click-to-centre, auto-play, spin, search, wishlist filter, card path, reduced motion) with `scripts/check-extra-features.cjs` | All pass, no console errors. Only open item: GitHub Pages switch (needs Rayyan) |

Still open (not code): real screen-reader test, FPS on a real phone, real product photos, and **turning on GitHub Pages** (Settings → Pages → Deploy from a branch → `gh-pages` / root). Rechecked Dec 8: the site still returns 404 and the Pages API is blocked for automation.
