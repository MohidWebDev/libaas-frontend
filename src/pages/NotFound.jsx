import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

function NotFound() {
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
      </main>

      <Footer />
    </div>
  );
}

export default NotFound;
