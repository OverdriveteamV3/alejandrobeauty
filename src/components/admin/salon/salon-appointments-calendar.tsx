"use client";

import { useEffect, useMemo, useRef, useState, useTransition, type DragEvent } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  MoreHorizontal,
  Plus,
  Scissors,
  UserRound,
  XCircle,
} from "lucide-react";
import { rescheduleSalonAppointment, setSalonBookingStatus } from "@/app/admin/crm-actions";
import { AddAppointmentDialog } from "@/components/admin/salon/add-appointment-dialog";
import { AppointmentDetailDialog } from "@/components/admin/salon/appointment-detail-dialog";
import type { SalonBookingRecord } from "@/lib/salon-crm/types";
import { formatMoney } from "@/lib/utils";
import {
  APPOINTMENT_PASTELS,
  pastelForAppointmentId,
  shuffleAppointmentPastels,
  type AppointmentPastel,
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
const MONTH_CHIP_LIMIT = 3;
const DRAG_APPT_MIME = "application/x-salon-appt-id";

function snapMinutesFromOffset(offsetY: number, durationMinutes: number) {
  const raw = offsetY / PX_PER_MIN;
  const snapped = Math.round(raw / 15) * 15;
  const maxStart = Math.max(0, (HOUR_END - HOUR_START) * 60 - durationMinutes);
  return Math.max(0, Math.min(maxStart, snapped));
}

function startsAtForDayColumn(day: Date, minutesFromOpen: number) {
  const d = new Date(day);
  d.setHours(HOUR_START + Math.floor(minutesFromOpen / 60), minutesFromOpen % 60, 0, 0);
  return d.toISOString();
}

type CalendarView = "week" | "day" | "month";

const CALENDAR_VIEWS: { id: CalendarView; label: string }[] = [
  { id: "week", label: "Week" },
  { id: "day", label: "Day" },
  { id: "month", label: "Month" },
];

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

function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  return d;
}

function addMonths(date: Date, months: number) {
  const d = new Date(date);
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  d.setHours(12, 0, 0, 0);
  return d;
}

function monthGridDays(anchor: Date) {
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1, 12, 0, 0, 0);
  const start = startOfWeekMonday(first);
  const last = new Date(anchor.getFullYear(), anchor.getMonth() + 1, 0, 12, 0, 0, 0);
  const end = addDays(startOfWeekMonday(last), 6);
  const days: Date[] = [];
  for (let d = new Date(start); d <= end; d = addDays(d, 1)) {
    days.push(new Date(d));
  }
  return days;
}

function viewEyebrow(view: CalendarView) {
  if (view === "day") return "Day schedule";
  if (view === "month") return "Month overview";
  return "Weekly calendar";
}

function formatNavLabel(view: CalendarView, focusDate: Date, weekDays: Date[]) {
  if (view === "day") {
    return focusDate.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }
  if (view === "month") {
    return focusDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }
  return `${weekDays[0]!.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${weekDays[6]!.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`;
}

