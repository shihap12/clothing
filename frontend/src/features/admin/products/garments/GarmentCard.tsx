import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import type { AdminGarment } from '@/types/garment';
import { GarmentStatusBadge } from '../../shared/GarmentStatusBadge';
import type { useGarmentActions } from './useGarmentActions';

interface Props {
  productSlug: string;
  colorHex: string;
  colorNameAr: string;
  garment: AdminGarment | null;
  actions: ReturnType<typeof useGarmentActions>;
}

/** A product-color reference image and its moderation state. */
export function GarmentCard({ productSlug, colorHex, colorNameAr, garment, actions }: Props) {
  const file = useRef<HTMLInputElement>(null);
  const [confirmAction, setConfirmAction] = useState<'reject' | 'delete' | null>(null);
  const pick = () => file.current?.click();
  const tryOnUrl = garment?.normalizedUrl
    ? `/try-on/${productSlug}?${new URLSearchParams({ color: colorHex, previewGarmentId: String(garment.id) })}`
    : null;

  return (
    <article className="rounded-2xl border border-sand-200 p-4" aria-label={`صورة التجربة للون ${colorNameAr}`}>
      <header className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold">
          <span className="h-5 w-5 rounded-full ring-1 ring-sand-300" style={{ backgroundColor: colorHex }} />
          {colorNameAr}
        </div>
        {garment && <GarmentStatusBadge status={garment.status} />}
      </header>
      <input
        ref={file}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => {
          const image = event.target.files?.[0];
          if (image) actions.upload.mutate({ file: image, colorHex, colorNameAr });
          event.target.value = '';
        }}
      />

      {!garment ? (
        <Button variant="secondary" block onClick={pick} loading={actions.upload.isPending}>رفع صورة القطعة لهذا اللون</Button>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {([
              { label: 'الصورة الأصلية', url: garment.originalUrl },
              { label: 'الصورة بعد التجهيز', url: garment.normalizedUrl },
            ]).map(({ label, url }) => (
              <div key={label} className="space-y-1">
                <div className="aspect-[3/4] overflow-hidden rounded-lg bg-sand-50">
                  {url ? <img src={url} alt={`${label} — ${colorNameAr}`} className="h-full w-full object-contain" loading="lazy" /> : (
                    <div className="grid h-full place-items-center px-2 text-center text-xs text-ink-muted">
                      <>لا توجد صورة مجهزة بعد</>
                    </div>
                  )}
                </div>
                <p className="text-center text-xs text-ink-muted">{label}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {tryOnUrl && <Link to={tryOnUrl} target="_blank" className="inline-flex h-9 items-center rounded-lg bg-sand-100 px-3 text-sm font-bold hover:bg-sand-200">اختبار التجربة</Link>}
            {garment.status !== 'approved' && garment.normalizedUrl && (
              <Button size="sm" variant="accent" loading={actions.approve.isPending} onClick={() => actions.approve.mutate(garment.id)}>اعتماد</Button>
            )}
            {garment.status !== 'rejected' && (
              <Button size="sm" variant="secondary" onClick={() => setConfirmAction('reject')}>رفض</Button>
            )}
            <Button size="sm" variant="secondary" onClick={pick}>استبدال الصورة</Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmAction('delete')}>حذف</Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmAction !== null}
        title={confirmAction === 'reject' ? 'رفض صورة القطعة' : 'حذف صورة القطعة'}
        message={confirmAction === 'reject' ? 'ستبقى الصورة في المسودات ولن تظهر للعملاء.' : 'سيتم حذف صورة القطعة لهذا اللون وملفاتها.'}
        confirmLabel={confirmAction === 'reject' ? 'رفض الصورة' : 'حذف'}
        danger={confirmAction === 'delete' || confirmAction === 'reject'}
        loading={confirmAction === 'reject' ? actions.reject.isPending : actions.remove.isPending}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!garment) return;
          if (confirmAction === 'reject') actions.reject.mutate(garment.id, { onSuccess: () => setConfirmAction(null) });
          if (confirmAction === 'delete') actions.remove.mutate(garment.id, { onSuccess: () => setConfirmAction(null) });
        }}
      />
    </article>
  );
}
