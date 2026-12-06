import { cn } from "@/lib/cn";

/** A photo-free retail campaign backdrop for when no live banner or category image is available. */
export function Backdrop({ tone = "dark", glow = "right", className }: { tone?: "dark" | "light"; glow?: "left" | "right" | "center"; className?: string }) {
  const spot = glow === "left" ? "22% 45%" : glow === "center" ? "50% 40%" : "78% 45%";
  const dark = tone === "dark";
  return (
    <div aria-hidden className={cn("absolute inset-0", dark ? "bg-espresso-deep" : "bg-sand", className)}
      style={{ backgroundImage: dark
        ? `radial-gradient(ellipse 48% 72% at ${spot}, rgba(255,63,108,0.62), transparent 72%), radial-gradient(ellipse 44% 70% at 24% 88%, rgba(111,28,215,0.82), transparent 70%), linear-gradient(115deg, #32105F 0%, #7022D5 42%, #C21DBE 72%, #FF3F9B 100%)`
        : `radial-gradient(ellipse 60% 70% at ${spot}, rgba(255,63,155,0.20), transparent 70%), linear-gradient(135deg, #FFFFFF 0%, #F5F5F6 100%)` }} />
  );
}
