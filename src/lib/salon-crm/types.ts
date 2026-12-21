export type SalonBookingStatus = "requested" | "confirmed" | "completed" | "cancelled";

export type SalonBookingRecord = {
  id: string;
  source: "seed" | "website" | "admin";
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  categoryId: string;
  stylist: string;
  startsAt: string;
  durationMinutes: number;
  quoteCents: number;
  depositCents: number;
  status: SalonBookingStatus;
  notes: string;
  createdAt: string;
};

export type SalonContactRecord = {
  id: string;
  source: "seed" | "website" | "admin";
  name: string;
  email: string;
  phone: string;
  message: string;
  status: "new" | "read" | "replied";
  createdAt: string;
};

export type SalonSaleRecord = {
  id: string;
  label: string;
  amountCents: number;
  date: string;
};

export type SalonStylistRecord = {
  id: string;
  name: string;
  role: string;
  email: string;
  phone: string;
  active: boolean;
  createdAt: string;
};

export type SalonStylistPayoutRecord = {
  id: string;
  stylistId: string;
  amountCents: number;
  note: string;
  paidAt: string;
  createdAt: string;
};

export type SalonCrmFile = {
  bookings: SalonBookingRecord[];
  contacts: SalonContactRecord[];
  stylists?: SalonStylistRecord[];
  stylistPayouts?: SalonStylistPayoutRecord[];
  bookingStatusOverrides?: Record<string, SalonBookingStatus>;
  bookingStartsAtOverrides?: Record<string, string>;
  bookingDeletedIds?: string[];
};