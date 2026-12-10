import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { errorMessage } from '@/lib/apiError';
import { AuthCard } from '../components/AuthCard';
import { useAuthActions } from '../hooks/useAuthActions';
import { useNextPath } from '../hooks/useNextPath';

export default function LoginPage({ admin = false }: { admin?: boolean }) {
  const { login } = useAuthActions();
  const navigate = useNavigate();
  const next = useNextPath(admin ? '/admin' : '/');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  useDocumentTitle('تسجيل الدخول');

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const user = await login(email, password);
      if (user.mustChangePassword) navigate('/account?changePassword=1', { replace: true });
      else navigate(user.role !== 'customer' && next === '/' ? '/admin' : next, { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title={admin ? 'دخول لوحة التحكم' : 'تسجيل الدخول'}
      footer={!admin && <>ليس لديك حساب؟ <Link to="/register" className="font-bold text-accent">أنشئ حساباً</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="البريد الإلكتروني" htmlFor="email">
          <Input id="email" type="email" autoComplete="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </Field>
        <Field label="كلمة المرور" htmlFor="password">
          <Input id="password" type="password" autoComplete="current-password" dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </Field>
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
        <Button type="submit" block loading={loading}>
          دخول
        </Button>
        <Link to="/forgot-password" className="block text-center text-sm text-ink-muted hover:text-accent">
          نسيت كلمة المرور؟
        </Link>
      </form>
    </AuthCard>
  );
}
