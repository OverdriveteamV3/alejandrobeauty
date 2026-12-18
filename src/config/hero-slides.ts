export type HeroSlide = {
  id: string;
  src: string;
  alt: string;
  enabled: boolean;
  objectPosition?: string;
};

export const defaultHeroSlides: HeroSlide[] = [
  { id: "01", src: "/images/hero/model-01.png", alt: "Editorial hair styling portrait", enabled: true, objectPosition: "right bottom" },
  { id: "02", src: "/images/hero/model-02.png", alt: "Glamorous ponytail beauty portrait", enabled: true, objectPosition: "right bottom" },
  { id: "03", src: "/images/hero/model-03.png", alt: "Purple and blue highlighted beauty portrait", enabled: true, objectPosition: "right bottom" },
  { id: "04", src: "/images/hero/model-04.png", alt: "Balayage beauty portrait", enabled: true, objectPosition: "right bottom" },
  { id: "05", src: "/images/hero/model-05.png", alt: "Neon-lit hair beauty portrait", enabled: true, objectPosition: "right bottom" },
];

export const heroCarouselDefaults = {
  intervalMs: 5000,
  transitionMs: 700,
  autoplay: true,
};