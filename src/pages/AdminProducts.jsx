import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import api from '../services/api';
import AdminAccountMenu from '../components/AdminAccountMenu';
import AdminMobileNav from '../components/AdminMobileNav';
import AdminSidebar from '../components/AdminSidebar';

const filters = [
  { value: 'all', label: 'All Pieces' },
  { value: 'pret', label: 'Pret' },
  { value: 'formals', label: 'Formals' },
  { value: 'organza', label: 'Organza' },
  { value: 'silk', label: 'Raw Silk' },
];

function formatPrice(price) {
  return `PKR ${Number(price || 0).toLocaleString('en-PK')}`;
}

const stockFilters = [
  { value: 'all', label: 'All stock levels' },
  { value: 'low', label: 'Low stock' },
  { value: 'out', label: 'Out of stock' },
  { value: 'untracked', label: 'Not tracked' },
];

function getStockState(stock, threshold) {
  if (stock === null) return 'untracked';
  if (stock === 0) return 'out';
  if (stock <= threshold) return 'low';
  return 'ok';
}

const stockStateStyles = {
  untracked: ['Not tracked', 'text-light-on-surface-variant'],
  out: ['Out of stock', 'text-light-error'],
  low: ['Low stock', 'text-light-error'],
  ok: ['In stock', 'text-light-on-surface-variant'],
};

