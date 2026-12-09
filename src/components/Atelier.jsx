import { Link } from 'react-router-dom';

function Atelier({ image }) {
  return (
    <section id="atelier" className="bg-sand-beige py-12 lg:py-section">
      <div className="mx-auto max-w-7xl px-6 lg:px-page-margin">
        <div className="grid grid-cols-1 items-center gap-10 rounded-sm border border-light-outline-variant bg-ivory p-6 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-sm bg-light-surface-container">
              <img src={image} alt="Macro detail of Pakistani hand embroidery on sheer organza" className="h-full w-full object-cover" />
            </div>
          </div>

          <div className="flex flex-col items-start gap-5 lg:col-span-6">
            <div className="flex items-center gap-3">
              <svg className="h-4 w-4 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
              </svg>
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Lahore Atelier</span>
            </div>
            <h2 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">The Quiet Art of Handwork</h2>
            <p className="max-w-prose font-body text-body-lg text-pretty text-light-on-surface-variant">
              Every Libaas piece begins on a wooden adda frame, where master artisans trace floral jaali, fine zardozi, and shadow-work chikankari onto breathable natural weaves.
            </p>
            <Link to="/collections" className="arrow-link inline-flex items-center gap-2.5 rounded-sm bg-light-primary px-7 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">
              <span>Shop the Collection</span>
              <span className="material-symbols-outlined text-body-lg arrow-fwd" aria-hidden="true">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Atelier;
