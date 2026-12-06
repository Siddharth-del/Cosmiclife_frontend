import { Backdrop } from "@/components/ui/Backdrop";
import Image from "@/components/ui/Image";
import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Category } from "@/types";

export function CategoryCard({ category, className, sizes = "(min-width: 1024px) 33vw, 80vw" }: { category: Category; className?: string; sizes?: string }) {
  return (
    <Link href={category.href} className={cn("group/cat relative block overflow-hidden bg-gradient-to-br from-[#7022D5] via-[#C21DBE] to-[#FF3F9B] p-[3px] shadow-sm transition-shadow duration-300 hover:shadow-lg", className)}>
      <div className="relative h-full w-full overflow-hidden bg-sand">
        {category.image ? (
          <Image src={category.image.src} alt={category.image.alt} fill sizes={sizes} className="object-cover transition-transform duration-500 ease-out group-hover/cat:scale-[1.04]" />
        ) : (
          <Backdrop tone="light" glow="center" />
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-r from-[#711BCB]/95 via-[#B51CC5]/95 to-[#F02B9D]/95 px-4 py-4 text-white sm:px-5 md:py-5">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h3 className="truncate font-sans text-lg font-bold leading-tight sm:text-xl md:text-2xl">{category.title}</h3>
              {category.description && <p className="mt-1 line-clamp-2 text-xs leading-snug text-white/90 sm:text-sm">{category.description}</p>}
              <span className="mt-2 inline-flex items-center gap-2 text-xs font-semibold sm:text-sm">
                Shop now <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover/cat:translate-x-1" strokeWidth={1.8} />
              </span>
            </div>
            <span aria-hidden className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/35">
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
