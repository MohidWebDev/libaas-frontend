import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

function AdminAccountMenu({ admin, onSignOut }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);
  const menuId = useId();
  const name = admin?.name || 'Atelier Admin';
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
        className="group flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-light-on-surface transition-colors hover:bg-light-surface-container-low"
      >
        <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-sage-green font-label text-label-sm font-semibold text-light-primary">
          {initials}
        </span>
        <span className="hidden max-w-36 truncate font-body text-body-md font-medium sm:block">{name}</span>
        <span className={`material-symbols-outlined text-body-md text-light-on-surface-variant transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true">expand_more</span>
        <span className="sr-only">Administrator account menu</span>
      </button>
      <div
        id={menuId}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className={`absolute right-0 z-30 mt-3 w-72 max-w-[calc(100vw-2rem)] origin-top-right overflow-hidden rounded-sm border border-light-outline-variant bg-light-surface shadow-xl transition-[opacity,transform] duration-150 ease-out ${
          isOpen
            ? 'translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-1 scale-95 opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 border-b border-light-outline-variant bg-light-surface-container-low px-4 py-4">
          <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sage-green font-label text-label-lg font-semibold text-light-primary">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate font-body text-body-md font-semibold text-light-on-surface">{name}</p>
            <p className="mt-1 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Administrator</p>
          </div>
        </div>
        <div className="p-2">
          <Link
            to="/admin/profile"
            onClick={closeMenu}
            className="flex items-center gap-3 rounded-sm px-3 py-3 text-light-on-surface transition-colors hover:bg-sage-green"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-light-surface-container-low text-light-primary">
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">account_circle</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-label text-label-sm font-semibold uppercase tracking-widest">My Profile</span>
              <span className="mt-1 block font-body text-body-sm text-light-on-surface-variant">Edit your details and password</span>
            </span>
            <span className="material-symbols-outlined text-body-md text-light-on-surface-variant arrow-fwd" aria-hidden="true">arrow_forward</span>
          </Link>
          <Link
            to="/collections"
            onClick={closeMenu}
            className="flex items-center gap-3 rounded-sm px-3 py-3 text-light-on-surface transition-colors hover:bg-sage-green"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-light-surface-container-low text-light-primary">
              <span className="material-symbols-outlined text-body-lg" aria-hidden="true">storefront</span>
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-label text-label-sm font-semibold uppercase tracking-widest">View Catalog</span>
              <span className="mt-1 block font-body text-body-sm text-light-on-surface-variant">Browse the Libaas storefront</span>
            </span>
            <span className="material-symbols-outlined text-body-md text-light-on-surface-variant arrow-fwd" aria-hidden="true">arrow_forward</span>
          </Link>
          <div className="my-2 border-t border-light-outline-variant" />
          <button
            type="button"
            onClick={() => {
              closeMenu();
              onSignOut();
            }}
            className="flex w-full items-center gap-3 rounded-sm px-3 py-3 text-left text-light-on-surface-variant transition-colors hover:bg-light-surface-container-low hover:text-light-primary"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">logout</span>
            <span className="font-label text-label-sm font-semibold uppercase tracking-widest">Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminAccountMenu;
