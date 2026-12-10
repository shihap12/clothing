export type GarmentType = 'top' | 'dress' | 'bottom' | 'other';

export interface ProductRow {
  id: number;
  category_id: number | null;
  name_ar: string;
  slug: string;
  description_ar: string | null;
  base_price: number;
  compare_at_price: number | null;
  garment_type: GarmentType;
  is_published: number;
  is_featured: number;
  created_at: Date;
  updated_at: Date;
}

export interface VariantRow {
  id: number;
  product_id: number;
  color_name_ar: string;
  color_hex: string;
  size: string;
  sku: string;
  price_override: number | null;
  stock_qty: number;
  fit_scale: number | null;
  garment_asset_id: number | null;
  is_active: number;
}

export interface ImageRow {
  id: number;
  product_id: number;
  path: string;
  alt_ar: string | null;
  sort_order: number;
}
