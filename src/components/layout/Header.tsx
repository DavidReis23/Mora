"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail } from "lucide-react";

import Logo from "@/components/brand/Logo";
import styles from "./Header.module.css";

type HeaderProps = {
  variant?: "public" | "account" | "announcement";
};

export default function Header({ variant = "public" }: HeaderProps) {
  const [menuAberto, setMenuAberto] = useState(false);

  const isPublic = variant === "public";
  const isAccount = variant === "account";
  const isAnnouncement = variant === "announcement";
  const showAccountMenu = isAccount || isAnnouncement;

  const unreadMessagesCount = 3; // Quantidade demonstrativa

  function fecharMenu() {
    setMenuAberto(false);
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        {/* LOGO */}
        <Link
          href="/#inicio"
          className={styles.brand}
          aria-label="Mora - Página inicial"
          onClick={fecharMenu}
        >
          <Logo size={44} plain />
          <span>Mora</span>
        </Link>

        {/* BOTÃO DO MENU MOBILE */}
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

        {/* NAVEGAÇÃO */}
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
          {/* LINKS PÚBLICOS */}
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

              {/* O LINK ANUNCIAR APARECE SOMENTE NAS TELAS PÚBLICAS */}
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

          {/* BOTÃO NA TELA DE CONTA DO PROPRIETÁRIO */}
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

          {/* MENSAGENS NA TELA DE ANÚNCIO */}
          {isAnnouncement && (
            <Link
              href="/minha-conta?secao=mensagens"
              className={styles.messagesLink}
              aria-label={`Mensagens, ${unreadMessagesCount} não lidas`}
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

          {/* MENU DO PERFIL DO PROPRIETÁRIO */}
          {showAccountMenu && (
            <details className={styles.accountMenu}>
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
                    className={styles.menuLink}
                    onClick={fecharMenu}
                  >
                    Meu perfil
                  </Link>

                  <Link
                    href="/minha-conta?secao=anuncios"
                    className={`${styles.menuLink} ${styles.activeMenuLink}`}
                    onClick={fecharMenu}
                  >
                    Meus anúncios
                    <span className={styles.menuCount}>1</span>
                  </Link>

                  <Link
                    href="/minha-conta?secao=favoritos"
                    className={styles.menuLink}
                    onClick={fecharMenu}
                  >
                    Favoritos
                  </Link>

                  <Link
                    href="/minha-conta?secao=configuracoes"
                    className={styles.menuLink}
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

          {/* AÇÕES PÚBLICAS */}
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