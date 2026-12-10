import { MinusIcon, PlusIcon } from './icons';

export function QtyStepper({ value, max, onChange, label }: { value: number; max: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="inline-flex items-center rounded-xl ring-1 ring-sand-300" role="group" aria-label={label}>
      <button type="button" className="p-2 disabled:opacity-40" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="إنقاص الكمية">
        <MinusIcon width={18} height={18} />
      </button>
      <span className="w-8 text-center font-bold" aria-live="polite">
        {value}
      </span>
      <button type="button" className="p-2 disabled:opacity-40" onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="زيادة الكمية">
        <PlusIcon width={18} height={18} />
      </button>
    </div>
  );
}
