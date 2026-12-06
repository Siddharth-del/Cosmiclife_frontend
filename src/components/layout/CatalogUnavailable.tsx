import { useRevalidator } from "react-router";
import { Button, ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { invalidateCatalog } from "@/lib/catalog";

export function CatalogUnavailable({ message, tone = "dark" }: { message?: string; tone?: "light" | "dark" }) {
  const revalidator = useRevalidator();
  const busy = revalidator.state === "loading";
  return (
    <EmptyState
      tone={tone}
      title="The collection is unavailable"
      body={`${message ?? "We couldn't load our products."} Please try again in a moment.`}
      action={
        <Button
          variant={tone === "light" ? "light" : "primary"}
          disabled={busy}
          onClick={() => {
            invalidateCatalog();
            void revalidator.revalidate();
          }}
        >
          {busy ? "Trying again" : "Try again"}
        </Button>
      }
    />
  );
}

export function CatalogEmpty({ tone = "dark" }: { tone?: "light" | "dark" }) {
  return (
    <EmptyState
      tone={tone}
      title="The collection is being prepared"
      body="Our products will appear here shortly. In the meantime, learn about the house."
      action={
        <ButtonLink href="/about" variant={tone === "light" ? "light" : "outline"} arrow>
          Our story
        </ButtonLink>
      }
    />
  );
}