function AdminProducts() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const admin = getStoredUser();
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({ active: 0, lowStock: 0, untracked: 0, capsules: 0, lowStockThreshold: 5 });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active');
  const initialStock = searchParams.get('stock');
  const [stockFilter, setStockFilter] = useState(stockFilters.some((item) => item.value === initialStock) ? initialStock : 'all');
  const [stockDrafts, setStockDrafts] = useState({});
  const [busyStockId, setBusyStockId] = useState('');
  const [busyProductId, setBusyProductId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.get('/admin/products')
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.products || []);
        setSummary(data.summary || { active: 0, lowStock: 0, untracked: 0, capsules: 0, lowStockThreshold: 5 });
        setErrorMessage('');
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/admin/products' } } });
          return;
        }
        if (error.response?.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setErrorMessage(error.response?.data?.message || 'Unable to load the atelier catalog. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, reloadKey]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      if (statusFilter === 'active' && !product.active) return false;
      if (statusFilter === 'archived' && product.active) return false;
      if (filter !== 'all' && !product.categories.includes(filter)) return false;
      if (stockFilter !== 'all') {
        const state = getStockState(product.stock, summary.lowStockThreshold);
        // "Low stock" includes out-of-stock items, matching the summary count.
        if (stockFilter === 'low' ? !['low', 'out'].includes(state) : state !== stockFilter) return false;
      }
      if (!query) return true;
      return [product.name, product.sku, product.capsule]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [filter, products, search, statusFilter, stockFilter, summary.lowStockThreshold]);

  async function toggleArchive(product) {
    const action = product.active ? 'archive' : 'restore';
    if (product.active && !window.confirm(`Archive ${product.name}? It will no longer appear in the storefront.`)) return;

    setBusyProductId(product.id);
    setErrorMessage('');
    setNotice('');
    try {
      if (product.active) {
        await api.delete(`/admin/products/${product.id}`);
        setNotice(`${product.name} has been archived.`);
      } else {
        await api.patch(`/admin/products/${product.id}`, { active: true });
        setNotice(`${product.name} has been restored.`);
      }
      setReloadKey((key) => key + 1);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || `Unable to ${action} this silhouette. Please try again.`);
    } finally {
      setBusyProductId('');
    }
  }

  function getStockDraft(product) {
    return stockDrafts[product.id] ?? (product.stock === null ? '' : String(product.stock));
  }

  function clearStockDraft(productId) {
    setStockDrafts((current) => {
      const next = { ...current };
      delete next[productId];
      return next;
    });
  }

  async function saveStock(product) {
    const raw = getStockDraft(product).trim();
    let stock = null;
    if (raw !== '') {
      stock = Number(raw);
      if (!Number.isSafeInteger(stock) || stock < 0) {
        setNotice('');
        setErrorMessage('Stock must be a whole number of 0 or more, or blank to stop tracking.');
        return;
      }
    }
    if (stock === product.stock) {
      clearStockDraft(product.id);
      return;
    }

    setBusyStockId(product.id);
    setErrorMessage('');
    setNotice('');
    try {
      await api.patch(`/admin/products/${encodeURIComponent(product.id)}/stock`, { stock });
      clearStockDraft(product.id);
      setNotice(`${product.name} stock updated.`);
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: '/admin/products' } } });
        return;
      }
      if (error.response?.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(error.response?.data?.message || 'Unable to update stock. Please try again.');
    } finally {
      setBusyStockId('');
    }
  }

  function signOut() {
    clearAuth();
    navigate('/login');
  }

  const metrics = [
    { label: 'Active Silhouettes', value: summary.active, background: 'bg-sage-green' },
    { label: 'Low Stock', value: summary.lowStock, background: 'bg-blush-pink' },
    { label: 'Untracked Inventory', value: summary.untracked, background: 'bg-powder-blue' },
    { label: 'Active Capsules', value: summary.capsules, background: 'bg-soft-lavender' },
  ];

  return (
    <div className="flex min-h-screen bg-light-surface text-light-on-surface antialiased">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-light-outline-variant bg-light-surface px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest lg:hidden">Libaas</Link>
            <div className="hidden flex-col sm:flex">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Catalog</span>
              <span className="font-body text-body-md text-light-on-surface-variant">Manage silhouettes and stock</span>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <AdminAccountMenu admin={admin} onSignOut={signOut} />
          </div>
        </header>

        <AdminMobileNav />

        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:gap-10 lg:px-10 lg:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-accent" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Catalog</span>
              </div>
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Manage Silhouettes</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">Edit product details and availability, and update stock levels inline. Items at or below {summary.lowStockThreshold} units are flagged as low stock.</p>
            </div>
            <Link to="/admin/products/new" className="inline-flex items-center justify-center gap-2 self-start rounded-sm bg-light-primary px-5 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container sm:self-auto">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">add</span>
              Add Silhouette
            </Link>
          </div>

          {notice && <p role="status" className="rounded-sm border border-light-outline-variant bg-sage-green px-4 py-3 font-body text-body-md text-light-primary">{notice}</p>}
          {errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-light-outline-variant bg-ivory px-5 py-4">
              <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
              <button type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Try again</button>
            </div>
          )}

          <section aria-label="Catalog summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <article key={metric.label} className={`flex min-h-32 flex-col justify-between gap-4 rounded-sm p-5 ${metric.background}`}>
                <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">{metric.label}</span>
                <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{metric.value.toLocaleString('en-PK')}</span>
              </article>
            ))}
          </section>

          <section className="flex flex-col gap-5 border-y border-light-outline-variant py-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div role="tablist" aria-label="Filter silhouettes by collection" className="flex flex-wrap items-center gap-5">
                {filters.map((item) => (
                  <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`pb-1 font-label text-label-sm uppercase tracking-widest transition-colors ${filter === item.value ? 'border-b border-accent text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary'}`}>
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label htmlFor="catalog-search" className="sr-only">Search silhouettes or SKU</label>
                <input id="catalog-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search silhouette or SKU..." className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0 sm:w-64" />
                <label htmlFor="stock-filter" className="sr-only">Filter by stock level</label>
                <select id="stock-filter" value={stockFilter} onChange={(event) => setStockFilter(event.target.value)} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0">
                  {stockFilters.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </select>
                <label htmlFor="availability-filter" className="sr-only">Filter by availability</label>
                <select id="availability-filter" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0">
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                  <option value="all">All availability</option>
                </select>
              </div>
            </div>
            <span className="font-body text-body-sm text-light-on-surface-variant">{visibleProducts.length} silhouettes</span>
          </section>

          <section id="catalog-table" className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
            <div className="overflow-x-auto">
              <table className="w-full min-w-240 border-collapse text-left">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                    <th className="px-5 py-3.5 font-medium sm:px-6">Silhouette</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">SKU</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Capsule</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Price</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Stock</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Availability</th>
                    <th className="px-5 py-3.5 text-right font-medium sm:px-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                  {visibleProducts.map((product) => (
                    <tr key={product.id} className="transition-colors hover:bg-light-surface">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex min-w-56 items-center gap-3">
                          <img src={product.image} alt="" className="h-14 w-11 rounded-sm object-cover" />
                          <div className="flex min-w-0 flex-col">
                            <span className="truncate font-headline text-title-lg text-light-on-surface">{product.name}</span>
                            <span className="text-body-sm text-light-on-surface-variant">{product.material}</span>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-mono-sm text-light-on-surface sm:px-6">{product.sku}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-light-on-surface-variant sm:px-6">{product.capsule}</td>
                      <td className="whitespace-nowrap px-5 py-4 tabular-nums text-light-primary sm:px-6">{formatPrice(product.price)}</td>
                      <td className="px-5 py-4 sm:px-6">
                        {(() => {
                          const draft = getStockDraft(product);
                          const dirty = draft !== (product.stock === null ? '' : String(product.stock));
                          const [stateLabel, stateColor] = stockStateStyles[getStockState(product.stock, summary.lowStockThreshold)];
                          return (
                            <div className="flex flex-col gap-1">
                              <div className="flex items-center gap-3">
                                <label className="sr-only" htmlFor={`stock-${product.id}`}>Stock for {product.name}</label>
                                <input
                                  id={`stock-${product.id}`}
                                  type="number"
                                  min="0"
                                  step="1"
                                  inputMode="numeric"
                                  placeholder="—"
                                  value={draft}
                                  onChange={(event) => setStockDrafts((current) => ({ ...current, [product.id]: event.target.value }))}
                                  onKeyDown={(event) => { if (event.key === 'Enter') saveStock(product); }}
                                  className="w-20 rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-md tabular-nums text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0"
                                />
                                {dirty && (
                                  <button type="button" disabled={busyStockId === product.id} onClick={() => saveStock(product)} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary hover:opacity-80 disabled:opacity-50">
                                    {busyStockId === product.id ? 'Saving' : 'Save'}
                                  </button>
                                )}
                              </div>
                              <span className={`font-label text-label-sm uppercase tracking-wide ${stateColor}`}>{stateLabel}</span>
                            </div>
                          );
                        })()}
                      </td>
                      <td className="px-5 py-4 sm:px-6">
                        <span className={`inline-flex whitespace-nowrap rounded-sm px-2.5 py-1 font-label text-label-sm uppercase tracking-wide ${product.active ? 'bg-sage-green text-light-primary' : 'bg-light-surface-container text-light-on-surface-variant'}`}>
                          {product.active ? 'Active' : 'Archived'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <div className="inline-flex items-center gap-4 font-label text-label-sm uppercase tracking-widest">
                          <Link to={`/admin/products/${product.id}/edit`} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80">Edit</Link>
                          <button type="button" disabled={busyProductId === product.id} onClick={() => toggleArchive(product)} className="text-light-on-surface-variant hover:text-light-primary disabled:opacity-50">
                            {busyProductId === product.id ? 'Saving' : product.active ? 'Archive' : 'Restore'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {!loading && visibleProducts.length === 0 && (
                    <tr><td colSpan="7" className="px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">No silhouettes match these filters.</td></tr>
                  )}
                  {loading && (
                    <tr><td colSpan="7" className="px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">Loading atelier catalog...</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

    </div>
  );
}

export default AdminProducts;
