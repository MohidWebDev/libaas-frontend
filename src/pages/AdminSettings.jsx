import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout, PageHeading } from '../components/AdminNav';
import { clearAuth } from '../services/auth';
import api from '../services/api';

const inputClass = 'w-full rounded-sm border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:ring-0';
const labelClass = 'font-label text-label-sm uppercase tracking-widest text-light-on-surface';

function AdminSettings() {
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    api.get('/admin/settings')
      .then(({ data }) => {
        if (!active) return;
        const { storeName, supportEmail, supportPhone, lowStockThreshold, codLimit } = data.settings;
        setForm({
          storeName,
          supportEmail,
          supportPhone,
          lowStockThreshold: String(lowStockThreshold),
          codLimit: String(codLimit),
        });
      })
      .catch((error) => {
        if (!active) return;
        if (error.response?.status === 401) {
          clearAuth();
          navigate('/login', { replace: true, state: { from: { pathname: '/admin/settings' } } });
          return;
        }
        if (error.response?.status === 403) {
          navigate('/', { replace: true });
          return;
        }
        setErrorMessage(error.response?.data?.message || 'Unable to load settings. Please try again.');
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
    setForm((current) => ({ ...current, [name]: value }));
    setNotice('');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setNotice('');

    const lowStockThreshold = Number(form.lowStockThreshold);
    const codLimit = Number(form.codLimit);
    if (form.lowStockThreshold.trim() === '' || !Number.isSafeInteger(lowStockThreshold) || lowStockThreshold < 0 || lowStockThreshold > 1000) {
      setErrorMessage('Low-stock threshold must be a whole number between 0 and 1000.');
      return;
    }
    if (form.codLimit.trim() === '' || !Number.isSafeInteger(codLimit) || codLimit < 0) {
      setErrorMessage('Cash on delivery limit must be a whole number of 0 or more.');
      return;
    }

    setSaving(true);
    try {
      const { data } = await api.patch('/admin/settings', {
        storeName: form.storeName,
        supportEmail: form.supportEmail,
        supportPhone: form.supportPhone,
        lowStockThreshold,
        codLimit,
      });
      setForm({
        storeName: data.settings.storeName,
        supportEmail: data.settings.supportEmail,
        supportPhone: data.settings.supportPhone,
        lowStockThreshold: String(data.settings.lowStockThreshold),
        codLimit: String(data.settings.codLimit),
      });
      setNotice('Settings saved.');
    } catch (error) {
      if (error.response?.status === 401) {
        clearAuth();
        navigate('/login', { replace: true, state: { from: { pathname: '/admin/settings' } } });
        return;
      }
      if (error.response?.status === 403) {
        navigate('/', { replace: true });
        return;
      }
      setErrorMessage(error.response?.data?.message || 'Unable to save settings. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout active="settings" eyebrow="Store Settings" subtitle="Configure how the store runs">
      <PageHeading eyebrow="Store Settings" title="Settings" description="Store details and the rules the store applies to inventory and orders." />

      {loading && <p role="status" className="font-body text-body-md text-light-on-surface-variant">Loading settings...</p>}
      {!loading && !form && <p role="alert" className="font-body text-body-md text-light-error">{errorMessage || 'Settings unavailable.'}</p>}

      {form && (
        <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-8">
          <section className="rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
            <div className="mb-6 border-b border-light-outline-variant pb-4">
              <h2 className="font-headline text-headline-md text-light-on-surface">Store Details</h2>
            </div>
            <div className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <label htmlFor="setting-store-name" className={labelClass}>Store Name</label>
                <input id="setting-store-name" name="storeName" type="text" required maxLength={80} value={form.storeName} onChange={updateField} className={inputClass} />
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label htmlFor="setting-support-email" className={labelClass}>Support Email</label>
                  <input id="setting-support-email" name="supportEmail" type="email" maxLength={254} value={form.supportEmail} onChange={updateField} placeholder="care@example.com" className={inputClass} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="setting-support-phone" className={labelClass}>Support Phone</label>
                  <input id="setting-support-phone" name="supportPhone" type="tel" maxLength={30} value={form.supportPhone} onChange={updateField} placeholder="+92 ..." className={inputClass} />
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-sm border border-light-outline-variant bg-ivory p-6 sm:p-8">
            <div className="mb-6 border-b border-light-outline-variant pb-4">
              <h2 className="font-headline text-headline-md text-light-on-surface">Inventory &amp; Orders</h2>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="setting-low-stock" className={labelClass}>Low-Stock Threshold</label>
                <input id="setting-low-stock" name="lowStockThreshold" type="number" min="0" max="1000" step="1" required value={form.lowStockThreshold} onChange={updateField} className={inputClass} />
                <p className="font-body text-body-sm text-light-on-surface-variant">Items at or below this many units are flagged as low stock.</p>
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="setting-cod-limit" className={labelClass}>Cash on Delivery Limit (PKR)</label>
                <input id="setting-cod-limit" name="codLimit" type="number" min="0" step="1" required value={form.codLimit} onChange={updateField} className={inputClass} />
                <p className="font-body text-body-sm text-light-on-surface-variant">Orders above this value must pay by bank transfer.</p>
              </div>
            </div>
          </section>

          {errorMessage && <p role="alert" className="font-body text-body-md text-light-error">{errorMessage}</p>}
          {notice && <p role="status" className="font-body text-body-md text-light-primary">{notice}</p>}
          <div>
            <button type="submit" disabled={saving} className="inline-flex items-center justify-center rounded-sm bg-light-primary px-8 py-3.5 font-label text-label-lg uppercase tracking-widest text-light-on-primary transition-colors hover:bg-light-primary-container disabled:cursor-not-allowed disabled:opacity-60">{saving ? 'Saving...' : 'Save Settings'}</button>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}

export default AdminSettings;
