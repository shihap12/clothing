import type { InputHTMLAttributes } from 'react';

export function Checkbox({ label, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
      <input type="checkbox" className="h-5 w-5 rounded border-sand-300 text-accent focus:ring-accent" {...rest} />
      <span>{label}</span>
    </label>
  );
}
