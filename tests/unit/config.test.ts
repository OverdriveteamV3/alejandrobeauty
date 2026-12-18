import { describe,expect,it } from "vitest";
import { featuresForPackage } from "@/config/features";
import { contrastRatio,isReadable } from "@/lib/permissions/contrast";
import { generateAvailableSlots } from "@/services/bookings/availability";
import { products } from "@/config/demo-data";

describe("service packages",()=>{it("enforces Essential boundaries",()=>{const f=featuresForPackage("ESSENTIAL");expect(f.menuEnabled).toBe(true);expect(f.checkoutEnabled).toBe(false);expect(f.bookingEnabled).toBe(false)});it("layers Hospitality Pro over Commerce",()=>{const f=featuresForPackage("HOSPITALITY_PRO");expect(f.checkoutEnabled&&f.bookingEnabled&&f.customerAccountsEnabled).toBe(true);expect(f.loyaltyEnabled).toBe(false)})});
describe("theme accessibility",()=>{it("measures contrast and rejects low contrast text",()=>{expect(contrastRatio("#000000","#FFFFFF")).toBe(21);expect(isReadable("#29231F","#F4EEE4")).toBe(true);expect(isReadable("#C9B89F","#F4EEE4")).toBe(false)})});
describe("booking slots",()=>{it("respects minimum notice and advance horizon",()=>{const now=new Date("2026-12-13T18:00:00");expect(generateAvailableSlots("2026-12-13",now)).toEqual([]);expect(generateAvailableSlots("2026-12-14",now).length).toBeGreaterThan(0);expect(generateAvailableSlots("2027-12-14",now)).toEqual([])})});
describe("demo catalog",()=>{it("contains salon service menu products with unique slugs",()=>{expect(products.length).toBeGreaterThan(40);expect(products.every(p=>p.demo)).toBe(true);expect(new Set(products.map(p=>p.slug)).size).toBe(products.length)});it("assigns starting prices to priced services",()=>{const manicure=products.find(p=>p.name==="Manicure");expect(manicure?.basePriceCents).toBeGreaterThan(0);expect(products.find(p=>p.name==="Color Consultation")?.basePriceCents).toBe(0)})});
