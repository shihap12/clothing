import { useAuthStore } from '@/stores/authStore';

export const useIsOwner = () => useAuthStore((s) => s.user?.role === 'owner');
