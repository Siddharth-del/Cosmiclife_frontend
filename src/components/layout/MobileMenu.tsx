import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { Drawer } from '@/components/common/Drawer';
import { Button } from '@/components/common/Button';
import { useAuth } from '@/features/auth/useAuth';
import { categorySlug, typeName, useTaxonomy } from '@/features/categories/useTaxonomy';

const row = 'flex h-11 items-center rounded-md px-2 text-base text-ink transition-colors duration-150 hover:bg-raised';

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { categories, typesByCategory } = useTaxonomy();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  return (
    <Drawer open={open} onClose={onClose} title="Menu" side="left">
      <nav aria-label="Mobile" className="p-3">
        <ul>
          {categories.map((c) => {
            const slug = categorySlug(c);
            const types = typesByCategory.get(c.categoryId) ?? [];
            return (
              <li key={c.categoryId}>
                {types.length ? (
                  <details className="group">
                    <summary className={`${row} cursor-pointer list-none justify-between [&::-webkit-details-marker]:hidden`}>
                      {c.categoryName}
                      <ChevronDown size={16} strokeWidth={1.5} className="text-ink-mute transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <ul className="mb-2 ml-2 border-l border-line pl-2">
                      <li>
                        <Link to={`/c/${slug}`} onClick={onClose} className={row}>
                          All {c.categoryName}
                        </Link>
                      </li>
                      {types.map((t) => (
                        <li key={t.productTypeId}>
                          <Link to={`/c/${slug}?type=${encodeURIComponent(t.slug)}`} onClick={onClose} className={`${row} text-ink-soft`}>
                            {typeName(t)}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : (
                  <Link to={`/c/${slug}`} onClick={onClose} className={row}>
                    {c.categoryName}
                  </Link>
                )}
              </li>
            );
          })}
          <li>
            <Link to="/shop" onClick={onClose} className={row}>
              All products
            </Link>
          </li>
          <li>
            <Link to="/shop?sort=discount" onClick={onClose} className={row}>
              Offers
            </Link>
          </li>
        </ul>

        <div className="mt-4 border-t border-line pt-4">
          {user ? (
            <ul>
              <li className="px-2 pb-2 text-sm text-ink-mute">Signed in as {user.username}</li>
              {[
                ['/account/orders', 'Orders'],
                ['/account/addresses', 'Addresses'],
                ['/account/returns', 'Returns'],
                ['/wishlist', 'Wishlist'],
                ['/account', 'Profile'],
              ].map(([to, label]) => (
                <li key={to}>
                  <Link to={to} onClick={onClose} className={row}>
                    {label}
                  </Link>
                </li>
              ))}
              <li className="mt-2">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={async () => {
                    onClose();
                    await logout();
                  }}
                >
                  Sign out
                </Button>
              </li>
            </ul>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" onClick={onClose} className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-ink text-base font-medium text-white">
                Sign in
              </Link>
              <Link to="/register" onClick={onClose} className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-edge text-base font-medium text-ink">
                Create account
              </Link>
            </div>
          )}
        </div>
      </nav>
    </Drawer>
  );
}
