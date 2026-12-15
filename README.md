# UZMIYA 3D Store

A one-screen 3D clothing-rail store for **UZMIYA**, a contemporary fashion label from Pakistan.
Garments hang on wooden hangers along a metal rail in a warm studio. Swipe or drag the rail, open a
piece, choose a size, add it to the bag and go through a demo checkout.

**Live:** https://ceoraynuc.github.io/uzmiya-3d/
(published from the `gh-pages` branch, see [Deploy](#deploy))

> **Frontend only.** There is no backend. The cart, wishlist and orders live in your browser
> (localStorage). Checkout is a clearly labelled demo: no order is sent and no payment is taken.

![Rail](media/desktop/01-rail.png)

## Features

- **3D rail** (Three.js via React Three Fiber): the centred piece faces you and is larger; the
  neighbours turn edge-on with perspective; garments sway when the rail moves; hanging wooden
  UZMIYA sign; soft floor shadows.
- **Browsing:** drag / touch swipe with inertia, mouse wheel / trackpad, ← → arrow keys,
  ‹ › buttons, click a side piece to bring it to the centre, auto-play with pause/play, 360° "3D"
  spin button.
- **Product modal:** front / side / back views (rendered from the 3D model), name, price, sizes
  XS–XXL, size guide, wishlist, **Add to bag** disabled until a size is chosen. On phones it becomes
  a bottom sheet.
- **Add-to-bag animation:** the piece drops into a paper UZMIYA bag that pops up and flies to the
  bag icon.
- **Cart drawer:** thumbnails, size, − qty +, remove, clear, subtotal, free-delivery note, Checkout.
  Full-screen on phones. Saved in localStorage.
- **Checkout (demo):** name, mobile (Pakistani format), optional email, address, city, payment
  (cash on delivery / card demo) with validation and error messages, order summary, then a
  confirmation screen with an order number (`UZ-YYMMDD-NNNN`).
- Category chips (All / Women / Men / Shirts / Polos & Jerseys / Knitwear / Trousers), search,
  wishlist (heart in the top bar filters to saved pieces), loading screen.
- **Accessibility:** keyboard navigation, focus rings, focus-trapped dialogs with Escape, ARIA
  labels, live announcements, a screen-reader product list, `prefers-reduced-motion` support.
- **Performance:** shared geometries per garment type, shared textures and materials, DPR cap and
  auto-downgrade, low-end mode (fewer garments rendered, no shadows). Force with `?quality=low` or
  `?quality=high`. `?autoplay=0` starts with auto-play paused.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173/uzmiya-3d/
npm run build    # type-check + production build into dist/
npm run preview  # serve the build
```

## Edit products

All products are in [`src/data/products.ts`](src/data/products.ts): name, gender, garment type
(`shirt`, `camp`, `polo`, `jersey`, `knitpolo`, `knit`, `trousers`, `sweatpants`), price in PKR,
colour, accent colour, print (`wordmark`, `script`, `lineart`, `truckart`, `crescent`, `number`,
`pinstripe`, `stripes`, `paisley`, `none`), fabric, description and sizes. Add or remove entries
and the rail, filters, search and checkout update automatically.

## Add real product photos

Without photos every product is a procedural 3D garment. To use real photos:

1. Cut the garment out on a transparent background (PNG or WebP, about 1000 px tall, on its
   hanger if possible). Make front, side and back images.
2. Put them in `public/products/`, e.g. `public/products/noor-front.png`.
3. Add `images` to the product (paths without a leading slash):

   ```ts
   images: {
     front: 'products/noor-front.png',
     side: 'products/noor-side.png',
     back: 'products/noor-back.png',
   },
   ```

The front image replaces the 3D model on the rail (as a cut-out plane on a hanger); all three are
used in the product modal, cart and checkout.

## Deploy

`.github/workflows/deploy.yml` builds on every push to `main` and publishes `dist/` to the
`gh-pages` branch. **One-time setup:** in the repo go to *Settings → Pages → Build and
deployment*, choose *Deploy from a branch*, branch **gh-pages**, folder **/ (root)**, and save.
The site then appears at https://ceoraynuc.github.io/uzmiya-3d/ (Vite `base` is `/uzmiya-3d/`).

## Tech

Vite · React 18 · TypeScript · Three.js · @react-three/fiber · @react-three/drei · Zustand · GSAP.
Fonts (Inter, Playfair Display) are bundled with npm; no runtime CDNs.

## Project structure

```
src/
  data/products.ts     product catalogue, filters, price formatting
  store.ts             Zustand store (cart, wishlist, orders persisted)
  three/               3D: Scene, procedural garments, textures, rail controller, snapshots
  ui/                  top bar, rail controls, product modal, cart, bag animation, checkout
media/                 screenshots (desktop, phone) and a screen recording of the full flow
```

Design reference: branch `docs/design-reference` (`DESIGN_BRIEF.md` and frames). The layout and
interactions follow that recording; all branding, prints and products are UZMIYA's own.

## Hosting
One-click git import on Vercel, Netlify, Railway, Wasmer or Render: see [HOSTING.md](HOSTING.md).
