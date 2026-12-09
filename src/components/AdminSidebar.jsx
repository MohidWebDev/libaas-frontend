import { Link, NavLink } from 'react-router-dom';

const navigation = [
  { label: 'Overview', to: '/admin', icon: 'dashboard', end: true },
  { label: 'Silhouettes', to: '/admin/products', icon: 'checkroom' },
  { label: 'Inventory', to: '/admin/inventory', icon: 'inventory_2' },
  { label: 'Orders', to: '/admin/orders', icon: 'receipt_long', end: true },
  { label: 'Users', to: '/admin/users', icon: 'group', end: true },
  { label: 'Settings', to: '/admin/settings', icon: 'settings' },
];

function AdminSidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-light-outline-variant bg-light-surface-container-low lg:flex">
      <div className="flex h-20 items-center gap-2.5 border-b border-light-outline-variant px-6">
        <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
        </svg>
        <Link to="/" className="font-headline text-headline-md uppercase tracking-widest">Libaas</Link>
      </div>
      <nav aria-label="Admin navigation" className="flex flex-col gap-1 p-4">
        {navigation.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `flex items-center gap-3 rounded-sm border-l-2 px-3 py-2.5 font-body text-body-md transition-colors ${
              isActive
                ? 'border-accent bg-sage-green text-light-primary'
                : 'border-transparent text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary'
            }`}
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default AdminSidebar;
