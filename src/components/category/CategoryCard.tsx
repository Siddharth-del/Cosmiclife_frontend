import { Backdrop } from "@/components/ui/Backdrop";
import Image from "@/components/ui/Image";
import Link from "@/components/ui/Link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Category } from "@/types";

/** Equal-size category tiles, following the compact image-and-caption cards in the supplied Myntra reference. */
export function CategoryCard({ category, className, sizes = "(min-width: 1280px) 16vw, (min-width: 768px) 30vw, 46vw" }: { category: Category; className?: string; sizes?: string }) {
  return (
    <Link
      href={category.href}
      aria-label={`Shop ${category.title}`}
      className={cn("group/cat relative flex aspect-[2/3] w-full flex-col overflow-hidden bg-gradient-to-br from-[#7022D5] via-[#C21DBE] to-[#FF3F9B] p-[3px] shadow-sm transition-shadow duration-300 hover:shadow-lg", className)}
    >
      <div className="relative min-h-0 flex-1 overflow-hidden bg-sand">
        {category.image ? (
          <Image src={category.image.src} alt={category.image.alt} fill sizes={sizes} className="object-cover transition-transform duration-500 ease-out group-hover/cat:scale-[1.04]" />
        ) : (
          <Backdrop tone="light" glow="center" />
        )}
      </div>
      <div className="flex min-h-[4.5rem] flex-col justify-center bg-gradient-to-r from-[#711BCB] via-[#B51CC5] to-[#F02B9D] px-2 py-2 text-center text-white sm:min-h-[5rem] sm:px-3">
        <h3 className="line-clamp-2 font-sans text-sm font-bold leading-tight sm:text-base">{category.title}</h3>
        <span className="mt-1 inline-flex items-center justify-center gap-1 text-[0.7rem] font-semibold sm:text-xs">
          Shop now <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover/cat:translate-x-1" strokeWidth={1.8} />
        </span>
      </div>
    </Link>
  );
}
