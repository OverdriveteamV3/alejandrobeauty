import Link from "next/link";
import { Star } from "lucide-react";
import { fetchGoogleReviews } from "@/services/reviews/google-reviews";
import { getServerI18n } from "@/i18n/server";
import { demoBusiness } from "@/config/business";

const fallbackReviews = [
  {
    authorName: "Daniela Rivera",
    text: "Quedé fascinada con tu bello trabajo. Me diste un excelente servicio y tienes un equipo genial.",
  },
  {
    authorName: "Isabel Cristina",
    text: "Desde mi primera cita me encantó su calidad humana y su gran capacidad de saber escuchar.",
  },
  {
    authorName: "Elizabeth Perez",
    text: "El mejor salón, cada vez que voy me enamoro más del excelente trabajo que hace Alejandro.",
  },
] as const;

export async function GoogleReviewsSection() {
  const { t } = await getServerI18n();
  const live = await fetchGoogleReviews();
  const mapsUrl = live?.googleMapsUrl ?? demoBusiness.contact.mapsUrl;
  const reviews = live?.reviews.length
    ? live.reviews
    : fallbackReviews.map((r) => ({ ...r, rating: 5, relativeTime: undefined }));

  return (
    <section className="home-section bg-surface">
      <div className="container-site">
        <ReviewsHeader rating={live?.rating} count={live?.userRatingCount} t={t} live={Boolean(live)} />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {reviews.slice(0, 3).map((review) => (
            <article key={review.authorName + review.text.slice(0, 24)} className="border border-border bg-white p-6">
              <div className="flex gap-0.5 text-[var(--primary)]" aria-hidden>
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} fill={i < (review.rating ?? 5) ? "currentColor" : "none"} />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-foreground/85">&ldquo;{review.text}&rdquo;</p>
              <p className="mt-4 text-xs font-semibold tracking-wide uppercase">{review.authorName}</p>
              {review.relativeTime && (
                <p className="mt-1 text-[11px] text-muted-foreground">{review.relativeTime}</p>
              )}
            </article>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold tracking-wide text-[var(--primary)] uppercase underline-offset-4 hover:underline"
          >
            {t("home.reviewsViewGoogle")}
          </Link>
          <Link
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold tracking-wide text-foreground uppercase underline-offset-4 hover:underline"
          >
            {t("home.reviewsLeave")}
          </Link>
        </div>
        {!live && (
          <p className="mt-4 text-xs text-muted-foreground">{t("home.reviewsSampleNote")}</p>
        )}
      </div>
    </section>
  );
}

function ReviewsHeader({
  rating,
  count,
  t,
  live,
}: {
  rating?: number;
  count?: number;
  t: (path: string) => string;
  live: boolean;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.2em] text-muted-foreground uppercase">{t("home.reviewsEyebrow")}</p>
        <h2 className="mt-2 font-serif text-3xl text-foreground md:text-4xl">{t("home.reviewsTitle")}</h2>
      </div>
      {live && rating != null && (
        <p className="text-sm text-muted-foreground">
          <span className="font-serif text-2xl text-foreground">{rating.toFixed(1)}</span>
          {count != null && (
            <span className="ml-2">
              ({count} {t("home.reviewsCountLabel")})
            </span>
          )}
        </p>
      )}
    </div>
  );
}