import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { BusinessConfig } from "@/types/business";
import { defaultHeroSlides } from "@/config/hero-slides";
import { demoHomePromotion } from "@/config/promotion";
import { HeroCarousel } from "@/components/storefront/hero-carousel";
import { getServerI18n } from "@/i18n/server";

export async function BeautyHomeHero({ business }: { business: BusinessConfig }) {
  const { t } = await getServerI18n();
  const h = business.hero;
  const showPromo = demoHomePromotion.active || business.demo;

  return (
    <section className="beauty-hero relative overflow-hidden bg-[#050505] text-white lg:-mt-[76px] lg:pt-[76px]">
      <div className="beauty-hero__bg pointer-events-none absolute inset-0" aria-hidden />
      <div className="beauty-hero__streak pointer-events-none absolute inset-0" aria-hidden />

      <div className="container-site relative z-10 grid min-h-[520px] gap-6 pb-16 pt-8 lg:min-h-[560px] lg:grid-cols-2 lg:items-center lg:pb-20 lg:pt-4">
        <div className="relative z-20 max-w-xl pt-4 lg:py-8">
          <p className="text-[11px] font-semibold tracking-[0.22em] text-white/80 uppercase">{h.eyebrow}</p>
          <h1 className="beauty-hero__title mt-4 font-serif text-[42px] leading-[1.02] font-medium tracking-tight md:text-[52px] lg:text-[58px]">
            HAIR, BEAUTY
            <br />
            <span className="text-white">
              <span className="text-[var(--primary)]">&</span> NAILS
            </span>
          </h1>
          <p className="mt-4 max-w-md text-[12px] font-semibold tracking-[0.14em] text-white/75 uppercase">
            {h.description.toUpperCase()}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={h.primaryHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius)] bg-[var(--primary)] px-6 text-[12px] font-semibold tracking-wide uppercase transition hover:bg-[var(--primary-hover)]"
            >
              {h.primaryLabel}
              <ArrowRight size={16} />
            </Link>
            <Link
              href={h.secondaryHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-[var(--radius)] border border-white/35 bg-transparent px-6 text-[12px] font-semibold tracking-wide text-white uppercase transition hover:border-white/60"
            >
              <Play size={14} className="fill-white text-white" />
              {h.secondaryLabel}
            </Link>
          </div>
        </div>

        <div className="relative z-10 lg:-mr-8 xl:-mr-12">
          <p
            className="pointer-events-none absolute top-8 right-0 hidden origin-top-right rotate-90 text-[10px] tracking-[0.2em] text-white/45 uppercase lg:block"
            aria-hidden
          >
            {t("home.heroHours")}
          </p>
          <span
            className="pointer-events-none absolute top-6 right-6 font-serif text-[120px] leading-none text-white/[0.04] select-none lg:text-[160px]"
            aria-hidden
          >
            AL
          </span>
          <HeroCarousel slides={defaultHeroSlides} className="mx-auto max-w-[540px] lg:max-w-none" />
        </div>
      </div>

      <div className="beauty-hero__curve" aria-hidden />

      {showPromo && (
        <div className="container-site relative z-30 -mt-10 mb-4 lg:absolute lg:bottom-16 lg:left-0 lg:mb-0 lg:-mt-0">
          <PromoCard promotion={demoHomePromotion} demo={!demoHomePromotion.active} />
        </div>
      )}
    </section>
  );
}

function PromoCard({ promotion, demo }: { promotion: typeof demoHomePromotion; demo: boolean }) {
  return (
    <div className="relative max-w-sm border-l-4 border-[var(--primary)] bg-black px-6 py-5 shadow-[0_24px_60px_rgba(0,0,0,0.45)]">
      {demo && (
        <p className="mb-2 text-[10px] tracking-widest text-white/45 uppercase">Demo — enable in admin</p>
      )}
      <p className="text-[10px] font-semibold tracking-[0.2em] text-white/70 uppercase">{promotion.title}</p>
      <p className="mt-1 font-serif text-4xl text-white">{promotion.discountLabel}</p>
      <p className="mt-1 text-sm text-white/75 uppercase">{promotion.description}</p>
      <Link
        href={promotion.ctaHref}
        className="mt-4 inline-flex min-h-10 w-full items-center justify-center bg-white text-[11px] font-bold tracking-widest text-black uppercase transition hover:bg-white/90"
      >
        {promotion.ctaLabel}
      </Link>
    </div>
  );
}