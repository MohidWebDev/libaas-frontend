import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import api from '../services/api';

const navigation = [
  { label: 'Overview', href: '#overview', icon: 'dashboard' },
  { label: 'Orders', href: '/admin/orders', icon: 'receipt_long' },
  { label: 'Silhouettes', href: '/admin/products', icon: 'checkroom' },
  { label: 'Sales Breakdown', href: '#sales-breakdown', icon: 'palette' },
  { label: 'Atelier Stock', href: '#stock-watch', icon: 'inventory_2' },
  { label: 'Clients', href: '/admin/users', icon: 'group' },
];

const metricStyles = [
  { background: 'bg-sage-green', text: 'text-light-on-surface-variant', value: 'text-light-on-surface', detail: 'text-light-primary' },
  { background: 'bg-blush-pink', text: 'text-light-on-secondary-container', value: 'text-light-on-secondary-container', detail: 'text-light-on-secondary-container' },
  { background: 'bg-powder-blue', text: 'text-light-on-tertiary-container', value: 'text-light-on-tertiary-container', detail: 'text-light-on-tertiary-container' },
  { background: 'bg-soft-lavender', text: 'text-light-on-surface-variant', value: 'text-light-on-surface', detail: 'text-light-on-surface-variant' },
];

function formatPrice(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`;
}

function formatDate(dateString) {
  if (!dateString) return '—';
  return new Intl.DateTimeFormat('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(dateString));
}

function getStatusLabel(status) {
  if (status === 'quality_check') return 'Quality Check';
  if (status === 'dispatched') return 'Dispatched';
  if (status === 'in_atelier') return 'In Atelier';
  if (status === 'delivered') return 'Delivered';
  if (status === 'cancelled') return 'Cancelled';
  return 'Order Received';
}

function getStatusClass(status) {
  if (status === 'delivered') return 'bg-powder-blue text-light-on-tertiary-container';
  if (status === 'dispatched') return 'bg-powder-blue text-light-on-tertiary-container';
  if (status === 'quality_check') return 'bg-soft-lavender text-light-on-surface';
  if (status === 'cancelled') return 'bg-light-error-container text-light-on-error-container';
  if (status === 'in_atelier') return 'bg-blush-pink text-light-on-secondary-container';
  return 'bg-sage-green text-light-primary';
}

function formatItems(items) {
  if (!items?.length) return '—';
  const visibleItems = items.slice(0, 2).join(' + ');
  return items.length > 2 ? `${visibleItems} + ${items.length - 2}` : visibleItems;
}

function AdminDashboard() {
  const navigate = useNavigate();
  const admin = getStoredUser();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.get('/admin/dashboard')
      .then(({ data }) => {
        if (!active) return;
        setDashboard(data);
        setErrorMessage('');
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/admin' } } });
          return;
        }
        if (error.response?.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setErrorMessage(error.response?.data?.message || 'Unable to load the atelier dashboard. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, reloadKey]);

  function signOut() {
    clearAuth();
    navigate('/login');
  }

  const metrics = dashboard
    ? [
        {
          label: '30-Day Order Value',
          value: formatPrice(dashboard.summary.orderValueLast30Days),
          detail: 'Placed order value, excluding cancellations',
        },
        {
          label: 'Active Orders',
          value: dashboard.summary.activeOrders.toLocaleString('en-PK'),
          detail: 'Orders not yet delivered or cancelled',
        },
        {
          label: 'Registered Clients',
          value: dashboard.summary.registeredClients.toLocaleString('en-PK'),
          detail: 'Customer accounts',
        },
        {
          label: 'Returning Clients',
          value: `${dashboard.summary.returningClientPercent}%`,
          detail: 'Clients with more than one order',
        },
      ]
    : [];

  return (
    <div className="flex min-h-screen bg-light-surface text-light-on-surface antialiased">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-light-outline-variant bg-light-surface-container-low lg:flex">
        <div>
          <div className="flex h-20 items-center gap-2.5 border-b border-light-outline-variant px-6">
            <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            </svg>
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest">Libaas</Link>
          </div>
          <nav aria-label="Admin navigation" className="flex flex-col gap-1 p-4">
            <span className="px-3 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Atelier Admin</span>
            {navigation.map((item, index) => (
              item.href.startsWith('/')
                ? (
                    <Link key={item.label} to={item.href} className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  )
                : (
                    <a key={item.label} href={item.href} aria-current={index === 0 ? 'page' : undefined} className={`flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md transition-colors ${index === 0 ? 'border-l-2 border-accent bg-sage-green text-light-primary' : 'text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary'}`}>
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{item.icon}</span>
                      <span>{item.label}</span>
                    </a>
                  )
            ))}
          </nav>
        </div>
        <div className="border-t border-light-outline-variant p-4">
          <Link to="/" className="flex items-center gap-2.5 rounded-sm px-3 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">open_in_new</span>
            <span>View Storefront</span>
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-light-outline-variant bg-light-surface px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest lg:hidden">Libaas</Link>
            <div className="hidden flex-col sm:flex">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Administration</span>
              <span className="font-body text-body-md text-light-on-surface-variant">{dashboard ? formatDate(dashboard.generatedAt) : 'Dashboard'}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden flex-col items-end sm:flex">
              <span className="font-body text-body-md font-medium text-light-on-surface">{admin?.name || 'Atelier Admin'}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Administrator</span>
            </div>
            <Link to="/collections" className="inline-flex items-center gap-2 rounded-sm bg-light-primary px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container sm:px-5">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">checkroom</span>
              <span className="hidden sm:inline">View Catalog</span>
              <span className="sm:hidden">Catalog</span>
            </Link>
            <button type="button" onClick={signOut} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Sign Out</button>
          </div>
        </header>

        <nav aria-label="Admin sections" className="flex gap-5 overflow-x-auto border-b border-light-outline-variant bg-light-surface-container-low px-5 py-3 lg:hidden">
          {navigation.map((item) => (
            item.href.startsWith('/')
              ? <Link key={item.label} to={item.href} className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">{item.label}</Link>
              : <a key={item.label} href={item.href} className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">{item.label}</a>
          ))}
        </nav>

        <main id="overview" className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:gap-10 lg:px-10 lg:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-accent" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier operations</span>
              </div>
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Atelier Overview</h1>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant">Live order and client data from this store.</p>
          </div>

          {loading && <p role="status" className="font-body text-body-md text-light-on-surface-variant">Loading dashboard data...</p>}
          {errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-light-outline-variant bg-ivory px-5 py-4">
              <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
              <button type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Try again</button>
            </div>
          )}

          {dashboard && (
            <>
              <section id="clients" aria-label="Key metrics" className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {metrics.map((metric, index) => (
                  <article key={metric.label} className={`flex min-h-40 flex-col justify-between gap-4 rounded-sm p-6 ${metricStyles[index].background}`}>
                    <span className={`font-label text-label-sm uppercase tracking-widest ${metricStyles[index].text}`}>{metric.label}</span>
                    <span className={`break-words font-headline text-headline-md tabular-nums ${metricStyles[index].value}`}>{metric.value}</span>
                    <span className={`font-body text-body-sm ${metricStyles[index].detail}`}>{metric.detail}</span>
                  </article>
                ))}
              </section>

              <section className="grid grid-cols-1 items-start gap-6 xl:grid-cols-12 xl:gap-8">
                <div id="recent-orders" className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory xl:col-span-8">
                  <div className="flex items-center justify-between border-b border-light-outline-variant px-5 py-5 sm:px-6">
                    <div>
                      <h2 className="font-headline text-headline-md text-light-on-surface">Recent Orders</h2>
                      <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">Latest customer orders across the store.</p>
                    </div>
                    <Link to="/admin/orders" className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Manage Orders</Link>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] border-collapse text-left">
                      <thead>
                        <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                          <th className="px-5 py-3.5 font-medium sm:px-6">Order</th>
                          <th className="px-5 py-3.5 font-medium sm:px-6">Client</th>
                          <th className="px-5 py-3.5 font-medium sm:px-6">Silhouettes</th>
                          <th className="px-5 py-3.5 font-medium sm:px-6">Status</th>
                          <th className="px-5 py-3.5 text-right font-medium sm:px-6">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                        {dashboard.recentOrders.length ? dashboard.recentOrders.map((order) => (
                          <tr key={order.reference} className="transition-colors hover:bg-light-surface">
                            <td className="whitespace-nowrap px-5 py-4 font-mono text-mono-sm text-light-on-surface sm:px-6">{order.reference}</td>
                            <td className="px-5 py-4 text-light-on-surface sm:px-6">{order.clientName}</td>
                            <td className="max-w-52 px-5 py-4 text-light-on-surface-variant sm:px-6">{formatItems(order.items)}</td>
                            <td className="px-5 py-4 sm:px-6">
                              <span className={`inline-flex whitespace-nowrap rounded-sm px-2.5 py-1 font-label text-label-sm uppercase tracking-wide ${getStatusClass(order.status)}`}>{getStatusLabel(order.status)}</span>
                            </td>
                            <td className="whitespace-nowrap px-5 py-4 text-right tabular-nums text-light-on-surface sm:px-6">{formatPrice(order.total)}</td>
                          </tr>
                        )) : (
                          <tr>
                            <td colSpan="5" className="px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">No customer orders have been placed yet.</td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex flex-col gap-6 xl:col-span-4">
                  <section id="sales-breakdown" className="flex flex-col gap-5 rounded-sm bg-sand-beige p-6">
                    <div>
                      <h2 className="font-headline text-headline-md text-light-on-surface">Top Silhouettes</h2>
                      <p className="mt-1 font-body text-body-sm text-light-on-surface-variant">Ranked by units included in orders.</p>
                    </div>
                    {dashboard.topSilhouettes.length ? (
                      <div className="flex flex-col divide-y divide-light-outline-variant">
                        {dashboard.topSilhouettes.map((item) => (
                          <div key={item.id} className="flex items-center gap-4 py-3">
                            <div className="h-14 w-11 shrink-0 overflow-hidden rounded-sm bg-ivory">
                              {item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col">
                              <span className="truncate font-headline text-title-lg text-light-on-surface">{item.name}</span>
                              <span className="font-body text-body-sm text-light-on-surface-variant">{item.units} {item.units === 1 ? 'piece' : 'pieces'} · {formatPrice(item.orderValue)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-sm bg-ivory/70 px-4 py-5 font-body text-body-md text-light-on-surface-variant">Sales mix will appear here after orders are placed.</p>
                    )}
                  </section>

                  <section id="stock-watch" className="flex flex-col gap-4 rounded-sm border border-light-outline-variant bg-ivory p-6">
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
                      <h2 className="font-headline text-headline-md text-light-on-surface">Stock Watch</h2>
                      <Link to="/admin/products" className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Catalog</Link>
                    </div>
                    {dashboard.tracking.inventory ? (
                      <p className="font-body text-body-md text-light-on-surface-variant">Inventory levels are available.</p>
                    ) : (
                      <p className="font-body text-body-md text-light-on-surface-variant">Inventory quantities are not tracked in the current catalog.</p>
                    )}
                  </section>
                </div>
              </section>

              {!dashboard.tracking.fittings && (
                <section className="flex flex-col gap-2 rounded-sm border border-light-outline-variant bg-light-surface-container-low p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div>
                    <h2 className="font-headline text-headline-sm text-light-on-surface">Fitting Bookings</h2>
                    <p className="mt-1 font-body text-body-md text-light-on-surface-variant">Fitting appointments are not tracked by the current system.</p>
                  </div>
                  <Link to="/#atelier" className="self-start border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary sm:self-auto">Atelier information</Link>
                </section>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
