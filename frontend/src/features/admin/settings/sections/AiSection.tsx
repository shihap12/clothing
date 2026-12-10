import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Section } from './Section';
import type { SectionProps } from './types';

export function AiSection({ s, set }: SectionProps) {
  return (
    <Section title="تجربة الملابس على الصور — Pruna AI">
      <Checkbox
        label="تفعيل تجربة الصور للمتجر"
        checked={s.image_tryon_enabled}
        onChange={(event) => set({ image_tryon_enabled: event.target.checked })}
      />
      <p className="text-sm text-ink-muted">
        يُضبط مفتاح Pruna AI في ملف الخادم فقط. ضع أيضاً حد إنفاق منفصلاً في لوحة Pruna AI؛ ميزانية المتجر توقف الطلبات الجديدة عند بلوغ الحد.
      </p>
      <Field label="ميزانية الصور اليومية (دولار)" htmlFor="image-tryon-budget">
        <Input id="image-tryon-budget" type="number" min={0} step="0.5" value={s.image_tryon_daily_budget_usd} onChange={(event) => set({ image_tryon_daily_budget_usd: Number(event.target.value) })} />
      </Field>
      <Field label="الطلبات لكل زائر خلال ساعة" htmlFor="image-tryon-hourly-limit">
        <Input id="image-tryon-hourly-limit" type="number" min={1} value={s.image_tryon_visitor_hourly_limit} onChange={(event) => set({ image_tryon_visitor_hourly_limit: Number(event.target.value) })} />
      </Field>
      <Field label="الطلبات اليومية لكل زائر" htmlFor="image-tryon-visitor-limit">
        <Input id="image-tryon-visitor-limit" type="number" min={1} value={s.image_tryon_visitor_daily_limit} onChange={(event) => set({ image_tryon_visitor_daily_limit: Number(event.target.value) })} />
      </Field>
      <Field label="الطلبات اليومية لكل عنوان شبكة" htmlFor="image-tryon-ip-limit">
        <Input id="image-tryon-ip-limit" type="number" min={1} value={s.image_tryon_ip_daily_limit} onChange={(event) => set({ image_tryon_ip_daily_limit: Number(event.target.value) })} />
      </Field>
      <Field label="أقصى عدد طلبات متزامنة" htmlFor="image-tryon-concurrent-limit">
        <Input id="image-tryon-concurrent-limit" type="number" min={1} value={s.image_tryon_max_concurrent_requests} onChange={(event) => set({ image_tryon_max_concurrent_requests: Number(event.target.value) })} />
      </Field>
    </Section>
  );
}
