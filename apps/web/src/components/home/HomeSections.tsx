import { ProductGrid } from '@/components/product/ProductGrid';
import { Reveal } from '@/components/ui/Reveal';
import { Link } from '@/i18n/client';
import type { Locale } from '@/i18n/config';
import type { Messages } from '@/i18n/messages';
import type { ProductCard } from '@/lib/types';

/** Rangée de produits avec titre et lien « voir tout » (accueil, pages de campagne). Rien si la liste est vide. */
export function ProductSection({ id, eyebrow, title, href, linkLabel, products, locale, m }: { id: string; eyebrow: string; title: string; href: string; linkLabel: string; products: ProductCard[]; locale: Locale; m: Messages }) {
  if (products.length === 0) return null;
  return (
    <section aria-labelledby={id} className="cv-auto container py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow">{eyebrow}</p>
          <h2 id={id} className="mt-2 scroll-mt-28 text-2xl sm:text-3xl">
            {title}
          </h2>
        </div>
        <Link href={href} className="text-sm font-semibold text-deep hover:underline">
          {linkLabel} <span aria-hidden="true">→</span>
        </Link>
      </div>
      <ProductGrid products={products} locale={locale} m={m} />
    </section>
  );
}

const ADVANTAGE_ICONS = [
  'M3 7h11v8H3zM14 10h4l3 3v2h-7M6.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z',
  'M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4',
  'm12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19l1-5.8L3.5 9.2l5.9-.9L12 3Z',
  'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
];

/** Les quatre atouts de la boutique (livraison, paiement, marques, conseil) : mêmes textes partout. */
export function AdvantagesSection({ m }: { m: Messages }) {
  const h = m.home;
  return (
    <section aria-labelledby="avantages" className="cv-auto bg-snow py-14">
      <div className="container">
        <h2 id="avantages" className="sr-only">
          {h.whyHeading}
        </h2>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {h.advantages.map((a, index) => (
            <li key={a.title}>
              <Reveal className="flex gap-4">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0A6FAD" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                  <path d={ADVANTAGE_ICONS[index]} />
                </svg>
                <div>
                  <h3 className="text-base font-bold">{a.title}</h3>
                  <p className="mt-1 text-sm text-muted">{a.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
