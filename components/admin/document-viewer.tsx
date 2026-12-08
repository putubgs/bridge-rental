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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#0B1614]/80 p-4 md:p-8"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${label} PDF`}
        className="flex h-[min(920px,92vh)] w-full max-w-6xl flex-col overflow-hidden rounded-[28px] bg-[#1B2422] shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex flex-wrap items-center gap-3 border-b border-white/10 px-4 py-3 text-white">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{pdfFileName(label)}</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#8BD6C8]">Page 1 of 1</p>
          </div>
          <div className="flex items-center rounded-full bg-white/10 p-1">
            <button
              type="button"
              aria-label="Zoom out"
              onClick={() => stepZoom(-1)}
              className="rounded-full p-2 hover:bg-white/10"
            >
              <MinusIcon size={16} />
            </button>
            <span className="w-14 text-center text-xs font-semibold">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              aria-label="Zoom in"
              onClick={() => stepZoom(1)}
              className="rounded-full p-2 hover:bg-white/10"
            >
              <PlusIcon size={16} />
            </button>
          </div>
          <button
            type="button"
            onClick={() => setZoom(1)}
            className="rounded-full bg-white/10 px-3 py-2 text-xs font-semibold hover:bg-white/20"
          >
            Fit
          </button>
          <button
            type="button"
            onClick={() => void download()}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-full bg-[#8BD6C8] px-4 py-2 text-xs font-semibold text-[#12312C] disabled:opacity-60"
          >
            <DownloadIcon size={14} />
            {downloading ? "Preparing…" : "Download"}
          </button>
          <button
            type="button"
            aria-label="Close document"
            onClick={onClose}
            className="rounded-full bg-white/10 p-2 hover:bg-white/20"
          >
            <XIcon size={16} />
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          <aside className="hidden w-28 shrink-0 flex-col gap-3 border-r border-white/10 bg-[#141C1A] p-3 md:flex">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#8BD6C8]">Pages</p>
            <div className="overflow-hidden rounded-lg border-2 border-[#8BD6C8] bg-white">
              {isImage ? (
                <img src={src} alt="" className="h-28 w-full object-cover object-top" />
              ) : (
                <div className="flex h-28 items-center justify-center text-[10px] text-[#24584E]">PDF</div>
              )}
            </div>
            <p className="text-center text-[11px] text-[#D5EBE6]">1</p>
          </aside>

          <div className="min-w-0 flex-1 overflow-auto bg-[#3E4A47] px-6 py-8">
            <div
              className="mx-auto bg-white shadow-[0_24px_60px_rgba(0,0,0,0.35)]"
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

        <footer className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-2 text-[11px] text-[#D5EBE6]">
          <span>{downloadError ?? "Scroll to move around the page. Esc closes the viewer."}</span>
          <span>1 / 1</span>
        </footer>
      </div>
    </div>
  );
}
