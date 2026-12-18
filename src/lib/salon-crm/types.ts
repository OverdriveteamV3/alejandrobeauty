export type SalonBookingStatus = "requested" | "confirmed" | "completed" | "cancelled";

export type SalonBookingRecord = {
  id: string;
  source: "seed" | "website";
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
  source: "seed" | "website";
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

export type SalonCrmFile = {
  bookings: SalonBookingRecord[];
  contacts: SalonContactRecord[];
  bookingStatusOverrides?: Record<string, SalonBookingStatus>;
};