export type GarmentStatus = 'draft' | 'approved' | 'rejected';

export interface GarmentAssetRow {
  id: number;
  product_id: number;
  color_hex: string;
  color_name_ar: string | null;
  original_path: string;
  normalized_path: string | null;
  status: GarmentStatus;
  approved_by: number | null;
  approved_at: Date | null;
  created_at: Date;
  updated_at: Date;
}
