import { homeServiceMenuCategories } from "@/config/home-service-menu";

/** Salon categories & menu lines used by the booking flow (shared with home service menu). */
export const bookingServiceCategories = homeServiceMenuCategories;

export type BookingCategoryId = (typeof bookingServiceCategories)[number]["id"];

export function getBookingCategory(id: string) {
  return bookingServiceCategories.find((category) => category.id === id);
}