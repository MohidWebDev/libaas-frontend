import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';

const primaryLinks = [
  { key: 'overview', label: 'Overview', to: '/admin', icon: 'dashboard' },
  { key: 'products', label: 'Silhouettes', to: '/admin/products', icon: 'checkroom' },
  { key: 'inventory', label: 'Inventory', to: '/admin/inventory', icon: 'inventory_2' },
  { key: 'orders', label: 'Orders', to: '/admin/orders', icon: 'receipt_long' },
  { key: 'users', label: 'Clients', to: '/admin/users', icon: 'group' },
];

const secondaryLinks = [
  { key: 'settings', label: 'Settings', to: '/admin/settings', icon: 'settings' },
  { key: 'profile', label: 'My Profile', to: '/admin/profile', icon: 'account_circle' },
];

function SidebarLink({ item, active }) {
  const isActive = item.key === active;
  return (
    <Link
      to={item.to}
      aria-current={isActive ? 'page' : undefined}
      className={`flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md transition-colors ${isActive ? 'border-l-2 border-accent bg-sage-green text-light-primary' : 'text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary'}`}
    >
      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{item.icon}</span>
      <span>{item.label}</span>
    </Link>
  );
}

export function AdminSidebar({ active }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-light-outline-variant bg-light-surface-container-low lg:flex">
      <div>
        <div className="flex h-20 items-center gap-2.5 border-b border-light-outline-variant px-6">
          <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
          </svg>
          <Link to="/" className="font-headline text-headline-md uppercase tracking-widest">Libaas</Link>
        </div>
        <nav aria-label="Admin navigation" className="flex flex-col gap-1 p-4">
          <span className="px-3 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Atelier Admin</span>
          {primaryLinks.map((item) => <SidebarLink key={item.key} item={item} active={active} />)}
          <span className="mt-4 px-3 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Account</span>
          {secondaryLinks.map((item) => <SidebarLink key={item.key} item={item} active={active} />)}
        </nav>
      </div>
      <div className="border-t border-light-outline-variant p-4">
        <Link to="/" className="flex items-center gap-2.5 rounded-sm px-3 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">
          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">open_in_new</span>
          <span>View Storefront</span>
        </Link>
      </div>
    </aside>
  );
}

export function AdminMobileNav({ active }) {
  return (
    <nav aria-label="Admin sections" className="flex gap-5 overflow-x-auto border-b border-light-outline-variant bg-light-surface-container-low px-5 py-3 lg:hidden">
      {[...primaryLinks, ...secondaryLinks].map((item) => (
        <Link
          key={item.key}
          to={item.to}
          aria-current={item.key === active ? 'page' : undefined}
          className={`shrink-0 font-label text-label-sm uppercase tracking-widest ${item.key === active ? 'text-light-primary' : 'text-light-on-surface-variant'}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

// Shared page chrome (sidebar, header, mobile nav) for admin pages.
export function AdminLayout({ active, eyebrow, subtitle, children }) {
  const navigate = useNavigate();
  const admin = getStoredUser();

  function signOut() {
    clearAuth();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen bg-light-surface text-light-on-surface antialiased">
      <AdminSidebar active={active} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-light-outline-variant bg-light-surface px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest lg:hidden">Libaas</Link>
            <div className="hidden flex-col sm:flex">
              <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">{eyebrow}</span>
              <span className="font-body text-body-md text-light-on-surface-variant">{subtitle}</span>
            </div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <Link to="/admin/profile" className="hidden flex-col items-end sm:flex">
              <span className="font-body text-body-md font-medium text-light-on-surface hover:text-light-primary">{admin?.name || 'Atelier Admin'}</span>
              <span className="font-body text-body-sm text-light-on-surface-variant">Administrator</span>
            </Link>
            <button type="button" onClick={signOut} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Sign Out</button>
          </div>
        </header>
        <AdminMobileNav active={active} />
        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:gap-10 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageHeading({ eyebrow, title, description }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <span className="h-px w-6 bg-accent" aria-hidden="true" />
        <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">{eyebrow}</span>
      </div>
      <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">{title}</h1>
      {description && <p className="font-body text-body-md text-light-on-surface-variant">{description}</p>}
    </div>
  );
}
