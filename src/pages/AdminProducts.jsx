import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import api from '../services/api';

const emptyForm = {
  name: '',
  sku: '',
  capsule: '',
  category: 'pret',
  fabricType: 'cotton',
  price: '',
  material: '',
  colorway: '',
  description: '',
  image: '',
  alt: '',
  stock: '',
};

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

function getStockLabel(stock) {
  if (stock === null) return 'Not tracked';
  if (stock === 0) return 'Out of stock';
  if (stock <= 5) return `${stock} · Low stock`;
  return `${stock} · In stock`;
}

function getFormValues(product) {
  if (!product) return emptyForm;
  return {
    name: product.name,
    sku: product.sku,
    capsule: product.capsule,
    category: product.category,
    fabricType: product.fabricType,
    price: String(product.price),
    material: product.material,
    colorway: product.colorway,
    description: product.description,
    image: product.image,
    alt: product.alt || '',
    stock: product.stock === null ? '' : String(product.stock),
  };
}

function AdminProducts() {
  const navigate = useNavigate();
  const admin = getStoredUser();
  const [products, setProducts] = useState([]);
  const [summary, setSummary] = useState({ active: 0, lowStock: 0, untracked: 0, capsules: 0 });
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('active');
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [busyProductId, setBusyProductId] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.get('/admin/products')
      .then(({ data }) => {
        if (!active) return;
        setProducts(data.products || []);
        setSummary(data.summary || { active: 0, lowStock: 0, untracked: 0, capsules: 0 });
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
      if (!query) return true;
      return [product.name, product.sku, product.capsule]
        .some((value) => value.toLowerCase().includes(query));
    });
  }, [filter, products, search, statusFilter]);

  function openCreateForm() {
    setEditingProduct(null);
    setForm(emptyForm);
    setErrorMessage('');
    setFormOpen(true);
  }

  function openEditForm(product) {
    setEditingProduct(product);
    setForm(getFormValues(product));
    setErrorMessage('');
    setFormOpen(true);
  }

  async function submitProduct(event) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage('');
    setNotice('');

    const payload = {
      ...form,
      price: Number(form.price),
      stock: form.stock === '' ? null : Number(form.stock),
    };

    try {
      if (editingProduct) {
        await api.patch(`/admin/products/${editingProduct.id}`, payload);
        setNotice(`${form.name} has been updated.`);
      } else {
        await api.post('/admin/products', payload);
        setNotice(`${form.name} has been added to the catalog.`);
      }
      setFormOpen(false);
      setReloadKey((key) => key + 1);
    } catch (error) {
      setErrorMessage(error.response?.data?.message || 'Unable to save this silhouette. Please try again.');
    } finally {
      setSaving(false);
    }
  }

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
            <Link to="/admin" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">dashboard</span>
              <span>Overview</span>
            </Link>
            <Link to="/admin/products" aria-current="page" className="flex items-center gap-3 rounded-sm border-l-2 border-accent bg-sage-green px-3 py-2.5 font-body text-body-md text-light-primary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">checkroom</span>
              <span>Silhouettes</span>
            </Link>
            <Link to="/admin#stock-watch" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">inventory_2</span>
              <span>Atelier Stock</span>
            </Link>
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
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Catalog</span>
              <span className="font-body text-body-md text-light-on-surface-variant">Manage silhouettes and stock</span>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden flex-col items-end sm:flex">
              <span className="font-body text-body-md font-medium text-light-on-surface">{admin?.name || 'Atelier Admin'}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Administrator</span>
            </div>
            <button type="button" onClick={signOut} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Sign Out</button>
          </div>
        </header>

        <nav aria-label="Admin sections" className="flex gap-5 overflow-x-auto border-b border-light-outline-variant bg-light-surface-container-low px-5 py-3 lg:hidden">
          <Link to="/admin" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Overview</Link>
          <Link to="/admin/products" aria-current="page" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-primary">Silhouettes</Link>
          <Link to="/collections" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">View Catalog</Link>
        </nav>

        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:gap-10 lg:px-10 lg:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3">
                <span className="h-px w-6 bg-accent" aria-hidden="true" />
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Catalog</span>
              </div>
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Manage Silhouettes</h1>
              <p className="font-body text-body-md text-light-on-surface-variant">Edit product details, availability, and tracked inventory.</p>
            </div>
            <button type="button" onClick={openCreateForm} className="inline-flex items-center justify-center gap-2 self-start rounded-sm bg-light-primary px-5 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container sm:self-auto">
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">add</span>
              Add Silhouette
            </button>
          </div>

          {notice && <p role="status" className="rounded-sm border border-light-outline-variant bg-sage-green px-4 py-3 font-body text-body-md text-light-primary">{notice}</p>}
          {errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-light-outline-variant bg-ivory px-5 py-4">
              <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
              {!formOpen && <button type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Try again</button>}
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
              <table className="w-full min-w-[900px] border-collapse text-left">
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
                      <td className={`whitespace-nowrap px-5 py-4 sm:px-6 ${product.stock !== null && product.stock <= 5 ? 'text-light-error' : 'text-light-on-surface-variant'}`}>{getStockLabel(product.stock)}</td>
                      <td className="px-5 py-4 sm:px-6">
                        <span className={`inline-flex whitespace-nowrap rounded-sm px-2.5 py-1 font-label text-label-sm uppercase tracking-wide ${product.active ? 'bg-sage-green text-light-primary' : 'bg-light-surface-container text-light-on-surface-variant'}`}>
                          {product.active ? 'Active' : 'Archived'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <div className="inline-flex items-center gap-4 font-label text-label-sm uppercase tracking-widest">
                          <button type="button" onClick={() => openEditForm(product)} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80">Edit</button>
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

      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-light-on-surface/40 p-4 py-8 sm:items-center">
          <section role="dialog" aria-modal="true" aria-labelledby="product-form-title" className="w-full max-w-3xl rounded-sm border border-light-outline-variant bg-light-surface p-5 shadow-xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Catalog</span>
                <h2 id="product-form-title" className="mt-1 font-headline text-headline-md text-light-on-surface">{editingProduct ? 'Edit Silhouette' : 'Add Silhouette'}</h2>
              </div>
              <button type="button" onClick={() => setFormOpen(false)} aria-label="Close product form" className="material-symbols-outlined text-light-on-surface-variant hover:text-light-primary">close</button>
            </div>
            {errorMessage && <p role="alert" className="mb-4 rounded-sm bg-light-error-container px-4 py-3 font-body text-body-md text-light-on-error-container">{errorMessage}</p>}
            <form onSubmit={submitProduct} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Silhouette name
                <input required maxLength="100" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                SKU
                <input required maxLength="40" value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-mono text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Capsule
                <input required maxLength="80" value={form.capsule} onChange={(event) => setForm({ ...form, capsule: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Price (PKR)
                <input required type="number" min="1" step="1" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Category
                <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0">
                  <option value="pret">Pret</option>
                  <option value="formals">Formals</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Fabric
                <select value={form.fabricType} onChange={(event) => setForm({ ...form, fabricType: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0">
                  <option value="organza">Organza</option>
                  <option value="silk">Raw Silk</option>
                  <option value="cotton">Cotton</option>
                  <option value="lawn">Lawn</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Material details
                <input required maxLength="140" value={form.material} onChange={(event) => setForm({ ...form, material: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Colorway
                <input required maxLength="80" value={form.colorway} onChange={(event) => setForm({ ...form, colorway: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant sm:col-span-2">
                Image URL
                <input required type="url" maxLength="2048" value={form.image} onChange={(event) => setForm({ ...form, image: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant sm:col-span-2">
                Image description (optional)
                <input maxLength="180" value={form.alt} onChange={(event) => setForm({ ...form, alt: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                Stock quantity
                <input type="number" min="0" step="1" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} placeholder="Blank = not tracked" className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <p className="self-end pb-2 font-body text-body-sm text-light-on-surface-variant">Leave blank for made-to-order or untracked inventory.</p>
              <label className="flex flex-col gap-1.5 font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant sm:col-span-2">
                Description
                <textarea required maxLength="1200" rows="3" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-body-md normal-case tracking-normal text-light-on-surface focus:border-light-primary focus:ring-0" />
              </label>
              <div className="mt-2 flex justify-end gap-3 sm:col-span-2">
                <button type="button" onClick={() => setFormOpen(false)} className="rounded-sm border border-light-outline-variant px-5 py-3 font-label text-label-sm uppercase tracking-widest text-light-primary">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-sm bg-light-primary px-5 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-60">{saving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Add Silhouette'}</button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
