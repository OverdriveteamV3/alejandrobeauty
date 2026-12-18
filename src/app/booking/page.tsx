import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingForm } from "@/components/booking/booking-form";
import { BookingPageHero } from "@/components/booking/booking-page-hero";
import { requireFeature } from "@/lib/permissions/features";
import { demoBusiness } from "@/config/business";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description: "Request a hair, nail, or beauty appointment at Alejandro Labrador Beauty in Jackson Heights.",
};

export default function BookingPage() {
  requireFeature(demoBusiness, "bookingEnabled");

  return (
    <>
      <BookingPageHero
        business={demoBusiness}
        eyebrow="Jackson Heights"
        title="Book your appointment."
        description="Three quick steps — pick your service, choose a time, and we’ll confirm by text or email."
      />
      <div className="container-site home-section pb-16 lg:pb-20">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Loading booking…</p>}>
          <BookingForm />
        </Suspense>
      </div>
    </>
  );
}