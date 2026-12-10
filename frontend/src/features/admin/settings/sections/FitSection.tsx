import type { SectionProps } from './types';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { Section } from './Section';

export function FitSection({ s, set }: SectionProps) {
  return (
    <Section title="تأثير المقاس على شكل القطعة في التجربة">
      {Object.entries(s.size_fit_scales).map(([size, v]) => (
        <Field key={size} label={`المقاس ${size}`} htmlFor={`fit-${size}`} hint="1.00 = بدون تغيير، 1.06 = أوسع قليلاً">
          <Input id={`fit-${size}`} type="number" step={0.01} min={0.8} max={1.4} value={v} onChange={(e) => set({ size_fit_scales: { ...s.size_fit_scales, [size]: Number(e.target.value) } })} />
        </Field>
      ))}
    </Section>
  );
}
