import "server-only";

import fs from "fs/promises";
import path from "path";
import { randomUUID } from "node:crypto";
import {
  lookupServicePriceCents,
  parseServiceFromNotes,
  serviceDurationMinutes,
} from "@/lib/salon-crm/service-utils";
import {
  SEED_BOOKINGS,
  SEED_CONTACTS,
  SEED_SALES,
  SEED_STYLIST_PAYOUTS,
  SEED_STYLISTS,
} from "@/lib/salon-crm/seed";
import type {
  SalonBookingRecord,
  SalonBookingStatus,
  SalonContactRecord,
  SalonCrmFile,
  SalonSaleRecord,
  SalonStylistPayoutRecord,
  SalonStylistRecord,
} from "@/lib/salon-crm/types";

const FILE = path.join(process.cwd(), "data", "salon-crm.json");

async function readFile(): Promise<SalonCrmFile> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<SalonCrmFile>;
    return {
      bookings: parsed.bookings ?? [],
      contacts: parsed.contacts ?? [],
      stylists: parsed.stylists ?? [],
      bookingStatusOverrides: parsed.bookingStatusOverrides ?? {},
      bookingStartsAtOverrides: parsed.bookingStartsAtOverrides ?? {},
      bookingDeletedIds: parsed.bookingDeletedIds ?? [],
      stylistPayouts: parsed.stylistPayouts ?? [],
    };
  } catch {
    return {
      bookings: [],
      contacts: [],
      stylists: [],
      stylistPayouts: [],
      bookingStatusOverrides: {},
      bookingStartsAtOverrides: {},
      bookingDeletedIds: [],
    };
  }
}

async function writeFile(data: SalonCrmFile) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, `${JSON.stringify(data, null, 2)}\n`, "utf8");
}

function applyBookingOverrides(
  rows: SalonBookingRecord[],
  statusOverrides: Record<string, SalonBookingStatus>,
  startsAtOverrides: Record<string, string>,
) {
  const hasStatus = Object.keys(statusOverrides).length > 0;
  const hasStarts = Object.keys(startsAtOverrides).length > 0;
  if (!hasStatus && !hasStarts) return rows;
  return rows.map((row) => ({
    ...row,
    ...(statusOverrides[row.id] ? { status: statusOverrides[row.id]! } : {}),
    ...(startsAtOverrides[row.id] ? { startsAt: startsAtOverrides[row.id]! } : {}),
  }));
}

async function mergeAllBookings() {
  const file = await readFile();
  const byId = new Map<string, SalonBookingRecord>();
  for (const row of SEED_BOOKINGS) byId.set(row.id, row);
  for (const row of file.bookings) byId.set(row.id, row);
  const deleted = new Set(file.bookingDeletedIds ?? []);
  const merged = [...byId.values()]
    .filter((row) => !deleted.has(row.id))
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  return applyBookingOverrides(
    merged,
    file.bookingStatusOverrides ?? {},
    file.bookingStartsAtOverrides ?? {},
  );
}

