import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus('');

    try {
      const { data } = await api.post('/auth/login', { email, password });
      const storage = remember ? window.localStorage : window.sessionStorage;
      storage.setItem('libaas_token', data.token);
      storage.setItem('libaas_user', JSON.stringify(data.user));
      navigate(location.state?.from?.pathname || (data.user.role === 'admin' ? '/admin' : '/'));
    } catch (error) {
      const message = error.response?.data?.message || 'Unable to sign in. Please try again.';
      setStatus(message);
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
            <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            </svg>
            <Link to="/" className="font-headline text-headline-md uppercase tracking-widest text-light-on-surface">Libaas</Link>
            <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
              <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
            </svg>
          </div>
          <div />
        </div>
      </header>

      <main className="flex flex-1 items-center">
        <div className="mx-auto w-full max-w-7xl px-6 py-12 lg:px-page-margin lg:py-section">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="flex justify-center lg:col-span-6">
              <div className="w-full max-w-md rounded-sm bg-soft-lavender p-6 sm:p-8">
                <div className="rounded-t-full border border-accent bg-ivory p-3">
                  <div className="aspect-3/4 w-full overflow-hidden rounded-t-full bg-ivory">
                    <img src="https://lh3.googleusercontent.com/aida/ALJJyrDJnH65RpMi8O7DffDThS_RcgvcFSGvDud3Y7_hbFUyhw2kWvM6AKGNewt3usSYLNTtuCGt7IhO8aU7yFa5bT_REnYBljeXcOuKyB2ISCs5bcLQIdNtHkhnPf5IpqJjHDFWg1PMtDuLbpK24dtdoYmC1T3wLzk-LmmlyJkvClE7NiuAShAMktLnWqsqa36z7--6T1K7aNQ5VuOIMZHBtj3C5temaqmpn_qvEYK5UNoZ6LTDdi-ey_L12Apqd0H0wt2a" alt="Woman in a soft lavender and ivory embroidered silk kurta" className="h-full w-full object-cover" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-6">
              <div className="flex w-full max-w-md flex-col gap-8 rounded-sm border border-light-outline-variant bg-ivory p-8 sm:p-10">
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <span className="h-px w-6 bg-accent" aria-hidden="true"></span>
                    <span className="font-label text-label-sm uppercase tracking-widest text-light-primary">Client Atelier</span>
                  </div>
                  <h1 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">Welcome Back</h1>
                  <p className="font-body text-body-md text-pretty text-light-on-surface-variant">
                    Sign in to view your saved silhouettes, bespoke measurements, and atelier dispatches.
                  </p>
                </div>

                <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
                  <div className="flex flex-col gap-2">
                    <label htmlFor="login-email" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Email Address</label>
                    <input id="login-email" type="email" required autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="ayesha@example.com" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <label htmlFor="login-password" className="font-label text-label-sm uppercase tracking-widest text-light-on-surface">Password</label>
                      <a href="#reset" className="border-b border-light-outline-variant font-body text-body-md text-light-primary transition-colors hover:border-accent">Forgot password?</a>
                    </div>
                    <div className="relative flex items-center">
                      <input id="login-password" type={showPassword ? 'text' : 'password'} required minLength={6} autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className="w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 pr-12 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0" />
                      <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)} className="absolute right-3 inline-flex h-8 w-8 items-center justify-center rounded-full text-light-on-surface-variant transition-colors hover:text-light-primary">
                        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span>
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <input id="remember-me" type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} className="h-4 w-4 rounded-sm border-light-outline-variant bg-light-surface text-light-primary focus:ring-light-primary" />
                    <label htmlFor="remember-me" className="font-body text-body-md text-light-on-surface-variant">Keep me signed in on this device</label>
                  </div>

                  {status && <p role="alert" className="font-body text-body-md text-light-error">{status}</p>}

                  <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center rounded-sm bg-light-primary px-8 py-4 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60">
                    {submitting ? 'Signing In...' : 'Sign In'}
                  </button>
                </form>

                <div className="flex items-center gap-4" aria-hidden="true">
                  <span className="h-px flex-1 bg-light-outline-variant"></span>
                  <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2"><path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" /></svg>
                  <span className="h-px flex-1 bg-light-outline-variant"></span>
                </div>

                <button type="button" onClick={() => setStatus('Google sign-in is not configured for this scaffold.')} className="inline-flex w-full items-center justify-center rounded-sm border border-light-primary bg-transparent px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-primary transition-colors duration-state-change ease-state-change hover:bg-sage-green">
                  Continue with Google
                </button>

                <p className="text-center font-body text-body-md text-light-on-surface-variant">
                  New to Libaas?
                  <Link to="/register" className="ml-1 border-b border-accent pb-0.5 font-medium text-light-primary transition-opacity hover:opacity-80">Create an account</Link>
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

export default Login;
