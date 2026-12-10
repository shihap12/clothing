import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { inputClass } from '@/components/ui/inputStyles';
import type { VariantInput } from '@/types/admin';

const cell = `${inputClass} h-9 px-2 text-sm`;

/** One editable row of the variants grid. */
export function VariantRow({ initial, onSave, onDelete, saving }: { initial: VariantInput; onSave: (v: VariantInput) => void; onDelete?: () => void; saving: boolean }) {
  const [v, setV] = useState(initial);
  const set = (patch: Partial<VariantInput>) => setV((p) => ({ ...p, ...patch }));
  const dirty = JSON.stringify(v) !== JSON.stringify(initial);
  return (
    <tr className="border-t border-sand-200">
      <td className="p-1"><input aria-label="اسم اللون" className={cell} value={v.color_name_ar} onChange={(e) => set({ color_name_ar: e.target.value })} /></td>
      <td className="p-1"><input aria-label="اللون" type="color" className="h-9 w-12 rounded" value={v.color_hex} onChange={(e) => set({ color_hex: e.target.value })} /></td>
      <td className="p-1"><input aria-label="المقاس" className={cell} value={v.size} onChange={(e) => set({ size: e.target.value })} /></td>
      <td className="p-1"><input aria-label="SKU" dir="ltr" className={cell} value={v.sku} onChange={(e) => set({ sku: e.target.value })} /></td>
      <td className="p-1"><input aria-label="المخزون" type="number" min={0} className={cell} value={v.stock_qty} onChange={(e) => set({ stock_qty: Number(e.target.value) })} /></td>
      <td className="p-1"><input aria-label="سعر خاص" type="number" min={0} className={cell} value={v.price_override ?? ''} onChange={(e) => set({ price_override: e.target.value ? Number(e.target.value) : null })} /></td>
      <td className="p-1"><input aria-label="معامل المقاس" type="number" step={0.01} min={0.8} max={1.4} className={cell} value={v.fit_scale ?? ''} onChange={(e) => set({ fit_scale: e.target.value ? Number(e.target.value) : null })} /></td>
      <td className="p-1 text-center"><input aria-label="مفعّل" type="checkbox" checked={v.is_active} onChange={(e) => set({ is_active: e.target.checked })} /></td>
      <td className="whitespace-nowrap p-1">
        <Button size="sm" disabled={!dirty} loading={saving} onClick={() => onSave(v)}>حفظ</Button>
        {onDelete && <Button size="sm" variant="ghost" onClick={onDelete}>حذف</Button>}
      </td>
    </tr>
  );
}
