"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import Logo from "@/components/brand/Logo";
import ClientAccountMenu from "./ClientAccountMenu";

import styles from "./Header.module.css";

type HeaderProps = {
  variant?: "public" | "client";
};

export default function Header({ variant = "public" }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const isClient = variant === "client";

  function closeMenu() {
    setMobileOpen(false);
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link
          href={isClient ? "/cliente" : "/"}
          className={styles.brand}
          onClick={closeMenu}
        >
          <Logo size={44} plain />
          <span>Mora</span>
        </Link>

        <nav
          id="menu-principal"
          className={`${styles.navigation} ${
            isClient ? styles.clientNavigation : ""
          } ${mobileOpen ? styles.clientNavigationOpen : ""}`}
          aria-label="Navegação principal"
        >
          {isClient ? (
            <>
              <Link
                href="/cliente"
                className={styles.explore}
                onClick={closeMenu}
              >
                Início
              </Link>

              <Link
                href="/imoveis"
                className={styles.explore}
                onClick={closeMenu}
              >
                Explorar imóveis
              </Link>

              <Link
                href="/cliente?secao=favoritos"
                className={styles.explore}
                onClick={closeMenu}
              >
                Favoritos
              </Link>

              <Link
                href="/cliente?secao=mensagens"
                className={styles.explore}
                onClick={closeMenu}
              >
                Mensagens
              </Link>
            </>
          ) : (
            <>
              <Link href="/#inicio" className={styles.explore}>
                Início
              </Link>

              <Link href="/#imoveis" className={styles.explore}>
                Imóveis
              </Link>

              <Link href="/#anunciar" className={styles.explore}>
                Anunciar
              </Link>

              <Link href="/#sobre" className={styles.explore}>
                Sobre
              </Link>

              <Link href="/login" className={styles.login}>
                Entrar
              </Link>

              <Link href="/cadastro" className={styles.signup}>
                Criar conta
              </Link>
            </>
          )}
        </nav>
        {isClient && (
          <div className={styles.clientActions}>
            <button
              type="button"
              className={styles.mobileMenuButton}
              onClick={() => setMobileOpen((previous) => !previous)}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileOpen}
              aria-controls="menu-principal"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <ClientAccountMenu />
          </div>
        )}
      </div>
    </header>
  );
}
