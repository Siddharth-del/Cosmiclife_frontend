import { SearchX } from 'lucide-react';
import { ButtonLink } from '@/components/common/Button';
import { EmptyState } from '@/components/common/Feedback';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return <EmptyState icon={SearchX} title="We couldn't find that page" text="The link may be old or mistyped." action={<ButtonLink to="/">Back to home</ButtonLink>} className="py-24" />;
}
