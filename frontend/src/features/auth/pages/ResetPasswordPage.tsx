import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { errorMessage } from '@/lib/apiError';
import { authApi } from '@/services/auth.api';
import { AuthCard } from '../components/AuthCard';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [password, setPassword] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authApi.resetPassword(params.get('token') ?? '', password);
      setDone(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthCard title="كلمة مرور جديدة">
      {done ? (
        <p role="status">تم تغيير كلمة المرور. <Link to="/login" className="font-bold text-accent">سجّل الدخول</Link></p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="كلمة المرور الجديدة" htmlFor="password" hint="8 أحرف على الأقل"><Input id="password" type="password" dir="ltr" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required /></Field>
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <Button type="submit" block loading={loading}>حفظ</Button>
        </form>
      )}
    </AuthCard>
  );
}
