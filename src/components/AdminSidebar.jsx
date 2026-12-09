import { Link, NavLink } from 'react-router-dom';
import { getStoredUser } from '../services/auth';
import { adminNavigation } from './adminNavigation';

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

function AdminSidebar() {
  const admin = getStoredUser();
  const name = admin?.name || 'Atelier Admin';

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-light-outline-variant bg-light-surface-container-low lg:flex">
      <div className="flex h-20 shrink-0 items-center gap-2.5 border-b border-light-outline-variant px-6">
        <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
          <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
        </svg>
        <Link to="/" className="font-headline text-headline-md uppercase tracking-widest">Libaas</Link>
      </div>

      <nav aria-label="Admin navigation" className="flex flex-1 flex-col gap-6 overflow-y-auto px-4 py-6">
        {adminNavigation.map((group) => (
          <div key={group.title} className="flex flex-col gap-1">
            <span className="px-3 pb-1.5 font-label text-label-sm uppercase tracking-widest text-light-outline">{group.title}</span>
            {group.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => `group relative flex items-center gap-3 rounded-sm px-3 py-2.5 font-body text-body-md transition-colors ${
                  isActive
                    ? 'bg-sage-green font-medium text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface hover:text-light-primary'
                }`}
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-accent transition-opacity ${isActive ? 'opacity-100' : 'opacity-0'}`}
                    />
                    <span
                      className="material-symbols-outlined text-title-lg"
                      style={{ fontVariationSettings: `'FILL' ${isActive ? 1 : 0}` }}
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="flex shrink-0 flex-col gap-1 border-t border-light-outline-variant p-4">
        <Link to="/" className="flex items-center gap-2.5 rounded-sm px-3 py-2 font-label text-label-sm uppercase tracking-widest text-light-on-surface-variant transition-colors hover:bg-light-surface hover:text-light-primary">
          <span className="material-symbols-outlined text-body-lg" aria-hidden="true">open_in_new</span>
          <span>View Storefront</span>
        </Link>
        <Link to="/admin/profile" className="flex items-center gap-3 rounded-sm px-3 py-2 transition-colors hover:bg-light-surface">
          <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-green font-label text-label-sm font-semibold text-light-primary">{getInitials(name)}</span>
          <span className="min-w-0">
            <span className="block truncate font-body text-body-md font-medium text-light-on-surface">{name}</span>
            <span className="block font-label text-label-sm uppercase tracking-widest text-light-outline">Administrator</span>
          </span>
        </Link>
      </div>
    </aside>
  );
}

export default AdminSidebar;
