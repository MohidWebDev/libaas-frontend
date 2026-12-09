import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import AdminAccountMenu from './AdminAccountMenu';
import AdminMobileNav from './AdminMobileNav';
import AdminSidebar from './AdminSidebar';

// Shared page chrome (sidebar, header, mobile nav) for admin pages.
export function AdminLayout({ eyebrow, subtitle, children }) {
  const navigate = useNavigate();
  const admin = getStoredUser();

  function signOut() {
    clearAuth();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen bg-light-surface text-light-on-surface antialiased">
      <AdminSidebar />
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
            <AdminAccountMenu admin={admin} onSignOut={signOut} />
          </div>
        </header>
        <AdminMobileNav />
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
