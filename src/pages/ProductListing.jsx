import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Header from '../components/Header';
import Footer from '../components/Footer';

const fallbackProducts = [
  { id: 'product-1', categories: ['pret'], price: 16500, order: 1, name: 'Meher Chikankari Set', material: 'Ivory cotton net · Sage threadwork', hover: 'hover:bg-sage-green', image: 'https://lh3.googleusercontent.com/aida/ALJJyrDgw-VvY_K_cU8sNqGwiuxaj5KSJYy5gsTSL7SC9JzDtHIKTs2UTQddt7UQlgLhK38AKMh33-MbCaoiycadYBUuakUUg9UG-64gOdwEDrKAuqHOoo6HmSxGd-oQ8s7e1mTLp1Wy1Zw7-SEhrZFr6I02U0lZMWCllhVnNfWGuhjel_OfXZSDhIaXxpEtXJL0QQrSAAYgBqTotDjRSLiR-d1BOJ2xGW8jlzu62EKd1-svleI1_F7rny3lvNkOgLs', alt: 'Meher Chikankari Set in ivory cotton net with sage green threadwork' },
  { id: 'product-2', categories: ['formals', 'organza'], price: 24800, order: 2, name: 'Neelum Peshwas', material: 'Powder blue organza · Gold zari', hover: 'hover:bg-powder-blue', image: 'https://lh3.googleusercontent.com/aida/ALJJyrDA4ZfJOgQK6yKRjX_qF0aSMXNme0kfJkZcvKucyfK1TfGn4dngi7gL9TbY4cXDUvhAdXggb0cxmQgWyMIJ6did13gn8Fue841OMH9h4y5pvHjSRfJd5KO1G-JnEe3yvDHCPUCwYEEBjalFgDZndyBAAbZAfT0p-oXuUjiZVMCedzt3qpBxXtGaWQoE7033ZQQE-j_w11Arq25GdduU6eT8WfsHCV55_yQWxUW1A0JFWR7t2uGGTgpmOk3zJtPV', alt: 'Neelum Peshwas in powder blue sheer organza with muted gold zari hem' },
  { id: 'product-3', categories: ['formals', 'silk'], price: 21200, order: 3, name: 'Zoya Raw Silk Suit', material: 'Blush silk · Scalloped dupatta', hover: 'hover:bg-blush-pink', image: 'https://lh3.googleusercontent.com/aida/ALJJyrCHlKKD2UXKJSaRM2yCiBOqON73ojmu8ctNGrttW6IJ8F1G7NERaO1hczUtEQ8RLFqrnyIiU59Yr6oNFSi4gN5RXRnJglO-IWcI3_lXk4mUxNnw8OZFLPabQ3ICz07ZEymCuTFuLGYesBJRtxV8riXdnHS_wnXVgoMXauRaoMmAn2Pq4iEuipnb1hGSbHFKjnhFwU1Ry-wnhMFsKBWMbKriZknPRkdFok1i9PidjxNZ3G5oRJl4yQX4gkraJFg95A', alt: 'Zoya Raw Silk Suit in blush pink with scalloped organza dupatta' },
  { id: 'product-4', categories: ['pret', 'silk'], price: 19400, order: 4, name: 'Ayla Silk Kaftan', material: 'Soft lavender · Ivory resham', hover: 'hover:bg-soft-lavender', image: 'https://lh3.googleusercontent.com/aida/ALJJyrAEy6Kf45JR7-z8I6ILx13sbBYj8pBOUXCC3HY4bpg6StfgF0ZHQmNAwOe2ip86vKtBrEttqHEEeqzE7sxuvJ_oRBVGAWKIJVIxpwwVIwCMjGvX6lbL8q5-wpU4ogcAQuoAWemli3CGaWO5lewYs0hlC9uoQ52KRKBaeQk0XkDg33WujfWpWOm2xA1v3DKevAyDNoNhj5C-jA32l2IynL7cW95PSU43Odw4HT1Aoz8_2YMP-ybykpLCu0uGUnKveHU0', alt: 'Ayla Silk Kaftan in soft lavender with ivory resham motif' },
  { id: 'product-5', categories: ['formals', 'organza'], price: 27500, order: 5, name: 'Gulnar Anarkali', material: 'Sage organza · Blush resham', hover: 'hover:bg-sage-green', image: 'https://lh3.googleusercontent.com/aida/ALJJyrAKMWkWKNVbqoTKLkSCRaVxxsq8jAfBNwaQfDwvoXKiS9U2F8fBWOyJyYb8WkGforogmEhsRkoccnPvCR7t-siPZXsKfo1ElPKIAUGY1f_pI2jEVRy5uyo__ItamtZdg8OAaJYV38FJGzJ9gGOdRtR9TG3Ec7J-e7uQ_2PYyW3dHsMkVIzHWeTfzoXshIfcxd4GmUV8js12H_nReYwkVMcxrZPHaajgI6fIdTH0rNbsciglN6VMaB2NQI4dgUSx3w', alt: 'Gulnar Anarkali in sage green sheer organza with blush floral resham' },
  { id: 'product-6', categories: ['pret', 'silk'], price: 18200, order: 6, name: 'Sahil Silk Kurta', material: 'Sand raw silk · Powder blue trim', hover: 'hover:bg-sand-beige', image: 'https://lh3.googleusercontent.com/aida/ALJJyrAE9NqD66Jl7oXHXNK285gnrHMwFPwbadsL8XHXHw_6mnrSHDFGoD89H8TWHdI-vFdiHeFqXGcZCKQycfBic5UxL9OnAi-cgX1zq4WtFOABWl5iDiMM1JcBrv0NUAJ7DIo9B2rSq1xGgpBYls1kwy5QkXVu58l0_WJXTbRBoJlMuDv8UoiWsM-AVpPe4LCENE6ouWaccWUMJebzXZHam1PpQDt3m9FfoKUlPZw2WeZV3DaoUKP3_ewcUdCkhQY', alt: 'Sahil Silk Kurta in sand beige raw silk with powder blue piping' },
  { id: 'product-7', categories: ['formals', 'organza'], price: 23900, order: 7, name: 'Ruhani Angarkha', material: 'Blush cotton silk · Gold tilla', hover: 'hover:bg-blush-pink', image: 'https://lh3.googleusercontent.com/aida/ALJJyrB3SXzMH8_kVyBot7TfLKBVFx7HegLOdaUZEtpI-wHCz1_4YtFMvw-nQrPQn8kd_-cDdsY3LoSZKXCzSgNezMBq8ZksVP3TEymAGydQFBtrw1IdkfjfXBMFbVRGWDr4325wU_TZMm6jfXcYUwNNQemrD_HF5cy6fWWFG9--YpkQL4SLw4UK7umHxKI4nZ7yJL0VFnAm9omGSFKUyJowNfMuIpJjMtateDpbEEUiCAQloS_5jjaGTYPqPAOQ2cvt0aw', alt: 'Ruhani Angarkha in blush pink cotton silk with muted gold tilla neckline' },
  { id: 'product-8', categories: ['pret'], price: 14800, order: 8, name: 'Noor Choga Kurta', material: 'Ivory lawn · Lavender threadwork', hover: 'hover:bg-soft-lavender', image: 'https://lh3.googleusercontent.com/aida/ALJJyrCcwy3E9XUXS4qxvAuqFglbqf6WVcxO8vBrktKuc0izBV3gQY_-YXYjdl-x3UIBxeIleXeOjdlFnd83mooc9ZfVoOUzdn6VCIft7UkFHjcWUvr0EU4Cu5A61lSl-nje8tsKuIG_AsG2uhdMxbXRa9R9ICqNCMMXOmJO0kd3KlOospFnbL-_KItviXxglZUH90kJ5aYDjmBqC7E5b4ImBinnn8nHNxIq46ETWEo2U_M__Buzrfl3Jo6hJw5rUeM', alt: 'Noor Choga Kurta in ivory textured lawn with soft lavender geometric threadwork' },
];

