import { storage } from '../../adapters/storage/index.js';
import type { GarmentAssetRow } from './garments.types.js';

const url = (path: string | null) => (path ? storage.publicUrl(path) : null);

export const toTryOnAsset = (g: GarmentAssetRow, garmentType: string) => ({
  id: g.id,
  productId: g.product_id,
  colorHex: g.color_hex,
  colorNameAr: g.color_name_ar,
  garmentType,
  originalUrl: url(g.original_path),
  normalizedUrl: url(g.normalized_path),
});

export const toAdminGarment = (g: GarmentAssetRow) => ({
  id: g.id,
  productId: g.product_id,
  colorHex: g.color_hex,
  colorNameAr: g.color_name_ar,
  status: g.status,
  originalUrl: url(g.original_path),
  normalizedUrl: url(g.normalized_path),
  approvedBy: g.approved_by,
  approvedAt: g.approved_at,
  createdAt: g.created_at,
  updatedAt: g.updated_at,
});
