import { featuresForPackage } from "@/config/features";
import { defaultTheme } from "@/config/theme";
import type { BusinessConfig } from "@/types/business";

export const demoBusiness: BusinessConfig = {
  id: "00000000-0000-4000-8000-000000000002",
  slug: "alejandro-labrador-beauty",
  name: "Alejandro Labrador Beauty",
  tagline: "Beauty, Style, Confidence",
  description:
    "Personal care and artistry for hair, nails, and beauty—delivered with hygiene, listening, and professional technique under one roof in Jackson Heights.",
  businessType: "hair_salon",
  logos: { primary: "/branding/alejandro-labrador-beauty-logo.png" },
  colors: defaultTheme,
  typography: { heading: "Cormorant Garamond", body: "Inter" },
  hero: {
    eyebrow: "Jackson Heights, NY",
    title: "Hair, Beauty & Nails",
    description: "Expert styling, color & care to elevate your look.",
    image: "/images/hero/model-01.png",
    primaryLabel: "Book Appointment",
    primaryHref: "/booking",
    secondaryLabel: "Our Services",
    secondaryHref: "/menu",
  },
  gallery: [
    {
      src: "/images/home/lookbook/lookbook-01-caramel-waves.jpg",
      alt: "Brunette balayage with caramel waves and curtain bangs",
    },
    {
      src: "/images/home/lookbook/lookbook-02-glossy-bob.jpg",
      alt: "Sleek glossy black bob with soft glam makeup",
    },
    {
      src: "/images/home/lookbook/lookbook-03-platinum-pixie.jpg",
      alt: "Platinum pixie cut with textured volume",
    },
    {
      src: "/images/home/lookbook/lookbook-04-sleek-ponytail.jpg",
      alt: "High sleek ponytail with Hollywood waves",
    },
    {
      src: "/images/home/lookbook/lookbook-05-auburn-waves.jpg",
      alt: "Copper auburn waves with radiant glam makeup",
    },
    {
      src: "/images/home/lookbook/lookbook-06-braided-updo.jpg",
      alt: "Elegant braided crown updo with honey highlights",
    },
    {
      src: "/images/home/lookbook/lookbook-07-brunette-waves.jpg",
      alt: "Chocolate brunette blowout with soft face-framing layers",
    },
    {
      src: "/images/home/lookbook/lookbook-08-chestnut-waves.jpg",
      alt: "Glossy chestnut waves with honey balayage",
    },
  ],
  contact: {
    email: "",
    phone: "(347) 527-2833",
    address: "84-21 37th Ave, Jackson Heights, NY 11372",
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=Alejandro+Labrador+Beauty+84-21+37th+Ave+Jackson+Heights+NY+11372",
  },
  googleMaps: {
    rating: 5,
    reviewCount: 724,
    reviewsUrl: "https://share.google/bz2LWZlBq6ExW2A3J",
  },
  hours: [
    { day: "Monday – Saturday", opens: "10:00 AM", closes: "7:00 PM" },
    { day: "Sunday", opens: "Closed", closes: "", closed: true },
  ],
  social: {
    instagram: "https://www.instagram.com/alejandrolabradorbeauty/",
  },
  currency: "USD",
  timezone: "America/New_York",
  tax: { rateBasisPoints: 887, inclusive: false },
  seo: {
    title: "Alejandro Labrador Beauty | Hair, Nails & Beauty in Jackson Heights",
    description:
      "Hair styling, color, balayage, nails, and beauty treatments in Jackson Heights, Queens. Book online.",
    ogImage: "/images/hero/model-01.png",
    index: true,
  },
  footer: { copyright: "Alejandro Labrador Beauty. All rights reserved.", showOverdrive: true },
  policies: {
    privacy:
      "We collect only the information needed to provide appointments, product orders, and customer support. We do not sell personal information. Payment details are processed by Stripe and are never stored on our servers.",
    terms:
      "Appointments and service prices are subject to availability and consultation. Hours and offerings may change. Contact us promptly if you need help with a booking or purchase.",
    refunds:
      "Cancellation windows and deposit policies are shown during booking. Approved refunds return to the original payment method per our salon policy.",
    accessibility:
      "We are committed to an accessible experience. If you encounter a barrier on this website or need assistance booking, please contact our team.",
  },
  announcement: { enabled: false, text: "" },
  booking: {
    slotMinutes: 30,
    capacity: 4,
    maximumPartySize: 1,
    minimumNoticeMinutes: 120,
    advanceDays: 60,
    automaticApproval: false,
  },
  delivery: { minimumCents: 0, feeCents: 0, postalCodes: [] },
  pickup: { minimumPreparationMinutes: 0, maximumOrdersPerSlot: 8 },
  externalDelivery: [],
  payment: { stripeConfigured: false, tippingEnabled: false },
  features: {
    ...featuresForPackage("HOSPITALITY_PRO"),
    deliveryEnabled: false,
    cateringEnabled: false,
    eventsEnabled: false,
    pickupEnabled: true,
  },
  servicePackage: "HOSPITALITY_PRO",
  demo: true,
};