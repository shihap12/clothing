import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import { errorMessage } from '@/lib/apiError';
import { authApi } from '@/services/auth.api';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/toastStore';

export function ProfileForm() {
  const user = useAuthStore((s) => s.user)!;
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [loading, setLoading] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      setUser((await authApi.updateProfile({ name, phone: phone || null })).user);
      toast.success('تم حفظ البيانات');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="الاسم" htmlFor="p-name"><Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} /></Field>
      <Field label="البريد الإلكتروني" htmlFor="p-email"><Input id="p-email" value={user.email} dir="ltr" disabled /></Field>
      <Field label="الهاتف" htmlFor="p-phone"><Input id="p-phone" type="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
      <Button type="submit" loading={loading}>حفظ</Button>
    </form>
  );
}
