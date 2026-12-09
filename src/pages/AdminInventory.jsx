import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AdminLayout, PageHeading } from '../components/AdminNav';
import { clearAuth } from '../services/auth';
import api from '../services/api';

const filters = [
  { value: 'all', label: 'All' },
  { value: 'low', label: 'Low Stock' },
  { value: 'out', label: 'Out of Stock' },
  { value: 'untracked', label: 'Not Tracked' },
];

function getState(product, threshold) {
  if (product.stock === null) return 'untracked';
  if (product.stock === 0) return 'out';
  if (product.stock <= threshold) return 'low';
  return 'ok';
}

const stateLabels = {
  untracked: ['Not tracked', 'bg-light-surface-container text-light-on-surface-variant'],
  out: ['Out of stock', 'bg-blush-pink text-light-error'],
  low: ['Low stock', 'bg-soft-lavender text-light-on-surface'],
  ok: ['In stock', 'bg-sage-green text-light-primary'],
};

function AdminInventory() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [threshold, setThreshold] = useState(5);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState({});
  const [busyId, setBusyId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  function handleAuthError(error) {
    if (error.response?.status === 401) {
      clearAuth();
      navigate('/login', { replace: true, state: { from: { pathname: '/admin/inventory' } } });
      return true;
    }
    if (error.response?.status === 403) {
      navigate('/', { replace: true });
      return true;
    }
    return false;
  }

  useEffect(() => {
    let active = true;
    api.get('/admin/products')
      .then(({ data }) => {
        if (!active) return;
        setProducts((data.products || []).filter((product) => product.active));
        setThreshold(data.summary?.lowStockThreshold ?? 5);
        setErrorMessage('');
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/admin/inventory' } } });
          return;
        }
        if (error.response?.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setErrorMessage(error.response?.data?.message || 'Unable to load inventory. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [navigate, reloadKey]);

  const counts = useMemo(() => {
    const result = { low: 0, out: 0, untracked: 0, units: 0 };
    for (const product of products) {
      const state = getState(product, threshold);
      if (state in result) result[state] += 1;
      if (product.stock !== null) result.units += product.stock;
    }
    return result;
  }, [products, threshold]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return products.filter((product) => {
      if (filter !== 'all' && getState(product, threshold) !== filter) return false;
      if (!query) return true;
      return [product.name, product.sku, product.capsule].some((value) => value?.toLowerCase().includes(query));
    });
  }, [products, filter, search, threshold]);

  function getDraft(product) {
    return drafts[product.id] ?? (product.stock === null ? '' : String(product.stock));
  }

  async function saveStock(product) {
    const raw = getDraft(product).trim();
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
      setDrafts((current) => {
        const { [product.id]: _removed, ...rest } = current;
        return rest;
      });
      return;
    }

    setBusyId(product.id);
    setErrorMessage('');
    setNotice('');
    try {
      const { data } = await api.patch(`/admin/products/${encodeURIComponent(product.id)}/stock`, { stock });
      setProducts((current) => current.map((item) => (item.id === product.id ? { ...item, stock: data.product.stock } : item)));
      setDrafts((current) => {
        const { [product.id]: _removed, ...rest } = current;
        return rest;
      });
      setNotice(`${product.name} stock updated.`);
    } catch (error) {
      if (handleAuthError(error)) return;
      setErrorMessage(error.response?.data?.message || 'Unable to update stock. Please try again.');
    } finally {
      setBusyId('');
    }
  }

  const metrics = [
    { label: 'Units in Stock', value: counts.units, background: 'bg-sage-green' },
    { label: 'Low Stock', value: counts.low, background: 'bg-soft-lavender' },
    { label: 'Out of Stock', value: counts.out, background: 'bg-blush-pink' },
    { label: 'Not Tracked', value: counts.untracked, background: 'bg-powder-blue' },
  ];

  return (
    <AdminLayout active="inventory" eyebrow="Atelier Inventory" subtitle="Track and adjust stock levels">
      <PageHeading eyebrow="Atelier Inventory" title="Inventory" description={`Items at or below ${threshold} units are flagged as low stock. Change this in Settings.`} />

      {notice && <p role="status" className="rounded-sm border border-light-outline-variant bg-sage-green px-4 py-3 font-body text-body-md text-light-primary">{notice}</p>}
      {errorMessage && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-light-outline-variant bg-ivory px-5 py-4">
          <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
          <button type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Reload</button>
        </div>
      )}

      <section aria-label="Inventory summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.label} className={`flex min-h-28 flex-col justify-between gap-4 rounded-sm p-5 ${metric.background}`}>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">{metric.label}</span>
            <span className="font-headline text-headline-md tabular-nums text-light-on-surface">{metric.value.toLocaleString('en-PK')}</span>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-4 border-y border-light-outline-variant py-5 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filter by stock level" className="flex flex-wrap items-center gap-5">
          {filters.map((item) => (
            <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`pb-1 font-label text-label-sm uppercase tracking-widest transition-colors ${filter === item.value ? 'border-b border-accent text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary'}`}>{item.label}</button>
          ))}
        </div>
        <label htmlFor="inventory-search" className="sr-only">Search silhouette, SKU or capsule</label>
        <input id="inventory-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search silhouette or SKU..." className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0 lg:w-72" />
      </section>

      <section className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
        <div className="overflow-x-auto">
          <table className="w-full min-w-200 border-collapse text-left">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                <th className="px-5 py-3.5 font-medium sm:px-6">Silhouette</th>
                <th className="px-5 py-3.5 font-medium sm:px-6">SKU</th>
                <th className="px-5 py-3.5 font-medium sm:px-6">Status</th>
                <th className="px-5 py-3.5 font-medium sm:px-6">Stock</th>
                <th className="px-5 py-3.5 text-right font-medium sm:px-6">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
              {visibleProducts.map((product) => {
                const [label, badge] = stateLabels[getState(product, threshold)];
                const draft = getDraft(product);
                const dirty = draft !== (product.stock === null ? '' : String(product.stock));
                return (
                  <tr key={product.id} className="transition-colors hover:bg-light-surface">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex min-w-56 items-center gap-3">
                        <img src={product.image} alt="" className="h-14 w-11 rounded-sm object-cover" />
                        <div className="flex min-w-0 flex-col">
                          <span className="truncate font-headline text-title-lg text-light-on-surface">{product.name}</span>
                          <span className="text-body-sm text-light-on-surface-variant">{product.capsule}</span>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 font-mono text-mono-sm sm:px-6">{product.sku}</td>
                    <td className="px-5 py-4 sm:px-6"><span className={`inline-flex whitespace-nowrap rounded-sm px-2.5 py-1 font-label text-label-sm uppercase tracking-wide ${badge}`}>{label}</span></td>
                    <td className="px-5 py-4 sm:px-6">
                      <label className="sr-only" htmlFor={`stock-${product.id}`}>Stock for {product.name}</label>
                      <input
                        id={`stock-${product.id}`}
                        type="number"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        placeholder="Not tracked"
                        value={draft}
                        onChange={(event) => setDrafts((current) => ({ ...current, [product.id]: event.target.value }))}
                        onKeyDown={(event) => { if (event.key === 'Enter') saveStock(product); }}
                        className="w-32 rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-md tabular-nums text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0"
                      />
                    </td>
                    <td className="px-5 py-4 text-right font-label text-label-sm uppercase tracking-widest sm:px-6">
                      <div className="inline-flex items-center gap-4">
                        <button type="button" disabled={!dirty || busyId === product.id} onClick={() => saveStock(product)} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80 disabled:cursor-not-allowed disabled:border-transparent disabled:text-light-outline">{busyId === product.id ? 'Saving' : 'Save'}</button>
                        <Link to={`/admin/products/${product.id}/edit`} className="text-light-on-surface-variant hover:text-light-primary">Edit</Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {loading && <tr><td colSpan="5" className="px-6 py-12 text-center text-light-on-surface-variant">Loading inventory...</td></tr>}
              {!loading && !errorMessage && visibleProducts.length === 0 && <tr><td colSpan="5" className="px-6 py-12 text-center text-light-on-surface-variant">No silhouettes match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminInventory;
