/** Owner guidance for garment photos (shown next to the upload button). */
export function PhotoGuidelines() {
  return (
    <details className="rounded-xl bg-sand-100 p-3 text-sm">
      <summary className="cursor-pointer font-bold">كيف أصوّر القطعة لأفضل نتيجة؟</summary>
      <ul className="mt-2 list-inside list-disc space-y-1 text-ink-soft">
        <li>صوّر القطعة كاملة من الأمام.</li>
        <li>خلفية سادة (حائط فاتح أو قماش بلون واحد) وإضاءة متساوية بدون ظلال قوية.</li>
        <li>القطعة معلّقة على شمّاعة أو على مانيكان أفضل من فردها على الأرض (طيّات طبيعية أكثر).</li>
        <li>يجب أن تظهر الأكمام بوضوح ومفرودة قليلاً للجانبين.</li>
        <li>بدون شخص يرتديها، وبدون طيّ أو تجعيد.</li>
        <li>دقة لا تقل عن 512×512 بكسل (صورة الهاتف العادية مناسبة).</li>
      </ul>
    </details>
  );
}
