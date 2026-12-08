"use client";

import LegalDocument from "@/components/legal/legal-document";
import { privacyArabic, privacyEnglish } from "@/components/legal/privacy-copy";

export default function PrivacyPolicy() {
  return <LegalDocument english={privacyEnglish} arabic={privacyArabic} />;
}
