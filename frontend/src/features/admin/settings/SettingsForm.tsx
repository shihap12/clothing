import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import { SETTINGS_KEY } from '@/hooks/useSettings';
import { settingsAdminApi } from '@/services/admin/misc.admin.api';
import type { AdminSettings } from '@/types/settings';
import { useIsOwner } from '../shared/useIsOwner';
import { useMutationToast } from '../shared/useMutationToast';
import { AiSection } from './sections/AiSection';
import { ContactSection } from './sections/ContactSection';
import { FitSection } from './sections/FitSection';
import { PagesSection } from './sections/PagesSection';
import { ShippingSection } from './sections/ShippingSection';
import { StoreSection } from './sections/StoreSection';

/** Owner edits everything; staff sees the settings read-only. */
export function SettingsForm({ initial }: { initial: AdminSettings }) {
  const isOwner = useIsOwner();
  const [s, setS] = useState<AdminSettings>(initial);
  const save = useMutationToast((v: AdminSettings) => settingsAdminApi.update(v), { success: 'تم حفظ الإعدادات', invalidate: [['admin', 'settings'], SETTINGS_KEY] });
  const set = (patch: Partial<AdminSettings>) => setS((prev) => ({ ...prev, ...patch }));
  const props = { s, set };
  return (
    <>
      <PageHeader
        title="الإعدادات"
        subtitle={isOwner ? undefined : 'عرض فقط — التعديل متاح لمالك المتجر'}
        actions={isOwner && <Button onClick={() => save.mutate(s)} loading={save.isPending}>حفظ التغييرات</Button>}
      />
      <fieldset disabled={!isOwner} className="space-y-6">
        <StoreSection {...props} />
        <ContactSection {...props} />
        <ShippingSection {...props} />
        <AiSection {...props} />
        <FitSection {...props} />
        <PagesSection {...props} />
      </fieldset>
    </>
  );
}
