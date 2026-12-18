import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { demoBusiness } from "@/config/business";
import { getServerI18n } from "@/i18n/server";
import { localizeBusiness } from "@/i18n/localize-business";
import { BeautyHomeHero } from "@/components/storefront/beauty-home-hero";
import { HomeServiceHighlights } from "@/components/storefront/home-service-highlights";
import { HomeGoogleTestimonials } from "@/components/storefront/home-google-testimonials";
import { HomeServiceMenuGrid } from "@/components/storefront/home-service-menu-grid";
import { Button } from "@/components/ui/button";
import { formatGoogleRating, getGoogleReviews } from "@/services/reviews/google-reviews";

export default async function Home() {
  const { locale, t } = await getServerI18n();
  const b = localizeBusiness(demoBusiness, locale);
  const googleReviews = await getGoogleReviews();
  const googleRating =
    googleReviews?.rating ?? b.googleMaps?.rating ?? demoBusiness.googleMaps?.rating;
  const googleRatingValue = formatGoogleRating(googleRating);
  const googleReviewsUrl =
    googleReviews?.googleMapsUrl ??
    b.googleMaps?.reviewsUrl ??
    demoBusiness.googleMaps?.reviewsUrl;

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

      <HomeGoogleTestimonials />

      <section className="stats-band">
        <div className="container-site grid grid-cols-2 divide-x divide-white/10 py-10 md:grid-cols-4">
          <Stat label={t("home.stats.experience")} value="10 +" />
          <Stat label={t("home.stats.clients")} value="2,784" />
          <Stat label={t("home.stats.rating")} value={googleRatingValue} href={googleReviewsUrl} ratingStar />
          <Stat label={t("home.stats.satisfaction")} value="100%" />
        </div>
      </section>

      <HomeServiceMenuGrid />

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

    </>
  );
}

function Stat({
  label,
  value,
  href,
  ratingStar,
}: {
  label: string;
  value: string | null;
  href?: string;
  ratingStar?: boolean;
}) {
  const display = value ?? "—";
  const valueNode = (
    <span className="stats-band__value-row">
      <p className="stats-band__value">{display}</p>
      {ratingStar && value && <Star className="stats-band__star" size={22} strokeWidth={1.5} aria-hidden />}
    </span>
  );

  return (
    <div className="px-4 text-center">
      {href && value ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="stats-band__link focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--primary)]"
        >
          {valueNode}
        </a>
      ) : (
        valueNode
      )}
      <p className="stats-band__label">{label}</p>
    </div>
  );
}