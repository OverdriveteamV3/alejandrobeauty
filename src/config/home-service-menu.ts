export type ServiceMenuItem = {
  name: string;
  /** Starting price in USD cents (Jackson Heights salon benchmarks; confirm in salon). */
  priceCents: number;
};

export type HomeServiceMenuCategory = {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  items: ServiceMenuItem[];
};

/** Menu category id → catalog category slug on `/menu`. */
export const serviceMenuCategorySlug: Record<HomeServiceMenuCategory["id"], string> = {
  "hair-style": "hair-styling",
  "balayage-highlights": "balayage-highlights",
  "hair-treatments": "hair-treatments",
  color: "hair-coloring",
  "beauty-care": "beauty-treatments",
  nails: "nail-services",
};

export const homeServiceMenuCategories: HomeServiceMenuCategory[] = [
  {
    id: "hair-style",
    title: "Hair Style",
    image: "/images/home/service-menu/hair-style.jpg",
    imageAlt: "Hair style services",
    items: [
      { name: "Styling Haircut / Trim", priceCents: 5500 },
      { name: "Artistic Haircut", priceCents: 7500 },
      { name: "Wash + Cut + Blow Dry", priceCents: 9500 },
      { name: "Wash & Blow Dry", priceCents: 6000 },
      { name: "Split Ends Treatment", priceCents: 4500 },
    ],
  },
  {
    id: "balayage-highlights",
    title: "Balayage & Highlights",
    image: "/images/home/service-menu/balayage-highlights.jpg",
    imageAlt: "Balayage and highlights services",
    items: [
      { name: "Semi-Partial Highlights", priceCents: 15000 },
      { name: "Partial Highlights", priceCents: 17500 },
      { name: "Full Head Highlights", priceCents: 25000 },
      { name: "Balayage", priceCents: 26500 },
      { name: "Artistic Balayage", priceCents: 32000 },
    ],
  },
  {
    id: "hair-treatments",
    title: "Hair Treatments",
    image: "/images/home/service-menu/hair-treatments.jpg",
    imageAlt: "Hair treatment services",
    items: [
      { name: "Olaplex Treatment", priceCents: 12000 },
      { name: "Gloss", priceCents: 6500 },
      { name: "Botox Hair Treatment", priceCents: 20000 },
      { name: "Brazilian Keratin", priceCents: 25000 },
    ],
  },
  {
    id: "color",
    title: "Color",
    image: "/images/home/service-menu/color.jpg",
    imageAlt: "Hair color services",
    items: [
      { name: "Toner", priceCents: 4500 },
      { name: "Roots", priceCents: 12000 },
      { name: "Single Process", priceCents: 10000 },
      { name: "Double Process", priceCents: 20000 },
    ],
  },
  {
    id: "beauty-care",
    title: "Beauty Care",
    image: "/images/home/service-menu/beauty-care.jpg",
    imageAlt: "Beauty care services",
    items: [
      { name: "Special Occasions", priceCents: 8500 },
      { name: "Hair Waves", priceCents: 7500 },
      { name: "Updos", priceCents: 8500 },
      { name: "Makeup Services", priceCents: 7500 },
      { name: "Bridal Updos", priceCents: 15000 },
      { name: "Bridal Makeup", priceCents: 15000 },
    ],
  },
  {
    id: "nails",
    title: "Nails",
    image: "/images/home/service-menu/nails.jpg",
    imageAlt: "Nail services",
    items: [
      { name: "Manicure", priceCents: 1800 },
      { name: "Pedicure", priceCents: 2800 },
      { name: "Mani & Pedi", priceCents: 4200 },
      { name: "French", priceCents: 2500 },
      { name: "Cold Gel", priceCents: 3500 },
      { name: "Gel on Natural Nails", priceCents: 3800 },
      { name: "Nails Gel Sculpted", priceCents: 7500 },
      { name: "Gel Removal without Service", priceCents: 1500 },
      { name: "Gel Removal with Service", priceCents: 1000 },
      { name: "Acrylic", priceCents: 6500 },
      { name: "Fill in with Gel", priceCents: 4500 },
      { name: "Fill in with Acrylic", priceCents: 5000 },
      { name: "Nails Extension Removal without Service", priceCents: 2000 },
      { name: "Extension Removal with Service", priceCents: 1500 },
      { name: "Acrylic on Natural Nails", priceCents: 6000 },
      { name: "Acrylic Sculpted", priceCents: 7500 },
      { name: "French Sculpted", priceCents: 8500 },
      { name: "French – Overlay & Tip", priceCents: 8000 },
      { name: "Chrome", priceCents: 1500 },
      { name: "Gel Overlay with Tips", priceCents: 7000 },
      { name: "Gel Overlay without Tips", priceCents: 5500 },
      { name: "Dip Powder", priceCents: 5500 },
      { name: "Spa – Jelly / Paraffin", priceCents: 2000 },
    ],
  },
];