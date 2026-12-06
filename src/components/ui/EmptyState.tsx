import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function EmptyState({ title, body, action, tone = "dark", className }: { title: string; body?: ReactNode; action?: ReactNode; tone?: "dark" | "light"; className?: string }) {
  return (
    <div className={cn("mx-auto flex max-w-md flex-col items-center px-4 py-14 text-center", className)}>
      <svg aria-hidden viewBox="0 0 64 64" className={cn("mb-6 h-14 w-14", tone === "light" ? "text-gold-soft/70" : "text-gold-deep/70")} fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22h40l-3 32H15L12 22z" />
        <path d="M22 22v-4a10 10 0 0 1 20 0v4" />
      </svg>
      <h2 className={cn("font-display text-3xl uppercase", tone === "light" ? "text-ivory" : "text-ink")}>{title}</h2>
      {body && <p className={cn("mt-3 text-[0.92rem]", tone === "light" ? "text-ivory/65" : "text-ink-muted")}>{body}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}
