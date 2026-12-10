import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { formatDate } from '@/lib/format';
import { staffAdminApi } from '@/services/admin/misc.admin.api';
import type { StaffMember } from '@/types/admin';
import { useMutationToast } from '../shared/useMutationToast';
import { StaffForm, type StaffFormValues } from './StaffForm';

const KEY = ['admin', 'staff'];

/** Owner only. */
export default function StaffPage() {
  const { data, isLoading } = useQuery({ queryKey: KEY, queryFn: staffAdminApi.list });
  const [editing, setEditing] = useState<StaffMember | 'new' | null>(null);
  const [deleting, setDeleting] = useState<StaffMember | null>(null);
  const save = useMutationToast(
    (v: StaffFormValues) =>
      editing && editing !== 'new'
        ? staffAdminApi.update(editing.id, { name: v.name, phone: v.phone || null, is_active: v.is_active, password: v.password || undefined })
        : staffAdminApi.create({ name: v.name, email: v.email, phone: v.phone || undefined, password: v.password }),
    { success: 'تم الحفظ', invalidate: [KEY] },
  );
  const remove = useMutationToast((id: number) => staffAdminApi.remove(id), { success: 'تم الحذف', invalidate: [KEY] });

  return (
    <>
      <PageHeader title="الموظفون" actions={<Button onClick={() => setEditing('new')}>إضافة موظف</Button>} />
      <DataTable
        loading={isLoading}
        rows={data}
        rowKey={(s) => s.id}
        columns={[
          { key: 'name', header: 'الاسم', render: (s) => <span className="font-bold">{s.name}</span> },
          { key: 'email', header: 'البريد', render: (s) => <span dir="ltr">{s.email}</span> },
          { key: 'role', header: 'الدور', render: (s) => <Badge tone={s.role === 'owner' ? 'accent' : 'neutral'}>{s.role === 'owner' ? 'المالك' : 'موظف'}</Badge> },
          { key: 'active', header: 'الحالة', render: (s) => <Badge tone={s.is_active ? 'success' : 'danger'}>{s.is_active ? 'مفعّل' : 'موقوف'}</Badge> },
          { key: 'login', header: 'آخر دخول', render: (s) => (s.last_login_at ? formatDate(s.last_login_at) : '-') },
          {
            key: 'actions',
            header: '',
            render: (s) =>
              s.role === 'staff' && (
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setEditing(s)}>تعديل</Button>
                  <Button size="sm" variant="ghost" onClick={() => setDeleting(s)}>حذف</Button>
                </div>
              ),
          },
        ]}
      />
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'موظف جديد' : 'تعديل الموظف'}>
        {editing !== null && <StaffForm initial={editing === 'new' ? null : editing} saving={save.isPending} onSubmit={(v) => save.mutate(v, { onSuccess: () => setEditing(null) })} />}
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="حذف الموظف"
        message={`هل تريد حذف حساب "${deleting?.name}"؟ سيتم إيقاف الحساب إذا كان مرتبطاً بطلبات.`}
        danger
        confirmLabel="حذف"
        loading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </>
  );
}
