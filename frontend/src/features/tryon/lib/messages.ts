export type TryOnErrorCode =
  | 'provider'
  | 'not_configured'
  | 'disabled'
  | 'budget_exhausted'
  | 'garment'
  | 'assets';

export const TRYON_ERROR_AR: Record<TryOnErrorCode, { title: string; body: string }> = {
  provider: { title: 'تعذّر الاتصال بخدمة التجربة', body: 'تحقّق من الاتصال وحاول مرة أخرى.' },
  not_configured: { title: 'خدمة التجربة غير جاهزة', body: 'مفتاح OpenAI غير مضبوط على الخادم. أدخل المفتاح في إعدادات الخادم، ثم حدّث الصفحة.' },
  disabled: { title: 'التجربة حاليًا متوقفّة', body: 'أوقف المالك خدمة التجربة مؤقتًا. يمكنك إكمال التسوق والعودة لاحقًا.' },
  budget_exhausted: { title: 'تم الوصول للحد اليومي', body: 'تم استهلاك الحد اليومي المسموح لتجربة الملابس. حاول غدًا.' },
  garment: { title: 'تعذّر تبديل القطعة', body: 'جرّب قطعة أخرى أو أعد المحاولة.' },
  assets: { title: 'تعذّر تحميل القطعة', body: 'ارجع إلى صفحة المنتج واختر قطعة متاحة للتجربة.' },
};
