import { Link } from 'react-router-dom';
import { Logo } from '@/assets/Logo';
import { categorySlug, useTaxonomy } from '@/features/categories/useTaxonomy';
import { CURRENCY } from '@/utils/env';

const col = 'space-y-2';
const a = 'text-base text-ink-soft transition-colors duration-150 hover:text-ink';

export function Footer() {
  const { categories } = useTaxonomy();
  return (
    <footer className="mt-16 border-t border-line bg-raised">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-base text-ink-soft">Attars, perfumes and handcrafted pieces.</p>
        </div>
        <nav aria-label="Shop" className={col}>
          <h2 className="mb-3 text-base font-medium text-ink">Shop</h2>
          <ul className={col}>
            {categories.map((c) => (
              <li key={c.categoryId}>
                <Link to={`/c/${categorySlug(c)}`} className={a}>
                  {c.categoryName}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/shop" className={a}>
                All products
              </Link>
            </li>
            <li>
              <Link to="/shop?sort=discount" className={a}>
                Offers
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="Account" className={col}>
          <h2 className="mb-3 text-base font-medium text-ink">Your account</h2>
          <ul className={col}>
            {[
              ['/account/orders', 'Orders'],
              ['/account/returns', 'Returns and replacements'],
              ['/account/addresses', 'Addresses'],
              ['/wishlist', 'Wishlist'],
              ['/cart', 'Cart'],
            ].map(([to, label]) => (
              <li key={to}>
                <Link to={to} className={a}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="mb-3 text-base font-medium text-ink">Store</h2>
          <p className="text-base text-ink-soft">Prices shown in {CURRENCY === 'USD' ? 'US dollars' : 'Indian rupees'}.</p>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-1 py-5 text-sm text-ink-mute sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} CosmicLife. All Rights Reserved</p>
        </div>
      </div>
    </footer>
  );
}
