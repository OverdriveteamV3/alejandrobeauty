/** Google Maps search / directions link (opens the Maps app or site). */
export function googleMapsPlaceUrl(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Embeddable map preview (no API key; opens full Maps via separate link). */
export function googleMapsEmbedUrl(query: string) {
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}