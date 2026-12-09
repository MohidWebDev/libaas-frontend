// Single source of truth for the admin sidebar and mobile menu.
export const adminNavigation = [
  {
    title: 'Atelier',
    items: [
      { label: 'Overview', to: '/admin', icon: 'dashboard', end: true },
      { label: 'Silhouettes', to: '/admin/products', icon: 'checkroom' },
      { label: 'Inventory', to: '/admin/inventory', icon: 'inventory_2' },
      { label: 'Orders', to: '/admin/orders', icon: 'receipt_long' },
    ],
  },
  {
    title: 'People',
    items: [
      { label: 'Users', to: '/admin/users', icon: 'group' },
    ],
  },
  {
    title: 'Store',
    items: [
      { label: 'Settings', to: '/admin/settings', icon: 'settings' },
    ],
  },
];

export const adminNavigationItems = adminNavigation.flatMap((group) => group.items);

export function isCurrentAdminPage(item, pathname) {
  if (item.end) return pathname === item.to;
  return pathname === item.to || pathname.startsWith(`${item.to}/`);
}
