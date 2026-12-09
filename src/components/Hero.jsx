import { Link } from 'react-router-dom';
import { getAuthToken } from '../services/auth';

function Hero({ heroImage }) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12 lg:px-page-margin lg:py-5">
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col items-start gap-6 lg:col-span-5">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-accent" aria-hidden="true"></span>
            <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Spring &amp; Summer ‘26</span>
          </div>
          <h1 className="font-display text-display-lg-mobile text-balance text-light-on-surface lg:text-5xl">Woven in Quiet Grace</h1>
          <p className="max-w-prose font-body text-body-lg text-pretty text-light-on-surface-variant">
            Modern Pakistani silhouettes crafted in sunlit organza, hand-embroidered chikankari, and pure raw silk—where heirloom needlework meets unhurried minimalism.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link to="/collections" className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">Explore Collection</Link>
            {!getAuthToken() && (
              <Link to="/register" className="inline-flex items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors duration-state-change ease-state-change hover:bg-sage-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">Create Account</Link>
            )}
          </div>
        </div>

        <div className="flex justify-center lg:col-span-7 lg:justify-end">
          <div className="relative w-full max-w-md rounded-t-full border border-accent bg-ivory p-3">
            <div className="aspect-[3/4] w-full overflow-hidden rounded-t-full bg-blush-pink">
              <img src={heroImage} alt="Model wearing a blush pink and sage green embroidered organza kurta in a sunlit courtyard" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;
