"use client";

import { Suspense } from "react";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { ArrowLeft } from "lucide-react";

type PropertyBackLinkProps = {
  className?: string;
};

function BackLinkContent({ className }: PropertyBackLinkProps) {
  const searchParams = useSearchParams();

  const origin = searchParams.get("origem");

  let href = "/imoveis";
  let label = "Voltar aos imóveis";

  switch (origin) {
    case "historico":
      href = "/cliente/historico";
      label = "Voltar ao histórico";
      break;

    case "favoritos":
      href = "/cliente/favoritos";
      label = "Voltar aos favoritos";
      break;

    case "cliente":
      href = "/cliente";
      label = "Voltar ao início";
      break;
  }

  return (
    <Link href={href} className={className}>
      <ArrowLeft size={18} aria-hidden="true" />

      {label}
    </Link>
  );
}

export default function PropertyBackLink({ className }: PropertyBackLinkProps) {
  return (
    <Suspense
      fallback={
        <Link href="/imoveis" className={className}>
          <ArrowLeft size={18} aria-hidden="true" />
          Voltar aos imóveis
        </Link>
      }
    >
      <BackLinkContent className={className} />
    </Suspense>
  );
}
