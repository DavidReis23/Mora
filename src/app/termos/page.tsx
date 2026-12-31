import type { Metadata } from "next";

import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Termos de Uso | Mora",
  description: "Conheça os termos e condições de utilização do Mora.",
};

export default function TermsPage() {
  return <LegalPage document="termos" />;
}
