"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  ChevronDown,
  UserRound,
  History,
  Settings,
  CircleHelp,
  LogOut,
} from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { useAvatarUrl } from "@/hooks/useAvatarUrl";

import {
  DEFAULT_PROFILE_NAME,
  getInitials,
  getUserProfile,
  type Profile,
} from "@/lib/profile";

import styles from "./ClientAccountMenu.module.css";

export default function ClientAccountMenu() {
  const router = useRouter();
  const menuRef = useRef<HTMLDetailsElement>(null);

  const supabase = useMemo(() => createClient(), []);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

  const name = profile?.name ?? DEFAULT_PROFILE_NAME;
  const email = profile?.email ?? "";

  const avatarUrl = useAvatarUrl(supabase, profile?.avatarPath ?? null);
  const showAvatar = Boolean(avatarUrl && avatarUrl !== failedAvatarUrl);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    let authChanged = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active || event === "INITIAL_SESSION") return;

      if (
        event === "USER_UPDATED" ||
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT" ||
        event === "TOKEN_REFRESHED"
      ) {
        authChanged = true;

        setProfile(session?.user ? getUserProfile(session.user) : null);
      }
    });

    void supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active || authChanged) return;

        setProfile(!error && data.user ? getUserProfile(data.user) : null);
      })
      .catch(() => {
        if (!active || authChanged) return;

        setProfile(null);
        console.error("Não foi possível carregar os dados da conta.");
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    function handleOutside(event: Event) {
      const menu = menuRef.current;

      if (
        menu?.open &&
        event.target instanceof Node &&
        !menu.contains(event.target)
      ) {
        menu.open = false;
      }
    }

    function handleEscape(event: KeyboardEvent) {
      const menu = menuRef.current;

      if (event.key !== "Escape" || !menu?.open) return;

      menu.open = false;
      menu.querySelector("summary")?.focus();
    }

    document.addEventListener("pointerdown", handleOutside);
    document.addEventListener("focusin", handleOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      document.removeEventListener("focusin", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  function closeMenu() {
    if (menuRef.current) {
      menuRef.current.open = false;
    }
  }

  async function handleLogout() {
    if (loading) return;

    setLoading(true);
    setErrorMessage("");

    try {
      const { error } = await supabase.auth.signOut({
        scope: "global",
      });

      if (error) {
        setErrorMessage("Não foi possível sair da conta.");
        return;
      }

      closeMenu();

      router.replace("/login");
      router.refresh();
    } catch {
      setErrorMessage("Erro de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <details className={styles.wrapper} ref={menuRef}>
      <summary className={styles.trigger} aria-label="Minha conta">
        <span className={styles.avatar}>
          {showAvatar && avatarUrl ? (
            <Image
              key={avatarUrl}
              src={avatarUrl}
              alt=""
              fill
              sizes="36px"
              loading="eager"
              unoptimized
              onError={() => setFailedAvatarUrl(avatarUrl)}
              className={styles.avatarImage}
            />
          ) : (
            getInitials(name)
          )}
        </span>

        <ChevronDown size={15} className={styles.chevron} aria-hidden="true" />
      </summary>

      <div className={styles.dropdown}>
        <div className={styles.userInfo}>
          <strong>{name}</strong>

          {email && <span>{email}</span>}
        </div>

        <div className={styles.links}>
          <Link
            href="/cliente/perfil"
            className={styles.link}
            onClick={closeMenu}
          >
            <UserRound size={18} aria-hidden="true" />
            Meu perfil
          </Link>

          <Link
            href="/cliente/historico"
            className={styles.link}
            onClick={closeMenu}
          >
            <History size={18} aria-hidden="true" />
            Histórico de visualizações
          </Link>

          <Link
            href="/cliente/configuracoes"
            className={styles.link}
            onClick={closeMenu}
          >
            <Settings size={18} aria-hidden="true" />
            Configurações
          </Link>

          <Link
            href="/cliente/ajuda"
            className={styles.link}
            onClick={closeMenu}
          >
            <CircleHelp size={18} aria-hidden="true" />
            Ajuda e suporte
          </Link>
        </div>

        <button
          type="button"
          className={styles.logout}
          onClick={handleLogout}
          disabled={loading}
        >
          <LogOut size={18} aria-hidden="true" />

          {loading ? "Saindo..." : "Sair da conta"}
        </button>

        {errorMessage && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}
      </div>
    </details>
  );
}
