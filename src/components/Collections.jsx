import { Link } from 'react-router-dom';

const cardTextColors = {
  blush: 'text-light-on-secondary-container',
  blue: 'text-light-on-tertiary-container',
  lavender: 'text-light-on-surface',
};

function Collections({ collections }) {
  return (
    <section id="collections" className="mx-auto max-w-7xl px-6 py-12 lg:px-page-margin lg:py-section">
      <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="flex flex-col gap-2">
          <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">The Seasonal Palette</span>
          <h2 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">Three Stories in Pastel</h2>
        </div>
        <p className="max-w-md font-body text-body-md text-pretty text-light-on-surface-variant">
          Each capsule pairs two delicate hues drawn from morning light, garden foliage, and antique plaster.
        </p>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-3">
        {collections.map((collection) => (
          <article key={collection.title} className={`lift ${collection.background} flex h-full flex-col justify-between gap-6 rounded-sm p-6`}>
            <div className="flex flex-col gap-5">
              <div className="aspect-[3/4] overflow-hidden rounded-sm bg-ivory">
                <img src={collection.image} alt={collection.alt} className="h-full w-full object-cover" />
              </div>
              <header className="flex flex-col gap-1.5">
                <span className={`font-label text-label-sm uppercase tracking-widest ${cardTextColors[collection.theme]}`}>{collection.palette}</span>
                <h3 className={`font-headline text-headline-md ${cardTextColors[collection.theme]}`}>{collection.title}</h3>
                <p className={`font-body text-body-md ${collection.theme === 'lavender' ? 'text-light-on-surface-variant' : cardTextColors[collection.theme]}`}>{collection.description}</p>
              </header>
            </div>
            <footer>
              <Link to="/collections" className={`arrow-link inline-flex items-center gap-2 border-b border-accent pb-1 font-label text-label-lg uppercase tracking-widest transition-opacity duration-state-change hover:opacity-80 ${cardTextColors[collection.theme]}`}>
                <span>Discover Edit</span>
                <span className="material-symbols-outlined text-body-md arrow-fwd" aria-hidden="true">arrow_forward</span>
              </Link>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Collections;
