"use client";

import { useEffect, useMemo, useState } from "react";
import { DocumentViewer } from "@/components/admin/document-viewer";
import type { BookingDetail, BookingSummary } from "@/lib/bookings";

const methodLabel = {
  card: "Credit/Debit card",
  pay_later: "Pay later",
} as const;

const statusLabel = {
  pending: "Pending",
  succeeded: "Succeeded",
  cancelled: "Cancelled",
} as const;

function money(amount: number) {
  return `${amount.toFixed(2)} JOD`;
}

function when(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function birthParts(value: string | null) {
  const match = value ? /^(\d{4})-(\d{2})-(\d{2})/.exec(value) : null;
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function birthDate(value: string | null) {
  const parts = birthParts(value);
  if (!parts) return value || "—";
  return new Date(parts.year, parts.month - 1, parts.day).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function ageYears(value: string | null) {
  const parts = birthParts(value);
  if (!parts) return null;
  const today = new Date();
  let age = today.getFullYear() - parts.year;
  const beforeBirthday =
    today.getMonth() + 1 < parts.month ||
    (today.getMonth() + 1 === parts.month && today.getDate() < parts.day);
  if (beforeBirthday) age -= 1;
  if (age < 0 || age > 120) return null;
  return age;
}

function ageLabel(years: number) {
  if (years < 1) return "Under 1 year old";
  if (years === 1) return "1 year old";
  return `${years} years old`;
}

function StatusPill({ status }: { status: BookingSummary["paymentStatus"] }) {
  const tone = {
    pending: "bg-[#FFF4D6] text-[#8A5A00]",
    succeeded: "bg-[#DDF6EE] text-[#0E6B57]",
    cancelled: "bg-[#FDE2E1] text-[#9F2D2D]",
  }[status];
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>
      {statusLabel[status]}
    </span>
  );
}

function DocumentPreview({
  label,
  src,
  onOpen,
}: {
  label: string;
  src: string | null;
  onOpen: (label: string, src: string) => void;
}) {
  if (!src) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D5E4E0] p-4 text-sm text-[#7A8A86]">
        {label} was not uploaded.
      </div>
    );
  }
  const isImage = src.startsWith("data:image") || src.startsWith("http");
  return (
    <button
      type="button"
      onClick={() => onOpen(label, src)}
      className="group w-full overflow-hidden rounded-2xl border border-[#E4EEEB] bg-white text-left transition hover:-translate-y-0.5 hover:border-[#8BD6C8] hover:shadow-md"
    >
      <div className="h-40 bg-[#F3F7F6]">
        {isImage ? (
          <img src={src} alt="" className="h-full w-full object-contain" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#24584E]">
            PDF attached
          </div>
        )}
      </div>
      <span className="flex items-center justify-between px-3 py-2">
        <span className="text-xs text-[#5E726C]">{label}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#0E6B57]">PDF</span>
      </span>
    </button>
  );
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [selected, setSelected] = useState<BookingDetail | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [documentView, setDocumentView] = useState<{ label: string; src: string } | null>(null);

  useEffect(() => {
    const load = async () => {
      const response = await fetch("/api/bookings");
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "Could not load bookings");
        return;
      }
      setBookings(data);
    };
    void load();
  }, []);

  const counts = useMemo(
    () => ({
      total: bookings.length,
      card: bookings.filter((booking) => booking.paymentStatus === "succeeded").length,
      later: bookings.filter((booking) => booking.paymentStatus === "pending").length,
      cancelled: bookings.filter((booking) => booking.paymentStatus === "cancelled").length,
    }),
    [bookings],
  );

  const changeStatus = async (status: BookingSummary["paymentStatus"]) => {
    if (!selected || selected.paymentStatus === status || savingStatus) return;
    setSavingStatus(true);
    setStatusError(null);
    try {
      const response = await fetch(`/api/bookings/${selected.bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: status }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not update the payment status");
      setSelected(data);
      setBookings((current) =>
        current.map((booking) =>
          booking.bookingId === data.bookingId
            ? { ...booking, paymentStatus: data.paymentStatus }
            : booking,
        ),
      );
    } catch (updateError) {
      setStatusError(
        updateError instanceof Error ? updateError.message : "Could not update the payment status",
      );
    } finally {
      setSavingStatus(false);
    }
  };

  const openBooking = async (bookingId: string) => {
    setLoadingId(bookingId);
    setStatusError(null);
    setError(null);
    try {
      const response = await fetch(`/api/bookings/${bookingId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not open this booking");
      setSelected(data);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not open this booking");
    } finally {
      setLoadingId(null);
    }
  };

  const guestAge = selected ? ageYears(selected.dateOfBirth) : null;

  return (
    <div className="h-full overflow-y-auto bg-[#F3F7F6] p-8">
      <div className="overflow-hidden rounded-[28px] bg-[#12312C] text-white shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-6 px-8 py-7">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#8BD6C8]">
              Bridge ledger
            </p>
            <h1 className="mt-2 font-poppins text-4xl font-semibold">Booking history</h1>
            <p className="mt-2 max-w-xl text-sm text-[#D5EBE6]">
              Every confirmed card payment and every pay-later reservation. Open a row for the full trip.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {[
              ["All trips", counts.total],
              ["Succeeded", counts.card],
              ["Pay later", counts.later],
            ].map(([label, value]) => (
              <div key={label} className="min-w-24 rounded-2xl bg-white/10 px-4 py-3">
                <p className="text-[11px] uppercase tracking-wider text-[#B7DDD4]">{label}</p>
                <p className="text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-[#FDE2E1] px-4 py-3 text-sm text-[#9F2D2D]">{error}</p>
      )}

      <div className="mt-6 overflow-x-auto rounded-[28px] border border-[#E1EBE8] bg-white shadow-sm">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-[#F7FBFA] text-[11px] uppercase tracking-[0.16em] text-[#6D817C]">
            <tr>
              <th className="px-5 py-4">Guest</th>
              <th className="px-5 py-4">Journey</th>
              <th className="px-5 py-4">Vehicle</th>
              <th className="px-5 py-4">Due</th>
              <th className="px-5 py-4">Payment method</th>
              <th className="px-5 py-4">Payment status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-16 text-center text-[#7A8A86]">
                  No bookings yet. A card payment or a pay-later reservation will appear here.
                </td>
              </tr>
            )}
            {bookings.map((booking) => (
              <tr
                key={booking.bookingId}
                onClick={() => void openBooking(booking.bookingId)}
                className="cursor-pointer border-t border-[#EEF4F2] transition hover:bg-[#F3FBFA]"
              >
                <td className="px-5 py-4">
                  <p className="font-semibold text-[#16332E]">{booking.customerName}</p>
                  <p className="text-xs text-[#7A8A86]">{booking.email}</p>
                </td>
                <td className="px-5 py-4 text-[#24584E]">
                  <p>{when(booking.deliveryAt)}</p>
                  <p className="text-xs text-[#7A8A86]">{booking.deliveryLocation}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="font-medium text-[#16332E]">{booking.carModel || "—"}</p>
                  <p className="text-xs text-[#7A8A86]">{booking.pricingTier || "—"}</p>
                </td>
                <td className="px-5 py-4 font-semibold text-[#16332E]">
                  {money(booking.totalPrice - booking.discount)}
                </td>
                <td className="px-5 py-4 text-[#24584E]">
                  {methodLabel[booking.paymentMethod]}
                </td>
                <td className="px-5 py-4">
                  {loadingId === booking.bookingId ? (
                    <span className="text-xs text-[#7A8A86]">Opening…</span>
                  ) : (
                    <StatusPill status={booking.paymentStatus} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {counts.cancelled > 0 && (
        <p className="mt-3 text-xs text-[#7A8A86]">{counts.cancelled} cancelled</p>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E2420]/55 p-6"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-[32px] bg-[#F7FBFA] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-6 bg-[#12312C] px-8 py-6 text-white">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-[#8BD6C8]">
                  {selected.bookingId}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h2 className="text-3xl font-semibold">
                    {selected.firstName} {selected.lastName}
                  </h2>
                  {guestAge !== null && (
                    <span className="rounded-full bg-[#8BD6C8] px-3 py-1 text-sm font-semibold text-[#12312C]">
                      {ageLabel(guestAge)}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-[#D5EBE6]">
                  {selected.email} · {selected.phone}
                </p>
                <p className="mt-1 text-sm text-[#D5EBE6]">
                  <span className="text-[#8BD6C8]">Date of birth</span> {birthDate(selected.dateOfBirth)}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-full bg-white/10 px-4 py-2 text-sm"
              >
                Close
              </button>
            </div>

            <div className="grid gap-5 p-6 md:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-5">
                <section className="rounded-3xl bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#6D817C]">Itinerary</p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-[#7A8A86]">Delivery</p>
                      <p className="font-semibold text-[#16332E]">{when(selected.deliveryAt)}</p>
                      <p className="text-sm text-[#24584E]">{selected.deliveryLocation}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#7A8A86]">Return</p>
                      <p className="font-semibold text-[#16332E]">{when(selected.returnAt)}</p>
                      <p className="text-sm text-[#24584E]">{selected.returnLocation}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <span className="rounded-full bg-[#E7F7F3] px-3 py-1 text-xs font-semibold text-[#0E6B57]">
                      {selected.carModel || "Vehicle not set"}
                    </span>
                    <span className="rounded-full bg-[#F3F7F6] px-3 py-1 text-xs text-[#24584E]">
                      {selected.pricingTier || "No bundle"}
                    </span>
                  </div>
                </section>

                <section className="rounded-3xl bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#6D817C]">
                    Protection and extras
                  </p>
                  <div className="mt-4 space-y-3">
                    {selected.services.length === 0 && (
                      <p className="text-sm text-[#7A8A86]">No extras were added.</p>
                    )}
                    {selected.services.map((service) => (
                      <div
                        key={service.additionalServiceId}
                        className="flex items-start justify-between gap-4 rounded-2xl bg-[#F7FBFA] px-4 py-3"
                      >
                        <div>
                          <p className="font-semibold text-[#16332E]">{service.name}</p>
                          <p className="text-xs text-[#7A8A86]">
                            {service.serviceType} · {service.quantity} × {money(service.pricePerDay)} / day
                          </p>
                          {service.description && (
                            <p className="mt-1 text-sm text-[#24584E]">{service.description}</p>
                          )}
                        </div>
                        <p className="font-semibold text-[#16332E]">{money(service.totalPrice)}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-3xl bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#6D817C]">Documents</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <DocumentPreview
                      label="Passport or ID"
                      src={selected.idDocument}
                      onOpen={(label, src) => setDocumentView({ label, src })}
                    />
                    <DocumentPreview
                      label="Driving license"
                      src={selected.drivingLicense}
                      onOpen={(label, src) => setDocumentView({ label, src })}
                    />
                  </div>
                </section>
              </div>

              <div className="space-y-5">
                <section className="rounded-3xl bg-white p-5">
                  <p className="text-xs uppercase tracking-[0.18em] text-[#6D817C]">Payment method</p>
                  <p className="mt-3 text-lg font-semibold text-[#16332E]">
                    {methodLabel[selected.paymentMethod]}
                  </p>
                </section>

                <section className="rounded-3xl bg-[#12312C] p-5 text-white">
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#8BD6C8]">Payment</p>
                    <StatusPill status={selected.paymentStatus} />
                  </div>
                  <div className="mt-5 space-y-2 text-sm text-[#D5EBE6]">
                    <div className="flex items-center justify-between">
                      <span>Subtotal</span>
                      <span>{money(selected.totalPrice)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[#8BD6C8]">
                      <span>Discount</span>
                      <span>
                        {selected.discount > 0 ? `−${money(selected.discount)}` : money(0)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 border-t border-white/15 pt-4">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#8BD6C8]">Total due</p>
                    <p className="mt-1 text-3xl font-semibold">
                      {money(selected.totalPrice - selected.discount)}
                    </p>
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {(Object.keys(statusLabel) as BookingSummary["paymentStatus"][]).map(
                      (status) => {
                        const active = selected.paymentStatus === status;
                        return (
                          <button
                            key={status}
                            type="button"
                            disabled={savingStatus}
                            onClick={() => void changeStatus(status)}
                            className={`rounded-2xl px-2 py-2 text-xs font-semibold transition ${
                              active
                                ? "bg-white text-[#12312C]"
                                : "bg-white/10 text-[#D5EBE6] hover:bg-white/20"
                            }`}
                          >
                            {statusLabel[status]}
                          </button>
                        );
                      },
                    )}
                  </div>
                  <p className="mt-3 text-xs text-[#B7DDD4]">
                    {savingStatus
                      ? "Saving the status…"
                      : "You can change this status at any time, including after a successful card payment."}
                  </p>
                  {statusError && <p className="mt-2 text-xs text-[#F7C1BE]">{statusError}</p>}
                </section>
              </div>
            </div>
          </div>
        </div>
      )}
      {documentView && (
        <DocumentViewer
          label={documentView.label}
          src={documentView.src}
          onClose={() => setDocumentView(null)}
        />
      )}
    </div>
  );
}
