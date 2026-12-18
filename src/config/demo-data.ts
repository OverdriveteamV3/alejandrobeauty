import type { Category, Product } from "@/types/catalog";
import { demoBusiness } from "@/config/business";
import { slugify } from "@/lib/utils";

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

type Definition = [category: string, name: string, cents: number, featured?: boolean, durationMin?: number];

const definitions: Definition[] = [
  ["hair-styling", "Style Cut / Trim", 0, true, 60],
  ["hair-styling", "Wash + Cut + Blow Dry", 0, true, 90],
  ["haircuts", "Artistic Cut", 0, false, 75],
  ["balayage-highlights", "Partial Highlights", 0, true, 150],
  ["balayage-highlights", "Full Highlights", 0, false, 210],
  ["hair-coloring", "Root Color", 0, true, 120],
  ["hair-coloring", "Toner Refresh", 0, false, 45],
  ["hair-treatments", "Olaplex Treatment", 0, true, 45],
  ["hair-treatments", "Gloss Treatment", 0, false, 45],
  ["nail-services", "Manicure", 0, true, 45],
  ["nail-services", "Pedicure", 0, false, 60],
  ["beauty-treatments", "Special Occasion Makeup", 0, false, 60],
  ["beauty-treatments", "Updo Styling", 0, true, 75],
  ["consultations", "Color Consultation", 0, true, 30],
];

export const products: Product[] = definitions.map(([categorySlug, name, basePriceCents, featured, durationMin], index) => {
  const category = categories.find((item) => item.slug === categorySlug)!;
  const description =
    basePriceCents === 0
      ? `Starting price confirmed after consultation. Typical visit ${durationMin ?? 60} minutes.`
      : `Professional ${name.toLowerCase()} with our team.`;
  return {
    id: `00000000-0000-4000-8000-2${String(index + 1).padStart(11, "0")}`,
    businessId: demoBusiness.id,
    categoryId: category.id,
    categorySlug,
    name,
    slug: slugify(name),
    description,
    shortDescription: description,
    basePriceCents,
    imageUrl: category.image,
    gallery: [],
    ingredients: [],
    allergens: [],
    dietaryTags: [],
    isFeatured: Boolean(featured),
    isSeasonal: false,
    isAvailable: true,
    trackInventory: false,
    inventoryQuantity: null,
    sortOrder: index,
    modifierGroups: [],
    demo: true,
  };
});

export const events: Array<{
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
  description: string;
  image: string;
}> = [];