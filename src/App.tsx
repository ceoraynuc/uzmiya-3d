import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { resetRail, rail, step, centerIndex } from './three/rail';
import { useStore, visibleProducts } from './store';
import { DemoNote, RailInfo, SrRail, TopBar } from './ui/Shop';
import { ProductModal } from './ui/ProductModal';
import { BagFly, CartDrawer } from './ui/Cart';
import { Checkout, Confirmation } from './ui/Checkout';

const Scene = lazy(() => import('./three/Scene'));

function Loader() {
  const ready = useStore((s) => s.ready);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setGone(true), 700);
    return () => clearTimeout(t);
  }, [ready]);
  if (gone) return null;
  return (
    <div className={'loader' + (ready ? ' done' : '')} role="status" aria-live="polite">
      <div className="loader-inner">
        <p className="loader-small">CONTEMPORARY</p>
        <p className="loader-brand">Uzmiya</p>
        <div className="loader-bar">
          <span />
        </div>
        <p className="loader-text">{ready ? 'Ready' : 'Hanging the collection…'}</p>
      </div>
    </div>
  );
}

function useStageInput(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let startX = 0;
    let startPos = 0;
    let lastX = 0;
    let lastT = 0;
    let vx = 0;
    let id: number | null = null;
    const pxPerItem = () => Math.max(70, Math.min(200, el.clientWidth * 0.14));
    const down = (e: PointerEvent) => {
      if (!enabled || e.button > 0) return;
      id = e.pointerId;
      startX = lastX = e.clientX;
      lastT = performance.now();
      startPos = rail.pos;
      vx = 0;
      rail.moved = 0;
      rail.dragging = true;
      rail.lastInput = performance.now();
    };
    const move = (e: PointerEvent) => {
      if (id !== e.pointerId || !rail.dragging) return;
      const dx = e.clientX - startX;
      rail.moved = Math.max(rail.moved, Math.abs(dx));
      if (rail.moved > 4 && !el.hasPointerCapture(e.pointerId)) el.setPointerCapture(e.pointerId);
      rail.pos = startPos - dx / pxPerItem();
      rail.target = rail.pos;
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      vx = vx * 0.6 + ((e.clientX - lastX) / dt) * 1000 * 0.4;
      lastX = e.clientX;
      lastT = now;
      rail.lastInput = now;
    };
    const up = (e: PointerEvent) => {
      if (id !== e.pointerId) return;
      id = null;
      rail.dragging = false;
      if (performance.now() - lastT > 120) vx = 0;
      const throwItems = Math.max(-6, Math.min(6, (-vx / pxPerItem()) * 0.28));
      rail.target = Math.round(rail.pos + throwItems);
      rail.lastInput = performance.now();
      setTimeout(() => (rail.moved = 0), 0);
    };
    let wheelTimer = 0;
    const wheel = (e: WheelEvent) => {
      if (!enabled) return;
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      rail.target += Math.max(-1.2, Math.min(1.2, d / 260));
      rail.lastInput = performance.now();
      clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => (rail.target = Math.round(rail.target)), 140);
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', wheel, { passive: false });
    return () => {
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', wheel);
    };
  }, [enabled]);
  return ref;
}

export default function App() {
  const filter = useStore((s) => s.filter);
  const search = useStore((s) => s.search);
  const wishlist = useStore((s) => s.wishlist);
  const view = useStore((s) => s.view);
  const modalId = useStore((s) => s.modalId);
  const cartOpen = useStore((s) => s.cartOpen);
  const openModal = useStore((s) => s.openModal);
  // wishlist only affects the list when the wishlist filter is active
  const wishKey = filter === 'wishlist' ? wishlist.join(',') : '';
  const products = useMemo(() => visibleProducts(filter, search, wishlist), [filter, search, wishKey]); // eslint-disable-line
  const ids = useMemo(() => products.map((p) => p.id), [products]);
  const shop = view === 'shop';
  const stageRef = useStageInput(shop && !modalId && !cartOpen);

  useEffect(() => {
    // keep the currently centred piece when the list changes, if it is still there
    const cur = useStore.getState().centerId;
    const i = cur ? ids.indexOf(cur) : -1;
    resetRail(ids.length);
    if (i > 0) {
      rail.pos = rail.target = i;
    }
    if (!ids.length) useStore.getState().setCenter(null);
  }, [ids]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useStore.getState();
      if (st.view !== 'shop' || st.modalId || st.cartOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    document.body.classList.toggle('page-mode', !shop);
    if (shop) window.scrollTo(0, 0);
  }, [shop]);

  return (
    <div className="app">
      <a className="skip-link" href="#rail-controls">
        Skip to product controls
      </a>
      <div
        className="stage"
        ref={stageRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="UZMIYA clothing rail. Use left and right arrow keys to browse, Enter to view the centred piece."
        onKeyDown={(e) => {
          if (e.key === 'Enter' && ids.length) openModal(ids[centerIndex()]);
        }}
        aria-hidden={!shop}
      >
        <Suspense fallback={null}><Scene products={products} paused={!shop} /></Suspense>
      </div>
      {shop && (
        <>
          <TopBar />
          <div id="rail-controls">
            <RailInfo empty={ids.length === 0} />
          </div>
          <SrRail ids={ids} />
          <DemoNote />
        </>
      )}
      {view === 'checkout' && <Checkout />}
      {view === 'confirmation' && <Confirmation />}
      <ProductModal />
      <CartDrawer />
      <BagFly />
      <Loader />
    </div>
  );
}
