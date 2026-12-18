import type { BusinessConfig } from "@/types/business";
import { BrandWordmark, heroWordmarkImageClass } from "@/components/storefront/brand-wordmark";

export function BookingPageHero({
  eyebrow,
  title,
  description,
  business,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  business: BusinessConfig;
}) {
  const logoSrc = business.logos.primary ?? "/branding/cafe-de-colombia-logo.png";

  return (
    <section className="border-b border-border/60 bg-background">
      <div className="container-site grid items-center gap-8 py-10 md:py-12 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10 lg:py-14">
        <div className="max-w-xl">
          <p className="eyebrow text-primary">{eyebrow}</p>
          <h1 className="display-title mt-3 text-[40px] leading-[1.05] md:text-[52px]">{title}</h1>
          {description && (
            <p className="mt-4 text-[15px] leading-6 text-muted-foreground md:max-w-lg">{description}</p>
          )}
        </div>
        <BrandWordmark
          src={logoSrc}
          name={business.name}
          priority
          className="hero-logo-mark mx-auto shrink-0 transition-transform duration-200 hover:scale-[1.02] lg:mx-0 lg:justify-self-end"
          imageClassName={heroWordmarkImageClass}
        />
      </div>
    </section>
  );
}