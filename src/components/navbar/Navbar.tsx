import { Backdrop } from "@/components/ui/Backdrop";
import Image from "@/components/ui/Image";
import Link from "@/components/ui/Link";
import { useLocation } from "react-router";
import { isAdmin, useAuth } from "@/store/auth";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, LayoutDashboard, Menu, Search, ShoppingBag, User } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useHydrated } from "@/hooks/useHydrated";
import { useCartCount } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import { useUI } from "@/store/ui";
import { navWithCategories, type NavLink, type NavPanel } from "@/lib/site";
import { useCategories } from "@/hooks/useCategories";
import { useProductTypes } from "@/hooks/useProductTypes";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/cn";
import { Wordmark } from "@/components/ui/Wordmark";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  const { pathname } = useLocation();
  const user = useAuth((s) => s.user);
  const hydrated = useHydrated();
  const wishCount = useWishlist((s) => s.ids.length);
  const serverCount = useCartCount();
  const count = hydrated ? serverCount : 0;
  const openCart = useUI((s) => s.openCart);
  const openSearch = useUI((s) => s.openSearch);
  const setMenu = useUI((s) => s.setMenu);
  const menuOpen = useUI((s) => s.menuOpen);
  const [bump, setBump] = useState(0);
  const [panel, setPanel] = useState<string | null>(null);
  const [armed, setArmed] = useState<string[]>([]);
  const categories = useCategories();
  const productTypes = useProductTypes();
  const nav = useMemo(() => navWithCategories(categories, productTypes), [categories, productTypes]);
  const arm = (label: string) => setArmed((a) => (a.includes(label) ? a : [...a, label]));

  useEffect(() => { if (count > 0) setBump((n) => n + 1); }, [count]);
  useEffect(() => { setMenu(false); setPanel(null); }, [pathname, setMenu]);

  return (
    <>
      <header className="sticky top-0 z-[60] border-b border-hair bg-white text-espresso shadow-[0_1px_4px_rgba(40,44,63,0.04)]">
        <div className="container-site flex h-[4.25rem] items-center justify-between gap-4 md:h-[4.5rem]">
          <div className="flex w-full items-center justify-between lg:hidden">
            <button type="button" onClick={() => setMenu(true)} aria-label="Open menu" aria-expanded={menuOpen} className="-ml-2 flex h-11 w-11 items-center justify-center">
              <Menu className="h-5 w-5" strokeWidth={1.7} />
            </button>
            <Wordmark compact className="absolute left-1/2 -translate-x-1/2" />
            <div className="flex items-center">
              <button type="button" onClick={openSearch} aria-label="Search" className="flex h-11 w-11 items-center justify-center">
                <Search className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.7} />
              </button>
              <CartButton count={count} bump={bump} onClick={openCart} className="-mr-2" />
            </div>
          </div>

          <Wordmark className="hidden lg:inline-flex" />

          <nav aria-label="Primary" className="hidden h-full items-stretch gap-7 xl:gap-9 lg:flex" onMouseLeave={() => setPanel(null)}>
            {nav.map((item) => (
              <div key={item.label} className="group/nav flex items-center" onMouseEnter={() => { setPanel(item.panel ? item.label : null); if (item.panel) arm(item.label); }} onFocus={() => item.panel && arm(item.label)}>
                <Link
                  href={item.href}
                  aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                  aria-expanded={item.panel ? panel === item.label : undefined}
                  className={cn("relative py-1 font-sans text-[0.72rem] font-semibold tracking-[0.015em] transition-colors hover:text-gold-deep", panel === item.label && "text-gold-deep")}
                >
                  {item.label}
                  {item.panel && <span className={cn("absolute inset-x-0 -bottom-[1.72rem] h-[3px] bg-gold opacity-0", panel === item.label && "opacity-100")} />}
                </Link>
                {item.panel && item.links && <MegaPanel open={panel === item.label} armed={armed.includes(item.label)} panel={item.panel} links={item.links} onNavigate={() => setPanel(null)} />}
              </div>
            ))}
          </nav>

          <div className="hidden items-center gap-1 lg:flex">
            {isAdmin(user) && (
              <Link href="/admin" className="mr-2 inline-flex h-8 items-center gap-1.5 border border-gold/70 px-3 text-xs font-medium text-gold-deep transition-colors hover:bg-sand">
                <LayoutDashboard aria-hidden className="h-3.5 w-3.5" strokeWidth={1.6} /> Admin
              </Link>
            )}
            <IconLink href="/account" label={user ? `Account, signed in as ${user.username}` : "Sign in"} icon={<User className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.6} />} dot={!!user} />
            <IconLink href="/wishlist" label={`Wishlist${wishCount ? `, ${wishCount} saved` : ""}`} icon={<Heart className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.6} />} badge={hydrated ? wishCount : 0} />
            <button type="button" onClick={openSearch} aria-label="Search" className="flex h-11 w-11 items-center justify-center transition-colors hover:text-gold-deep">
              <Search className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.6} />
            </button>
            <CartButton count={count} bump={bump} onClick={openCart} />
          </div>
        </div>
      </header>
      <MobileMenu />
    </>
  );
}

