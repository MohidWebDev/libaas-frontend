import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BrandMark from '../components/BrandMark';
import { clearAuth } from '../services/auth';
import api from '../services/api';

const emptyAddress = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  postalCode: '',
};

function formatPrice(amount) {
  return `PKR ${Number(amount).toLocaleString('en-PK')}`;
}

function Checkout() {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [], giftNote: '', subtotal: 0, itemCount: 0 });
  const [customer, setCustomer] = useState(null);
  const [address, setAddress] = useState(emptyAddress);
  const [deliveryMethod, setDeliveryMethod] = useState('courier');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  const selectedPaymentMethod = cart.subtotal > 100000 && paymentMethod === 'cod'
    ? 'bank_transfer'
    : paymentMethod;

  useEffect(() => {
    let active = true;

    api.get('/cart')
      .then(({ data }) => {
        if (!active) return;
        setCart(data.cart);
        setCustomer(data.customer);
        setAddress((current) => ({ ...current, fullName: data.customer?.name || '' }));
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/checkout' } } });
          return;
        }
        setStatus(error.response?.data?.message || 'Unable to load your order. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  function updateAddress(event) {
    const { name, value } = event.target;
    setAddress((current) => ({ ...current, [name]: value }));
  }

  async function placeOrder(event) {
    event.preventDefault();
    setStatus('');
    if (!cart.items.length) {
      setStatus('Your shopping bag is empty.');
      return;
    }
    if (deliveryMethod === 'atelier' && address.city !== 'Lahore') {
      setStatus('Atelier collection is available at our Lahore atelier only.');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', { address, deliveryMethod, paymentMethod: selectedPaymentMethod });
      setOrder(data.order);
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: '/checkout' } } });
        return;
      }
      setStatus(error.response?.data?.message || 'Unable to place your order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <header className="border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto grid h-20 max-w-7xl grid-cols-3 items-center px-6 lg:px-page-margin">
          <div className="flex items-center">
            <Link to="/cart" className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">arrow_back</span>
              <span className="hidden sm:inline">Return to Bag</span>
            </Link>
          </div>
          <div className="flex justify-center"><Link to="/" aria-label="Libaas home"><BrandMark compact /></Link></div>
          <div className="flex justify-end font-body text-body-md text-light-on-surface-variant">{customer?.name || ''}</div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 pb-8 pt-10 lg:px-page-margin">
          <div className="flex flex-col gap-3 border-b border-light-outline-variant pb-6">
            <div className="flex items-center gap-3">
              <span className="h-px w-6 bg-accent" aria-hidden="true"></span>
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Checkout</span>
            </div>
            <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">Checkout</h1>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-page-margin lg:pb-section">
          {status && <p role="alert" className="mb-6 rounded-sm border border-light-outline-variant bg-ivory px-5 py-3 font-body text-body-md text-light-error">{status}</p>}
          {loading ? (
            <p className="py-16 text-center font-body text-body-md text-light-on-surface-variant">Loading checkout...</p>
          ) : order ? (
            <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 border border-light-outline-variant bg-ivory p-8 text-center sm:p-12">
              <span className="material-symbols-outlined text-4xl text-light-primary" aria-hidden="true">check_circle</span>
              <div className="flex flex-col gap-3">
                <p className="font-label text-label-sm uppercase tracking-widest text-light-primary">Order placed</p>
                <h2 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Thank you, {order.address.fullName}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">Your reference is <strong className="font-medium text-light-on-surface">{order.reference}</strong>.</p>
              </div>
              <div className="w-full rounded-sm bg-soft-lavender p-5 text-left">
                <p className="font-body text-body-md text-light-on-surface">
                  {order.paymentMethod === 'cod'
                    ? 'Payment is due to the courier on delivery.'
                      : 'Payment is pending. Bank transfer instructions are not configured in the app yet; arrange payment directly with Libaas.'}
                </p>
                <p className="mt-2 font-body text-body-md text-light-on-surface-variant">Order total: {formatPrice(order.total)}</p>
              </div>
              <div className="flex w-full flex-col gap-3 sm:flex-row">
                <Link to="/collections" className="inline-flex flex-1 items-center justify-center rounded-sm bg-light-primary px-6 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">Continue Shopping</Link>
                <Link to="/" className="inline-flex flex-1 items-center justify-center rounded-sm border border-light-primary px-6 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors hover:bg-sage-green">Return Home</Link>
              </div>
            </div>
          ) : cart.items.length === 0 ? (
            <div className="flex flex-col items-center gap-4 border border-light-outline-variant bg-ivory p-10 text-center">
              <h2 className="font-headline text-headline-md text-light-on-surface">Your Shopping Bag is Empty</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">Add a silhouette to your bag before continuing to checkout.</p>
              <Link to="/collections" className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">Browse Collections</Link>
            </div>
          ) : (
            <form onSubmit={placeOrder} className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="flex flex-col gap-8 lg:col-span-7">
                <section aria-labelledby="address-heading" className="flex flex-col gap-5 border border-light-outline-variant bg-ivory p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <h2 id="address-heading" className="font-headline text-headline-md text-light-on-surface">Delivery Address</h2>
                    <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Required</span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">Enter the address for this order. Address details are used for this order only.</p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label htmlFor="checkout-name" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Full Name</label>
                      <input id="checkout-name" name="fullName" autoComplete="name" required maxLength={100} value={address.fullName} onChange={updateAddress} className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="checkout-phone" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Phone Number</label>
                      <input id="checkout-phone" name="phone" type="tel" autoComplete="tel" required maxLength={20} value={address.phone} onChange={updateAddress} placeholder="+92 300 000 0000" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="checkout-city" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">City</label>
                      <select id="checkout-city" name="city" required value={address.city} onChange={updateAddress} className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0">
                        <option value="">Select a city</option>
                        <option value="Lahore">Lahore</option>
                        <option value="Karachi">Karachi</option>
                        <option value="Islamabad">Islamabad</option>
                      </select>
                    </div>
                    <div className="flex flex-col gap-2 sm:col-span-2">
                      <label htmlFor="checkout-street" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Street Address</label>
                      <input id="checkout-street" name="street" autoComplete="street-address" required maxLength={300} value={address.street} onChange={updateAddress} placeholder="House, street, and area" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="checkout-postal" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Postal Code</label>
                      <input id="checkout-postal" name="postalCode" autoComplete="postal-code" required maxLength={12} value={address.postalCode} onChange={updateAddress} className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0" />
                    </div>
                  </div>
                </section>

                <section aria-labelledby="delivery-heading" className="flex flex-col gap-5 border border-light-outline-variant bg-ivory p-6 sm:p-8">
                  <h2 id="delivery-heading" className="font-headline text-headline-md text-light-on-surface">Delivery &amp; Tailoring</h2>
                  <label className={`flex cursor-pointer items-start justify-between gap-4 rounded-sm border p-5 transition-colors ${deliveryMethod === 'courier' ? 'border-accent bg-sage-green' : 'border-light-outline-variant bg-light-surface hover:border-accent'}`}>
                    <span className="flex items-start gap-3">
                      <input type="radio" name="delivery-method" value="courier" checked={deliveryMethod === 'courier'} onChange={() => setDeliveryMethod('courier')} className="mt-1 h-4 w-4 border-light-outline-variant text-light-primary focus:ring-light-primary" />
                      <span className="flex flex-col gap-1">
                        <span className="font-body text-body-lg font-medium text-light-on-surface">Atelier Bespoke &amp; Courier</span>
                        <span className="font-body text-body-md text-light-on-surface-variant">Tailored to your saved measurements and dispatched in 7 to 10 working days.</span>
                      </span>
                    </span>
                    <span className="shrink-0 font-body text-body-md text-light-primary">Complimentary</span>
                  </label>
                  <label className={`flex items-start justify-between gap-4 rounded-sm border p-5 transition-colors ${address.city !== 'Lahore' ? 'cursor-not-allowed opacity-50' : `cursor-pointer ${deliveryMethod === 'atelier' ? 'border-accent bg-sage-green' : 'border-light-outline-variant bg-light-surface hover:border-accent'}`}`}>
                    <span className="flex items-start gap-3">
                      <input type="radio" name="delivery-method" value="atelier" checked={deliveryMethod === 'atelier'} disabled={address.city !== 'Lahore'} onChange={() => setDeliveryMethod('atelier')} className="mt-1 h-4 w-4 border-light-outline-variant text-light-primary focus:ring-light-primary" />
                      <span className="flex flex-col gap-1">
                        <span className="font-body text-body-lg font-medium text-light-on-surface">Gulberg III Atelier Collection</span>
                        <span className="font-body text-body-md text-light-on-surface-variant">Private fitting and collection at our Lahore flagship. Select Lahore as the city to enable.</span>
                      </span>
                    </span>
                    <span className="shrink-0 font-body text-body-md text-light-primary">Complimentary</span>
                  </label>
                </section>

                <section aria-labelledby="payment-heading" className="flex flex-col gap-5 border border-light-outline-variant bg-ivory p-6 sm:p-8">
                  <h2 id="payment-heading" className="font-headline text-headline-md text-light-on-surface">Payment Method</h2>
                  <div role="tablist" aria-label="Payment options" className="grid grid-cols-3 border-b border-light-outline-variant">
                    <button type="button" role="tab" aria-selected={false} disabled className="cursor-not-allowed border-b-2 border-transparent py-3 font-label text-label-sm uppercase tracking-widest text-light-outline">Card</button>
                    <button type="button" role="tab" aria-selected={selectedPaymentMethod === 'cod'} onClick={() => setPaymentMethod('cod')} disabled={cart.subtotal > 100000} className={`border-b-2 py-3 font-label text-label-sm uppercase tracking-widest transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${selectedPaymentMethod === 'cod' ? 'border-accent text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-primary'}`}>Cash on Delivery</button>
                    <button type="button" role="tab" aria-selected={selectedPaymentMethod === 'bank_transfer'} onClick={() => setPaymentMethod('bank_transfer')} className={`border-b-2 py-3 font-label text-label-sm uppercase tracking-widest transition-colors ${selectedPaymentMethod === 'bank_transfer' ? 'border-accent text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-primary'}`}>Bank Transfer</button>
                  </div>

                  {selectedPaymentMethod === 'cod' ? (
                    <p className="rounded-sm bg-powder-blue p-4 font-body text-body-md text-light-on-surface-variant">
                      Pay in cash when your courier arrives. Available in Lahore, Karachi, and Islamabad for orders up to PKR 100,000.
                    </p>
                  ) : (
                    <p className="rounded-sm bg-soft-lavender p-4 font-body text-body-md text-light-on-surface-variant">
                      Your order will be placed with payment pending. Bank transfer instructions are not configured in the app yet. Card payments are also unavailable, and no card details are collected.
                    </p>
                  )}
                  <p className="font-body text-body-md text-light-on-surface-variant">Card payments are currently unavailable. Choose cash on delivery or bank transfer to place your order.</p>
                </section>
              </div>

              <aside className="flex flex-col gap-6 lg:sticky lg:top-8 lg:col-span-5">
                <div className="flex flex-col gap-6 border border-light-outline-variant bg-ivory p-6 sm:p-8">
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Order Review</h2>
                    <span className="font-body text-body-md tabular-nums text-light-on-surface-variant">{cart.itemCount} {cart.itemCount === 1 ? 'Silhouette' : 'Silhouettes'}</span>
                  </div>
                  <div className="flex flex-col divide-y divide-light-outline-variant">
                    {cart.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 py-4 first:pt-1">
                        <div className="aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-sm bg-sand-beige">
                          <img src={item.image} alt={item.alt || item.name} className="h-full w-full object-cover" />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="font-headline text-title-lg text-light-on-surface">{item.name}</span>
                          <span className="font-body text-body-md text-light-on-surface-variant">{item.color} · Size {item.size} · Qty {item.quantity}</span>
                        </div>
                        <span className="shrink-0 font-body text-body-md tabular-nums text-light-primary">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  {cart.giftNote && (
                    <div className="rounded-sm bg-sand-beige p-4">
                      <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Atelier Note</span>
                      <p className="mt-1 whitespace-pre-wrap font-body text-body-md text-light-on-surface">{cart.giftNote}</p>
                    </div>
                  )}
                  <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-5 font-body text-body-md">
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Subtotal</span><span className="tabular-nums text-light-on-surface">{formatPrice(cart.subtotal)}</span></div>
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Atelier Tailoring</span><span className="text-light-primary">Complimentary</span></div>
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Courier Delivery</span><span className="text-light-primary">Complimentary</span></div>
                    <div className="mt-1 flex items-baseline justify-between border-t border-light-outline-variant pt-4">
                      <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Total</span>
                      <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{formatPrice(cart.subtotal)}</span>
                    </div>
                  </div>
                  <button type="submit" disabled={submitting || !cart.items.length} className="inline-flex w-full items-center justify-center rounded-sm bg-light-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60">
                    {submitting ? 'Placing Order...' : `Place Order — ${formatPrice(cart.subtotal)}`}
                  </button>
                  <div className="flex items-center gap-3 pt-1">
                    <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
                    <span className="font-body text-body-md text-light-on-surface-variant">Your order is securely associated with your Libaas account.</span>
                  </div>
                </div>
              </aside>
            </form>
          )}
        </section>
      </main>
      <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 font-body text-body-md text-light-on-surface-variant sm:flex-row lg:px-page-margin">
          <span>© 2026 Libaas Atelier</span>
          <span>Lahore · Karachi · Islamabad</span>
        </div>
      </footer>
    </div>
  );
}

export default Checkout;
