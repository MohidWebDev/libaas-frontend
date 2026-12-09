import { useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import BrandMark from './BrandMark';
import { getAuthToken, getStoredUser } from '../services/auth';

const navItems = [
  { to: '/', label: 'Home', isActive: (path) => path === '/' },
  { to: '/collections', label: 'Collections', isActive: (path) => path.startsWith('/collections') },
];

// Every page renders its own Header, so the underline's last position is kept here and the
// next page's underline slides from it to its own spot instead of just appearing.
let lastUnderline = null;

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navRef = useRef(null);
  const underlineRef = useRef(null);
  // Captured while rendering so React's dev-only double effect run can't overwrite the starting point.
  const mountUnderline = useRef(lastUnderline);
  const mountPath = useRef(pathname);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const line = underlineRef.current;
    if (!nav || !line) return undefined;

    function place(animate) {
      const active = nav.querySelector('[data-active="true"]');
      if (!active) {
        line.style.opacity = '0';
        return;
      }
      const target = { left: active.offsetLeft, width: active.offsetWidth };
      const start = pathname === mountPath.current ? mountUnderline.current : lastUnderline;
      const from = animate && start ? start : target;

      line.style.transition = 'none';
      line.style.left = `${from.left}px`;
      line.style.width = `${from.width}px`;
      line.style.opacity = '1';
      line.getBoundingClientRect();

      line.style.transition = animate
        ? 'left 400ms cubic-bezier(0.4, 0, 0.2, 1), width 400ms cubic-bezier(0.4, 0, 0.2, 1), opacity 200ms'
        : 'none';
      line.style.left = `${target.left}px`;
      line.style.width = `${target.width}px`;
      lastUnderline = target;
    }

    place(true);
    const onResize = () => place(false);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [pathname]);

  const isAuthenticated = Boolean(getAuthToken());
  const accountPath = isAuthenticated
    ? (getStoredUser()?.role === 'admin' ? '/admin' : '/profile')
    : '/login';
  const accountLabel = accountPath === '/admin' ? 'Atelier Admin' : accountPath === '/profile' ? 'Profile' : 'Account';

  return (
    <header className="sticky top-0 z-30 border-b border-light-outline-variant bg-light-surface">
      <div className="mx-auto grid h-20 max-w-7xl grid-cols-3 items-center px-6 lg:px-page-margin">
        <nav ref={navRef} aria-label="Primary" className="relative hidden items-center gap-8 pb-1 md:flex">
          {navItems.map((item) => {
            const active = item.isActive(pathname);
            return (
              <Link key={item.to} to={item.to} data-active={active} aria-current={active ? 'page' : undefined} className={`font-label text-label-sm uppercase tracking-widest transition-colors duration-state-change ${active ? 'text-light-primary' : 'text-light-on-surface hover:text-light-primary'}`}>{item.label}</Link>
            );
          })}
          <span ref={underlineRef} aria-hidden="true" className="pointer-events-none absolute bottom-0 h-px bg-accent opacity-0"></span>
        </nav>

        <div className="flex items-center md:hidden">
          <button type="button" aria-label="Open navigation menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>

        <div className="flex justify-center"><Link to="/" aria-label="Libaas home"><BrandMark /></Link></div>

        <div className="flex items-center justify-end gap-2">
          <Link to={accountPath} aria-label={accountLabel} className="hidden h-10 w-10 items-center justify-center rounded-full text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low sm:inline-flex">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">person</span>
          </Link>
          <Link to="/cart" aria-label="Shopping bag" className="inline-flex h-10 w-10 items-center justify-center rounded-full text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container-low">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">shopping_bag</span>
          </Link>
        </div>
      </div>

      {menuOpen && (
        <nav aria-label="Mobile" className="border-t border-light-outline-variant bg-light-surface px-6 py-5 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            <Link to="/" onClick={() => setMenuOpen(false)} className="font-label text-label-sm uppercase tracking-widest">Home</Link>
            <Link to="/collections" onClick={() => setMenuOpen(false)} className="font-label text-label-sm uppercase tracking-widest">Collections</Link>
            <Link to={accountPath} onClick={() => setMenuOpen(false)} className="font-label text-label-sm uppercase tracking-widest">{accountLabel === 'Account' ? 'Sign In' : accountLabel}</Link>
          </div>
        </nav>
      )}
    </header>
  );
}

export default Header;
