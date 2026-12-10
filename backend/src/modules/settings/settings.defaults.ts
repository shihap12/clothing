export interface StoreSettings {
  store_name: string;
  logo_path: string | null;
  currency: string;
  whatsapp_number: string;
  shipping_fee: number;
  free_shipping_threshold: number | null;
  payment_methods: { cod: boolean; online: boolean; whatsapp_order: boolean };
  image_tryon_enabled: boolean;
  image_tryon_daily_budget_usd: number;
  image_tryon_visitor_hourly_limit: number;
  image_tryon_visitor_daily_limit: number;
  image_tryon_ip_daily_limit: number;
  image_tryon_max_concurrent_requests: number;
  size_fit_scales: Record<string, number>;
  contact_info: { phone: string; email: string; address: string; hours: string };
  pages: { about: string; contact: string; policies: string };
  accent_color: string;
  western_digits: boolean;
  notify_owner_new_order: boolean;
  notify_customer_status: boolean;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'متجر الأناقة',
  logo_path: null,
  currency: 'ILS',
  whatsapp_number: '',
  shipping_fee: 20,
  free_shipping_threshold: 300,
  payment_methods: { cod: true, online: false, whatsapp_order: true },
  image_tryon_enabled: true,
  image_tryon_daily_budget_usd: 10,
  image_tryon_visitor_hourly_limit: 3,
  image_tryon_visitor_daily_limit: 5,
  image_tryon_ip_daily_limit: 20,
  image_tryon_max_concurrent_requests: 3,
  size_fit_scales: { XS: 1, S: 1, M: 1, L: 1, XL: 1, XXL: 1 },
  contact_info: { phone: '', email: '', address: '', hours: '' },
  pages: {
    about: 'متجر ملابس يتيح تجربة القطع على صورة يرفعها العميل.',
    contact: 'يسعدنا تواصلكم عبر الهاتف أو واتساب.',
    policies: 'يمكن استبدال القطع خلال 14 يوماً من الاستلام بشرط أن تكون بحالتها الأصلية.',
  },
  accent_color: '#b4532a',
  western_digits: true,
  notify_owner_new_order: true,
  notify_customer_status: true,
};

/** Keys safe to expose to the public storefront. */
export const PUBLIC_KEYS: (keyof StoreSettings)[] = [
  'store_name',
  'logo_path',
  'currency',
  'whatsapp_number',
  'shipping_fee',
  'free_shipping_threshold',
  'payment_methods',
  'size_fit_scales',
  'contact_info',
  'pages',
  'accent_color',
  'western_digits',
];
