import type { Metadata } from "next";

import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Política de Privacidade | Mora",
  description: "Conheça as informações sobre o tratamento de dados no Mora.",
};

export default function PrivacyPage() {
  return <LegalPage document="privacidade" />;
}
