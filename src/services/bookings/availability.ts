import { demoBusiness } from "@/config/business";

/** Salon hours: Mon–Sat 10:00–19:00 (America/New_York), Sunday closed. */
const OPEN_HOUR = 10;
const CLOSE_HOUR = 19;

export function generateAvailableSlots(date: string, now = new Date()) {
  const selected = new Date(`${date}T12:00:00`);
  if (Number.isNaN(selected.getTime())) return [];
  if (selected.getDay() === 0) return [];

  const minimum = now.getTime() + demoBusiness.booking.minimumNoticeMinutes * 60000;
  const horizon = now.getTime() + demoBusiness.booking.advanceDays * 86400000;
  const slotMs = demoBusiness.booking.slotMinutes * 60000;
  const closeAt = new Date(selected);
  closeAt.setHours(CLOSE_HOUR, 0, 0, 0);
  const slots: string[] = [];

  for (let hour = OPEN_HOUR; hour < CLOSE_HOUR; hour++) {
    for (let minute = 0; minute < 60; minute += demoBusiness.booking.slotMinutes) {
      const local = new Date(selected);
      local.setHours(hour, minute, 0, 0);
      const endsAt = local.getTime() + slotMs;
      if (local.getTime() >= minimum && local.getTime() <= horizon && endsAt <= closeAt.getTime()) {
        slots.push(`${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`);
      }
    }
  }
  return slots;
}
