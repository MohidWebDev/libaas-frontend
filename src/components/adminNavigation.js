// Single source of truth for the admin sidebar and mobile menu.
export const adminNavigationItems = [
  { label: 'Overview', to: '/admin', icon: 'dashboard', end: true },
  { label: 'Silhouettes', to: '/admin/products', icon: 'checkroom' },
  { label: 'Inventory', to: '/admin/inventory', icon: 'inventory_2' },
  { label: 'Orders', to: '/admin/orders', icon: 'receipt_long' },
  { label: 'Users', to: '/admin/users', icon: 'group' },
  { label: 'Settings', to: '/admin/settings', icon: 'settings' },
  { label: 'My Profile', to: '/admin/profile', icon: 'account_circle' },
];

export function isCurrentAdminPage(item, pathname) {
  if (item.end) return pathname === item.to;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}
