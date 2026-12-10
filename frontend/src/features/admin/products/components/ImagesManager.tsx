import { useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { ChevronIcon, TrashIcon } from '@/components/ui/icons';
import { productsAdminApi } from '@/services/admin/products.admin.api';
import type { ProductImage } from '@/types/catalog';
import { useMutationToast } from '../../shared/useMutationToast';
import { adminProductKey } from '../hooks/useAdminProduct';

/** Multi-upload, reorder (move earlier/later) and delete product images. */
export function ImagesManager({ productId, images }: { productId: number; images: ProductImage[] }) {
  const input = useRef<HTMLInputElement>(null);
  const invalidate = [adminProductKey(productId)];
  const upload = useMutationToast((files: File[]) => productsAdminApi.uploadImages(productId, files), { success: 'تم رفع الصور', invalidate });
  const reorder = useMutationToast((order: number[]) => productsAdminApi.reorderImages(productId, order), { invalidate });
  const remove = useMutationToast((id: number) => productsAdminApi.removeImage(productId, id), { success: 'تم حذف الصورة', invalidate });

  const move = (idx: number, delta: number) => {
    const order = images.map((i) => i.id);
    const [item] = order.splice(idx, 1);
    order.splice(Math.max(0, Math.min(order.length, idx + delta)), 0, item);
    reorder.mutate(order);
  };

  return (
    <section className="rounded-2xl bg-white p-5 shadow-card" aria-labelledby="imgs">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="imgs" className="font-extrabold">صور المنتج</h2>
        <Button size="sm" variant="secondary" loading={upload.isPending} onClick={() => input.current?.click()}>رفع صور</Button>
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden"
          onChange={(e) => { const files = Array.from(e.target.files ?? []); if (files.length) upload.mutate(files); e.target.value = ''; }} />
      </div>
      {images.length === 0 && <p className="text-sm text-ink-muted">لا توجد صور بعد</p>}
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {images.map((img, i) => (
          <li key={img.id} className="group relative overflow-hidden rounded-xl bg-sand-100">
            <img src={img.url} alt={img.altAr ?? ''} className="aspect-[4/5] w-full object-cover" loading="lazy" />
            {i === 0 && <span className="absolute start-1 top-1 rounded bg-ink/70 px-1.5 text-[10px] text-white">الغلاف</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-ink/60 p-1 text-white">
              <button type="button" aria-label="تقديم" disabled={i === 0} onClick={() => move(i, -1)} className="rotate-180 disabled:opacity-30"><ChevronIcon width={16} height={16} /></button>
              <button type="button" aria-label="حذف الصورة" onClick={() => remove.mutate(img.id)}><TrashIcon width={16} height={16} /></button>
              <button type="button" aria-label="تأخير" disabled={i === images.length - 1} onClick={() => move(i, 1)} className="disabled:opacity-30"><ChevronIcon width={16} height={16} /></button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
