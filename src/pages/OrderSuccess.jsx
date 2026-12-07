import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { clearAuth } from '../services/auth';
import api from '../services/api';

function formatPrice(amount) {
  return `PKR ${Number(amount).toLocaleString('en-PK')}`;
}

function addBusinessDays(dateString, days) {
  const date = new Date(dateString);
  let addedDays = 0;
  while (addedDays < days) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) addedDays += 1;
  }
  return date;
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function OrderSuccess() {
  const { reference } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    api.get(`/orders/${encodeURIComponent(reference)}`)
      .then(({ data }) => {
        if (!active) return;
        setOrder(data.order);
        setCustomer(data.customer);
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', {
            replace: true,
            state: { from: { pathname: `/orders/${reference}/success` } },
          });
          return;
        }
        setErrorMessage(error.response?.status === 404
          ? 'This order could not be found in your account.'
          : error.response?.data?.message || 'Unable to load your order. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, reference]);

  const itemCount = order?.items.reduce((count, item) => count + item.quantity, 0) || 0;
  const pendingTransfer = order?.paymentStatus === 'awaiting_transfer';
  const dispatchStart = order && !pendingTransfer ? addBusinessDays(order.createdAt, 7) : null;
  const dispatchEnd = order && !pendingTransfer ? addBusinessDays(order.createdAt, 10) : null;

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <Header />
      <main className="flex-1">
        {loading ? (
          <p className="py-24 text-center font-body text-body-md text-light-on-surface-variant">Loading your order...</p>
        ) : !order ? (
          <section className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-6 py-24 text-center">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Order unavailable</h1>
            <p role="alert" className="font-body text-body-md text-light-on-surface-variant">{errorMessage}</p>
            <Link to="/collections" className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">Continue Exploring</Link>
          </section>
        ) : (
          <>
            <section className="mx-auto max-w-7xl px-6 pb-10 pt-14 lg:px-page-margin">
              <div className="mx-auto flex max-w-xl flex-col items-center gap-6 text-center">
                <div className="flex h-36 w-28 items-center justify-center rounded-t-full border border-accent bg-ivory p-2">
                  <div className="flex h-full w-full items-center justify-center rounded-t-full bg-sage-green">
                    <span className="material-symbols-outlined text-headline-lg text-light-primary" aria-hidden="true">check</span>
                  </div>
                </div>
                <div className="flex flex-col items-center gap-3">
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                    {pendingTransfer ? 'Order Received · Payment Pending' : 'Order Confirmed'} · <span className="font-mono text-mono-sm">#{order.reference}</span>
                  </span>
                  <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">
                    Thank You{customer?.name ? `, ${customer.name.split(' ')[0]}` : ''}
                  </h1>
                  <p className="max-w-prose font-body text-body-lg text-pretty text-light-on-surface-variant">
                    {pendingTransfer
                      ? 'Your order has been received. Payment is pending; please arrange the bank transfer with Libaas.'
                      : 'Your silhouettes have been received by our atelier. We’ll prepare your order with care.'}
                  </p>
                  {customer?.email && <p className="font-body text-body-md text-light-on-surface-variant">Order details for {customer.email}</p>}
                </div>
              </div>
            </section>

            <div className="mx-auto flex max-w-5xl items-center justify-center gap-4 px-6 py-2 lg:px-page-margin" aria-hidden="true">
              <span className="h-px flex-1 bg-light-outline-variant"></span>
              <svg className="h-5 w-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /><circle cx="12" cy="12" r="2.2" /></svg>
              <span className="h-px flex-1 bg-light-outline-variant"></span>
            </div>

            <section className="mx-auto max-w-5xl px-6 py-10 pb-16 lg:px-page-margin lg:pb-section">
              <div className="grid items-start grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="flex flex-col gap-6 rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8 lg:col-span-7">
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
                    <h2 className="font-headline text-headline-md text-light-on-surface">Your Order</h2>
                    <span className="font-body text-body-md tabular-nums text-light-on-surface-variant">{itemCount} {itemCount === 1 ? 'Silhouette' : 'Silhouettes'}</span>
                  </div>
                  <div className="flex flex-col divide-y divide-light-outline-variant">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 py-4">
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
                  {order.giftNote && (
                    <div className="rounded-sm bg-sand-beige p-4">
                      <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Atelier Note</span>
                      <p className="mt-1 whitespace-pre-wrap font-body text-body-md text-light-on-surface">{order.giftNote}</p>
                    </div>
                  )}
                  <div className="flex flex-col gap-2.5 border-t border-light-outline-variant pt-5 font-body text-body-md">
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Subtotal</span><span className="tabular-nums text-light-on-surface">{formatPrice(order.subtotal)}</span></div>
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Atelier Tailoring</span><span className="text-light-primary">Complimentary</span></div>
                    <div className="flex items-center justify-between text-light-on-surface-variant"><span>Delivery</span><span className="text-light-primary">Complimentary</span></div>
                    <div className="mt-1 flex items-baseline justify-between border-t border-light-outline-variant pt-4">
                      <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">{pendingTransfer ? 'Total Due' : 'Order Total'}</span>
                      <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{formatPrice(order.total)}</span>
                    </div>
                    <p className="pt-1 text-right text-light-on-surface-variant">
                      Payment: {order.paymentMethod === 'cod'
                        ? `Cash on ${order.deliveryMethod === 'atelier' ? 'collection' : 'delivery'}`
                        : 'Bank transfer — pending'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-6 lg:col-span-5">
                  <div className="flex flex-col gap-2 rounded-sm bg-powder-blue p-6">
                    <span className="font-label text-label-sm uppercase tracking-widest text-light-on-tertiary-container">
                      {order.deliveryMethod === 'atelier' ? 'Collection Details' : 'Delivery Destination'}
                    </span>
                    {order.deliveryMethod === 'atelier' ? (
                      <p className="font-body text-body-md text-light-on-tertiary-container">Gulberg III Atelier · Lahore<br />We’ll contact you when your order is ready for collection.</p>
                    ) : (
                      <p className="font-body text-body-md text-light-on-tertiary-container">
                        {order.address.fullName}<br />
                        {order.address.street}<br />
                        {order.address.city} · {order.address.postalCode}<br />
                        {order.address.phone}
                      </p>
                    )}
                    <span className="pt-2 font-body text-body-md text-light-on-tertiary-container">
                      {pendingTransfer
                        ? 'Dispatch estimate will be provided after payment is arranged.'
                        : `Estimated ${order.deliveryMethod === 'atelier' ? 'collection' : 'dispatch'}: ${formatDate(dispatchStart)} – ${formatDate(dispatchEnd)}`}
                    </span>
                  </div>

                  <div className="flex flex-col gap-4 rounded-sm border border-light-outline-variant bg-ivory p-6">
                    <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Atelier Progress · Estimated</span>
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined mt-0.5 text-body-md text-accent" aria-hidden="true">check_circle</span>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md font-medium text-light-on-surface">{pendingTransfer ? 'Order Received · Payment Pending' : 'Order Received'}</span>
                          <span className="font-body text-body-md text-light-on-surface-variant">{formatDate(new Date(order.createdAt))}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined mt-0.5 text-body-md text-light-outline-variant" aria-hidden="true">radio_button_unchecked</span>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md font-medium text-light-on-surface">Bespoke Tailoring</span>
                          <span className="font-body text-body-md text-light-on-surface-variant">{pendingTransfer ? 'Begins once payment is arranged' : 'Estimated 7 to 10 working days'}</span>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined mt-0.5 text-body-md text-light-outline-variant" aria-hidden="true">radio_button_unchecked</span>
                        <div className="flex flex-col">
                          <span className="font-body text-body-md font-medium text-light-on-surface">{order.deliveryMethod === 'atelier' ? 'Ready for Collection' : 'Muslin Packaging & Dispatch'}</span>
                          <span className="font-body text-body-md text-light-on-surface-variant">{order.deliveryMethod === 'atelier' ? 'We’ll contact you when ready' : 'After tailoring is complete'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <Link to={`/orders/${encodeURIComponent(order.reference)}`} className="inline-flex w-full items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors hover:bg-sage-green">View Order Details</Link>
                    <Link to="/collections" className="inline-flex w-full items-center justify-center rounded-sm bg-light-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">Continue Exploring</Link>
                    <Link to="/" className="inline-flex w-full items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors hover:bg-sage-green">Return to Home</Link>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default OrderSuccess;
