import type { SalonBookingRecord, SalonStylistPayoutRecord } from "@/lib/salon-crm/types";

export function bookingsForStylistName(bookings: SalonBookingRecord[], stylistName: string) {
  return bookings
    .filter((b) => b.stylist === stylistName)
    .sort((a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime());
}

export function stylistRevenueSummary(bookings: SalonBookingRecord[]) {
  let collectedCents = 0;
  let pipelineCents = 0;
  let completedCount = 0;
  let upcomingCount = 0;

  for (const booking of bookings) {
    if (booking.status === "completed") {
      collectedCents += booking.quoteCents;
      completedCount += 1;
    } else if (booking.status === "cancelled") {
      continue;
    } else {
      pipelineCents += booking.quoteCents;
      upcomingCount += 1;
    }
  }

  return { collectedCents, pipelineCents, completedCount, upcomingCount, totalAppointments: bookings.length };
}

export function payoutsForStylist(payouts: SalonStylistPayoutRecord[], stylistId: string) {
  return payouts
    .filter((p) => p.stylistId === stylistId)
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt));
}

export function totalPaidOutCents(payouts: SalonStylistPayoutRecord[]) {
  return payouts.reduce((sum, row) => sum + row.amountCents, 0);
}