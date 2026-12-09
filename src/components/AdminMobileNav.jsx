import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { adminNavigationItems, isCurrentAdminPage } from './adminNavigation';

function AdminMobileNav() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navId = useId();
  const triggerRef = useRef(null);
  const firstLinkRef = useRef(null);
  const currentPage = adminNavigationItems.find((item) => isCurrentAdminPage(item, location.pathname));

  useEffect(() => {
    if (open) firstLinkRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <div className="border-b border-light-outline-variant bg-light-surface-container-low px-4 py-2.5 lg:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={navId}
        aria-label={open ? 'Close admin navigation' : 'Open admin navigation'}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-sm px-2 font-label text-label-sm uppercase tracking-widest text-light-primary"
      >
        <span className="flex items-center gap-2">
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{open ? 'close' : 'menu'}</span>
          <span>Admin Menu</span>
        </span>
        <span className="flex items-center gap-2 text-light-on-surface-variant">
          <span className="normal-case tracking-normal">{currentPage?.label || 'Navigation'}</span>
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">{open ? 'expand_less' : 'expand_more'}</span>
        </span>
      </button>
      <nav id={navId} aria-label="Admin sections" hidden={!open} className="grid gap-1 pb-2 pt-2 sm:grid-cols-2">
        {adminNavigationItems.map((item, index) => {
          const active = isCurrentAdminPage(item, location.pathname);
          return (
            <Link
              key={item.label}
              ref={index === 0 ? firstLinkRef : undefined}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              onClick={() => setOpen(false)}
              className={`flex min-h-11 items-center gap-3 rounded-sm border-l-2 px-3 py-2 font-body text-body-md transition-colors ${
                active
                  ? 'border-accent bg-sage-green font-medium text-light-primary'
                  : 'border-transparent text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg" style={{ fontVariationSettings: `'FILL' ${active ? 1 : 0}` }} aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default AdminMobileNav;
