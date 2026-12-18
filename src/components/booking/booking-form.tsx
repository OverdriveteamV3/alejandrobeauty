"use client";

import { type FormEvent, type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, ChevronLeft, Clock3, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { demoBusiness as b } from "@/config/business";
import {
  bookingServiceCategories,
  getBookingCategory,
  type BookingCategoryId,
} from "@/config/booking-services";
import { cn, formatMoney } from "@/lib/utils";
import { PhoneInput } from "@/components/ui/phone-input";

const steps = [
  { id: 1, label: "Service" },
  { id: 2, label: "Time" },
  { id: 3, label: "Confirm" },
] as const;

function formatSlotLabel(slot: string) {
  return new Date(`2026-01-01T${slot}`).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

function buildSelectableDays(count: number) {
  const days: { iso: string; weekday: string; dayNum: number; month: string; isSunday: boolean }[] = [];
  const cursor = new Date();
  cursor.setHours(12, 0, 0, 0);

  for (let offset = 0; offset < count; offset++) {
    const d = new Date(cursor);
    d.setDate(cursor.getDate() + offset);
    const iso = d.toISOString().split("T")[0]!;
    days.push({
      iso,
      weekday: d.toLocaleDateString("en-US", { weekday: "short" }),
      dayNum: d.getDate(),
      month: d.toLocaleDateString("en-US", { month: "short" }),
      isSunday: d.getDay() === 0,
    });
  }
  return days;
}

function groupSlots(slots: string[]) {
  const morning: string[] = [];
  const afternoon: string[] = [];
  const evening: string[] = [];
  for (const slot of slots) {
    const hour = Number(slot.split(":")[0]);
    if (hour < 12) morning.push(slot);
    else if (hour < 17) afternoon.push(slot);
    else evening.push(slot);
  }
  return { morning, afternoon, evening };
}

export function BookingForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category");

  const [step, setStep] = useState(1);
  const [categoryId, setCategoryId] = useState<BookingCategoryId | "">("");
  const [service, setService] = useState("");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [time, setTime] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const dayStrip = useMemo(() => buildSelectableDays(Math.min(21, b.booking.advanceDays)), []);
  const category = categoryId ? getBookingCategory(categoryId) : undefined;
  const groupedSlots = useMemo(() => groupSlots(slots), [slots]);

  useEffect(() => {
    if (initialCategory && getBookingCategory(initialCategory)) {
      setCategoryId(initialCategory as BookingCategoryId);
    }
  }, [initialCategory]);

  const loadSlots = useCallback(async (nextDate: string) => {
    if (!nextDate) return;
    setLoadingSlots(true);
    const response = await fetch("/api/bookings/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: nextDate, partySize: 1 }),
    });
    const data = await response.json();
    setSlots(data.slots ?? []);
    setTime("");
    setLoadingSlots(false);
  }, []);

  useEffect(() => {
    if (step === 2 && date) loadSlots(date);
  }, [step, date, loadSlots]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!categoryId || !service || !date || !time) return;

    setSubmitting(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const serviceLine = `Service: ${service}`;
    const userNotes = typeof values.notes === "string" ? values.notes.trim() : "";
    const notes = userNotes ? `${serviceLine}\n\n${userNotes}` : serviceLine;

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Idempotency-Key": crypto.randomUUID() },
      body: JSON.stringify({
        type: categoryId,
        date,
        time,
        partySize: 1,
        name: values.name,
        email: values.email,
        phone: values.phone,
        notes,
      }),
    });
    const data = await response.json();
    if (response.ok || response.status === 202) router.push(data.confirmationUrl);
    else {
      setError(typeof data.error === "string" ? data.error : "Unable to submit. Please try again.");
      setSubmitting(false);
    }
  }

  const canContinueService = Boolean(categoryId && service);
  const canContinueTime = Boolean(date && time);

  const inputClass =
    "mt-2 min-h-12 w-full rounded-xl border border-border/80 bg-surface px-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

  return (
    <div className="salon-booking">
      <div className="salon-booking__layout">
        <div className="salon-booking__main card-elevated border border-border/40">
          <BookingProgress current={step} />

          {step === 1 && (
            <section className="salon-booking__section" aria-labelledby="booking-service-heading">
              <header className="salon-booking__section-head">
                <p className="salon-booking__kicker">
                  <Sparkles size={16} aria-hidden />
                  Step 1
                </p>
                <h2 id="booking-service-heading" className="salon-booking__title">
                  What would you like today?
                </h2>
                <p className="salon-booking__lede">Choose a category, then pick the service that fits.</p>
              </header>

              <div aria-label="Service categories" className="salon-booking__categories">
                {bookingServiceCategories.map((item) => {
                  const selected = categoryId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setCategoryId(item.id as BookingCategoryId);
                        setService("");
                      }}
                      className={cn("salon-booking__category", selected && "salon-booking__category--active")}
                    >
                      <span className="salon-booking__category-media">
                        <Image
                          src={item.image}
                          alt=""
                          width={96}
                          height={96}
                          className="salon-booking__category-img"
                        />
                      </span>
                      <span className="salon-booking__category-label">{item.title}</span>
                    </button>
                  );
                })}
              </div>

              {category && (
                <FiledGroup label="Select a service" className="mt-8">
                  <div className="salon-booking__services">
                    {category.items.map((item) => {
                      const selected = service === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() => setService(item.name)}
                          className={cn("salon-booking__service", selected && "salon-booking__service--active")}
                        >
                          <span className="salon-booking__service-label">{item.name}</span>
                          <span className="salon-booking__service-price">{formatMoney(item.priceCents)}</span>
                        </button>
                      );
                    })}
                  </div>
                </FiledGroup>
              )}
            </section>
          )}

          {step === 2 && (
            <section className="salon-booking__section" aria-labelledby="booking-time-heading">
              <header className="salon-booking__section-head">
                <p className="salon-booking__kicker">
                  <CalendarDays size={16} aria-hidden />
                  Step 2
                </p>
                <h2 id="booking-time-heading" className="salon-booking__title">
                  Pick your visit time
                </h2>
                <p className="salon-booking__lede">
                  Open Mon–Sat, 10 AM – 7 PM. We&apos;re closed Sundays.
                </p>
              </header>

              <FiledGroup label="Date">
                <div className="salon-booking__days" aria-label="Choose appointment date" role="listbox">
                  {dayStrip.map((day) => {
                    const selected = date === day.iso;
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        disabled={day.isSunday}
                        onClick={() => {
                          setDate(day.iso);
                          loadSlots(day.iso);
                        }}
                        className={cn(
                          "salon-booking__day",
                          selected && "salon-booking__day--active",
                          day.isSunday && "salon-booking__day--disabled",
                        )}
                      >
                        <span className="salon-booking__day-week">{day.weekday}</span>
                        <span className="salon-booking__day-num">{day.dayNum}</span>
                        <span className="salon-booking__day-month">{day.month}</span>
                      </button>
                    );
                  })}
                </div>
              </FiledGroup>

              <FiledGroup label="Time" className="mt-8">
                {!date ? (
                  <p className="text-sm text-muted-foreground">Select a date to see open times.</p>
                ) : loadingSlots ? (
                  <p className="text-sm text-muted-foreground">Loading times…</p>
                ) : slots.length === 0 ? (
                  <div className="salon-booking__empty-slots">
                    No openings on this day. Try another date or call{" "}
                    <a href={`tel:${b.contact.phone.replace(/\D/g, "")}`} className="font-medium text-foreground underline-offset-2 hover:underline">
                      {b.contact.phone}
                    </a>
                    .
                  </div>
                ) : (
                  <div className="space-y-6">
                    <SlotGroup
                      title="Morning"
                      slots={groupedSlots.morning}
                      selected={time}
                      onSelect={setTime}
                    />
                    <SlotGroup
                      title="Afternoon"
                      slots={groupedSlots.afternoon}
                      selected={time}
                      onSelect={setTime}
                    />
                    <SlotGroup title="Evening" slots={groupedSlots.evening} selected={time} onSelect={setTime} />
                  </div>
                )}
              </FiledGroup>
            </section>
          )}

          {step === 3 && (
            <section className="salon-booking__section" aria-labelledby="booking-confirm-heading">
              <header className="salon-booking__section-head">
                <p className="salon-booking__kicker">
                  <Clock3 size={16} aria-hidden />
                  Step 3
                </p>
                <h2 id="booking-confirm-heading" className="salon-booking__title">
                  Almost done
                </h2>
                <p className="salon-booking__lede">
                  We&apos;ll text or email you once your appointment is confirmed.
                </p>
              </header>

              <form onSubmit={submit} id="salon-booking-form" className="mt-6 space-y-4">
                <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Full name
                  <input name="name" required minLength={2} autoComplete="name" className={inputClass} />
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Email
                    <input name="email" required type="email" autoComplete="email" className={inputClass} />
                  </label>
                  <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Phone
                    <PhoneInput name="phone" required autoComplete="tel" className={inputClass} />
                  </label>
                </div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Notes <span className="font-normal normal-case text-muted-foreground/80">(optional)</span>
                  <textarea
                    name="notes"
                    rows={3}
                    maxLength={1000}
                    placeholder="Allergies, inspiration photo, preferred stylist…"
                    className={cn(inputClass, "resize-y py-3")}
                  />
                </label>
              </form>
            </section>
          )}

          {error && (
            <p role="alert" className="mt-5 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
              {error}
            </p>
          )}

          <footer className="salon-booking__footer">
            {step > 1 ? (
              <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>
                <ChevronLeft size={18} aria-hidden />
                Back
              </Button>
            ) : (
              <span />
            )}
            {step === 1 && (
              <Button
                type="button"
                variant="accent"
                disabled={!canContinueService}
                onClick={() => setStep(2)}
              >
                Choose time
              </Button>
            )}
            {step === 2 && (
              <Button type="button" variant="accent" disabled={!canContinueTime} onClick={() => setStep(3)}>
                Your details
              </Button>
            )}
            {step === 3 && (
              <Button type="submit" form="salon-booking-form" variant="accent" disabled={submitting}>
                {submitting ? "Sending…" : "Request appointment"}
              </Button>
            )}
          </footer>
        </div>

        <aside className="salon-booking__summary" aria-live="polite">
          <AppointmentSummary
            categoryTitle={category?.title}
            service={service}
            date={date}
            time={time}
            phone={b.contact.phone}
            address={b.contact.address}
          />
        </aside>
      </div>
    </div>
  );
}

