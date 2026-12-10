import { Link } from 'react-router';
import { useSettings } from '@/hooks/useSettings';

export function Footer() {
  const { data } = useSettings();
  return (
    <footer className="mt-16 border-t border-white/10 bg-[#161619]">
      <div className="container grid gap-8 py-10 sm:grid-cols-3">
        <div>
          <p className="text-lg font-extrabold text-white">{data?.store_name || 'STORE'}</p>
          <p className="mt-2 text-sm text-neutral-400">ارفع صورتك أو اختر الملكان وجرّب الملابس بالذكاء الاصطناعي قبل الشراء.</p>
        </div>
        <nav aria-label="روابط" className="flex flex-col gap-2 text-sm text-neutral-300">
          <Link to="/pages/about" className="hover:text-[#e87a3d]">من نحن</Link>
          <Link to="/pages/contact" className="hover:text-[#e87a3d]">تواصل معنا</Link>
          <Link to="/pages/policies" className="hover:text-[#e87a3d]">سياسة الاستبدال والخصوصية</Link>
        </nav>
        <div className="text-sm text-neutral-400">
          {data?.contact_info.phone && <p>الهاتف: <span dir="ltr">{data.contact_info.phone}</span></p>}
          {data?.contact_info.email && <p>البريد: {data.contact_info.email}</p>}
          <p className="mt-3 text-xs text-neutral-500">تُعالج الصور لحظيًا في غرفة القياس ولا تُحفظ على الخادم.</p>
        </div>
      </div>
    </footer>
  );
}
