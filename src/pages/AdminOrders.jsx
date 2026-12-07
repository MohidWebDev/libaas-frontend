import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import api from '../services/api';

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
  if (status === 'cancelled') return 'bg-light-error-container text-light-on-error-container';
  return 'bg-blush-pink text-light-on-secondary-container';
}

function matchesFilter(order, filter) {
  if (filter === 'atelier') return ['placed', 'in_atelier'].includes(order.status);
  if (filter === 'quality') return order.status === 'quality_check';
  if (filter === 'dispatched') return order.status === 'dispatched';
  if (filter === 'delivered') return order.status === 'delivered';
  return true;
}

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

  const metrics = [
    { label: 'In Atelier Tailoring', value: summary.inAtelier, detail: 'Orders in the workshop', background: 'bg-sage-green', text: 'text-light-on-surface-variant' },
    { label: 'Quality & Pressing', value: summary.qualityCheck, detail: 'Ready for muslin wrap', background: 'bg-powder-blue', text: 'text-light-on-tertiary-container' },
    { label: 'Dispatched This Week', value: summary.dispatchedThisWeek, detail: 'Orders handed to courier', background: 'bg-blush-pink', text: 'text-light-on-secondary-container' },
  ];

  return (
    <div className="flex min-h-screen bg-light-surface text-light-on-surface antialiased">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-light-outline-variant bg-light-surface-container-low lg:flex">
        <div>
          <div className="flex h-20 items-center gap-2.5 border-b border-light-outline-variant px-6">
            <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest">Libaas</Link>
          </div>
          <nav aria-label="Admin navigation" className="flex flex-col gap-1 p-4">
            <span className="px-3 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Atelier Admin</span>
            <Link to="/admin" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">dashboard</span>Overview</Link>
            <Link to="/admin/orders" aria-current="page" className="flex items-center gap-3 rounded-sm border-l-2 border-accent bg-sage-green px-3 py-2.5 font-body text-body-md text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">receipt_long</span>Orders</Link>
            <Link to="/admin/products" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">checkroom</span>Silhouettes</Link>
            <Link to="/admin#stock-watch" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">inventory_2</span>Atelier Stock</Link>
            <Link to="/admin/users" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">group</span>Clients</Link>
          </nav>
        </div>
        <div className="border-t border-light-outline-variant p-4"><Link to="/" className="flex items-center gap-2.5 rounded-sm px-3 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary"><span className="material-symbols-outlined text-body-lg" aria-hidden="true">open_in_new</span>View Storefront</Link></div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-light-outline-variant bg-light-surface px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest lg:hidden">Libaas</Link>
            <div className="hidden flex-col sm:flex"><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Fulfillment</span><span className="font-body text-body-md text-light-on-surface-variant">Manage customer orders</span></div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden flex-col items-end sm:flex"><span className="font-body text-body-md font-medium">{admin?.name || 'Atelier Admin'}</span><span className="font-body text-body-sm text-light-on-surface-variant">Administrator</span></div>
            <button type="button" onClick={signOut} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Sign Out</button>
          </div>
        </header>

        <nav aria-label="Admin sections" className="flex gap-5 overflow-x-auto border-b border-light-outline-variant bg-light-surface-container-low px-5 py-3 lg:hidden">
          <Link to="/admin" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Overview</Link>
          <Link to="/admin/orders" aria-current="page" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-primary">Orders</Link>
          <Link to="/admin/products" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Silhouettes</Link>
          <Link to="/admin/users" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Clients</Link>
          <Link to="/collections" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">View Catalog</Link>
        </nav>

        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:gap-10 lg:px-10 lg:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3"><span className="h-px w-6 bg-accent" aria-hidden="true" /><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Fulfillment</span></div>
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Manage Orders</h1>
            </div>
            <span className="font-body text-body-md tabular-nums text-light-on-surface-variant">{visibleOrders.length} {visibleOrders.length === 1 ? 'Order' : 'Orders'}</span>
          </div>

          {notice && <p role="status" className="rounded-sm border border-light-outline-variant bg-sage-green px-4 py-3 font-body text-body-md text-light-primary">{notice}</p>}
          {errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-light-outline-variant bg-ivory px-5 py-4">
              <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
              <button type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Try again</button>
            </div>
          )}

          <section aria-label="Fulfillment summary" className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
            {metrics.map((metric) => (
              <article key={metric.label} className={`flex flex-col gap-2 rounded-sm p-6 ${metric.background}`}>
                <span className={`font-label text-label-sm uppercase tracking-widest ${metric.text}`}>{metric.label}</span>
                <span className={`font-headline text-headline-md tabular-nums ${metric.text}`}>{metric.value.toLocaleString('en-PK')}</span>
                <span className={`font-body text-body-md ${metric.text}`}>{metric.detail}</span>
              </article>
            ))}
          </section>

          <section className="flex flex-col gap-4 rounded-sm border border-light-outline-variant bg-ivory p-4 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div role="tablist" aria-label="Filter orders by stage" className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {filters.map((item) => (
                <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`border-b pb-1 font-label text-label-sm uppercase tracking-widest transition-colors ${filter === item.value ? 'border-accent text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-primary'}`}>{item.label}</button>
              ))}
            </div>
            <label className="relative w-full md:w-72">
              <span className="sr-only">Search order number or client</span>
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-title-lg text-light-on-surface-variant" aria-hidden="true">search</span>
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search order # or client..." className="w-full rounded-sm border border-light-outline-variant bg-light-surface py-2 pl-10 pr-4 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
            </label>
          </section>

          <section id="orders-table" className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                    <th className="px-5 py-3.5 font-medium sm:px-6">Order</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Client &amp; City</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Silhouettes</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Placed</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Stage</th>
                    <th className="px-5 py-3.5 text-right font-medium sm:px-6">Total</th>
                    <th className="px-5 py-3.5 text-right font-medium sm:px-6">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                  {visibleOrders.map((order) => (
                    <tr key={order.reference} className="transition-colors hover:bg-light-surface">
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-mono-sm text-light-on-surface sm:px-6">#{order.reference}</td>
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex min-w-48 flex-col">
                          <span className="font-medium text-light-on-surface">{order.clientName}</span>
                          <span className="max-w-56 truncate text-body-sm text-light-on-surface-variant">{order.address?.city || '—'}{order.address?.street ? ` · ${order.address.street}` : ''}</span>
                        </div>
                      </td>
                      <td className="max-w-56 px-5 py-4 text-light-on-surface-variant sm:px-6">{formatItems(order.items)}</td>
                      <td className="whitespace-nowrap px-5 py-4 tabular-nums text-light-on-surface-variant sm:px-6">{formatDate(order.createdAt)}</td>
                      <td className="px-5 py-4 sm:px-6">
                        {order.status === 'cancelled' ? (
                          <span className={`inline-flex whitespace-nowrap rounded-sm px-2.5 py-1 font-label text-label-sm uppercase tracking-wide ${getStageStyle(order.status)}`}>Cancelled</span>
                        ) : (
                          <select aria-label={`Order stage for ${order.reference}`} disabled={busyReference === order.reference} value={order.status} onChange={(event) => updateStage(order, event.target.value)} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-md text-light-primary focus:border-light-primary focus:ring-0 disabled:opacity-60">
                            {stages.map((stage) => <option key={stage.value} value={stage.value}>{stage.label}</option>)}
                          </select>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-light-on-surface sm:px-6">{formatPrice(order.total)}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-right font-label text-label-sm uppercase tracking-widest sm:px-6">
                        <button type="button" onClick={() => setSelectedOrder(order)} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80">View</button>
                      </td>
                    </tr>
                  ))}
                  {!loading && !errorMessage && visibleOrders.length === 0 && (
                    <tr><td colSpan="7" className="px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">{orders.length ? 'No orders match these filters.' : 'No customer orders have been placed yet.'}</td></tr>
                  )}
                  {loading && <tr><td colSpan="7" className="px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">Loading atelier orders...</td></tr>}
                </tbody>
              </table>
            </div>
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
