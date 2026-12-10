export const ADMIN_NAV = [
  { to: '/admin', label: 'الرئيسية', end: true, ownerOnly: false },
  { to: '/admin/products', label: 'المنتجات', ownerOnly: false },
  { to: '/admin/categories', label: 'التصنيفات', ownerOnly: false },
  { to: '/admin/orders', label: 'الطلبات', ownerOnly: false },
  { to: '/admin/customers', label: 'العملاء', ownerOnly: false },
  { to: '/admin/usage', label: 'استخدام الصور الواقعية', ownerOnly: false },
  { to: '/admin/staff', label: 'الموظفون', ownerOnly: true },
  { to: '/admin/settings', label: 'الإعدادات', ownerOnly: false },
];
