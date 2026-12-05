# UZMIYA 3D: design brief (from Rayyan, 5 Dec 2026)

Rayyan shared a screen recording of a fashion store website he likes. Key frames are in `frames/`. He wants the same experience, fully working on the frontend (no backend), for **UZMIYA**, his contemporary fashion label (live 2D store: uzmiya.great-site.net).

**The recording is another brand's site.** Recreate the layout, interactions and feel exactly, but use **UZMIYA's own branding and products**. Never copy their logo or name ("Closet" wooden sign), their product photos, or third-party logos printed on their clothes (e.g. car-brand prints).

## What the recording shows

**Scene (whole site is one screen, no page scroll)**
- Warm light-gray studio background with a soft floor shadow/gradient and a slight vignette.
- One long horizontal **clothing rail** (thin metal pipe) across the upper part of the screen, at full width.
- Many garments **hanging on wooden hangers** along the rail: shirts, camp shirts, polos, jerseys, knit polos, trousers, sweatpants. Mostly neutral colors (black, navy, cream, white, beige, gray, brown).
- The **selected garment** sits in the center, bigger, facing the viewer and slightly in front. Neighbors are smaller and turned sideways (seen edge-on), like real clothes on a rack, with perspective toward both edges.
- Hanging items sway gently (physics-like) when the rail moves.
- A small **wooden hanging sign with the brand name** at the top center.

**Browsing**
- Drag / swipe / scroll / arrow keys slide the rail left and right. The garment that reaches the center rotates to face the viewer and grows; the previous one turns back sideways. Smooth inertia.
- Below the centered item: **product name**, **price** (small text), a black **"View" pill button**, and small **‹ ›** arrow buttons on both sides. There is also a small round icon button (3D/rotate) next to it.

**Product modal ("View")**
- Background dims. A white rounded card opens in the center with two columns:
  - Left: big product image on light gray, with 3 small thumbnails underneath (front, side, back views) to switch.
  - Right: product name, price, "Size" label with a "Size guide" link, **size pills** (XS S M L XL XXL; the selected one turns black), then a full-width **"Add to bag"** button. It is disabled/gray until a size is picked, then black. A small helper text under it ("Choose a size").
  - Close (×) at the top right.
- On **Add to bag**: a small copy of the garment flies into a **paper shopping bag with the brand name** that pops up, then the bag animates away toward the cart. A confirmation line appears under the button.

**Cart drawer**
- Slides in from the right: brand at the top, list of items (thumbnail, name, size, price, − qty + controls, "Remove"), subtotal, and a full-width black **"Checkout"** button.

**Other**
- A pause/play control (the rail can auto-play through items).
- Prices in the local currency (Rayyan's store is in Pakistan: use PKR, e.g. "Rs 4,500").

## How to build it

- Real 3D with **Three.js** (React Three Fiber is fine). Recommended: Vite + React + TypeScript + R3F + drei + Zustand + GSAP or react-spring. All bundled; no runtime CDNs.
- **Garments:** no product photos are available. Make good-looking **procedural 3D garments** (shirt, camp shirt, polo, jersey, knit, trousers, sweatpants) with cloth-like shapes, fabric materials and simple original prints or embroidery in UZMIYA style, each on a 3D wooden hanger. Also support real product images later: each product in `src/data/products.ts` can have an optional `images` (front/side/back PNG cut-outs) that, when present, is rendered on a plane instead of the procedural model. Document how to add them.
- The product data (name, category, price, colors, sizes, description) lives in one file with at least 14 items, including Women and Men pieces, as UZMIYA sells both.
- **Frontend-only "fully functional":** browsing, modal, sizes, thumbnails, add to bag with animation, cart drawer with qty/remove/subtotal, cart saved in localStorage, a checkout page/step with a form (name, phone, address, city, payment method: Cash on delivery / card) with validation, and an order-confirmation screen with an order number. No real payments and no backend: say so clearly in the UI ("demo") and the README.
- Also: filter chips (All / Women / Men / Shirts / Trousers…), search, wishlist (heart), keyboard and screen-reader support, reduced-motion support, mobile (touch swipe, layout fits 360–430px, modal becomes a bottom sheet), loading screen, 60 FPS target, low-end fallback.
- Deploy: a GitHub Actions workflow that builds and deploys to **GitHub Pages** (set Vite `base` correctly), so there is a live link.
