import { useEffect } from 'react';
import { AppRoutes } from '@/routes/AppRoutes';
import { setUnauthorizedHandler } from '@/services/api/client';
import { useAuth } from '@/features/auth/useAuth';
import { useCart } from '@/features/cart/useCart';

export default function App() {
  const user = useAuth((s) => s.user);
  const init = useAuth((s) => s.init);
  const expire = useAuth((s) => s.expire);
  const loadCart = useCart((s) => s.load);

  // Ask the backend whether our HttpOnly cookie is still a valid session.
  useEffect(() => {
    void init();
  }, [init]);

  // If any call comes back 401, the cookie is gone: drop local session state.
  useEffect(() => {
    setUnauthorizedHandler(expire);
    return () => setUnauthorizedHandler(null);
  }, [expire]);

  // The cart is server-side and per account, so fetch it whenever a user appears.
  const userId = user?.id;
  useEffect(() => {
    if (userId != null) void loadCart();
  }, [userId, loadCart]);

  return <AppRoutes />;
}