function prevNextLabels(view: CalendarView) {
  if (view === "day") return { prev: "Previous day", next: "Next day" };
  if (view === "month") return { prev: "Previous month", next: "Next month" };
  return { prev: "Previous week", next: "Next week" };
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

function bookingToCalendarRow(booking: SalonBookingRecord): SalonCalendarAppointment {
  return {
    id: booking.id,
    customerName: booking.customerName,
    customerEmail: booking.customerEmail,
    customerPhone: booking.customerPhone,
    serviceName: booking.serviceName,
    stylist: booking.stylist,
    startsAt: booking.startsAt,
    durationMinutes: booking.durationMinutes,
    quoteCents: booking.quoteCents,
    depositCents: booking.depositCents,
    status: booking.status,
    notes: booking.notes,
    source: booking.source,
  };
}

function statusLabel(status: SalonBookingStatus) {
  if (status === "completed") return "Closed";
  if (status === "requested") return "Quote / request";
  if (status === "cancelled") return "Cancelled";
  return "Confirmed";
}

export function SalonAppointmentsCalendar({
  appointments,
  stylists,
}: {
  appointments: SalonCalendarAppointment[];
  stylists: string[];
}) {
  const [view, setView] = useState<CalendarView>("week");
  const [focusDate, setFocusDate] = useState(() => startOfDay(new Date()));
  const [items, setItems] = useState(appointments);
  const [addOpen, setAddOpen] = useState(false);
  const [detailOpenId, setDetailOpenId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(appointments[0]?.id ?? null);
  const [pending, startTransition] = useTransition();
  const [localStatus, setLocalStatus] = useState<Record<string, SalonBookingStatus>>({});
  const [pastelByApptId, setPastelByApptId] = useState(() =>
    shuffleAppointmentPastels(appointments.map((a) => a.id)),
  );

  useEffect(() => {
    setItems(appointments);
  }, [appointments]);

  useEffect(() => {
    setPastelByApptId((prev) => {
      let changed = false;
      const next = new Map(prev);
      for (const item of items) {
        if (!next.has(item.id)) {
          next.set(item.id, APPOINTMENT_PASTELS[Math.floor(Math.random() * APPOINTMENT_PASTELS.length)]!);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [items]);

  const weekStart = useMemo(() => startOfWeekMonday(focusDate), [focusDate]);

  const timeGridDays = useMemo(() => {
    if (view === "day") return [startOfDay(focusDate)];
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  }, [view, focusDate, weekStart]);

  const monthDays = useMemo(
    () => (view === "month" ? monthGridDays(focusDate) : []),
    [view, focusDate],
  );

  const statusFor = (id: string, base: SalonBookingStatus) => localStatus[id] ?? base;

  const selected = items.find((a) => a.id === selectedId) ?? items[0];

  function handleCreated(booking: SalonBookingRecord) {
    const row = bookingToCalendarRow(booking);
    setItems((prev) => [...prev, row].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()));
    setSelectedId(row.id);
    setFocusDate(startOfDay(new Date(booking.startsAt)));
    if (view === "month") setView("day");
  }

  function setStatus(id: string, status: SalonBookingStatus) {
    setLocalStatus((prev) => ({ ...prev, [id]: status }));
    startTransition(() => {
      void setSalonBookingStatus(id, status);
    });
  }

  function openAppointment(id: string) {
    setSelectedId(id);
    setDetailOpenId(id);
  }

  function handleAppointmentUpdated(booking: SalonBookingRecord) {
    const row = bookingToCalendarRow(booking);
    setItems((prev) =>
      [...prev.map((a) => (a.id === row.id ? row : a))].sort(
        (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
      ),
    );
    setLocalStatus((prev) => ({ ...prev, [row.id]: row.status }));
  }

  function handleAppointmentDeleted(id: string) {
    setItems((prev) => {
      const remaining = prev.filter((a) => a.id !== id);
      setSelectedId((current) => (current === id ? remaining[0]?.id ?? null : current));
      return remaining;
    });
    setDetailOpenId(null);
    setPastelByApptId((prev) => {
      const next = new Map(prev);
      next.delete(id);
      return next;
    });
  }

  function handleReschedule(id: string, startsAt: string, stylist?: string) {
    setItems((prev) =>
      [
        ...prev.map((a) =>
          a.id === id ? { ...a, startsAt, ...(stylist !== undefined ? { stylist } : {}) } : a,
        ),
      ].sort(
        (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
      ),
    );
    startTransition(() => {
      void rescheduleSalonAppointment(id, startsAt, stylist);
    });
  }

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );
  const rangeLabel = formatNavLabel(view, focusDate, weekDays);
  const navLabels = prevNextLabels(view);

  function goPrev() {
    setFocusDate((d) => {
      if (view === "day") return addDays(d, -1);
      if (view === "month") return addMonths(d, -1);
      return addDays(d, -7);
    });
  }

  function goNext() {
    setFocusDate((d) => {
      if (view === "day") return addDays(d, 1);
      if (view === "month") return addMonths(d, 1);
      return addDays(d, 7);
    });
  }

  function selectDayFromMonth(day: Date) {
    setFocusDate(startOfDay(day));
    setView("day");
  }

  return (
    <div className="salon-admin-calendar-layout">
      <div className="salon-admin-calendar-topbar">
        <button
          type="button"
          className="salon-admin-btn-primary salon-admin-btn-primary--inline"
          onClick={() => setAddOpen(true)}
        >
          <Plus size={16} aria-hidden />
          Add appointment
        </button>
      </div>

      <AddAppointmentDialog
        open={addOpen}
        defaultDate={focusDate}
        stylists={stylists}
        onClose={() => setAddOpen(false)}
        onCreated={handleCreated}
      />

      <AppointmentDetailDialog
        open={detailOpenId !== null}
        appointment={items.find((a) => a.id === detailOpenId) ?? null}
        stylists={stylists}
        onClose={() => setDetailOpenId(null)}
        onUpdated={handleAppointmentUpdated}
        onDeleted={handleAppointmentDeleted}
      />

      <CalendarToolbar
        eyebrow={viewEyebrow(view)}
        rangeLabel={rangeLabel}
        view={view}
        onViewChange={setView}
        onPrev={goPrev}
        onNext={goNext}
        prevLabel={navLabels.prev}
        nextLabel={navLabels.next}
      />

      {view === "month" ? (
        <CalendarMonthGrid
          monthAnchor={focusDate}
          days={monthDays}
          appointments={items}
          pastelByApptId={pastelByApptId}
          statusFor={statusFor}
          selectedId={selected?.id ?? null}
          onOpen={openAppointment}
          onDaySelect={selectDayFromMonth}
        />
      ) : view === "day" ? (
        <CalendarDayTeamGrid
          day={focusDate}
          stylists={stylists}
          appointments={items}
          pastelByApptId={pastelByApptId}
          statusFor={statusFor}
          selectedId={selected?.id ?? null}
          onOpen={openAppointment}
          onReschedule={handleReschedule}
        />
      ) : (
        <CalendarTimeGrid
          view="week"
          days={timeGridDays}
          appointments={items}
          pastelByApptId={pastelByApptId}
          statusFor={statusFor}
          selectedId={selected?.id ?? null}
          onOpen={openAppointment}
          onReschedule={handleReschedule}
        />
      )}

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
            {selected.source === "admin" && " · Admin"}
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
  eyebrow,
  rangeLabel,
  view,
  onViewChange,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
}: {
  eyebrow: string;
  rangeLabel: string;
  view: CalendarView;
  onViewChange: (view: CalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  prevLabel: string;
  nextLabel: string;
}) {
  return (
    <div className="salon-admin-calendar-toolbar">
      <div className="salon-admin-calendar-toolbar__nav">
        <p className="salon-admin-calendar-toolbar__eyebrow">{eyebrow}</p>
        <div className="salon-admin-calendar-toolbar__range">
          <button type="button" onClick={onPrev} className="salon-admin-icon-btn" aria-label={prevLabel}>
            <ChevronLeft size={18} aria-hidden />
          </button>
          <span
            className={`salon-admin-calendar-toolbar__label ${view === "day" ? "salon-admin-calendar-toolbar__label--day" : ""}`}
          >
            {rangeLabel}
          </span>
          <button type="button" onClick={onNext} className="salon-admin-icon-btn" aria-label={nextLabel}>
            <ChevronRight size={18} aria-hidden />
          </button>
        </div>
      </div>
      <div className="salon-admin-view-switch" role="tablist" aria-label="Calendar view">
        {CALENDAR_VIEWS.map((item) => {
          const selected = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={selected}
              className={selected ? "is-active" : undefined}
              onClick={() => onViewChange(item.id)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AppointmentCard({
  appt,
  status,
  selected,
  dragging,
  pastel,
  onOpen,
  onDragStart,
  onDragEnd,
  detailed,
  hideStylist,
}: {
  appt: SalonCalendarAppointment;
  status: SalonBookingStatus;
  selected: boolean;
  dragging?: boolean;
  pastel: AppointmentPastel;
  onOpen: (id: string) => void;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  detailed?: boolean;
  hideStylist?: boolean;
}) {
  const skipClickRef = useRef(false);
  const start = new Date(appt.startsAt);
  const minutesFromOpen = (start.getHours() - HOUR_START) * 60 + start.getMinutes();
  const top = Math.max(0, minutesFromOpen * PX_PER_MIN);
  const height = Math.max(detailed ? 64 : 52, appt.durationMinutes * PX_PER_MIN);
  const faded = status === "completed" || status === "cancelled";
  const canDrag = status !== "cancelled";

  return (
    <button
      type="button"
      draggable={canDrag}
      onDragStart={(event) => {
        if (!canDrag) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.setData(DRAG_APPT_MIME, appt.id);
        event.dataTransfer.effectAllowed = "move";
        onDragStart(appt.id);
      }}
      onDragEnd={() => {
        skipClickRef.current = true;
        onDragEnd();
      }}
      onClick={() => {
        if (skipClickRef.current) {
          skipClickRef.current = false;
          return;
        }
        onOpen(appt.id);
      }}
      className={`salon-admin-calendar-card ${detailed ? "salon-admin-calendar-card--detailed" : ""} ${selected ? "is-selected" : ""} ${dragging ? "is-dragging" : ""}`}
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
      {detailed && !hideStylist && (
        <span className="salon-admin-calendar-card__meta">{appt.stylist}</span>
      )}
      <span className="salon-admin-calendar-card__time">{formatRange(start, appt.durationMinutes)}</span>
      <span className="salon-admin-calendar-card__amount">{formatMoney(appt.quoteCents)}</span>
    </button>
  );
}

function calendarPastel(map: Map<string, AppointmentPastel>, id: string): AppointmentPastel {
  return map.get(id) ?? pastelForAppointmentId(id);
}

function stylistColumnKey(stylist: string) {
  return stylist.trim() || "Unassigned";
}

function buildDayTeamColumns(stylists: string[], dayAppointments: SalonCalendarAppointment[]) {
  const seen = new Set<string>();
  const columns: string[] = [];
  for (const name of stylists) {
    const key = stylistColumnKey(name);
    if (!seen.has(key)) {
      seen.add(key);
      columns.push(key);
    }
  }
  for (const appt of dayAppointments) {
    const key = stylistColumnKey(appt.stylist);
    if (!seen.has(key)) {
      seen.add(key);
      columns.push(key);
    }
  }
  if (columns.length === 0) columns.push("Unassigned");
  return columns;
}

function DayScheduleStrip(props: {
  appointments: SalonCalendarAppointment[];
  pastelByApptId: Map<string, AppointmentPastel>;
  statusFor: (id: string, base: SalonBookingStatus) => SalonBookingStatus;
  selectedId: string | null;
  onOpen: (id: string) => void;
}) {
  const { appointments, pastelByApptId, statusFor, selectedId, onOpen } = props;
  if (appointments.length === 0) return null;

  return (
    <div className="salon-admin-day-schedule-strip" role="tablist" aria-label="Today's appointments by time">
      {appointments.map((appt) => {
        const start = new Date(appt.startsAt);
        const status = statusFor(appt.id, appt.status);
        const pastel = calendarPastel(pastelByApptId, appt.id);
        const active = selectedId === appt.id;
        const faded = status === "completed" || status === "cancelled";
        return (
          <button
            key={appt.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={`salon-admin-day-schedule-strip__tab ${active ? "is-active" : ""}`}
            style={{
              borderColor: pastel.border,
              background: active ? pastel.bg : colorMixInactive(pastel.bg),
              color: pastel.text,
              opacity: faded ? 0.6 : 1,
            }}
            onClick={() => onOpen(appt.id)}
          >
            <span className="salon-admin-day-schedule-strip__range">
              {formatRange(start, appt.durationMinutes)}
            </span>
            <span className="salon-admin-day-schedule-strip__client">{appt.customerName}</span>
            <span className="salon-admin-day-schedule-strip__service">{appt.serviceName}</span>
          </button>
        );
      })}
    </div>
  );
}

function colorMixInactive(bg: string) {
  return `color-mix(in srgb, ${bg} 42%, var(--background))`;
}

function CalendarDayTeamGrid(props: {
  day: Date;
  stylists: string[];
  appointments: SalonCalendarAppointment[];
  pastelByApptId: Map<string, AppointmentPastel>;
  statusFor: (id: string, base: SalonBookingStatus) => SalonBookingStatus;
  selectedId: string | null;
  onOpen: (id: string) => void;
  onReschedule: (id: string, startsAt: string, stylist?: string) => void;
}) {
  const { day, stylists, appointments, pastelByApptId, statusFor, selectedId, onOpen, onReschedule } =
    props;
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropColumn, setDropColumn] = useState<string | null>(null);
  const totalHeight = (HOUR_END - HOUR_START) * 60 * PX_PER_MIN;
  const closed = day.getDay() === 0;
  const dayKey = localDayKey(day);
  const isToday = dayKey === localDayKey(new Date());

  const dayAppointments = useMemo(
    () =>
      appointments
        .filter((a) => localDayKey(new Date(a.startsAt)) === dayKey)
        .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()),
    [appointments, dayKey],
  );

  const columns = useMemo(
    () => buildDayTeamColumns(stylists, dayAppointments),
    [stylists, dayAppointments],
  );

  function handleDrop(columnStylist: string, event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDropColumn(null);
    setDraggingId(null);
    if (closed) return;
    const id = event.dataTransfer.getData(DRAG_APPT_MIME);
    if (!id) return;
    const appt = appointments.find((a) => a.id === id);
    if (!appt) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetY = event.clientY - rect.top;
    const minutesFromOpen = snapMinutesFromOffset(offsetY, appt.durationMinutes);
    const stylistValue = columnStylist === "Unassigned" ? "" : columnStylist;
    onReschedule(id, startsAtForDayColumn(day, minutesFromOpen), stylistValue);
  }

  return (
    <div className="salon-admin-calendar-day-team">
      <DayScheduleStrip
        appointments={dayAppointments}
        pastelByApptId={pastelByApptId}
        statusFor={statusFor}
        selectedId={selectedId}
        onOpen={onOpen}
      />
      <div className="salon-admin-calendar-grid-wrap salon-admin-calendar-grid-wrap--day-team">
        <div
          className="salon-admin-calendar-grid salon-admin-calendar-grid--day-team"
          style={{ gridTemplateColumns: `3.25rem repeat(${columns.length}, minmax(9.5rem, 1fr))` }}
        >
          <div
            className={`salon-admin-calendar-grid__corner salon-admin-calendar-grid__corner--day-date ${isToday ? "is-today" : ""}`}
          >
            <span className="salon-admin-calendar-grid__day-name">
              {day.toLocaleDateString("en-US", { weekday: "short" })}
            </span>
            <strong className="salon-admin-calendar-grid__day-num">{day.getDate()}</strong>
          </div>
          {columns.map((column) => (
            <div key={column} className="salon-admin-calendar-grid__day-head salon-admin-calendar-grid__team-head">
              <span className="salon-admin-calendar-grid__day-name">Team</span>
              <strong className="salon-admin-calendar-grid__team-name" title={column}>
                {column === "Unassigned" ? column : column.split(/\s+/)[0]}
              </strong>
            </div>
          ))}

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

          {columns.map((column) => {
            const columnAppointments = dayAppointments.filter(
              (a) => stylistColumnKey(a.stylist) === column,
            );
            return (
              <div
                key={column}
                className={`salon-admin-calendar-grid__column ${closed ? "is-closed" : ""} ${dropColumn === column ? "is-drop-target" : ""}`}
                style={{ height: totalHeight }}
                onDragOver={(event) => {
                  if (closed || !draggingId) return;
                  event.preventDefault();
                  event.dataTransfer.dropEffect = "move";
                }}
                onDragEnter={() => {
                  if (!closed && draggingId) setDropColumn(column);
                }}
                onDragLeave={(event) => {
                  if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                    setDropColumn((current) => (current === column ? null : current));
                  }
                }}
                onDrop={(event) => handleDrop(column, event)}
              >
                {closed && <span className="salon-admin-calendar-grid__closed-label">Closed</span>}
                {columnAppointments.map((appt) => (
                  <AppointmentCard
                    key={appt.id}
                    appt={appt}
                    status={statusFor(appt.id, appt.status)}
                    selected={selectedId === appt.id}
                    dragging={draggingId === appt.id}
                    pastel={calendarPastel(pastelByApptId, appt.id)}
                    onOpen={onOpen}
                    onDragStart={setDraggingId}
                    onDragEnd={() => {
                      setDraggingId(null);
                      setDropColumn(null);
                    }}
                    detailed
                    hideStylist
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function CalendarTimeGrid(props: {
  view: "week";
  days: Date[];
  appointments: SalonCalendarAppointment[];
  pastelByApptId: Map<string, AppointmentPastel>;
  statusFor: (id: string, base: SalonBookingStatus) => SalonBookingStatus;
  selectedId: string | null;
  onOpen: (id: string) => void;
  onReschedule: (id: string, startsAt: string, stylist?: string) => void;
}) {
  const { view, days, appointments, pastelByApptId, statusFor, selectedId, onOpen, onReschedule } =
    props;
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropDayKey, setDropDayKey] = useState<string | null>(null);
  const totalHeight = (HOUR_END - HOUR_START) * 60 * PX_PER_MIN;
  const colCount = days.length;

  function handleDrop(day: Date, closed: boolean, event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDropDayKey(null);
    setDraggingId(null);
    if (closed) return;
    const id = event.dataTransfer.getData(DRAG_APPT_MIME);
    if (!id) return;
    const appt = appointments.find((a) => a.id === id);
    if (!appt) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const offsetY = event.clientY - rect.top;
    const minutesFromOpen = snapMinutesFromOffset(offsetY, appt.durationMinutes);
    onReschedule(id, startsAtForDayColumn(day, minutesFromOpen));
  }

  return (
    <div className={`salon-admin-calendar-grid-wrap salon-admin-calendar-grid-wrap--${view}`}>
      <div
        className={`salon-admin-calendar-grid salon-admin-calendar-grid--${view}`}
        style={{ gridTemplateColumns: `3.25rem repeat(${colCount}, minmax(7.5rem, 1fr))` }}
      >
        <div className="salon-admin-calendar-grid__corner" />
        {days.map((day) => {
          const closed = day.getDay() === 0;
          const isToday = localDayKey(day) === localDayKey(new Date());
          return (
            <div
              key={day.toISOString()}
              className={`salon-admin-calendar-grid__day-head ${closed ? "is-closed" : ""} ${isToday ? "is-today" : ""}`}
            >
              <span className="salon-admin-calendar-grid__day-name">
                {day.toLocaleDateString("en-US", { weekday: "short" })}
              </span>
              <strong className="salon-admin-calendar-grid__day-num">{day.getDate()}</strong>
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
          const dayAppointments = appointments
            .filter((a) => localDayKey(new Date(a.startsAt)) === dayKey)
            .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

          return (
            <div
              key={`col-${dayKey}`}
              className={`salon-admin-calendar-grid__column ${closed ? "is-closed" : ""} ${dropDayKey === dayKey ? "is-drop-target" : ""}`}
              style={{ height: totalHeight }}
              onDragOver={(event) => {
                if (closed || !draggingId) return;
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
              }}
              onDragEnter={() => {
                if (!closed && draggingId) setDropDayKey(dayKey);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setDropDayKey((current) => (current === dayKey ? null : current));
                }
              }}
              onDrop={(event) => handleDrop(day, closed, event)}
            >
              {closed && <span className="salon-admin-calendar-grid__closed-label">Closed</span>}
              {dayAppointments.map((appt) => (
                <AppointmentCard
                  key={appt.id}
                  appt={appt}
                  status={statusFor(appt.id, appt.status)}
                  selected={selectedId === appt.id}
                  dragging={draggingId === appt.id}
                  pastel={calendarPastel(pastelByApptId, appt.id)}
                  onOpen={onOpen}
                  onDragStart={setDraggingId}
                  onDragEnd={() => {
                    setDraggingId(null);
                    setDropDayKey(null);
                  }}
                  detailed={false}
                />
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CalendarMonthGrid(props: {
  monthAnchor: Date;
  days: Date[];
  appointments: SalonCalendarAppointment[];
  pastelByApptId: Map<string, AppointmentPastel>;
  statusFor: (id: string, base: SalonBookingStatus) => SalonBookingStatus;
  selectedId: string | null;
  onOpen: (id: string) => void;
  onDaySelect: (day: Date) => void;
}) {
  const { monthAnchor, days, appointments, pastelByApptId, statusFor, selectedId, onOpen, onDaySelect } =
    props;
  const monthIndex = monthAnchor.getMonth();
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <div className="salon-admin-calendar-grid-wrap salon-admin-calendar-grid-wrap--month">
      <div className="salon-admin-calendar-month">
        <div className="salon-admin-calendar-month__weekdays">
          {weekdays.map((label) => (
            <span key={label} className="salon-admin-calendar-month__weekday">
              {label}
            </span>
          ))}
        </div>
        <div className="salon-admin-calendar-month__cells">
          {days.map((day) => {
            const dayKey = localDayKey(day);
            const inMonth = day.getMonth() === monthIndex;
            const closed = day.getDay() === 0;
            const isToday = localDayKey(day) === localDayKey(new Date());
            const dayAppointments = appointments
              .filter((a) => localDayKey(new Date(a.startsAt)) === dayKey)
              .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
            const visible = dayAppointments.slice(0, MONTH_CHIP_LIMIT);
            const overflow = dayAppointments.length - visible.length;

            return (
              <div
                key={dayKey}
                className={`salon-admin-calendar-month__cell ${!inMonth ? "is-outside" : ""} ${closed ? "is-closed" : ""} ${isToday ? "is-today" : ""}`}
              >
                <button
                  type="button"
                  className="salon-admin-calendar-month__day-btn"
                  onClick={() => onDaySelect(day)}
                  aria-label={day.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                >
                  {day.getDate()}
                </button>
                <div className="salon-admin-calendar-month__events">
                  {closed && dayAppointments.length === 0 && (
                    <span className="salon-admin-calendar-month__muted">Closed</span>
                  )}
                  {visible.map((appt) => {
                    const status = statusFor(appt.id, appt.status);
                    const pastel = calendarPastel(pastelByApptId, appt.id);
                    const start = new Date(appt.startsAt);
                    const time = start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
                    return (
                      <button
                        key={appt.id}
                        type="button"
                        className={`salon-admin-calendar-month__chip ${selectedId === appt.id ? "is-selected" : ""}`}
                        style={{
                          background: pastel.bg,
                          borderColor: pastel.border,
                          color: pastel.text,
                          opacity: status === "completed" || status === "cancelled" ? 0.55 : 1,
                        }}
                        onClick={() => onOpen(appt.id)}
                      >
                        <span className="salon-admin-calendar-month__chip-time">{time}</span>
                        <span className="salon-admin-calendar-month__chip-name">{appt.customerName}</span>
                      </button>
                    );
                  })}
                  {overflow > 0 && (
                    <button
                      type="button"
                      className="salon-admin-calendar-month__more"
                      onClick={() => onDaySelect(day)}
                    >
                      +{overflow} more
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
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
