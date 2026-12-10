import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { catalogApi } from '@/services/catalog.api';
import { tryonApi } from '@/services/tryon.api';
import type { ProductCard } from '@/types/catalog';
import { MANNEQUIN_PRESETS, useFittingRoom } from '../context/FittingRoomContext';
import { useTryOnStatus } from '../hooks/useTryOnStatus';

export function TryOnPage() {
  const { slug } = useParams();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { uploadedFile, uploadedPreviewUrl, selectedMannequin, setUploadedPhoto, setMannequinId } = useFittingRoom();
  const { data: status } = useTryOnStatus();

  const { data: product, isLoading: loadingProduct } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => catalogApi.product(slug!),
    enabled: Boolean(slug),
  });

  const { data: catalogData } = useQuery({
    queryKey: ['catalog', 'tryon-picker'],
    queryFn: () => catalogApi.products({}),
  });

  const [selectedProductId, setSelectedProductId] = useState<number | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [picks, setPicks] = useState<number[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (product?.id) {
      setSelectedProductId(product.id);
    }
  }, [product?.id]);

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const activeProduct: ProductCard | null =
    catalogData?.items.find((p) => p.id === selectedProductId) ??
    (product
      ? {
          id: product.id,
          slug: product.slug,
          nameAr: product.nameAr,
          basePrice: product.basePrice,
          compareAtPrice: product.compareAtPrice,
          garmentType: product.garmentType,
          isPublished: product.isPublished,
          isFeatured: product.isFeatured,
          hasTryOn: product.hasTryOn,
          coverUrl: product.coverUrl,
          createdAt: product.createdAt,
        }
      : catalogData?.items[0] ?? null);

  const handleGenerate = async (targetProductId?: number) => {
    const pid = targetProductId ?? activeProduct?.id;
    if (!pid) return;
    setError(null);
    setIsGenerating(true);
    try {
      const alreadyPicked = picks.includes(pid);
      const nextPicks = alreadyPicked ? picks : [...picks, pid];
      const layerOnTop = !alreadyPicked && picks.length > 0 && Boolean(resultBlob);
      let personBlob: File | Blob | null = layerOnTop ? resultBlob : uploadedFile;
      if (!personBlob) {
        const res = await fetch(selectedMannequin.imageUrl);
        if (!res.ok) throw new Error('تعذر تحميل صورة الملكان');
        personBlob = await res.blob();
      }
      const generated = await tryonApi.generateImage(pid, personBlob, {
        mannequinId: uploadedFile ? undefined : selectedMannequin.id,
        comboKey: uploadedFile ? undefined : nextPicks.join(','),
        layerOnTop,
      });
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      setResultUrl(generated.url);
      setResultBlob(generated.blob);
      setPicks(nextPicks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'تعذر توليد صورة التجربة');
    } finally {
      setIsGenerating(false);
    }
  };

  if (loadingProduct && slug) {
    return (
      <div className="container flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">غرفة القياس الافتراضية</h1>
          <p className="mt-1 text-sm text-neutral-400">
            اختر أكثر من قطعة لتُلبَس فوق بعضها، والنتائج تُحفظ بالكاش للتبديل الفوري.
          </p>
        </div>
        {status && (
          <div className="rounded-xl border border-white/10 bg-[#18181b] px-4 py-2 text-xs text-neutral-300">
            {status.enabled ? <span>الخدمة متاحة</span> : <span className="text-amber-400">الخدمة غير مفعّلة</span>}
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="relative flex min-h-[500px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#18181b] p-4">
            {isGenerating && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/75 backdrop-blur-xs">
                <Spinner />
                <p className="text-sm font-bold text-white">جاري تجهيز إطلالتك بالذكاء الاصطناعي...</p>
              </div>
            )}

            <img
              src={resultUrl || uploadedPreviewUrl || selectedMannequin.imageUrl}
              alt={resultUrl ? 'نتيجة التجربة' : uploadedPreviewUrl ? 'صورتك' : selectedMannequin.label}
              className="max-h-[540px] w-auto rounded-xl object-contain"
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setUploadedPhoto(file);
                  setResultUrl(null);
                  setResultBlob(null);
                  setPicks([]);
                }
                e.target.value = '';
              }}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                {uploadedFile ? 'تغيير الصورة' : 'رفع صورتي'}
              </Button>
              {uploadedFile && (
                <Button variant="secondary" onClick={() => { setUploadedPhoto(null); setResultUrl(null); setResultBlob(null); setPicks([]); }}>
                  استخدام الملكان
                </Button>
              )}
              {resultUrl && (
                <Button variant="secondary" onClick={() => { setResultUrl(null); setResultBlob(null); setPicks([]); }}>
                  ابدأ من جديد
                </Button>
              )}
            </div>

            <Button disabled={isGenerating || !activeProduct} onClick={() => handleGenerate()}>
              جرّب القطعة الآن
            </Button>
          </div>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-white/10 bg-[#18181b] p-5">
            <h2 className="text-sm font-bold text-white">تغيير الملكان</h2>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {MANNEQUIN_PRESETS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => { setMannequinId(m.id); setResultUrl(null); setResultBlob(null); setPicks([]); }}
                  className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 text-xs font-bold transition ${
                    selectedMannequin.id === m.id && !uploadedFile
                      ? 'border-[#e87a3d] bg-[#e87a3d]/10 text-[#e87a3d]'
                      : 'border-white/10 text-neutral-300 hover:border-white/25'
                  }`}
                >
                  <img src={m.imageUrl} alt={m.label} className="h-16 w-12 rounded-lg object-cover object-top" />
                  <span>{m.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#18181b] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">اختر قطعة الملابس</h2>
              <Link to="/shop" className="text-xs font-bold text-[#e87a3d] hover:underline">
                عرض كل المنتجات
              </Link>
            </div>

            <div className="mt-3 grid max-h-[360px] grid-cols-2 gap-3 overflow-y-auto pe-1">
              {(catalogData?.items ?? []).map((item) => {
                const isSelected = activeProduct?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedProductId(item.id);
                      void handleGenerate(item.id);
                    }}
                    className={`flex flex-col overflow-hidden rounded-xl border bg-[#121214] text-start transition ${
                      isSelected ? 'border-[#e87a3d] ring-2 ring-[#e87a3d]/30' : 'border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="aspect-[4/5] w-full bg-[#18181b]">
                      {item.coverUrl && (
                        <img src={item.coverUrl} alt={item.nameAr} className="h-full w-full object-cover" />
                      )}
                    </div>
                    <div className="p-2">
                      <p className="truncate text-xs font-bold text-white">{item.nameAr}</p>
                      <p className="mt-0.5 text-xs text-neutral-400">{item.basePrice} ₪</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TryOnPage;
