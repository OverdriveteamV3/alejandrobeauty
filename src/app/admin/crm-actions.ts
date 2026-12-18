"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/permissions/require-admin";
import { updateSalonBookingStatus } from "@/lib/salon-crm/demo-store";
import type { SalonBookingStatus } from "@/lib/salon-crm/types";

export async function setSalonBookingStatus(id: string, status: SalonBookingStatus) {
  const access = await requireAdmin();
  if (!access) throw new Error("Unauthorized");
  await updateSalonBookingStatus(id, status);
  revalidatePath("/admin");
  revalidatePath("/admin/bookings");
}