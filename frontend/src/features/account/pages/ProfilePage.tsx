import { Link, useNavigate, useSearchParams } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { useAuthActions } from '@/features/auth/hooks/useAuthActions';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/stores/authStore';
import { ChangePasswordForm } from '../components/ChangePasswordForm';
import { ProfileForm } from '../components/ProfileForm';

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user)!;
  const { logout } = useAuthActions();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  useDocumentTitle('حسابي');
  return (
    <PageContainer className="max-w-3xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">أهلاً {user.name}</h1>
        <div className="flex gap-2">
          <Link to="/account/orders" className="inline-flex h-11 items-center rounded-xl bg-white px-4 font-bold ring-1 ring-sand-300">طلباتي</Link>
          <Button variant="ghost" onClick={async () => { await logout(); navigate('/'); }}>تسجيل الخروج</Button>
        </div>
      </div>
      <section className="rounded-2xl bg-white p-6 shadow-card" aria-labelledby="pf">
        <h2 id="pf" className="mb-4 text-lg font-extrabold">بياناتي</h2>
        <ProfileForm />
      </section>
      <section className="rounded-2xl bg-white p-6 shadow-card" aria-labelledby="pw">
        <h2 id="pw" className="mb-4 text-lg font-extrabold">كلمة المرور</h2>
        <ChangePasswordForm forced={user.mustChangePassword || params.get('changePassword') === '1'} />
      </section>
    </PageContainer>
  );
}
