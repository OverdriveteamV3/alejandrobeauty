/** @locked Home hero — see `.cursor/rules/hero-locked.mdc`. Do not edit without explicit user request. */
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { BusinessConfig } from "@/types/business";
import { defaultHeroSlides } from "@/config/hero-slides";
import { HeroCarouselProvider, HeroCarouselStage } from "@/components/storefront/hero-carousel";
import { HeroSwivelDivider } from "@/components/storefront/hero-swivel-divider";

export async function BeautyHomeHero({ business }: { business: BusinessConfig }) {
  const h = business.hero;
  return (
    <section className="beauty-hero relative bg-[#050505] text-white lg:-mt-[76px] lg:pt-[76px]">
      <div className="beauty-hero__bg pointer-events-none absolute inset-0" aria-hidden />
      <div className="beauty-hero__streak pointer-events-none absolute inset-0" aria-hidden />

      <HeroCarouselProvider slides={defaultHeroSlides}>
        <div className="beauty-hero__layout container-site relative grid gap-2 pb-0 pt-5 lg:grid-cols-2 lg:items-start lg:gap-3 lg:pt-1">
          <div className="relative flex max-w-xl flex-col pt-2 lg:pt-4 lg:pb-0">
            <h1 className="beauty-hero__title m-0 w-full max-w-[560px] translate-y-5 lg:translate-y-8">
              <Image
                src="/images/brand/alejandro-labrador-beauty-logo.png"
                alt={`${business.name} logo`}
                width={1120}
                height={373}
                priority
                className="h-auto w-full max-w-[min(100%,560px)] object-contain object-left"
                sizes="(max-width: 1024px) 92vw, 560px"
              />
            </h1>
            <div className="beauty-hero__cta-stack">
              <div className="mt-12 flex flex-wrap items-center gap-3 lg:mt-14">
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
          </div>

          <div className="beauty-hero__carousel-col relative z-10 pb-2 lg:-mr-8 lg:pb-0 xl:-mr-12">
            <span
              className="pointer-events-none absolute top-6 right-6 font-serif text-[120px] leading-none text-white/[0.04] select-none lg:text-[160px]"
              aria-hidden
            >
              AL
            </span>
            <div className="beauty-hero__carousel-shell mx-auto w-full max-w-[540px] lg:max-w-none">
              <HeroCarouselStage className="h-full w-full" />
            </div>
          </div>

          <HeroSwivelDivider />
        </div>
      </HeroCarouselProvider>
    </section>
  );
}