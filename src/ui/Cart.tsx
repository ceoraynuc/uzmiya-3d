import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatPKR, productById } from '../data/products';
import { prefersReducedMotion } from '../lib/quality';
import { FREE_SHIPPING_FROM, cartTotals, useStore } from '../store';
import { snapshot } from '../three/snapshot';
import { IconClose, IconHanger, PaperBag } from './icons';
import { useFocusTrap } from './useFocusTrap';

export function CartDrawer() {
  const open = useStore((s) => s.cartOpen);
  const setOpen = useStore((s) => s.setCartOpen);
  const [render, setRender] = useState(open);
  useEffect(() => {
    if (open) setRender(true);
    else {
      const t = setTimeout(() => setRender(false), 320);
      return () => clearTimeout(t);
    }
  }, [open]);
  if (!render) return null;
  return <DrawerInner open={open} close={() => setOpen(false)} />;
}

function DrawerInner({ open, close }: { open: boolean; close: () => void }) {
  const cart = useStore((s) => s.cart);
  const setQty = useStore((s) => s.setQty);
  const removeLine = useStore((s) => s.removeLine);
  const clearCart = useStore((s) => s.clearCart);
  const setView = useStore((s) => s.setView);
  const ref = useFocusTrap<HTMLElement>(open, close);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const r = requestAnimationFrame(() => setShown(open));
    return () => cancelAnimationFrame(r);
  }, [open]);
  const t = cartTotals(cart);

  return (
    <div className={'overlay drawer-overlay' + (shown ? ' in' : '')} onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <aside className={'drawer' + (shown ? ' in' : '')} role="dialog" aria-modal="true" aria-labelledby="bag-title" ref={ref}>
        <div className="drawer-head">
          <span className="drawer-brand">
            <IconHanger width={20} height={20} /> <span className="brand-script">Uzmiya</span>
          </span>
          <h2 id="bag-title" className="drawer-title">
            Bag {t.count > 0 && <span>({t.count})</span>}
          </h2>
          <button className="close-btn static" aria-label="Close bag" onClick={close}>
            <IconClose />
          </button>
        </div>
        {cart.length === 0 ? (
          <div className="drawer-empty">
            <p>Your bag is empty.</p>
            <button className="pill" onClick={close}>
              Browse the rail
            </button>
          </div>
        ) : (
          <ul className="lines">
            {cart.map((l) => {
              const p = productById(l.id);
              if (!p) return null;
              return (
                <li key={l.id + l.size} className="line">
                  <div className="line-img">
                    <img src={snapshot(p, 'front')} alt="" />
                  </div>
                  <div className="line-info">
                    <p className="line-name">{p.name}</p>
                    <p className="line-size">Size {l.size}</p>
                    <div className="qty" role="group" aria-label={`Quantity for ${p.name}`}>
                      <button aria-label="Decrease quantity" onClick={() => setQty(l.id, l.size, l.qty - 1)}>
                        −
                      </button>
                      <span aria-live="polite">{l.qty}</span>
                      <button aria-label="Increase quantity" disabled={l.qty >= 10} onClick={() => setQty(l.id, l.size, l.qty + 1)}>
                        +
                      </button>
                    </div>
                  </div>
                  <div className="line-right">
                    <p className="line-price">{formatPKR(p.price * l.qty)}</p>
                    <button className="link small" onClick={() => removeLine(l.id, l.size)} aria-label={`Remove ${p.name} size ${l.size}`}>
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {cart.length > 0 && (
          <div className="drawer-foot">
            <div className="row">
              <button className="link small" onClick={clearCart}>
                Clear bag
              </button>
            </div>
            <div className="row total">
              <span>Subtotal</span>
              <strong>{formatPKR(t.subtotal)}</strong>
            </div>
            <p className="ship-note">
              {t.subtotal >= FREE_SHIPPING_FROM
                ? 'Free delivery across Pakistan'
                : `Free delivery over ${formatPKR(FREE_SHIPPING_FROM)}`}
            </p>
            <button
              className="add-btn"
              onClick={() => {
                close();
                setView('checkout');
              }}
            >
              Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

/** The add-to-bag animation: item flies into a paper bag, which flies to the cart icon. */
export function BagFly() {
  const fly = useStore((s) => s.fly);
  const endFly = useStore((s) => s.endFly);
  const itemRef = useRef<HTMLImageElement>(null);
  const bagRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!fly) return;
    const p = productById(fly.productId);
    const item = itemRef.current;
    const bag = bagRef.current;
    if (!p || !item || !bag) {
      endFly();
      return;
    }
    if (prefersReducedMotion()) {
      const tl = gsap.timeline({ onComplete: endFly });
      tl.fromTo(bag, { opacity: 0 }, { opacity: 1, duration: 0.2 }).to(bag, { opacity: 0, duration: 0.2, delay: 0.5 });
      gsap.set(item, { opacity: 0 });
      return () => {
        tl.kill();
      };
    }
    const f = fly.from;
    const modal = document.querySelector('.modal')?.getBoundingClientRect();
    const bagW = Math.min(130, innerWidth * 0.3);
    const bagH = bagW * 1.18;
    // bag sits over the middle of the modal (like the reference), or screen centre
    const bx = modal ? (innerWidth < 700 ? modal.left + modal.width / 2 : modal.left + modal.width * 0.5) - bagW / 2 : innerWidth / 2 - bagW / 2;
    const by = modal ? (innerWidth < 700 ? modal.top + 40 : modal.top + modal.height * 0.42) : innerHeight / 2 - bagH / 2;
    const cart = document.querySelector('[data-cart-icon]')?.getBoundingClientRect();
    const cx = cart ? cart.left + cart.width / 2 : innerWidth - 30;
    const cy = cart ? cart.top + cart.height / 2 : 30;

    gsap.set(bag, { x: bx, y: by, width: bagW, height: bagH, scale: 0.2, opacity: 0, transformOrigin: '50% 100%' });
    gsap.set(item, { x: f.x, y: f.y, width: f.w, height: f.h, opacity: 1, scale: 1, transformOrigin: '50% 50%' });
    const smallW = bagW * 0.7;
    const smallH = (f.h / f.w) * smallW;
    const tl = gsap.timeline({ onComplete: endFly });
    tl.to(bag, { scale: 1, opacity: 1, duration: 0.38, ease: 'back.out(1.8)' }, 0)
      .to(item, { x: bx + (bagW - smallW) / 2, y: by - smallH * 0.85, width: smallW, height: smallH, duration: 0.5, ease: 'power2.inOut' }, 0.05)
      .to(item, { y: by + bagH * 0.25, duration: 0.32, ease: 'power2.in' }, 0.6)
      .to(item, { opacity: 0, duration: 0.08 }, 0.86)
      .to(bag, { scaleY: 0.9, scaleX: 1.06, duration: 0.1, ease: 'power1.out' }, 0.86)
      .to(bag, { scaleY: 1, scaleX: 1, duration: 0.18, ease: 'back.out(2)' }, 0.96)
      .to(bag, { x: cx - bagW / 2, y: cy - bagH / 2, scale: 0.16, duration: 0.6, ease: 'power2.in' }, 1.25)
      .to(bag, { opacity: 0, duration: 0.15 }, 1.75);
    return () => {
      tl.kill();
    };
  }, [fly, endFly]);

  if (!fly) return null;
  const p = productById(fly.productId);
  return (
    <div className="fly-layer" aria-hidden="true">
      {p && <img ref={itemRef} className="fly-item" src={snapshot(p, 'front')} alt="" />}
      <div ref={bagRef} className="fly-bag">
        <PaperBag size={130} />
      </div>
    </div>
  );
}
