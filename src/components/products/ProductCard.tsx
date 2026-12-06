import Image from "@/components/ui/Image";
import { ProductPhoto } from "./ProductPhoto";
import Link from "@/components/ui/Link";
import { Eye, Plus } from "lucide-react";
import { defaultVariant, useAddToCart } from "@/hooks/useAddToCart";
import { cn } from "@/lib/cn";
import { useUI } from "@/store/ui";
import { Price } from "@/components/ui/Price";
import { AddToCartIcon } from "./AddToCartIcon";
import { ProductBadges } from "./ProductBadges";
import { WishlistButton } from "./WishlistButton";
import { productKind } from "@/lib/scent";
import type { Product } from "@/types";

interface Props {
  product: Product;
  tone?: "light" | "dark";
  sizes?: string;
  priority?: boolean;
  className?: string;
}

export function ProductCard({ product, tone = "dark", sizes = "(min-width: 1280px) 18vw, (min-width: 768px) 24vw, 42vw", priority, className }: Props) {
  const v = defaultVariant(product);
  const openQuickView = useUI((s) => s.openQuickView);
  const add = useAddToCart();
  const light = tone === "light";
  const allSoldOut = product.variants.every((x) => !x.inStock);
  const [img1, img2] = product.images;

  return (
    <article className={cn("group/card relative flex flex-col", className)}>
      <div className="relative aspect-[1/1.12] overflow-hidden bg-sand">
        <Link href={`/products/${product.slug}`} aria-label={product.name} className="absolute inset-0">
          <ProductPhoto
            src={img1?.src}
            alt={img1?.alt ?? product.name}
            sizes={sizes}
            priority={priority}
            className="transition-transform duration-500 ease-out group-hover/card:scale-[1.025]"
          />
          {img2 && (
            <Image
              src={img2.src}
              alt=""
              fill
              sizes={sizes}
              className="hidden object-cover opacity-0 transition-opacity duration-300 [@media(hover:hover)]:block group-hover/card:opacity-100"
            />
          )}
        </Link>

        <ProductBadges badges={product.badges} soldOut={allSoldOut} className="pointer-events-none absolute left-2 top-2 [&>span]:px-2 [&>span]:py-1" />
        <WishlistButton product={product} className="absolute right-0 top-0" />

        <div className="absolute inset-x-2 bottom-2 hidden grid-cols-2 gap-2 opacity-0 transition-opacity duration-200 [@media(hover:hover)]:grid group-hover/card:opacity-100 group-focus-within/card:opacity-100">
          <button type="button" onClick={() => openQuickView(product)} className="flex h-10 items-center justify-center gap-2 bg-white text-xs font-medium text-ink shadow-sm transition-colors hover:bg-sand">
            <Eye className="h-4 w-4" strokeWidth={1.6} /> Quick view
          </button>
          <button type="button" disabled={!v.inStock} onClick={() => add(product, v)} className="flex h-10 items-center justify-center gap-2 bg-espresso text-xs font-medium text-white shadow-sm transition-colors hover:bg-espresso-soft disabled:opacity-50">
            <Plus className="h-4 w-4" strokeWidth={1.6} /> Quick add
          </button>
        </div>

        <button type="button" onClick={() => openQuickView(product)} aria-label={`Quick view ${product.name}`} className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center [@media(hover:hover)]:hidden">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-espresso shadow-sm">
            <Eye className="h-4 w-4" strokeWidth={1.6} />
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col pt-3">
        <h3 className={cn("line-clamp-2 font-sans text-sm font-semibold leading-snug", light ? "text-ivory" : "text-ink")}>
          <Link href={`/products/${product.slug}`} className="link-underline">{product.name}</Link>
        </h3>
        <p className={cn("mt-1 line-clamp-1 text-xs", light ? "text-ivory/70" : "text-ink-muted")}>
          {[product.family || product.productTypeName, productKind(product), v.size].filter(Boolean).join(" · ")}
        </p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <Price price={v.price} compareAt={v.compareAt} size="sm" tone={light ? "light" : "dark"} className="min-w-0" />
          <AddToCartIcon product={product} variant={v} tone={tone} />
        </div>
      </div>
    </article>
  );
}