function BookingProgress({ current }: { current: number }) {
  return (
    <nav className="salon-booking__progress" aria-label="Booking progress">
      <ol className="salon-booking__progress-list">
        {steps.map((item) => {
          const complete = current > item.id;
          const active = current === item.id;
          return (
            <li
              key={item.id}
              className={cn(
                "salon-booking__progress-item",
                active && "salon-booking__progress-item--active",
                complete && "salon-booking__progress-item--complete",
              )}
            >
              <span className="salon-booking__progress-dot">{complete ? "✓" : item.id}</span>
              <span className="salon-booking__progress-label">{item.label}</span>
            </li>
          );
        })}
      </ol>
      <div className="salon-booking__progress-bar" aria-hidden>
        <span
          className="salon-booking__progress-fill"
          style={{ width: `${((current - 1) / (steps.length - 1)) * 100}%` }}
        />
      </div>
    </nav>
  );
}

function SlotGroup({
  title,
  slots,
  selected,
  onSelect,
}: {
  title: string;
  slots: string[];
  selected: string;
  onSelect: (slot: string) => void;
}) {
  if (!slots.length) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      <div className="salon-booking__times mt-3">
        {slots.map((slot) => {
          const isSelected = selected === slot;
          return (
            <button
              key={slot}
              type="button"
              onClick={() => onSelect(slot)}
              className={cn("salon-booking__time", isSelected && "salon-booking__time--active")}
            >
              {formatSlotLabel(slot)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AppointmentSummary({
  categoryTitle,
  service,
  date,
  time,
  phone,
  address,
}: {
  categoryTitle?: string;
  service: string;
  date: string;
  time: string;
  phone: string;
  address: string;
}) {
  const dateLabel = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
      })
    : "—";
  const timeLabel = time ? formatSlotLabel(time) : "—";

  return (
    <div className="salon-booking__summary-card">
      <p className="salon-booking__summary-eyebrow">Your visit</p>
      <h3 className="salon-booking__summary-title">{service || "Select a service"}</h3>
      {categoryTitle && <p className="salon-booking__summary-meta">{categoryTitle}</p>}

      <dl className="salon-booking__summary-dl">
        <div>
          <dt>Date</dt>
          <dd>{dateLabel}</dd>
        </div>
        <div>
          <dt>Time</dt>
          <dd>{timeLabel}</dd>
        </div>
      </dl>

      <ul className="salon-booking__summary-notes">
        <li>Requests are reviewed by our team — not an automatic hold on the calendar yet.</li>
        <li>Need something sooner? Call {phone}.</li>
        <li>{address}</li>
      </ul>
    </div>
  );
}

function FiledGroup({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("min-w-0 border-0 p-0", className)}>
      <legend className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</legend>
      {children}
    </fieldset>
  );
}