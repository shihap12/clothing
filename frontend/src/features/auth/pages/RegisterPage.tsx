import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ApiError, errorMessage } from '@/lib/apiError';
import { AuthCard } from '../components/AuthCard';
import { useAuthActions } from '../hooks/useAuthActions';
import { useNextPath } from '../hooks/useNextPath';

export default function RegisterPage() {
  const { register } = useAuthActions();
  const navigate = useNavigate();
  const next = useNextPath('/');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  useDocumentTitle('إنشاء حساب');
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.password.length < 8) return setError('كلمة المرور 8 أحرف على الأقل');
    setLoading(true);
    setError(null);
    try {
      await register({ ...form, phone: form.phone || undefined });
      navigate(next, { replace: true });
    } catch (err) {
      const details = err instanceof ApiError && Array.isArray(err.details) ? (err.details as { message: string }[]).map((d) => d.message).join('، ') : null;
      setError(details || errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard title="إنشاء حساب" footer={<>لديك حساب؟ <Link to="/login" className="font-bold text-accent">سجّل الدخول</Link></>}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="الاسم" htmlFor="name"><Input id="name" autoComplete="name" value={form.name} onChange={set('name')} required /></Field>
        <Field label="البريد الإلكتروني" htmlFor="email"><Input id="email" type="email" dir="ltr" autoComplete="email" value={form.email} onChange={set('email')} required /></Field>
        <Field label="رقم الهاتف (اختياري)" htmlFor="phone"><Input id="phone" type="tel" dir="ltr" autoComplete="tel" value={form.phone} onChange={set('phone')} /></Field>
        <Field label="كلمة المرور" htmlFor="password" hint="8 أحرف على الأقل"><Input id="password" type="password" dir="ltr" autoComplete="new-password" value={form.password} onChange={set('password')} required /></Field>
        {error && <p role="alert" className="text-sm font-medium text-danger">{error}</p>}
        <Button type="submit" block loading={loading}>إنشاء الحساب</Button>
      </form>
    </AuthCard>
  );
}
