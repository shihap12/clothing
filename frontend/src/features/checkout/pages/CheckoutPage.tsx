import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { CartSummary } from '@/features/cart/components/CartSummary';
import { useCart } from '@/features/cart/hooks/useCart';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useSettings } from '@/hooks/useSettings';
import { errorMessage } from '@/lib/apiError';
import { useAuthStore } from '@/stores/authStore';
import { toast } from '@/stores/toastStore';
import { CheckoutFields } from '../components/CheckoutFields';
import { PaymentMethods } from '../components/PaymentMethods';
import { usePlaceOrder } from '../hooks/usePlaceOrder';
import { validateCheckout, type CheckoutForm } from '../lib/checkoutSchema';

export default function CheckoutPage() {
  const user = useAuthStore((s) => s.user);
  const { cart, loading } = useCart();
  const { data: settings } = useSettings();
  const place = usePlaceOrder();
  const navigate = useNavigate();
  const [values, setValues] = useState<CheckoutForm>({ customer_name: user?.name ?? '', customer_phone: user?.phone ?? '', city: '', address: '', notes: '', payment_method: 'cod' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  useDocumentTitle('إتمام الطلب');

  if (!loading && cart.items.length === 0 && !place.isSuccess) return <Navigate to="/cart" replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const errs = validateCheckout(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    try {
      const { order, redirectUrl } = await place.mutateAsync({ ...values, items: cart.items.map((i) => ({ variantId: i.variantId, qty: i.qty })) });
      if (redirectUrl) window.location.assign(redirectUrl);
      else navigate(`/order/${order.id}/confirmation`, { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <PageContainer>
      <h1 className="mb-6 text-3xl font-extrabold">إتمام الطلب</h1>
      <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-8">
          <CheckoutFields values={values} errors={errors} onChange={(p) => setValues((v) => ({ ...v, ...p }))} />
          <PaymentMethods value={values.payment_method} onChange={(payment_method) => setValues((v) => ({ ...v, payment_method }))} settings={settings} />
        </div>
        <CartSummary subtotal={cart.subtotal}>
          <Button type="submit" block size="lg" loading={place.isPending}>
            تأكيد الطلب
          </Button>
          <p className="text-xs text-ink-muted">يتم احتساب الأسعار والتوفر النهائي عند تأكيد الطلب.</p>
        </CartSummary>
      </form>
    </PageContainer>
  );
}
