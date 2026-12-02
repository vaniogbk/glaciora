import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { BRAND } from '@glaciora/shared/contact';
import { AdvantagesSection, ProductSection } from '@/components/home/HomeSections';
import { HomeVisual } from '@/components/home/HomeVisual';
import { getCatalogueLocalizer } from '@/i18n/catalogue';
import { Link } from '@/i18n/client';
import { intlLocale, localizePath, type Locale } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { alternates, getI18n } from '@/i18n/server';
import { CAMPAIGNS, CAMPAIGN_SECTION_SIZE, isCampaignLive, isCampaignSlug, type CampaignSection } from '@/lib/campaigns';
import { getProducts } from '@/lib/server-api';
import type { ProductCard } from '@/lib/types';

type Props = { params: Promise<{ locale: string; slug: string }> };

// Page d'arrivée des publicités : en cache comme l'accueil (premier affichage rapide sur téléphone), revue chaque minute.
export const revalidate = 60;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, m } = await getI18n(params);
  const { slug } = await params;
  if (!isCampaignSlug(slug)) return { title: m.notFound.title };
  const t = m.campaigns[slug];
  return { title: t.metaTitle, description: t.metaDescription, alternates: alternates(locale, `/campagne/${slug}`) };
}

/** Montant rond en euros, écrit à la façon de la langue de la page (« 50 € », « €50 »…). */
const euros = (amount: string | undefined, locale: Locale) =>
  new Intl.NumberFormat(intlLocale(locale), { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(Number(amount ?? 0));

/** Variables des titres de section : bornes de prix tirées des filtres réels de la section. */
const priceVars = (section: CampaignSection, locale: Locale) => ({ min: euros(section.filters.minPrice, locale), max: euros(section.filters.maxPrice, locale) });

/** Les produits d'une section qui n'apparaissent pas déjà plus haut (une même paire de gants ne revient pas trois fois). */
function takeNew(products: ProductCard[], shown: Set<string>): ProductCard[] {
  const picked = products.filter((p) => !shown.has(p.id)).slice(0, CAMPAIGN_SECTION_SIZE);
  picked.forEach((p) => shown.add(p.id));
  return picked;
}

export default async function CampaignPage({ params }: Props) {
  const [{ locale, m }, { slug }] = await Promise.all([getI18n(params), params]);
  if (!isCampaignSlug(slug)) notFound();
  const campaign = CAMPAIGNS[slug];
  // Campagne terminée (ou pas encore ouverte) : une publicité encore en ligne mène au catalogue, jamais à une erreur.
  if (!isCampaignLive(campaign)) redirect(localizePath(locale, '/catalogue'));

  const t = m.campaigns[slug];
  const [l10n, ...lists] = await Promise.all([
    getCatalogueLocalizer(locale, m),
    // Le double permet de compléter une section quand ses premiers produits sont déjà montrés plus haut.
    ...campaign.sections.map((s) => getProducts({ ...s.filters, pageSize: String(CAMPAIGN_SECTION_SIZE * 2) })),
  ]);
  const shown = new Set<string>();
  const sections = campaign.sections.map((section, index) => ({ section, products: takeNew((lists[index]?.items ?? []).map(l10n.card), shown) }));
  const first = sections.find((s) => s.products.length > 0);
  const firstId = first ? `${slug}-${first.section.key}` : null;

  return (
    <>
      <section className="relative isolate overflow-hidden bg-marine text-white" aria-labelledby="titre-campagne">
        <HomeVisual name={campaign.visual} priority position={campaign.visualPosition} />
        <div className="absolute inset-0 bg-gradient-to-r from-marine via-marine/80 to-transparent" aria-hidden="true" />
        <div className="container relative py-20 sm:py-28 lg:py-32">
          <p className="text-xs font-semibold uppercase tracking-brand text-glacier">{t.eyebrow}</p>
          <h1 id="titre-campagne" className="mt-4 max-w-2xl text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
            {t.title}
            <span className="block text-glacier">{t.titleAccent}</span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-white/85 sm:text-lg">{t.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {firstId && (
              <a href={`#${firstId}`} className="btn-accent">
                {t.ctaGifts} <span aria-hidden="true">↓</span>
              </a>
            )}
            <Link href="/catalogue" className="btn-ghost-light">
              {t.ctaCatalogue} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {sections.map(({ section, products }) => {
        const s = t.sections[section.key];
        const vars = priceVars(section, locale);
        return (
          <ProductSection
            key={section.key}
            id={`${slug}-${section.key}`}
            eyebrow={s.eyebrow}
            title={fmt(s.title, vars)}
            href={section.href}
            linkLabel={fmt(s.link, vars)}
            products={products}
            locale={locale}
            m={m}
          />
        );
      })}

      <AdvantagesSection m={m} />

      <section aria-labelledby="aide-campagne" className="cv-auto relative isolate overflow-hidden bg-marine py-16 text-white">
        <HomeVisual name="essentials" />
        <div className="absolute inset-0 bg-marine/80" aria-hidden="true" />
        <div className="container relative grid grid-cols-1 gap-8 md:grid-cols-2 md:items-center">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-brand text-glacier">{t.helpEyebrow}</p>
            <h2 id="aide-campagne" className="mt-2 text-3xl font-extrabold text-white">
              {t.helpTitle}
            </h2>
            <p className="mt-3 max-w-md text-white/85">{t.helpText}</p>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
            <li>
              <a href={BRAND.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-accent w-full">
                WhatsApp<span className="sr-only"> {m.common.newWindow}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND.email}`} className="btn-ghost-light w-full">
                {m.common.email}
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
