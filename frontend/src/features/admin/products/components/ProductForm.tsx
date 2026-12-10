import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { useCategories } from '@/features/catalog/hooks/useCatalogQueries';
import type { AdminProduct, ProductInput } from '@/types/admin';

const GARMENT_TYPES = [
  { value: 'top', label: 'علوي (تيشيرت، قميص، بلوزة، جاكيت)' },
  { value: 'dress', label: 'فستان (قطعة واحدة)' },
  { value: 'bottom', label: 'سفلي (بنطال، تنورة، شورت)' },
  { value: 'other', label: 'أخرى (بدون تجربة افتراضية)' },
] as const;

const fromProduct = (p?: AdminProduct | null): ProductInput => ({
  name_ar: p?.nameAr ?? '',
  slug: p?.slug ?? '',
  category_id: p?.categoryId ?? null,
  description_ar: p?.descriptionAr ?? '',
  base_price: p?.basePrice ?? 0,
  compare_at_price: p?.compareAtPrice ?? null,
  garment_type: p?.garmentType ?? 'top',
  is_published: p?.isPublished ?? false,
  is_featured: p?.isFeatured ?? false,
});

export function ProductForm({ product, saving, onSubmit }: { product?: AdminProduct | null; saving: boolean; onSubmit: (v: ProductInput) => void }) {
  const { data: categories } = useCategories();
  const [v, setV] = useState<ProductInput>(() => fromProduct(product));
  const set = (patch: Partial<ProductInput>) => setV((prev) => ({ ...prev, ...patch }));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ ...v, slug: v.slug || undefined });
  };
  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl bg-white p-5 shadow-card sm:grid-cols-2">
      <Field label="اسم المنتج" htmlFor="p-name"><Input id="p-name" value={v.name_ar} onChange={(e) => set({ name_ar: e.target.value })} required /></Field>
      <Field label="المعرّف في الرابط (slug)" htmlFor="p-slug" hint="يُنشأ تلقائياً"><Input id="p-slug" dir="ltr" value={v.slug} onChange={(e) => set({ slug: e.target.value })} /></Field>
      <Field label="التصنيف" htmlFor="p-cat">
        <Select id="p-cat" value={v.category_id ?? ''} onChange={(e) => set({ category_id: e.target.value ? Number(e.target.value) : null })}>
          <option value="">بدون</option>
          {categories?.map((c) => <option key={c.id} value={c.id}>{c.nameAr}</option>)}
        </Select>
      </Field>
      <Field label="نوع القطعة" htmlFor="p-type" hint="يحدد طريقة التجربة الافتراضية">
        <Select id="p-type" value={v.garment_type} onChange={(e) => set({ garment_type: e.target.value as ProductInput['garment_type'] })}>
          {GARMENT_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
        </Select>
      </Field>
      <Field label="السعر" htmlFor="p-price"><Input id="p-price" type="number" min={0} step="0.01" value={v.base_price} onChange={(e) => set({ base_price: Number(e.target.value) })} required /></Field>
      <Field label="السعر قبل الخصم (اختياري)" htmlFor="p-cmp">
        <Input id="p-cmp" type="number" min={0} step="0.01" value={v.compare_at_price ?? ''} onChange={(e) => set({ compare_at_price: e.target.value ? Number(e.target.value) : null })} />
      </Field>
      <div className="sm:col-span-2">
        <Field label="الوصف" htmlFor="p-desc"><Textarea id="p-desc" rows={4} value={v.description_ar ?? ''} onChange={(e) => set({ description_ar: e.target.value })} /></Field>
      </div>
      <div className="flex flex-wrap gap-6">
        <Checkbox label="منشور" checked={v.is_published} onChange={(e) => set({ is_published: e.target.checked })} />
        <Checkbox label="مميز في الرئيسية" checked={v.is_featured} onChange={(e) => set({ is_featured: e.target.checked })} />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" loading={saving}>حفظ المنتج</Button>
      </div>
    </form>
  );
}
