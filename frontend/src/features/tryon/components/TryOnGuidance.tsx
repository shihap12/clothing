export function TryOnGuidance({ visible, garmentType }: { visible: boolean; garmentType: string }) {
  if (!visible) return null;
  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center">
      <p className="max-w-xl rounded-lg bg-black/75 px-3 py-2 text-center text-sm font-medium text-white shadow-card">
        قف في منتصف الإطار مع إضاءة جيدة. {garmentType === 'bottom' ? 'أظهر جسمك كاملاً لعرض القطعة السفلية.' : 'اترك مساحة حول الكتفين.'} أدر الهاتف أفقياً لعرض أكبر.
      </p>
    </div>
  );
}
