"use client";

import { useEffect, useState } from "react";
import { DownloadIcon, MinusIcon, PlusIcon, XIcon } from "lucide-react";
import { documentToPdfBlob, downloadBlob, pdfFileName } from "@/lib/document-pdf";

const zoomStops = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function DocumentViewer({
  label,
  src,
  onClose,
}: {
  label: string;
  src: string;
  onClose: () => void;
}) {
  const [zoom, setZoom] = useState(1);
  const [ratio, setRatio] = useState(1.35);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const isImage = src.startsWith("data:image") || src.startsWith("http");
  const pageWidth = Math.round(680 * zoom);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const stepZoom = (direction: 1 | -1) => {
    setZoom((current) => {
      const index = zoomStops.findIndex((stop) => stop >= current - 0.01);
      const next = zoomStops[Math.min(zoomStops.length - 1, Math.max(0, index + direction))];
      return next ?? current;
    });
  };

  const download = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const blob = await documentToPdfBlob(src);
      downloadBlob(blob, pdfFileName(label));
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : "Could not download the PDF");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black bg-opacity-50 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${label} PDF`}
        className="flex h-[min(920px,92vh)] w-full max-w-6xl flex-col overflow-hidden rounded-lg bg-white shadow"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex flex-wrap items-center gap-3 border-b border-gray-200 px-4 py-3 text-gray-900">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{pdfFileName(label)}</p>
            <p className="text-xs text-gray-500">Page 1 of 1</p>
          </div>
          <div className="flex items-center rounded-md border border-gray-300">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => stepZoom(-1)}
              className="rounded-l-md p-2 text-gray-700 hover:bg-gray-100"
            >
              <MinusIcon size={16} />
            </button>
            <span className="w-14 text-center text-xs font-medium text-gray-700">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => stepZoom(1)}
              className="rounded-r-md p-2 text-gray-700 hover:bg-gray-100"
            >
              <PlusIcon size={16} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="rounded-md bg-gray-300 px-3 py-2 text-xs text-gray-700 hover:bg-gray-400"
          >
            Fit
          </button>
          <button
            type="button"
            onClick={() => void download()}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-md bg-[#5E8EFF] px-4 py-2 text-xs text-white hover:bg-blue-600 disabled:opacity-60"
          >
            <DownloadIcon size={14} />
            {downloading ? "Preparing…" : "Download"}
          </button>
          <button
            type="button"
            aria-label="Close document"
            onClick={onClose}
            className="rounded-md p-2 text-gray-700 hover:bg-gray-100"
          >
            <XIcon size={16} />
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-28 shrink-0 flex-col gap-3 border-r border-gray-200 bg-white p-3 md:flex">
            <p className="text-xs uppercase text-gray-500">Pages</p>
            <div className="overflow-hidden rounded-md border-2 border-[#5E8EFF] bg-white">
              {isImage ? (
                <img src={src} alt="" className="h-28 w-full object-cover object-top" />
              ) : (
                <div className="flex h-28 items-center justify-center text-[10px] text-gray-500">PDF</div>
              )}
            </div>
            <p className="text-center text-xs text-gray-500">1</p>
          </aside>

          <div className="min-w-0 flex-1 overflow-auto bg-[#F9F9F9] px-6 py-8">
            <div
              className="mx-auto bg-white shadow-md"
              style={{ width: pageWidth }}
            >
              {isImage ? (
                <img
                  src={src}
                  alt={label}
                  className="block h-auto w-full"
                  onLoad={(event) => {
                    const image = event.currentTarget;
                    if (image.naturalWidth > 0) {
                      setRatio(image.naturalHeight / image.naturalWidth);
                    }
                  }}
                />
              ) : (
                <iframe title={label} src={src} className="w-full border-0" style={{ height: pageWidth * ratio }} />
              )}
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-between gap-3 border-t border-gray-200 px-4 py-2 text-xs text-gray-500">
          <span>{downloadError ?? "Scroll to move around the page. Esc closes the viewer."}</span>
          <span>1 / 1</span>
        </footer>
      </div>
    </div>
  );
}
