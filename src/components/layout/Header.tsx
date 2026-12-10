"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";

import Logo from "@/components/brand/Logo";
import styles from "./Header.module.css";

type AccountMenuSection =
  | "perfil"
  | "anuncios"
  | "favoritos"
  | "configuracoes";

type HeaderProps = {
  variant?: "public" | "account" | "announcement";
  activeSection?: AccountMenuSection;
  unreadMessagesCount?: number;
};

function getMenuLinkClass(
  section: AccountMenuSection,
  currentSection: AccountMenuSection,
) {
  return `${styles.menuLink} ${
    currentSection === section ? styles.activeMenuLink : ""
  }`;
}

export default function Header({
  variant = "public",
  activeSection = "anuncios",
  unreadMessagesCount = 0,
}: HeaderProps) {
  const [menuAberto, setMenuAberto] = useState(false);
  const accountMenuRef = useRef<HTMLDetailsElement>(null);

  const isPublic = variant === "public";
  const isAccount = variant === "account";
  const isAnnouncement = variant === "announcement";
  const showAccountMenu = isAccount || isAnnouncement;

  useEffect(() => {
    function fecharAoClicarFora(event: PointerEvent) {
      const menu = accountMenuRef.current;

      if (
        menu &&
        event.target instanceof Node &&
        !menu.contains(event.target)
      ) {
        menu.open = false;
      }
    }

    document.addEventListener("pointerdown", fecharAoClicarFora);

    return () => {
      document.removeEventListener("pointerdown", fecharAoClicarFora);
    };
  }, []);

  function fecharMenu() {
    setMenuAberto(false);
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link
          href="/#inicio"
          className={styles.brand}
          aria-label="Mora - Página inicial"
          onClick={fecharMenu}
        >
          <Logo size={44} plain />
          <span>Mora</span>
        </Link>

        {!isAnnouncement && (
          <button
            type="button"
            className={styles.menuToggle}
            onClick={() => setMenuAberto((aberto) => !aberto)}
            aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
          >
            {menuAberto ? "×" : "☰"}
          </button>
        )}

        <nav
          id="menu-principal"
          className={`${styles.navigation} ${
            menuAberto ? styles.navigationOpen : ""
          } ${isAccount ? styles.accountNavigation : ""} ${
            isAnnouncement ? styles.announcementNavigation : ""
          }`}
          aria-label={
            isAnnouncement
              ? "Menu do anúncio"
              : showAccountMenu
                ? "Navegação do proprietário"
                : "Navegação principal"
          }
        >
          {!isAnnouncement && (
            <>
              <Link
                href="/#inicio"
                className={styles.explore}
                onClick={fecharMenu}
              >
                Início
              </Link>

              <Link
                href="/#imoveis"
                className={styles.explore}
                onClick={fecharMenu}
              >
                Imóveis
              </Link>

              {isPublic && (
                <Link
                  href="/#anunciar"
                  className={styles.explore}
                  onClick={fecharMenu}
                >
                  Anunciar
                </Link>
              )}

              <Link
                href="/#sobre"
                className={styles.explore}
                onClick={fecharMenu}
              >
                Sobre
              </Link>
            </>
          )}

          {isAccount && (
            <Link
              href="/minha-conta/novo-anuncio"
              className={styles.announce}
              onClick={fecharMenu}
            >
              <span aria-hidden="true">＋</span>
              Anunciar imóvel
            </Link>
          )}

          {showAccountMenu && (
            <Link
              href="/minha-conta/mensagens"
              className={styles.messagesLink}
              aria-label={
                unreadMessagesCount > 0
                  ? `Mensagens, ${unreadMessagesCount} não lidas`
                  : "Mensagens"
              }
              onClick={fecharMenu}
            >
              <Mail size={19} aria-hidden="true" />
              <span className={styles.messagesLabel}>Mensagens</span>
              {unreadMessagesCount > 0 && (
                <span className={styles.messageCount}>
                  {unreadMessagesCount}
                </span>
              )}
            </Link>
          )}

          {showAccountMenu && (
            <details
              ref={accountMenuRef}
              className={styles.accountMenu}
            >
              <summary
                className={styles.accountTrigger}
                aria-label="Abrir menu do proprietário"
              >
                <span className={styles.avatar}>NP</span>
                <span className={styles.chevron} aria-hidden="true" />
              </summary>

              <div className={styles.dropdown}>
                <div className={styles.dropdownHeader}>
                  <span className={styles.dropdownAvatar}>NP</span>
                  <div>
                    <strong>Minha conta</strong>
                    <span>Gerenciar perfil</span>
                  </div>
                </div>

                <div className={styles.menuLinks}>
                  <Link
                    href="/minha-conta?secao=perfil"
                    className={getMenuLinkClass("perfil", activeSection)}
                    onClick={fecharMenu}
                  >
                    Meu perfil
                  </Link>

                  <Link
                    href="/minha-conta?secao=anuncios"
                    className={getMenuLinkClass("anuncios", activeSection)}
                    onClick={fecharMenu}
                  >
                    Meus anúncios
                    <span className={styles.menuCount}>1</span>
                  </Link>

                  <Link
                    href="/minha-conta?secao=favoritos"
                    className={getMenuLinkClass("favoritos", activeSection)}
                    onClick={fecharMenu}
                  >
                    Favoritos
                  </Link>

                  <Link
                    href="/minha-conta?secao=configuracoes"
                    className={getMenuLinkClass(
                      "configuracoes",
                      activeSection,
                    )}
                    onClick={fecharMenu}
                  >
                    Configurações
                  </Link>
                </div>

                <Link
                  href="/login"
                  className={styles.signOutLink}
                  onClick={fecharMenu}
                >
                  Sair da conta
                </Link>
              </div>
            </details>
          )}

          {isPublic && (
            <>
              <Link
                href="/login"
                className={styles.login}
                onClick={fecharMenu}
              >
                Entrar
              </Link>

              <Link
                href="/cadastro"
                className={styles.signup}
                onClick={fecharMenu}
              >
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}