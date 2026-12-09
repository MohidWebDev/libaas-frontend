import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import api from '../services/api';
import AdminAccountMenu from '../components/AdminAccountMenu';
import AdminMobileNav from '../components/AdminMobileNav';
import AdminSidebar from '../components/AdminSidebar';

const filters = [
  { value: 'all', label: 'All Orders' },
  { value: 'atelier', label: 'In Atelier' },
  { value: 'quality', label: 'Quality Check' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'delivered', label: 'Delivered' },
];

const stages = [
  { value: 'placed', label: 'Order Received' },
  { value: 'in_atelier', label: 'In Atelier' },
  { value: 'quality_check', label: 'Quality Check' },
  { value: 'dispatched', label: 'Dispatched' },
  { value: 'delivered', label: 'Delivered' },
];

function formatPrice(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`;
}

function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function getStageLabel(status) {
  if (status === 'in_atelier') return 'In Atelier';
  if (status === 'quality_check') return 'Quality Check';
  if (status === 'dispatched') return 'Dispatched';
  if (status === 'delivered') return 'Delivered';
  if (status === 'cancelled') return 'Cancelled';
  return 'Order Received';
}

function getStageStyle(status) {
  if (status === 'delivered' || status === 'dispatched') return 'bg-powder-blue text-light-on-tertiary-container';
  if (status === 'quality_check') return 'bg-soft-lavender text-light-on-surface';
  if (status === 'in_atelier') return 'bg-sage-green text-light-primary';
  if (status === 'cancelled') return 'bg-blush-pink text-light-error';
  return 'bg-blush-pink text-light-on-secondary-container';
}

function matchesFilter(order, filter) {
  if (filter === 'atelier') return ['placed', 'in_atelier'].includes(order.status);
  if (filter === 'quality') return order.status === 'quality_check';
  if (filter === 'dispatched') return order.status === 'dispatched';
  if (filter === 'delivered') return order.status === 'delivered';
  return true;
}

// Shared column layout for the list header and rows; stacks on small screens.
const rowGrid = 'xl:grid xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_10.5rem_6.5rem_3rem]';

function formatItems(items = []) {
  if (!items.length) return '—';
  const names = items.slice(0, 2).map((item) => item.name).join(' + ');
  return items.length > 2 ? `${names} + ${items.length - 2}` : names;
}

function AdminOrders() {
  const navigate = useNavigate();
  const admin = getStoredUser();
  const [orders, setOrders] = useState([]);
  const [summary, setSummary] = useState({ total: 0, inAtelier: 0, qualityCheck: 0, dispatchedThisWeek: 0 });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [busyReference, setBusyReference] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    let active = true;

    api.get('/admin/orders')
      .then(({ data }) => {
        if (!active) return;
        setOrders(data.orders || []);
        setSummary(data.summary || { total: 0, inAtelier: 0, qualityCheck: 0, dispatchedThisWeek: 0 });
        setErrorMessage('');
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/admin/orders' } } });
          return;
        }
        if (error.response?.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setErrorMessage(error.response?.data?.message || 'Unable to load atelier orders. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, reloadKey]);

  const visibleOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (!matchesFilter(order, filter)) return false;
      if (!query) return true;
      const searchable = [
        order.reference,
        order.clientName,
        order.clientEmail,
        order.address?.city,
        order.address?.street,
        ...order.items.map((item) => item.name),
      ].filter(Boolean).join(' ').toLowerCase();
      return searchable.includes(query);
    });
  }, [filter, orders, search]);

  function signOut() {
    clearAuth();
    navigate('/login');
  }

  async function updateStage(order, status) {
    if (status === order.status) return;
    setBusyReference(order.reference);
    setErrorMessage('');
    setNotice('');
    try {
      const { data } = await api.patch(`/admin/orders/${encodeURIComponent(order.reference)}`, { status });
      setOrders((current) => current.map((item) => (
        item.reference === order.reference ? data.order : item
      )));
      setSelectedOrder((current) => (
        current?.reference === order.reference ? data.order : current
      ));
      setNotice(`Order #${order.reference} moved to ${getStageLabel(data.order.status)}.`);
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: '/admin/orders' } } });
        return;
      }
      if (error.response?.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(error.response?.data?.message || 'Unable to update this order. Please try again.');
    } finally {
      setBusyReference('');
    }
  }

  return (
    <div className="flex min-h-screen bg-light-surface text-light-on-surface antialiased">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-light-outline-variant bg-light-surface px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest lg:hidden">Libaas</Link>
            <div className="hidden flex-col sm:flex"><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Fulfillment</span><span className="font-body text-body-md text-light-on-surface-variant">Manage customer orders</span></div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <AdminAccountMenu admin={admin} onSignOut={signOut} />
          </div>
        </header>

        <AdminMobileNav />

        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3"><span className="h-px w-6 bg-accent" aria-hidden="true" /><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Fulfillment</span></div>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Manage Orders</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {summary.total} total · {summary.inAtelier} in atelier · {summary.qualityCheck} in quality check · {summary.dispatchedThisWeek} dispatched this week
            </p>
          </div>

          {notice && <p role="status" className="rounded-sm border border-light-outline-variant bg-sage-green px-4 py-3 font-body text-body-md text-light-primary">{notice}</p>}
          {errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-light-outline-variant bg-ivory px-5 py-4">
              <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
              <button type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Try again</button>
            </div>
          )}

          <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div role="tablist" aria-label="Filter orders by stage" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {filters.map((item) => (
                <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`border-b pb-1 font-label text-label-sm uppercase tracking-widest transition-colors ${filter === item.value ? 'border-accent text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-primary'}`}>{item.label}</button>
              ))}
            </div>
            <label htmlFor="order-search" className="sr-only">Search order number or client</label>
            <input id="order-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order # or client..." className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0 lg:w-72" />
          </section>

          <section aria-label="Orders" className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
            <div className={`hidden items-center gap-x-4 border-b border-light-outline-variant bg-light-surface-container-low px-6 py-3.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant ${rowGrid}`}>
              <span>Client</span>
              <span>Silhouettes</span>
              <span>Stage</span>
              <span className="text-right">Total</span>
              <span />
            </div>
            <ul className="divide-y divide-light-outline-variant font-body text-body-md">
              {visibleOrders.map((order) => (
                <li key={order.reference} className={`grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 transition-colors hover:bg-light-surface sm:grid-cols-2 sm:px-6 xl:items-center xl:gap-x-4 ${rowGrid}`}>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-light-on-surface">{order.clientName}</span>
                    <span className="truncate text-body-sm text-light-on-surface-variant"><span className="font-mono text-mono-sm">#{order.reference}</span> · {formatDate(order.createdAt)}</span>
                  </div>
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate text-light-on-surface">{formatItems(order.items)}</span>
                    <span className="truncate text-body-sm text-light-on-surface-variant">{order.address?.city || '—'}</span>
                  </div>
                  <div>
                    {order.status === 'cancelled' ? (
                      <span className={`inline-flex whitespace-nowrap rounded-sm px-2.5 py-1 font-label text-label-sm uppercase tracking-wide ${getStageStyle(order.status)}`}>Cancelled</span>
                    ) : (
                      <select aria-label={`Order stage for ${order.reference}`} disabled={busyReference === order.reference} value={order.status} onChange={(event) => updateStage(order, event.target.value)} className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-md text-light-primary focus:border-light-primary focus:ring-0 disabled:opacity-60">
                        {stages.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
                      </select>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-4 xl:contents">
                    <span className="whitespace-nowrap tabular-nums text-light-on-surface xl:text-right">{formatPrice(order.total)}</span>
                    <div className="font-label text-label-sm uppercase tracking-widest xl:text-right">
                      <button type="button" onClick={() => setSelectedOrder(order)} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80">View</button>
                    </div>
                  </div>
                </li>
              ))}
              {loading && <li className="px-6 py-12 text-center text-light-on-surface-variant">Loading atelier orders...</li>}
              {!loading && !errorMessage && visibleOrders.length === 0 && (
                <li className="px-6 py-12 text-center text-light-on-surface-variant">{orders.length ? 'No orders match these filters.' : 'No customer orders have been placed yet.'}</li>
              )}
            </ul>
          </section>
        </main>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-light-on-surface/40 p-4 py-8 sm:items-center" onClick={(event) => { if (event.target === event.currentTarget) setSelectedOrder(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="admin-order-detail-title" className="w-full max-w-3xl rounded-sm border border-light-outline-variant bg-light-surface p-5 shadow-xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
              <div><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Order Details</span><h2 id="admin-order-detail-title" className="mt-1 font-headline text-headline-md">#{selectedOrder.reference}</h2></div>
              <button type="button" onClick={() => setSelectedOrder(null)} aria-label="Close order details" className="material-symbols-outlined text-light-on-surface-variant hover:text-light-primary">close</button>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex flex-col gap-2"><h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Client</h3><p className="font-body text-body-md">{selectedOrder.clientName}</p><p className="font-body text-body-md text-light-on-surface-variant">{selectedOrder.clientEmail || selectedOrder.address?.phone}</p></div>
              <div className="flex flex-col gap-2"><h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Fulfillment</h3><p className="font-body text-body-md">{getStageLabel(selectedOrder.status)}</p><p className="font-body text-body-md text-light-on-surface-variant">Placed {formatDate(selectedOrder.createdAt)}</p></div>
              <div className="flex flex-col gap-2 sm:col-span-2"><h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">{selectedOrder.deliveryMethod === 'atelier' ? 'Atelier Collection' : 'Delivery Address'}</h3><p className="whitespace-pre-line font-body text-body-md">{[selectedOrder.address?.fullName, selectedOrder.address?.street, `${selectedOrder.address?.city || ''} ${selectedOrder.address?.postalCode || ''}`.trim(), selectedOrder.address?.phone].filter(Boolean).join('\n')}</p></div>
              <div className="flex flex-col gap-3 sm:col-span-2"><h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Silhouettes</h3>{selectedOrder.items.map((item) => <div key={item.id} className="flex items-center justify-between gap-4 border-t border-light-outline-variant py-3"><div className="flex min-w-0 items-center gap-3">{item.image && <img src={item.image} alt="" className="h-14 w-11 rounded-sm object-cover" />}<div className="min-w-0"><p className="truncate font-body text-body-md text-light-on-surface">{item.name}</p><p className="font-body text-body-sm text-light-on-surface-variant">{item.color} · Size {item.size} · Qty {item.quantity}</p></div></div><span className="whitespace-nowrap font-body text-body-md tabular-nums text-light-primary">{formatPrice(item.price * item.quantity)}</span></div>)}</div>
              {selectedOrder.giftNote && <div className="flex flex-col gap-2 sm:col-span-2"><h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Atelier Note</h3><p className="whitespace-pre-wrap font-body text-body-md italic">{selectedOrder.giftNote}</p></div>}
              <div className="flex flex-col gap-2 sm:col-span-2"><h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Payment</h3><p className="font-body text-body-md">{selectedOrder.paymentMethod === 'cod' ? 'Cash on delivery' : 'Bank transfer'} · {selectedOrder.paymentStatus === 'awaiting_transfer' ? 'Awaiting transfer' : selectedOrder.paymentStatus === 'due_on_delivery' ? 'Due on delivery' : 'Recorded'}</p><p className="font-headline text-title-lg tabular-nums text-light-primary">Total {formatPrice(selectedOrder.total)}</p></div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminOrders;
