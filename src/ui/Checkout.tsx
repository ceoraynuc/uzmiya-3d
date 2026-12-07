import { useEffect, useRef, useState, type FormEvent } from 'react';
import { formatPKR, productById } from '../data/products';
import { cartTotals, useStore, type CartLine } from '../store';
import { snapshot } from '../three/snapshot';
import { IconLeft } from './icons';

const CITIES = [
  'Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta',
  'Sialkot', 'Gujranwala', 'Hyderabad', 'Abbottabad', 'Bahawalpur', 'Sargodha', 'Other',
];

interface Form {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  payment: 'cod' | 'card';
  card: string;
  expiry: string;
  cvc: string;
}

type Errors = Partial<Record<keyof Form, string>>;

export function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 3) e.name = 'Please enter your full name.';
  const phone = f.phone.replace(/[\s-]/g, '');
  if (!/^(\+92|0092|0)3\d{9}$/.test(phone)) e.phone = 'Enter a Pakistani mobile number, e.g. 0300 1234567.';
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = 'This email address looks incomplete.';
  if (f.address.trim().length < 10) e.address = 'Please enter your full address (house, street, area).';
  if (!f.city) e.city = 'Please choose your city.';
  if (f.payment === 'card') {
    const digits = f.card.replace(/\s/g, '');
    if (!/^\d{16}$/.test(digits)) e.card = 'Card number must be 16 digits (demo only).';
    const m = /^(\d{2})\/(\d{2})$/.exec(f.expiry.trim());
    if (!m || +m[1] < 1 || +m[1] > 12) e.expiry = 'Use MM/YY.';
    if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = '3 or 4 digits.';
  }
  return e;
}

function Summary({ lines }: { lines: CartLine[] }) {
  const t = cartTotals(lines);
  return (
    <div className="summary">
      <h2>Order summary</h2>
      <ul>
        {lines.map((l) => {
          const p = productById(l.id);
          if (!p) return null;
          return (
            <li key={l.id + l.size}>
              <div className="line-img small">
                <img src={snapshot(p, 'front')} alt="" />
                <span className="qty-badge">{l.qty}</span>
              </div>
              <div className="s-info">
                <p>{p.name}</p>
                <p className="muted">Size {l.size}</p>
              </div>
              <p>{formatPKR(p.price * l.qty)}</p>
            </li>
          );
        })}
      </ul>
      <div className="s-row">
        <span>Subtotal</span>
        <span>{formatPKR(t.subtotal)}</span>
      </div>
      <div className="s-row">
        <span>Delivery</span>
        <span>{t.shipping ? formatPKR(t.shipping) : 'Free'}</span>
      </div>
      <div className="s-row total">
        <span>Total</span>
        <strong>{formatPKR(t.total)}</strong>
      </div>
    </div>
  );
}

