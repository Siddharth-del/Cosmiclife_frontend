import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, ShoppingBag, User } from 'lucide-react';
import { Logo } from '@/assets/Logo';
import { useAuth } from '@/features/auth/useAuth';
import { selectCartCount, useCart } from '@/features/cart/useCart';
import { useWishlist } from '@/features/wishlist/useWishlist';
import { cn } from '@/utils/cn';
import { MegaMenu } from './MegaMenu';
import { MobileMenu } from './MobileMenu';
import { SearchBar } from './SearchBar';

const iconBtn =
  'relative flex h-10 w-10 items-center justify-center rounded-md text-ink transition-colors duration-150 ease-cosmic hover:bg-raised';

function Count({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span className="tabular absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-ink px-1 text-[11px] font-medium leading-none text-white">
      {n > 99 ? '99+' : n}
      <span className="sr-only"> items</span>
    </span>
  );
}

function AccountMenu() {
  const user = useAuth((s) => s.user);
  const status = useAuth((s) => s.status);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!user) {
    if (status !== 'ready') return <span className="h-10 w-10" aria-hidden="true" />;
    return (
      <Link to="/login" className="flex h-10 items-center gap-2 rounded-md px-2 text-base text-ink transition-colors duration-150 hover:bg-raised sm:px-3">
        <User size={20} strokeWidth={1.5} aria-hidden="true" />
        <span className="hidden sm:inline">Sign in</span>
        <span className="sr-only sm:hidden">Sign in</span>
      </Link>
    );
  }

  const item = 'block rounded-md px-3 py-2 text-base text-ink hover:bg-raised';
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" className="flex h-10 items-center gap-2 rounded-md px-2 text-base text-ink transition-colors duration-150 hover:bg-raised sm:px-3">
        <User size={20} strokeWidth={1.5} aria-hidden="true" />
        <span className="hidden max-w-[120px] truncate sm:inline">{user.username}</span>
        <span className="sr-only sm:hidden">Account</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-56 animate-rise rounded-lg border border-line bg-paper p-2 shadow-float">
          <p className="truncate px-3 pb-1 pt-2 text-sm text-ink-mute">{user.email}</p>
          {[
            ['/account/orders', 'Orders'],
            ['/account/addresses', 'Addresses'],
            ['/account/returns', 'Returns'],
            ['/account', 'Profile'],
          ].map(([to, label]) => (
            <Link key={to} to={to} role="menuitem" onClick={() => setOpen(false)} className={item}>
              {label}
            </Link>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={async () => {
              setOpen(false);
              await logout();
              navigate('/');
            }}
            className={cn(item, 'mt-1 w-full border-t border-line pt-3 text-left')}
          >
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const [menu, setMenu] = useState(false);
  const cartCount = useCart(selectCartCount);
  const wishCount = useWishlist((s) => s.ids.length);
  const user = useAuth((s) => s.user);
  const { pathname } = useLocation();

  useEffect(() => setMenu(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper">
      <div className="container-page">
        <div className="flex h-16 items-center gap-2 lg:gap-6">
          <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" className={cn(iconBtn, 'lg:hidden -ml-2')}>
            <Menu size={22} strokeWidth={1.5} />
          </button>
          <Link to="/" aria-label="CosmicLife home" className="shrink-0 rounded-md">
            <Logo />
          </Link>

          <div className="hidden min-w-0 flex-1 lg:block">
            <MegaMenu />
          </div>
          <div className="flex-1 lg:hidden" />

          <SearchBar className="hidden w-60 shrink-0 lg:block xl:w-80" />

          <div className="flex items-center">
            <AccountMenu />
            <Link to="/wishlist" aria-label="Wishlist" className={iconBtn}>
              <Heart size={20} strokeWidth={1.5} />
              <Count n={wishCount} />
            </Link>
            <Link to={user ? '/cart' : '/login?redirect=/cart'} aria-label="Cart" className={iconBtn}>
              <ShoppingBag size={20} strokeWidth={1.5} />
              <Count n={cartCount} />
            </Link>
          </div>
        </div>
        <div className="pb-3 lg:hidden">
          <SearchBar />
        </div>
      </div>
      <MobileMenu open={menu} onClose={() => setMenu(false)} />
    </header>
  );
}
