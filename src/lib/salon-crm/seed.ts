import type {
  SalonBookingRecord,
  SalonContactRecord,
  SalonSaleRecord,
  SalonStylistPayoutRecord,
  SalonStylistRecord,
} from "@/lib/salon-crm/types";

export const SEED_STYLIST_PAYOUTS: SalonStylistPayoutRecord[] = [
  {
    id: "seed-payout-alejandro-1",
    stylistId: "seed-stylist-alejandro",
    amountCents: 185000,
    note: "December commission — color & cuts",
    paidAt: "2025-12-15",
    createdAt: "2025-12-15T18:00:00.000Z",
  },
  {
    id: "seed-payout-studio-1",
    stylistId: "seed-stylist-studio",
    amountCents: 42000,
    note: "Nails & assist — period ending Dec 1",
    paidAt: "2025-12-05",
    createdAt: "2025-12-05T16:00:00.000Z",
  },
];

export const SEED_STYLISTS: SalonStylistRecord[] = [
  {
    id: "seed-stylist-alejandro",
    name: "Alejandro Labrador",
    role: "Lead stylist & owner",
    email: "hello@alejandrolabrador.com",
    phone: "(718) 555-0100",
    active: true,
    createdAt: "2025-06-01T12:00:00.000Z",
  },
  {
    id: "seed-stylist-studio",
    name: "Studio team",
    role: "Support & nails",
    email: "",
    phone: "",
    active: true,
    createdAt: "2025-06-01T12:00:00.000Z",
  },
];

export const SEED_BOOKINGS: SalonBookingRecord[] = [
  {
    id: "seed-maria-torres",
    source: "seed",
    customerName: "María Torres",
    customerEmail: "maria.torres@example.com",
    customerPhone: "+17185550101",
    serviceName: "Balayage & Highlights",
    categoryId: "balayage-highlights",
    stylist: "Alejandro Labrador",
    startsAt: "2026-01-24T16:00:00.000Z",
    durationMinutes: 180,
    quoteCents: 28500,
    depositCents: 5000,
    status: "confirmed",
    notes: "Full balayage, toner & blowout.",
    createdAt: "2026-01-10T14:00:00.000Z",
  },
  {
    id: "seed-daniela-perez",
    source: "seed",
    customerName: "Daniela Pérez",
    customerEmail: "daniela.p@example.com",
    customerPhone: "+17185550102",
    serviceName: "Wash + Cut + Blow Dry",
    categoryId: "hair-style",
    stylist: "Alejandro Labrador",
    startsAt: "2026-01-22T18:30:00.000Z",
    durationMinutes: 75,
    quoteCents: 9500,
    depositCents: 0,
    status: "confirmed",
    notes: "",
    createdAt: "2026-01-08T11:00:00.000Z",
  },
  {
    id: "seed-isabel-ruiz",
    source: "seed",
    customerName: "Isabel Ruiz",
    customerEmail: "isabel.r@example.com",
    customerPhone: "+17185550103",
    serviceName: "Manicure",
    categoryId: "nails",
    stylist: "Studio team",
    startsAt: "2026-01-21T20:00:00.000Z",
    durationMinutes: 60,
    quoteCents: 1800,
    depositCents: 0,
    status: "completed",
    notes: "",
    createdAt: "2026-01-05T16:00:00.000Z",
  },
  {
    id: "seed-carmen-vega",
    source: "seed",
    customerName: "Carmen Vega",
    customerEmail: "carmen.v@example.com",
    customerPhone: "+17185550104",
    serviceName: "Roots",
    categoryId: "color",
    stylist: "Alejandro Labrador",
    startsAt: "2026-01-20T17:00:00.000Z",
    durationMinutes: 120,
    quoteCents: 12000,
    depositCents: 2500,
    status: "requested",
    notes: "",
    createdAt: "2026-01-12T09:00:00.000Z",
  },
];

export const SEED_CONTACTS: SalonContactRecord[] = [
  {
    id: "seed-contact-1",
    source: "seed",
    name: "Laura Méndez",
    email: "laura.m@example.com",
    phone: "+17185550105",
    message: "Hi — do you have availability for bridal makeup trials in March?",
    status: "new",
    createdAt: "2026-01-15T10:30:00.000Z",
  },
];

export const SEED_SALES: SalonSaleRecord[] = [
  { id: "seed-sale-1", label: "Olaplex Treatment", amountCents: 8500, date: "2026-01-15" },
  { id: "seed-sale-2", label: "Moroccanoil Shampoo", amountCents: 3200, date: "2026-01-14" },
  { id: "seed-sale-3", label: "Balayage & Highlights", amountCents: 28500, date: "2026-01-13" },
];

export const OVERVIEW_CHART_REVENUE = [
  { date: "Dec 17", revenue: 1420, orders: 18 },
  { date: "Dec 24", revenue: 1680, orders: 21 },
  { date: "Dec 31", revenue: 1890, orders: 24 },
  { date: "Jan 7", revenue: 2140, orders: 27 },
  { date: "Jan 14", revenue: 2480, orders: 31 },
];

export const OVERVIEW_EXPENSE_BREAKDOWN = [
  { name: "Payroll (Staff)", value: 42, amountCents: 690100 },
  { name: "Products", value: 24, amountCents: 394300 },
  { name: "Rent & Utilities", value: 15, amountCents: 246500 },
  { name: "Marketing", value: 9, amountCents: 147900 },
  { name: "Other", value: 10, amountCents: 164200 },
];