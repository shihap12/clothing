import { useSearchParams } from 'react-router';

/** Safe post-login redirect target (same-origin paths only). */
export function useNextPath(fallback = '/') {
  const [params] = useSearchParams();
  const next = params.get('next');
  return next && next.startsWith('/') && !next.startsWith('//') ? next : fallback;
}
