import { useState } from 'react';
import { Link } from 'react-router';
import { Price } from '@/components/ui/Price';
import { useFittingRoom } from '@/features/tryon/context/FittingRoomContext';
import type { ProductCard as Card } from '@/types/catalog';

export function ProductCard({ product }: { product: Card }) {
  const { tryProduct, activeProduct } = useFittingRoom();
  const [liked, setLiked] = useState(false);
  const isTrying = activeProduct?.id === product.id;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-[#1a1a1d] p-3 transition ${
        isTrying ? 'border-[#e87a3d] ring-1 ring-[#e87a3d]/40' : 'border-white/10 hover:border-white/20'
      }`}
    >
      {/* Clicking the product image dresses the Mannequin immediately instead of navigating away */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-[#121214]">
        <button
          type="button"
          onClick={() => void tryProduct(product)}
          aria-label={`عرض ${product.nameAr} على الملكان`}
          className="block h-full w-full cursor-pointer text-start focus:outline-none"
        >
          {product.coverUrl && (
            <img
              src={product.coverUrl}
              alt={product.nameAr}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          )}
        </button>

        {/* Top-start: Heart & Hanger (Fitting room trigger) */}
        <div className="absolute start-2.5 top-2.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => setLiked((v) => !v)}
            aria-label={liked ? `إزالة ${product.nameAr} من المفضلة` : `إضافة ${product.nameAr} للمفضلة`}
            aria-pressed={liked}
            className={`flex h-9 w-9 items-center justify-center rounded-full border border-white/15 backdrop-blur-xs transition ${
              liked ? 'bg-[#e87a3d] text-white' : 'bg-black/55 text-neutral-200 hover:bg-black/80'
            }`}
          >
            <svg viewBox="0 0 24 24" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
              <path d="M12 21s-7-4.35-9.33-8.36C.87 9.52 2.4 5.5 6.3 5.05c2.2-.25 4.25.85 5.7 2.55 1.45-1.7 3.5-2.8 5.7-2.55 3.9.45 5.43 4.47 3.63 7.59C19 16.65 12 21 12 21Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => void tryProduct(product)}
            title="جرّب القطعة في غرفة القياس"
            aria-label={`جرّب ${product.nameAr} في غرفة القياس`}
            className={`flex h-9 w-9 items-center justify-center rounded-full border border-white/15 backdrop-blur-xs transition ${
              isTrying ? 'bg-[#e87a3d] text-white' : 'bg-black/55 text-neutral-200 hover:bg-[#e87a3d] hover:text-white'
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
              <path d="M12 6a2 2 0 1 0-2-2c0 1.1.9 2 2 2Zm0 0v2.2l8.2 5.1A1.5 1.5 0 0 1 19.4 16H4.6a1.5 1.5 0 0 1-.8-2.7L12 8.2Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Top-end rating badge */}
        <div className="pointer-events-none absolute end-2.5 top-2.5 flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-bold text-amber-400 backdrop-blur-xs">
          <span>★</span>
          <span className="text-neutral-200">4.8</span>
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <button
          type="button"
          onClick={() => void tryProduct(product)}
          className="min-w-0 flex-1 text-start"
        >
          <h3 className="line-clamp-1 text-sm font-bold text-white">{product.nameAr}</h3>
          <Price value={product.basePrice} compareAt={product.compareAtPrice} className="mt-1 text-sm font-extrabold text-neutral-200" />
        </button>

        <Link
          to={`/product/${product.slug}`}
          title="تفاصيل المنتج والشراء"
          aria-label={`تفاصيل وشراء ${product.nameAr}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-[#232327] text-neutral-300 transition hover:border-[#e87a3d] hover:text-[#e87a3d]"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4" aria-hidden="true">
            <path d="M6 7h12l1 12H5L6 7Zm3 0V5a3 3 0 0 1 6 0v2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </article>
  );
}
