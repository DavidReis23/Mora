"use client";

import { Suspense, type ComponentProps } from "react";

import Link from "next/link";

import { usePathname, useSearchParams } from "next/navigation";

import { ArrowLeft } from "lucide-react";

import styles from "./LegalPage.module.css";

const legalPaths = ["/termos", "/privacidade", "/cookies"];

function getSafeReturnPath(value: string | null): string {
  if (!value) return "/";

  if (value === "/") return "/";

  if (!/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*\/?$/.test(value)) {
    return "/";
  }

  const path = value.replace(/\/$/, "");

  if (legalPaths.includes(path)) {
    return "/";
  }

  const allowedPaths = [
    "/cliente",
    "/imoveis",
    "/proprietario",
    "/minha-conta",
    "/cadastro",
    "/login",
  ];

  const allowed = allowedPaths.some(
    (allowedPath) => path === allowedPath || path.startsWith(`${allowedPath}/`),
  );

  return allowed ? path : "/";
}

function getBackLabel(path: string) {
  if (path.endsWith("/configuracoes")) {
    return "Voltar às configurações";
  }

  if (path.endsWith("/favoritos")) {
    return "Voltar aos favoritos";
  }

  if (path.endsWith("/historico")) {
    return "Voltar ao histórico";
  }

  if (path.endsWith("/mensagens")) {
    return "Voltar às mensagens";
  }

  if (path === "/cadastro") {
    return "Voltar ao cadastro";
  }

  if (path === "/login") {
    return "Voltar ao login";
  }

  if (path === "/imoveis") {
    return "Voltar aos imóveis";
  }

  if (path.startsWith("/imoveis/")) {
    return "Voltar ao imóvel";
  }

  if (path === "/" || path === "/cliente") {
    return "Voltar ao início";
  }

  return "Voltar";
}

type LegalLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
};

function LegalLinkContent({ href, ...props }: LegalLinkProps) {
  const pathname = usePathname();

  const searchParams = useSearchParams();

  const currentPath = pathname.replace(/\/$/, "") || "/";

  const isLegalPage = legalPaths.includes(currentPath);

  const returnPath = getSafeReturnPath(
    isLegalPage ? searchParams.get("retorno") : currentPath,
  );

  return (
    <Link
      {...props}
      href={`${href}?retorno=${encodeURIComponent(returnPath)}`}
    />
  );
}

export function LegalLink(props: LegalLinkProps) {
  return (
    <Suspense fallback={<Link {...props} />}>
      <LegalLinkContent {...props} />
    </Suspense>
  );
}

function LegalBackLinkContent() {
  const searchParams = useSearchParams();

  const returnPath = getSafeReturnPath(searchParams.get("retorno"));

  return (
    <Link href={returnPath} className={styles.backLink}>
      <ArrowLeft size={18} aria-hidden="true" />

      <span>{getBackLabel(returnPath)}</span>
    </Link>
  );
}

export function LegalBackLink() {
  return (
    <Suspense
      fallback={
        <Link href="/" className={styles.backLink}>
          <ArrowLeft size={18} aria-hidden="true" />

          <span>Voltar ao início</span>
        </Link>
      }
    >
      <LegalBackLinkContent />
    </Suspense>
  );
}
