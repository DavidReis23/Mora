"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X, Sun, Moon } from "lucide-react";

import { changeTheme, getResolvedTheme } from "@/lib/theme";

import Logo from "@/components/brand/Logo";
import ClientAccountMenu from "./ClientAccountMenu";
import ClientNotificationsMenu from "./ClientNotificationsMenu";

import styles from "./Header.module.css";

type HeaderProps = {
  variant?: "public" | "client";
};

const navigationLinks = {
  public: [
    { href: "/#inicio", label: "Início" },
    { href: "/#imoveis", label: "Imóveis" },
    { href: "/#anunciar", label: "Anunciar" },
    { href: "/#sobre", label: "Sobre" },
  ],
  client: [
    { href: "/cliente", label: "Início" },
    { href: "/imoveis", label: "Explorar imóveis" },
    { href: "/cliente/favoritos", label: "Favoritos" },
    { href: "/cliente/mensagens", label: "Mensagens" },
  ],
} as const;

const mobileQuery = "(max-width: 760px)";

export default function Header({ variant = "public" }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigationId = useId();

  const navigationRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const isClient = variant === "client";

  useEffect(() => {
    if (!isClient || !mobileOpen) return;

    const media = window.matchMedia(mobileQuery);

    navigationRef.current?.querySelector("a")?.focus();

    function handleOutside(event: Event) {
      if (!(event.target instanceof Node)) return;

      if (
        !navigationRef.current?.contains(event.target) &&
        !toggleRef.current?.contains(event.target)
      ) {
        setMobileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      setMobileOpen(false);
      toggleRef.current?.focus();
    }

    function handleResize(event: MediaQueryListEvent) {
      if (!event.matches) {
        setMobileOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    document.addEventListener("keydown", handleEscape);

    media.addEventListener("change", handleResize);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
      document.removeEventListener("keydown", handleEscape);

      media.removeEventListener("change", handleResize);
    };
  }, [isClient, mobileOpen]);

  function closeMenu() {
    setMobileOpen(false);
  }

  function toggleTheme() {
    changeTheme(getResolvedTheme() === "dark" ? "light" : "dark");
  }

  const navigationClass = [
    styles.navigation,
    isClient ? styles.clientNavigation : styles.publicNavigation,
    isClient && mobileOpen ? styles.clientNavigationOpen : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link
          href={isClient ? "/cliente" : "/"}
          className={styles.brand}
          onClick={closeMenu}
          aria-label="Mora — início"
        >
          <Logo size={44} plain />
          <span>Mora</span>
        </Link>

        <nav
          id={navigationId}
          ref={navigationRef}
          className={navigationClass}
          aria-label="Navegação principal"
        >
          {navigationLinks[variant].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={styles.navLink}
              onClick={closeMenu}
            >
              {label}
            </Link>
          ))}

          {!isClient && (
            <>
              <button
                type="button"
                className={styles.themeToggle}
                onClick={toggleTheme}
                aria-label="Alternar tema claro ou escuro"
                title="Alternar tema"
              >
                <Moon
                  size={19}
                  className={styles.moonIcon}
                  aria-hidden="true"
                />

                <Sun size={19} className={styles.sunIcon} aria-hidden="true" />
              </button>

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
              ref={toggleRef}
              type="button"
              className={styles.mobileMenuButton}
              onClick={() => setMobileOpen((previous) => !previous)}
              aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={mobileOpen}
              aria-controls={navigationId}
            >
              {mobileOpen ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <Menu size={22} aria-hidden="true" />
              )}
            </button>

            <ClientNotificationsMenu />

            <ClientAccountMenu />
          </div>
        )}
      </div>
    </header>
  );
}
