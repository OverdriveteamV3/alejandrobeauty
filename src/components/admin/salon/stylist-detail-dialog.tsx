"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { DollarSign, TrendingUp, Wallet, X } from "lucide-react";
import { createStylistPayout } from "@/app/admin/crm-actions";
import {
  bookingsForStylistName,
  payoutsForStylist,
  stylistRevenueSummary,
  totalPaidOutCents,
} from "@/lib/salon-crm/stylist-metrics";
import type { SalonBookingRecord, SalonStylistPayoutRecord, SalonStylistRecord } from "@/lib/salon-crm/types";
import { formatMoney } from "@/lib/utils";

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function statusShort(status: SalonBookingRecord["status"]) {
  if (status === "completed") return "Closed";
  if (status === "cancelled") return "Cancelled";
  if (status === "requested") return "Quote";
  return "Confirmed";
}

type StylistDetailDialogProps = {
  open: boolean;
  stylist: SalonStylistRecord | null;
  bookings: SalonBookingRecord[];
  payouts: SalonStylistPayoutRecord[];
  onClose: () => void;
  onPayoutAdded: (payout: SalonStylistPayoutRecord) => void;
};

export function StylistDetailDialog({
  open,
  stylist,
  bookings,
  payouts,
  onClose,
  onPayoutAdded,
}: StylistDetailDialogProps) {
  const [showPayoutForm, setShowPayoutForm] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutDate, setPayoutDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [payoutNote, setPayoutNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const stylistBookings = useMemo(
    () => (stylist ? bookingsForStylistName(bookings, stylist.name) : []),
    [bookings, stylist],
  );
  const stylistPayouts = useMemo(
    () => (stylist ? payoutsForStylist(payouts, stylist.id) : []),
    [payouts, stylist],
  );
  const revenue = useMemo(() => stylistRevenueSummary(stylistBookings), [stylistBookings]);
  const paidOutCents = useMemo(() => totalPaidOutCents(stylistPayouts), [stylistPayouts]);
  const balanceCents = revenue.collectedCents - paidOutCents;

  useEffect(() => {
    if (open) {
      setShowPayoutForm(false);
      setPayoutAmount("");
      setPayoutNote("");
      setPayoutDate(new Date().toISOString().slice(0, 10));
      setError("");
    }
  }, [open, stylist?.id]);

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

  async function submitPayout(event: FormEvent) {
    event.preventDefault();
    if (!stylist) return;
    const amountCents = Math.round(Number.parseFloat(payoutAmount) * 100);
    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      setError("Enter a valid payout amount.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const record = await createStylistPayout({
        stylistId: stylist.id,
        amountCents,
        note: payoutNote,
        paidAt: payoutDate,
      });
      onPayoutAdded(record);
      setShowPayoutForm(false);
      setPayoutAmount("");
      setPayoutNote("");
    } catch {
      setError("Could not record payout.");
    } finally {
      setSaving(false);
    }
  }

  if (!open || !stylist) return null;

  return (
    <div className="salon-admin-modal-overlay" role="presentation" onClick={onClose}>
      <div
        className="salon-admin-modal salon-admin-modal--wide salon-admin-modal--tall"
        role="dialog"
        aria-modal="true"
        aria-labelledby="stylist-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="salon-admin-modal__head">
          <div className="salon-stylist-detail__head">
            <span className="salon-admin-avatar salon-admin-avatar--lg">{initials(stylist.name)}</span>
            <div>
              <p className="salon-admin-modal__eyebrow">Team member</p>
              <h2 id="stylist-detail-title" className="salon-admin-modal__title">
                {stylist.name}
              </h2>
              <p className="salon-stylist-detail__role">{stylist.role || "Stylist"}</p>
            </div>
          </div>
          <button type="button" className="salon-admin-icon-btn" aria-label="Close" onClick={onClose}>
            <X size={18} aria-hidden />
          </button>
        </header>

        <div className="salon-admin-modal__body">
          <div className="salon-stylist-detail__stats">
            <article className="salon-stylist-stat-card">
              <TrendingUp size={18} aria-hidden />
              <p className="salon-stylist-stat-card__label">Collected revenue</p>
              <p className="salon-stylist-stat-card__value">{formatMoney(revenue.collectedCents)}</p>
              <p className="salon-stylist-stat-card__meta">{revenue.completedCount} closed appointments</p>
            </article>
            <article className="salon-stylist-stat-card">
              <Wallet size={18} aria-hidden />
              <p className="salon-stylist-stat-card__label">Paid out</p>
              <p className="salon-stylist-stat-card__value">{formatMoney(paidOutCents)}</p>
              <p className="salon-stylist-stat-card__meta">{stylistPayouts.length} payouts recorded</p>
            </article>
            <article className="salon-stylist-stat-card salon-stylist-stat-card--accent">
              <DollarSign size={18} aria-hidden />
              <p className="salon-stylist-stat-card__label">Balance (collected − paid)</p>
              <p className="salon-stylist-stat-card__value">{formatMoney(balanceCents)}</p>
              <p className="salon-stylist-stat-card__meta">
                {formatMoney(revenue.pipelineCents)} in pipeline ({revenue.upcomingCount} open)
              </p>
            </article>
          </div>

          <section className="salon-stylist-detail__section">
            <div className="salon-stylist-detail__section-head">
              <h3>Payout history</h3>
              <button
                type="button"
                className="salon-admin-btn-primary salon-admin-btn-primary--inline"
                onClick={() => setShowPayoutForm((v) => !v)}
              >
                Record payout
              </button>
            </div>
            {showPayoutForm && (
              <form className="salon-stylist-payout-form" onSubmit={submitPayout}>
                <label className="salon-admin-field">
                  <span>Amount (USD)</span>
                  <input
                    type="number"
                    min={0}
                    step={0.01}
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    required
                  />
                </label>
                <label className="salon-admin-field">
                  <span>Date paid</span>
                  <input
                    type="date"
                    value={payoutDate}
                    onChange={(e) => setPayoutDate(e.target.value)}
                    required
                  />
                </label>
                <label className="salon-admin-field salon-admin-field--full">
                  <span>Note</span>
                  <input
                    type="text"
                    value={payoutNote}
                    onChange={(e) => setPayoutNote(e.target.value)}
                    placeholder="Commission period, bonus, etc."
                  />
                </label>
                <button
                  type="submit"
                  className="salon-admin-btn-primary salon-admin-btn-primary--inline"
                  disabled={saving}
                >
                  {saving ? "Saving…" : "Save payout"}
                </button>
              </form>
            )}
            {stylistPayouts.length === 0 ? (
              <p className="salon-stylist-detail__empty">No payouts recorded yet.</p>
            ) : (
              <table className="salon-admin-table salon-stylist-detail__table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {stylistPayouts.map((row) => (
                    <tr key={row.id}>
                      <td>
                        {new Date(row.paidAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td className="font-semibold">{formatMoney(row.amountCents)}</td>
                      <td>{row.note || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          <section className="salon-stylist-detail__section">
            <h3>Appointment history</h3>
            {stylistBookings.length === 0 ? (
              <p className="salon-stylist-detail__empty">No appointments assigned to this stylist yet.</p>
            ) : (
              <table className="salon-admin-table salon-stylist-detail__table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Client</th>
                    <th>Service</th>
                    <th>Status</th>
                    <th className="text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {stylistBookings.slice(0, 12).map((row) => (
                    <tr key={row.id}>
                      <td>
                        {new Date(row.startsAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </td>
                      <td>{row.customerName}</td>
                      <td>{row.serviceName}</td>
                      <td>{statusShort(row.status)}</td>
                      <td className="text-right font-semibold">{formatMoney(row.quoteCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {error && (
            <p className="salon-admin-modal__error" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}