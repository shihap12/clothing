import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { authApi } from '@/services/auth.api';
import { AuthCard } from '../components/AuthCard';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await authApi.forgotPassword(email).catch(() => undefined);
    setLoading(false);
    setSent(true);
  };
  return (
    <AuthCard title="استعادة كلمة المرور">
      {sent ? (
        <p role="status">إذا كان البريد مسجّلاً لدينا فستصلك رسالة تحتوي على رابط لإعادة التعيين.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="البريد الإلكتروني" htmlFor="email"><Input id="email" type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field>
          <Button type="submit" block loading={loading}>إرسال الرابط</Button>
        </form>
      )}
    </AuthCard>
  );
}
