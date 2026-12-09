import { Link } from 'react-router-dom';
import { getAuthToken } from '../services/auth';

function JoinBanner() {
  if (getAuthToken()) return null;

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 lg:px-page-margin lg:py-section">
      <div className="flex flex-col items-center gap-6 rounded-sm border border-light-outline-variant bg-blush-pink px-6 py-12 text-center lg:px-12 lg:py-16">
        <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Join Libaas</span>
        <h2 className="max-w-2xl font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">Your wardrobe, one account away</h2>
        <p className="max-w-xl font-body text-body-lg text-pretty text-light-on-surface-variant">
          Create a free account to keep a shopping bag, check out faster and follow every order from the atelier to your door.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link to="/register" className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">Create Account</Link>
          <Link to="/login" className="inline-flex items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors duration-state-change ease-state-change hover:bg-sage-green focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary">Sign In</Link>
        </div>
      </div>
    </section>
  );
}

export default JoinBanner;
