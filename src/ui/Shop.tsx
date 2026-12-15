import { useEffect, useRef, useState } from 'react';
import { FILTERS, formatPKR, productById } from '../data/products';
import { cartTotals, useStore } from '../store';
import { centerIndex, rail, spin, step } from '../three/rail';
import { IconBag, IconClose, IconHeart, IconLeft, IconPause, IconPlay, IconRight, IconRotate, IconSearch } from './icons';

export function TopBar() {
  const filter = useStore((s) => s.filter);
  const setFilter = useStore((s) => s.setFilter);
  const search = useStore((s) => s.search);
  const setSearch = useStore((s) => s.setSearch);
  const wishlist = useStore((s) => s.wishlist);
  const cart = useStore((s) => s.cart);
  const bump = useStore((s) => s.cartBump);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const [searchOpen, setSearchOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const count = cartTotals(cart).count;
  const [bumping, setBumping] = useState(false);
  useEffect(() => {
    if (!bump) return;
    setBumping(true);
    const t = setTimeout(() => setBumping(false), 500);
    return () => clearTimeout(t);
  }, [bump]);
  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  return (
    <header className="topbar">
      <h1 className="sr-only">UZMIYA: contemporary fashion from Pakistan</h1>
      <nav className="chips" aria-label="Filter products">
        {FILTERS.filter((f) => f.id !== 'wishlist').map((f) => (
          <button
            key={f.id}
            className={'chip' + (filter === f.id ? ' active' : '')}
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
          >
            {f.label}
          </button>
        ))}
      </nav>
      <div className="actions">
        <form
          role="search"
          className={'search' + (searchOpen || search ? ' open' : '')}
          onSubmit={(e) => {
            e.preventDefault();
            inputRef.current?.blur();
          }}
        >
          <label htmlFor="search-input" className="sr-only">
            Search products
          </label>
          <input
            id="search-input"
            ref={inputRef}
            type="search"
            placeholder="Search shirts, knit, navy…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onBlur={() => !search && setSearchOpen(false)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setSearch('');
                setSearchOpen(false);
              }
            }}
          />
          {search ? (
            <button type="button" className="icon-btn" aria-label="Clear search" onClick={() => setSearch('')}>
              <IconClose />
            </button>
          ) : (
            <button type="button" className="icon-btn" aria-label="Search" onClick={() => setSearchOpen(true)}>
              <IconSearch />
            </button>
          )}
        </form>
        <button
          className={'icon-btn' + (filter === 'wishlist' ? ' on' : '')}
          aria-pressed={filter === 'wishlist'}
          aria-label={`Wishlist, ${wishlist.length} saved`}
          onClick={() => setFilter(filter === 'wishlist' ? 'all' : 'wishlist')}
        >
          <IconHeart filled={filter === 'wishlist'} />
          {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
        </button>
        <button
          className={'icon-btn cart-btn' + (bumping ? ' bump' : '')}
          data-cart-icon
          aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}
          onClick={() => setCartOpen(true)}
        >
          <IconBag />
          {count > 0 && <span className="badge">{count}</span>}
        </button>
      </div>
    </header>
  );
}

export function RailInfo({ empty }: { empty: boolean }) {
  const centerId = useStore((s) => s.centerId);
  const openModal = useStore((s) => s.openModal);
  const wishlist = useStore((s) => s.wishlist);
  const toggleWish = useStore((s) => s.toggleWish);
  const autoplay = useStore((s) => s.autoplay);
  const setAutoplay = useStore((s) => s.setAutoplay);
  const filter = useStore((s) => s.filter);
  const search = useStore((s) => s.search);
  const setFilter = useStore((s) => s.setFilter);
  const setSearch = useStore((s) => s.setSearch);
  const p = centerId ? productById(centerId) : undefined;
  const [key, setKey] = useState(0);
  useEffect(() => setKey((k) => k + 1), [centerId]);

  if (empty) {
    return (
      <div className="rail-info empty" role="status">
        <p className="ri-name">
          {filter === 'wishlist' && !search ? 'Your wishlist is empty' : 'No pieces match'}
        </p>
        <p className="ri-price">
          {filter === 'wishlist' && !search ? 'Tap the heart on any piece to save it.' : 'Try another search or filter.'}
        </p>
        <button
          className="pill"
          onClick={() => {
            setFilter('all');
            setSearch('');
          }}
        >
          Show all
        </button>
      </div>
    );
  }

  const wished = p ? wishlist.includes(p.id) : false;
  return (
    <>
      <div className="rail-info">
        <div className="ri-text" key={key}>
          <p className="ri-name">{p?.name ?? ' '}</p>
          <p className="ri-price">{p ? formatPKR(p.price) : ' '}</p>
        </div>
        <div className="ri-row">
          <button
            className="round-btn"
            aria-label={wished ? 'Remove from wishlist' : 'Save to wishlist'}
            aria-pressed={wished}
            onClick={() => p && toggleWish(p.id)}
          >
            <IconHeart filled={wished} width={15} height={15} />
          </button>
          <button className="round-btn" aria-label="Previous item" onClick={() => step(-1)}>
            <IconLeft width={15} height={15} />
          </button>
          <button
            className="pill"
            onClick={() => p && openModal(p.id)}
            aria-label={p ? `View ${p.name}` : 'View'}
            data-view-btn
          >
            View
          </button>
          <button className="round-btn" aria-label="Next item" onClick={() => step(1)}>
            <IconRight width={15} height={15} />
          </button>
          <button className="round-btn" aria-label="Rotate this piece 360 degrees" onClick={() => spin()}>
            <IconRotate width={17} height={17} />
          </button>
        </div>
      </div>
      <button
        className="round-btn autoplay-btn"
        aria-label={autoplay ? 'Pause auto-play' : 'Start auto-play'}
        aria-pressed={autoplay}
        onClick={() => {
          setAutoplay(!autoplay);
          rail.lastInput = performance.now();
        }}
      >
        {autoplay ? <IconPause width={15} height={15} /> : <IconPlay width={14} height={14} />}
      </button>
    </>
  );
}

/** Screen-reader friendly list of products on the rail + live announcements. */
export function SrRail({ ids }: { ids: string[] }) {
  const centerId = useStore((s) => s.centerId);
  const openModal = useStore((s) => s.openModal);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (!centerId) return;
    if (performance.now() - rail.lastInput > 2500) return; // don't announce auto-play
    const p = productById(centerId);
    const i = centerIndex();
    if (p) setMsg(`${i + 1} of ${ids.length}: ${p.name}, ${formatPKR(p.price)}`);
  }, [centerId, ids.length]);
  return (
    <>
      <div className="sr-only" aria-live="polite">
        {msg}
      </div>
      <ul className="sr-only" aria-label="All products on the rail">
        {ids.map((id) => {
          const p = productById(id)!;
          return (
            <li key={id}>
              <button onClick={() => openModal(id)}>
                {p.name}, {formatPKR(p.price)}
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export function DemoNote() {
  return (
    <p className="demo-note">
      <strong>Demo store</strong> · frontend only, no real payments
    </p>
  );
}
