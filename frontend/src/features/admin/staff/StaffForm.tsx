import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { Field } from '@/components/ui/Field';
import { Input } from '@/components/ui/Input';
import type { StaffMember } from '@/types/admin';

export interface StaffFormValues {
  name: string;
  email: string;
  phone: string;
  password: string;
  is_active: boolean;
}

export function StaffForm({ initial, saving, onSubmit }: { initial: StaffMember | null; saving: boolean; onSubmit: (v: StaffFormValues) => void }) {
  const [v, setV] = useState<StaffFormValues>({ name: initial?.name ?? '', email: initial?.email ?? '', phone: initial?.phone ?? '', password: '', is_active: initial?.is_active ?? true });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(v);
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="الاسم" htmlFor="s-name"><Input id="s-name" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} required /></Field>
      <Field label="البريد الإلكتروني" htmlFor="s-email"><Input id="s-email" type="email" dir="ltr" value={v.email} disabled={Boolean(initial)} onChange={(e) => setV({ ...v, email: e.target.value })} required /></Field>
      <Field label="الهاتف" htmlFor="s-phone"><Input id="s-phone" dir="ltr" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} /></Field>
      <Field label={initial ? 'كلمة مرور جديدة (اختياري)' : 'كلمة مرور مؤقتة'} htmlFor="s-pass" hint="سيُطلب من الموظف تغييرها عند الدخول">
        <Input id="s-pass" type="password" dir="ltr" minLength={8} value={v.password} required={!initial} onChange={(e) => setV({ ...v, password: e.target.value })} />
      </Field>
      {initial && <Checkbox label="الحساب مفعّل" checked={v.is_active} onChange={(e) => setV({ ...v, is_active: e.target.checked })} />}
      <Button type="submit" block loading={saving}>حفظ</Button>
    </form>
  );
}
