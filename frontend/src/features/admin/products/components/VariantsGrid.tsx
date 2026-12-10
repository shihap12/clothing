import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { productsAdminApi } from '@/services/admin/products.admin.api';
import type { VariantInput } from '@/types/admin';
import type { Variant } from '@/types/catalog';
import { useMutationToast } from '../../shared/useMutationToast';
import { adminProductKey } from '../hooks/useAdminProduct';
import { emptyVariant, toInput } from './variantInput';
import { VariantRow } from './VariantRow';

/** Variants grid: color, size, SKU, stock, price override, fit scale. */
export function VariantsGrid({ productId, variants }: { productId: number; variants: Variant[] }) {
  const [adding, setAdding] = useState(0);
  const [deleting, setDeleting] = useState<Variant | null>(null);
  const invalidate = [adminProductKey(productId)];
  const create = useMutationToast((v: VariantInput) => productsAdminApi.addVariant(productId, v), { success: 'تمت الإضافة', invalidate });
  const update = useMutationToast((a: { id: number; v: VariantInput }) => productsAdminApi.updateVariant(productId, a.id, a.v), { success: 'تم الحفظ', invalidate });
  const remove = useMutationToast((id: number) => productsAdminApi.removeVariant(productId, id), { success: 'تم الحذف', invalidate });

  return (
    <section className="rounded-2xl bg-white p-5 shadow-card" aria-labelledby="variants">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="variants" className="font-extrabold">الألوان والمقاسات</h2>
        <Button size="sm" variant="secondary" onClick={() => setAdding((n) => n + 1)}>إضافة صف</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[56rem] text-sm">
          <thead className="text-ink-soft">
            <tr>
              {['اسم اللون', 'اللون', 'المقاس', 'SKU', 'المخزون', 'سعر خاص', 'معامل المقاس', 'مفعّل', ''].map((h) => (
                <th key={h} className="p-1 text-start font-bold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {variants.map((v) => (
              <VariantRow key={`${v.id}-${v.sku}-${v.stockQty}`} initial={toInput(v)} saving={update.isPending} onSave={(nv) => update.mutate({ id: v.id, v: nv })} onDelete={() => setDeleting(v)} />
            ))}
            {Array.from({ length: adding }).map((_, i) => (
              <VariantRow key={`new-${i}`} initial={emptyVariant()} saving={create.isPending} onSave={(nv) => create.mutate(nv, { onSuccess: () => setAdding((n) => n - 1) })} />
            ))}
          </tbody>
        </table>
      </div>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="حذف المتغيّر"
        message={`حذف ${deleting?.colorNameAr} / ${deleting?.size}؟`}
        danger
        confirmLabel="حذف"
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </section>
  );
}
