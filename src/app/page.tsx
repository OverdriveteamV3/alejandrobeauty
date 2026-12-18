import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flower2, Scissors, Sparkles, Sparkle } from "lucide-react";
import { demoBusiness } from "@/config/business";
import { getServerI18n } from "@/i18n/server";
import { localizeBusiness } from "@/i18n/localize-business";
import { localizeProducts } from "@/i18n/localize-catalog";
import { catalogService } from "@/services/catalog/catalog-service";
import { BeautyHomeHero } from "@/components/storefront/beauty-home-hero";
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

      <section className="bg-white py-12 lg:py-14">
        <div className="container-site grid grid-cols-2 gap-8 md:grid-cols-4 md:gap-0">
          <ServiceHighlight
            icon={<Scissors className="text-[var(--primary)]" size={28} strokeWidth={1.25} />}
            title={t("home.highlights.hair.title")}
            body={t("home.highlights.hair.body")}
          />
          <div className="service-highlights__rule hidden md:block" aria-hidden />
          <ServiceHighlight
            icon={<Sparkles className="text-[var(--secondary)]" size={28} strokeWidth={1.25} />}
            title={t("home.highlights.nails.title")}
            body={t("home.highlights.nails.body")}
          />
          <div className="service-highlights__rule hidden md:block" aria-hidden />
          <ServiceHighlight
            icon={<Flower2 className="text-[var(--primary)]" size={28} strokeWidth={1.25} />}
            title={t("home.highlights.beauty.title")}
            body={t("home.highlights.beauty.body")}
          />
          <div className="service-highlights__rule hidden md:block" aria-hidden />
          <ServiceHighlight
            icon={<Sparkle className="text-[var(--secondary)]" size={28} strokeWidth={1.25} />}
            title={t("home.highlights.team.title")}
            body={t("home.highlights.team.body")}
          />
        </div>
      </section>

      <section className="home-section bg-surface">
        <div className="container-site grid items-center gap-10 lg:grid-cols-2">
          <div className="max-w-lg">
            <h2 className="font-serif text-[36px] leading-tight text-foreground md:text-[42px]">
              {t("home.aboutTitleLine1")}
              <br />
              {t("home.aboutTitleLine2")}
            </h2>
            <span className="mt-4 inline-block h-0.5 w-16 bg-[var(--primary)]" aria-hidden />
            <p className="mt-5 text-[15px] leading-7 text-muted-foreground">{b.description}</p>
            <Button asChild variant="dark" className="mt-6 rounded-[var(--radius)] uppercase tracking-widest">
              <Link href="/about">
                {t("home.aboutCta")} <ArrowRight size={16} />
              </Link>
            </Button>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] bg-black">
            <Image
              src="/images/hero/model-05.png"
              alt="Alejandro Labrador Beauty salon styling"
              fill
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        </div>
      </section>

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
            {b.gallery.slice(0, 8).map((item) => (
              <Link
                key={item.src}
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

function ServiceHighlight({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="px-2 text-center md:px-6">
      <div className="mx-auto flex h-12 w-12 items-center justify-center">{icon}</div>
      <h3 className="mt-4 text-sm font-bold tracking-wide uppercase">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
    </div>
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