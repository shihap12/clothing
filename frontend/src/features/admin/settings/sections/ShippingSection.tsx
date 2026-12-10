import type { SectionProps } from './types';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Section } from './Section';

export function ShippingSection({ s, set }: SectionProps) {
  const pm = s.payment_methods;
  return (
    <Section title="الشحن والدفع">
      <Field label="رسوم الشحن" htmlFor="sh-fee"><Input id="sh-fee" type="number" min={0} value={s.shipping_fee} onChange={(e) => set({ shipping_fee: Number(e.target.value) })} /></Field>
      <Field label="شحن مجاني فوق (اتركه فارغاً للإلغاء)" htmlFor="sh-free">
        <Input id="sh-free" type="number" min={0} value={s.free_shipping_threshold ?? ''} onChange={(e) => set({ free_shipping_threshold: e.target.value === '' ? null : Number(e.target.value) })} />
      </Field>
      <Checkbox label="الدفع عند الاستلام" checked={pm.cod} onChange={(e) => set({ payment_methods: { ...pm, cod: e.target.checked } })} />
      <Checkbox label="رابط إرسال الطلب عبر واتساب" checked={pm.whatsapp_order} onChange={(e) => set({ payment_methods: { ...pm, whatsapp_order: e.target.checked } })} />
      <Checkbox label="الدفع الإلكتروني (غير مفعّل بعد — بانتظار اختيار بوابة دفع)" checked={pm.online} disabled onChange={() => undefined} />
    </Section>
  );
}
