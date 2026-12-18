export type HomeServiceMenuCategory = {
  id: string;
  title: string;
  image: string;
  imageAlt: string;
  items: string[];
};

export const homeServiceMenuCategories: HomeServiceMenuCategory[] = [
  {
    id: "hair-style",
    title: "Hair Style",
    image: "/images/home/service-menu/hair-style.jpg",
    imageAlt: "Hair style services",
    items: [
      "Styling Haircut / Trim",
      "Artistic Haircut",
      "Wash + Cut + Blow Dry",
      "Wash & Blow Dry",
      "Split Ends Treatment",
    ],
  },
  {
    id: "balayage-highlights",
    title: "Balayage & Highlights",
    image: "/images/home/service-menu/balayage-highlights.jpg",
    imageAlt: "Balayage and highlights services",
    items: [
      "Semi-Partial Highlights",
      "Partial Highlights",
      "Full Head Highlights",
      "Balayage",
      "Artistic Balayage",
    ],
  },
  {
    id: "hair-treatments",
    title: "Hair Treatments",
    image: "/images/home/service-menu/hair-treatments.jpg",
    imageAlt: "Hair treatment services",
    items: ["Olaplex Treatment", "Gloss", "Botox Hair Treatment", "Brazilian Keratin"],
  },
  {
    id: "color",
    title: "Color",
    image: "/images/home/service-menu/color.jpg",
    imageAlt: "Hair color services",
    items: ["Toner", "Roots", "Single Process", "Double Process"],
  },
  {
    id: "beauty-care",
    title: "Beauty Care",
    image: "/images/home/service-menu/beauty-care.jpg",
    imageAlt: "Beauty care services",
    items: [
      "Special Occasions",
      "Hair Waves",
      "Updos",
      "Makeup Services",
      "Bridal Updos",
      "Bridal Makeup",
    ],
  },
  {
    id: "nails",
    title: "Nails",
    image: "/images/home/service-menu/nails.jpg",
    imageAlt: "Nail services",
    items: [
      "Manicure",
      "Pedicure",
      "Mani & Pedi",
      "French",
      "Cold Gel",
      "Gel on Natural Nails",
      "Nails Gel Sculpted",
      "Gel Removal without Service",
      "Gel Removal with Service",
      "Acrylic",
      "Fill in with Gel",
      "Fill in with Acrylic",
      "Nails Extension Removal without Service",
      "Extension Removal with Service",
      "Acrylic on Natural Nails",
      "Acrylic Sculpted",
      "French Sculpted",
      "French – Overlay & Tip",
      "Chrome",
      "Gel Overlay with Tips",
      "Gel Overlay without Tips",
      "Dip Powder",
      "Spa – Jelly / Paraffin",
    ],
  },
];