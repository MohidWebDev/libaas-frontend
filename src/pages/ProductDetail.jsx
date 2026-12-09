import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import Header from '../components/Header';
import Footer from '../components/Footer';
import NotFound from './NotFound';
import { clearAuth, getAuthToken } from '../services/auth';

const fallbackDetail = {
  id: 'product-2',
  name: 'Neelum Peshwas',
  price: 24800,
  sku: 'LB-SS26-014',
  category: 'Formals',
  palette: 'Powder Blue & Sand Beige',
  colorway: 'Powder Blue',
  description: 'Cut in twelve airy panels of pure powder blue silk organza, finished with a hand-worked muted gold zari border and paired with a sand beige raw silk trouser.',
  image: 'https://lh3.googleusercontent.com/aida/ALJJyrDJ9XnhPiIMJ2ooF8UI96mbKam3rkXl-k3X5Zgwbv0bI_c0MMTIgAAlVHbVx5xzxv5ip4hiZsxdrRbde1BqSO50GjG6vahBZ44EhdHsEDiuuPp4lczkJ5SM_fyK2AoCt5fI3fnOYG-2SIQaXOXgag9Uz2tSVqXa87ySTExeF0cShADM4BJ-SQXsm3SnWtTrytJD8A0seZAOvPICA0GqSwxb2AmsyKJrlyj6YOOqrsTXeycNmb40On-O1RAOPV77',
  gallery: [
    'https://lh3.googleusercontent.com/aida/ALJJyrDJ9XnhPiIMJ2ooF8UI96mbKam3rkXl-k3X5Zgwbv0bI_c0MMTIgAAlVHbVx5xzxv5ip4hiZsxdrRbde1BqSO50GjG6vahBZ44EhdHsEDiuuPp4lczkJ5SM_fyK2AoCt5fI3fnOYG-2SIQaXOXgag9Uz2tSVqXa87ySTExeF0cShADM4BJ-SQXsm3SnWtTrytJD8A0seZAOvPICA0GqSwxb2AmsyKJrlyj6YOOqrsTXeycNmb40On-O1RAOPV77',
    'https://lh3.googleusercontent.com/aida/ALJJyrBKJWeUuDxv-RZMcqF7rjVnv963ixeu2MY-EmSBzmbLEDaqTEbzprKP44S3TwYufB2XoAc7K_WWqQGg2MH1xR0cIIgFOHCQLqPE53RLWkDZ381W-BJtUSJ9fR6J6jyEfzV3WlYsettNNsD0QYHp9yC3qwdP4XYjuT-ZmLgICiKjAMSu94oJN0pFlcWIt0r47SyK4s2GFfcoQpDO_sGKBId4rU1CYYvG166DwN8QpIBhT6XLMOnxPwjR9nP0qqYfdOONA58zYA',
    'https://lh3.googleusercontent.com/aida/ALJJyrDfcnXDt0nrewjW74qXBK12BFExCeO68LfZdUXEH-8NMwjxv0zRYWRfHvAbnnxjhaNOAr_ba6lkuV4uDV86SwwGQKwaslJ3rDonIRo3yacv1Aob8Fo-0GNkyUSqa4bzYamvA-CM1CnzsBV4HJDIieoo5v1-QXC5buvNr5DnMfArdyd-PQSEI9LQ6XRomoGf3hnqhviNZgqu_6TDSNi7t3eZ5cVgd6ZuXE-SQt4TJI1W4YydurO_AQJUD4qVMUOHmBHGgpOc',
    'https://lh3.googleusercontent.com/aida/ALJJyrAtCfcuLGqtUef-vGCCyXyR3NRAO9_JWrkFp9Osdxt4taD4U6KcTCnNl14ZT1dSWKA-QtZRNPyauyEkl5uPP9hJuOOA9IFDu20jDOsdUIOXnP6LcZ86mrrUwsMe5YniyDhUguKV-OHmHvDyTrIXYsmk71LBMdvogt3sB57447gJygGQzWGSD5iCmIwp8aqHZWVNEBt1DetRx0tea8CNhxPPrYZ21HeR_VqigGjaD8wPcTwzm2WLDKM0r_KrzsnVKAKj',
  ],
  fabric: '100% pure silk organza peshwas with sand beige raw silk inner slip and tailored trouser. Finished with hand-applied muted gold zari and botanical resham along the hem and sleeves.',
  care: 'Specialist dry clean only. Store folded in the accompanying unbleached muslin garment bag away from direct sunlight.',
  delivery: 'Crafted to order in 7 to 10 working days. Complimentary bespoke length and sleeve adjustments are available at our Lahore, Karachi, and Islamabad ateliers.',
};

