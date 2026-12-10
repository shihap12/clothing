import { create } from 'zustand';
import type { User } from '@/types/user';

interface AuthState {
  accessToken: string | null;
  user: User | null;
  /** true once the initial silent refresh has finished. */
  ready: boolean;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  clear: () => void;
  setReady: () => void;
}

/** Access token lives only in memory; the refresh token is an httpOnly cookie. */
export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  ready: false,
  setSession: (accessToken, user) => set({ accessToken, user }),
  setUser: (user) => set({ user }),
  clear: () => set({ accessToken: null, user: null }),
  setReady: () => set({ ready: true }),
}));

export const isAdminRole = (u: User | null) => u?.role === 'owner' || u?.role === 'staff';
