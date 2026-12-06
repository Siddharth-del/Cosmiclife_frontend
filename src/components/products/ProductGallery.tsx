import Image from "@/components/ui/Image";
import { ProductPhoto } from "./ProductPhoto";
import { AnimatePresence, motion } from "framer-motion";
import { useRef, useState } from "react";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/cn";
import type { Product } from "@/types";

const SIZES = "(min-width: 1024px) 50vw, (min-width: 768px) 90vw, 100vw";

export function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const bg = "bg-sand";

  const many = product.images.length > 1;

  if (!product.images.length)
    return (
      <div className={cn("relative aspect-[4/5]", bg)}>
        <ProductPhoto alt={product.name} />
      </div>
    );

  const goTo = (i: number) => {
    setActive(i);
    const el = strip.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const onStripScroll = () => {
    const el = strip.current;
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div>
      <div className="relative md:hidden">
        <div ref={strip} onScroll={onStripScroll} className="no-scrollbar snap-x-mandatory flex overflow-x-auto" role="group" aria-label="Product images" tabIndex={0}>
          {product.images.map((img, i) => (
            <div key={img.src} className={cn("relative aspect-square w-full shrink-0 snap-center", bg)}>
              <Image src={img.src} alt={img.alt} fill priority={i === 0} sizes={SIZES} className="object-cover" />
            </div>
          ))}
        </div>
        {many && (
          <ul aria-label="Choose a product image" className="no-scrollbar flex gap-2 overflow-x-auto px-gutter py-2">
            {product.images.map((img, i) => (
              <li key={img.src} className="shrink-0">
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show image ${i + 1} of ${product.images.length}`}
                  aria-current={i === active ? "true" : undefined}
                  className={cn("relative block h-14 w-14 overflow-hidden bg-sand transition-opacity", i === active ? "ring-2 ring-espresso ring-offset-1 ring-offset-ivory" : "opacity-70 hover:opacity-100")}
                >
                  <Image src={img.src} alt="" fill sizes="56px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={cn("hidden gap-4 md:grid", many ? "md:grid-cols-[5rem_minmax(0,1fr)]" : "md:grid-cols-1")}>
        <div className={cn("flex flex-col gap-3", !many && "hidden")}>
          {product.images.map((img, i) => (
            <button key={img.src} type="button" onClick={() => setActive(i)} aria-label={`Show image ${i + 1} of ${product.images.length}`} aria-current={i === active ? "true" : undefined} className={cn("relative aspect-[4/5] overflow-hidden transition-opacity", bg, i === active ? "ring-1 ring-espresso ring-offset-2 ring-offset-ivory" : "opacity-60 hover:opacity-100")}>
              <Image src={img.src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
        <div
          className={cn("relative aspect-[4/5] cursor-zoom-in overflow-hidden", bg)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={active} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: EASE }}>
              <Image
                src={product.images[active].src}
                alt={product.images[active].alt}
                fill
                priority={active === 0}
                sizes={SIZES}
                className="object-cover transition-transform duration-500 ease-out"
                style={zoom ? { transform: "scale(1.6)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
