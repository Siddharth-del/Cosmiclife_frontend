import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface Props {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  action?: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}

export function SectionHeading({ eyebrow, title, intro, align = "left", tone = "dark", action, className, as: Tag = "h2" }: Props) {
  const center = align === "center";
  return (
    <div className={cn("flex flex-col gap-4 md:flex-row md:items-end md:justify-between", center && "md:flex-col md:items-center", className)}>
      <div className={cn("max-w-3xl", center && "mx-auto text-center")}>
        {eyebrow && (
          <p className={cn("eyebrow mb-3 flex items-center gap-3", tone === "light" ? "text-gold-soft" : "text-ink-muted", center && "justify-center")}>
            <span aria-hidden className={cn("h-px w-7", tone === "light" ? "bg-gold-soft/60" : "bg-ink-muted/40")} />
            {eyebrow}
          </p>
        )}
        <Tag className={cn("text-display-md font-semibold tracking-tight", tone === "light" ? "text-ivory" : "text-ink")}>{title}</Tag>
        {intro && <p className={cn("mt-3 max-w-prose text-sm leading-relaxed", tone === "light" ? "text-ivory/75" : "text-ink-muted", center && "mx-auto")}>{intro}</p>}
      </div>
      {action && <div className={cn("shrink-0", center && "md:mt-2")}>{action}</div>}
    </div>
  );
}
