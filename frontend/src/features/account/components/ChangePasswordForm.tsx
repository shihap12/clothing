import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { errorMessage } from '@/lib/apiError';
import { authApi } from '@/services/auth.api';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/toastStore';

export function ChangePasswordForm({ forced }: { forced?: boolean }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [loading, setLoading] = useState(false);
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.changePassword(current, next);
      if (user) setUser({ ...user, mustChangePassword: false });
      setCurrent('');
      setNext('');
      toast.success('تم تغيير كلمة المرور');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      {forced && <p role="alert" className="rounded-xl bg-warning/15 p-3 text-sm font-bold text-warning">يرجى تغيير كلمة المرور المؤقتة قبل المتابعة.</p>}
      <Field label="كلمة المرور الحالية" htmlFor="cp-cur"><Input id="cp-cur" type="password" dir="ltr" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} required /></Field>
      <Field label="كلمة المرور الجديدة" htmlFor="cp-new" hint="8 أحرف على الأقل"><Input id="cp-new" type="password" dir="ltr" autoComplete="new-password" minLength={8} value={next} onChange={(e) => setNext(e.target.value)} required /></Field>
      <Button type="submit" loading={loading}>تغيير كلمة المرور</Button>
    </form>
  );
}