export function Checkout() {
  const cart = useStore((s) => s.cart);
  const setView = useStore((s) => s.setView);
  const placeOrder = useStore((s) => s.placeOrder);
  const [f, setF] = useState<Form>({ name: '', phone: '', email: '', address: '', city: '', payment: 'cod', card: '', expiry: '', cvc: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [placing, setPlacing] = useState(false);
  const headRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headRef.current?.focus(), []);

  const upd = <K extends keyof Form>(k: K, v: Form[K]) => {
    const n = { ...f, [k]: v };
    setF(n);
    if (tried) setErrors(validate(n));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById('f-' + first)?.focus();
      return;
    }
    setPlacing(true);
    setTimeout(() => {
      placeOrder({ name: f.name.trim(), phone: f.phone.trim(), address: f.address.trim(), city: f.city, payment: f.payment });
    }, 700);
  };

  const field = (k: keyof Form, label: string, input: JSX.Element) => (
    <div className={'field' + (errors[k] ? ' invalid' : '')}>
      <label htmlFor={'f-' + k}>{label}</label>
      {input}
      {errors[k] && (
        <p className="err" id={'e-' + k} role="alert">
          {errors[k]}
        </p>
      )}
    </div>
  );
  const aria = (k: keyof Form) => ({
    id: 'f-' + k,
    'aria-invalid': !!errors[k],
    'aria-describedby': errors[k] ? 'e-' + k : undefined,
  });

  if (cart.length === 0) {
    return (
      <main className="page">
        <div className="page-inner narrow">
          <h1 ref={headRef} tabIndex={-1}>
            Checkout
          </h1>
          <p>Your bag is empty.</p>
          <button className="add-btn" onClick={() => setView('shop')}>
            Back to the rail
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="page" aria-labelledby="co-title">
      <div className="page-inner">
        <button className="back-link" onClick={() => setView('shop')}>
          <IconLeft width={15} height={15} /> Back to the rail
        </button>
        <h1 id="co-title" ref={headRef} tabIndex={-1}>
          Checkout
        </h1>
        <p className="demo-banner" role="note">
          <strong>Demo checkout.</strong> This store is a frontend demo — no order is sent and no payment is taken. Please
          don’t enter real card details.
        </p>
        <div className="co-grid">
          <form className="co-form" onSubmit={submit} noValidate>
            <fieldset>
              <legend>Delivery details</legend>
              {field('name', 'Full name', <input {...aria('name')} autoComplete="name" value={f.name} onChange={(e) => upd('name', e.target.value)} />)}
              {field(
                'phone',
                'Mobile number',
                <input {...aria('phone')} type="tel" inputMode="tel" autoComplete="tel" placeholder="0300 1234567" value={f.phone} onChange={(e) => upd('phone', e.target.value)} />,
              )}
              {field(
                'email',
                'Email (optional)',
                <input {...aria('email')} type="email" autoComplete="email" value={f.email} onChange={(e) => upd('email', e.target.value)} />,
              )}
              {field(
                'address',
                'Address',
                <textarea {...aria('address')} rows={2} autoComplete="street-address" placeholder="House, street, area" value={f.address} onChange={(e) => upd('address', e.target.value)} />,
              )}
              {field(
                'city',
                'City',
                <select {...aria('city')} value={f.city} onChange={(e) => upd('city', e.target.value)}>
                  <option value="">Choose city…</option>
                  {CITIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>,
              )}
            </fieldset>
            <fieldset>
              <legend>Payment</legend>
              <div className="pay-options">
                <label className={'pay' + (f.payment === 'cod' ? ' active' : '')}>
                  <input type="radio" name="payment" checked={f.payment === 'cod'} onChange={() => upd('payment', 'cod')} />
                  <span>
                    <strong>Cash on delivery</strong>
                    <small>Pay the rider when your order arrives</small>
                  </span>
                </label>
                <label className={'pay' + (f.payment === 'card' ? ' active' : '')}>
                  <input type="radio" name="payment" checked={f.payment === 'card'} onChange={() => upd('payment', 'card')} />
                  <span>
                    <strong>Debit / credit card</strong>
                    <small>Demo only — nothing is charged</small>
                  </span>
                </label>
              </div>
              {f.payment === 'card' && (
                <div className="card-fields">
                  {field(
                    'card',
                    'Card number (demo)',
                    <input
                      {...aria('card')}
                      inputMode="numeric"
                      autoComplete="off"
                      placeholder="4242 4242 4242 4242"
                      value={f.card}
                      onChange={(e) =>
                        upd(
                          'card',
                          e.target.value
                            .replace(/\D/g, '')
                            .slice(0, 16)
                            .replace(/(\d{4})(?=\d)/g, '$1 '),
                        )
                      }
                    />,
                  )}
                  <div className="two">
                    {field(
                      'expiry',
                      'Expiry',
                      <input
                        {...aria('expiry')}
                        inputMode="numeric"
                        autoComplete="off"
                        placeholder="MM/YY"
                        value={f.expiry}
                        onChange={(e) => {
                          const d = e.target.value.replace(/\D/g, '').slice(0, 4);
                          upd('expiry', d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d);
                        }}
                      />,
                    )}
                    {field(
                      'cvc',
                      'CVC',
                      <input {...aria('cvc')} inputMode="numeric" autoComplete="off" placeholder="123" value={f.cvc} onChange={(e) => upd('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))} />,
                    )}
                  </div>
                </div>
              )}
            </fieldset>
            {tried && Object.keys(errors).length > 0 && (
              <p className="form-error" role="alert">
                Please fix {Object.keys(errors).length} field{Object.keys(errors).length > 1 ? 's' : ''} above.
              </p>
            )}
            <button className="add-btn" type="submit" disabled={placing} data-place-order>
              {placing ? 'Placing order…' : `Place order · ${formatPKR(cartTotals(cart).total)}`}
            </button>
          </form>
          <Summary lines={cart} />
        </div>
      </div>
    </main>
  );
}

export function Confirmation() {
  const order = useStore((s) => s.lastOrder);
  const setView = useStore((s) => s.setView);
  const headRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headRef.current?.focus(), []);
  if (!order) {
    return (
      <main className="page">
        <div className="page-inner narrow">
          <h1>No recent order</h1>
          <button className="add-btn" onClick={() => setView('shop')}>
            Back to the rail
          </button>
        </div>
      </main>
    );
  }
  return (
    <main className="page" aria-labelledby="oc-title">
      <div className="page-inner narrow confirm">
        <div className="tick" aria-hidden="true">
          ✓
        </div>
        <h1 id="oc-title" ref={headRef} tabIndex={-1}>
          Thank you, {order.name.split(' ')[0]}!
        </h1>
        <p className="order-no">
          Order number <strong data-order-number>{order.number}</strong>
        </p>
        <p className="muted">
          {order.payment === 'cod' ? 'Cash on delivery' : 'Card (demo)'} · Delivery to {order.city} in 3–5 working days. We’ll
          call {order.phone} to confirm.
        </p>
        <p className="demo-banner" role="note">
          <strong>Demo order.</strong> Nothing was sent or charged — this confirmation only exists in your browser.
        </p>
        <Summary lines={order.lines} />
        <button className="add-btn" onClick={() => setView('shop')}>
          Continue shopping
        </button>
      </div>
    </main>
  );
}
