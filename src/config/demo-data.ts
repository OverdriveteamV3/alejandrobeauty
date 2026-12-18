import type { Category, Product } from "@/types/catalog";
import { demoBusiness } from "@/config/business";
import {
  homeServiceMenuCategories,
  serviceMenuCategorySlug,
} from "@/config/home-service-menu";
import { formatMoney, slugify } from "@/lib/utils";

const categoryDefinitions = [
  ["hair-styling", "Hair Styling", "Cuts, styling, blowouts and occasion looks.", "/images/hero/model-02.png"],
  ["haircuts", "Haircuts", "Style cuts, trims and artistic shapes.", "/images/hero/model-01.png"],
  ["balayage-highlights", "Balayage & Highlights", "Partial, full and specialty lightening.", "/images/hero/model-04.png"],
  ["hair-coloring", "Hair Coloring", "Roots, toners and color processes.", "/images/hero/model-03.png"],
  ["hair-treatments", "Hair Treatments", "Olaplex, gloss and restorative care.", "/images/hero/model-05.png"],
  ["nail-services", "Nail Services", "Manicure, pedicure and gel care.", "/images/hero/model-03.png"],
  ["beauty-treatments", "Beauty Treatments", "Lashes, brows, makeup and special events.", "/images/hero/model-02.png"],
  ["consultations", "Consultations", "Personalized plan before color or major changes.", "/images/hero/model-01.png"],
] as const;

export const categories: Category[] = categoryDefinitions.map(([slug, name, description, image], index) => ({
  id: `00000000-0000-4000-8000-1000000000${String(index + 1).padStart(2, "0")}`,
  businessId: demoBusiness.id,
  name,
  slug,
  description,
  image,
  sortOrder: index,
}));

const featuredServiceNames = new Set([
  "Styling Haircut / Trim",
  "Wash + Cut + Blow Dry",
  "Partial Highlights",
  "Balayage",
  "Roots",
  "Olaplex Treatment",
  "Manicure",
  "Updos",
]);

function serviceDescription(name: string, priceCents: number) {
  return `From ${formatMoney(priceCents)}. Final price is confirmed at your consultation.`;
}

const menuProducts: Product[] = homeServiceMenuCategories.flatMap((menuCategory) => {
  const categorySlug = serviceMenuCategorySlug[menuCategory.id];
  const category = categories.find((item) => item.slug === categorySlug);
  if (!category) return [];

  return menuCategory.items.map((item, itemIndex) => {
    const description = serviceDescription(item.name, item.priceCents);
    const sortBase = categories.findIndex((c) => c.slug === categorySlug) * 100 + itemIndex;
    return {
      id: `00000000-0000-4000-8000-3${String(sortBase).padStart(11, "0")}`,
      businessId: demoBusiness.id,
      categoryId: category.id,
      categorySlug,
      name: item.name,
      slug: slugify(item.name),
      description,
      shortDescription: description,
      basePriceCents: item.priceCents,
      imageUrl: category.image,
      gallery: [],
      ingredients: [],
      allergens: [],
      dietaryTags: [],
      isFeatured: featuredServiceNames.has(item.name),
      isSeasonal: false,
      isAvailable: true,
      trackInventory: false,
      inventoryQuantity: null,
      sortOrder: sortBase,
      modifierGroups: [],
      demo: true,
    };
  });
});

const consultationCategory = categories.find((item) => item.slug === "consultations")!;

export const products: Product[] = [
  ...menuProducts,
  {
    id: "00000000-0000-4000-8000-299999999001",
    businessId: demoBusiness.id,
    categoryId: consultationCategory.id,
    categorySlug: "consultations",
    name: "Color Consultation",
    slug: "color-consultation",
    description: "Complimentary planning visit before major color or chemical services.",
    shortDescription: "Complimentary before major color work.",
    basePriceCents: 0,
    imageUrl: consultationCategory.image,
    gallery: [],
    ingredients: [],
    allergens: [],
    dietaryTags: [],
    isFeatured: true,
    isSeasonal: false,
    isAvailable: true,
    trackInventory: false,
    inventoryQuantity: null,
    sortOrder: 999,
    modifierGroups: [],
    demo: true,
  },
];

export const events: Array<{
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  description: string;
  image: string;
}> = [];