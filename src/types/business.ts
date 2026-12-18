export type BusinessType =
  | "bakery" | "coffee_shop" | "cafe" | "brunch_restaurant"
  | "pastry_shop" | "pop_up_cafe" | "mobile_coffee_cart" | "catering_business"
  | "hair_salon" | "nail_studio" | "beauty_studio" | "barbershop" | "boutique";

export type FeatureFlag =
  | "menuEnabled" | "cartEnabled" | "checkoutEnabled" | "bookingEnabled"
  | "deliveryEnabled" | "pickupEnabled" | "cateringEnabled" | "eventsEnabled"
  | "galleryEnabled" | "customerAccountsEnabled" | "loyaltyEnabled" | "analyticsEnabled";

export type ServicePackage = "ESSENTIAL" | "COMMERCE" | "HOSPITALITY_PRO";

export interface BusinessHours {
  day: string;
  opens: string;
  closes: string;
  closed?: boolean;
}

export interface BusinessConfig {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  businessType: BusinessType;
  logos: { primary?: string; secondary?: string; favicon?: string };
  colors: {
    background: string; surface: string; secondary: string; muted: string;
    primary: string; foreground: string; mutedForeground: string; border: string;
    success: string; error: string; navigation: string;
  };
  typography: { heading: string; body: string };
  hero: {
    eyebrow: string; title: string; description: string; image: string;
    primaryLabel: string; primaryHref: string; secondaryLabel: string; secondaryHref: string;
  };
  gallery: Array<{ src: string; alt: string }>;
  contact: { email: string; phone: string; address: string; mapsUrl: string };
  /** Shown when Places API is unavailable; overridden by live fetches when configured. */
  googleMaps?: { rating: number; reviewCount?: number; reviewsUrl?: string };
  hours: BusinessHours[];
  social: { instagram?: string; facebook?: string; tiktok?: string };
  currency: "USD";
  timezone: string;
  tax: { rateBasisPoints: number; inclusive: boolean };
  customDomain?: string;
  seo: { title: string; description: string; ogImage?: string; index: boolean };
  footer: { copyright: string; showOverdrive: boolean };
  policies: { privacy: string; terms: string; refunds: string; accessibility: string };
  announcement: { enabled: boolean; text: string };
  booking: { slotMinutes: number; capacity: number; maximumPartySize: number; minimumNoticeMinutes: number; advanceDays: number; automaticApproval: boolean };
  delivery: { minimumCents: number; feeCents: number; freeThresholdCents?: number; postalCodes: string[] };
  pickup: { minimumPreparationMinutes: number; maximumOrdersPerSlot: number };
  externalDelivery: { label: string; url: string }[];
  payment: { stripeConfigured: boolean; tippingEnabled: boolean };
  features: Record<FeatureFlag, boolean>;
  servicePackage: ServicePackage;
  demo: boolean;
}
