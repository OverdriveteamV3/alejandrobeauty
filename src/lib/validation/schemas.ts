import { z } from "zod";
import { isCompleteUSPhone } from "@/lib/phone";

const usPhoneRequired = z
  .string()
  .trim()
  .min(1, "Phone number is required")
  .max(40)
  .refine(isCompleteUSPhone, "Enter a valid 10-digit phone number");

const usPhoneOptional = z
  .string()
  .trim()
  .max(40)
  .optional()
  .refine((value) => !value || isCompleteUSPhone(value), "Enter a valid 10-digit phone number");

export const emailSchema = z.object({ email: z.email().max(320) });
export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.email().max(320),
  phone: usPhoneOptional,
  message: z.string().trim().min(10).max(2000),
});
export const modifierSchema = z.object({ groupId: z.string().max(100), optionId: z.string().max(100) });
export const cartLineSchema = z.object({ key: z.string().default(""), productId: z.uuid(), quantity: z.number().int().min(1).max(99), modifiers: z.array(modifierSchema).max(20), instructions: z.string().max(240).default("") });
export const checkoutSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.email().max(320),
    phone: usPhoneRequired,
  }),
  fulfillment: z.enum(["pickup", "delivery"]), scheduledFor: z.union([z.literal(""), z.iso.datetime()]).optional(),
  address: z.object({ line1: z.string().min(3).max(200), city: z.string().min(2).max(100), postalCode: z.string().min(3).max(20) }).optional(),
  instructions: z.string().max(500).optional(), discountCode: z.string().max(50).optional(), tipCents: z.number().int().min(0).max(10000).default(0),
  lines: z.array(cartLineSchema).min(1).max(50), idempotencyKey: z.uuid(),
});
const legacyBookingTypes = ["table", "private", "cart"] as const;
const salonBookingTypes = [
  "hair-style",
  "balayage-highlights",
  "hair-treatments",
  "color",
  "beauty-care",
  "nails",
] as const;

export const bookingSchema = z.object({
  type: z.enum([...legacyBookingTypes, ...salonBookingTypes]),
  date: z.iso.date(),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  partySize: z.number().int().min(1).max(100),
  name: z.string().min(2).max(120),
  email: z.email(),
  phone: usPhoneRequired,
  notes: z.string().max(1000).optional(),
});
