import type { AdminGarment } from './garment';
import type { ProductCard, ProductImage, Variant } from './catalog';

export interface AdminProduct extends ProductCard {
  categoryId: number | null;
  descriptionAr: string | null;
  images: ProductImage[];
  variants: Variant[];
  garments: AdminGarment[];
}

export interface ProductInput {
  name_ar: string;
  slug?: string;
  category_id: number | null;
  description_ar: string | null;
  base_price: number;
  compare_at_price: number | null;
  garment_type: 'top' | 'dress' | 'bottom' | 'other';
  is_published: boolean;
  is_featured: boolean;
}

export interface VariantInput {
  color_name_ar: string;
  color_hex: string;
  size: string;
  sku: string;
  price_override: number | null;
  stock_qty: number;
  fit_scale: number | null;
  is_active: boolean;
}

export interface DashboardStats {
  orders: { today: number; total: number; revenueToday: number; revenueTotal: number; byStatus: Record<string, number> };
  lowStock: { id: number; sku: string; size: string; color_name_ar: string; stock_qty: number; name_ar: string; product_id: number }[];
  pendingGarments: { id: number; status: string; color_name_ar: string; color_hex: string; product_id: number; name_ar: string }[];
  ai: { today: AiTotals; month: AiTotals };
}

export interface AiTotals {
  success: number;
  failed: number;
  cost: number;
}

export interface UsageReport {
  from: string;
  to: string;
  perDay: { day: string; success: number; failed: number; cost: number; avg_ms: number }[];
  perProduct: { product_id: number | null; name_ar: string | null; success: number; failed: number; cost: number }[];
  totals: AiTotals & { requests: number; avg_ms: number };
}

export interface StaffMember {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: 'owner' | 'staff';
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
}

export interface CustomerRow {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  is_active: boolean;
  created_at: string;
  last_login_at: string | null;
  orders_count: number;
  total_spent: number;
}