const defaultSizes = ['XS', 'S', 'M', 'L', 'Custom'];

const fallbackRelatedProducts = [
  { id: 'product-1', name: 'Meher Chikankari Set', material: 'Ivory cotton net · Sage threadwork', price: 16500, hover: 'hover:bg-sage-green', image: 'https://lh3.googleusercontent.com/aida/ALJJyrDgw-VvY_K_cU8sNqGwiuxaj5KSJYy5gsTSL7SC9JzDtHIKTs2UTQddt7UQlgLhK38AKMh33-MbCaoiycadYBUuakUUg9UG-64gOdwEDrKAuqHOoo6HmSxGd-oQ8s7e1mTLp1Wy1Zw7-SEhrZFr6I02U0lZMWCllhVnNfWGuhjel_OfXZSDhIaXxpEtXJL0QQrSAAYgBqTotDjRSLiR-d1BOJ2xGW8jlzu62EKd1-svleI1_F7rny3lvNkOgLs' },
  { id: 'product-3', name: 'Zoya Raw Silk Suit', material: 'Blush silk · Scalloped dupatta', price: 21200, hover: 'hover:bg-blush-pink', image: 'https://lh3.googleusercontent.com/aida/ALJJyrCHlKKD2UXKJSaRM2yCiBOqON73ojmu8ctNGrttW6IJ8F1G7NERaO1hczUtEQ8RLFqrnyIiU59Yr6oNFSi4gN5RXRnJglO-IWcI3_lXk4mUxNnw8OZFLPabQ3ICz07ZEymCuTFuLGYesBJRtxV8riXdnHS_wnXVgoMXauRaoMmAn2Pq4iEuipnb1hGSbHFKjnhFwU1Ry-wnhMFsKBWMbKriZknPRkdFok1i9PidjxNZ3G5oRJl4yQX4gkraJFg95A' },
  { id: 'product-5', name: 'Gulnar Anarkali', material: 'Sage organza · Blush resham', price: 27500, hover: 'hover:bg-sage-green', image: 'https://lh3.googleusercontent.com/aida/ALJJyrAKMWkWKNVbqoTKLkSCRaVxxsq8jAfBNwaQfDwvoXKiS9U2F8fBWOyJyYb8WkGforogmEhsRkoccnPvCR7t-siPZXsKfo1ElPKIAUGY1f_pI2jEVRy5uyo__ItamtZdg8OAaJYV38FJGzJ9gGOdRtR9TG3Ec7J-e7uQ_2PYyW3dHsMkVIzHWeTfzoXshIfcxd4GmUV8js12H_nReYwkVMcxrZPHaajgI6fIdTH0rNbsciglN6VMaB2NQI4dgUSx3w' },
  { id: 'product-4', name: 'Ayla Silk Kaftan', material: 'Soft lavender · Ivory resham', price: 19400, hover: 'hover:bg-soft-lavender', image: 'https://lh3.googleusercontent.com/aida/ALJJyrAEy6Kf45JR7-z8I6ILx13sbBYj8pBOUXCC3HY4bpg6StfgF0ZHQmNAwOe2ip86vKtBrEttqHEEeqzE7sxuvJ_oRBVGAWKIJVIxpwwVIwCMjGvX6lbL8q5-wpU4ogcAQuoAWemli3CGaWO5lewYs0hlC9uoQ52KRKBaeQk0XkDg33WujfWpWOm2xA1v3DKevAyDNoNhj5C-jA32l2IynL7cW95PSU43Odw4HT1Aoz8_2YMP-ybykpLCu0uGUnKveHU0' },
];

