import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { authApi } from '@/services/auth.api';
import { useAuthStore } from '@/stores/authStore';
import { useMergeGuestCart } from '@/features/cart/hooks/useMergeGuestCart';

export function useAuthActions() {
  const setSession = useAuthStore((s) => s.setSession);
  const clear = useAuthStore((s) => s.clear);
  const qc = useQueryClient();
  const mergeGuestCart = useMergeGuestCart();

  const login = useCallback(
    async (email: string, password: string) => {
      const r = await authApi.login(email, password);
      setSession(r.accessToken, r.user);
      await mergeGuestCart();
      return r.user;
    },
    [setSession, mergeGuestCart],
  );

  const register = useCallback(
    async (data: { name: string; email: string; phone?: string; password: string }) => {
      const r = await authApi.register(data);
      setSession(r.accessToken, r.user);
      await mergeGuestCart();
      return r.user;
    },
    [setSession, mergeGuestCart],
  );

  const logout = useCallback(async () => {
    await authApi.logout().catch(() => undefined);
    clear();
    qc.clear();
  }, [clear, qc]);

  return { login, register, logout };
}
