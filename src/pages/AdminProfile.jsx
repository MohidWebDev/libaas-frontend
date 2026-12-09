import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout, PageHeading } from '../components/AdminNav';
import { clearAuth } from '../services/auth';
import api from '../services/api';

const inputClass = 'w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0';
const labelClass = 'font-label text-label-sm uppercase tracking-widest text-light-on-surface';
const buttonClass = 'inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60';

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

function AdminProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [profileNotice, setProfileNotice] = useState('');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');

  function handleAuthError(error) {
    if (error.response?.status === 401) {
      clearAuth();
      navigate('/login', { replace: true, state: { from: { pathname: '/admin/profile' } } });
      return true;
    }
    if (error.response?.status === 403) {
      navigate('/', { replace: true });
      return true;
    }
    return false;
  }

  useEffect(() => {
    let active = true;
    api.get('/admin/profile')
      .then(({ data }) => {
        if (active) setProfile(data.profile);
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/admin/profile' } } });
          return;
        }
        if (error.response?.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setProfileError(error.response?.data?.message || 'Unable to load your profile. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [navigate]);

  function updateField(event) {
    const { name, value } = event.target;
    setProfile((current) => ({ ...current, [name]: value }));
    setProfileNotice('');
  }

  async function saveProfile(event) {
    event.preventDefault();
    setSaving(true);
    setProfileError('');
    setProfileNotice('');
    try {
      const { data } = await api.patch('/admin/profile', {
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
      });
      setProfile(data.profile);
      const storage = window.localStorage.getItem('libaas_token') ? window.localStorage : window.sessionStorage;
      storage.setItem('libaas_token', data.token);
      storage.setItem('libaas_user', JSON.stringify({
        id: data.profile.id,
        name: data.profile.name,
        email: data.profile.email,
        role: data.profile.role,
      }));
      setProfileNotice('Your profile has been updated.');
    } catch (error) {
      if (handleAuthError(error)) return;
      setProfileError(error.response?.data?.message || 'Unable to save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function updatePassword(event) {
    const { name, value } = event.target;
    setPasswords((current) => ({ ...current, [name]: value }));
    setPasswordNotice('');
  }

  async function changePassword(event) {
    event.preventDefault();
    setPasswordError('');
    setPasswordNotice('');
    if (passwords.newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters.');
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    setPasswordSaving(true);
    try {
      await api.post('/admin/profile/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordNotice('Your password has been changed.');
    } catch (error) {
      if (handleAuthError(error)) return;
      setPasswordError(error.response?.data?.message || 'Unable to change your password. Please try again.');
    } finally {
      setPasswordSaving(false);
    }
  }

  return (
    <AdminLayout active="profile" eyebrow="Account" subtitle="Your administrator profile">
      <PageHeading eyebrow="Account" title="My Profile" description="Update your personal details and keep your account secure." />

      {loading && <p role="status" className="font-body text-body-md text-light-on-surface-variant">Loading your profile...</p>}
      {!loading && !profile && (
        <p role="alert" className="font-body text-body-md text-light-error">{profileError || 'Profile unavailable.'}</p>
      )}

      {profile && (
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
          <aside className="flex flex-col gap-4 rounded-sm bg-sage-green p-6 xl:col-span-4 xl:self-start">
            <div aria-hidden="true" className="flex h-16 w-16 items-center justify-center rounded-full bg-light-surface font-headline text-headline-md text-light-primary">
              {profile.firstName?.[0]?.toUpperCase() || 'A'}
            </div>
            <div>
              <h2 className="font-headline text-headline-md text-light-on-surface">{profile.name}</h2>
              <p className="break-all font-body text-body-md text-light-on-surface-variant">{profile.email}</p>
            </div>
            <dl className="flex flex-col gap-3 border-t border-light-outline-variant pt-4">
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Role</dt><dd className="font-body text-body-md capitalize">{profile.role}</dd></div>
              <div><dt className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Member since</dt><dd className="font-body text-body-md">{formatDate(profile.createdAt)}</dd></div>
            </dl>
          </aside>

          <div className="flex flex-col gap-8 xl:col-span-8">
            <section className="rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
              <div className="mb-6 border-b border-light-outline-variant pb-4">
                <h2 className="font-headline text-headline-md text-light-on-surface">Personal Details</h2>
              </div>
              <form onSubmit={saveProfile} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="admin-first-name" className={labelClass}>First Name</label>
                    <input id="admin-first-name" name="firstName" type="text" required maxLength={50} value={profile.firstName} onChange={updateField} autoComplete="given-name" className={inputClass} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="admin-last-name" className={labelClass}>Last Name</label>
                    <input id="admin-last-name" name="lastName" type="text" maxLength={50} value={profile.lastName} onChange={updateField} autoComplete="family-name" className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="admin-email" className={labelClass}>Email Address</label>
                    <input id="admin-email" name="email" type="email" required maxLength={254} value={profile.email} onChange={updateField} autoComplete="email" className={inputClass} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="admin-phone" className={labelClass}>Phone Number</label>
                    <input id="admin-phone" name="phone" type="tel" maxLength={30} value={profile.phone} onChange={updateField} autoComplete="tel" placeholder="Add a phone number" className={inputClass} />
                  </div>
                </div>
                {profileError && <p role="alert" className="font-body text-body-md text-light-error">{profileError}</p>}
                {profileNotice && <p role="status" className="font-body text-body-md text-light-primary">{profileNotice}</p>}
                <div><button type="submit" disabled={saving} className={buttonClass}>{saving ? 'Saving...' : 'Save Changes'}</button></div>
              </form>
            </section>

            <section className="rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
              <div className="mb-6 border-b border-light-outline-variant pb-4">
                <h2 className="font-headline text-headline-md text-light-on-surface">Change Password</h2>
                <p className="mt-2 font-body text-body-md text-light-on-surface-variant">Use at least 8 characters.</p>
              </div>
              <form onSubmit={changePassword} className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="admin-current-password" className={labelClass}>Current Password</label>
                  <input id="admin-current-password" name="currentPassword" type="password" required value={passwords.currentPassword} onChange={updatePassword} autoComplete="current-password" className={inputClass} />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="admin-new-password" className={labelClass}>New Password</label>
                    <input id="admin-new-password" name="newPassword" type="password" required minLength={8} maxLength={128} value={passwords.newPassword} onChange={updatePassword} autoComplete="new-password" className={inputClass} />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="admin-confirm-password" className={labelClass}>Confirm New Password</label>
                    <input id="admin-confirm-password" name="confirmPassword" type="password" required value={passwords.confirmPassword} onChange={updatePassword} autoComplete="new-password" className={inputClass} />
                  </div>
                </div>
                {passwordError && <p role="alert" className="font-body text-body-md text-light-error">{passwordError}</p>}
                {passwordNotice && <p role="status" className="font-body text-body-md text-light-primary">{passwordNotice}</p>}
                <div><button type="submit" disabled={passwordSaving} className={buttonClass}>{passwordSaving ? 'Updating...' : 'Update Password'}</button></div>
              </form>
            </section>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminProfile;
