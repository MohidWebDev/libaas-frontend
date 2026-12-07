import { useState } from 'react';
import { Link } from 'react-router-dom';
import BrandMark from './BrandMark';

function Footer() {
  const [subscribed, setSubscribed] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    setSubscribed(true);
  }

  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-12 md:grid-cols-12 lg:px-page-margin lg:py-16">
        <div className="flex flex-col gap-4 md:col-span-4">
          <BrandMark />
          <p className="max-w-xs font-body text-body-md text-pretty text-light-on-surface-variant">
            Contemporary Pakistani apparel rooted in quiet silhouettes, natural fabrics, and heirloom embroidery.
          </p>
        </div>
        <div className="flex flex-col gap-3 md:col-span-2">
          <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Maison</h3>
          <ul className="flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
            <li><Link to="/collections" className="transition-colors hover:text-light-primary">Collections</Link></li>
            <li><Link to="/collections" className="transition-colors hover:text-light-primary">New Arrivals</Link></li>
            <li><a href="/#atelier" className="transition-colors hover:text-light-primary">Our Craft</a></li>
          </ul>
        </div>
        <div className="flex flex-col gap-3 md:col-span-2">
          <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Client Care</h3>
          <ul className="flex flex-col gap-2 font-body text-body-md text-light-on-surface-variant">
            <li><a href="#atelier" className="transition-colors hover:text-light-primary">Bespoke Sizing</a></li>
            <li><a href="#atelier" className="transition-colors hover:text-light-primary">Shipping &amp; Returns</a></li>
            <li><a href="#atelier" className="transition-colors hover:text-light-primary">Ateliers</a></li>
          </ul>
        </div>
        <div className="flex flex-col gap-3 md:col-span-4">
          <h3 className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Seasonal Letters</h3>
          <p className="font-body text-body-md text-light-on-surface-variant">Receive quiet dispatches on upcoming capsules and private trunk shows.</p>
          {subscribed ? (
            <p role="status" className="pt-2 font-body text-body-md text-light-primary">Thank you for joining.</p>
          ) : (
            <form className="flex items-stretch gap-2 pt-1" onSubmit={handleSubmit}>
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input id="newsletter-email" type="email" required placeholder="Your email address" className="min-w-0 flex-1 rounded-sm border border-light-outline-variant bg-ivory px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
              <button type="submit" className="rounded-sm bg-light-primary px-5 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container">Join</button>
            </form>
          )}
        </div>
      </div>
      <div className="border-t border-light-outline-variant">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 font-body text-body-md text-light-on-surface-variant sm:flex-row lg:px-page-margin">
          <span>© 2026 Libaas Atelier</span>
          <span>Lahore · Karachi · Islamabad</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
