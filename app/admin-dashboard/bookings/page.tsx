"use client";

import { FormEvent, useEffect, useState } from "react";
import { Delete, Edit, Visibility } from "@mui/icons-material";
import DashboardLoading from "@/components/admin/dashboard-loading";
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
      <div className="rounded-lg border border-dashed border-gray-300 p-4 text-sm text-gray-500">
        {label} was not uploaded.
      </div>
    );
  }
  const isImage = src.startsWith("data:image") || src.startsWith("http");
  return (
    <button
      type="button"
      onClick={() => onOpen(label, src)}
      className="w-full overflow-hidden rounded-lg border border-gray-200 bg-white text-left hover:border-[#5E8EFF]"
    >
      <div className="h-40 bg-[#F9F9F9]">
        {isImage ? (
          <img src={src} alt="" className="h-full w-full object-contain" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-500">
            PDF attached
          </div>
        )}
      </div>
      <span className="flex items-center justify-between px-3 py-2">
        <span className="text-xs text-gray-500">{label}</span>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5E8EFF]">PDF</span>
      </span>
    </button>
  );
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<BookingSummary[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<BookingDetail | null>(null);
  const [readOnly, setReadOnly] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [documentView, setDocumentView] = useState<{ label: string; src: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const rowsPerPage = 10;

  const fetchBookings = async (name: string) => {
    const params = new URLSearchParams();
    if (name) params.set("name", name);
    const queryString = params.toString();
    const response = await fetch(
      queryString ? `/api/bookings?${queryString}` : "/api/bookings",
    );
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not load bookings");
      return;
    }
    setError(null);
    setBookings(data);
    setActiveQuery(name);
    setCurrentPage(1);
  };

  useEffect(() => {
    const load = async () => {
      try {
        await fetchBookings("");
      } catch {
        setError("Could not load bookings");
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const submitSearch = async (event: FormEvent) => {
    event.preventDefault();
    setSearching(true);
    setError(null);
    try {
      await fetchBookings(query.trim());
    } catch {
      setError("Could not load bookings");
    } finally {
      setSearching(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(bookings.length / rowsPerPage));
  const currentData = bookings.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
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

  const openBooking = async (bookingId: string, viewing: boolean) => {
    setLoadingId(bookingId);
    setReadOnly(viewing);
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

  const removeBooking = async () => {
    if (!deleteId) return;
    setSavingStatus(true);
    setError(null);
    try {
      const response = await fetch(`/api/bookings/${deleteId}`, { method: "DELETE" });
      const data = await response.json().catch(() => null);
      if (!response.ok) throw new Error(data?.error ?? "Could not delete the booking");
      const next = bookings.filter((booking) => booking.bookingId !== deleteId);
      setBookings(next);
      if (selected?.bookingId === deleteId) setSelected(null);
      const nextPages = Math.max(1, Math.ceil(next.length / rowsPerPage));
      if (currentPage > nextPages) setCurrentPage(nextPages);
      setDeleteId(null);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete the booking");
    } finally {
      setSavingStatus(false);
    }
  };

  const guestAge = selected ? ageYears(selected.dateOfBirth) : null;

  if (loading) return <DashboardLoading />;

  return (
    <div className="flex h-full flex-col gap-8 overflow-y-auto bg-[#F9F9F9] p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="text-[24px]">Booking History</div>
        <form className="flex items-center gap-2" onSubmit={(event) => void submitSearch(event)}>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name"
            aria-label="Search by name"
            className="w-64 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          />
          <button
            type="submit"
            disabled={searching}
            className="rounded-md bg-[#5E8EFF] px-3 py-2 text-sm text-white hover:bg-blue-600 disabled:opacity-60"
          >
            Search
          </button>
        </form>
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
          <thead className="border-b bg-white text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">
                Guest
              </th>
              <th scope="col" className="px-6 py-3">
                Delivery
              </th>
              <th scope="col" className="px-6 py-3">
                Vehicle
              </th>
              <th scope="col" className="px-6 py-3">
                Due
              </th>
              <th scope="col" className="px-6 py-3">
                Payment method
              </th>
              <th scope="col" className="px-6 py-3">
                Payment status
              </th>
              <th scope="col" className="px-6 py-3">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {searching ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center text-gray-500">
                  Searching…
                </td>
              </tr>
            ) : null}
            {!searching && currentData.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-16 text-center text-gray-500">
                  {activeQuery
                    ? `No bookings found for "${activeQuery}".`
                    : "No bookings yet. Card payments and pay-later reservations will appear here."}
                </td>
              </tr>
            ) : null}
            {!searching &&
              currentData.map((booking) => (
              <tr
                key={booking.bookingId}
                className="border-b bg-white dark:border-gray-700 dark:bg-gray-800"
              >
                <td className="px-6 py-4">
                  <p className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                    {booking.customerName}
                  </p>
                  <p className="text-xs">{booking.email}</p>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <p>{when(booking.deliveryAt)}</p>
                  <p className="text-xs">{booking.deliveryLocation}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="whitespace-nowrap font-medium text-gray-900 dark:text-white">
                    {booking.carModel || "—"}
                  </p>
                  <p className="text-xs">{booking.pricingTier || "—"}</p>
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  {money(booking.totalPrice - booking.discount)}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  {methodLabel[booking.paymentMethod]}
                </td>
                <td className="whitespace-nowrap px-6 py-4">
                  <StatusPill status={booking.paymentStatus} />
                </td>
                <td className="flex gap-2 px-6 py-4">
                  <button
                    type="button"
                    aria-label="View booking"
                    disabled={loadingId === booking.bookingId}
                    onClick={() => void openBooking(booking.bookingId, true)}
                    className="flex cursor-pointer items-center rounded-md bg-gray-600 p-1 text-white hover:bg-gray-700 disabled:opacity-60"
                  >
                    <Visibility fontSize="small" />
                  </button>
                  <button
                    type="button"
                    aria-label="Edit booking"
                    disabled={loadingId === booking.bookingId}
                    onClick={() => void openBooking(booking.bookingId, false)}
                    className="flex cursor-pointer items-center rounded-md bg-blue-600 p-1 text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Edit fontSize="small" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete booking"
                    onClick={() => setDeleteId(booking.bookingId)}
                    className="flex cursor-pointer items-center rounded-md bg-yellow-500 p-1 text-white hover:bg-yellow-600"
                  >
                    <Delete fontSize="small" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex w-full justify-center">
        <nav aria-label="Page navigation example">
          <ul className="flex h-10 items-center -space-x-px text-base">
            <li>
              <button
                onClick={() => setCurrentPage(currentPage > 1 ? currentPage - 1 : 1)}
                disabled={currentPage === 1}
                className={`flex h-10 items-center justify-center rounded-s-lg border border-gray-300 bg-white px-4 leading-tight text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white ${
                  currentPage === 1 ? "cursor-not-allowed opacity-50" : ""
                }`}
              >
                <span className="sr-only">Previous</span>
                <svg
                  className="h-3 w-3 rtl:rotate-180"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 6 10"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M5 1 1 5l4 4"
                  />
                </svg>
              </button>
            </li>
            {Array.from({ length: totalPages }).map((_, index) => (
              <li key={index}>
                <button
                  onClick={() => setCurrentPage(index + 1)}
                  className={`flex h-10 w-10 items-center justify-center border ${
                    currentPage === index + 1
                      ? "border-blue-300 bg-blue-50 text-blue-600"
                      : "border-gray-300 bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-700"
                  } dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white`}
                >
                  {index + 1}
                </button>
              </li>
            ))}
            <li>
              <button
                onClick={() =>
                  setCurrentPage(currentPage < totalPages ? currentPage + 1 : totalPages)
                }
                disabled={currentPage === totalPages}
                className={`flex h-10 items-center justify-center rounded-e-lg border border-gray-300 bg-white px-4 leading-tight text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white ${
                  currentPage === totalPages ? "cursor-not-allowed opacity-50" : ""
                }`}
              >
                <span className="sr-only">Next</span>
                <svg
                  className="h-3 w-3 rtl:rotate-180"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 6 10"
                >
                  <path
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="m1 9 4-4-4-4"
                  />
                </svg>
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-lg bg-white shadow"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg text-gray-900">
                    {selected.firstName} {selected.lastName}
                  </h2>
                  {guestAge !== null && (
                    <span className="rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-700">
                      {ageLabel(guestAge)}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-gray-500">
                  {selected.email} · {selected.phone}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Date of birth {birthDate(selected.dateOfBirth)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-md bg-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-400"
              >
                Close
              </button>
            </div>

            <div className="grid gap-4 bg-[#F9F9F9] p-6 md:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-4">
                <section className="rounded-lg border border-gray-200 bg-white p-5">
                  <p className="text-xs uppercase text-gray-700">Itinerary</p>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-500">Delivery</p>
                      <p className="font-medium text-gray-900">{when(selected.deliveryAt)}</p>
                      <p className="text-sm text-gray-500">{selected.deliveryLocation}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Return</p>
                      <p className="font-medium text-gray-900">{when(selected.returnAt)}</p>
                      <p className="text-sm text-gray-500">{selected.returnLocation}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-md bg-[#EEF3FF] px-3 py-1 text-xs font-medium text-[#5E8EFF]">
                      {selected.carModel || "Vehicle not set"}
                    </span>
                    <span className="rounded-md bg-gray-100 px-3 py-1 text-xs text-gray-700">
                      {selected.pricingTier || "No bundle"}
                    </span>
                  </div>
                </section>

                <section className="rounded-lg border border-gray-200 bg-white p-5">
                  <p className="text-xs uppercase text-gray-700">Protection and extras</p>
                  <div className="mt-4 space-y-3">
                    {selected.services.length === 0 && (
                      <p className="text-sm text-gray-500">No extras were added.</p>
                    )}
                    {selected.services.map((service) => (
                      <div
                        key={service.additionalServiceId}
                        className="flex items-start justify-between gap-4 rounded-md border border-gray-200 bg-[#F9F9F9] px-4 py-3"
                      >
                        <div>
                          <p className="font-medium text-gray-900">{service.name}</p>
                          <p className="text-xs text-gray-500">
                            {service.serviceType} · {service.quantity} × {money(service.pricePerDay)} / day
                          </p>
                          {service.description && (
                            <p className="mt-1 text-sm text-gray-500">{service.description}</p>
                          )}
                        </div>
                        <p className="font-medium text-gray-900">{money(service.totalPrice)}</p>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-lg border border-gray-200 bg-white p-5">
                  <p className="text-xs uppercase text-gray-700">Documents</p>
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

              <div className="space-y-4">
                <section className="rounded-lg border border-gray-200 bg-white p-5">
                  <p className="text-xs uppercase text-gray-700">Payment method</p>
                  <p className="mt-3 text-sm font-medium text-gray-900">
                    {methodLabel[selected.paymentMethod]}
                  </p>
                </section>

                <section className="rounded-lg border border-gray-200 bg-white p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs uppercase text-gray-700">Payment</p>
                    <StatusPill status={selected.paymentStatus} />
                  </div>
                  <div className="mt-4 space-y-2 text-sm text-gray-700">
                    <div className="flex items-center justify-between">
                      <span>Subtotal</span>
                      <span>{money(selected.totalPrice)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Discount</span>
                      <span>
                        {selected.discount > 0 ? `−${money(selected.discount)}` : money(0)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <p className="text-xs uppercase text-gray-500">Total due</p>
                    <p className="mt-1 text-2xl font-semibold text-gray-900">
                      {money(selected.totalPrice - selected.discount)}
                    </p>
                  </div>
                  {readOnly ? null : (
                    <>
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
                                className={`rounded-md px-2 py-2 text-xs font-medium ${
                                  active
                                    ? "bg-[#5E8EFF] text-white"
                                    : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                                }`}
                              >
                                {statusLabel[status]}
                              </button>
                            );
                          },
                        )}
                      </div>
                      <p className="mt-3 text-xs text-gray-500">
                        {savingStatus
                          ? "Saving the status…"
                          : "You can change this status at any time, including after a successful card payment."}
                      </p>
                    </>
                  )}
                  {statusError ? (
                    <p className="mt-2 text-sm text-red-600">{statusError}</p>
                  ) : null}
                </section>
              </div>
            </div>
          </div>
        </div>
      )}
      {deleteId ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black bg-opacity-50">
          <div className="relative h-auto w-full max-w-md p-4">
            <div className="relative rounded-lg bg-white p-6 text-center shadow">
              <Delete
                style={{ fontSize: "50px", color: "#9ca3af" }}
                className="mx-auto mb-4"
              />
              <h3 className="mb-5 text-lg font-normal text-gray-500">
                Are you sure you want to delete this item?
              </h3>
              <div className="flex justify-center space-x-4">
                <button
                  type="button"
                  onClick={() => setDeleteId(null)}
                  className="rounded-md bg-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-400"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void removeBooking()}
                  disabled={savingStatus}
                  className="rounded-md bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600 disabled:opacity-60"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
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
