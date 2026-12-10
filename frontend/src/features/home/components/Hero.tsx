import { useRef } from 'react';
import { Link } from 'react-router';
import { useFittingRoom } from '@/features/tryon/context/FittingRoomContext';

export function Hero() {
  const fileRef = useRef<HTMLInputElement>(null);
  const { selectedMannequin, uploadedPreviewUrl, resultUrl, activeProduct, setUploadedPhoto } = useFittingRoom();

  return (
    <section className="border-b border-white/10 bg-gradient-to-b from-[#18181b] to-[#111113]">
      <div className="container grid items-center gap-8 py-8 md:grid-cols-2 md:py-12">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#232327] px-3 py-1 text-xs font-bold text-[#e87a3d]">
            غرفة قياس ذكية + كاش فوري
          </span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white md:text-5xl">
            جرّب إطلالتك قبل الشراء
          </h1>
          <p className="mt-3 max-w-md text-base text-neutral-400">
            اضغط على أي قطعة أو أضف أكثر من قطعة ليلبسها الملكان فوق بعضها، أو ارفع صورتك من جهازك.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setUploadedPhoto(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#e87a3d] px-5 text-sm font-bold text-white transition hover:brightness-110"
            >
              ارفع صورتك الآن
            </button>
            <Link
              to="/shop"
              className="inline-flex h-11 items-center rounded-xl border border-white/15 bg-[#1a1a1d] px-5 text-sm font-bold text-white transition hover:border-white/30"
            >
              تسوّق كل المنتجات
            </Link>
          </div>
        </div>

        <div className="relative mx-auto aspect-[3/4] w-full max-w-xs overflow-hidden rounded-2xl border border-white/10 bg-[#18181b] shadow-2xl">
          <img
            src={resultUrl || uploadedPreviewUrl || selectedMannequin.imageUrl}
            alt={activeProduct ? activeProduct.nameAr : selectedMannequin.label}
            className="h-full w-full object-cover object-top"
          />
          <div className="absolute inset-x-3 bottom-3 rounded-xl border border-white/10 bg-black/70 px-3 py-2 text-center text-xs font-bold text-neutral-200 backdrop-blur-xs">
            {activeProduct ? activeProduct.nameAr : uploadedPreviewUrl ? 'صورتك جاهزة' : selectedMannequin.label}
          </div>
        </div>
      </div>
    </section>
  );
}