function mergeContacts(live: SalonContactRecord[]) {
  const byId = new Map<string, SalonContactRecord>();
  for (const row of SEED_CONTACTS) byId.set(row.id, row);
  for (const row of live) byId.set(row.id, row);
  return [...byId.values()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

function mergeStylists(live: SalonStylistRecord[]) {
  const byId = new Map<string, SalonStylistRecord>();
  for (const row of SEED_STYLISTS) byId.set(row.id, row);
  for (const row of live) byId.set(row.id, row);
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export async function listSalonBookings() {
  return mergeAllBookings();
}

export async function listSalonContacts() {
  const file = await readFile();
  return mergeContacts(file.contacts);
}

export async function listSalonStylists() {
  const file = await readFile();
  return mergeStylists(file.stylists ?? []);
}

export async function listActiveStylistNames() {
  const stylists = await listSalonStylists();
  const names = stylists.filter((s) => s.active).map((s) => s.name);
  return names.length > 0 ? names : ["Alejandro Labrador"];
}

export type SalonStylistInput = {
  name: string;
  role?: string;
  email?: string;
  phone?: string;
};

export async function appendSalonStylist(input: SalonStylistInput) {
  const record: SalonStylistRecord = {
    id: `sty-${randomUUID()}`,
    name: input.name.trim(),
    role: input.role?.trim() ?? "",
    email: input.email?.trim() ?? "",
    phone: input.phone?.trim() ?? "",
    active: true,
    createdAt: new Date().toISOString(),
  };
  const file = await readFile();
  file.stylists = file.stylists ?? [];
  file.stylists.push(record);
  await writeFile(file);
  return record;
}

function mergeStylistPayouts(live: SalonStylistPayoutRecord[]) {
  const byId = new Map<string, SalonStylistPayoutRecord>();
  for (const row of SEED_STYLIST_PAYOUTS) byId.set(row.id, row);
  for (const row of live) byId.set(row.id, row);
  return [...byId.values()].sort((a, b) => b.paidAt.localeCompare(a.paidAt));
}

export async function listStylistPayouts() {
  const file = await readFile();
  return mergeStylistPayouts(file.stylistPayouts ?? []);
}

export type StylistPayoutInput = {
  stylistId: string;
  amountCents: number;
  note?: string;
  paidAt: string;
};

export async function appendStylistPayout(input: StylistPayoutInput) {
  const record: SalonStylistPayoutRecord = {
    id: `pay-${randomUUID()}`,
    stylistId: input.stylistId,
    amountCents: input.amountCents,
    note: input.note?.trim() ?? "",
    paidAt: input.paidAt,
    createdAt: new Date().toISOString(),
  };
  const file = await readFile();
  file.stylistPayouts = file.stylistPayouts ?? [];
  file.stylistPayouts.push(record);
  await writeFile(file);
  return record;
}

export async function setSalonStylistActive(id: string, active: boolean) {
  const file = await readFile();
  if (SEED_STYLISTS.some((s) => s.id === id)) {
    file.stylists = file.stylists ?? [];
    const existing = file.stylists.find((s) => s.id === id);
    const seed = SEED_STYLISTS.find((s) => s.id === id)!;
    if (existing) {
      existing.active = active;
    } else {
      file.stylists.push({ ...seed, active });
    }
  } else {
    const index = file.stylists?.findIndex((s) => s.id === id) ?? -1;
    if (index === -1) return false;
    file.stylists![index] = { ...file.stylists![index]!, active };
  }
  await writeFile(file);
  return true;
}

export async function listRecentSales(bookings: SalonBookingRecord[]): Promise<SalonSaleRecord[]> {
  const fromCompleted = bookings
    .filter((b) => b.status === "completed")
    .map((b) => ({
      id: `sale-${b.id}`,
      label: b.serviceName,
      amountCents: b.quoteCents,
      date: b.startsAt.slice(0, 10),
    }));
  const merged = [...SEED_SALES, ...fromCompleted];
  return merged
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 8);
}

export type WebsiteBookingInput = {
  type: string;
  date: string;
  time: string;
  name: string;
  email: string;
  phone: string;
  notes?: string;
};

export type AdminBookingInput = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  categoryId: string;
  serviceName: string;
  stylist: string;
  date: string;
  time: string;
  durationMinutes: number;
  quoteCents: number;
  depositCents: number;
  status: SalonBookingStatus;
  notes?: string;
};

export async function appendAdminBooking(input: AdminBookingInput) {
  const startsAt = new Date(`${input.date}T${input.time}:00`);
  const record: SalonBookingRecord = {
    id: `adm-${randomUUID()}`,
    source: "admin",
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim(),
    customerPhone: input.customerPhone.trim(),
    serviceName: input.serviceName,
    categoryId: input.categoryId,
    stylist: input.stylist,
    startsAt: startsAt.toISOString(),
    durationMinutes: input.durationMinutes,
    quoteCents: input.quoteCents,
    depositCents: input.depositCents,
    status: input.status,
    notes: input.notes?.trim() ?? "",
    createdAt: new Date().toISOString(),
  };
  const file = await readFile();
  file.bookings.push(record);
  await writeFile(file);
  return record;
}

export async function appendWebsiteBooking(input: WebsiteBookingInput) {
  const serviceName = parseServiceFromNotes(input.notes);
  const quoteCents = lookupServicePriceCents(serviceName);
  const durationMinutes = serviceDurationMinutes(serviceName);
  const startsAt = new Date(`${input.date}T${input.time}:00`);
  const record: SalonBookingRecord = {
    id: `web-${randomUUID()}`,
    source: "website",
    customerName: input.name,
    customerEmail: input.email,
    customerPhone: input.phone,
    serviceName,
    categoryId: input.type,
    stylist: "Alejandro Labrador",
    startsAt: startsAt.toISOString(),
    durationMinutes,
    quoteCents,
    depositCents: quoteCents >= 15000 ? 5000 : 0,
    status: "requested",
    notes: input.notes?.replace(/^Service:\s*.+?(?:\n|$)/m, "").trim() ?? "",
    createdAt: new Date().toISOString(),
  };
  const file = await readFile();
  file.bookings.push(record);
  await writeFile(file);
  return record;
}

export type WebsiteContactInput = {
  name: string;
  email: string;
  phone?: string;
  message: string;
};

export async function appendWebsiteContact(input: WebsiteContactInput) {
  const record: SalonContactRecord = {
    id: `web-${randomUUID()}`,
    source: "website",
    name: input.name,
    email: input.email,
    phone: input.phone ?? "",
    message: input.message,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  const file = await readFile();
  file.contacts.push(record);
  await writeFile(file);
  return record;
}

export async function updateSalonBookingStatus(id: string, status: SalonBookingStatus) {
  const file = await readFile();
  const index = file.bookings.findIndex((b) => b.id === id);
  if (index !== -1) {
    file.bookings[index] = { ...file.bookings[index]!, status };
  } else {
    file.bookingStatusOverrides = file.bookingStatusOverrides ?? {};
    file.bookingStatusOverrides[id] = status;
  }
  await writeFile(file);
  return true;
}

function bookingRecordFromInput(
  base: SalonBookingRecord,
  input: AdminBookingInput,
): SalonBookingRecord {
  const startsAt = new Date(`${input.date}T${input.time}:00`).toISOString();
  return {
    ...base,
    customerName: input.customerName.trim(),
    customerEmail: input.customerEmail.trim(),
    customerPhone: input.customerPhone.trim(),
    serviceName: input.serviceName,
    categoryId: input.categoryId,
    stylist: input.stylist,
    startsAt,
    durationMinutes: input.durationMinutes,
    quoteCents: input.quoteCents,
    depositCents: input.depositCents,
    status: input.status,
    notes: input.notes?.trim() ?? "",
  };
}

export async function updateSalonBooking(id: string, input: AdminBookingInput) {
  const file = await readFile();
  const index = file.bookings.findIndex((b) => b.id === id);
  let base: SalonBookingRecord | undefined =
    index !== -1 ? file.bookings[index] : SEED_BOOKINGS.find((b) => b.id === id);
  if (!base) return null;
  const updated = bookingRecordFromInput(base, input);
  if (index !== -1) file.bookings[index] = updated;
  else file.bookings.push(updated);
  if (file.bookingStatusOverrides?.[id]) delete file.bookingStatusOverrides[id];
  if (file.bookingStartsAtOverrides?.[id]) delete file.bookingStartsAtOverrides[id];
  await writeFile(file);
  return updated;
}

export async function deleteSalonBooking(id: string) {
  const file = await readFile();
  file.bookings = file.bookings.filter((b) => b.id !== id);
  if (SEED_BOOKINGS.some((b) => b.id === id)) {
    file.bookingDeletedIds = [...new Set([...(file.bookingDeletedIds ?? []), id])];
  }
  if (file.bookingStatusOverrides?.[id]) delete file.bookingStatusOverrides[id];
  if (file.bookingStartsAtOverrides?.[id]) delete file.bookingStartsAtOverrides[id];
  await writeFile(file);
  return true;
}

export async function rescheduleSalonBooking(id: string, startsAt: string, stylist?: string) {
  const file = await readFile();
  const index = file.bookings.findIndex((b) => b.id === id);
  const stylistPatch = stylist !== undefined ? { stylist } : {};
  if (index !== -1) {
    file.bookings[index] = { ...file.bookings[index]!, startsAt, ...stylistPatch };
  } else {
    const base = SEED_BOOKINGS.find((b) => b.id === id);
    if (!base) return false;
    file.bookings.push({ ...base, startsAt, ...stylistPatch });
    if (file.bookingStartsAtOverrides?.[id]) delete file.bookingStartsAtOverrides[id];
  }
  await writeFile(file);
  return true;
}

export function salonBookingToAdminRow(booking: SalonBookingRecord) {
  return {
    id: booking.id,
    customer_name: booking.customerName,
    customer_email: booking.customerEmail,
    starts_at: booking.startsAt,
    party_size: 1,
    status: booking.status,
    service_name: booking.serviceName,
    quote_cents: booking.quoteCents,
    duration_minutes: booking.durationMinutes,
    stylist: booking.stylist,
    source: booking.source,
    deposit_cents: booking.depositCents,
    notes: booking.notes,
    customer_phone: booking.customerPhone,
  };
}