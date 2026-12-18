import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { demoBusiness } from "@/config/business";
import { getServerI18n } from "@/i18n/server";
import { localizeBusiness } from "@/i18n/localize-business";
import { localizeProducts } from "@/i18n/localize-catalog";
import { catalogService } from "@/services/catalog/catalog-service";
import { BeautyHomeHero } from "@/components/storefront/beauty-home-hero";
import { HomeServiceHighlights } from "@/components/storefront/home-service-highlights";
import { GoogleReviewsSection } from "@/components/storefront/google-reviews-section";
import { ProductCard } from "@/components/products/product-card";
import { Button } from "@/components/ui/button";

export default async function Home() {
  const { locale, t } = await getServerI18n();
  const featuredRaw = await catalogService.getFeatured();
  const b = localizeBusiness(demoBusiness, locale);
  const featured = localizeProducts(featuredRaw, locale);

  return (
    <>
      <BeautyHomeHero business={b} />

      <section className="home-about-momentum home-section">
        <div className="container-site grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="home-about-momentum__copy max-w-xl">
            <h2 className="home-about-momentum__title">
              {t("home.aboutTitleLine1")}
              <br />
              {t("home.aboutTitleLine2")}
            </h2>
            <span className="home-about-momentum__rule" aria-hidden />
            <p className="home-about-momentum__body">{t("home.aboutBody")}</p>
            <Link href="/about" className="home-about-momentum__cta">
              {t("home.aboutCta")}
              <ArrowRight size={16} aria-hidden />
            </Link>
          </div>
          <div className="home-about-momentum__media">
            <Image
              src="/images/home/about-salon-purple.jpg"
              alt="Alejandro Labrador Beauty salon interior with purple accent lighting"
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

      <HomeServiceHighlights />

      <section className="stats-band">
        <div className="container-site grid grid-cols-2 divide-x divide-white/10 py-10 md:grid-cols-4">
          <Stat label={t("home.stats.experience")} value={null} />
          <Stat label={t("home.stats.clients")} value={null} />
          <Stat label={t("home.stats.rating")} value={null} />
          <Stat label={t("home.stats.satisfaction")} value={null} />
        </div>
      </section>

      <section className="home-section">
        <div className="container-site">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">{t("home.featuredEyebrow")}</p>
              <h2 className="mt-2 font-serif text-3xl text-foreground">{t("home.featuredTitle")}</h2>
            </div>
            <Button asChild variant="link">
              <Link href="/menu">{t("nav.services")}</Link>
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="home-section bg-surface">
        <div className="container-site">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif text-3xl text-foreground">{t("home.lookbookTitle")}</h2>
            <Button asChild variant="outline" className="rounded-[var(--radius)]">
              <Link href="/gallery">{t("home.lookbookCta")}</Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {b.gallery.slice(0, 8).map((item, index) => (
              <Link
                key={`lookbook-${index}-${item.alt}`}
                href="/gallery"
                className="group relative aspect-[3/4] overflow-hidden bg-black"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <GoogleReviewsSection />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="px-4 text-center">
      <p className="font-serif text-3xl text-white md:text-4xl">{value ?? "—"}</p>
      <p className="mt-2 text-[11px] tracking-[0.14em] text-white/60 uppercase">{label}</p>
    </div>
  );
}