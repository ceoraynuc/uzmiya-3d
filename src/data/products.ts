/**
 * UZMIYA product catalogue.
 *
 * Every product is rendered as a procedural 3D garment (see src/three/garments.ts)
 * unless it has `images`. To use real product photos, add transparent PNG/WebP
 * cut-outs to `public/products/` and point to them here, e.g.
 *
 *   images: {
 *     front: 'products/noor-camp-front.png',
 *     side:  'products/noor-camp-side.png',
 *     back:  'products/noor-camp-back.png',
 *   },
 *
 * Paths are relative to the site root (no leading slash) so they work on GitHub
 * Pages under /uzmiya-3d/. The front image is shown on the rail; all three are used
 * in the product modal thumbnails.
 */

export type GarmentType =
  | 'shirt' // long-sleeve button shirt
  | 'camp' // short-sleeve camp-collar shirt
  | 'polo'
  | 'jersey'
  | 'knitpolo' // long-sleeve knit polo
  | 'knit' // crew-neck sweater
  | 'trousers'
  | 'sweatpants';

export type Gender = 'women' | 'men';

/** Simple original UZMIYA prints/details drawn on the fabric. */
export type PrintKind =
  | 'none'
  | 'wordmark' // small UZMIYA chest wordmark
  | 'script' // large script "Uzmiya" across the chest
  | 'lineart' // single-line face/flower drawing
  | 'truckart' // pattern inspired by Pakistani truck-art borders
  | 'crescent' // embroidered crescent + star motif
  | 'number' // jersey number
  | 'pinstripe'
  | 'stripes' // knit stripes
  | 'paisley';

export interface Product {
  id: string;
  name: string;
  gender: Gender;
  type: GarmentType;
  /** Price in Pakistani rupees */
  price: number;
  /** Main fabric colour */
  color: string;
  /** Trim / collar / print colour */
  accent: string;
  colorName: string;
  print: PrintKind;
  fabric: string;
  description: string;
  sizes: string[];
  images?: { front: string; side?: string; back?: string };
}

