import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type");

  const successUrl = new URL("/redefinir-senha", url.origin);

  const errorUrl = new URL("/recuperar-senha?erro=link", url.origin);

  if (tokenHash && type === "recovery") {
    const supabase = await createClient();

    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: "recovery",
    });

    if (error) {
      console.error("Erro ao confirmar recuperação:", error.code);

      return NextResponse.redirect(errorUrl);
    }

    return NextResponse.redirect(successUrl);
  }

  if (code) {
    const supabase = await createClient();

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (error) {
      console.error("Erro ao trocar código por sessão:", error.code);

      return NextResponse.redirect(errorUrl);
    }

    return NextResponse.redirect(successUrl);
  }

  return NextResponse.redirect(errorUrl);
}
