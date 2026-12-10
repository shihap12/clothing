import type { SectionProps } from './types';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Section } from './Section';
import { Select } from '@/components/ui/Select';

export function StoreSection({ s, set }: SectionProps) {
  return (
    <Section title="المتجر">
      <Field label="اسم المتجر" htmlFor="st-name"><Input id="st-name" value={s.store_name} onChange={(e) => set({ store_name: e.target.value })} /></Field>
      <Field label="رابط الشعار" htmlFor="st-logo" hint="رابط صورة (اختياري)"><Input id="st-logo" dir="ltr" value={s.logo_path ?? ''} onChange={(e) => set({ logo_path: e.target.value || null })} /></Field>
      <Field label="العملة" htmlFor="st-cur">
        <Select id="st-cur" value={s.currency} onChange={(e) => set({ currency: e.target.value })}>
          {['ILS', 'USD', 'JOD', 'EUR', 'SAR', 'AED'].map((c) => <option key={c} value={c}>{c}</option>)}
        </Select>
      </Field>
      <Field label="اللون الأساسي" htmlFor="st-accent"><Input id="st-accent" type="color" value={s.accent_color} onChange={(e) => set({ accent_color: e.target.value })} /></Field>
      <Checkbox label="عرض الأرقام بالأرقام الغربية (123)" checked={s.western_digits} onChange={(e) => set({ western_digits: e.target.checked })} />
    </Section>
  );
}
