import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { clearAuth } from '../services/auth';
import api from '../services/api';

function formatPrice(amount) {
  return `PKR ${Number(amount).toLocaleString('en-PK')}`;
}

function formatDate(date) {
  return new Intl.DateTimeFormat('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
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

function ProgressStep({ label, detail, complete, active }) {
  return (
    <div className="flex items-start gap-3">
      <svg className={`mt-1 h-4 w-4 shrink-0 ${complete || active ? 'text-accent' : 'text-light-outline'}`} viewBox="0 0 24 24" fill={complete || active ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
      </svg>
      <div className="flex flex-col gap-0.5">
        <span className={`font-label text-label-sm uppercase tracking-widest ${complete || active ? 'text-light-primary' : 'text-light-on-surface-variant'}`}>{label}</span>
        <span className="font-body text-body-md text-light-on-surface-variant">{detail}</span>
      </div>
    </div>
  );
}

function OrderDetail() {
  const { reference } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let active = true;

    api.get(`/orders/${encodeURIComponent(reference)}`)
      .then(({ data }) => {
        if (active) setOrder(data.order);
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', {
            replace: true,
            state: { from: { pathname: `/orders/${reference}` } },
          });
          return;
        }
        setErrorMessage(error.response?.status === 404
          ? 'This order could not be found in your account.'
          : error.response?.data?.message || 'Unable to load this order. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, reference]);

  const paymentPending = order?.paymentStatus === 'awaiting_transfer';
  const delivered = order?.status === 'delivered';
  const cancelled = order?.status === 'cancelled';
  const stageRank = {
    placed: 0,
    in_atelier: 1,
    quality_check: 2,
    dispatched: 3,
    delivered: 4,
  }[order?.status] || 0;
  const statusHeading = cancelled
    ? 'Order Cancelled'
    : paymentPending
      ? 'Payment Pending'
      : delivered
        ? 'Delivered'
        : order?.status === 'dispatched'
          ? 'Dispatched'
          : order?.status === 'quality_check'
            ? 'Quality Check'
            : order?.status === 'in_atelier'
              ? 'In Atelier Tailoring'
              : 'Order Received';
  const dispatchStart = order && !paymentPending ? addBusinessDays(order.createdAt, 7) : null;
  const dispatchEnd = order && !paymentPending ? addBusinessDays(order.createdAt, 10) : null;
  const itemCount = order?.items.reduce((count, item) => count + item.quantity, 0) || 0;

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <Header />
      <main className="flex-1">
        {loading ? (
          <p className="py-24 text-center font-body text-body-md text-light-on-surface-variant">Loading order details...</p>
        ) : !order ? (
          <section className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-6 py-24 text-center">
            <h1 className="font-headline text-headline-lg text-light-on-surface">Order unavailable</h1>
            <p role="alert" className="font-body text-body-md text-light-on-surface-variant">{errorMessage}</p>
            <Link to="/my-orders" className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">Back to My Orders</Link>
          </section>
        ) : (
          <>
            <section className="mx-auto max-w-6xl px-6 pb-8 pt-10 lg:px-page-margin">
              <div className="flex flex-col justify-between gap-6 border-b border-light-outline-variant pb-8 md:flex-row md:items-end">
                <div className="flex flex-col gap-3">
                  <Link to="/my-orders" className="arrow-link inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">
                    <span className="material-symbols-outlined text-body-md arrow-bwd" aria-hidden="true">arrow_back</span>
                    <span>Back to My Orders</span>
                  </Link>
                  <div className="flex items-center gap-3 pt-1">
                    <span className="h-px w-6 bg-accent" aria-hidden="true"></span>
                    <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">
                      Order <span className="font-mono text-mono-sm">#{order.reference}</span> · Placed {formatDate(new Date(order.createdAt))}
                    </span>
                  </div>
                  <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">
                    {statusHeading}
                  </h1>
                </div>
                <Link to="/#atelier" className="inline-flex items-center justify-center self-start rounded-sm border border-light-primary bg-transparent px-6 py-3 font-label text-label-sm uppercase tracking-widest text-light-primary transition-colors hover:bg-sage-green md:self-auto">Contact Atelier</Link>
              </div>
            </section>

            {cancelled ? (
              <section className="mx-auto max-w-6xl px-6 pb-10 lg:px-page-margin">
                <p role="status" className="rounded-sm border border-light-error-container bg-light-error-container p-5 font-body text-body-md text-light-on-error-container">This order has been cancelled. Contact the atelier if you need assistance.</p>
              </section>
            ) : (
              <section aria-label="Order progress" className="mx-auto max-w-6xl px-6 pb-10 lg:px-page-margin">
                <div className="grid grid-cols-1 gap-6 rounded-sm border border-light-outline-variant bg-sage-green p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">
                  <ProgressStep
                    label={paymentPending ? 'Order Received' : 'Order Confirmed'}
                    detail={paymentPending ? 'Awaiting bank transfer' : formatDate(new Date(order.createdAt))}
                    complete
                    active={paymentPending}
                  />
                  <ProgressStep
                    label="In Atelier Tailoring"
                    detail={paymentPending ? 'Begins after payment is arranged' : 'Estimated 7 to 10 working days'}
                    active={!paymentPending && stageRank === 1}
                    complete={!paymentPending && stageRank > 1}
                  />
                  <ProgressStep
                    label="Quality & Pressing"
                    detail={stageRank > 2 ? 'Complete' : 'Pending atelier update'}
                    active={!paymentPending && stageRank === 2}
                    complete={stageRank > 2}
                  />
                  <ProgressStep
                    label={order.deliveryMethod === 'atelier' ? 'Atelier Collection' : 'Courier Dispatch'}
                    detail={paymentPending
                      ? 'Estimate follows payment arrangement'
                      : delivered
                        ? 'Complete'
                        : `${formatDate(dispatchStart)} – ${formatDate(dispatchEnd)}`}
                    active={!paymentPending && stageRank === 3}
                    complete={delivered}
                  />
                </div>
                <p className="mt-3 font-body text-body-md text-light-on-surface-variant">Progress and dispatch dates are estimates; live atelier tracking is not available yet.</p>
              </section>
            )}

            <section className="mx-auto max-w-6xl px-6 pb-16 lg:px-page-margin lg:pb-section">
              <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
                <div className="flex flex-col gap-6 lg:col-span-7">
                  <div className="flex flex-col gap-6 rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-4">
                      <h2 className="font-headline text-headline-md text-light-on-surface">Silhouettes</h2>
                      <span className="font-body text-body-md tabular-nums text-light-on-surface-variant">{itemCount} {itemCount === 1 ? 'Piece' : 'Pieces'}</span>
                    </div>
                    <div className="flex flex-col divide-y divide-light-outline-variant">
                      {order.items.map((item) => (
                        <article key={item.id} className="flex flex-col gap-5 py-5 sm:flex-row sm:items-center">
                          <Link to={`/collections/${item.productId}`} className="aspect-3/4 w-20 shrink-0 overflow-hidden rounded-sm bg-sand-beige">
                            <img src={item.image} alt={item.alt || item.name} className="h-full w-full object-cover" />
                          </Link>
                          <div className="flex flex-1 flex-col gap-1">
                            <Link to={`/collections/${item.productId}`} className="font-headline text-title-lg text-light-on-surface transition-colors hover:text-light-primary">{item.name}</Link>
                            <span className="font-body text-body-md text-light-on-surface-variant">{item.color} · Size {item.size} · Qty {item.quantity}</span>
                            {item.note && <span className="font-body text-body-md text-light-on-surface-variant">{item.note}</span>}
                            {item.sku && <span className="font-body text-body-md text-light-on-surface-variant">SKU <span className="font-mono text-mono-sm">{item.sku}</span></span>}
                          </div>
                          <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end">
                            <span className="font-body text-body-lg tabular-nums text-light-primary">{formatPrice(item.price * item.quantity)}</span>
                            <Link to={`/collections/${item.productId}`} className="border-b border-light-outline-variant pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:border-accent hover:text-light-primary">View Piece</Link>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>

                  {order.giftNote && (
                    <div className="flex flex-col gap-2 rounded-sm bg-sand-beige p-6">
                      <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Inscribed Atelier Note</span>
                      <p className="whitespace-pre-wrap font-body text-body-md italic text-light-on-surface-variant">“{order.giftNote}”</p>
                    </div>
                  )}
                </div>

                <aside className="flex flex-col gap-6 lg:col-span-5">
                  <div className="flex flex-col gap-5 rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                    <h2 className="border-b border-light-outline-variant pb-4 font-headline text-headline-md text-light-on-surface">Payment Summary</h2>
                    <div className="flex flex-col gap-3 font-body text-body-md">
                      <div className="flex items-center justify-between gap-4 text-light-on-surface-variant">
                        <span>Payment Method</span>
                        <span className="text-right text-light-on-surface">
                          {order.paymentMethod === 'cod'
                            ? `Cash on ${order.deliveryMethod === 'atelier' ? 'collection' : 'delivery'}`
                            : 'Bank transfer'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-light-on-surface-variant"><span>Payment Status</span><span className="text-light-on-surface">{paymentPending ? 'Pending' : order.paymentStatus === 'due_on_delivery' ? 'Due on delivery' : 'Recorded'}</span></div>
                      <div className="flex items-center justify-between text-light-on-surface-variant"><span>Subtotal</span><span className="tabular-nums text-light-on-surface">{formatPrice(order.subtotal)}</span></div>
                      <div className="flex items-center justify-between text-light-on-surface-variant"><span>Atelier Tailoring</span><span className="text-light-primary">Complimentary</span></div>
                      <div className="flex items-center justify-between text-light-on-surface-variant"><span>Delivery</span><span className="text-light-primary">Complimentary</span></div>
                      <div className="mt-1 flex items-baseline justify-between border-t border-light-outline-variant pt-4">
                        <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">{paymentPending ? 'Total Due' : 'Order Total'}</span>
                        <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{formatPrice(order.total)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 rounded-sm bg-powder-blue p-6">
                    <span className="font-label text-label-sm uppercase tracking-widest text-light-on-tertiary-container">
                      {order.deliveryMethod === 'atelier' ? 'Collection Details' : 'Delivery Address'}
                    </span>
                    {order.deliveryMethod === 'atelier' ? (
                      <p className="font-body text-body-md text-light-on-tertiary-container">Gulberg III Atelier · Lahore<br />{order.address.fullName} · {order.address.phone}</p>
                    ) : (
                      <p className="font-body text-body-md text-light-on-tertiary-container">
                        {order.address.fullName}<br />
                        {order.address.street}<br />
                        {order.address.city} · {order.address.postalCode}<br />
                        {order.address.phone}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-3 rounded-sm bg-soft-lavender p-6">
                    <div className="flex items-center gap-2">
                      <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
                      <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Atelier Concierge</span>
                    </div>
                    <p className="font-body text-body-md text-pretty text-light-on-surface-variant">Need to adjust your delivery window or tailoring details? Contact the atelier for assistance.</p>
                    <Link to="/#atelier" className="self-start border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary transition-opacity hover:opacity-80">Contact Atelier</Link>
                  </div>
                </aside>
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default OrderDetail;
