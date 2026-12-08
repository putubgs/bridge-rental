"use client";

import { LegalArticle } from "@/components/legal/legal-document";
import { privacyArabic, privacyEnglish } from "@/components/legal/privacy-copy";
import { termsArabic, termsEnglish } from "@/components/legal/terms-copy";
import useLanguageStore from "@/store/useLanguageStore";
import { Dialog } from "@mui/material";
import { useEffect } from "react";

export type LegalDocumentKind = "terms" | "privacy";

export default function LegalModal({
  document,
  onClose,
  onChange,
}: {
  document: LegalDocumentKind | null;
  onClose: () => void;
  onChange: (document: LegalDocumentKind) => void;
}) {
  const language = useLanguageStore((state) => state.language);
  const isArabic = language === "ar";
  const copy =
    document === "privacy"
      ? isArabic
        ? privacyArabic
        : privacyEnglish
      : isArabic
        ? termsArabic
        : termsEnglish;

  useEffect(() => {
    const scroller = window.document.querySelector("[data-legal-scroll]");
    scroller?.scrollTo(0, 0);
  }, [document, language]);

  return (
    <Dialog
      open={document !== null}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      sx={{
        zIndex: 1600,
        "& .MuiDialog-paper": {
          borderRadius: 0,
          margin: { xs: "12px", sm: "24px" },
          width: "100%",
          maxHeight: "min(85vh, 900px)",
        },
      }}
    >
      <div
        className="flex max-h-[min(85vh,900px)] flex-col bg-white"
        dir={isArabic ? "rtl" : "ltr"}
        lang={isArabic ? "ar" : "en"}
      >
        <div className="flex shrink-0 items-center justify-end border-b border-neutral-200 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-black underline"
          >
            {isArabic ? "إغلاق" : "Close"}
          </button>
        </div>
        <div data-legal-scroll className="overflow-y-auto px-5 py-6 sm:px-8">
          {document ? (
            <LegalArticle
              copy={copy}
              idPrefix={`modal-${document}-`}
              titleClassName="mb-6 text-3xl font-bold text-black"
              onInternalLink={(href) => {
                if (href === "/terms-of-service") onChange("terms");
                if (href === "/privacy-policy") onChange("privacy");
              }}
            />
          ) : null}
        </div>
      </div>
    </Dialog>
  );
}
