import type { Metadata } from "next";
import { Geist } from "next/font/google";

import ThemeSync from "@/components/layout/ThemeSync";
import CookieBanner from "@/components/privacy/CookieBanner";

import { themeScript } from "@/lib/theme";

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
    <html
      lang="pt-BR"
      className={geist.variable}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          id="mora-theme"
          dangerouslySetInnerHTML={{
            __html: themeScript,
          }}
        />
      </head>

      <body>
        <ThemeSync />

        {children}

        <CookieBanner />
      </body>
    </html>
  );
}
