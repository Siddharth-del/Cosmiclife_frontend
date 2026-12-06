import Link from "@/components/ui/Link";
import { Newsletter } from "@/components/newsletter/Newsletter";
import { SocialIcon, socialLinks } from "@/components/ui/Social";
import { useMemo } from "react";
import { footerNavFor, site } from "@/lib/site";
import { useCategories } from "@/hooks/useCategories";
import { isIntl } from "@/lib/market";

const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

export function Footer() {
  const categories = useCategories();
  const footerNav = useMemo(() => footerNavFor(categories), [categories]);
  const names = useMemo(() => categories.map((c) => c.name).filter(Boolean).slice(0, 4), [categories]);
  const about = names.length ? `${site.name}: ${list(names)}. Packed by hand and delivered to your door.` : site.description;
  return (
    <footer className="mt-auto">
      <h2 className="sr-only">Site information</h2>
      <Newsletter />
      <div className="bg-espresso-deep text-ivory">
        <div className="container-site grid grid-cols-1 gap-12 border-t border-hair-light py-16 lg:grid-cols-[1.2fr_2fr]">
          <div className="max-w-sm">
            <p className="font-display text-[1.6rem] tracking-[0.3em]">{site.wordmark}</p>
            <p className="mt-4 text-[0.88rem] leading-relaxed text-ivory/75">{about}</p>
            <div className="mt-6 space-y-1 text-[0.82rem] text-ivory/70">
              <p className="select-all">{site.contact.email}</p>
              {site.contact.phone && <p className="select-all tabular">{site.contact.phone}</p>}
              <p className="text-ivory/65">{site.contact.hours}</p>
            </div>
            <ul className="mt-7 flex gap-2" aria-label="Social media">
              {socialLinks.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noreferrer" aria-label={s.name} className="flex h-11 w-11 items-center justify-center rounded-full border border-ivory/20 text-ivory/75 transition-colors duration-300 hover:border-gold-soft hover:text-gold-soft">
                    <SocialIcon name={s.name} className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4">
            {footerNav.map((col) => (
              <div key={col.title}>
                <p className="label mb-5 text-gold-soft/80">{col.title}</p>
                <ul className="text-[0.86rem] text-ivory/75">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="link-underline inline-flex min-h-11 items-center transition-colors hover:text-ivory">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div aria-hidden className="container-site overflow-hidden">
          <p className="select-none whitespace-nowrap text-center font-display text-[10.6vw] font-light leading-[0.85] tracking-[0.04em] text-ivory/[0.07] 2xl:text-[10rem]">COSMIC LIFE</p>
        </div>

        <div className="container-site flex flex-col gap-3 border-t border-hair-light py-6 text-[0.72rem] text-ivory/65 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. {isIntl ? "Prices in USD. Duties and import taxes payable on delivery." : "Prices in INR, inclusive of GST."}</p>
          <p>{isIntl ? "Cards · Secured by Razorpay" : "UPI · Cards · Net banking · Cash on delivery"}</p>
        </div>
      </div>
    </footer>
  );
}
