"use client";

import { useMemo, useState, useTransition } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MoreHorizontal,
  Scissors,
  UserRound,
  XCircle,
} from "lucide-react";
import { setSalonBookingStatus } from "@/app/admin/crm-actions";
import { formatMoney } from "@/lib/utils";
import {
  APPOINTMENT_PASTELS,
  pastelIndexForKey,
} from "@/lib/salon-crm/service-utils";
import type { SalonBookingStatus } from "@/lib/salon-crm/types";

export type SalonCalendarAppointment = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceName: string;
  stylist: string;
  startsAt: string;
  durationMinutes: number;
  quoteCents: number;
  depositCents: number;
  status: SalonBookingStatus;
  notes: string;
  source: string;
};

const HOUR_START = 9;
const HOUR_END = 19;
const PX_PER_MIN = 1.15;

function startOfWeekMonday(date: Date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(12, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function formatRange(start: Date, durationMinutes: number) {
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  const tf: Intl.DateTimeFormatOptions = { hour: "numeric", minute: "2-digit" };
  return `${start.toLocaleTimeString("en-US", tf)} – ${end.toLocaleTimeString("en-US", tf)}`;
}

function localDayKey(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function statusLabel(status: SalonBookingStatus) {
  if (status === "completed") return "Closed";
  if (status === "requested") return "Quote / request";
  if (status === "cancelled") return "Cancelled";
  return "Confirmed";
}

export function SalonAppointmentsCalendar({
  appointments,
}: {
  appointments: SalonCalendarAppointment[];
}) {
  const [weekStart, setWeekStart] = useState(() => startOfWeekMonday(new Date()));
  const [selectedId, setSelectedId] = useState<string | null>(appointments[0]?.id ?? null);
  const [pending, startTransition] = useTransition();
  const [localStatus, setLocalStatus] = useState<Record<string, SalonBookingStatus>>({});

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  const statusFor = (id: string, base: SalonBookingStatus) => localStatus[id] ?? base;

  const selected = appointments.find((a) => a.id === selectedId) ?? appointments[0];

  function setStatus(id: string, status: SalonBookingStatus) {
    setLocalStatus((prev) => ({ ...prev, [id]: status }));
    startTransition(() => {
      void setSalonBookingStatus(id, status);
    });
  }

  const rangeLabel = `${days[0]!.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${days[6]!.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;

  return (
    <div className="salon-admin-calendar-layout">
      <CalendarToolbar
        rangeLabel={rangeLabel}
        onPrev={() => setWeekStart((w) => addDays(w, -7))}
        onNext={() => setWeekStart((w) => addDays(w, 7))}
      />

      <CalendarGrid
        days={days}
        appointments={appointments}
        statusFor={statusFor}
        selectedId={selected?.id ?? null}
        onSelect={setSelectedId}
      />

      {selected && (
        <aside className="salon-admin-calendar-detail">
          <div className="salon-admin-calendar-detail__head">
            <span className="salon-admin-avatar salon-admin-avatar--lg">
              {selected.customerName
                .split(/\s+/)
                .slice(0, 2)
                .map((p) => p[0])
                .join("")}
            </span>
            <div>
              <p className="salon-admin-calendar-detail__name">{selected.customerName}</p>
              <p className="salon-admin-calendar-detail__email">{selected.customerEmail}</p>
            </div>
          </div>

          <ul className="salon-admin-detail-list">
            <li>
              <CalendarDays size={16} />
              {new Date(selected.startsAt).toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </li>
            <li>
              <Clock3 size={16} />
              {formatRange(new Date(selected.startsAt), selected.durationMinutes)} ({selected.durationMinutes / 60} hrs)
            </li>
            <li>
              <Scissors size={16} />
              {selected.serviceName}
            </li>
            <li>
              <UserRound size={16} />
              {selected.stylist}
            </li>
          </ul>

          <QuoteRow appointment={selected} status={statusFor(selected.id, selected.status)} />

          <span
            className={`salon-admin-status salon-admin-status--${statusFor(selected.id, selected.status)}`}
          >
            <CheckCircle2 size={14} />
            {statusLabel(statusFor(selected.id, selected.status))}
            {selected.source === "website" && " · Website"}
          </span>

          <ActionButtons
            disabled={pending}
            status={statusFor(selected.id, selected.status)}
            onConfirm={() => setStatus(selected.id, "confirmed")}
            onComplete={() => setStatus(selected.id, "completed")}
            onCancel={() => setStatus(selected.id, "cancelled")}
          />
        </aside>
      )}
    </div>
  );
}

function CalendarToolbar({
  rangeLabel,
  onPrev,
  onNext,
}: {
  rangeLabel: string;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <div className="salon-admin-calendar-toolbar">
      <div>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Weekly calendar</p>
        <div className="mt-1 flex items-center gap-3">
          <button type="button" onClick={onPrev} className="salon-admin-icon-btn" aria-label="Previous week">
            <ChevronLeft size={18} />
          </button>
          <span className="font-medium text-sm">{rangeLabel}</span>
          <button type="button" onClick={onNext} className="salon-admin-icon-btn" aria-label="Next week">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
      <div className="flex gap-2 text-xs">
        <span className="salon-admin-pill salon-admin-pill--active">Week</span>
        <span className="salon-admin-pill">Day</span>
        <span className="salon-admin-pill">Month</span>
      </div>
    </div>
  );
}

function CalendarGrid(props: {
  days: Date[];
  appointments: SalonCalendarAppointment[];
  statusFor: (id: string, base: SalonBookingStatus) => SalonBookingStatus;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const { days, appointments, statusFor, selectedId, onSelect } = props;
  const totalHeight = (HOUR_END - HOUR_START) * 60 * PX_PER_MIN;

  return (
    <div className="salon-admin-calendar-grid-wrap">
      <div className="salon-admin-calendar-grid">
        <div className="salon-admin-calendar-grid__corner" />
        {days.map((day) => {
          const closed = day.getDay() === 0;
          return (
            <div
              key={day.toISOString()}
              className={`salon-admin-calendar-grid__day-head ${closed ? "is-closed" : ""}`}
            >
              <span>{day.toLocaleDateString("en-US", { weekday: "short" })}</span>
              <strong>{day.getDate()}</strong>
            </div>
          );
        })}

        <div className="salon-admin-calendar-grid__times" style={{ height: totalHeight }}>
          {Array.from({ length: HOUR_END - HOUR_START + 1 }, (_, i) => HOUR_START + i).map((hour) => {
            const label = new Date(2026, 0, 1, hour, 0).toLocaleTimeString("en-US", {
              hour: "numeric",
              minute: "2-digit",
            });
            return (
              <div key={hour} className="salon-admin-calendar-grid__time-label">
                {label}
              </div>
            );
          })}
        </div>

        {days.map((day) => {
          const closed = day.getDay() === 0;
          const dayKey = localDayKey(day);
          const dayAppointments = appointments.filter(
            (a) => localDayKey(new Date(a.startsAt)) === dayKey,
          );

          return (
            <div
              key={`col-${dayKey}`}
              className={`salon-admin-calendar-grid__column ${closed ? "is-closed" : ""}`}
              style={{ height: totalHeight }}
            >
              {closed && <span className="salon-admin-calendar-grid__closed-label">Closed</span>}
              {dayAppointments.map((appt) => {
                const start = new Date(appt.startsAt);
                const minutesFromOpen = (start.getHours() - HOUR_START) * 60 + start.getMinutes();
                const top = Math.max(0, minutesFromOpen * PX_PER_MIN);
                const height = Math.max(52, appt.durationMinutes * PX_PER_MIN);
                const status = statusFor(appt.id, appt.status);
                const pastel = APPOINTMENT_PASTELS[pastelIndexForKey(appt.serviceName)]!;
                const faded = status === "completed" || status === "cancelled";

                return (
                  <button
                    type="button"
                    key={appt.id}
                    onClick={() => onSelect(appt.id)}
                    className={`salon-admin-calendar-card ${selectedId === appt.id ? "is-selected" : ""}`}
                    style={{
                      top,
                      height,
                      background: pastel.bg,
                      borderColor: pastel.border,
                      color: pastel.text,
                      opacity: faded ? 0.55 : 1,
                    }}
                  >
                    <strong>{appt.customerName}</strong>
                    <span>{appt.serviceName}</span>
                    <span className="salon-admin-calendar-card__time">
                      {formatRange(start, appt.durationMinutes)}
                    </span>
                    <span className="salon-admin-calendar-card__amount">{formatMoney(appt.quoteCents)}</span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function QuoteRow({
  appointment,
  status,
}: {
  appointment: SalonCalendarAppointment;
  status: SalonBookingStatus;
}) {
  const balance = appointment.quoteCents - appointment.depositCents;
  return (
    <div className="salon-admin-quote-box">
      <div className="flex justify-between text-sm">
        <span>Service quote</span>
        <strong>{formatMoney(appointment.quoteCents)}</strong>
      </div>
      {appointment.depositCents > 0 && (
        <div className="flex justify-between text-xs text-[#6B6259]">
          <span>Deposit</span>
          <span>{formatMoney(appointment.depositCents)}</span>
        </div>
      )}
      <div className="salon-admin-quote-box__balance">
        <span>{status === "completed" ? "Collected" : "Balance at appointment"}</span>
        <strong>{formatMoney(status === "completed" ? appointment.quoteCents : balance)}</strong>
      </div>
    </div>
  );
}

function ActionButtons({
  disabled,
  status,
  onConfirm,
  onComplete,
  onCancel,
}: {
  disabled: boolean;
  status: SalonBookingStatus;
  onConfirm: () => void;
  onComplete: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="salon-admin-calendar-detail__actions">
      {status === "requested" && (
        <button type="button" className="salon-admin-btn-primary" disabled={disabled} onClick={onConfirm}>
          Confirm appointment
        </button>
      )}
      {status === "confirmed" && (
        <button type="button" className="salon-admin-btn-primary" disabled={disabled} onClick={onComplete}>
          Mark closed / paid
        </button>
      )}
      {status !== "cancelled" && status !== "completed" && (
        <button type="button" className="salon-admin-btn-outline" disabled={disabled} onClick={onCancel}>
          <XCircle size={16} />
          Cancel
        </button>
      )}
      <button type="button" className="salon-admin-icon-btn" aria-label="More">
        <MoreHorizontal size={18} />
      </button>
    </div>
  );
}
