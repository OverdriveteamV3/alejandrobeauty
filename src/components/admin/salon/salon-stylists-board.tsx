"use client";

import { FormEvent, useState, useTransition } from "react";
import { CheckCircle2, Plus, UserRound, XCircle } from "lucide-react";
import {
  createSalonStylist,
  setSalonStylistActive,
} from "@/app/admin/crm-actions";
import { PhoneInput } from "@/components/ui/phone-input";
import { isCompleteUSPhone } from "@/lib/phone";
import { StylistDetailDialog } from "@/components/admin/salon/stylist-detail-dialog";
import type {
  SalonBookingRecord,
  SalonStylistPayoutRecord,
  SalonStylistRecord,
} from "@/lib/salon-crm/types";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

export function SalonStylistsBoard({
  stylists: initial,
  bookings,
  payouts: initialPayouts,
}: {
  stylists: SalonStylistRecord[];
  bookings: SalonBookingRecord[];
  payouts: SalonStylistPayoutRecord[];
}) {
  const [stylists, setStylists] = useState(initial);
  const [payouts, setPayouts] = useState(initialPayouts);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");

  function toggleActive(row: SalonStylistRecord) {
    const next = !row.active;
    setStylists((rows) => rows.map((s) => (s.id === row.id ? { ...s, active: next } : s)));
    startTransition(() => {
      void setSalonStylistActive(row.id, next);
    });
  }

  async function addStylist(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!name.trim()) {
      setError("Enter a team member name.");
      return;
    }
    if (phone.trim() && !isCompleteUSPhone(phone)) {
      setError("Enter a valid US phone number or leave phone blank.");
      return;
    }
    startTransition(async () => {
      try {
        const record = await createSalonStylist({
          name,
          role,
          email,
          phone: phone.trim(),
        });
        setStylists((rows) => [...rows, record].sort((a, b) => a.name.localeCompare(b.name)));
        setName("");
        setRole("");
        setEmail("");
        setPhone("");
      } catch {
        setError("Could not add stylist. Try again.");
      }
    });
  }

  const detailStylist = stylists.find((s) => s.id === detailId) ?? null;

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,22rem)_1fr]">
      <StylistDetailDialog
        open={detailId !== null}
        stylist={detailStylist}
        bookings={bookings}
        payouts={payouts}
        onClose={() => setDetailId(null)}
        onPayoutAdded={(row) => setPayouts((prev) => [row, ...prev])}
      />
      <form className="salon-admin-panel salon-stylists-form" onSubmit={addStylist}>
        <h2 className="salon-admin-panel__title text-lg">Add team member</h2>
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Active stylists appear when assigning appointments on the calendar.
        </p>
        <label className="salon-admin-field salon-stylists-form__field mt-5">
          <span>Full name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. María Santos"
          />
        </label>
        <label className="salon-admin-field salon-stylists-form__field">
          <span>Role</span>
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Color specialist"
          />
        </label>
        <label className="salon-admin-field salon-stylists-form__field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@salon.com"
          />
        </label>
        <label className="salon-admin-field salon-stylists-form__field">
          <span>Phone</span>
          <PhoneInput
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="salon-admin-field__input"
          />
        </label>
        {error && (
          <p className="salon-admin-modal__error mt-3" role="alert">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="salon-admin-btn-primary salon-admin-btn-primary--inline salon-stylists-form__submit"
          disabled={pending}
        >
          <Plus size={16} aria-hidden />
          Add stylist
        </button>
      </form>

      <div className="salon-admin-panel overflow-hidden p-0">
        <div className="salon-admin-panel__head border-b border-border px-5 py-4">
          <h2 className="salon-admin-panel__title text-lg">Team roster</h2>
          <span className="salon-admin-panel__meta">{stylists.filter((s) => s.active).length} active</span>
        </div>
        {stylists.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted-foreground">No stylists yet. Add your first team member.</p>
        ) : (
          <table className="salon-admin-table px-2">
            <thead>
              <tr>
                <th>Stylist</th>
                <th>Role</th>
                <th>Contact</th>
                <th>Status</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {stylists.map((row) => (
                <tr key={row.id} className={!row.active ? "salon-stylists-row--inactive" : undefined}>
                  <td>
                    <button
                      type="button"
                      className="salon-stylists-row__open"
                      onClick={() => setDetailId(row.id)}
                    >
                      <span className="salon-stylists-row__identity">
                        <span className="salon-admin-avatar">{initials(row.name)}</span>
                        {row.name}
                      </span>
                    </button>
                  </td>
                  <td>{row.role || "—"}</td>
                  <td className="salon-stylists-row__contact">
                    {row.email && <span>{row.email}</span>}
                    {row.phone && <span>{row.phone}</span>}
                    {!row.email && !row.phone && "—"}
                  </td>
                  <td>
                    <span
                      className={`salon-stylists-status ${row.active ? "salon-stylists-status--active" : "salon-stylists-status--inactive"}`}
                    >
                      {row.active ? (
                        <>
                          <CheckCircle2 size={12} aria-hidden />
                          Active
                        </>
                      ) : (
                        <>
                          <UserRound size={12} aria-hidden />
                          Inactive
                        </>
                      )}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      type="button"
                      className="salon-admin-btn-outline salon-stylists-toggle"
                      disabled={pending}
                      onClick={() => toggleActive(row)}
                    >
                      {row.active ? (
                        <>
                          <XCircle size={14} aria-hidden />
                          Deactivate
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={14} aria-hidden />
                          Activate
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}