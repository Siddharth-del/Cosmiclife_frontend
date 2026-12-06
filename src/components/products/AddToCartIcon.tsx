
import { AnimatePresence, motion } from "framer-motion";
import { Check, ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { defaultVariant, useAddToCart } from "@/hooks/useAddToCart";
import { cn } from "@/lib/cn";
import type { Product, ProductVariant } from "@/types";

/**
 * Icon-only "add to bag" for product cards.
 * The tappable area is 44px; the visible circle is smaller.
 * Sold-out products show a disabled button.
 */
export function AddToCartIcon({
  product,
  variant,
  tone = "dark",
  className,
}: {
  product: Product;
  variant?: ProductVariant;
  tone?: "light" | "dark";
  className?: string;
}) {
  const v = variant ?? defaultVariant(product);
  const add = useAddToCart();

  const [state, setState] = useState<"idle" | "adding" | "added">("idle");

  const mounted = useRef<boolean>(true);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;

      if (timer.current !== null) {
        clearTimeout(timer.current);
      }
    };
  }, []);

  const light = tone === "light";

  const label = !v.inStock
    ? `${product.name} is sold out`
    : state === "added"
      ? `${product.name} added to your bag`
      : `Add ${product.name} to your bag`;

  const onClick = async () => {
    if (state !== "idle" || !v.inStock) return;

    setState("adding");

    const ok = await add(product, v, 1);

    if (!mounted.current) return;

    if (!ok) {
      setState("idle");
      return;
    }

    setState("added");

    timer.current = setTimeout(() => {
      if (mounted.current) {
        setState("idle");
      }
    }, 1600);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!v.inStock}
      aria-label={label}
      aria-busy={state === "adding"}
      className={cn(
        "group/add -mb-1.5 -mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center disabled:cursor-not-allowed",
        className
      )}
    >
      <span
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300",
          !v.inStock
            ? light
              ? "border-ivory/20 text-ivory/35"
              : "border-ink/15 text-ink/30"
            : state === "added"
              ? "border-espresso bg-espresso text-ivory"
              : light
                ? "border-ivory/50 text-ivory group-hover/add:bg-ivory group-hover/add:text-espresso"
                : "border-espresso/40 text-espresso group-hover/add:border-espresso group-hover/add:bg-espresso group-hover/add:text-ivory"
        )}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={state}
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex"
          >
            {state === "added" ? (
              <Check className="h-4 w-4" strokeWidth={1.6} />
            ) : (
              <ShoppingBag
                className={cn(
                  "h-4 w-4",
                  state === "adding" && "animate-pulse"
                )}
                strokeWidth={1.4}
              />
            )}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
