import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DataTable } from '@/components/ui/DataTable';
import { Modal } from '@/components/ui/Modal';
import { PageHeader } from '@/components/ui/PageHeader';
import { categoriesAdminApi, type CategoryInput } from '@/services/admin/misc.admin.api';
import type { Category } from '@/types/catalog';
import { useMutationToast } from '../shared/useMutationToast';
import { CategoryForm } from './CategoryForm';

const KEY = ['admin', 'categories'];

export default function CategoriesPage() {
  const { data, isLoading } = useQuery({ queryKey: KEY, queryFn: categoriesAdminApi.list });
  const [editing, setEditing] = useState<Category | null | 'new'>(null);
  const [deleting, setDeleting] = useState<Category | null>(null);
  const invalidate = [KEY, ['categories']];
  const save = useMutationToast(
    (input: CategoryInput) => (editing && editing !== 'new' ? categoriesAdminApi.update(editing.id, input) : categoriesAdminApi.create(input)),
    { success: 'تم الحفظ', invalidate },
  );
  const remove = useMutationToast((id: number) => categoriesAdminApi.remove(id), { success: 'تم الحذف', invalidate });

  return (
    <>
      <PageHeader title="التصنيفات" actions={<Button onClick={() => setEditing('new')}>إضافة تصنيف</Button>} />
      <DataTable
        loading={isLoading}
        rows={data}
        rowKey={(c) => c.id}
        columns={[
          { key: 'name', header: 'الاسم', render: (c) => <span className="font-bold">{c.nameAr}</span> },
          { key: 'slug', header: 'المعرّف', render: (c) => <span dir="ltr">{c.slug}</span> },
          { key: 'sort', header: 'الترتيب', render: (c) => c.sortOrder },
          { key: 'active', header: 'الحالة', render: (c) => <Badge tone={c.isActive ? 'success' : 'neutral'}>{c.isActive ? 'مفعّل' : 'مخفي'}</Badge> },
          {
            key: 'actions',
            header: '',
            render: (c) => (
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => setEditing(c)}>
                  تعديل
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleting(c)}>
                  حذف
                </Button>
              </div>
            ),
          },
        ]}
      />
      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === 'new' ? 'تصنيف جديد' : 'تعديل التصنيف'}>
        {editing !== null && (
          <CategoryForm
            initial={editing === 'new' ? null : editing}
            categories={data ?? []}
            saving={save.isPending}
            onSubmit={(input) => save.mutate(input, { onSuccess: () => setEditing(null) })}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="حذف التصنيف"
        message={`هل تريد حذف "${deleting?.nameAr}"؟ ستبقى المنتجات بدون تصنيف.`}
        danger
        confirmLabel="حذف"
        loading={remove.isPending}
        onCancel={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id, { onSuccess: () => setDeleting(null) })}
      />
    </>
  );
}
