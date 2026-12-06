import { ReturnsView } from "@/components/returns/ReturnsView";
import { usePageMeta } from "@/hooks/usePageMeta";

export default function ReturnsPage() {
  usePageMeta("Returns & exchanges", undefined, { noindex: true });
  return <ReturnsView />;
}
