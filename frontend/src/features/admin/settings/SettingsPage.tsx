import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@/components/ui/Skeleton';
import { settingsAdminApi } from '@/services/admin/misc.admin.api';
import { SettingsForm } from './SettingsForm';

export default function SettingsPage() {
  const { data } = useQuery({ queryKey: ['admin', 'settings'], queryFn: settingsAdminApi.get });
  if (!data) return <Skeleton className="h-96" />;
  return <SettingsForm initial={data} />;
}
