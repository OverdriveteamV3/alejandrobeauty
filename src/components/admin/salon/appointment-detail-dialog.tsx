"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Pencil,
  Scissors,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import {
  deleteSalonAppointment,
  updateSalonAppointment,
} from "@/app/admin/crm-actions";
import type { SalonCalendarAppointment } from "@/components/admin/salon/salon-appointments-calendar";
import { PhoneInput } from "@/components/ui/phone-input";
import { homeServiceMenuCategories } from "@/config/home-service-menu";
import { isCompleteUSPhone } from "@/lib/phone";
import { lookupServicePriceCents, serviceDurationMinutes } from "@/lib/salon-crm/service-utils";
import type { SalonBookingRecord, SalonBookingStatus } from "@/lib/salon-crm/types";
import { formatMoney } from "@/lib/utils";

const EDIT_STATUSES: { id: SalonBookingStatus; label: string }[] = [
  { id: "confirmed", label: "Confirmed" },
  { id: "requested", label: "Quote / request" },
  { id: "completed", label: "Closed / paid" },
  { id: "cancelled", label: "Cancelled" },
];

function formatDateInput(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatTimeInput(date: Date) {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

function serviceKey(categoryId: string, serviceName: string) {
  return `${categoryId}\u0000${serviceName}`;
}

const SERVICE_OPTIONS = homeServiceMenuCategories.flatMap((category) =>
  category.items.map((item) => ({
    key: serviceKey(category.id, item.name),
    categoryId: category.id,
    name: item.name,
  })),
);

function resolveServiceKey(serviceName: string) {
  const match = SERVICE_OPTIONS.find((o) => o.name === serviceName);
  return match?.key ?? SERVICE_OPTIONS[0]!.key;
}

function statusLabel(status: SalonBookingStatus) {
  if (status === "completed") return "Closed";
  if (status === "requested") return "Quote / request";
  if (status === "cancelled") return "Cancelled";
  return "Confirmed";
}

type AppointmentDetailDialogProps = {
  open: boolean;
  appointment: SalonCalendarAppointment | null;
  stylists: string[];
  onClose: () => void;
  onUpdated: (booking: SalonBookingRecord) => void;
  onDeleted: (id: string) => void;
};

export function AppointmentDetailDialog({
  open,
  appointment,
  stylists,
  onClose,
  onUpdated,
  onDeleted,
}: AppointmentDetailDialogProps) {
  const roster = useMemo(
    () => (stylists.length > 0 ? stylists : ["Alejandro Labrador"]),
    [stylists],
  );
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [serviceKeyValue, setServiceKeyValue] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [stylist, setStylist] = useState(roster[0]!);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [durationMinutes, setDurationMinutes] = useState(75);
  const [quoteDollars, setQuoteDollars] = useState("0");
  const [depositDollars, setDepositDollars] = useState("0");
  const [status, setStatus] = useState<SalonBookingStatus>("confirmed");
  const [notes, setNotes] = useState("");

  const selectedService = useMemo(
    () => SERVICE_OPTIONS.find((o) => o.key === serviceKeyValue) ?? SERVICE_OPTIONS[0]!,
    [serviceKeyValue],
  );

  useEffect(() => {
    if (!open || !appointment) return;
    setMode("view");
    setConfirmDelete(false);
    setError("");
    const start = new Date(appointment.startsAt);
    setServiceKeyValue(resolveServiceKey(appointment.serviceName));
    setCustomerName(appointment.customerName);
    setCustomerEmail(appointment.customerEmail);
    setCustomerPhone(appointment.customerPhone);
    setStylist(roster.includes(appointment.stylist) ? appointment.stylist : roster[0]!);
    setDate(formatDateInput(start));
    setTime(formatTimeInput(start));
    setDurationMinutes(appointment.durationMinutes);
    setQuoteDollars((appointment.quoteCents / 100).toFixed(2));
    setDepositDollars((appointment.depositCents / 100).toFixed(2));
    setStatus(appointment.status);
    setNotes(appointment.notes ?? "");
  }, [open, appointment, roster]);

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

  async function submitEdit(event: FormEvent) {
    event.preventDefault();
    if (!appointment) return;
    setSaving(true);
    setError("");
    const quoteCents = Math.round(Number.parseFloat(quoteDollars) * 100);
    const depositCents = Math.round(Number.parseFloat(depositDollars || "0") * 100);
    if (!Number.isFinite(quoteCents) || quoteCents < 0) {
      setError("Enter a valid service quote.");
      setSaving(false);
      return;
    }
    if (customerPhone.trim() && !isCompleteUSPhone(customerPhone)) {
      setError("Enter a valid US phone number or leave phone blank.");
      setSaving(false);
      return;
    }
    try {
      const record = await updateSalonAppointment(appointment.id, {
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
      onUpdated(record);
      setMode("view");
    } catch {
      setError("Could not save changes.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmRemove() {
    if (!appointment) return;
    setSaving(true);
    setError("");
    try {
      await deleteSalonAppointment(appointment.id);
      onDeleted(appointment.id);
      onClose();
    } catch {
      setError("Could not delete appointment.");
      setSaving(false);
    }
  }

  if (!open || !appointment) return null;

  const start = new Date(appointment.startsAt);
  const end = new Date(start.getTime() + appointment.durationMinutes * 60_000);
  const timeLabel = `${start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} – ${end.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}`;

  return (
    <div className="salon-admin-modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="salon-admin-modal salon-admin-modal--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="appointment-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="salon-admin-modal__head">
          <div>
            <p className="salon-admin-modal__eyebrow">Appointment</p>
            <h2 id="appointment-detail-title" className="salon-admin-modal__title">
              {appointment.customerName}
            </h2>
          </div>
          <button type="button" className="salon-admin-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} aria-hidden />
          </button>
        </header>

        {mode === "view" ? (
          <div className="salon-admin-modal__body">
            <ul className="salon-admin-detail-list">
              <li>
                <CalendarDays size={16} />
                {start.toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </li>
              <li>
                <Clock3 size={16} />
                {timeLabel} ({appointment.durationMinutes} min)
              </li>
              <li>
                <Scissors size={16} />
                {appointment.serviceName}
              </li>
              <li>
                <UserRound size={16} />
                {appointment.stylist}
              </li>
            </ul>
            <div className="salon-admin-appointment-detail__contact">
              <p>{appointment.customerEmail}</p>
              {appointment.customerPhone && <p>{appointment.customerPhone}</p>}
            </div>
            <div className="salon-admin-quote-box mt-4">
              <div className="flex justify-between text-sm">
                <span>Service quote</span>
                <strong>{formatMoney(appointment.quoteCents)}</strong>
              </div>
              {appointment.depositCents > 0 && (
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Deposit</span>
                  <span>{formatMoney(appointment.depositCents)}</span>
                </div>
              )}
            </div>
            <span className={`salon-admin-status salon-admin-status--${appointment.status} mt-4`}>
              <CheckCircle2 size={14} />
              {statusLabel(appointment.status)}
              {appointment.source === "website" && " · Website"}
              {appointment.source === "admin" && " · Admin"}
            </span>
            {appointment.notes && (
              <p className="salon-admin-appointment-detail__notes">{appointment.notes}</p>
            )}

            {confirmDelete ? (
              <div className="salon-admin-appointment-detail__delete-confirm">
                <p>Delete this appointment? This cannot be undone.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="salon-admin-btn-outline"
                    disabled={saving}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="salon-admin-btn-danger"
                    disabled={saving}
                    onClick={() => void confirmRemove()}
                  >
                    {saving ? "Deleting…" : "Delete"}
                  </button>
                </div>
              </div>
            ) : (
              <footer className="salon-admin-modal__foot salon-admin-appointment-detail__foot">
                <button
                  type="button"
                  className="salon-admin-btn-outline salon-admin-btn-danger-outline"
                  onClick={() => setConfirmDelete(true)}
                >
                  <Trash2 size={16} aria-hidden />
                  Delete
                </button>
                <button
                  type="button"
                  className="salon-admin-btn-primary salon-admin-btn-primary--inline"
                  onClick={() => setMode("edit")}
                >
                  <Pencil size={16} aria-hidden />
                  Edit
                </button>
              </footer>
            )}
            {error && (
              <p className="salon-admin-modal__error" role="alert">
                {error}
              </p>
            )}
          </div>
        ) : (
          <form className="salon-admin-modal__form" onSubmit={submitEdit}>
            <div className="salon-admin-modal__grid">
              <label className="salon-admin-field salon-admin-field--full">
                <span>Client name</span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </label>
              <label className="salon-admin-field">
                <span>Email</span>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  required
                />
              </label>
              <label className="salon-admin-field">
                <span>Phone</span>
                <PhoneInput
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="salon-admin-field__input"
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
                  {EDIT_STATUSES.map((row) => (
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
                <span>Quote (USD)</span>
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
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
              </label>
            </div>
            {error && (
              <p className="salon-admin-modal__error" role="alert">
                {error}
              </p>
            )}
            <footer className="salon-admin-modal__foot">
              <button
                type="button"
                className="salon-admin-btn-outline"
                disabled={saving}
                onClick={() => setMode("view")}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="salon-admin-btn-primary salon-admin-btn-primary--inline"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
            </footer>
          </form>
        )}
      </div>
    </div>
  );
}