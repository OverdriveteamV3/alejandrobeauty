"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/permissions/require-admin";
import {
  appendAdminBooking,
  type AdminBookingInput,
  appendSalonStylist,
  appendStylistPayout,
  type SalonStylistInput,
  type StylistPayoutInput,
  setSalonStylistActive as persistSalonStylistActive,
  deleteSalonBooking,
  rescheduleSalonBooking,
  updateSalonBooking,
  updateSalonBookingStatus,
} from "@/lib/salon-crm/demo-store";
import type { SalonBookingRecord, SalonBookingStatus } from "@/lib/salon-crm/types";

export async function updateSalonAppointment(id: string, input: AdminBookingInput) {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  const record = await updateSalonBooking(id, input);
  if (!record) throw new Error("Appointment not found");
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
  return record;
}

export async function deleteSalonAppointment(id: string) {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  await deleteSalonBooking(id);
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}

export async function rescheduleSalonAppointment(id: string, startsAt: string, stylist?: string) {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  await rescheduleSalonBooking(id, startsAt, stylist);
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}

export async function setSalonBookingStatus(id: string, status: SalonBookingStatus) {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  await updateSalonBookingStatus(id, status);
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}

export async function createSalonAppointment(input: AdminBookingInput): Promise<SalonBookingRecord> {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  const record = await appendAdminBooking(input);
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
  return record;
}

export async function createStylistPayout(input: StylistPayoutInput) {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  const record = await appendStylistPayout(input);
  revalidatePath("/admin/stylists");
  return record;
}

export async function createSalonStylist(input: SalonStylistInput) {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  const record = await appendSalonStylist(input);
  revalidatePath("/admin");
  revalidatePath("/admin/stylists");
  revalidatePath("/admin/bookings");
  return record;
}

export async function setSalonStylistActive(id: string, active: boolean) {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  await persistSalonStylistActive(id, active);
  revalidatePath("/admin");
  revalidatePath("/admin/stylists");
  revalidatePath("/admin/bookings");
}