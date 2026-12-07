import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { clearAuth } from '../services/auth';
import api from '../services/api';

const orderFilters = [
  { id: 'all', label: 'All Orders' },
  { id: 'active', label: 'Active Orders' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'payment', label: 'Payment Pending' },
];

function formatPrice(amount) {
  return `PKR ${Number(amount).toLocaleString('en-PK')}`;
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
}

function getOrderStatus(order) {
  if (order.status === 'cancelled') return 'Cancelled';
  if (order.status === 'delivered') return 'Delivered';
  if (order.paymentStatus === 'awaiting_transfer') return 'Awaiting Transfer';
  if (order.status === 'quality_check') return 'Quality Check';
  if (order.status === 'dispatched') return 'Dispatched';
  if (order.status === 'in_atelier') return 'In Atelier Tailoring';
  return 'Order Received';
}

function getOrderStatusStyle(order) {
  if (order.status === 'cancelled') return 'bg-light-error-container text-light-on-error-container';
  if (order.status === 'delivered') return 'bg-powder-blue text-light-on-tertiary-container';
  if (order.paymentStatus === 'awaiting_transfer') return 'bg-soft-lavender text-light-on-surface';
  if (order.status === 'quality_check') return 'bg-soft-lavender text-light-on-surface';
  if (order.status === 'dispatched') return 'bg-powder-blue text-light-on-tertiary-container';
  if (order.status === 'in_atelier') return 'bg-blush-pink text-light-on-secondary-container';
  return 'bg-sage-green text-light-primary';
}

function matchesFilter(order, filter) {
  if (filter === 'delivered') return order.status === 'delivered';
  if (filter === 'payment') return order.paymentStatus === 'awaiting_transfer';
  if (filter === 'active') return order.status !== 'delivered' && order.status !== 'cancelled';
  return true;
}

