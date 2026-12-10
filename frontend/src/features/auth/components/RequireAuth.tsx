import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { Spinner } from '@/components/ui/Spinner';
import { useAuthStore } from '@/stores/authStore';
import type { Role } from '@/types/user';

/** Guards a route; redirects to login (keeping the target in `?next=`). */
export function RequireAuth({ children, roles, loginPath = '/login' }: { children: ReactNode; roles?: Role[]; loginPath?: string }) {
  const { user, ready } = useAuthStore();
  const location = useLocation();
  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner label="جاري التحميل" />
      </div>
    );
  }
  if (!user) return <Navigate to={`${loginPath}?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  // Seeded/temporary passwords must be changed before using the admin panel.
  if (roles && user.mustChangePassword) return <Navigate to="/account?changePassword=1" replace />;
  return <>{children}</>;
}
