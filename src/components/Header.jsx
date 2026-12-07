import { useState } from 'react';
import BrandMark from './BrandMark';

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-3 items-center px-6 lg:px-page-margin">
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a href="#collections" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors duration-state-change hover:text-light-primary">Collections</a>
          <a href="#arrivals" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors duration-state-change hover:text-light-primary">Pret</a>
          <a href="#arrivals" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors duration-state-change hover:text-light-primary">Formals</a>
          <a href="#atelier" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface transition-colors duration-state-change hover:text-light-primary">Atelier</a>
        </nav>

        <div className="flex items-center md:hidden">
          <button type="button" aria-label="Open navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>

        <div className="flex justify-center"><BrandMark compact /></div>

        <div className="flex items-center justify-end gap-2">
          <button type="button" aria-label="Search collections" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">search</span>
          </button>
          <button type="button" aria-label="Account" className="hidden h-10 w-10 items-center justify-center rounded-full text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low sm:inline-flex">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">person</span>
          </button>
          <button type="button" aria-label="Shopping bag" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">shopping_bag</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile" className="border-t border-light-outline-variant bg-light-surface px-6 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            <a href="#collections" onClick={() => setMenuOpen(false)} className="font-label text-label-sm uppercase tracking-widest">Collections</a>
            <a href="#arrivals" onClick={() => setMenuOpen(false)} className="font-label text-label-sm uppercase tracking-widest">Pret &amp; Formals</a>
            <a href="#atelier" onClick={() => setMenuOpen(false)} className="font-label text-label-sm uppercase tracking-widest">Atelier</a>
          </div>
        </nav>
      )}
    </header>
  );
}

export default Header;
