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

// Shared column layout for the list header and rows; stacks on small screens.
const rowGrid = 'md:grid md:grid-cols-[minmax(0,1fr)_7rem_10rem_9rem]';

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

        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-accent" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Catalog</span>
              </div>
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Manage Silhouettes</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {summary.active} active · {summary.lowStock} low stock · {summary.untracked} not tracked
              </p>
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

          <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div role="tablist" aria-label="Filter silhouettes by collection" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {filters.map((item) => (
                <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`pb-1 font-label text-label-sm uppercase tracking-widest transition-colors ${filter === item.value ? 'border-b border-accent text-light-primary' : 'border-b border-transparent text-light-on-surface-variant hover:text-light-primary'}`}>
                  {item.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label htmlFor="catalog-search" className="sr-only">Search silhouettes or SKU</label>
              <input id="catalog-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search silhouette or SKU..." className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0 sm:w-60" />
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
          </section>

          <section aria-label="Silhouettes" className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
            <div className={`hidden items-center gap-6 border-b border-light-outline-variant bg-light-surface-container-low px-6 py-3.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant ${rowGrid}`}>
              <span>Silhouette</span>
              <span>Price</span>
              <span>Stock</span>
              <span>Actions</span>
            </div>
            <ul className="divide-y divide-light-outline-variant font-body text-body-md">
              {visibleProducts.map((product) => {
                const draft = getStockDraft(product);
                const dirty = draft !== (product.stock === null ? '' : String(product.stock));
                const [stateLabel, stateColor] = stockStateStyles[getStockState(product.stock, summary.lowStockThreshold)];
                return (
                  <li key={product.id} className={`grid gap-x-6 gap-y-3 px-5 py-4 transition-colors hover:bg-light-surface sm:px-6 md:items-center ${rowGrid}`}>
                    <div className="flex min-w-0 items-center gap-3">
                      {product.image
                        ? <img src={product.image} alt="" className="h-14 w-11 shrink-0 rounded-sm object-cover" />
                        : <span className="h-14 w-11 shrink-0 rounded-sm bg-light-surface-container" aria-hidden="true" />}
                      <div className="flex min-w-0 flex-col">
                        <span className="flex items-center gap-2">
                          <span className="truncate font-headline text-title-lg text-light-on-surface">{product.name}</span>
                          {!product.active && <span className="shrink-0 rounded-sm bg-light-surface-container px-2 py-0.5 font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant">Archived</span>}
                        </span>
                        <span className="truncate text-body-sm text-light-on-surface-variant"><span className="font-mono text-mono-sm">{product.sku}</span> · {product.capsule}</span>
                      </div>
                    </div>
                    <span className="whitespace-nowrap tabular-nums text-light-primary">{formatPrice(product.price)}</span>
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
                    <div className="flex items-baseline gap-5 font-label text-label-sm uppercase tracking-widest">
                      <Link to={`/admin/products/${product.id}/edit`} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80">Edit</Link>
                      <button type="button" disabled={busyProductId === product.id} onClick={() => toggleArchive(product)} className="border-b border-transparent pb-0.5 uppercase tracking-widest text-light-on-surface-variant transition-colors hover:border-light-outline-variant hover:text-light-primary disabled:opacity-50">
                        {busyProductId === product.id ? 'Saving' : product.active ? 'Archive' : 'Restore'}
                      </button>
                    </div>
                  </li>
                );
              })}
              {loading && <li className="px-6 py-12 text-center text-light-on-surface-variant">Loading atelier catalog...</li>}
              {!loading && visibleProducts.length === 0 && <li className="px-6 py-12 text-center text-light-on-surface-variant">No silhouettes match these filters.</li>}
            </ul>
          </section>
        </main>
      </div>

    </div>
  );
}

export default AdminProducts;
