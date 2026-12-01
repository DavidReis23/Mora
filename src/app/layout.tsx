import type { Metadata } from "next";
import { Geist } from "next/font/google";

import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mora | Encontre o lugar ideal para chamar de seu",
  description:
    "Encontre casas, apartamentos, terrenos e outras oportunidades para comprar ou alugar. Seu próximo lugar começa no Mora.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={geist.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