function MyOrders() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [customer, setCustomer] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.get('/orders')
      .then(({ data }) => {
        if (!active) return;
        setOrders(data.orders);
        setCustomer(data.customer);
        setErrorMessage('');
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/my-orders' } } });
          return;
        }
        setErrorMessage(error.response?.data?.message || 'Unable to load your orders. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, reloadKey]);

  const visibleOrders = useMemo(
    () => orders.filter((order) => matchesFilter(order, filter)),
    [orders, filter],
  );

  function signOut() {
    clearAuth();
    navigate('/', { replace: true });
  }

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pb-6 pt-10 lg:px-page-margin">
          <div className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end">
            <div className="flex flex-col gap-3">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                <Link to="/" className="transition-colors hover:text-light-primary">Home</Link>
                <span className="text-accent" aria-hidden="true">/</span>
                <span className="text-light-primary">My Orders</span>
              </nav>
              <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">My Orders</h1>
            </div>

            <div className="flex items-center justify-between gap-6 rounded-sm bg-sand-beige px-5 py-3.5 sm:justify-end">
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Client Profile</span>
                <span className="font-body text-body-md text-light-on-surface">
                  {customer?.name || 'Libaas Client'}{customer?.atelier ? ` · ${customer.atelier.charAt(0).toUpperCase()}${customer.atelier.slice(1)} Atelier` : ''}
                </span>
              </div>
              <button type="button" onClick={signOut} className="shrink-0 border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary transition-opacity hover:opacity-80">Sign Out</button>
            </div>
          </div>

          <nav aria-label="Account sections" className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-light-outline-variant lg:gap-8">
            <span aria-current="page" className="border-b-2 border-accent pb-3 font-label text-label-sm uppercase tracking-widest text-light-primary">My Orders</span>
            <Link to="/profile" className="pb-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">My Profile</Link>
            <Link to="/collections" className="pb-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">Collections</Link>
            <Link to="/cart" className="pb-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">Shopping Bag</Link>
          </nav>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-6 lg:px-page-margin">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="tablist" aria-label="Filter orders" className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {orderFilters.map((item) => (
                <button key={item.id} type="button" role="tab" aria-selected={filter === item.id} onClick={() => setFilter(item.id)} className={`border-b pb-1 font-label text-label-sm uppercase tracking-widest transition-colors ${filter === item.id ? 'border-accent text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-primary'}`}>
                  {item.label}
                </button>
              ))}
            </div>
            <span className="font-body text-body-md tabular-nums text-light-on-surface-variant">
              {visibleOrders.length} {visibleOrders.length === 1 ? 'Order' : 'Orders'}
            </span>
          </div>
        </section>

        <section id="orders-list" role="tabpanel" className="mx-auto flex max-w-6xl flex-col gap-8 px-6 pb-16 lg:px-page-margin lg:pb-section">
          {errorMessage ? (
            <div className="flex flex-col items-center gap-4 border border-light-outline-variant bg-ivory p-8 text-center">
              <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
              <button type="button" onClick={() => { setErrorMessage(''); setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Try Again</button>
            </div>
          ) : loading ? (
            <p className="py-16 text-center font-body text-body-md text-light-on-surface-variant">Loading your orders...</p>
          ) : visibleOrders.length === 0 ? (
            <div className="flex flex-col items-center gap-4 border border-light-outline-variant bg-ivory p-10 text-center">
              <h2 className="font-headline text-headline-md text-light-on-surface">{orders.length ? 'No orders in this category' : 'No orders yet'}</h2>
              <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
                {orders.length
                  ? 'Try another filter to see your order history.'
                  : 'Explore our seasonal collections and your placed orders will appear here.'}
              </p>
              {!orders.length && <Link to="/collections" className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">Continue Exploring</Link>}
            </div>
          ) : (
            visibleOrders.map((order) => {
              const status = getOrderStatus(order);
              const orderItemCount = order.items.reduce((count, item) => count + item.quantity, 0);

              return (
                <article key={order.reference} className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
                  <div className={`flex flex-col justify-between gap-3 border-b border-light-outline-variant px-6 py-4 sm:flex-row sm:items-center ${getOrderStatusStyle(order)}`}>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                      <span className="font-mono text-mono-sm">#{order.reference}</span>
                      <span className="font-body text-body-md">Placed {formatDate(order.createdAt)}</span>
                      <span className="inline-flex items-center gap-2 font-body text-body-md font-medium">
                        <svg className="h-2.5 w-2.5 shrink-0 text-accent" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
                        {status}
                      </span>
                    </div>
                    <span className="font-headline text-title-lg tabular-nums">{formatPrice(order.total)}</span>
                  </div>

                  <div className="flex flex-col gap-6 p-6">
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                      {order.items.slice(0, 3).map((item) => (
                        <div key={item.id} className="flex items-center gap-4">
                          <Link to={`/collections/${item.productId}`} className="aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-sm bg-sand-beige">
                            <img src={item.image} alt={item.alt || item.name} className="h-full w-full object-cover" />
                          </Link>
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <Link to={`/collections/${item.productId}`} className="font-headline text-title-lg text-light-on-surface transition-colors hover:text-light-primary">{item.name}</Link>
                            <span className="font-body text-body-md text-light-on-surface-variant">{item.color} · Size {item.size} · Qty {item.quantity}</span>
                            <span className="font-body text-body-md tabular-nums text-light-primary">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                    {order.items.length > 3 && (
                      <p className="font-body text-body-md text-light-on-surface-variant">And {order.items.length - 3} more {order.items.length - 3 === 1 ? 'silhouette' : 'silhouettes'} in this order.</p>
                    )}

                    <div className="flex flex-col justify-between gap-4 border-t border-light-outline-variant pt-4 sm:flex-row sm:items-center">
                      <span className="font-body text-body-md text-light-on-surface-variant">
                        {order.paymentStatus === 'awaiting_transfer'
                          ? 'Dispatch estimate follows payment arrangement.'
                          : order.deliveryMethod === 'atelier'
                            ? 'Gulberg III Atelier · Lahore · Estimated collection in 7 to 10 working days'
                            : `${order.address.city} · Estimated dispatch in 7 to 10 working days`}
                      </span>
                      <Link to={`/orders/${encodeURIComponent(order.reference)}`} className="inline-flex shrink-0 items-center justify-center rounded-sm bg-light-primary px-6 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container">View Order Details</Link>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Payment: {order.paymentMethod === 'cod'
                        ? `Cash on ${order.deliveryMethod === 'atelier' ? 'collection' : 'delivery'}`
                        : 'Bank transfer — pending'}
                      <span className="mx-2 text-accent" aria-hidden="true">·</span>
                      {orderItemCount} {orderItemCount === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default MyOrders;
