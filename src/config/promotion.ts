export type HomePromotion = {
  active: boolean;
  title: string;
  discountLabel: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  startsAt?: string;
  expiresAt?: string;
};

/** Demo fields only — set `active` true in admin after client approval. */
export const demoHomePromotion: HomePromotion = {
  active: false,
  title: "New Client Offer",
  discountLabel: "20% OFF",
  description: "Any color service",
  ctaLabel: "Book Online",
  ctaHref: "/booking",
};