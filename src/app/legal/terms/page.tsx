import type { Metadata } from "next";
import { LegalDocumentView } from "@/components/LegalDocumentView";
import { termsDocument } from "@/lib/legal-documents";

export const metadata: Metadata = {
  title: "서비스 이용약관",
  description: "도파밍 서비스 이용약관입니다."
};

export default function TermsPage() {
  return <LegalDocumentView document={termsDocument} />;
}

