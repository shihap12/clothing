import { cn } from '@/lib/cn';
import type { StoreSettings } from '@/types/settings';

export function PaymentMethods({ value, onChange, settings }: { value: 'cod' | 'online'; onChange: (v: 'cod' | 'online') => void; settings?: StoreSettings }) {
  const options = [
    { id: 'cod' as const, label: 'الدفع عند الاستلام', enabled: settings?.payment_methods.cod ?? true },
    { id: 'online' as const, label: 'الدفع الإلكتروني (قريباً)', enabled: settings?.payment_methods.online ?? false },
  ];
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 font-bold">طريقة الدفع</legend>
      {options.map((o) => (
        <label key={o.id} className={cn('flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-sand-300', !o.enabled && 'opacity-50', value === o.id && 'ring-2 ring-accent')}>
          <input type="radio" name="payment" value={o.id} checked={value === o.id} disabled={!o.enabled} onChange={() => onChange(o.id)} className="text-accent focus:ring-accent" />
          <span className="font-bold">{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
