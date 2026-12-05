"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Heart, MessageCircle, LoaderCircle } from "lucide-react";

import { checkAuthentication } from "@/lib/auth/checkAuthentication";

type PropertyAction = "favorite" | "message";

type PropertyActionButtonProps = {
  action: PropertyAction;
  propertyTitle: string;
  className?: string;
  iconOnly?: boolean;
};

export default function PropertyActionButton({
  action,
  propertyTitle,
  className,
  iconOnly = false,
}: PropertyActionButtonProps) {
  const router = useRouter();

  const [checking, setChecking] = useState(false);

  const Icon = action === "favorite" ? Heart : MessageCircle;

  const label = action === "favorite" ? "Favoritar imóvel" : "Enviar mensagem";

  async function handleAction() {
    if (checking) return;

    setChecking(true);

    try {
      const status = await checkAuthentication();

      if (status === "unauthenticated") {
        const returnTo = window.location.pathname;

        router.push(`/login?next=${encodeURIComponent(returnTo)}`);

        return;
      }

      if (status === "error") {
        window.alert(
          "Não foi possível verificar sua autenticação. Tente novamente.",
        );

        return;
      }

      if (action === "favorite") {
        window.alert(
          "Autenticação confirmada! O sistema de favoritos será integrado na próxima etapa.",
        );

        return;
      }

      if (action === "message") {
        window.alert(
          "Autenticação confirmada! O sistema de mensagens será integrado posteriormente.",
        );
      }
    } catch {
      window.alert("Ocorreu um erro inesperado. Tente novamente.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <button
      type="button"
      className={className}
      onClick={handleAction}
      disabled={checking}
      aria-busy={checking}
      aria-label={`${label}: ${propertyTitle}`}
      title={label}
    >
      {checking ? <LoaderCircle size={20} /> : <Icon size={20} />}

      {!iconOnly && <span>{checking ? "Verificando..." : label}</span>}
    </button>
  );
}