function MegaPanel({ open, armed, panel, links, onNavigate }: { open: boolean; armed: boolean; panel: NavPanel; links: NavLink[]; onNavigate: () => void }) {
  return (
    <div className={cn("absolute inset-x-0 top-full transition-[opacity,visibility,transform] duration-200 group-has-[:focus-visible]/nav:visible group-has-[:focus-visible]/nav:translate-y-0 group-has-[:focus-visible]/nav:opacity-100", open ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0")}>
      <div className="border-t border-hair bg-white text-espresso shadow-[0_16px_32px_rgba(40,44,63,0.12)]">
        <div className="container-site grid grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,1.1fr)] gap-12 py-8 xl:gap-16">
          <div>
            <p className="eyebrow text-gold-deep">{panel.eyebrow}</p>
            <ul className="mt-4 space-y-1">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={onNavigate} className="group/ml inline-flex items-center gap-3 py-1.5 text-base font-medium transition-colors hover:text-gold-deep">
                    {l.label}
                    <ArrowRight aria-hidden className="h-4 w-4 -translate-x-2 opacity-0 transition-all duration-200 group-hover/ml:translate-x-0 group-hover/ml:opacity-100" strokeWidth={1.6} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-end border-l border-hair pl-12 xl:pl-16">
            <p className="max-w-xs text-sm leading-relaxed text-ink-muted">{panel.blurb}</p>
            <Link href={panel.cta.href} onClick={onNavigate} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-ink hover:text-gold-deep">
              <span>{panel.cta.label}</span>
              <ArrowRight aria-hidden className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>
          <Link href={panel.feature.href} onClick={onNavigate} className="group/feat relative block aspect-[16/10] overflow-hidden bg-sand text-ivory">
            {panel.feature.image ? (armed && <Image src={panel.feature.image} alt={panel.feature.alt} fill sizes="34vw" className="object-cover transition-transform duration-500 group-hover/feat:scale-[1.03]" />) : <Backdrop glow="right" />}
            <div className="absolute inset-0 bg-gradient-to-t from-espresso/70 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
              <div>
                <p className="eyebrow text-white/80">{panel.feature.eyebrow}</p>
                <p className="mt-1 text-xl font-semibold">{panel.feature.title}</p>
              </div>
              <ArrowRight aria-hidden className="mb-1 h-4 w-4 transition-transform duration-200 group-hover/feat:translate-x-1" strokeWidth={1.6} />
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

function IconLink({ href, label, icon, badge = 0, dot = false }: { href: string; label: string; icon: React.ReactNode; badge?: number; dot?: boolean }) {
  return (
    <Link href={href} aria-label={label} title={label} className="relative flex h-11 w-11 items-center justify-center transition-colors hover:text-gold-deep">
      {icon}
      {badge > 0 && <Badge n={badge} />}
      {dot && <span aria-hidden className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-gold" />}
    </Link>
  );
}

function Badge({ n }: { n: number }) {
  return <span className="absolute right-1 top-1.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-gold px-1 text-[0.58rem] font-semibold leading-none text-white tabular">{n}</span>;
}

function CartButton({ count, bump, onClick, className }: { count: number; bump: number; onClick: () => void; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={`Open bag, ${count} item${count === 1 ? "" : "s"}`} className={cn("relative flex h-11 w-11 items-center justify-center transition-colors hover:text-gold-deep", className)}>
      <ShoppingBag className="h-[1.15rem] w-[1.15rem]" strokeWidth={1.6} />
      <AnimatePresence>
        {count > 0 && (
          <motion.span key={bump} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.25, ease: EASE }} className="absolute right-1 top-1.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-gold px-1 text-[0.58rem] font-semibold leading-none text-white tabular">
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}
