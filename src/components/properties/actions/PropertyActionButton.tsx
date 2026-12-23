"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Heart, MessageCircle, LoaderCircle, RefreshCw } from "lucide-react";

import { checkAuthentication } from "@/lib/auth/checkAuthentication";

import { useFavorites } from "@/hooks/useFavorites";

type Props = {
  action: "favorite" | "message";
  propertyId: string;
  propertyTitle: string;
  className?: string;
  iconOnly?: boolean;
};

export default function PropertyActionButton(props: Props) {
  const router = useRouter();

  const [checking, setChecking] = useState(false);

  const { status, ids, pending, toggleFavorite, reload } = useFavorites();

  const favorite = props.action === "favorite";

  const selected = favorite && ids.includes(props.propertyId);

  const loading = favorite && status === "loading";

  const failed = favorite && status === "error";

  const busy =
    checking || loading || (favorite && pending.includes(props.propertyId));

  let label = "Enviar mensagem";

  if (favorite) {
    label = selected ? "Remover dos favoritos" : "Adicionar aos favoritos";

    if (loading) {
      label = "Carregando favoritos";
    }

    if (failed) {
      label = "Tentar carregar favoritos novamente";
    }
  }

  function login() {
    const next = encodeURIComponent(window.location.pathname);

    router.push(`/login?next=${next}`);
  }

  async function handleAction() {
    if (busy) return;

    if (props.action === "favorite") {
      if (status === "guest") {
        return login();
      }

      if (status === "error") {
        return reload();
      }

      return toggleFavorite(props.propertyId);
    }

    setChecking(true);

    try {
      const auth = await checkAuthentication();

      if (auth === "unauthenticated") {
        return login();
      }

      if (auth === "error") {
        window.alert("Não foi possível verificar sua conta. Tente novamente.");

        return;
      }

      router.push(
        `/cliente/mensagens?imovel=${encodeURIComponent(props.propertyId)}`,
      );
    } catch {
      window.alert("Não foi possível iniciar a conversa. Tente novamente.");
    } finally {
      setChecking(false);
    }
  }

  const Icon = failed ? RefreshCw : favorite ? Heart : MessageCircle;

  return (
    <button
      type="button"
      className={props.className}
      onClick={handleAction}
      disabled={busy}
      aria-busy={busy}
      aria-pressed={favorite && status === "ready" ? selected : undefined}
      aria-label={`${label}: ${props.propertyTitle}`}
      title={label}
    >
      {busy ? (
        <LoaderCircle size={20} aria-hidden="true" />
      ) : (
        <Icon
          size={20}
          fill={selected ? "#ef4444" : "none"}
          stroke={selected ? "#ef4444" : "currentColor"}
          aria-hidden="true"
        />
      )}

      {!props.iconOnly && <span>{checking ? "Verificando..." : label}</span>}
    </button>
  );
}
