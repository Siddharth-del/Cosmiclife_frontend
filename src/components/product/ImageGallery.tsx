import { useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff } from 'lucide-react';
import { cn } from '@/utils/cn';

export function ImageGallery({ images, alt }: { images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const [origin, setOrigin] = useState('50% 50%');
  const [zoom, setZoom] = useState(false);
  const count = images.length;
  const current = images[Math.min(index, Math.max(count - 1, 0))];
  const go = (d: number) => setIndex((i) => (i + d + count) % count);

  if (!count) {
    return (
      <div className="flex aspect-[4/5] items-center justify-center rounded-lg bg-raised text-ink-mute">
        <ImageOff size={32} strokeWidth={1.25} aria-hidden="true" />
        <span className="sr-only">No image available</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 md:flex-row-reverse" aria-roledescription="carousel" aria-label={`${alt} images`}>
      <div
        className="relative aspect-[4/5] flex-1 overflow-hidden rounded-lg bg-raised md:cursor-zoom-in"
        onMouseEnter={() => setZoom(true)}
        onMouseLeave={() => setZoom(false)}
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
        }}
      >
        <img
          src={current}
          alt={`${alt}, image ${index + 1} of ${count}`}
          decoding="async"
          style={{ transformOrigin: origin }}
          className={cn('h-full w-full object-cover transition-transform duration-300 ease-cosmic', zoom && 'md:scale-[1.8]')}
        />
        {count > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous image" className="absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-paper/95 text-ink shadow-card transition-colors duration-150 hover:text-copper">
              <ChevronLeft size={18} strokeWidth={1.5} />
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next image" className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-paper/95 text-ink shadow-card transition-colors duration-150 hover:text-copper">
              <ChevronRight size={18} strokeWidth={1.5} />
            </button>
          </>
        )}
      </div>
      {count > 1 && (
        <ul className="flex gap-2 overflow-x-auto md:w-[72px] md:flex-col md:overflow-visible" aria-label="Choose image">
          {images.map((src, i) => (
            <li key={src + i} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  'block h-[72px] w-[58px] overflow-hidden rounded-md border bg-raised transition-colors duration-150 md:h-[88px] md:w-[72px]',
                  i === index ? 'border-ink' : 'border-transparent hover:border-edge',
                )}
              >
                <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
