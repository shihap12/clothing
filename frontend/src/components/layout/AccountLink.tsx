import { Link } from 'react-router';
import { isAdminRole, useAuthStore } from '@/stores/authStore';
import { UserIcon } from '../ui/icons';

export function AccountLink() {
  const user = useAuthStore((s) => s.user);
  return (
    <div className="flex items-center gap-1">
      {isAdminRole(user) && (
        <Link to="/admin" className="hidden rounded-xl px-3 py-2 text-sm font-bold hover:bg-sand-100 sm:inline-block">
          لوحة التحكم
        </Link>
      )}
      <Link to={user ? '/account' : '/login'} className="rounded-xl p-2 hover:bg-sand-100" aria-label={user ? 'حسابي' : 'تسجيل الدخول'}>
        <UserIcon />
      </Link>
    </div>
  );
}
