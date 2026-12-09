import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../services/auth';
import api from '../services/api';
import AdminAccountMenu from '../components/AdminAccountMenu';
import AdminMobileNav from '../components/AdminMobileNav';
import AdminSidebar from '../components/AdminSidebar';

const filters = [
  { value: 'all', label: 'All Customers' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const atelierOptions = [
  { value: 'lahore', label: 'Lahore · Gulberg III' },
  { value: 'karachi', label: 'Karachi · Clifton Block 4' },
  { value: 'islamabad', label: 'Islamabad · F-6 Markaz' },
  { value: 'international', label: 'International Client Services' },
];

const inputClass = 'w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0';

const avatarStyles = [
  'bg-blush-pink text-light-on-secondary-container',
  'bg-sage-green text-light-primary',
  'bg-powder-blue text-light-on-tertiary-container',
  'bg-soft-lavender text-light-on-surface',
  'bg-sand-beige text-light-on-surface',
];

const passwordAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';

function generatePassword(length = 12) {
  const values = new Uint32Array(length);
  window.crypto.getRandomValues(values);
  return Array.from(values, (value) => passwordAlphabet[value % passwordAlphabet.length]).join('');
}

// Shared column layout for the list header and rows; stacks below xl.
const rowGrid = 'xl:grid xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_6rem_9rem_5rem]';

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
  if (filter === 'active') return user.status === 'active';
  if (filter === 'inactive') return user.status !== 'active';
  return true;
}

function AdminUsers() {
  const navigate = useNavigate();
  const admin = getStoredUser();
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({ total: 0, active: 0, inactive: 0 });
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [notice, setNotice] = useState('');
  const [editForm, setEditForm] = useState(null);
  const [passwordDraft, setPasswordDraft] = useState(null);
  const [passwordSaved, setPasswordSaved] = useState('');
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    api.get('/admin/users')
      .then(({ data }) => {
        if (!active) return;
        // The API only returns customers; this also guards against older backends that sent every account.
        setUsers((data.users || []).filter((user) => user.role !== 'admin' && user.role !== 'staff'));
        setSummary(data.summary || { total: 0, active: 0, inactive: 0 });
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

  function closeModal() {
    setSelectedUser(null);
    setEditForm(null);
    setPasswordDraft(null);
    setPasswordSaved('');
    setModalError('');
  }

  function handleAuthError(error) {
    if (error.response?.status === 401) {
      clearAuth();
      navigate('/login', { replace: true, state: { from: { pathname: '/admin/users' } } });
      return true;
    }
    if (error.response?.status === 403) {
      navigate('/', { replace: true });
      return true;
    }
    return false;
  }

  function startEdit() {
    setModalError('');
    setEditForm({
      firstName: selectedUser.firstName || '',
      lastName: selectedUser.lastName || '',
      email: selectedUser.email,
      phone: selectedUser.phone || '',
      atelier: selectedUser.atelier || 'lahore',
    });
  }

  async function saveDetails(event) {
    event.preventDefault();
    setSaving(true);
    setModalError('');
    try {
      const { data } = await api.patch(`/admin/users/${encodeURIComponent(selectedUser.id)}`, editForm);
      setUsers((current) => current.map((item) => (item.id === data.user.id ? data.user : item)));
      setSelectedUser(data.user);
      setEditForm(null);
      setNotice(`${data.user.name}'s details were updated.`);
    } catch (error) {
      if (handleAuthError(error)) return;
      setModalError(error.response?.data?.message || 'Unable to save these details. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function resetPassword(event) {
    event.preventDefault();
    if (passwordDraft.length < 8) {
      setModalError('Password must be at least 8 characters.');
      return;
    }
    setSaving(true);
    setModalError('');
    try {
      await api.post(`/admin/users/${encodeURIComponent(selectedUser.id)}/password`, { password: passwordDraft });
      setPasswordSaved(passwordDraft);
      setPasswordDraft(null);
    } catch (error) {
      if (handleAuthError(error)) return;
      setModalError(error.response?.data?.message || 'Unable to reset this password. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive() {
    const deactivating = selectedUser.status === 'active';
    if (deactivating && !window.confirm(`Deactivate ${selectedUser.name}? They will be signed out and unable to sign in until reactivated.`)) return;

    setSaving(true);
    setModalError('');
    try {
      const { data } = await api.patch(`/admin/users/${encodeURIComponent(selectedUser.id)}/status`, { active: !deactivating });
      setUsers((current) => current.map((item) => (item.id === data.user.id ? data.user : item)));
      setSelectedUser(data.user);
      setNotice(`${data.user.name}'s account was ${deactivating ? 'deactivated' : 'reactivated'}.`);
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (handleAuthError(error)) return;
      setModalError(error.response?.data?.message || 'Unable to update this account. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount() {
    if (!window.confirm(`Permanently delete ${selectedUser.name}'s account? This cannot be undone.`)) return;

    setSaving(true);
    setModalError('');
    try {
      await api.delete(`/admin/users/${encodeURIComponent(selectedUser.id)}`);
      setUsers((current) => current.filter((item) => item.id !== selectedUser.id));
      setNotice(`${selectedUser.name}'s account was deleted.`);
      closeModal();
      setReloadKey((key) => key + 1);
    } catch (error) {
      if (handleAuthError(error)) return;
      setModalError(error.response?.data?.message || 'Unable to delete this account. Please try again.');
    } finally {
      setSaving(false);
    }
  }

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
              {summary.total} customers · {summary.active} active · {summary.inactive} inactive
            </p>
          </div>

          {notice && <p role="status" className="rounded-sm border border-light-outline-variant bg-sage-green px-4 py-3 font-body text-body-md text-light-primary">{notice}</p>}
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
                      <button type="button" onClick={() => { setNotice(''); setSelectedUser(user); }} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80">Manage</button>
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
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-light-on-surface/40 p-4 py-8 sm:items-center" onClick={(event) => { if (event.target === event.currentTarget) closeModal(); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="admin-user-detail-title" className="w-full max-w-2xl rounded-sm border border-light-outline-variant bg-light-surface p-5 shadow-xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
              <div>
                <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Customer</span>
                <h2 id="admin-user-detail-title" className="mt-1 flex flex-wrap items-center gap-3 font-headline text-headline-md">
                  {selectedUser.name}
                  {selectedUser.status !== 'active' && <span className="rounded-sm bg-light-surface-container px-2 py-0.5 font-label text-label-sm uppercase tracking-wide text-light-on-surface-variant">Inactive</span>}
                </h2>
              </div>
              <button type="button" onClick={closeModal} aria-label="Close customer details" className="material-symbols-outlined text-light-on-surface-variant hover:text-light-primary">close</button>
            </div>

            {editForm ? (
              <form onSubmit={saveDetails} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="flex flex-col gap-2"><span className={detailLabel}>First Name</span><input required maxLength={50} value={editForm.firstName} onChange={(event) => setEditForm((current) => ({ ...current, firstName: event.target.value }))} className={inputClass} /></label>
                  <label className="flex flex-col gap-2"><span className={detailLabel}>Last Name</span><input maxLength={50} value={editForm.lastName} onChange={(event) => setEditForm((current) => ({ ...current, lastName: event.target.value }))} className={inputClass} /></label>
                  <label className="flex flex-col gap-2"><span className={detailLabel}>Email</span><input type="email" required maxLength={254} value={editForm.email} onChange={(event) => setEditForm((current) => ({ ...current, email: event.target.value }))} className={inputClass} /></label>
                  <label className="flex flex-col gap-2"><span className={detailLabel}>Phone</span><input type="tel" maxLength={30} value={editForm.phone} onChange={(event) => setEditForm((current) => ({ ...current, phone: event.target.value }))} className={inputClass} /></label>
                  <label className="flex flex-col gap-2 sm:col-span-2"><span className={detailLabel}>Preferred Atelier</span>
                    <select value={editForm.atelier} onChange={(event) => setEditForm((current) => ({ ...current, atelier: event.target.value }))} className={inputClass}>
                      {atelierOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </label>
                </div>
                {modalError && <p role="alert" className="font-body text-body-md text-light-error">{modalError}</p>}
                <div className="flex items-center gap-5">
                  <button type="submit" disabled={saving} className="inline-flex items-center justify-center rounded-sm bg-light-primary px-6 py-3 font-label text-label-sm uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container disabled:opacity-60">{saving ? 'Saving...' : 'Save Details'}</button>
                  <button type="button" onClick={() => { setEditForm(null); setModalError(''); }} className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-primary">Cancel</button>
                </div>
              </form>
            ) : (
              <>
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
                {passwordDraft !== null && (
                  <form onSubmit={resetPassword} className="mt-6 flex flex-col gap-3 rounded-sm border border-light-outline-variant bg-light-surface-container-low p-4">
                    <label className="flex flex-col gap-2"><span className={detailLabel}>New Password</span>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <input required minLength={8} maxLength={128} value={passwordDraft} onChange={(event) => setPasswordDraft(event.target.value)} autoComplete="off" spellCheck={false} className={`${inputClass} font-mono`} />
                        <button type="button" onClick={() => setPasswordDraft(generatePassword())} className="shrink-0 rounded-sm border border-light-primary px-4 py-2.5 font-label text-label-sm uppercase tracking-widest text-light-primary hover:bg-sage-green">Generate</button>
                      </div>
                    </label>
                    <p className="font-body text-body-sm text-light-on-surface-variant">The customer is signed out everywhere and must use this password next time. Share it with them securely.</p>
                    <div className="flex items-center gap-5 font-label text-label-sm uppercase tracking-widest">
                      <button type="submit" disabled={saving} className="rounded-sm bg-light-primary px-5 py-2.5 uppercase tracking-widest text-light-on-primary hover:bg-light-primary-container disabled:opacity-60">{saving ? 'Saving...' : 'Set Password'}</button>
                      <button type="button" onClick={() => { setPasswordDraft(null); setModalError(''); }} className="uppercase tracking-widest text-light-on-surface-variant hover:text-light-primary">Cancel</button>
                    </div>
                  </form>
                )}
                {passwordSaved && (
                  <div role="status" className="mt-6 flex flex-col gap-2 rounded-sm border border-light-outline-variant bg-sage-green p-4">
                    <span className="font-body text-body-md text-light-primary">Password updated. Give the customer this password — it won't be shown again.</span>
                    <div className="flex flex-wrap items-center gap-4">
                      <code className="rounded-sm bg-light-surface px-3 py-1.5 font-mono text-mono-sm text-light-on-surface">{passwordSaved}</code>
                      <button type="button" onClick={() => navigator.clipboard?.writeText(passwordSaved)} className="border-b border-accent pb-0.5 font-label text-label-sm uppercase tracking-widest text-light-primary">Copy</button>
                      <button type="button" onClick={() => setPasswordSaved('')} className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant hover:text-light-primary">Dismiss</button>
                    </div>
                  </div>
                )}
                {modalError && <p role="alert" className="mt-5 font-body text-body-md text-light-error">{modalError}</p>}
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-light-outline-variant pt-5 font-label text-label-sm uppercase tracking-widest">
                  <button type="button" onClick={startEdit} disabled={saving} className="border-b border-accent pb-0.5 text-light-primary hover:opacity-80 disabled:opacity-50">Edit Details</button>
                  <button type="button" onClick={() => { setModalError(''); setPasswordSaved(''); setPasswordDraft(generatePassword()); }} disabled={saving} className="border-b border-transparent pb-0.5 text-light-on-surface-variant hover:border-light-outline-variant hover:text-light-primary disabled:opacity-50">Reset Password</button>
                  <button type="button" onClick={toggleActive} disabled={saving} className="border-b border-transparent pb-0.5 text-light-on-surface-variant hover:border-light-outline-variant hover:text-light-primary disabled:opacity-50">{selectedUser.status === 'active' ? 'Deactivate Account' : 'Reactivate Account'}</button>
                  <button type="button" onClick={deleteAccount} disabled={saving} className="ml-auto border-b border-transparent pb-0.5 text-light-error hover:border-light-error disabled:opacity-50">Delete Account</button>
                </div>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
