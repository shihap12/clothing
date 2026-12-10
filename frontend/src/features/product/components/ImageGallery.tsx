import { useState } from 'react';
import { cn } from '@/lib/cn';
import type { ProductImage } from '@/types/catalog';

export function ImageGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];
  return (
    <div className="space-y-3">
      <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-sand-100">
        {current && <img src={current.url} alt={current.altAr ?? name} className="h-full w-full object-cover" />}
      </div>
      {images.length > 1 && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="tablist" aria-label="صور المنتج">
          {images.map((img, i) => (
            <button
              key={img.id}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={`الصورة ${i + 1}`}
              onClick={() => setActive(i)}
              className={cn('h-20 w-16 shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2', i === active ? 'ring-accent' : 'ring-transparent')}
            >
              <img src={img.url} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
