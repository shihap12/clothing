import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router';
import { Drawer } from '@/components/ui/Drawer';
import { MenuIcon } from '@/components/ui/icons';
import { useAuthActions } from '@/features/auth/hooks/useAuthActions';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/stores/authStore';
import { AdminNavItems } from './AdminNavItems';

export default function AdminLayout() {
  const user = useAuthStore((s) => s.user);
  const { logout } = useAuthActions();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  useDocumentTitle('لوحة التحكم');
  const signOut = async () => {
    await logout();
    navigate('/admin/login');
  };
  return (
    <div className="min-h-screen bg-sand-100 lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="hidden border-e border-sand-200 bg-sand-50 p-4 lg:block">
        <Link to="/" className="mb-6 block text-lg font-extrabold">
          لوحة التحكم
        </Link>
        <AdminNavItems />
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-sand-200 bg-sand-50 px-4 py-3">
          <button type="button" className="rounded-lg p-2 lg:hidden" onClick={() => setOpen(true)} aria-label="القائمة">
            <MenuIcon />
          </button>
          <span className="text-sm text-ink-muted">
            {user?.name} · {user?.role === 'owner' ? 'المالك' : 'موظف'}
          </span>
          <div className="flex gap-2 text-sm">
            <Link to="/" className="rounded-lg px-3 py-1.5 hover:bg-sand-200">
              عرض المتجر
            </Link>
            <button type="button" className="rounded-lg px-3 py-1.5 hover:bg-sand-200" onClick={signOut}>
              خروج
            </button>
          </div>
        </header>
        <main id="main" className="p-4 md:p-6">
          <Outlet />
        </main>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} title="لوحة التحكم">
        <AdminNavItems onNavigate={() => setOpen(false)} />
      </Drawer>
    </div>
  );
}
