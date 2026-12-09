import { Link } from 'react-router-dom';

function Arrivals({ arrivals }) {
  return (
    <section id="arrivals" className="mx-auto max-w-7xl px-6 py-12 lg:px-page-margin lg:py-section">
      <div className="mb-12 flex flex-col items-center gap-3 text-center">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Curated Silhouettes</span>
        <h2 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">Latest from the Atelier</h2>
        <div className="mt-1 h-px w-16 bg-accent" aria-hidden="true"></div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {arrivals.map((product) => (
          <Link key={product.name} to={`/collections/${product.id}`} className={`lift group flex h-full flex-col overflow-hidden rounded-sm border border-light-outline-variant bg-ivory transition-colors duration-state-change ${product.hoverBackground}`}>
            <div className="aspect-[3/4] overflow-hidden bg-sand-beige">
              <img src={product.image} alt={product.alt} className="h-full w-full object-cover transition-transform duration-image-glide ease-image-glide group-hover:scale-105" />
            </div>
            <div className="flex flex-1 flex-col justify-between gap-2 p-5">
              <header className="flex flex-col gap-1">
                <h3 className="font-headline text-title-lg text-light-on-surface">{product.name}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{product.material}</p>
              </header>
              <span className="pt-1 font-body text-body-md tabular-nums text-light-primary">{product.price}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default Arrivals;
