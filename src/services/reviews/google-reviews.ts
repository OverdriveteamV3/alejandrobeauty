export type GoogleReview = {
  authorName: string;
  rating: number;
  text: string;
  relativeTime?: string;
};

export type GoogleReviewsPayload = {
  rating?: number;
  userRatingCount?: number;
  reviews: GoogleReview[];
  placeId?: string;
  googleMapsUrl?: string;
  fetchedAt: string;
};

const cache = new Map<string, { at: number; data: GoogleReviewsPayload }>();
const TTL_MS = 1000 * 60 * 60 * 6;

export async function fetchGoogleReviews(): Promise<GoogleReviewsPayload | null> {
  const placeId = process.env.GOOGLE_PLACE_ID;
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  const mapsUrl =
    "https://www.google.com/maps/search/?api=1&query=Alejandro+Labrador+Beauty+Jackson+Heights";

  if (!placeId || !apiKey) {
    return null;
  }

  const cacheKey = placeId;
  const hit = cache.get(cacheKey);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;

  const url = new URL("https://maps.googleapis.com/maps/api/place/details/json");
  url.searchParams.set("place_id", placeId);
  url.searchParams.set("fields", "rating,user_ratings_total,reviews,url");
  url.searchParams.set("key", apiKey);

  const res = await fetch(url, { next: { revalidate: TTL_MS / 1000 } });
  if (!res.ok) return null;

  const json = (await res.json()) as {
    result?: {
      rating?: number;
      user_ratings_total?: number;
      url?: string;
      reviews?: Array<{ author_name: string; rating: number; text: string; relative_time_description?: string }>;
    };
  };

  const result = json.result;
  if (!result) return null;

  const data: GoogleReviewsPayload = {
    rating: result.rating,
    userRatingCount: result.user_ratings_total,
    googleMapsUrl: result.url ?? mapsUrl,
    placeId,
    fetchedAt: new Date().toISOString(),
    reviews: (result.reviews ?? []).slice(0, 6).map((r) => ({
      authorName: r.author_name,
      rating: r.rating,
      text: r.text,
      relativeTime: r.relative_time_description,
    })),
  };

  cache.set(cacheKey, { at: Date.now(), data });
  return data;
}