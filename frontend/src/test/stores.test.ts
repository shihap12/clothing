import { beforeEach, describe, expect, it } from 'vitest';
import { hexToRgbTriplet } from '@/lib/hexToRgb';
import { formatMoney, setWesternDigits } from '@/lib/format';
import { useGuestCart } from '@/stores/guestCartStore';
import { useToastStore } from '@/stores/toastStore';

describe('guest cart store', () => {
  beforeEach(() => useGuestCart.getState().clear());

  it('adds, merges quantities, caps at 20 and removes', () => {
    const s = useGuestCart.getState();
    s.add(1, 2);
    s.add(1, 3);
    s.add(2, 50);
    expect(useGuestCart.getState().lines).toEqual([{ variantId: 1, qty: 5 }, { variantId: 2, qty: 20 }]);
    useGuestCart.getState().setQty(1, 0);
    expect(useGuestCart.getState().lines).toEqual([{ variantId: 2, qty: 20 }]);
    useGuestCart.getState().remove(2);
    expect(useGuestCart.getState().lines).toEqual([]);
  });

  it('persists to localStorage', () => {
    useGuestCart.getState().add(7, 1);
    expect(localStorage.getItem('guest_cart')).toContain('"variantId":7');
  });
});

describe('toasts and formatting', () => {
  it('keeps at most 4 toasts', () => {
    for (let i = 0; i < 6; i++) useToastStore.getState().push('info', `m${i}`);
    expect(useToastStore.getState().toasts).toHaveLength(4);
  });

  it('formats money with western or Arabic-Indic digits', () => {
    setWesternDigits(true);
    expect(formatMoney(59, 'ILS')).toBe('59 ₪');
    setWesternDigits(false);
    expect(formatMoney(59, 'ILS')).toBe('٥٩ ₪');
    setWesternDigits(true);
  });

  it('converts the accent color for CSS variables', () => {
    expect(hexToRgbTriplet('#b4532a')).toBe('180 83 42');
    expect(hexToRgbTriplet('nope')).toBeNull();
  });
});
