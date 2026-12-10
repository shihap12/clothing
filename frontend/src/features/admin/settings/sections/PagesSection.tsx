import type { SectionProps } from './types';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Section } from './Section';
import { Textarea } from '@/components/ui/Textarea';

export function PagesSection({ s, set }: SectionProps) {
  const p = s.pages;
  const labels = { about: 'من نحن', contact: 'تواصل معنا', policies: 'السياسات' } as const;
  return (
    <Section title="نصوص الصفحات">
      {(Object.keys(labels) as (keyof typeof labels)[]).map((k) => (
        <div key={k} className="sm:col-span-2">
          <Field label={labels[k]} htmlFor={`pg-${k}`}>
            <Textarea id={`pg-${k}`} rows={4} value={p[k]} onChange={(e) => set({ pages: { ...p, [k]: e.target.value } })} />
          </Field>
        </div>
      ))}
      <Checkbox label="إشعار المالك بالبريد عند طلب جديد" checked={s.notify_owner_new_order} onChange={(e) => set({ notify_owner_new_order: e.target.checked })} />
      <Checkbox label="إشعار العميل عند تغيير حالة طلبه" checked={s.notify_customer_status} onChange={(e) => set({ notify_customer_status: e.target.checked })} />
    </Section>
  );
}
