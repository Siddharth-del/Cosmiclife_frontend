import { Link } from 'react-router-dom';
import { Undo2 } from 'lucide-react';
import { listReturnRequests } from '@/services/api/orders.api';
import { useAsync } from '@/hooks/useAsync';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { EmptyState, ErrorState, PageSpinner } from '@/components/common/Feedback';
import { HangTag } from '@/components/common/HangTag';
import { RETURN_STATUS_LABEL } from '@/features/orders/status';
import { formatDate, humanize } from '@/utils/format';

export default function ReturnsPage() {
  useDocumentTitle('Returns');
  const { data, error, loading, reload } = useAsync(listReturnRequests, []);
  if (loading && !data) return <PageSpinner />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data?.length) return <EmptyState icon={Undo2} title="No return or replacement requests" text="You can request one from a delivered order." action={<Link to="/account/orders" className="link text-base">View orders</Link>} />;

  return (
    <section aria-labelledby="ret">
      <h2 id="ret" className="mb-5 text-xl font-medium">Returns and replacements</h2>
      <ul className="space-y-4">
        {data.map((r) => (
          <li key={r.returnExchangeId} className="rounded-lg border border-line p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-base font-medium">{humanize(r.requestType)} {r.orderNumber && <span className="font-normal text-ink-mute">· order {r.orderNumber}</span>}</p>
              <HangTag tone={r.status === 'REJECTED' || r.status === 'CANCELLED' ? 'muted' : 'accent'}>{RETURN_STATUS_LABEL[r.status] ?? humanize(r.status)}</HangTag>
            </div>
            <p className="mt-2 text-base text-ink-soft">{r.description}</p>
            {r.adminNote && <p className="mt-2 text-sm text-ink-mute">Note from us: {r.adminNote}</p>}
            {r.requestedAt && <p className="mt-2 text-sm text-ink-mute">Requested {formatDate(r.requestedAt)}</p>}
            {r.orderId && <Link to={`/account/orders/${r.orderId}`} className="link mt-3 inline-block text-sm">View order</Link>}
          </li>
        ))}
      </ul>
    </section>
  );
}
