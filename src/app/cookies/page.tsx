import type { Metadata } from "next";

import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Política de Cookies | Mora",
  description: "Entenda como o Mora utiliza cookies e outras tecnologias.",
};

export default function CookiesPage() {
  return <LegalPage document="cookies" />;
}
