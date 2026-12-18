import { BrandWordmark, heroWordmarkImageClass } from "@/components/storefront/brand-wordmark";
import { cn } from "@/lib/utils";

export function HeroLogo({
  src,
  name,
  size = "desktop",
  className,
}: {
  src: string;
  name: string;
  size?: "desktop" | "mobile" | "mobileHero";
  className?: string;
}) {
  const imageClass =
    size === "desktop"
      ? heroWordmarkImageClass
      : size === "mobileHero"
        ? "w-[min(80vw,300px)] sm:w-[340px]"
        : "w-[140px] sm:w-[160px]";

  return (
    <BrandWordmark
      src={src}
      name={name}
      priority
      className={cn("hero-logo-mark transition-transform duration-200 hover:scale-[1.02]", className)}
      imageClassName={imageClass}
    />
  );
}