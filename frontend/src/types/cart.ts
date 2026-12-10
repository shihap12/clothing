export interface CartLine {
  id: number | null;
  variantId: number;
  qty: number;
  productId: number;
  slug: string;
  nameAr: string;
  colorNameAr: string;
  colorHex: string;
  size: string;
  unitPrice: number;
  stockQty: number;
  available: boolean;
  imageUrl: string | null;
}

export interface Cart {
  items: CartLine[];
  subtotal: number;
}

export interface GuestLine {
  variantId: number;
  qty: number;
}