function ProductDetail() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(fallbackDetail);
  const [mainImage, setMainImage] = useState(fallbackDetail.image);
  const [unavailableProductId, setUnavailableProductId] = useState('');
  const [selectedColor, setSelectedColor] = useState('Powder Blue');
  const [selectedSizeChoice, setSelectedSizeChoice] = useState('S');
  const [bagLabel, setBagLabel] = useState('Add to Bag');
  const [bagStatus, setBagStatus] = useState('');
  const [addingToBag, setAddingToBag] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState(fallbackRelatedProducts);
  const availableSizes = product.sizes?.length ? product.sizes : defaultSizes;
  const selectedSize = availableSizes.includes(selectedSizeChoice)
    ? selectedSizeChoice
    : availableSizes[0] || 'S';

  useEffect(() => {
    let active = true;
    api.get(`/products/${productId}`)
      .then(({ data }) => {
        if (!active) return;
        const next = { ...fallbackDetail, ...data.product, id: productId };
        setProduct(next);
        setMainImage(next.image);
        setSelectedColor(next.colorway || 'Powder Blue');
      })
      .catch((error) => {
        if (active && error.response?.status === 404) setUnavailableProductId(productId);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    let active = true;
    api.get('/products')
      .then(({ data }) => {
        if (!active) return;
        setRelatedProducts((data.products || [])
          .filter((item) => item.id !== productId)
          .slice(0, 4));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [productId]);

  async function addToBag() {
    if (!getAuthToken()) {
      navigate('/login', { state: { from: { pathname: `/collections/${productId}` } } });
      return;
    }

    setAddingToBag(true);
    setBagStatus('');
    try {
      await api.post('/cart/items', { productId, color: selectedColor, size: selectedSize });
      setBagLabel('Added to Bag');
      setBagStatus('This silhouette has been added to your bag.');
      window.setTimeout(() => setBagLabel('Add to Bag'), 1800);
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { state: { from: { pathname: `/collections/${productId}` } } });
      } else {
        setBagStatus(error.response?.data?.message || 'Unable to add this silhouette to your bag.');
      }
    } finally {
      setAddingToBag(false);
    }
  }

  const gallery = product.gallery?.length ? product.gallery : [product.image];

  if (unavailableProductId === productId) return <NotFound />;

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <Header />
      <main className="flex-1">
        <div className="mx-auto max-w-7xl px-6 pb-4 pt-8 lg:px-page-margin">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
            <Link to="/" className="transition-colors hover:text-light-primary">Home</Link>
            <span className="text-accent" aria-hidden="true">/</span>
            <Link to="/collections" className="transition-colors hover:text-light-primary">Collections</Link>
            <span className="text-accent" aria-hidden="true">/</span>
            <span className="text-light-primary">{product.name}</span>
          </nav>
        </div>

        <section className="mx-auto max-w-7xl px-6 py-6 lg:px-page-margin lg:py-10">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="aspect-3/4 w-full overflow-hidden rounded-sm border border-light-outline-variant bg-powder-blue">
                <img src={mainImage} alt={product.name} className="h-full w-full object-cover" />
              </div>
              <div className="grid grid-cols-4 gap-4">
                {gallery.map((image, index) => (
                  <button key={image} type="button" onClick={() => setMainImage(image)} className={`aspect-3/4 overflow-hidden rounded-sm border bg-powder-blue transition-colors ${mainImage === image ? 'border-accent' : 'border-light-outline-variant hover:border-accent'}`} aria-label={`View image ${index + 1}`}>
                    <img src={image} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-6 lg:col-span-5 lg:sticky lg:top-28">
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-accent" aria-hidden="true"></span>
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">{product.category} · {product.palette || product.colorway}</span>
                </div>
                <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">{product.name}</h1>
                <div className="flex flex-col gap-1">
                  <span className="font-headline text-headline-md tabular-nums text-light-primary">PKR {product.price.toLocaleString('en-PK')}</span>
                  <span className="font-body text-body-md text-light-on-surface-variant">Three-piece ensemble · SKU <span className="font-mono text-mono-sm">{product.sku}</span></span>
                </div>
              </div>

              <p className="font-body text-body-lg text-pretty text-light-on-surface-variant">{product.description}</p>

              <div className="flex flex-col gap-2.5 pt-2">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Colorway</span>
                  <span className="font-body text-body-md text-light-on-surface-variant">{selectedColor}</span>
                </div>
                <div className="flex items-center gap-3">
                  {[
                    { name: 'Powder Blue', color: 'bg-powder-blue' },
                    { name: 'Blush Pink', color: 'bg-blush-pink' },
                    { name: 'Soft Lavender', color: 'bg-soft-lavender' },
                  ].map((item) => (
                    <button key={item.name} type="button" aria-label={item.name} onClick={() => setSelectedColor(item.name)} className={`h-8 w-8 rounded-full ${item.color} ${selectedColor === item.name ? 'border-2 border-accent' : 'border border-light-outline-variant hover:border-accent'}`}></button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Size</span>
                  <a href="#sizing-details" className="border-b border-light-outline-variant font-body text-body-md text-light-primary transition-colors hover:border-accent">Size Guide</a>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {availableSizes.map((size) => (
                    <button key={size} type="button" onClick={() => setSelectedSizeChoice(size)} className={`rounded-sm py-2.5 font-label text-label-sm uppercase tracking-widest transition-colors ${selectedSize === size ? 'border border-light-primary bg-light-primary text-light-on-primary' : 'border border-light-outline-variant text-light-on-surface hover:border-light-primary'}`}>{size}</button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-2">
                <button type="button" onClick={addToBag} disabled={addingToBag} className="inline-flex w-full items-center justify-center rounded-sm bg-light-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60">{addingToBag ? 'Adding...' : bagLabel}</button>
                {bagStatus && <p role="status" className="font-body text-body-md text-light-primary">{bagStatus}</p>}
                <button type="button" className="inline-flex w-full items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors duration-state-change ease-state-change hover:bg-sage-green">Book Atelier Fitting</button>
              </div>

              <div id="sizing-details" className="divide-y divide-light-outline-variant border-t border-light-outline-variant pt-2">
                <details open className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-label text-label-sm uppercase tracking-widest text-light-on-surface"><span>Fabric &amp; Craftsmanship</span><span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">expand_more</span></summary>
                  <p className="pt-3 font-body text-body-md text-pretty text-light-on-surface-variant">{product.fabric || 'Crafted in natural woven fabric with hand-finished embroidery and fine finishing details.'}</p>
                </details>
                <details className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-label text-label-sm uppercase tracking-widest text-light-on-surface"><span>Care &amp; Preservation</span><span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">expand_more</span></summary>
                  <p className="pt-3 font-body text-body-md text-pretty text-light-on-surface-variant">{product.care || 'Specialist dry clean only. Store folded in muslin away from direct sunlight.'}</p>
                </details>
                <details className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between font-label text-label-sm uppercase tracking-widest text-light-on-surface"><span>Delivery &amp; Atelier Tailoring</span><span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">expand_more</span></summary>
                  <p className="pt-3 font-body text-body-md text-pretty text-light-on-surface-variant">{product.delivery || 'Crafted to order in 7 to 10 working days with complimentary bespoke length adjustments.'}</p>
                </details>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto flex max-w-7xl items-center justify-center gap-4 px-6 py-6 lg:px-page-margin" aria-hidden="true">
          <span className="h-px flex-1 bg-light-outline-variant"></span>
          <svg className="h-5 w-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /><circle cx="12" cy="12" r="2.2" /></svg>
          <span className="h-px flex-1 bg-light-outline-variant"></span>
        </div>

        <section className="mx-auto max-w-7xl px-6 py-12 lg:px-page-margin lg:py-section">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Companion Pieces</span>
              <h2 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">You May Also Like</h2>
            </div>
            <Link to="/collections" className="arrow-link inline-flex items-center gap-2 border-b border-accent pb-1 font-label text-label-lg uppercase tracking-widest text-light-primary transition-opacity hover:opacity-80">
              <span>View All</span><span className="material-symbols-outlined text-body-md arrow-fwd" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <Link key={item.id} to={`/collections/${item.id}`} className={`group flex h-full flex-col overflow-hidden rounded-sm border border-light-outline-variant bg-ivory transition-colors duration-state-change ${item.hover}`}>
                <div className="aspect-3/4 overflow-hidden bg-sand-beige"><img src={item.image} alt={item.name} className="h-full w-full object-cover transition-transform duration-image-glide ease-image-glide group-hover:scale-105" /></div>
                <div className="flex flex-1 flex-col justify-between gap-2 p-5">
                  <header className="flex flex-col gap-1"><h3 className="font-headline text-title-lg text-light-on-surface">{item.name}</h3><p className="font-body text-body-md text-light-on-surface-variant">{item.material}</p></header>
                  <span className="pt-1 font-body text-body-md tabular-nums text-light-primary">PKR {item.price.toLocaleString('en-PK')}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default ProductDetail;
