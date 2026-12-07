import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Footer from '../components/Footer';
import Header from '../components/Header';
import { clearAuth } from '../services/auth';
import api from '../services/api';

const atelierOptions = [
  { value: 'lahore', label: 'Lahore — Gulberg III' },
  { value: 'karachi', label: 'Karachi — Clifton Block 4' },
  { value: 'islamabad', label: 'Islamabad — F-6 Markaz' },
  { value: 'international', label: 'International Client Services' },
];

const paletteOptions = [
  { value: '', label: 'Select a palette' },
  { value: 'Powder Blue & Sand', label: 'Powder Blue & Sand' },
  { value: 'Blush Pink & Sage', label: 'Blush Pink & Sage' },
  { value: 'Sage Green & Ivory', label: 'Sage Green & Ivory' },
  { value: 'Soft Lavender', label: 'Soft Lavender' },
];

function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    let active = true;

    api.get('/profile')
      .then(({ data }) => {
        if (active) setProfile(data.profile);
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/profile' } } });
          return;
        }
        setErrorMessage(error.response?.data?.message || 'Unable to load your profile. Please try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  function updateField(event) {
    const { name, value, checked, type } = event.target;
    setProfile((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setSuccessMessage('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setSaving(true);

    try {
      const { data } = await api.patch('/profile', profile);
      setProfile(data.profile);
      const storage = window.localStorage.getItem('libaas_token')
        ? window.localStorage
        : window.sessionStorage;
      storage.setItem('libaas_token', data.token);
      storage.setItem('libaas_user', JSON.stringify({
        id: data.profile.id,
        name: data.profile.name,
        email: data.profile.email,
        role: data.profile.role,
      }));
      setSuccessMessage('Your profile and preferences have been saved.');
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: '/profile' } } });
        return;
      }
      setErrorMessage(error.response?.data?.message || 'Unable to save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  function signOut() {
    clearAuth();
    navigate('/login');
  }

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
        <Header />
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-6 py-24 lg:px-page-margin">
          <p role="status" className="font-body text-body-md text-light-on-surface-variant">Loading your profile...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
        <Header />
        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center gap-5 px-6 py-24 text-center lg:px-page-margin">
          <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>
          <button type="button" onClick={() => window.location.reload()} className="border-b border-accent pb-1 font-label text-label-sm uppercase tracking-widest text-light-primary">Try again</button>
        </main>
        <Footer />
      </div>
    );
  }

  const initials = `${profile.firstName?.[0] || ''}${profile.lastName?.[0] || ''}`.toUpperCase();
  const atelierLabel = atelierOptions.find((option) => option.value === profile.atelier)?.label || 'Libaas Atelier';

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <Header />
      <main className="flex-1">
        <section className="mx-auto max-w-7xl px-6 pb-12 pt-10 lg:px-page-margin lg:pb-16">
          <div className="mb-8 flex flex-col gap-3">
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">
              <Link to="/" className="transition-colors hover:text-light-primary">Home</Link>
              <span className="text-accent" aria-hidden="true">/</span>
              <span className="text-light-primary">My Profile</span>
            </nav>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 font-label text-label-sm uppercase tracking-widest text-light-primary">Your Libaas account</p>
                <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">My Profile</h1>
              </div>
              <p className="max-w-xl font-body text-body-md text-light-on-surface-variant">
                Keep your personal details and atelier preferences close at hand.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
            <aside className="flex flex-col gap-5 lg:col-span-4">
              <section className="rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                <div className="flex items-center gap-4 border-b border-light-outline-variant pb-6">
                  <div aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sage-green font-headline text-title-lg text-light-primary">
                    {initials || 'L'}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-headline text-headline-sm text-light-on-surface">{profile.name || 'Libaas Client'}</h2>
                    <p className="mt-1 break-all font-body text-body-sm text-light-on-surface-variant">{profile.email}</p>
                  </div>
                </div>
                <div className="py-5">
                  <p className="font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant">Preferred Atelier</p>
                  <p className="mt-2 font-body text-body-md text-light-on-surface">{atelierLabel}</p>
                </div>
                <nav aria-label="Account sections" className="flex flex-col border-t border-light-outline-variant pt-2">
                  <span aria-current="page" className="border-b border-light-outline-variant py-3 font-label text-label-sm uppercase tracking-widest text-light-primary">My Profile</span>
                  <Link to="/my-orders" className="border-b border-light-outline-variant py-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">My Orders</Link>
                  <Link to="/cart" className="border-b border-light-outline-variant py-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">Shopping Bag</Link>
                  <Link to="/collections" className="py-3 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:text-light-primary">Collections</Link>
                </nav>
                <button type="button" onClick={signOut} className="mt-3 border-b border-accent pb-1 font-label text-label-sm uppercase tracking-widest text-light-primary transition-opacity hover:opacity-80">Sign Out</button>
              </section>

              <section className="rounded-sm border border-light-outline-variant bg-sand-beige p-6 sm:p-8">
                <div className="mb-5">
                  <h2 className="font-headline text-headline-md text-light-on-surface">Atelier Preferences</h2>
                  <p className="mt-2 font-body text-body-sm text-light-on-surface-variant">Choose the palette and updates you would like to hear about.</p>
                </div>
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="favorite-palette" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Favorite Palette</label>
                    <select id="favorite-palette" name="favoritePalette" value={profile.favoritePalette} onChange={updateField} className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0">
                      {paletteOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>
                  <label htmlFor="seasonal-letters" className="flex items-start gap-3 font-body text-body-md text-light-on-surface-variant">
                    <input id="seasonal-letters" name="newsletter" type="checkbox" checked={profile.newsletter} onChange={updateField} className="mt-1 h-4 w-4 rounded-sm border-light-outline-variant text-light-primary focus:ring-light-primary" />
                    <span>Receive seasonal letters on upcoming capsules and trunk shows.</span>
                  </label>
                  <p className="font-body text-body-sm text-light-on-surface-variant">Preferences are saved with your profile changes.</p>
                </div>
              </section>

              <section className="rounded-sm border border-light-outline-variant bg-light-surface-container-low p-6">
                <h2 className="font-headline text-headline-sm text-light-on-surface">Need a hand?</h2>
                <p className="mt-2 font-body text-body-md text-light-on-surface-variant">Our team can help with account or fitting questions.</p>
                <Link to="/#atelier" className="mt-4 inline-block border-b border-accent pb-1 font-label text-label-sm uppercase tracking-widest text-light-primary">Contact the Atelier</Link>
              </section>
            </aside>

            <div className="flex flex-col gap-8 lg:col-span-8">
              <section className="rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                <div className="mb-6 border-b border-light-outline-variant pb-4">
                  <h2 className="font-headline text-headline-md text-light-on-surface">Personal Details</h2>
                  <p className="mt-2 font-body text-body-md text-light-on-surface-variant">Update the details associated with your account.</p>
                </div>
                <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="profile-first-name" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">First Name</label>
                      <input id="profile-first-name" name="firstName" type="text" required maxLength={50} value={profile.firstName} onChange={updateField} autoComplete="given-name" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="profile-last-name" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Last Name</label>
                      <input id="profile-last-name" name="lastName" type="text" maxLength={50} value={profile.lastName} onChange={updateField} autoComplete="family-name" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="profile-email" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Email Address</label>
                      <input id="profile-email" name="email" type="email" required maxLength={254} value={profile.email} onChange={updateField} autoComplete="email" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="profile-phone" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Phone Number</label>
                      <input id="profile-phone" name="phone" type="tel" maxLength={30} value={profile.phone} onChange={updateField} autoComplete="tel" placeholder="Add a phone number" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                    </div>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="profile-atelier" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Preferred Atelier</label>
                    <select id="profile-atelier" name="atelier" value={profile.atelier} onChange={updateField} className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0">
                      {atelierOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                    </select>
                  </div>
                  {errorMessage && <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>}
                  {successMessage && <p role="status" className="font-body text-body-md text-light-primary">{successMessage}</p>}
                  <div className="pt-1">
                    <button type="submit" disabled={saving} className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors duration-state-change hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60">
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </section>

              <section className="rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-3 border-b border-light-outline-variant pb-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="font-headline text-headline-md text-light-on-surface">Bespoke Measurements</h2>
                    <p className="mt-2 font-body text-body-md text-light-on-surface-variant">No measurements have been added to your profile yet.</p>
                  </div>
                  <Link to="/#atelier" className="self-start border-b border-accent pb-1 font-label text-label-sm uppercase tracking-widest text-light-primary transition-opacity hover:opacity-80 sm:self-auto">Book a Fitting</Link>
                </div>
                <p className="pt-4 font-body text-body-sm text-light-on-surface-variant">Measurements will appear here once they have been recorded by an atelier.</p>
              </section>

              <section className="rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
                <div className="border-b border-light-outline-variant pb-4">
                  <h2 className="font-headline text-headline-md text-light-on-surface">Saved Addresses</h2>
                  <p className="mt-2 font-body text-body-md text-light-on-surface-variant">No saved delivery addresses are available yet.</p>
                </div>
                <div className="pt-4">
                  <p className="font-body text-body-md text-light-on-surface-variant">Delivery details are collected securely when you place an order.</p>
                  <Link to="/my-orders" className="mt-4 inline-block border-b border-accent pb-1 font-label text-label-sm uppercase tracking-widest text-light-primary transition-opacity hover:opacity-80">View My Orders</Link>
                </div>
              </section>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default Profile;
