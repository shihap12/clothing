import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import type { CheckoutForm } from '../lib/checkoutSchema';

interface Props {
  values: CheckoutForm;
  errors: Record<string, string>;
  onChange: (patch: Partial<CheckoutForm>) => void;
}

export function CheckoutFields({ values, errors, onChange }: Props) {
  const field = (key: 'customer_name' | 'customer_phone' | 'city' | 'address', label: string, type = 'text', autoComplete?: string) => (
    <Field label={label} htmlFor={key} error={errors[key]}>
      <Input id={key} type={type} autoComplete={autoComplete} value={values[key]} aria-invalid={Boolean(errors[key])} onChange={(e) => onChange({ [key]: e.target.value })} required />
    </Field>
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {field('customer_name', 'الاسم الكامل', 'text', 'name')}
      {field('customer_phone', 'رقم الهاتف', 'tel', 'tel')}
      {field('city', 'المدينة', 'text', 'address-level2')}
      {field('address', 'العنوان بالتفصيل', 'text', 'street-address')}
      <div className="sm:col-span-2">
        <Field label="ملاحظات (اختياري)" htmlFor="notes">
          <Textarea id="notes" value={values.notes ?? ''} onChange={(e) => onChange({ notes: e.target.value })} />
        </Field>
      </div>
    </div>
  );
}
