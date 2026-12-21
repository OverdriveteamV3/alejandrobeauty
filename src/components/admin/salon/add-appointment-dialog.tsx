"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { createSalonAppointment } from "@/app/admin/crm-actions";
import { PhoneInput } from "@/components/ui/phone-input";
import { isCompleteUSPhone } from "@/lib/phone";
import { homeServiceMenuCategories } from "@/config/home-service-menu";
import { lookupServicePriceCents, serviceDurationMinutes } from "@/lib/salon-crm/service-utils";
import type { SalonBookingRecord, SalonBookingStatus } from "@/lib/salon-crm/types";

const STATUSES: { id: SalonBookingStatus; label: string }[] = [
  { id: "confirmed", label: "Confirmed" },
  { id: "requested", label: "Quote / request" },
];

function formatDateInput(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function serviceKey(categoryId: string, serviceName: string) {
  return `${categoryId}\u0000${serviceName}`;
}

const SERVICE_OPTIONS = homeServiceMenuCategories.flatMap((category) =>
  category.items.map((item) => ({
    key: serviceKey(category.id, item.name),
    categoryId: category.id,
    categoryTitle: category.title,
    name: item.name,
    priceCents: item.priceCents,
  })),
);

type AddAppointmentDialogProps = {
  open: boolean;
  defaultDate: Date;
  stylists: string[];
  onClose: () => void;
  onCreated: (appointment: SalonBookingRecord) => void;
};

export function AddAppointmentDialog({
  open,
  defaultDate,
  stylists,
  onClose,
  onCreated,
}: AddAppointmentDialogProps) {
  const defaultService = SERVICE_OPTIONS[0]!;
  const roster = useMemo(
    () => (stylists.length > 0 ? stylists : ["Alejandro Labrador"]),
    [stylists],
  );
  const [serviceKeyValue, setServiceKeyValue] = useState(defaultService.key);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [stylist, setStylist] = useState(roster[0]!);
  const [date, setDate] = useState(formatDateInput(defaultDate));
  const [time, setTime] = useState("10:00");
  const [durationMinutes, setDurationMinutes] = useState(() =>
    serviceDurationMinutes(defaultService.name),
  );
  const [quoteDollars, setQuoteDollars] = useState(() => (defaultService.priceCents / 100).toFixed(2));
  const [depositDollars, setDepositDollars] = useState("0");
  const [status, setStatus] = useState<SalonBookingStatus>("confirmed");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const selectedService = useMemo(
    () => SERVICE_OPTIONS.find((o) => o.key === serviceKeyValue) ?? defaultService,
    [serviceKeyValue, defaultService],
  );

  useEffect(() => {
    if (open) setDate(formatDateInput(defaultDate));
  }, [open, defaultDate]);

  useEffect(() => {
    if (!roster.includes(stylist)) setStylist(roster[0]!);
  }, [roster, stylist]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  function onServiceChange(key: string) {
    setServiceKeyValue(key);
    const option = SERVICE_OPTIONS.find((o) => o.key === key);
    if (!option) return;
    setDurationMinutes(serviceDurationMinutes(option.name));
    setQuoteDollars((lookupServicePriceCents(option.name) / 100).toFixed(2));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const quoteCents = Math.round(Number.parseFloat(quoteDollars) * 100);
    const depositCents = Math.round(Number.parseFloat(depositDollars || "0") * 100);
    if (!Number.isFinite(quoteCents) || quoteCents < 0) {
      setError("Enter a valid service quote.");
      setSaving(false);
      return;
    }
    if (!isCompleteUSPhone(customerPhone)) {
      setError("Enter a valid 10-digit US phone number.");
      setSaving(false);
      return;
    }
    try {
      const record = await createSalonAppointment({
        customerName,
        customerEmail,
        customerPhone: customerPhone.trim(),
        categoryId: selectedService.categoryId,
        serviceName: selectedService.name,
        stylist,
        date,
        time,
        durationMinutes,
        quoteCents,
        depositCents,
        status,
        notes,
      });
      onCreated(record);
      setCustomerName("");
      setCustomerEmail("");
      setCustomerPhone("");
      setNotes("");
      onClose();
    } catch {
      setError("Could not save appointment. Try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <div className="salon-admin-modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="salon-admin-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-appointment-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="salon-admin-modal__head">
          <div>
            <p className="salon-admin-modal__eyebrow">Calendar</p>
            <h2 id="add-appointment-title" className="salon-admin-modal__title">
              Add appointment
            </h2>
          </div>
          <button type="button" className="salon-admin-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} aria-hidden />
          </button>
        </header>

        <form className="salon-admin-modal__form" onSubmit={submit}>
          <div className="salon-admin-modal__grid">
            <label className="salon-admin-field salon-admin-field--full">
              <span>Client name</span>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                autoComplete="name"
              />
            </label>
            <label className="salon-admin-field">
              <span>Email</span>
              <input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </label>
            <label className="salon-admin-field">
              <span>Phone</span>
              <PhoneInput
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                required
                autoComplete="tel"
                className="salon-admin-field__input tabular-nums"
              />
            </label>
            <label className="salon-admin-field salon-admin-field--full">
              <span>Service</span>
              <select
                value={serviceKeyValue}
                onChange={(e) => onServiceChange(e.target.value)}
                required
              >
                {homeServiceMenuCategories.map((category) => (
                  <optgroup key={category.id} label={category.title}>
                    {category.items.map((item) => {
                      const key = serviceKey(category.id, item.name);
                      return (
                        <option key={key} value={key}>
                          {item.name}
                        </option>
                      );
                    })}
                  </optgroup>
                ))}
              </select>
            </label>
            <label className="salon-admin-field">
              <span>Stylist</span>
              <select value={stylist} onChange={(e) => setStylist(e.target.value)} required>
                {roster.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label className="salon-admin-field">
              <span>Status</span>
              <select value={status} onChange={(e) => setStatus(e.target.value as SalonBookingStatus)}>
                {STATUSES.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="salon-admin-field">
              <span>Date</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
            </label>
            <label className="salon-admin-field">
              <span>Start time</span>
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </label>
            <label className="salon-admin-field">
              <span>Duration (minutes)</span>
              <input
                type="number"
                min={15}
                step={15}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                required
              />
            </label>
            <label className="salon-admin-field">
              <span>Service quote (USD)</span>
              <input
                type="number"
                min={0}
                step={0.01}
                value={quoteDollars}
                onChange={(e) => setQuoteDollars(e.target.value)}
                required
              />
            </label>
            <label className="salon-admin-field">
              <span>Deposit (USD)</span>
              <input
                type="number"
                min={0}
                step={0.01}
                value={depositDollars}
                onChange={(e) => setDepositDollars(e.target.value)}
              />
            </label>
            <label className="salon-admin-field salon-admin-field--full">
              <span>Notes</span>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Internal notes, color formula, preferences…"
              />
            </label>
          </div>

          {error && (
            <p className="salon-admin-modal__error" role="alert">
              {error}
            </p>
          )}

          <footer className="salon-admin-modal__foot">
            <button type="button" className="salon-admin-btn-outline" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="salon-admin-btn-primary salon-admin-btn-primary--inline" disabled={saving}>
              {saving ? "Saving…" : "Add to calendar"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
}