const ALL = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const PRODUCTS: Product[] = [
  {
    id: 'noor-camp-shirt',
    name: 'Noor Camp Shirt',
    gender: 'women',
    type: 'camp',
    price: 5900,
    color: '#ece4d4',
    accent: '#2a2a2a',
    colorName: 'Ecru',
    print: 'lineart',
    fabric: '100% cotton poplin',
    description: 'Relaxed camp-collar shirt with a hand-drawn single-line print on the back and chest.',
    sizes: ALL,
  },
  {
    id: 'truck-art-camp-shirt',
    name: 'Truck-Art Camp Shirt',
    gender: 'men',
    type: 'camp',
    price: 6500,
    color: '#1c1c1e',
    accent: '#e3b24a',
    colorName: 'Black',
    print: 'truckart',
    fabric: 'Viscose crepe',
    description: 'Boxy camp shirt with an original border print inspired by Pakistani truck art.',
    sizes: ALL,
  },
  {
    id: 'hira-wide-trousers',
    name: 'Hira Wide-Leg Trousers',
    gender: 'women',
    type: 'trousers',
    price: 4200,
    color: '#1a1a1c',
    accent: '#3a3a3c',
    colorName: 'Black',
    print: 'none',
    fabric: 'Crepe suiting',
    description: 'High-rise wide-leg trousers with a pressed crease and a soft drape.',
    sizes: ALL,
  },
  {
    id: 'utility-camp-shirt',
    name: 'Utility Camp Shirt',
    gender: 'men',
    type: 'camp',
    price: 5500,
    color: '#8d7b66',
    accent: '#2b241c',
    colorName: 'Khaki',
    print: 'wordmark',
    fabric: 'Cotton twill',
    description: 'Camp shirt in washed twill with a patch pocket and a small woven label.',
    sizes: ALL,
  },
  {
    id: 'mehr-linen-shirt',
    name: 'Mehr Linen Shirt',
    gender: 'women',
    type: 'shirt',
    price: 4500,
    color: '#f4f1ea',
    accent: '#9c7b55',
    colorName: 'White',
    print: 'crescent',
    fabric: 'Linen blend',
    description: 'Easy long-sleeve linen shirt with a small embroidered crescent at the chest.',
    sizes: ALL,
  },
  {
    id: 'lahore-jersey',
    name: 'Lahore 92 Jersey',
    gender: 'men',
    type: 'jersey',
    price: 5400,
    color: '#f1ede4',
    accent: '#1b1b1d',
    colorName: 'Cream / Black',
    print: 'number',
    fabric: 'Recycled mesh',
    description: 'Retro football jersey with a V-neck, piped seams and a printed 92.',
    sizes: ALL,
  },
  {
    id: 'rida-sweatpants',
    name: 'Rida Lounge Sweatpants',
    gender: 'women',
    type: 'sweatpants',
    price: 3800,
    color: '#b7b1a6',
    accent: '#ece8df',
    colorName: 'Stone',
    print: 'none',
    fabric: 'Brushed fleece',
    description: 'Straight-leg sweatpants with a drawstring waist and soft brushed fleece.',
    sizes: ALL,
  },
  {
    id: 'studio-polo',
    name: 'Studio Polo',
    gender: 'men',
    type: 'polo',
    price: 4800,
    color: '#1f2a44',
    accent: '#f1ede4',
    colorName: 'Navy',
    print: 'script',
    fabric: 'Cotton piqué',
    description: 'Oversized piqué polo with a big UZMIYA script across the chest.',
    sizes: ALL,
  },
  {
    id: 'saba-knit-polo',
    name: 'Saba Knit Polo',
    gender: 'women',
    type: 'knitpolo',
    price: 6800,
    color: '#cdb89a',
    accent: '#f3ede1',
    colorName: 'Sand',
    print: 'none',
    fabric: 'Cotton-wool knit',
    description: 'Long-sleeve knit polo with a contrast collar and ribbed cuffs.',
    sizes: ALL,
  },
  {
    id: 'pinstripe-trousers',
    name: 'Pinstripe Trousers',
    gender: 'men',
    type: 'trousers',
    price: 5200,
    color: '#3a3532',
    accent: '#8a837c',
    colorName: 'Charcoal',
    print: 'pinstripe',
    fabric: 'Wool blend',
    description: 'Pleated pinstripe trousers with a relaxed straight leg.',
    sizes: ALL,
  },
  {
    id: 'ayla-jersey',
    name: 'Ayla Jersey Tee',
    gender: 'women',
    type: 'jersey',
    price: 4900,
    color: '#26324f',
    accent: '#f1ede4',
    colorName: 'Navy / Cream',
    print: 'wordmark',
    fabric: 'Technical jersey',
    description: 'Cropped-fit jersey tee with cream piping and a chest wordmark.',
    sizes: ALL,
  },
  {
    id: 'race-knit-polo',
    name: 'Ribbed Knit Polo',
    gender: 'men',
    type: 'knitpolo',
    price: 7500,
    color: '#141416',
    accent: '#f4f1ea',
    colorName: 'Black',
    print: 'stripes',
    fabric: 'Merino blend',
    description: 'Ribbed long-sleeve knit polo with a white tipped collar.',
    sizes: ALL,
  },
  {
    id: 'inaya-knit',
    name: 'Inaya Crew Knit',
    gender: 'women',
    type: 'knit',
    price: 7200,
    color: '#6b4f3a',
    accent: '#d9c6a8',
    colorName: 'Walnut',
    print: 'paisley',
    fabric: 'Lambswool',
    description: 'Soft crew-neck sweater with a small knitted paisley motif.',
    sizes: ALL,
  },
  {
    id: 'stone-sweatpants',
    name: 'Stone Sweatpants',
    gender: 'men',
    type: 'sweatpants',
    price: 3900,
    color: '#8f8a7e',
    accent: '#d8d3c8',
    colorName: 'Olive Stone',
    print: 'none',
    fabric: 'Loopback cotton',
    description: 'Relaxed sweatpants with an elastic cuff and drawcord.',
    sizes: ALL,
  },
  {
    id: 'oxford-shirt',
    name: 'Oxford Shirt',
    gender: 'men',
    type: 'shirt',
    price: 4600,
    color: '#b9c8da',
    accent: '#f6f6f6',
    colorName: 'Sky',
    print: 'none',
    fabric: 'Cotton oxford',
    description: 'Everyday button-down oxford shirt with a relaxed fit.',
    sizes: ALL,
  },
  {
    id: 'chino-trousers',
    name: 'Pleated Chinos',
    gender: 'men',
    type: 'trousers',
    price: 4400,
    color: '#c7b494',
    accent: '#8f7d60',
    colorName: 'Beige',
    print: 'none',
    fabric: 'Cotton gabardine',
    description: 'Single-pleat chinos with a tapered leg.',
    sizes: ALL,
  },
  {
    id: 'zoya-polo',
    name: 'Zoya Piqué Polo',
    gender: 'women',
    type: 'polo',
    price: 4300,
    color: '#ebe6dc',
    accent: '#6b4f3a',
    colorName: 'Cream',
    print: 'crescent',
    fabric: 'Cotton piqué',
    description: 'Boxy short-sleeve polo with a tonal embroidered crescent.',
    sizes: ALL,
  },
  {
    id: 'grey-knit',
    name: 'Ash Crew Knit',
    gender: 'men',
    type: 'knit',
    price: 6900,
    color: '#7d7c7a',
    accent: '#f0ede6',
    colorName: 'Ash',
    print: 'stripes',
    fabric: 'Cotton cable knit',
    description: 'Heavy crew knit with two chest stripes.',
    sizes: ALL,
  },
];

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'women', label: 'Women' },
  { id: 'men', label: 'Men' },
  { id: 'shirts', label: 'Shirts' },
  { id: 'polos', label: 'Polos & Jerseys' },
  { id: 'knitwear', label: 'Knitwear' },
  { id: 'trousers', label: 'Trousers' },
  { id: 'wishlist', label: 'Wishlist' },
] as const;

export type FilterId = (typeof FILTERS)[number]['id'];

export function matchesFilter(p: Product, f: FilterId, wishlist: string[]): boolean {
  switch (f) {
    case 'all':
      return true;
    case 'women':
    case 'men':
      return p.gender === f;
    case 'shirts':
      return p.type === 'shirt' || p.type === 'camp';
    case 'polos':
      return p.type === 'polo' || p.type === 'jersey' || p.type === 'knitpolo';
    case 'knitwear':
      return p.type === 'knit' || p.type === 'knitpolo';
    case 'trousers':
      return p.type === 'trousers' || p.type === 'sweatpants';
    case 'wishlist':
      return wishlist.includes(p.id);
  }
}

export function matchesSearch(p: Product, q: string): boolean {
  const s = q.trim().toLowerCase();
  if (!s) return true;
  const hay = `${p.name} ${p.gender} ${p.type} ${p.colorName} ${p.fabric} ${p.description}`.toLowerCase();
  return s.split(/\s+/).every((w) => hay.includes(w));
}

export const isBottom = (p: Product) => p.type === 'trousers' || p.type === 'sweatpants';

export function formatPKR(n: number): string {
  return 'Rs ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
