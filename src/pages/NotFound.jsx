import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

function NotFound() {
  const collectionLinks = [
    {
      title: 'Gulzar Festive',
      palette: 'Blush Pink & Sage Green',
      background: 'bg-blush-pink',
      text: 'text-light-on-secondary-container',
    },
    {
      title: 'Sahil Summer Pret',
      palette: 'Powder Blue & Sand Beige',
      background: 'bg-powder-blue',
      text: 'text-light-on-tertiary-container',
    },
    {
      title: 'Noor Evening Silks',
      palette: 'Soft Lavender & Ivory',
      background: 'bg-soft-lavender',
      text: 'text-light-on-surface',
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <Header />

      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 py-16 lg:px-page-margin lg:py-section">
          <div className="mx-auto flex max-w-xl flex-col items-center gap-7 text-center">
            <div className="flex h-56 w-44 items-center justify-center rounded-t-full border border-accent bg-ivory p-2.5">
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-t-full bg-sand-beige px-4">
                <svg className="h-5 w-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                  <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                </svg>
                <span className="font-display text-display-lg-mobile tabular-nums text-light-on-surface lg:text-display-lg">404</span>
              </div>
            </div>

            <div className="flex flex-col items-center gap-3">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Page Not Found</span>
              <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">
                This Silhouette Could Not Be Found
              </h1>
              <p className="max-w-prose font-body text-body-lg text-pretty text-light-on-surface-variant">
                The piece or page you are looking for may have moved to a seasonal archive or is no longer available.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
              <Link to="/" className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
                Return to Home
              </Link>
              <Link to="/collections" className="inline-flex items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors duration-state-change ease-state-change hover:bg-sage-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
                Browse Collections
              </Link>
            </div>
          </div>
        </section>

        <div className="mx-auto flex max-w-7xl items-center justify-center gap-4 px-6 py-2 lg:px-page-margin" aria-hidden="true">
          <span className="h-px flex-1 bg-light-outline-variant"></span>
          <svg className="h-5 w-5 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            <circle cx="12" cy="12" r="2.2" />
          </svg>
          <span className="h-px flex-1 bg-light-outline-variant"></span>
        </div>

        <section className="mx-auto max-w-7xl px-6 py-12 lg:px-page-margin lg:py-16">
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {collectionLinks.map((collection) => (
              <Link key={collection.title} to="/collections" className={`${collection.background} flex h-full flex-col justify-between gap-4 rounded-sm p-6 transition-opacity duration-state-change hover:opacity-90`}>
                <div className="flex flex-col gap-1.5">
                  <span className={`font-label text-label-sm uppercase tracking-widest ${collection.text}`}>{collection.palette}</span>
                  <h2 className={`font-headline text-headline-md ${collection.text}`}>{collection.title}</h2>
                </div>
                <span className={`arrow-link inline-flex items-center gap-2 font-label text-label-lg uppercase tracking-widest ${collection.text}`}>
                  <span>Explore Edit</span>
                  <span className="material-symbols-outlined text-body-md arrow-fwd" aria-hidden="true">arrow_forward</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default NotFound;
