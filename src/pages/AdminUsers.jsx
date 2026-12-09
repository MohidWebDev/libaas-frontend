import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import api from '../services/api';
import AdminAccountMenu from '../components/AdminAccountMenu';
import AdminMobileNav from '../components/AdminMobileNav';
import AdminSidebar from '../components/AdminSidebar';

const filters = [
  { value: 'all', label: 'All Customers' },
  { value: 'ordered', label: 'Has Ordered' },
  { value: 'none', label: 'No Orders Yet' },
];

const avatarStyles = [
  'bg-blush-pink text-light-on-secondary-container',
  'bg-sage-green text-light-primary',
  'bg-powder-blue text-light-on-tertiary-container',
  'bg-soft-lavender text-light-on-surface',
  'bg-sand-beige text-light-on-surface',
];

// Shared column layout for the list header and rows; stacks below xl.
const rowGrid = 'xl:grid xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_6rem_9rem_4rem]';

function formatPrice(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`;
}

function getAtelierLabel(atelier) {
  const ateliers = {
    lahore: 'Lahore · Gulberg III',
    karachi: 'Karachi · Clifton Block 4',
    islamabad: 'Islamabad · F-6 Markaz',
    international: 'International Client Services',
  };
  return ateliers[atelier] || 'Atelier not set';
}

function matchesFilter(user, filter) {
  if (filter === 'ordered') return user.orderCount > 0;
  if (filter === 'none') return user.orderCount === 0;
  return true;
}

function AdminUsers() {
  const navigate = useNavigate();
  const admin = getStoredUser();
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, withOrders: 0, subscribed: 0 });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.get('/admin/users')
      .then(({ data }) => {
        if (!active) return;
        // The API only returns customers; this also guards against older backends that sent every account.
        setUsers((data.users || []).filter((user) => user.role !== 'admin' && user.role !== 'staff'));
        setSummary(data.summary || { total: 0, withOrders: 0, subscribed: 0 });
        setErrorMessage('');
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/admin/users' } } });
          return;
        }
        if (error.response?.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setErrorMessage(error.response?.data?.message || 'Unable to load customers. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate, reloadKey]);

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      if (!matchesFilter(user, filter)) return false;
      if (!query) return true;
      return [user.name, user.email, user.phone, getAtelierLabel(user.atelier)]
        .some((value) => value?.toLowerCase().includes(query));
    });
  }, [filter, search, users]);

  function signOut() {
    clearAuth();
    navigate('/login');
  }

  const detailLabel = 'font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant';

  return (
    <div className="flex min-h-screen bg-light-surface text-light-on-surface antialiased">
      <AdminSidebar />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-light-outline-variant bg-light-surface px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest lg:hidden">Libaas</Link>
            <div className="hidden flex-col sm:flex"><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Online Customers</span><span className="font-body text-body-md text-light-on-surface-variant">Manage customer accounts</span></div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <AdminAccountMenu admin={admin} onSignOut={signOut} />
          </div>
        </header>

        <AdminMobileNav />

        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-3"><span className="h-px w-6 bg-accent" aria-hidden="true" /><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Online Customers</span></div>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Manage Users</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              {summary.total} customers · {summary.withOrders} have ordered · {summary.subscribed} subscribed to letters
            </p>
          </div>

          {errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-light-outline-variant bg-ivory px-5 py-4">
              <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
              <button type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Try again</button>
            </div>
          )}

          <section className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div role="tablist" aria-label="Filter customers" className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {filters.map((item) => (
                <button key={item.value} type="button" role="tab" aria-selected={filter === item.value} onClick={() => setFilter(item.value)} className={`border-b pb-1 font-label text-label-sm uppercase tracking-widest transition-colors ${filter === item.value ? 'border-accent text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-primary'}`}>{item.label}</button>
              ))}
            </div>
            <label htmlFor="user-search" className="sr-only">Search name, email, phone, or city</label>
            <input id="user-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or city..." className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0 lg:w-72" />
          </section>

          <section aria-label="Customers" className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
            <div className={`hidden items-center gap-x-4 border-b border-light-outline-variant bg-light-surface-container-low px-6 py-3.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant ${rowGrid}`}>
              <span>Customer</span>
              <span>Atelier City</span>
              <span>Orders</span>
              <span className="text-right">Order Value</span>
              <span />
            </div>
            <ul className="divide-y divide-light-outline-variant font-body text-body-md">
              {visibleUsers.map((user, index) => (
                <li key={user.id} className={`grid grid-cols-1 gap-x-6 gap-y-3 px-5 py-4 transition-colors hover:bg-light-surface sm:grid-cols-2 sm:px-6 xl:items-center xl:gap-x-4 ${rowGrid}`}>
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-headline text-title-lg ${avatarStyles[index % avatarStyles.length]}`}>{user.firstName?.[0]?.toUpperCase() || 'L'}</div>
                    <div className="flex min-w-0 flex-col">
                      <span className="flex items-center gap-2">
                        <span className="truncate font-medium text-light-on-surface">{user.name}</span>
                        {user.status !== 'active' && <span className="shrink-0 rounded-sm bg-light-surface-container px-2 py-0.5 font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant">Inactive</span>}
                      </span>
                      <span className="truncate text-body-sm text-light-on-surface-variant">{user.email}</span>
                    </div>
                  </div>
                  <span className="truncate text-light-on-surface-variant">{getAtelierLabel(user.atelier)}</span>
                  <span className="tabular-nums text-light-on-surface">{user.orderCount ? `${user.orderCount} ${user.orderCount === 1 ? 'order' : 'orders'}` : '—'}</span>
                  <div className="flex items-center justify-between gap-4 xl:contents">
                    <span className="whitespace-nowrap tabular-nums text-light-on-surface xl:text-right">{user.orderCount ? formatPrice(user.orderValue) : '—'}</span>
                    <div className="font-label text-label-sm uppercase tracking-widest xl:text-right">
                      <button type="button" onClick={() => setSelectedUser(user)} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80">View</button>
                    </div>
                  </div>
                </li>
              ))}
              {loading && <li className="px-6 py-12 text-center text-light-on-surface-variant">Loading customers...</li>}
              {!loading && !errorMessage && visibleUsers.length === 0 && (
                <li className="px-6 py-12 text-center text-light-on-surface-variant">{users.length ? 'No customers match these filters.' : 'No customers have registered yet.'}</li>
              )}
            </ul>
          </section>
        </main>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-light-on-surface/40 p-4 py-8 sm:items-center" onClick={(event) => { if (event.target === event.currentTarget) setSelectedUser(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="admin-user-detail-title" className="w-full max-w-2xl rounded-sm border border-light-outline-variant bg-light-surface p-5 shadow-xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
              <div><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Customer</span><h2 id="admin-user-detail-title" className="mt-1 font-headline text-headline-md">{selectedUser.name}</h2></div>
              <button type="button" onClick={() => setSelectedUser(null)} aria-label="Close customer details" className="material-symbols-outlined text-light-on-surface-variant hover:text-light-primary">close</button>
            </div>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
              <div><dt className={detailLabel}>Email</dt><dd className="mt-1 break-all font-body text-body-md">{selectedUser.email}</dd></div>
              <div><dt className={detailLabel}>Phone</dt><dd className="mt-1 font-body text-body-md">{selectedUser.phone || 'Not provided'}</dd></div>
              <div><dt className={detailLabel}>Preferred Atelier</dt><dd className="mt-1 font-body text-body-md">{getAtelierLabel(selectedUser.atelier)}</dd></div>
              <div><dt className={detailLabel}>Account Status</dt><dd className="mt-1 font-body text-body-md">{selectedUser.status === 'active' ? 'Active' : 'Inactive'}</dd></div>
              <div><dt className={detailLabel}>Favorite Palette</dt><dd className="mt-1 font-body text-body-md">{selectedUser.favoritePalette || 'Not selected'}</dd></div>
              <div><dt className={detailLabel}>Seasonal Letters</dt><dd className="mt-1 font-body text-body-md">{selectedUser.newsletter ? 'Subscribed' : 'Not subscribed'}</dd></div>
              <div><dt className={detailLabel}>Orders</dt><dd className="mt-1 font-body text-body-md">{selectedUser.orderCount}</dd></div>
              <div><dt className={detailLabel}>Lifetime Order Value</dt><dd className="mt-1 font-body text-body-md tabular-nums">{formatPrice(selectedUser.orderValue)}</dd></div>
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
