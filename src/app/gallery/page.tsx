import Image from "next/image";
import type { Metadata } from "next";
import { demoBusiness } from "@/config/business";
import { PageIntro } from "@/components/storefront/page-intro";
import { requireFeature } from "@/lib/permissions/features";
import { getServerI18n } from "@/i18n/server";

export const metadata: Metadata = {
  title: "Lookbook",
  description: "Salon hair, color, and beauty looks from Alejandro Labrador Beauty in Jackson Heights.",
};

export default async function GalleryPage() {
  requireFeature(demoBusiness, "galleryEnabled");
  const { t } = await getServerI18n();

  return (
    <>
      <PageIntro
        eyebrow={t("home.lookbookPageEyebrow")}
        title={t("home.lookbookPageTitle")}
        description={t("home.lookbookPageDescription")}
      />
      <div className="container-site grid auto-rows-[230px] grid-cols-2 gap-4 pb-20 md:auto-rows-[320px] md:grid-cols-3">
        {demoBusiness.gallery.map((image, index) => (
          <div
            key={image.src}
            className={`relative overflow-hidden rounded-[var(--radius-card)] ${index % 3 === 0 ? "row-span-2" : ""}`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="(max-width: 768px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 hover:scale-[1.02]"
            />
          </div>
        ))}
      </div>
    </>
  );
}