import { cn } from "@/lib/cn";

/**
 * A photo-free backdrop for hero, banner and card areas: a warm espresso gradient with a soft gold glow.
 * It fills its (relatively positioned) parent. Use it wherever an image is optional.
 */
export function Backdrop({ tone = "dark", glow = "right", className }: { tone?: "dark" | "light"; glow?: "left" | "right" | "center"; className?: string }) {
  const spot = glow === "left" ? "22% 45%" : glow === "center" ? "50% 40%" : "78% 45%";
  const dark = tone === "dark";
  return (
    <div
      aria-hidden
      className={cn("absolute inset-0", dark ? "bg-espresso-deep" : "bg-sand", className)}
      style={{
        backgroundImage: dark
          ? `radial-gradient(ellipse 60% 70% at ${spot}, rgba(255,63,108,0.30), transparent 70%), linear-gradient(135deg, #3E4259 0%, #282C3F 45%, #1B1E2E 100%)`
          : `radial-gradient(ellipse 60% 70% at ${spot}, rgba(255,255,255,0.7), transparent 70%), linear-gradient(135deg, #FFFFFF 0%, #F5F5F6 100%)`,
      }}
    />
  );
}
