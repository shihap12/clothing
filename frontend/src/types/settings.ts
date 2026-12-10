export interface StoreSettings {
  store_name: string;
  logo_path: string | null;
  currency: string;
  whatsapp_number: string;
  shipping_fee: number;
  free_shipping_threshold: number | null;
  payment_methods: { cod: boolean; online: boolean; whatsapp_order: boolean };
  size_fit_scales: Record<string, number>;
  contact_info: { phone: string; email: string; address: string; hours: string };
  pages: { about: string; contact: string; policies: string };
  accent_color: string;
  western_digits: boolean;
}

export interface AdminSettings extends StoreSettings {
  image_tryon_enabled: boolean;
  image_tryon_daily_budget_usd: number;
  image_tryon_visitor_hourly_limit: number;
  image_tryon_visitor_daily_limit: number;
  image_tryon_ip_daily_limit: number;
  image_tryon_max_concurrent_requests: number;
  notify_owner_new_order: boolean;
  notify_customer_status: boolean;
}
