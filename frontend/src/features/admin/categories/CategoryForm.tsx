import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { CategoryInput } from '@/services/admin/misc.admin.api';
import type { Category } from '@/types/catalog';

interface Props {
  initial?: Category | null;
  categories: Category[];
  saving: boolean;
  onSubmit: (input: CategoryInput) => void;
}

export function CategoryForm({ initial, categories, saving, onSubmit }: Props) {
  const [form, setForm] = useState<CategoryInput>({
    name_ar: initial?.nameAr ?? '',
    slug: initial?.slug ?? '',
    parent_id: initial?.parentId ?? null,
    sort_order: initial?.sortOrder ?? 0,
    is_active: initial?.isActive ?? true,
  });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ ...form, slug: form.slug || undefined });
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="الاسم" htmlFor="c-name">
        <Input id="c-name" value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} required />
      </Field>
      <Field label="المعرّف في الرابط (slug)" htmlFor="c-slug" hint="يُنشأ تلقائياً إذا تُرك فارغاً">
        <Input id="c-slug" dir="ltr" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
      </Field>
      <Field label="التصنيف الأب" htmlFor="c-parent">
        <Select id="c-parent" value={form.parent_id ?? ''} onChange={(e) => setForm({ ...form, parent_id: e.target.value ? Number(e.target.value) : null })}>
          <option value="">بدون</option>
          {categories
            .filter((c) => c.id !== initial?.id)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameAr}
              </option>
            ))}
        </Select>
      </Field>
      <Field label="الترتيب" htmlFor="c-sort">
        <Input id="c-sort" type="number" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} />
      </Field>
      <Checkbox label="مفعّل" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
      <Button type="submit" loading={saving} block>
        حفظ
      </Button>
    </form>
  );
}
