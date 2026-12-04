import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '@/utils/cn';

const links = [
  ['/account', 'Profile', true],
  ['/account/orders', 'Orders', false],
  ['/account/addresses', 'Addresses', false],
  ['/account/returns', 'Returns', false],
  ['/wishlist', 'Wishlist', false],
] as const;

export default function AccountLayout() {
  return (
    <div className="container-page py-8">
      <h1 className="h-display text-3xl sm:text-4xl">Your account</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-[200px_1fr] lg:gap-12">
        <nav aria-label="Account" className="-mx-4 overflow-x-auto px-4 md:mx-0 md:px-0">
          <ul className="flex gap-1 md:flex-col">
            {links.map(([to, label, end]) => (
              <li key={to} className="shrink-0">
                <NavLink to={to} end={end} className={({ isActive }) => cn('flex h-10 items-center rounded-md px-3 text-base transition-colors duration-150', isActive ? 'bg-raised font-medium text-ink' : 'text-ink-soft hover:bg-raised hover:text-ink')}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </div>
  );
}
