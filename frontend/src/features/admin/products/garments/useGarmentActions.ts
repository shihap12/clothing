import { garmentsAdminApi } from '@/services/admin/garments.admin.api';
import { useMutationToast } from '../../shared/useMutationToast';
import { adminProductKey } from '../hooks/useAdminProduct';

/** All garment mutations for one product, each refreshing the product view. */
export function useGarmentActions(productId: number) {
  const invalidate = [adminProductKey(productId), ['admin', 'stats']];
  return {
    upload: useMutationToast((a: { file: File; colorHex: string; colorNameAr?: string }) => garmentsAdminApi.upload(productId, a.file, a.colorHex, a.colorNameAr), {
      success: 'تم رفع الصورة وتجهيز النسخة للعرض',
      invalidate,
    }),
    approve: useMutationToast((id: number) => garmentsAdminApi.approve(id), { success: 'تم الاعتماد، القطعة متاحة للتجربة الآن', invalidate }),
    reject: useMutationToast((id: number) => garmentsAdminApi.reject(id), { success: 'تم رفض صورة القطعة', invalidate }),
    remove: useMutationToast((id: number) => garmentsAdminApi.remove(id), { success: 'تم الحذف', invalidate }),
  };
}
