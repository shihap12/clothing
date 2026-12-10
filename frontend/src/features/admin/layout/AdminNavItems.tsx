import { NavLink } from 'react-router';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/stores/authStore';
import { ADMIN_NAV } from './adminNav';

export function AdminNavItems({ onNavigate }: { onNavigate?: () => void }) {
  const role = useAuthStore((s) => s.user?.role);
  return (
    <nav className="flex flex-col gap-1" aria-label="لوحة التحكم">
      {ADMIN_NAV.filter((n) => !n.ownerOnly || role === 'owner').map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          onClick={onNavigate}
          className={({ isActive }) => cn('rounded-xl px-3 py-2.5 font-bold', isActive ? 'bg-ink text-white' : 'hover:bg-sand-200')}
        >
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}
