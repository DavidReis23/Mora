import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

function redirect(url: URL) {
  return NextResponse.redirect(url, {
    headers: {
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = url.searchParams;

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = params.get("type");
  const flowId = params.get("sb_flow_id");

  console.info("Diagnóstico de recuperação:", {
    temCode: Boolean(code),
    temTokenHash: Boolean(tokenHash),
    tipo:
      type === "recovery" ? "recovery" : type === null ? "ausente" : "outro",
    temFlowId: Boolean(flowId),
    temErro: params.has("error"),
    temCodigoErro: params.has("error_code"),
  });

  const successUrl = new URL("/redefinir-senha", url.origin);
  const errorUrl = new URL("/recuperar-senha?erro=link", url.origin);

  if (
    params.has("error") ||
    params.has("error_code") ||
    (!code && !tokenHash) ||
    (code && tokenHash) ||
    (type !== null && type !== "recovery") ||
    (tokenHash && type !== "recovery")
  ) {
    console.warn("Recuperação bloqueada: parâmetros inválidos.");

    return redirect(errorUrl);
  }

  try {
    const supabase = await createClient();

    if (tokenHash) {
      console.info("Verificando recuperação por token_hash.");

      const { data, error } = await supabase.auth.verifyOtp({
        token_hash: tokenHash,
        type: "recovery",
      });

      if (error || !data.session) {
        console.error("Falha ao confirmar recuperação:", {
          nome: error?.name,
          codigo: error?.code,
          status: error?.status,
          temSessao: Boolean(data.session),
        });

        return redirect(errorUrl);
      }
    } else if (code) {
      console.info("Verificando recuperação por código PKCE.");

      const { data, error } = await supabase.auth.exchangeCodeForSession(
        code,
        flowId ? { flowId } : undefined,
      );

      if (error || !data.session) {
        console.error("Falha ao confirmar sessão:", {
          nome: error?.name,
          codigo: error?.code,
          status: error?.status,
          temSessao: Boolean(data.session),
        });

        return redirect(errorUrl);
      }
    }

    console.info("Recuperação validada com sucesso.");

    return redirect(successUrl);
  } catch {
    console.error("Falha inesperada ao processar a recuperação de senha.");

    return redirect(errorUrl);
  }
}
