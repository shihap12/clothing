export type GarmentType = 'top' | 'dress' | 'bottom' | 'other';

export interface Category {
  id: number;
  nameAr: string;
  slug: string;
  parentId: number | null;
  sortOrder: number;
  isActive: boolean;
}

export interface ProductCard {
  id: number;
  slug: string;
  nameAr: string;
  basePrice: number;
  compareAtPrice: number | null;
  garmentType: GarmentType;
  isPublished: boolean;
  isFeatured: boolean;
  hasTryOn: boolean;
  tryOnPrompt?: string | null;
  coverUrl: string | null;
  createdAt: string;
}

export interface Variant {
  id: number;
  colorNameAr: string;
  colorHex: string;
  size: string;
  sku: string;
  priceOverride: number | null;
  stockQty: number;
  fitScale: number | null;
  garmentAssetId: number | null;
  isActive: boolean;
}

export interface ProductImage {
  id: number;
  url: string;
  altAr: string | null;
  sortOrder: number;
}

export interface ColorOption {
  colorHex: string;
  colorNameAr: string;
  hasTryOn: boolean;
  sizes: string[];
}

export interface ProductDetail extends ProductCard {
  descriptionAr: string | null;
  category: { id: number; nameAr: string; slug: string } | null;
  images: ProductImage[];
  variants: Variant[];
  colors: ColorOption[];
}

export interface ProductFilters {
  category?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  hasTryOn?: boolean;
  featured?: boolean;
  search?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  page?: number;
  pageSize?: number;
}
