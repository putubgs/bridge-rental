"use client";

import LegalDocument from "@/components/legal/legal-document";
import { termsArabic, termsEnglish } from "@/components/legal/terms-copy";

export default function TermsOfService() {
  return <LegalDocument english={termsEnglish} arabic={termsArabic} />;
}
