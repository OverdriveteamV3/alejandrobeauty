import { homeServiceMenuCategories } from "@/config/home-service-menu";

const priceByName = new Map(
  homeServiceMenuCategories.flatMap((category) =>
    category.items.map((item) => [item.name, item.priceCents] as const),
  ),
);

export function parseServiceFromNotes(notes?: string | null) {
  const match = notes?.match(/^Service:\s*(.+?)(?:\n|$)/m);
  return match?.[1]?.trim() ?? "Salon visit";
}

export function lookupServicePriceCents(serviceName: string) {
  return priceByName.get(serviceName) ?? 8500;
}

export function serviceDurationMinutes(serviceName: string) {
  const lower = serviceName.toLowerCase();
  if (lower.includes("balayage") || lower.includes("highlight")) return 180;
  if (lower.includes("color") || lower.includes("roots") || lower.includes("toner")) return 120;
  if (lower.includes("updo") || lower.includes("makeup") || lower.includes("bridal")) return 90;
  if (lower.includes("mani") || lower.includes("pedi") || lower.includes("nail")) return 60;
  if (lower.includes("cut") || lower.includes("trim") || lower.includes("blow")) return 75;
  return 90;
}

export const APPOINTMENT_PASTELS = [
  { bg: "#F3E8FF", border: "#D8B4FE", text: "#5B21B6" },
  { bg: "#EDE9FE", border: "#C4B5FD", text: "#4C1D95" },
  { bg: "#EFF6FF", border: "#93C5FD", text: "#1E40AF" },
  { bg: "#ECFDF5", border: "#6EE7B7", text: "#047857" },
  { bg: "#FFF1F2", border: "#FDA4AF", text: "#BE123C" },
  { bg: "#FFF7ED", border: "#FDBA74", text: "#C2410C" },
  { bg: "#FEF9C3", border: "#FDE047", text: "#A16207" },
  { bg: "#F0FDFA", border: "#5EEAD4", text: "#0F766E" },
  { bg: "#FDF2F8", border: "#F9A8D4", text: "#9D174D" },
  { bg: "#F5F3FF", border: "#A5B4FC", text: "#3730A3" },
  { bg: "#FAF5FF", border: "#E9D5FF", text: "#6B21A8" },
  { bg: "#E0F2FE", border: "#7DD3FC", text: "#0369A1" },
] as const;

export type AppointmentPastel = (typeof APPOINTMENT_PASTELS)[number];

export function pastelIndexForKey(key: string) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) hash = (hash + key.charCodeAt(i) * (i + 1)) % APPOINTMENT_PASTELS.length;
  return hash;
}

/** Stable pseudo-random pastel per appointment id (varied colors across the calendar). */
export function pastelForAppointmentId(id: string): AppointmentPastel {
  return APPOINTMENT_PASTELS[pastelIndexForKey(id)]!;
}

export function shuffleAppointmentPastels(ids: string[]) {
  const pool = [...APPOINTMENT_PASTELS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  const uniqueIds = [...new Set(ids)].sort();
  const map = new Map<string, AppointmentPastel>();
  uniqueIds.forEach((id, index) => {
    map.set(id, pool[index % pool.length]!);
  });
  return map;
}