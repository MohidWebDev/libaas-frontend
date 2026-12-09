import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { clearAuth, getStoredUser } from '../services/auth';

const sizes = ['XS', 'S', 'M', 'L', 'Custom'];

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
  alt: '',
  stock: '',
};

const inputClass = 'w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0';
const labelClass = 'font-label text-label-sm uppercase tracking-widest text-light-on-surface';

function getStockStatus(stock) {
  if (stock === '') return 'Made to Order';
  const quantity = Number(stock);
  if (quantity === 0) return 'Out of Stock';
  if (quantity <= 5) return 'Low Stock';
  return 'In Stock';
}

function getImageUrl(imagePath) {
  return new URL(imagePath, api.defaults.baseURL).toString();
}

function AdminProductForm() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const admin = getStoredUser();
  const objectUrls = useRef(new Set());
  const [form, setForm] = useState(emptyForm);
  const [selectedSizes, setSelectedSizes] = useState(['XS', 'S', 'M', 'Custom']);
  const [gallery, setGallery] = useState([]);
  const [loadedProductId, setLoadedProductId] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loadFailure, setLoadFailure] = useState(null);
  const loadError = loadFailure?.productId === productId ? loadFailure.message : '';
  const loading = Boolean(productId) && loadedProductId !== productId && !loadError;

  useEffect(() => () => {
    objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  useEffect(() => {
    if (!productId) {
      return undefined;
    }

    let active = true;
    async function loadProduct() {
      try {
        const { data } = await api.get('/admin/products');
        const product = (data.products || []).find((item) => item.id === productId);
        if (!product) {
          if (active) setLoadFailure({ productId, message: 'This silhouette could not be found.' });
          return;
        }

        let detail = null;
        try {
          ({ data: detail } = await api.get(`/products/${productId}`));
          detail = detail.product;
        } catch (error) {
          if (error.response?.status !== 404) throw error;
        }

        if (!active) return;
        const imageList = detail?.gallery?.length
          ? detail.gallery
          : product.gallery?.length
            ? product.gallery
            : [product.image];
        const primaryImage = detail?.image || product.detailImage || product.image;
        const preservedGallery = [primaryImage, ...imageList.filter((image) => image !== primaryImage)]
          .slice(0, 5)
          .map((url) => ({ url }));

        setForm({
          name: product.name || '',
          sku: product.sku || '',
          capsule: product.capsule || '',
          category: product.category || 'pret',
          fabricType: product.fabricType || 'other',
          price: String(product.price ?? ''),
          material: product.material || '',
          colorway: product.colorway || '',
          description: product.description || '',
          alt: product.alt || '',
          stock: product.stock === null || product.stock === undefined ? '' : String(product.stock),
        });
        setSelectedSizes(product.sizes?.length ? product.sizes : sizes);
        setGallery(preservedGallery);
        setLoadedProductId(productId);
        setLoadFailure(null);
      } catch (error) {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: `/admin/products/${productId}/edit` } } });
          return;
        }
        if (error.response?.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setLoadFailure({
          productId,
          message: error.response?.data?.message || 'Unable to load this silhouette. Please try again.',
        });
      }
    }

    loadProduct();
    return () => {
      active = false;
    };
  }, [navigate, productId]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function toggleSize(size) {
    setSelectedSizes((current) => current.includes(size)
      ? current.filter((item) => item !== size)
      : [...current, size]);
  }

  function addImages(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    if (gallery.length + files.length > 5) {
      setErrorMessage('A silhouette can have up to five images.');
      return;
    }

    const invalidFile = files.find((file) => (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      || file.size > 4 * 1024 * 1024
    ));
    if (invalidFile) {
      setErrorMessage('Choose JPEG, PNG, or WebP images no larger than 4 MB each.');
      return;
    }

    const newImages = files.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      objectUrls.current.add(previewUrl);
      return { file, previewUrl };
    });
    setErrorMessage('');
    setGallery((current) => [...current, ...newImages]);
  }

  function removeImage(index) {
    const image = gallery[index];
    if (image?.previewUrl) {
      URL.revokeObjectURL(image.previewUrl);
      objectUrls.current.delete(image.previewUrl);
    }
    setGallery((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function saveProduct(event) {
    event.preventDefault();
    setErrorMessage('');
    if (!gallery.length) {
      setErrorMessage('Add at least one product image.');
      return;
    }
    if (!selectedSizes.length) {
      setErrorMessage('Select at least one available size.');
      return;
    }

    setSaving(true);
    try {
      const files = gallery.filter((image) => image.file);
      let uploadedImages = [];
      if (files.length) {
        for (const { file } of files) {
          const body = new FormData();
          body.append('images', file);
          const { data } = await api.post('/admin/products/images', body);
          if (!Array.isArray(data.images) || data.images.length !== 1) {
            throw new Error('The image upload did not return a saved image. Please try again.');
          }
          uploadedImages.push(getImageUrl(data.images[0]));
        }
      }

      let uploadIndex = 0;
      const imageUrls = gallery.map((image) => (
        image.file ? uploadedImages[uploadIndex++] : image.url
      ));
      const payload = {
        ...form,
        price: Number(form.price),
        stock: form.stock === '' ? null : Number(form.stock),
        sizes: selectedSizes,
        image: imageUrls[0],
        gallery: imageUrls,
      };

      if (productId) {
        await api.patch(`/admin/products/${productId}`, payload);
      } else {
        await api.post('/admin/products', payload);
      }
      navigate('/admin/products', { replace: true });
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: productId ? `/admin/products/${productId}/edit` : '/admin/products/new' } } });
        return;
      }
      if (error.response?.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(error.response?.data?.message || error.message || 'Unable to save this silhouette. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  const status = getStockStatus(form.stock);
  const previewImage = gallery[0]?.previewUrl || gallery[0]?.url;

  if (loading || loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-light-surface px-6">
        <div className="max-w-lg text-center">
          <p role={loadError ? 'alert' : 'status'} className={`font-body text-body-lg ${loadError ? 'text-light-error' : 'text-light-on-surface-variant'}`}>
            {loadError || 'Loading silhouette...'}
          </p>
          {loadError && <Link to="/admin/products" className="mt-5 inline-block border-b border-accent pb-1 font-label text-label-sm uppercase tracking-widest text-light-primary">Back to Silhouettes</Link>}
        </div>
      </div>
    );
  }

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
            <Link to="/admin" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">dashboard</span>Overview</Link>
            <Link to="/admin/orders" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">receipt_long</span>Orders</Link>
            <Link to="/admin/products" aria-current="page" className="flex items-center gap-3 rounded-sm border-l-2 border-accent bg-sage-green px-3 py-2.5 font-body text-body-md text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">checkroom</span>Silhouettes</Link>
            <Link to="/admin/users" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">group</span>Clients</Link>
            <Link to="/admin#stock-watch" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">inventory_2</span>Atelier Stock</Link>
          </nav>
        </div>
        <div className="border-t border-light-outline-variant p-4"><Link to="/" className="flex items-center gap-2.5 rounded-sm px-3 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-primary"><span className="material-symbols-outlined text-body-lg" aria-hidden="true">open_in_new</span>View Storefront</Link></div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-light-outline-variant bg-light-surface px-5 sm:px-8 lg:px-10">
          <Link to="/admin/products" className="inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-primary"><span className="material-symbols-outlined text-body-lg" aria-hidden="true">arrow_back</span><span className="hidden sm:inline">Back to Silhouettes</span></Link>
          <div className="flex items-center gap-4">
            <div className="hidden flex-col items-end sm:flex"><span className="font-body text-body-md font-medium">{admin?.name || 'Atelier Admin'}</span><span className="font-body text-body-sm text-light-on-surface-variant">Administrator</span></div>
            <Link to={productId ? `/collections/${productId}` : '/collections'} target="_blank" rel="noreferrer" className="rounded-sm border border-light-primary px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-primary hover:bg-sage-green">Preview Live</Link>
          </div>
        </header>
        <nav aria-label="Admin sections" className="flex gap-5 overflow-x-auto border-b border-light-outline-variant bg-light-surface-container-low px-5 py-3 lg:hidden">
          <Link to="/admin" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Overview</Link>
          <Link to="/admin/orders" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Orders</Link>
          <Link to="/admin/products" aria-current="page" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-primary">Silhouettes</Link>
          <Link to="/admin/users" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Clients</Link>
          <Link to="/collections" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">View Catalog</Link>
        </nav>

        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3"><span className="h-px w-6 bg-accent" aria-hidden="true" /><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Atelier Catalog · <span className="font-mono text-mono-sm">{form.sku || 'New Silhouette'}</span></span></div>
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">{productId ? 'Edit Silhouette' : 'Add Silhouette'}</h1>
            </div>
          </div>

          {errorMessage && <p role="alert" className="rounded-sm border border-light-error-container bg-light-error-container px-4 py-3 font-body text-body-md text-light-on-error-container">{errorMessage}</p>}

          <form onSubmit={saveProduct} className="grid grid-cols-1 items-start gap-8 xl:grid-cols-12">
            <div className="flex flex-col gap-8 xl:col-span-8">
              <section className="flex flex-col gap-6 rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                <h2 className="border-b border-light-outline-variant pb-4 font-headline text-headline-md">Silhouette Details</h2>
                <div className="flex flex-col gap-5">
                  <label className="flex flex-col gap-2"><span className={labelClass}>Silhouette Name</span><input required maxLength="100" name="name" value={form.name} onChange={updateField} placeholder="e.g., Neelum Peshwas" className={inputClass} /></label>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-2"><span className={labelClass}>SKU</span><input required maxLength="40" name="sku" value={form.sku} onChange={updateField} placeholder="LB-SS26-014" className={`${inputClass} font-mono`} /></label>
                    <label className="flex flex-col gap-2"><span className={labelClass}>Price (PKR)</span><input required type="number" min="1" max="100000000" step="1" name="price" value={form.price} onChange={updateField} className={`${inputClass} font-mono tabular-nums`} /></label>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-2"><span className={labelClass}>Category</span><select name="category" value={form.category} onChange={updateField} className={inputClass}><option value="pret">Pret</option><option value="formals">Formals</option></select></label>
                    <label className="flex flex-col gap-2"><span className={labelClass}>Seasonal Capsule</span><input required maxLength="80" name="capsule" value={form.capsule} onChange={updateField} placeholder="e.g., Sahil Summer" className={inputClass} /></label>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="flex flex-col gap-2"><span className={labelClass}>Fabric Type</span><select name="fabricType" value={form.fabricType} onChange={updateField} className={inputClass}><option value="organza">Organza</option><option value="silk">Raw Silk</option><option value="cotton">Cotton</option><option value="lawn">Lawn</option><option value="other">Other</option></select></label>
                    <label className="flex flex-col gap-2"><span className={labelClass}>Material Details</span><input required maxLength="140" name="material" value={form.material} onChange={updateField} placeholder="Powder blue organza · Gold zari" className={inputClass} /></label>
                  </div>
                  <label className="flex flex-col gap-2"><span className={labelClass}>Fabric &amp; Colorway Note</span><input required maxLength="80" name="colorway" value={form.colorway} onChange={updateField} placeholder="Powder Blue" className={inputClass} /></label>
                  <label className="flex flex-col gap-2"><span className={labelClass}>Editorial Description</span><textarea required maxLength="1200" rows="4" name="description" value={form.description} onChange={updateField} className={inputClass} /></label>
                  <label className="flex flex-col gap-2"><span className={labelClass}>Image Description</span><input maxLength="180" name="alt" value={form.alt} onChange={updateField} placeholder="Briefly describe the product image" className={inputClass} /></label>
                </div>
              </section>

              <section className="flex flex-col gap-6 rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                <h2 className="border-b border-light-outline-variant pb-4 font-headline text-headline-md">Sizes &amp; Stock</h2>
                <fieldset className="flex flex-col gap-3">
                  <legend className={`${labelClass} mb-3`}>Available Sizes</legend>
                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                    {sizes.map((size) => {
                      const checked = selectedSizes.includes(size);
                      return (
                        <label key={size} className="cursor-pointer">
                          <input type="checkbox" checked={checked} onChange={() => toggleSize(size)} className="sr-only" />
                          <span className={`block rounded-sm border py-2.5 text-center font-label text-label-sm uppercase tracking-widest transition-colors ${checked ? 'border-light-primary bg-light-primary text-light-on-primary' : 'border-light-outline-variant bg-light-surface text-light-on-surface'}`}>{size}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-2"><span className={labelClass}>Atelier Stock Quantity</span><input type="number" min="0" step="1" name="stock" value={form.stock} onChange={updateField} placeholder="Blank = made to order" className={`${inputClass} font-mono tabular-nums`} /></label>
                  <div className="flex flex-col gap-2"><span className={labelClass}>Availability Status</span><p className={`${inputClass} min-h-12 bg-light-surface-container-low`}>{status}</p></div>
                </div>
              </section>

              <section className="flex flex-col gap-6 rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-light-outline-variant pb-4"><h2 className="font-headline text-headline-md">Imagery</h2><span className="font-body text-body-md text-light-on-surface-variant">Up to 5 images · JPEG, PNG or WebP · 4 MB max each</span></div>
                <label className="flex cursor-pointer flex-col items-center gap-2 rounded-sm border border-dashed border-accent bg-sand-beige p-8 text-center transition-colors hover:bg-blush-pink">
                  <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">add_photo_alternate</span>
                  <span className="font-body text-body-lg">Select editorial photographs</span>
                  <span className="font-body text-body-md text-light-on-surface-variant">The first image is the storefront cover</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addImages} className="sr-only" />
                </label>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {gallery.map((image, index) => {
                    const source = image.previewUrl || image.url;
                    return (
                      <article key={`${image.previewUrl || image.url}-${index}`} className="flex flex-col gap-2">
                        <div className="aspect-3/4 overflow-hidden rounded-sm border border-light-outline-variant bg-powder-blue">{source && <img src={source} alt={form.alt || form.name || 'Product image'} className="h-full w-full object-cover" />}</div>
                        <div className="flex items-center justify-between gap-2 font-body text-body-sm">
                          <span className="text-light-on-surface-variant">{index === 0 ? 'Primary image' : `Image ${index + 1}`}</span>
                          <button type="button" onClick={() => removeImage(index)} className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-error">Remove</button>
                        </div>
                      </article>
                    );
                  })}
                  {!gallery.length && <p className="col-span-full py-4 font-body text-body-md text-light-on-surface-variant">No images selected yet.</p>}
                </div>
              </section>
            </div>

            <aside className="flex flex-col gap-6 xl:sticky xl:top-28 xl:col-span-4">
              <section className="flex flex-col gap-5 rounded-sm bg-soft-lavender p-6">
                <div className="flex items-center justify-between"><span className="font-label text-label-sm uppercase tracking-widest">Storefront Preview</span><span className="material-symbols-outlined text-accent" aria-hidden="true">auto_awesome</span></div>
                <article className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
                  <div className="aspect-3/4 overflow-hidden bg-powder-blue">{previewImage && <img src={previewImage} alt={form.alt || form.name || 'Storefront preview'} className="h-full w-full object-cover" />}</div>
                  <div className="flex flex-col gap-1.5 p-5"><h3 className="font-headline text-title-lg text-light-on-surface">{form.name || 'Silhouette Name'}</h3><p className="wrap-break-word font-body text-body-md text-light-on-surface-variant">{form.colorway || 'Fabric & colorway details'}</p><span className="pt-1 font-body text-body-md tabular-nums text-light-primary">PKR {Number(form.price || 0).toLocaleString('en-PK')}</span></div>
                </article>
              </section>
              <section className="flex flex-col gap-3 rounded-sm border border-light-outline-variant bg-ivory p-6">
                <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center rounded-sm bg-light-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60">{saving ? 'Saving...' : 'Save Silhouette'}</button>
                <Link to="/admin/products" className="inline-flex w-full items-center justify-center rounded-sm border border-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary hover:bg-sage-green">Cancel</Link>
              </section>
            </aside>
          </form>
        </main>
      </div>
    </div>
  );
}

export default AdminProductForm;
