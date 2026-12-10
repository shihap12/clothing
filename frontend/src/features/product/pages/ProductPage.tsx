import { Link, useParams, useSearchParams } from 'react-router';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Price } from '@/components/ui/Price';
import { Skeleton } from '@/components/ui/Skeleton';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { ColorSelector } from '../components/ColorSelector';
import { ImageGallery } from '../components/ImageGallery';
import { SizeSelector } from '../components/SizeSelector';
import { StickyAddToCart } from '../components/StickyAddToCart';
import { StockStatus } from '../components/StockStatus';
import { TryOnButton } from '../components/TryOnButton';
import { useAddToCart } from '../hooks/useAddToCart';
import { useProduct } from '../hooks/useProduct';
import { useVariantSelection } from '../hooks/useVariantSelection';
import { useTryOnStatus } from '@/features/tryon/hooks/useTryOnStatus';

export default function ProductPage() {
  const { slug = '' } = useParams();
  const [params] = useSearchParams();
  const { data: product, isLoading, isError } = useProduct(slug);
  const sel = useVariantSelection(product, params.get('color'));
  const tryOnStatus = useTryOnStatus();
  const { addVariant, pending } = useAddToCart();
  useDocumentTitle(product?.nameAr, product?.descriptionAr ?? undefined);

  if (isLoading) {
    return (
      <PageContainer className="grid gap-8 md:grid-cols-2">
        <Skeleton className="aspect-[4/5]" />
        <div className="space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
          <Skeleton className="h-24" />
        </div>
      </PageContainer>
    );
  }
  if (isError || !product) {
    return (
      <PageContainer>
        <EmptyState title="المنتج غير موجود" action={<Link to="/shop" className="font-bold text-accent">العودة للمتجر</Link>} />
      </PageContainer>
    );
  }

  const outOfStock = sel.variant ? sel.variant.stockQty <= 0 : false;
  const canTryOnSelectedColor = Boolean(
    sel.color && sel.colorOption?.hasTryOn && tryOnStatus.data?.enabled && (tryOnStatus.data?.remainingBudgetUsd ?? 1) > 0,
  );
  return (
    <PageContainer className="pb-28 md:pb-10">
      <nav aria-label="مسار التصفح" className="mb-4 text-sm text-ink-muted">
        <Link to="/shop">المنتجات</Link>
        {product.category && (
          <>
            {' / '}
            <Link to={`/shop?category=${product.category.slug}`}>{product.category.nameAr}</Link>
          </>
        )}
      </nav>
      <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
        <ImageGallery images={product.images} name={product.nameAr} />
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold">{product.nameAr}</h1>
            <Price value={sel.price} compareAt={product.compareAtPrice} className="mt-2 text-2xl" />
          </div>
          {canTryOnSelectedColor && (
            <div className="rounded-2xl bg-accent-soft p-4">
              <p className="mb-3 text-sm font-medium text-neutral-300">ارفع صورتك أو استخدم الملكان وجرّب القطعة بالذكاء الاصطناعي — بدون حفظ أي صورة.</p>
              <TryOnButton slug={product.slug} color={sel.color!} size={sel.size} className="w-full" />
            </div>
          )}
          <ColorSelector colors={product.colors} value={sel.color} onChange={sel.selectColor} />
          <SizeSelector variants={sel.sizesForColor} value={sel.size} onChange={sel.selectSize} />
          <StockStatus variant={sel.variant} />
          <Button size="lg" block className="hidden md:inline-flex" loading={pending} disabled={outOfStock} onClick={() => addVariant(sel.variant)}>
            أضف إلى السلة
          </Button>
          {product.descriptionAr && (
            <section aria-label="الوصف">
              <h2 className="mb-2 font-bold">الوصف</h2>
              <p className="whitespace-pre-line leading-relaxed text-ink-soft">{product.descriptionAr}</p>
            </section>
          )}
        </div>
      </div>
      <StickyAddToCart
        price={sel.price}
        pending={pending}
        disabled={outOfStock}
        onAdd={() => addVariant(sel.variant)}
        tryOn={canTryOnSelectedColor ? <TryOnButton slug={product.slug} color={sel.color!} size={sel.size} className="h-11 px-4 text-base" /> : undefined}
      />
    </PageContainer>
  );
}
