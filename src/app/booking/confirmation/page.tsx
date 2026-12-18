import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function BookingConfirmation({
  searchParams,
}: PageProps<"/booking/confirmation">) {
  const query = await searchParams;
  const reference = typeof query.reference === "string" ? query.reference : "";
  const demo = reference.startsWith("DEMO-");

  return (
    <div className="container-site max-w-2xl py-20 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success text-white">
        <Check aria-hidden />
      </div>
      <p className="eyebrow mt-7 text-primary">Request received</p>
      <h1 className="display-title mt-4 text-[clamp(2.25rem,6vw,3.25rem)]">We&apos;ll be in touch soon.</h1>
      <p className="mt-5 text-sm leading-7 text-muted-foreground">
        {demo
          ? "This is a booking-flow preview. Connect Supabase to save appointments and manage stylist availability."
          : "Your appointment request is in our queue. We’ll confirm your date and time shortly."}
      </p>
      <div className="mt-8 rounded-2xl border border-border/70 bg-surface p-5 text-sm">
        Reference: <strong>{reference}</strong>
      </div>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild variant="accent">
          <Link href="/booking">Book another visit</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}