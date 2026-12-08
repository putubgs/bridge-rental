"use client";

import DashboardLoading from "@/components/admin/dashboard-loading";
import type { CustomerMessage } from "@/lib/customer-messages";
import { Delete, Edit, Visibility } from "@mui/icons-material";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

function when(value: string) {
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

export default function CustomerMessagesPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<CustomerMessage[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<CustomerMessage | null>(null);
  const [readOnly, setReadOnly] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const rowsPerPage = 10;

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/customer-messages");
      if (response.status === 401) {
        router.replace("/admin-dashboard/login");
        return;
      }
      if (!response.ok) {
        setLoadError("Could not load messages");
        return;
      }
      const data = (await response.json()) as CustomerMessage[];
      setMessages(data);
      setLoadError("");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.max(1, Math.ceil(messages.length / rowsPerPage));
  const currentData = messages.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const openMessage = (item: CustomerMessage, viewing: boolean) => {
    setSelected(item);
    setReadOnly(viewing);
    setEmail(item.email);
    setMessage(item.message);
    setSaveError("");
  };

  const closeMessage = () => {
    if (saving) return;
    setSelected(null);
    setReadOnly(false);
    setSaveError("");
  };

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    setSaveError("");
    const response = await fetch(`/api/customer-messages/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, message }),
    });
    setSaving(false);
    if (response.status === 401) {
      router.replace("/admin-dashboard/login");
      return;
    }
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      setSaveError(data?.error || "Could not update the message");
      return;
    }
    setSelected(data);
    setMessages((current) =>
      current.map((item) => (item.id === data.id ? data : item)),
    );
  };

  const remove = async () => {
    if (!deleteId) return;
    setSaving(true);
    const response = await fetch(`/api/customer-messages/${deleteId}`, {
      method: "DELETE",
    });
    setSaving(false);
    if (response.status === 401) {
      router.replace("/admin-dashboard/login");
      return;
    }
    if (!response.ok) {
      setSaveError("Could not delete the message");
      return;
    }
    const next = messages.filter((item) => item.id !== deleteId);
    setMessages(next);
    if (selected?.id === deleteId) setSelected(null);
    setDeleteId(null);
    const nextPages = Math.max(1, Math.ceil(next.length / rowsPerPage));
    if (currentPage > nextPages) setCurrentPage(nextPages);
  };

  if (loading) return <DashboardLoading />;

  return (
    <div className="flex h-full flex-col gap-8 overflow-y-auto bg-[#F9F9F9] p-8">
      <div className="flex items-center justify-between">
        <div className="text-[24px]">Customer Messages</div>
      </div>
      {loadError ? (
        <p className="text-sm text-red-600">{loadError}</p>
      ) : null}
      <div className="relative overflow-x-auto shadow-md sm:rounded-lg">
        <table className="w-full text-left text-sm text-gray-500 dark:text-gray-400">
          <thead className="border-b bg-white text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="px-6 py-3">
                Email
              </th>
              <th scope="col" className="px-6 py-3">
                Received
              </th>
              <th scope="col" className="px-6 py-3">
                Message
              </th>
              <th scope="col" className="px-6 py-3">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {currentData.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-16 text-center text-gray-500">
                  No customer messages yet. Messages sent from the contact page will appear here.
                </td>
              </tr>
            ) : null}
            {currentData.map((item) => (
              <tr
                key={item.id}
                className="border-b bg-white dark:border-gray-700 dark:bg-gray-800"
              >
                <td className="whitespace-nowrap px-6 py-4 font-medium text-gray-900 dark:text-white">
                  {item.email}
                </td>
                <td className="whitespace-nowrap px-6 py-4">{when(item.createdAt)}</td>
                <td className="max-w-[360px] truncate px-6 py-4">{item.message}</td>
                <td className="flex gap-2 px-6 py-4">
                  <button
                    type="button"
                    aria-label="View message"
                    onClick={() => openMessage(item, true)}
                    className="flex cursor-pointer items-center rounded-md bg-gray-600 p-1 text-white hover:bg-gray-700"
                  >
                    <Visibility fontSize="small" />
                  </button>
                  <button
                    type="button"
                    aria-label="Edit message"
                    onClick={() => openMessage(item, false)}
                    className="flex cursor-pointer items-center rounded-md bg-blue-600 p-1 text-white hover:bg-blue-700"
                  >
                    <Edit fontSize="small" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(item.id)}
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
                onClick={() =>
                  setCurrentPage(currentPage > 1 ? currentPage - 1 : 1)
                }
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
                  setCurrentPage(
                    currentPage < totalPages ? currentPage + 1 : totalPages,
                  )
                }
                disabled={currentPage === totalPages}
                className={`flex h-10 items-center justify-center rounded-e-lg border border-gray-300 bg-white px-4 leading-tight text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white ${
                  currentPage === totalPages
                    ? "cursor-not-allowed opacity-50"
                    : ""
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

      {selected ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
          onClick={closeMessage}
        >
          <div
            className="relative h-auto w-full max-w-lg p-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="relative rounded-lg bg-white p-6 shadow">
              <h3 className="text-lg text-gray-900">Customer message</h3>
              <p className="mb-5 mt-1 text-sm text-gray-500">
                Received {when(selected.createdAt)}
                {selected.updatedAt !== selected.createdAt
                  ? ` · Updated ${when(selected.updatedAt)}`
                  : ""}
              </p>
              <label className="flex flex-col gap-1 text-sm text-gray-700">
                Email
                <input
                  type="email"
                  value={email}
                  readOnly={readOnly}
                  onChange={(event) => setEmail(event.target.value)}
                  className={`rounded-md border border-gray-300 px-3 py-2 text-gray-900 ${
                    readOnly ? "bg-gray-50" : ""
                  }`}
                />
              </label>
              <label className="mt-4 flex flex-col gap-1 text-sm text-gray-700">
                Message
                <textarea
                  value={message}
                  rows={6}
                  readOnly={readOnly}
                  onChange={(event) => setMessage(event.target.value)}
                  className={`rounded-md border border-gray-300 px-3 py-2 text-gray-900 ${
                    readOnly ? "bg-gray-50" : ""
                  }`}
                />
              </label>
              {saveError ? (
                <p className="mt-3 text-sm text-red-600">{saveError}</p>
              ) : null}
              <div className="mt-5 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={closeMessage}
                  className="rounded-md bg-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-400"
                >
                  {readOnly ? "Close" : "Cancel"}
                </button>
                {readOnly ? null : (
                  <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="rounded-md bg-[#5E8EFF] px-4 py-2 text-sm text-white hover:bg-blue-600 disabled:opacity-60"
                  >
                    Save
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {deleteId ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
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
                  onClick={remove}
                  disabled={saving}
                  className="rounded-md bg-red-500 px-4 py-2 text-sm text-white hover:bg-red-600 disabled:opacity-60"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
