import { Link, useNavigate } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { errorMessage } from '@/lib/apiError';
import { toast } from '@/stores/toastStore';
import { CartLineRow } from '../components/CartLineRow';
import { CartSummary } from '../components/CartSummary';
import { useCart } from '../hooks/useCart';

export default function CartPage() {
  const { cart, loading, setQty, remove } = useCart();
  const navigate = useNavigate();
  useDocumentTitle('السلة');
  const safe = (p: Promise<unknown>) => p.catch((e) => toast.error(errorMessage(e)));

  return (
    <PageContainer>
      <h1 className="mb-6 text-3xl font-extrabold">السلة</h1>
      {loading && <Skeleton className="h-40" />}
      {!loading && cart.items.length === 0 && (
        <EmptyState title="سلتك فارغة" description="تصفّح المنتجات وجرّبها في غرفة القياس." action={<Link to="/shop" className="font-bold text-accent">تسوّق الآن</Link>} />
      )}
      {cart.items.length > 0 && (
        <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
          <ul aria-label="محتويات السلة">
            {cart.items.map((line) => (
              <CartLineRow
                key={line.variantId}
                line={line}
                onQty={(qty) => safe(setQty({ variantId: line.variantId, qty }))}
                onRemove={() => safe(remove({ id: line.id, variantId: line.variantId }))}
              />
            ))}
          </ul>
          <CartSummary subtotal={cart.subtotal}>
            <Button block size="lg" onClick={() => navigate('/checkout')} disabled={cart.items.some((i) => !i.available)}>
              إتمام الطلب
            </Button>
          </CartSummary>
        </div>
      )}
    </PageContainer>
  );
}