const filters = [
  { value: 'all', label: 'All Pieces' },
  { value: 'pret', label: 'Pret' },
  { value: 'formals', label: 'Formals' },
  { value: 'organza', label: 'Organza' },
  { value: 'silk', label: 'Raw Silk' },
];

function ProductListing() {
  const [products, setProducts] = useState(fallbackProducts);
  const [filter, setFilter] = useState('all');
  const [sort, setSort] = useState('featured');
  const [loaded, setLoaded] = useState(false);
  const tabsRef = useRef(null);
  const underlineRef = useRef(null);
  const underlineReady = useRef(false);

  // Slide the underline to the selected category instead of jumping.
  useLayoutEffect(() => {
    const tabs = tabsRef.current;
    const line = underlineRef.current;
    if (!tabs || !line) return undefined;

    function place(animate) {
      const active = tabs.querySelector('[aria-selected="true"]');
      if (!active) return;
      line.style.transition = animate && underlineReady.current
        ? 'left 400ms cubic-bezier(0.4, 0, 0.2, 1), top 400ms cubic-bezier(0.4, 0, 0.2, 1), width 400ms cubic-bezier(0.4, 0, 0.2, 1)'
        : 'none';
      line.style.left = `${active.offsetLeft}px`;
      line.style.top = `${active.offsetTop + active.offsetHeight - 1}px`;
      line.style.width = `${active.offsetWidth}px`;
      line.style.opacity = '1';
      underlineReady.current = true;
    }

    place(true);
    const onResize = () => place(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [filter]);

  useEffect(() => {
    api.get('/products')
      .then(({ data }) => setProducts(data.products || fallbackProducts))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const visibleProducts = useMemo(() => {
    const filtered = filter === 'all'
      ? [...products]
      : products.filter((product) => product.categories.includes(filter));

    if (sort === 'price-asc') return filtered.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') return filtered.sort((a, b) => b.price - a.price);
    return filtered.sort((a, b) => a.order - b.order);
  }, [filter, products, sort]);

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 pb-10 pt-12 lg:px-page-margin lg:pb-12 lg:pt-16">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-4 text-center">
            <h1 className="font-display text-display-lg-mobile text-balance text-light-on-surface lg:text-display-lg">Spring &amp; Summer ‘26</h1>
            <p className="font-body text-body-lg text-pretty text-light-on-surface-variant">
              Airy silhouettes in hand-embroidered chikankari, sheer organza, and luminous raw silk—composed in our signature seasonal pastels.
            </p>
            <div className="flex w-48 items-center gap-4 pt-2" aria-hidden="true">
              <span className="h-px flex-1 bg-light-outline-variant"></span>
              <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
                <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
              </svg>
              <span className="h-px flex-1 bg-light-outline-variant"></span>
            </div>
          </div>
        </section>

        <section aria-label="Filter and sort silhouettes" className="border-y border-light-outline-variant bg-light-surface">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 py-4 md:flex-row md:items-center lg:px-page-margin">
            <div ref={tabsRef} role="tablist" aria-label="Collection categories" className="relative flex flex-wrap items-center gap-6 lg:gap-8">
              {filters.map((item) => (
                <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`pb-1 font-label text-label-sm uppercase tracking-widest transition-colors duration-state-change ${filter === item.value ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-primary'}`}>
                  {item.label}
                </button>
              ))}
              <span ref={underlineRef} aria-hidden="true" className="pointer-events-none absolute h-px bg-accent opacity-0"></span>
            </div>
            <div className="flex items-center justify-between gap-6 md:justify-end">
              <span className="font-body text-body-md tabular-nums text-light-on-surface-variant">{visibleProducts.length} Silhouettes</span>
              <div className="flex items-center gap-2">
                <label htmlFor="sort-select" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Sort</label>
                <select id="sort-select" value={sort} onChange={(event) => setSort(event.target.value)} className="border-0 border-b border-light-outline-variant bg-transparent py-1 pl-1 pr-7 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0">
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </section>

        <section id="catalog" className="mx-auto max-w-7xl px-6 py-12 lg:px-page-margin lg:py-section">
          {visibleProducts.length ? (
            <div className="grid grid-cols-1 items-stretch gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {visibleProducts.map((product) => (
                <Link key={product.id} id={product.id} to={`/collections/${product.id}`} className={`lift group flex h-full flex-col overflow-hidden rounded-sm border border-light-outline-variant bg-ivory transition-colors duration-state-change ${product.hover}`}>
                  <div className="aspect-3/4 overflow-hidden bg-sand-beige">
                    <img src={product.image} alt={product.alt} className="h-full w-full object-cover transition-transform duration-image-glide ease-image-glide group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-2 p-5">
                    <header className="flex flex-col gap-1">
                      <h2 className="font-headline text-title-lg text-light-on-surface">{product.name}</h2>
                      <p className="font-body text-body-md text-light-on-surface-variant">{product.material}</p>
                    </header>
                    <span className="pt-1 font-body text-body-md tabular-nums text-light-primary">PKR {product.price.toLocaleString('en-PK')}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="py-12 text-center font-body text-body-md text-light-on-surface-variant">No silhouettes match this category.</p>
          )}

          <div className="mt-14 flex flex-col items-center gap-4 border-t border-light-outline-variant pt-10">
            <p className="font-body text-body-md tabular-nums text-light-on-surface-variant">Showing {visibleProducts.length} of 24 silhouettes</p>
            <button type="button" disabled={!loaded} className="inline-flex items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors duration-state-change ease-state-change hover:bg-sage-green disabled:cursor-not-allowed disabled:opacity-60">
              Load More Pieces
            </button>
          </div>
        </section>

        <section id="atelier-note" className="bg-powder-blue py-12 lg:py-16">
          <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-6 text-center lg:px-page-margin">
            <svg className="h-4 w-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
              <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            </svg>
            <h2 className="font-headline text-headline-md text-balance text-light-on-tertiary-container">Complimentary Atelier Tailoring</h2>
            <p className="max-w-prose font-body text-body-md text-pretty text-light-on-tertiary-container">
              Every silhouette can be tailored to your measurements at our Lahore, Karachi, or Islamabad ateliers prior to dispatch.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default ProductListing;
