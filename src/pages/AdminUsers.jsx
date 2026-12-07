import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import api from '../services/api';

const roleFilters = [
  { value: 'all', label: 'All Users' },
  { value: 'client', label: 'Clients' },
  { value: 'staff', label: 'Atelier Staff' },
  { value: 'admin', label: 'Admins' },
];

const roleOptions = [
  { value: 'customer', label: 'Client' },
  { value: 'staff', label: 'Atelier Staff' },
  { value: 'admin', label: 'Admin' },
];

const avatarStyles = [
  'bg-blush-pink text-light-on-secondary-container',
  'bg-sage-green text-light-primary',
  'bg-powder-blue text-light-on-tertiary-container',
  'bg-soft-lavender text-light-on-surface',
  'bg-sand-beige text-light-on-surface',
];

function formatPrice(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`;
}

function getRoleLabel(role) {
  if (role === 'staff') return 'Atelier Staff';
  if (role === 'admin') return 'Admin';
  return 'Client';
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

function matchesRole(user, filter) {
  if (filter === 'client') return user.role === 'customer';
  if (filter === 'staff' || filter === 'admin') return user.role === filter;
  return true;
}

function AdminUsers() {
  const navigate = useNavigate();
  const admin = getStoredUser();
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, clients: 0, savedPreferences: 0, atelierTeam: 0 });
  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');
  const [busyUserId, setBusyUserId] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.get('/admin/users')
      .then(({ data }) => {
        if (!active) return;
        setUsers(data.users || []);
        setSummary(data.summary || { total: 0, clients: 0, savedPreferences: 0, atelierTeam: 0 });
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
        setErrorMessage(error.response?.data?.message || 'Unable to load atelier users. Please try again.');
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
      if (!matchesRole(user, roleFilter)) return false;
      if (!query) return true;
      return [
        user.name,
        user.email,
        user.phone,
        getAtelierLabel(user.atelier),
      ].some((value) => value?.toLowerCase().includes(query));
    });
  }, [roleFilter, search, users]);

  function signOut() {
    clearAuth();
    navigate('/login');
  }

  async function updateRole(user, role) {
    if (role === user.role) return;
    if (role === 'admin' && !window.confirm(`Grant administrator access to ${user.name}? They will have access to all admin tools after signing in again.`)) {
      return;
    }

    setBusyUserId(user.id);
    setErrorMessage('');
    setNotice('');
    try {
      const { data } = await api.patch(`/admin/users/${encodeURIComponent(user.id)}/role`, { role });
      setUsers((current) => current.map((item) => (item.id === user.id ? data.user : item)));
      setSelectedUser((current) => (current?.id === user.id ? data.user : current));
      setNotice(`${user.name}'s role is now ${getRoleLabel(data.user.role)}. Role access is refreshed at the user's next sign in.`);
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: '/admin/users' } } });
        return;
      }
      if (error.response?.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(error.response?.data?.message || 'Unable to update this user role. Please try again.');
    } finally {
      setBusyUserId('');
    }
  }

  const metrics = [
    { label: 'Registered Clients', value: summary.clients, detail: 'Customer accounts', background: 'bg-sage-green', text: 'text-light-on-surface-variant' },
    { label: 'Saved Preferences', value: summary.savedPreferences, detail: 'Clients with atelier preferences', background: 'bg-powder-blue', text: 'text-light-on-tertiary-container' },
    { label: 'Atelier Team', value: summary.atelierTeam, detail: 'Staff accounts', background: 'bg-soft-lavender', text: 'text-light-on-surface-variant' },
  ];

  return (
    <div className="flex min-h-screen bg-light-surface text-light-on-surface antialiased">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-light-outline-variant bg-light-surface-container-low lg:flex">
        <div>
          <div className="flex h-20 items-center gap-2.5 border-b border-light-outline-variant px-6">
            <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest">Libaas</Link>
          </div>
          <nav aria-label="Admin navigation" className="flex flex-col gap-1 p-4">
            <span className="px-3 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Atelier Admin</span>
            <Link to="/admin" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">dashboard</span>Overview</Link>
            <Link to="/admin/orders" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">receipt_long</span>Orders</Link>
            <Link to="/admin/products" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">checkroom</span>Silhouettes</Link>
            <Link to="/admin#stock-watch" className="flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">inventory_2</span>Atelier Stock</Link>
            <Link to="/admin/users" aria-current="page" className="flex items-center gap-3 rounded-sm border-l-2 border-accent bg-sage-green px-3 py-2.5 font-body text-body-md text-light-primary"><span className="material-symbols-outlined text-title-lg" aria-hidden="true">group</span>Clients</Link>
          </nav>
        </div>
        <div className="border-t border-light-outline-variant p-4"><Link to="/" className="flex items-center gap-2.5 rounded-sm px-3 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary"><span className="material-symbols-outlined text-body-lg" aria-hidden="true">open_in_new</span>View Storefront</Link></div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between gap-4 border-b border-light-outline-variant bg-light-surface px-5 sm:px-8 lg:px-10">
          <div className="flex items-center gap-3">
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest lg:hidden">Libaas</Link>
            <div className="hidden flex-col sm:flex"><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Clientele &amp; Atelier Team</span><span className="font-body text-body-md text-light-on-surface-variant">Manage user accounts</span></div>
          </div>
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="hidden flex-col items-end sm:flex"><span className="font-body text-body-md font-medium">{admin?.name || 'Atelier Admin'}</span><span className="font-body text-body-sm text-light-on-surface-variant">Administrator</span></div>
            <button type="button" onClick={signOut} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Sign Out</button>
          </div>
        </header>

        <nav aria-label="Admin sections" className="flex gap-5 overflow-x-auto border-b border-light-outline-variant bg-light-surface-container-low px-5 py-3 lg:hidden">
          <Link to="/admin" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Overview</Link>
          <Link to="/admin/orders" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Orders</Link>
          <Link to="/admin/products" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Silhouettes</Link>
          <Link to="/admin/users" aria-current="page" className="shrink-0 font-label text-label-sm uppercase tracking-widest text-light-primary">Clients</Link>
        </nav>

        <main className="flex flex-1 flex-col gap-8 px-5 py-8 sm:px-8 lg:gap-10 lg:px-10 lg:py-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-3"><span className="h-px w-6 bg-accent" aria-hidden="true" /><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Clientele &amp; Atelier Team</span></div>
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface lg:text-headline-lg">Manage Users</h1>
            </div>
            <span className="font-body text-body-md tabular-nums text-light-on-surface-variant">{visibleUsers.length} {visibleUsers.length === 1 ? 'User' : 'Users'}</span>
          </div>

          {notice && <p role="status" className="rounded-sm border border-light-outline-variant bg-sage-green px-4 py-3 font-body text-body-md text-light-primary">{notice}</p>}
          {errorMessage && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-sm border border-light-outline-variant bg-ivory px-5 py-4">
              <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
              <button type="button" onClick={() => { setLoading(true); setReloadKey((key) => key + 1); }} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Try again</button>
            </div>
          )}

          <section aria-label="User summary" className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
            {metrics.map((metric) => (
              <article key={metric.label} className={`flex flex-col gap-2 rounded-sm p-6 ${metric.background}`}>
                <span className={`font-label text-label-sm uppercase tracking-widest ${metric.text}`}>{metric.label}</span>
                <span className={`font-headline text-headline-md tabular-nums ${metric.text}`}>{metric.value.toLocaleString('en-PK')}</span>
                <span className={`font-body text-body-md ${metric.text}`}>{metric.detail}</span>
              </article>
            ))}
          </section>

          <section className="flex flex-col gap-4 rounded-sm border border-light-outline-variant bg-ivory p-4 sm:px-6 md:flex-row md:items-center md:justify-between">
            <div role="tablist" aria-label="Filter users by role" className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {roleFilters.map((item) => (
                <button key={item.value} type="button" role="tab" aria-selected={roleFilter === item.value} onClick={() => setRoleFilter(item.value)} className={`border-b pb-1 font-label text-label-sm uppercase tracking-widest transition-colors ${roleFilter === item.value ? 'border-accent text-light-primary' : 'border-transparent text-light-on-surface-variant hover:text-light-primary'}`}>{item.label}</button>
              ))}
            </div>
            <label className="relative w-full md:w-72">
              <span className="sr-only">Search name, email, phone, or atelier</span>
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-title-lg text-light-on-surface-variant" aria-hidden="true">search</span>
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or city..." className="w-full rounded-sm border border-light-outline-variant bg-light-surface py-2 pl-10 pr-4 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
            </label>
          </section>

          <section id="users-table" className="overflow-hidden rounded-sm border border-light-outline-variant bg-ivory">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
                    <th className="px-5 py-3.5 font-medium sm:px-6">User</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Atelier City</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Role</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Orders</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Order Value</th>
                    <th className="px-5 py-3.5 font-medium sm:px-6">Status</th>
                    <th className="px-5 py-3.5 text-right font-medium sm:px-6">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
                  {visibleUsers.map((user, index) => {
                    const isSelf = user.id === admin?.id;
                    const roleFilterValue = user.role === 'customer' ? 'client' : user.role;
                    return (
                      <tr key={user.id} className="transition-colors hover:bg-light-surface">
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex min-w-56 items-center gap-3.5">
                            <div aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-headline text-title-lg ${avatarStyles[index % avatarStyles.length]}`}>{user.firstName?.[0]?.toUpperCase() || 'L'}</div>
                            <div className="flex min-w-0 flex-col"><span className="truncate font-medium text-light-on-surface">{user.name}</span><span className="truncate text-body-sm text-light-on-surface-variant">{user.email}</span></div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 text-light-on-surface-variant sm:px-6">{getAtelierLabel(user.atelier)}</td>
                        <td className="px-5 py-4 sm:px-6">
                          <select aria-label={`Role for ${user.name}`} disabled={isSelf || busyUserId === user.id} value={user.role} onChange={(event) => updateRole(user, event.target.value)} className="rounded-sm border border-light-outline-variant bg-light-surface px-3 py-1.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0 disabled:cursor-not-allowed disabled:opacity-60">
                            {roleOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                          </select>
                          {isSelf && <span className="ml-2 text-body-sm text-light-on-surface-variant">You</span>}
                        </td>
                        <td className="px-5 py-4 tabular-nums text-light-on-surface sm:px-6">{user.orderCount || '—'}</td>
                        <td className="whitespace-nowrap px-5 py-4 tabular-nums text-light-on-surface sm:px-6">{user.orderCount ? formatPrice(user.orderValue) : '—'}</td>
                        <td className="px-5 py-4 sm:px-6"><span className={`inline-flex items-center gap-2 ${user.status === 'active' ? 'text-light-primary' : 'text-light-on-surface-variant'}`}><svg className="h-2.5 w-2.5 shrink-0 text-accent" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>{user.status === 'active' ? 'Active' : 'Inactive'}</span></td>
                        <td className="px-5 py-4 text-right font-label text-label-sm uppercase tracking-widest sm:px-6"><button type="button" onClick={() => setSelectedUser(user)} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80">{roleFilterValue === 'client' ? 'Profile' : 'Manage'}</button></td>
                      </tr>
                    );
                  })}
                  {!loading && !errorMessage && visibleUsers.length === 0 && <tr><td colSpan="7" className="px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">{users.length ? 'No users match these filters.' : 'No user accounts have been registered yet.'}</td></tr>}
                  {loading && <tr><td colSpan="7" className="px-6 py-12 text-center font-body text-body-md text-light-on-surface-variant">Loading atelier users...</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-light-on-surface/40 p-4 py-8 sm:items-center" onClick={(event) => { if (event.target === event.currentTarget) setSelectedUser(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="admin-user-detail-title" className="w-full max-w-2xl rounded-sm border border-light-outline-variant bg-light-surface p-5 shadow-xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
              <div><span className="font-label text-label-sm uppercase tracking-widest text-light-primary">User Profile</span><h2 id="admin-user-detail-title" className="mt-1 font-headline text-headline-md">{selectedUser.name}</h2></div>
              <button type="button" onClick={() => setSelectedUser(null)} aria-label="Close user profile" className="material-symbols-outlined text-light-on-surface-variant hover:text-light-primary">close</button>
            </div>
            <dl className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Email</dt><dd className="mt-1 break-all font-body text-body-md">{selectedUser.email}</dd></div>
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Phone</dt><dd className="mt-1 font-body text-body-md">{selectedUser.phone || 'Not provided'}</dd></div>
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Preferred Atelier</dt><dd className="mt-1 font-body text-body-md">{getAtelierLabel(selectedUser.atelier)}</dd></div>
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Role &amp; Status</dt><dd className="mt-1 font-body text-body-md">{getRoleLabel(selectedUser.role)} · {selectedUser.status === 'active' ? 'Active' : 'Inactive'}</dd></div>
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Favorite Palette</dt><dd className="mt-1 font-body text-body-md">{selectedUser.favoritePalette || 'Not selected'}</dd></div>
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Seasonal Letters</dt><dd className="mt-1 font-body text-body-md">{selectedUser.newsletter ? 'Subscribed' : 'Not subscribed'}</dd></div>
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Orders</dt><dd className="mt-1 font-body text-body-md">{selectedUser.orderCount}</dd></div>
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Lifetime Order Value</dt><dd className="mt-1 font-body text-body-md tabular-nums">{formatPrice(selectedUser.orderValue)}</dd></div>
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
