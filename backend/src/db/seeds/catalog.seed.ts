import type { Knex } from 'knex';

export interface DemoColor {
  hex: string;
  nameAr: string;
}

export interface DemoProduct {
  nameAr: string;
  slug: string;
  category: string;
  garmentType: 'top' | 'dress' | 'bottom';
  price: number;
  compareAt?: number;
  featured?: boolean;
  description: string;
  sizes: string[];
  colors: DemoColor[];
}

export const CATEGORIES = [
  { name_ar: 'قمصان وتيشيرتات', slug: 'tops', sort_order: 1 },
  { name_ar: 'فساتين', slug: 'dresses', sort_order: 2 },
  { name_ar: 'بناطيل وتنانير', slug: 'bottoms', sort_order: 3 },
];

export const PRODUCTS: DemoProduct[] = [
  {
    nameAr: 'تيشيرت قطني كلاسيكي', slug: 'classic-cotton-tee', category: 'tops', garmentType: 'top', price: 59, compareAt: 79, featured: true,
    description: 'تيشيرت من القطن الناعم بقصّة مريحة، مناسب للاستخدام اليومي.',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { hex: '#284682', nameAr: 'كحلي' },
      { hex: '#e1e1de', nameAr: 'أبيض' },
      { hex: '#b42832', nameAr: 'أحمر' },
    ],
  },
  {
    nameAr: 'قميص بأكمام طويلة', slug: 'long-sleeve-shirt', category: 'tops', garmentType: 'top', price: 89, featured: true,
    description: 'قميص بأكمام طويلة وقماش متين، يناسب الأجواء المعتدلة.',
    sizes: ['M', 'L', 'XL'],
    colors: [
      { hex: '#5f6e3c', nameAr: 'زيتي' },
      { hex: '#232326', nameAr: 'أسود' },
    ],
  },
  {
    nameAr: 'فستان صيفي', slug: 'summer-dress', category: 'dresses', garmentType: 'dress', price: 149, compareAt: 179, featured: true,
    description: 'فستان صيفي خفيف بقصّة واسعة من الأسفل.',
    sizes: ['S', 'M', 'L'],
    colors: [
      { hex: '#781932', nameAr: 'خمري' },
      { hex: '#78aad7', nameAr: 'سماوي' },
    ],
  },
  {
    nameAr: 'بنطال قماش', slug: 'fabric-trousers', category: 'bottoms', garmentType: 'bottom', price: 119,
    description: 'بنطال قماش بقصّة مستقيمة.',
    sizes: ['30', '32', '34', '36'],
    colors: [
      { hex: '#bea57d', nameAr: 'بيج' },
      { hex: '#37557d', nameAr: 'جينز' },
    ],
  },
  {
    nameAr: 'تنورة كلاسيكية', slug: 'classic-skirt', category: 'bottoms', garmentType: 'bottom', price: 99,
    description: 'تنورة بطول متوسط وقصّة كلاسيكية.',
    sizes: ['S', 'M', 'L'],
    colors: [{ hex: '#1e1e20', nameAr: 'أسود' }],
  },
];

export async function seedCategories(knex: Knex) {
  const ids: Record<string, number> = {};
  for (const c of CATEGORIES) {
    const [id] = await knex('categories').insert({ ...c, is_active: true });
    ids[c.slug] = id;
  }
  return ids;
}
