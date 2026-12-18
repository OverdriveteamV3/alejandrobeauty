import Image from "next/image";
import { cn } from "@/lib/utils";

type IconProps = { className?: string };

const iconImageClass = (className?: string) =>
  cn("home-highlights__icon-image", className);

const HAIR_SCISSORS_ICON = "/images/home/highlights/hair-scissors-sparkle.png";
const NAIL_POLISH_ICON = "/images/home/highlights/nail-polish-neon.png";
const LOTUS_SPARKLE_ICON = "/images/home/highlights/lotus-sparkle.png";
const PRICE_TAG_ICON = "/images/home/highlights/price-tag-neon.png";

function HighlightIcon({ src, className }: { src: string; className?: string }) {
  return (
    <Image
      src={src}
      alt=""
      width={512}
      height={512}
      priority
      quality={95}
      className={iconImageClass(className)}
      aria-hidden
    />
  );
}

export function HighlightsScissorsIcon({ className }: IconProps) {
  return <HighlightIcon src={HAIR_SCISSORS_ICON} className={className} />;
}

export function HighlightsNailPolishIcon({ className }: IconProps) {
  return <HighlightIcon src={NAIL_POLISH_ICON} className={className} />;
}

export function HighlightsLotusIcon({ className }: IconProps) {
  return <HighlightIcon src={LOTUS_SPARKLE_ICON} className={className} />;
}

export function HighlightsSparklesIcon({ className }: IconProps) {
  return <HighlightIcon src={PRICE_TAG_ICON} className={className} />;
}