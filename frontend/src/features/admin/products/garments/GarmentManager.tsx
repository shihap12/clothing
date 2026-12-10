import type { AdminProduct } from '@/types/admin';
import { GarmentCard } from './GarmentCard';
import { PhotoGuidelines } from './PhotoGuidelines';
import { useGarmentActions } from './useGarmentActions';

/** Try-on garment manager: one card per product color. */
export function GarmentManager({ product }: { product: AdminProduct }) {
  const actions = useGarmentActions(product.id);
  if (product.garmentType === 'other') {
    return (
      <section className="rounded-2xl bg-white p-5 shadow-card">
        <h2 className="font-extrabold">التجربة الافتراضية</h2>
        <p className="mt-2 text-sm text-ink-muted">نوع القطعة «أخرى» لا يدعم التجربة. غيّر النوع إلى علوي أو فستان أو سفلي.</p>
      </section>
    );
  }
  const colors = new Map<string, string>();
  product.variants.forEach((v) => colors.set(v.colorHex, v.colorNameAr));
  product.garments.forEach((g) => !colors.has(g.colorHex) && colors.set(g.colorHex, g.colorNameAr ?? g.colorHex));

  return (
    <section id="garments" className="space-y-4 rounded-2xl bg-white p-5 shadow-card" aria-labelledby="garments-title">
      <div>
        <h2 id="garments-title" className="font-extrabold">غرفة القياس بالذكاء الاصطناعي</h2>
        <p className="mt-1 text-sm text-ink-muted">ارفع صورة المنتج لكل لون، راجع الأصلية والصورة المجهزة، ثم اختبرها قبل الاعتماد أو الرفض.</p>
      </div>
      {product.garmentType === 'bottom' && (
        <p className="rounded-lg bg-sand-100 p-2 text-sm">ملاحظة: تجربة البناطيل والتنانير تتطلب ظهور الجسم كاملاً في الصورة المرفوعة.</p>
      )}
      <PhotoGuidelines />
      {colors.size === 0 && <p className="text-sm text-ink-muted">أضف لوناً واحداً على الأقل في جدول الألوان والمقاسات أولاً.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {[...colors.entries()].map(([hex, name]) => (
          <GarmentCard key={hex} productSlug={product.slug} colorHex={hex} colorNameAr={name} garment={product.garments.find((g) => g.colorHex === hex) ?? null} actions={actions} />
        ))}
      </div>
    </section>
  );
}
