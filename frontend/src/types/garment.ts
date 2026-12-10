export type GarmentStatus = 'draft' | 'approved' | 'rejected';

/** Approved product photo used as the garment reference in image try-on. */
export interface TryOnAsset {
  id: number;
  productId: number;
  colorHex: string;
  colorNameAr: string | null;
  normalizedUrl: string;
}

export interface AdminGarment {
  id: number;
  productId: number;
  colorHex: string;
  colorNameAr: string | null;
  status: GarmentStatus;
  originalUrl: string;
  normalizedUrl: string | null;
  approvedBy: number | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
