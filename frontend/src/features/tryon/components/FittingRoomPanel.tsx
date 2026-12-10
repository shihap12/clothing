import { useRef } from 'react';
import { Link } from 'react-router';
import { Spinner } from '@/components/ui/Spinner';
import { MANNEQUIN_PRESETS, useFittingRoom } from '../context/FittingRoomContext';

export function FittingRoomPanel() {
  const fileRef = useRef<HTMLInputElement>(null);
  const {
    uploadedFile,
    uploadedPreviewUrl,
    selectedMannequin,
    picks,
    activeProduct,
    resultUrl,
    isGenerating,
    error,
    setUploadedPhoto,
    setMannequinId,
    closePanel,
    tryProduct,
    startOver,
  } = useFittingRoom();

  const previewSrc = resultUrl || uploadedPreviewUrl || selectedMannequin.imageUrl;

  return (
    <aside className="rounded-2xl border border-white/10 bg-[#18181b] p-4 text-neutral-100 shadow-2xl">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-white">غرفة القياس</h2>
          <p className="mt-0.5 text-xs text-neutral-400">اضغط على أي قطعة لتظهر على الملكان فورًا</p>
        </div>
        <button
          type="button"
          onClick={closePanel}
          aria-label="إغلاق غرفة القياس"
          className="rounded-lg p-1 text-neutral-400 transition hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>

      {/* Main Photorealistic Mannequin / Uploaded Photo / AI Layered Result */}
      <div className="relative mt-3 aspect-[3/4] w-full overflow-hidden rounded-xl border border-white/10 bg-[#111113]">
        <img
          src={previewSrc}
          alt={activeProduct ? `معاينة ${activeProduct.nameAr}` : selectedMannequin.label}
          className="h-full w-full object-cover object-top"
        />

        {isGenerating && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/75 backdrop-blur-xs">
            <Spinner />
            <p className="text-xs font-bold text-white">جاري تلبيس القطعة بالذكاء الاصطناعي...</p>
          </div>
        )}

        {activeProduct && !isGenerating && (
          <div className="absolute inset-x-2 bottom-2 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/75 px-3 py-1.5 text-xs backdrop-blur-xs">
            <p className="truncate font-bold text-white">{activeProduct.nameAr}</p>
            <Link to={`/product/${activeProduct.slug}`} className="shrink-0 font-bold text-[#e87a3d] hover:underline">
              اطلب
            </Link>
          </div>
        )}
      </div>

      {/* Upload + Mannequin switcher */}
      <div className="mt-3 flex items-center gap-2">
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
          className="flex-1 rounded-xl border border-white/15 bg-[#232327] px-3 py-2 text-xs font-bold text-white transition hover:border-[#e87a3d] hover:text-[#e87a3d]"
        >
          {uploadedFile ? 'تغيير صورتي' : 'رفع صورتي'}
        </button>
        {uploadedFile && (
          <button
            type="button"
            onClick={() => setUploadedPhoto(null)}
            className="rounded-xl border border-white/15 bg-[#232327] px-3 py-2 text-xs font-bold text-neutral-300 transition hover:bg-white/10"
          >
            استخدام الملكان
          </button>
        )}
      </div>

      {/* Mannequin Tone Selector */}
      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#121214] px-3 py-2">
        <span className="text-xs font-bold text-neutral-300">الملكان</span>
        <div className="flex items-center gap-1.5">
          {MANNEQUIN_PRESETS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMannequinId(m.id)}
              title={m.label}
              aria-label={m.label}
              className={`h-6 w-6 rounded-full border-2 transition ${
                selectedMannequin.id === m.id && !uploadedFile
                  ? 'scale-110 border-[#e87a3d]'
                  : 'border-white/20 opacity-80 hover:opacity-100'
              }`}
              style={{ backgroundColor: m.skinTone }}
            />
          ))}
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      {/* Your picks */}
      <div className="mt-4 border-t border-white/10 pt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-neutral-300">اختياراتك</span>
          <span className="text-neutral-500">{picks.length} قطع</span>
        </div>

        {picks.length > 0 ? (
          <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
            {picks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => void tryProduct(item)}
                title={item.nameAr}
                className={`h-14 w-12 shrink-0 overflow-hidden rounded-lg border transition ${
                  activeProduct?.id === item.id ? 'border-[#e87a3d]' : 'border-white/10 opacity-75 hover:opacity-100'
                }`}
              >
                {item.coverUrl && <img src={item.coverUrl} alt={item.nameAr} className="h-full w-full object-cover" />}
              </button>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-neutral-500">أضف قطعة أخرى وستُلبَس فوق الحالية.</p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-[11px] text-neutral-400">مدعوم بالكاش + OpenAI</span>
          <button
            type="button"
            onClick={startOver}
            className="text-xs font-bold text-neutral-300 transition hover:text-[#e87a3d]"
          >
            ابدأ من جديد ↺
          </button>
        </div>
      </div>
    </aside>
  );
}
