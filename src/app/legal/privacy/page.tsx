import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/LegalDocumentView";
import { privacyDocument } from "@/lib/legal-documents";

export const metadata: Metadata = {
  title: "개인정보처리방침",
  description: "도파밍 개인정보처리방침입니다."
};

export default function PrivacyPage() {
  return <LegalDocumentView document={privacyDocument} />;
}
