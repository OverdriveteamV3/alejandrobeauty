import Link from "next/link";
import type { Metadata } from "next";
import { ArrowUpRight, MapPin, Phone } from "lucide-react";
import { PageIntro } from "@/components/storefront/page-intro";
import { Button } from "@/components/ui/button";
import { demoBusiness } from "@/config/business";
import { getServerI18n } from "@/i18n/server";
import { localizeBusiness } from "@/i18n/localize-business";
import { googleMapsEmbedUrl, googleMapsPlaceUrl } from "@/lib/maps";

export const metadata: Metadata = {
  title: "Directions",
  description: "Find Alejandro Labrador Beauty at 84-21 37th Ave, Jackson Heights, NY.",
};

export default async function DirectionsPage() {
  const { locale, t } = await getServerI18n();
  const b = localizeBusiness(demoBusiness, locale);
  const tel = b.contact.phone.replace(/\D/g, "");
  const mapsQuery = `Alejandro Labrador Beauty ${b.contact.address}`;
  const mapsOpenUrl = b.contact.mapsUrl || googleMapsPlaceUrl(mapsQuery);
  const embedUrl = googleMapsEmbedUrl(mapsQuery);

  return (
    <>
      <PageIntro
        eyebrow={t("pages.directions.eyebrow")}
        title={t("pages.directions.title")}
        description={t("pages.directions.description")}
      />

      <div className="container-site pb-20">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,1fr)] lg:gap-10">
          <div className="directions-map relative min-h-[320px] overflow-hidden rounded-2xl border border-border/60 bg-surface md:min-h-[420px]">
            <iframe
              title={t("pages.directions.mapTitle")}
              src={embedUrl}
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <aside className="flex flex-col gap-6 rounded-2xl border border-border/60 bg-surface p-6">
            <div>
              <p className="flex gap-2 text-sm leading-6">
                <MapPin size={18} className="mt-0.5 shrink-0 text-primary" aria-hidden />
                <span>
                  <span className="font-semibold text-foreground">{b.name}</span>
                  <br />
                  {b.contact.address}
                </span>
              </p>
              <a
                href={`tel:${tel}`}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium hover:text-primary"
              >
                <Phone size={16} className="text-primary" aria-hidden />
                {b.contact.phone}
              </a>
            </div>

            <ul className="space-y-2 border-t border-border/60 pt-5 text-xs">
              {b.hours.map((row) => (
                <li key={row.day} className="flex justify-between gap-4">
                  <span className="font-medium text-foreground">{row.day}</span>
                  <span className="text-muted-foreground">
                    {row.closed ? row.opens : `${row.opens} – ${row.closes}`}
                  </span>
                </li>
              ))}
            </ul>

            <OpenMapsButton mapsOpenUrl={mapsOpenUrl} t={t} />

            <p className="text-xs leading-5 text-muted-foreground">{t("pages.directions.openMapsHint")}</p>

            <Button asChild variant="ghost" className="mt-auto justify-start px-0 text-primary hover:bg-transparent">
              <Link href="/about">{t("pages.directions.backCta")}</Link>
            </Button>
          </aside>
        </div>
      </div>
    </>
  );
}

function OpenMapsButton({
  mapsOpenUrl,
  t,
}: {
  mapsOpenUrl: string;
  t: (key: string) => string;
}) {
  return (
    <Button asChild variant="accent" className="min-h-12 w-full">
      <a href={mapsOpenUrl} target="_blank" rel="noopener noreferrer">
        {t("pages.directions.openMapsCta")}
        <ArrowUpRight size={16} aria-hidden />
      </a>
    </Button>
  );
}