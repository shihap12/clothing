import { configureApiClient } from '@/lib/apiClient';
import { authApi } from '@/services/auth.api';
import { useAuthStore } from '@/stores/authStore';

let inflight: Promise<string | null> | null = null;

/** Single-flight refresh: concurrent 401s share one refresh request. */
export function refreshSession(): Promise<string | null> {
  if (!inflight) {
    inflight = authApi
      .refresh()
      .then((r) => {
        useAuthStore.getState().setSession(r.accessToken, r.user);
        return r.accessToken;
      })
      .catch(() => {
        useAuthStore.getState().clear();
        return null;
      })
      .finally(() => {
        inflight = null;
      });
  }
  return inflight;
}

export function initSession() {
  configureApiClient({ getToken: () => useAuthStore.getState().accessToken, refresh: refreshSession });
  // Only try a silent refresh if a CSRF cookie suggests a previous session.
  const hadSession = document.cookie.includes('csrf_token=');
  (hadSession ? refreshSession() : Promise.resolve(null)).finally(() => useAuthStore.getState().setReady());
}
