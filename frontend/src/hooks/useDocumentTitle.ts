import { useEffect } from 'react';
import { useSettings } from './useSettings';

/** Sets the document title and description meta (basic SEO). */
export function useDocumentTitle(title?: string, description?: string) {
  const { data } = useSettings();
  useEffect(() => {
    const store = data?.store_name ?? 'المتجر';
    document.title = title ? `${title} | ${store}` : store;
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  }, [title, description, data?.store_name]);
}
