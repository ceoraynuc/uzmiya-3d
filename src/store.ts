import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { PRODUCTS, matchesFilter, matchesSearch, productById, type FilterId, type Product } from './data/products';

export interface CartLine {
  id: string;
  size: string;
  qty: number;
}

export interface Order {
  number: string;
  date: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  payment: 'cod' | 'card';
  lines: CartLine[];
  subtotal: number;
  shipping: number;
  total: number;
}

export type View = 'shop' | 'checkout' | 'confirmation';

export interface FlyRequest {
  productId: string;
  size: string;
  from: { x: number; y: number; w: number; h: number };
  key: number;
}

interface State {
  filter: FilterId;
  search: string;
  centerId: string | null;
  modalId: string | null;
  sizeGuide: boolean;
  cartOpen: boolean;
  view: View;
  autoplay: boolean;
  cart: CartLine[];
  wishlist: string[];
  lastOrder: Order | null;
  fly: FlyRequest | null;
  cartBump: number;
  ready: boolean;

  setFilter: (f: FilterId) => void;
  setSearch: (s: string) => void;
  setCenter: (id: string | null) => void;
  openModal: (id: string) => void;
  closeModal: () => void;
  setSizeGuide: (v: boolean) => void;
  setCartOpen: (v: boolean) => void;
  setView: (v: View) => void;
  setAutoplay: (v: boolean) => void;
  addToCart: (id: string, size: string) => void;
  setQty: (id: string, size: string, qty: number) => void;
  removeLine: (id: string, size: string) => void;
  clearCart: () => void;
  toggleWish: (id: string) => void;
  placeOrder: (o: Omit<Order, 'number' | 'date' | 'lines' | 'subtotal' | 'shipping' | 'total'>) => Order;
  startFly: (f: Omit<FlyRequest, 'key'>) => void;
  endFly: () => void;
  setReady: () => void;
}

export const SHIPPING_FLAT = 250;
export const FREE_SHIPPING_FROM = 10000;

export function cartTotals(cart: CartLine[]) {
  const subtotal = cart.reduce((s, l) => s + (productById(l.id)?.price ?? 0) * l.qty, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FLAT;
  return { subtotal, shipping, total: subtotal + shipping, count: cart.reduce((s, l) => s + l.qty, 0) };
}

const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
// ?autoplay=0 starts with auto-play paused (handy for demos and screenshots)
const autoplayParam = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('autoplay') : null;

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      filter: 'all',
      search: '',
      centerId: null,
      modalId: null,
      sizeGuide: false,
      cartOpen: false,
      view: 'shop',
      autoplay: autoplayParam === '0' ? false : !reducedMotion,
      cart: [],
      wishlist: [],
      lastOrder: null,
      fly: null,
      cartBump: 0,
      ready: false,

      setFilter: (filter) => set({ filter }),
      setSearch: (search) => set({ search }),
      setCenter: (centerId) => set({ centerId }),
      openModal: (modalId) => set({ modalId }),
      closeModal: () => set({ modalId: null }),
      setSizeGuide: (sizeGuide) => set({ sizeGuide }),
      setCartOpen: (cartOpen) => set({ cartOpen }),
      setView: (view) => set({ view }),
      setAutoplay: (autoplay) => set({ autoplay }),
      addToCart: (id, size) =>
        set((s) => {
          const i = s.cart.findIndex((l) => l.id === id && l.size === size);
          if (i >= 0) {
            const cart = s.cart.slice();
            cart[i] = { ...cart[i], qty: Math.min(cart[i].qty + 1, 10) };
            return { cart };
          }
          return { cart: [...s.cart, { id, size, qty: 1 }] };
        }),
      setQty: (id, size, qty) =>
        set((s) => ({
          cart: s.cart
            .map((l) => (l.id === id && l.size === size ? { ...l, qty: Math.max(0, Math.min(10, qty)) } : l))
            .filter((l) => l.qty > 0),
        })),
      removeLine: (id, size) => set((s) => ({ cart: s.cart.filter((l) => !(l.id === id && l.size === size)) })),
      clearCart: () => set({ cart: [] }),
      toggleWish: (id) =>
        set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((w) => w !== id) : [...s.wishlist, id] })),
      placeOrder: (o) => {
        const lines = get().cart;
        const t = cartTotals(lines);
        const d = new Date();
        const number =
          'UZ-' +
          d.getFullYear().toString().slice(2) +
          String(d.getMonth() + 1).padStart(2, '0') +
          String(d.getDate()).padStart(2, '0') +
          '-' +
          Math.floor(1000 + Math.random() * 9000);
        const order: Order = { ...o, number, date: d.toISOString(), lines, subtotal: t.subtotal, shipping: t.shipping, total: t.total };
        set({ lastOrder: order, cart: [], view: 'confirmation', cartOpen: false });
        return order;
      },
      startFly: (f) => set({ fly: { ...f, key: Date.now() } }),
      endFly: () => set((s) => ({ fly: null, cartBump: s.cartBump + 1 })),
      setReady: () => set({ ready: true }),
    }),
    {
      name: 'uzmiya-store-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ cart: s.cart, wishlist: s.wishlist, lastOrder: s.lastOrder }),
    },
  ),
);

export function visibleProducts(filter: FilterId, search: string, wishlist: string[]): Product[] {
  return PRODUCTS.filter((p) => matchesFilter(p, filter, wishlist) && matchesSearch(p, search));
}
