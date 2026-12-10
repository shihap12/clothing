import { useEffect } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { setWesternDigits } from '@/lib/format';
import { hexToRgbTriplet } from '@/lib/hexToRgb';

/** Applies owner-controlled theme settings (accent color, digit style). */
export function useStoreTheme() {
  const { data } = useSettings();
  useEffect(() => {
    if (!data) return;
    const rgb = hexToRgbTriplet(data.accent_color);
    if (rgb) document.documentElement.style.setProperty('--accent', rgb);
    setWesternDigits(data.western_digits);
  }, [data]);
}
