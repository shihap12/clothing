import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { Skeleton } from '@/components/ui/Skeleton';
import { productsAdminApi } from '@/services/admin/products.admin.api';
import type { ProductInput } from '@/types/admin';
import { useMutationToast } from '../../shared/useMutationToast';
import { ImagesManager } from '../components/ImagesManager';
import { ProductForm } from '../components/ProductForm';
import { VariantsGrid } from '../components/VariantsGrid';
import { GarmentManager } from '../garments/GarmentManager';
import { useAdminProduct, useSetAdminProduct } from '../hooks/useAdminProduct';

export default function ProductEditPage() {
  const params = useParams();
  const isNew = params.id === 'new';
  const id = isNew ? null : Number(params.id);
  const navigate = useNavigate();
  const { data: product, isLoading } = useAdminProduct(id);
  const setProduct = useSetAdminProduct(id ?? 0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const listKey = ['admin', 'products'];
  const create = useMutationToast((v: ProductInput) => productsAdminApi.create(v), { success: 'تم إنشاء المنتج', invalidate: [listKey] });
  const update = useMutationToast((v: ProductInput) => productsAdminApi.update(id!, v), { success: 'تم حفظ المنتج', invalidate: [listKey] });
  const remove = useMutationToast(() => productsAdminApi.remove(id!), { success: 'تم حذف المنتج', invalidate: [listKey] });

  if (!isNew && (isLoading || !product)) return <Skeleton className="h-96" />;

  return (
    <div className="space-y-6">
      <PageHeader
        title={isNew ? 'منتج جديد' : product!.nameAr}
        actions={
          !isNew && (
            <>
              {product!.isPublished && <Link to={`/product/${product!.slug}`} target="_blank" className="inline-flex h-11 items-center rounded-xl bg-white px-4 font-bold ring-1 ring-sand-300">عرض في المتجر</Link>}
              <Button variant="danger" onClick={() => setConfirmDelete(true)}>حذف المنتج</Button>
            </>
          )
        }
      />
      <ProductForm
        key={product?.id ?? 'new'}
        product={product}
        saving={create.isPending || update.isPending}
        onSubmit={(v) =>
          isNew
            ? create.mutate(v, { onSuccess: (p) => navigate(`/admin/products/${p.id}`, { replace: true }) })
            : update.mutate(v, { onSuccess: setProduct })
        }
      />
      {product && (
        <>
          <VariantsGrid productId={product.id} variants={product.variants} />
          <ImagesManager productId={product.id} images={product.images} />
          <GarmentManager product={product} />
        </>
      )}
      <ConfirmDialog
        open={confirmDelete}
        title="حذف المنتج"
        message="سيتم حذف المنتج وكل ألوانه وصوره نهائياً. الطلبات السابقة تبقى محفوظة."
        danger
        confirmLabel="حذف"
        loading={remove.isPending}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => remove.mutate(undefined, { onSuccess: () => navigate('/admin/products') })}
      />
    </div>
  );
}
