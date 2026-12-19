"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

import type { User } from "@supabase/supabase-js";

import { ChevronDown, UserRound, Settings, LogOut } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import styles from "./ClientAccountMenu.module.css";

function getInitials(name: string) {
  const names = name.trim().split(/\s+/).filter(Boolean);

  if (!names.length) return "CL";

  if (names.length === 1) {
    return names[0].slice(0, 2).toUpperCase();
  }

  return (names[0][0] + names[names.length - 1][0]).toUpperCase();
}

export default function ClientAccountMenu() {
  const router = useRouter();
  const menuRef = useRef<HTMLDetailsElement>(null);

  const supabase = useMemo(() => createClient(), []);

  const [name, setName] = useState("Cliente");
  const [email, setEmail] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    function updateAccount(user: User | null) {
      if (!active) return;

      if (!user) {
        setName("Cliente");
        setEmail("");
        setAvatarUrl(null);
        return;
      }

      const fullName = user.user_metadata?.full_name;

      const displayName =
        typeof fullName === "string" && fullName.trim()
          ? fullName.trim()
          : user.email?.split("@")[0] || "Cliente";

      setName(displayName);
      setEmail(user.email || "");

      const path = user.user_metadata?.avatar_path;

      if (typeof path === "string" && path.startsWith(`${user.id}/`)) {
        const { data } = supabase.storage.from("avatars").getPublicUrl(path);

        setAvatarUrl(data.publicUrl);
      } else {
        setAvatarUrl(null);
      }
    }

    void supabase.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active) return;

        if (!error) {
          updateAccount(data.user);
        }
      })
      .catch((error) => {
        console.error("Erro ao carregar conta:", error);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (
        event === "USER_UPDATED" ||
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT"
      ) {
        updateAccount(session?.user ?? null);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  useEffect(() => {
    function handleOutsideClick(event: PointerEvent) {
      if (
        menuRef.current &&
        event.target instanceof Node &&
        !menuRef.current.contains(event.target)
      ) {
        menuRef.current.open = false;
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && menuRef.current) {
        menuRef.current.open = false;
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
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
      const { error } = await supabase.auth.signOut();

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
      <summary className={styles.trigger} aria-label="Abrir menu Minha conta">
        <span className={styles.avatar}>
          {avatarUrl ? (
            <Image
              key={avatarUrl}
              src={avatarUrl}
              alt="Foto de perfil"
              width={36}
              height={36}
              unoptimized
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
            <UserRound size={18} />
            Meu perfil
          </Link>

          <Link
            href="/cliente?secao=configuracoes"
            className={styles.link}
            onClick={closeMenu}
          >
            <Settings size={18} />
            Configurações
          </Link>
        </div>

        <button
          type="button"
          className={styles.logout}
          onClick={handleLogout}
          disabled={loading}
        >
          <LogOut size={18} />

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
