import type { SectionProps } from './types';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Section } from './Section';

export function ContactSection({ s, set }: SectionProps) {
  const c = s.contact_info;
  const setC = (patch: Partial<typeof c>) => set({ contact_info: { ...c, ...patch } });
  return (
    <Section title="التواصل">
      <Field label="رقم واتساب المتجر" htmlFor="ct-wa" hint="بالصيغة الدولية بدون + مثل 970591234567"><Input id="ct-wa" dir="ltr" value={s.whatsapp_number} onChange={(e) => set({ whatsapp_number: e.target.value })} /></Field>
      <Field label="الهاتف" htmlFor="ct-phone"><Input id="ct-phone" dir="ltr" value={c.phone} onChange={(e) => setC({ phone: e.target.value })} /></Field>
      <Field label="البريد" htmlFor="ct-email"><Input id="ct-email" dir="ltr" value={c.email} onChange={(e) => setC({ email: e.target.value })} /></Field>
      <Field label="العنوان" htmlFor="ct-addr"><Input id="ct-addr" value={c.address} onChange={(e) => setC({ address: e.target.value })} /></Field>
      <Field label="ساعات العمل" htmlFor="ct-hours"><Input id="ct-hours" value={c.hours} onChange={(e) => setC({ hours: e.target.value })} /></Field>
    </Section>
  );
}
