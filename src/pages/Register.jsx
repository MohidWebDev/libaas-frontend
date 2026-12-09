import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    atelier: 'lahore',
    newsletter: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(event) {
    const { name, value, checked, type } = event.target;
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('');

    if (form.password.length < 8) {
      setStatus('Password must be at least 8 characters');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/auth/register', form);
      window.localStorage.setItem('libaas_token', data.token);
      window.localStorage.setItem('libaas_user', JSON.stringify(data.user));
      navigate('/');
    } catch (error) {
      setStatus(error.response?.data?.message || 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-light-surface text-light-on-surface antialiased">
      <header className="border-b border-light-outline-variant bg-light-surface">
        <div className="mx-auto grid h-20 max-w-7xl grid-cols-3 items-center px-6 lg:px-page-margin">
          <div className="flex items-center">
            <Link to="/" className="arrow-link inline-flex items-center gap-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors duration-state-change hover:text-light-primary">
              <span className="material-symbols-outlined text-body-lg arrow-bwd" aria-hidden="true">arrow_back</span>
              <span className="hidden sm:inline">Storefront</span>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-2.5">
            <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest text-light-on-surface">Libaas</Link>
            <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
          </div>
          <div />
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <div className="mx-auto w-full max-w-7xl px-6 py-12 lg:px-page-margin lg:py-section">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="flex justify-center lg:col-span-6">
              <div className="w-full max-w-md rounded-sm bg-blush-pink p-6 sm:p-8">
                <div className="rounded-t-full border border-accent bg-ivory p-3">
                  <div className="aspect-3/4 w-full overflow-hidden rounded-t-full bg-sage-green">
                    <img src="https://lh3.googleusercontent.com/aida/ALJJyrAbu_aStGV4wGwNLf087uqw1-5RVfaLYWVKQlBXWyZ9zgsIh1Zc0XtFflQwgZOoiKq43Wziz9C-7NeNtcK_rY5Wp7khxmcd2uKduUGJXGlEunKvJMrgFG_5IOlY0iqHp1Los1Yu1Jd_4XzPLhe3LdNXknQdLEDe_OZD_iXaV7vNN8R81URXyIUYD4e5KsXExJOFRMZkjukZCkyF3AQLO2dil1VGYIb2Tv7YeIsHRC6YIIqJRO1kw2OaWyJ4LSi22899qtaN" alt="Woman in sage green and blush pink chikankari" className="h-full w-full object-cover" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-6">
              <div className="flex w-full max-w-md flex-col gap-7 rounded-sm border border-light-outline-variant bg-ivory p-8 sm:p-10">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-accent" aria-hidden="true"></span>
                    <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Client Atelier</span>
                  </div>
                  <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">Create Account</h1>
                  <p className="font-body text-body-md text-pretty text-light-on-surface-variant">
                    Join Libaas for bespoke measurement profiles, private capsule previews, and effortless atelier orders.
                  </p>
                </div>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-2">
                      <label htmlFor="register-first-name" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">First Name</label>
                      <input id="register-first-name" name="firstName" type="text" required autoComplete="given-name" value={form.firstName} onChange={updateField} placeholder="Ayesha" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <label htmlFor="register-last-name" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Last Name</label>
                      <input id="register-last-name" name="lastName" type="text" autoComplete="family-name" value={form.lastName} onChange={updateField} placeholder="Khan" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="register-email" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Email Address</label>
                    <input id="register-email" name="email" type="email" required autoComplete="email" value={form.email} onChange={updateField} placeholder="ayesha@example.com" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="register-password" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Password</label>
                    <div className="relative flex items-center">
                      <input id="register-password" name="password" type={showPassword ? 'text' : 'password'} required minLength={8} autoComplete="new-password" value={form.password} onChange={updateField} placeholder="Minimum 8 characters" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 pr-12 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                      <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:text-light-primary">
                        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="register-atelier" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Preferred Atelier</label>
                    <select id="register-atelier" name="atelier" value={form.atelier} onChange={updateField} className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-0">
                      <option value="lahore">Lahore — Gulberg III</option>
                      <option value="karachi">Karachi — Clifton Block 4</option>
                      <option value="islamabad">Islamabad — F-6 Markaz</option>
                      <option value="international">International Client Services</option>
                    </select>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <input id="seasonal-letters" name="newsletter" type="checkbox" checked={form.newsletter} onChange={updateField} className="mt-0.5 h-4 w-4 rounded-sm border-light-outline-variant bg-light-surface text-light-primary focus:ring-light-primary" />
                    <label htmlFor="seasonal-letters" className="font-body text-body-md text-light-on-surface-variant">Receive seasonal letters on upcoming capsules and trunk shows</label>
                  </div>

                  {status && <p role="alert" className="font-body text-body-md text-light-error">{status}</p>}

                  <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center rounded-sm bg-light-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60">
                    {submitting ? 'Creating Account...' : 'Create Account'}
                  </button>
                </form>

                <div className="flex items-center gap-4" aria-hidden="true">
                  <span className="h-px flex-1 bg-light-outline-variant"></span>
                  <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
                  <span className="h-px flex-1 bg-light-outline-variant"></span>
                </div>

                <button type="button" onClick={() => setStatus('Google sign-in is not configured for this scaffold.')} className="inline-flex w-full items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors duration-state-change ease-state-change hover:bg-sage-green">Continue with Google</button>

                <p className="text-center font-body text-body-md text-light-on-surface-variant">
                  Already have an account?
                  <Link to="/login" className="ml-1 border-b border-accent pb-0.5 font-medium text-light-primary transition-opacity hover:opacity-80">Sign in</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 font-body text-body-md text-light-on-surface-variant sm:flex-row lg:px-page-margin">
          <span>© 2026 Libaas Atelier</span>
          <span>Lahore · Karachi · Islamabad</span>
        </div>
      </footer>
    </div>
  );
}

export default Register;
