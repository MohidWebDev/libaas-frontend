import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { clearAuth } from '../services/auth';
import api from '../services/api';

function formatPrice(amount) {
  return `PKR ${Number(amount).toLocaleString('en-PK')}`;
}

function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [], giftNote: '', subtotal: 0, itemCount: 0 });
  const [customer, setCustomer] = useState(null);
  const [giftNote, setGiftNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [status, setStatus] = useState('');
  const [privilegeCode, setPrivilegeCode] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/cart')
      .then(({ data }) => {
        if (!active) return;
        setCart(data.cart);
        setGiftNote(data.cart.giftNote || '');
        setCustomer(data.customer);
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/cart' } } });
          return;
        }
        setStatus(error.response?.data?.message || 'Unable to load your shopping bag. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  async function updateItem(itemId, action, quantity) {
    setUpdating(true);
    setStatus('');
    try {
      if (action === 'remove') {
        await api.delete(`/cart/items/${encodeURIComponent(itemId)}`);
        setCart((current) => {
          const items = current.items.filter((item) => item.id !== itemId);
          const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
          const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
          return { ...current, items, subtotal, itemCount };
        });
      } else {
        await api.patch(`/cart/items/${encodeURIComponent(itemId)}`, { quantity });
        setCart((current) => {
          const items = current.items.map((item) => (
            item.id === itemId ? { ...item, quantity } : item
          ));
          const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
          const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
          return { ...current, items, subtotal, itemCount };
        });
      }
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: '/cart' } } });
        return;
      }
      setStatus(error.response?.data?.message || 'Unable to update your bag. Please try again.');
    } finally {
      setUpdating(false);
    }
  }

  async function saveGiftNote() {
    if (giftNote === cart.giftNote) return;
    try {
      await api.patch('/cart', { giftNote });
      setCart((current) => ({ ...current, giftNote }));
      setStatus('Your atelier note has been saved.');
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: '/cart' } } });
        return;
      }
      setStatus(error.response?.data?.message || 'Unable to save your note. Please try again.');
    }
  }

  function applyPrivilegeCode(event) {
    event.preventDefault();
    setStatus(privilegeCode.trim()
      ? 'Atelier privilege codes are not available yet.'
      : 'Enter an atelier privilege code first.');
  }

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 pb-8 pt-10 lg:px-page-margin">
          <div className="flex flex-col justify-between gap-6 border-b border-light-outline-variant pb-8 md:flex-row md:items-end">
            <div className="flex flex-col gap-3">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                <Link to="/" className="transition-colors hover:text-light-primary">Home</Link>
                <span className="text-accent" aria-hidden="true">/</span>
                <span className="text-light-primary">Shopping Bag</span>
              </nav>
              <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">Your Shopping Bag</h1>
            </div>
            {customer && (
              <div className="flex items-center justify-between gap-6 rounded-sm bg-sand-beige px-5 py-3.5 sm:justify-end">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Client Profile</span>
                  <span className="font-body text-body-md text-light-on-surface">
                    {customer.name}{customer.atelier ? ` · ${customer.atelier.charAt(0).toUpperCase()}${customer.atelier.slice(1)} Atelier` : ''}
                  </span>
                </div>
                <Link to="/login" className="shrink-0 border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary transition-opacity hover:opacity-80">Switch</Link>
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-page-margin lg:pb-section">
          {status && <p role="status" className="mb-6 rounded-sm border border-light-outline-variant bg-ivory px-5 py-3 font-body text-body-md text-light-primary">{status}</p>}
          {loading ? (
            <p className="py-16 text-center font-body text-body-md text-light-on-surface-variant">Loading your shopping bag...</p>
          ) : (
            <div className="grid items-start grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col gap-8 lg:col-span-7">
                {cart.items.length ? (
                  <div className="divide-y divide-light-outline-variant rounded-sm border border-light-outline-variant bg-ivory px-6 sm:px-8">
                    {cart.items.map((item) => (
                      <article key={item.id} className="flex flex-col gap-6 py-7 sm:flex-row">
                        <Link to={`/collections/${item.productId}`} className="aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-sm bg-sand-beige sm:w-32">
                          <img src={item.image} alt={item.alt || item.name} className="h-full w-full object-cover" />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between gap-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex flex-col gap-1">
                              <Link to={`/collections/${item.productId}`} className="font-headline text-title-lg text-light-on-surface transition-colors hover:text-light-primary">{item.name}</Link>
                              <p className="font-body text-body-md text-light-on-surface-variant">{item.color} · Size {item.size}</p>
                              {item.note && <p className="font-body text-body-md text-light-on-surface-variant">{item.note}</p>}
                            </div>
                            <span className="shrink-0 font-body text-body-lg tabular-nums text-light-primary">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                          <div className="flex items-center justify-between gap-4 pt-1">
                            <div className="inline-flex items-center rounded-sm border border-light-outline-variant bg-light-surface">
                              <button type="button" aria-label={`Decrease ${item.name} quantity`} disabled={updating || item.quantity <= 1} onClick={() => updateItem(item.id, 'quantity', item.quantity - 1)} className="inline-flex h-9 w-9 items-center justify-center text-light-on-surface transition-colors hover:bg-sage-green disabled:cursor-not-allowed disabled:opacity-40">
                                <span className="material-symbols-outlined text-body-md" aria-hidden="true">remove</span>
                              </button>
                              <span className="w-9 text-center font-body text-body-md tabular-nums text-light-on-surface">{item.quantity}</span>
                              <button type="button" aria-label={`Increase ${item.name} quantity`} disabled={updating || item.quantity >= 99} onClick={() => updateItem(item.id, 'quantity', item.quantity + 1)} className="inline-flex h-9 w-9 items-center justify-center text-light-on-surface transition-colors hover:bg-sage-green disabled:cursor-not-allowed disabled:opacity-40">
                                <span className="material-symbols-outlined text-body-md" aria-hidden="true">add</span>
                              </button>
                            </div>
                            <button type="button" disabled={updating} onClick={() => updateItem(item.id, 'remove')} className="border-b border-light-outline-variant pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:border-accent hover:text-light-primary disabled:opacity-50">Remove</button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4 rounded-sm border border-light-outline-variant bg-ivory p-10 text-center">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Your Shopping Bag is Empty</h2>
                    <p className="max-w-md font-body text-body-md text-light-on-surface-variant">Explore our seasonal pastel capsules to select silhouettes for your wardrobe.</p>
                    <Link to="/collections" className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">Browse Collections</Link>
                  </div>
                )}

                <div className="flex flex-col gap-3 rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                  <label htmlFor="gift-note" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Complimentary Atelier Note</label>
                  <textarea id="gift-note" rows="2" maxLength="500" value={giftNote} onChange={(event) => setGiftNote(event.target.value)} onBlur={saveGiftNote} placeholder="Add a personal message to be inscribed on cotton-rag stationery..." className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                </div>
              </div>

              <aside className="flex flex-col gap-6 lg:sticky lg:top-28 lg:col-span-5">
                <div className="flex flex-col gap-6 rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Summary</h2>
                    <span className="font-body text-body-md tabular-nums text-light-on-surface-variant">{cart.itemCount} {cart.itemCount === 1 ? 'Silhouette' : 'Silhouettes'}</span>
                  </div>

                  <div className="flex flex-col gap-2 rounded-sm bg-soft-lavender p-5">
                    <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Saved Delivery Address</span>
                    <p className="font-body text-body-md text-light-on-surface">
                      {customer?.name && <>{customer.name}<br /></>}
                      No saved delivery address yet. Add one during checkout.
                    </p>
                  </div>

                  <form className="flex items-stretch gap-2" onSubmit={applyPrivilegeCode}>
                    <label htmlFor="privilege-code" className="sr-only">Atelier privilege code</label>
                    <input id="privilege-code" type="text" value={privilegeCode} onChange={(event) => setPrivilegeCode(event.target.value)} placeholder="Atelier privilege code" className="min-w-0 flex-1 rounded-sm border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                    <button type="submit" className="rounded-sm border border-light-primary px-5 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-primary transition-colors hover:bg-sage-green">Apply</button>
                  </form>

                  <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-5 font-body text-body-md">
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Subtotal</span><span className="tabular-nums text-light-on-surface">{formatPrice(cart.subtotal)}</span></div>
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Atelier Tailoring</span><span className="text-light-primary">Complimentary</span></div>
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Courier Delivery</span><span className="text-light-primary">Complimentary</span></div>
                    <div className="mt-1 flex items-baseline justify-between border-t border-light-outline-variant pt-4">
                      <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Estimated Total</span>
                      <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{formatPrice(cart.subtotal)}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 pt-1">
                    {cart.items.length ? (
                      <Link to="/checkout" className="inline-flex w-full items-center justify-center rounded-sm bg-light-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">Proceed to Checkout</Link>
                    ) : (
                      <button type="button" disabled className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-sm bg-light-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest text-light-on-primary opacity-50">Proceed to Checkout</button>
                    )}
                    <Link to="/collections" className="inline-flex w-full items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors hover:bg-sage-green">Continue Shopping</Link>
                  </div>

                  <div className="flex items-start gap-3 border-t border-light-outline-variant pt-4">
                    <svg className="mt-0.5 h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
                    <p className="font-body text-body-md text-pretty text-light-on-surface-variant">Each garment arrives pressed in an unbleached muslin bag within 7 to 10 working days.</p>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default Cart;
