export function SummaryRow({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? 'text-lg font-extrabold' : 'text-ink-soft'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
