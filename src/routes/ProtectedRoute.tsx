import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/useAuth';
import { PageSpinner } from '@/components/common/Feedback';

export function ProtectedRoute() {
  const { user, status } = useAuth();
  const location = useLocation();
  if (status !== 'ready') return <PageSpinner />;
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return <Outlet />;
}
