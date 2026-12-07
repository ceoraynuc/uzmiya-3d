import { useEffect, useRef, useState } from 'react';
import { formatPKR, isBottom, productById, type Product } from '../data/products';
import { useStore } from '../store';
import { snapshot, type ViewName } from '../three/snapshot';
import { IconClose, IconHeart } from './icons';
import { useFocusTrap } from './useFocusTrap';

const VIEWS: ViewName[] = ['front', 'side', 'back'];

export function ProductModal() {
  const modalId = useStore((s) => s.modalId);
  const p = modalId ? productById(modalId) : undefined;
  if (!p) return null;
  return <ModalInner key={p.id} p={p} />;
}

function ModalInner({ p }: { p: Product }) {
  const close = useStore((s) => s.closeModal);
  const addToCart = useStore((s) => s.addToCart);
  const startFly = useStore((s) => s.startFly);
  const setSizeGuide = useStore((s) => s.setSizeGuide);
  const sizeGuide = useStore((s) => s.sizeGuide);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWish = useStore((s) => s.toggleWish);
  const [size, setSize] = useState<string | null>(null);
  const [view, setView] = useState<ViewName>('front');
  const [imgs, setImgs] = useState<Record<ViewName, string>>({ front: '', side: '', back: '' });
  const [added, setAdded] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const ref = useFocusTrap<HTMLDivElement>(!sizeGuide, close);

  useEffect(() => {
    // render views after the dialog has painted
    const t = setTimeout(() => {
      setImgs({ front: snapshot(p, 'front'), side: snapshot(p, 'side'), back: snapshot(p, 'back') });
    }, 16);
    return () => clearTimeout(t);
  }, [p]);

  const wished = wishlist.includes(p.id);

  const onAdd = () => {
    if (!size || busy) return;
    const r = imgRef.current?.getBoundingClientRect();
    addToCart(p.id, size);
    setBusy(true);
    startFly({
      productId: p.id,
      size,
      from: r ? { x: r.left, y: r.top, w: r.width, h: r.height } : { x: innerWidth / 2 - 100, y: innerHeight / 2 - 120, w: 200, h: 240 },
    });
    setAdded(`${p.name}, size ${size}, added to your bag`);
    setTimeout(() => setBusy(false), 1700);
  };

  return (
    <div className="overlay modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="pm-title"
        ref={ref}
      >
        <button className="close-btn" aria-label="Close" onClick={close}>
          <IconClose />
        </button>
        <div className="pm-media">
          <div className="pm-image">
            {imgs[view] ? (
              <img ref={imgRef} src={imgs[view]} alt={`${p.name}, ${view} view`} draggable={false} />
            ) : (
              <div className="pm-spinner" aria-label="Loading image" />
            )}
          </div>
          <div className="pm-thumbs" role="group" aria-label="Choose view">
            {VIEWS.map((v) => (
              <button
                key={v}
                className={'thumb' + (view === v ? ' active' : '')}
                aria-pressed={view === v}
                aria-label={`${v} view`}
                onClick={() => setView(v)}
              >
                {imgs[v] && <img src={imgs[v]} alt="" draggable={false} />}
              </button>
            ))}
          </div>
        </div>
        <div className="pm-info">
          <h2 id="pm-title">{p.name}</h2>
          <p className="pm-price">{formatPKR(p.price)}</p>
          <p className="pm-meta">
            {p.colorName} · {p.fabric} · {p.gender === 'women' ? 'Women' : 'Men'}
          </p>
          <p className="pm-desc">{p.description}</p>
          <div className="pm-size-head">
            <span id="size-label">Size</span>
            <button className="link" onClick={() => setSizeGuide(true)}>
              Size guide
            </button>
          </div>
          <div className="sizes" role="radiogroup" aria-labelledby="size-label">
            {p.sizes.map((s) => (
              <button
                key={s}
                role="radio"
                aria-checked={size === s}
                className={'size' + (size === s ? ' active' : '')}
                onClick={() => {
                  setSize(s);
                  setAdded(null);
                }}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="pm-spacer" />
          <button className="save-btn" aria-pressed={wished} onClick={() => toggleWish(p.id)}>
            <IconHeart filled={wished} width={15} height={15} /> {wished ? 'Saved to wishlist' : 'Save to wishlist'}
          </button>
          <button className="add-btn" disabled={!size || busy} onClick={onAdd} data-add-btn>
            {busy ? 'Added to bag ✓' : 'Add to bag'}
          </button>
          <p className="pm-help" aria-live="polite">
            {added ?? (size ? `Size ${size} selected` : 'Choose a size')}
          </p>
        </div>
      </div>
      {sizeGuide && <SizeGuide bottom={isBottom(p)} />}
    </div>
  );
}

const TOPS = [
  ['XS', '36', '26.5', '7.5'],
  ['S', '38', '27', '8'],
  ['M', '40', '28', '8.5'],
  ['L', '42', '29', '9'],
  ['XL', '44', '30', '9.5'],
  ['XXL', '46', '31', '10'],
];
const BOTTOMS = [
  ['XS', '26', '36', '29'],
  ['S', '28', '38', '29.5'],
  ['M', '30', '40', '30'],
  ['L', '32', '42', '30.5'],
  ['XL', '34', '44', '31'],
  ['XXL', '36', '46', '31.5'],
];

export function SizeGuide({ bottom }: { bottom: boolean }) {
  const setSizeGuide = useStore((s) => s.setSizeGuide);
  const close = () => setSizeGuide(false);
  const ref = useFocusTrap<HTMLDivElement>(true, close);
  const rows = bottom ? BOTTOMS : TOPS;
  const head = bottom ? ['Size', 'Waist', 'Hip', 'Inseam'] : ['Size', 'Chest', 'Length', 'Sleeve'];
  return (
    <div className="overlay sg-overlay" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="size-guide" role="dialog" aria-modal="true" aria-labelledby="sg-title" ref={ref}>
        <button className="close-btn" aria-label="Close size guide" onClick={close}>
          <IconClose />
        </button>
        <h2 id="sg-title">Size guide</h2>
        <p className="sg-sub">{bottom ? 'Trousers & sweatpants' : 'Shirts, polos & knitwear'} · garment measurements in inches</p>
        <table>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]}>
                {r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="sg-tip">Between sizes? UZMIYA cuts are relaxed — size down for a closer fit.</p>
      </div>
    </div>
  );
}
