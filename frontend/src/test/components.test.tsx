import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProductCard } from '@/features/catalog/components/ProductCard';
import { CartSummary } from '@/features/cart/components/CartSummary';
import { ColorSelector } from '@/features/product/components/ColorSelector';
import { StockStatus } from '@/features/product/components/StockStatus';
import { TryOnError } from '@/features/tryon/components/TryOnError';
import { orderWhatsappLink } from '@/features/checkout/lib/whatsapp';
import { validateCheckout } from '@/features/checkout/lib/checkoutSchema';
import type { ProductCard as Card, Variant } from '@/types/catalog';
import { renderWithProviders } from './renderWithProviders';

const card: Card = {
  id: 1, slug: 'tee', nameAr: 'تيشيرت', basePrice: 59, compareAtPrice: 79, garmentType: 'top',
  isPublished: true, isFeatured: false, hasTryOn: true, coverUrl: '/x.webp', createdAt: '2026-01-01',
};

describe('storefront components', () => {
  it('ProductCard renders product details and hanger try-on button', () => {
    renderWithProviders(<ProductCard product={card} />);
    expect(screen.getByText('تيشيرت')).toBeInTheDocument();
    expect(screen.getByText(/59/)).toBeInTheDocument();
    expect(screen.getByText(/79/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'جرّب تيشيرت في غرفة القياس' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'جرّب تيشيرت بالكاميرا' })).not.toBeInTheDocument();
  });

  it('ProductCard hides try-on for products without approved garments', () => {
    renderWithProviders(<ProductCard product={{ ...card, hasTryOn: false }} />);
    expect(screen.queryByText('جرّبها')).not.toBeInTheDocument();
  });

  it('CartSummary previews shipping and the free-shipping threshold', () => {
    const first = renderWithProviders(<CartSummary subtotal={100} />);
    expect(screen.getByText('20 ₪')).toBeInTheDocument();
    expect(screen.getByText('120 ₪')).toBeInTheDocument();
    expect(screen.getByText(/شحن مجاني للطلبات فوق 300/)).toBeInTheDocument();
    first.unmount();
    renderWithProviders(<CartSummary subtotal={350} />);
    expect(screen.getByText('مجاني')).toBeInTheDocument();
  });

  it('ColorSelector marks colors that can be tried on and reports selection', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <ColorSelector colors={[{ colorHex: '#000000', colorNameAr: 'أسود', hasTryOn: true, sizes: ['M'] }, { colorHex: '#ffffff', colorNameAr: 'أبيض', hasTryOn: false, sizes: ['M'] }]} value="#000000" onChange={onChange} />,
    );
    expect(screen.getByRole('button', { name: 'أسود (متاح للتجربة)' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'أبيض' }));
    expect(onChange).toHaveBeenCalledWith('#ffffff');
  });

  it('StockStatus messages', () => {
    const v = (stockQty: number) => ({ id: 1, stockQty }) as Variant;
    const { rerender } = render(<StockStatus variant={null} />);
    expect(screen.getByText('اختر المقاس لمعرفة التوفر')).toBeInTheDocument();
    rerender(<StockStatus variant={v(0)} />);
    expect(screen.getByText('غير متوفر حالياً')).toBeInTheDocument();
    rerender(<StockStatus variant={v(2)} />);
    expect(screen.getByText(/متبقٍ 2/)).toBeInTheDocument();
  });
});

describe('try-on UI', () => {
  it('error state shows the Arabic message for disabled service', () => {
    renderWithProviders(<TryOnError code="disabled" onRetry={() => undefined} onClose={() => undefined} />);
    expect(screen.getByRole('alert')).toHaveTextContent('التجربة حاليًا متوقفّة');
  });
});

describe('checkout helpers', () => {
  it('validates the checkout form in Arabic', () => {
    const errors = validateCheckout({ customer_name: '', customer_phone: 'abc', city: 'x', address: '', payment_method: 'cod' });
    expect(errors.customer_name).toBe('الاسم مطلوب');
    expect(errors.customer_phone).toBe('رقم الهاتف غير صالح');
    expect(validateCheckout({ customer_name: 'سارة', customer_phone: '0591234567', city: 'غزة', address: 'شارع 1', payment_method: 'cod' })).toEqual({});
  });

  it('builds a WhatsApp order link with a prefilled summary', () => {
    const link = orderWhatsappLink('+970 599-000-000', {
      orderNumber: 'ORD-2026-000001', total: 120, currency: 'ILS', customerName: 'سارة', city: 'غزة', address: 'شارع 1',
      items: [{ productName: 'تيشيرت', color: 'أسود', size: 'M', qty: 2 }],
    } as never);
    expect(link).toMatch(/^https:\/\/wa\.me\/970599000000\?text=/);
    expect(decodeURIComponent(link!.split('text=')[1])).toContain('ORD-2026-000001');
  });
});
