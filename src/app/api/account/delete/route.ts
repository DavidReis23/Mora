import { NextResponse } from "next/server";
import {
  createClient as createSupabaseClient,
  type SupabaseClient,
} from "@supabase/supabase-js";

import { createClient as createServerClient } from "@/lib/supabase/server";

const noStore = { "Cache-Control": "no-store" };

function fail(error: string, status: number) {
  return NextResponse.json(
    { success: false, error },
    { status, headers: noStore },
  );
}

function getAdminHeaders(key: string): Headers | null {
  const headers = new Headers({ "Content-Type": "application/json" });

  if (key.startsWith("sb_secret_")) {
    headers.set("apikey", key);
  } else if (/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(key)) {
    headers.set("apikey", key);
    headers.set("Authorization", `Bearer ${key}`);
  } else {
    return null;
  }

  return headers;
}

async function removeAvatars(client: SupabaseClient, userId: string) {
  const storage = client.storage.from("avatars");
  const paths: string[] = [];
  const limit = 100;

  for (let offset = 0; offset <= 10_000; offset += limit) {
    const { data, error } = await storage.list(userId, {
      limit,
      offset,
      sortBy: { column: "name", order: "asc" },
    });

    if (error || !data) {
      console.error("Falha ao listar fotos no Storage.");
      return fail("Não foi possível consultar as fotos da conta.", 503);
    }

    if (offset + data.length > 10_000) {
      return fail("Há arquivos demais para a exclusão automática.", 409);
    }

    for (const file of data) {
      if (
        !file.id ||
        !file.name ||
        /[/\\]/.test(file.name) ||
        file.name === "." ||
        file.name === ".."
      ) {
        return fail(
          "Há arquivos que precisam de revisão antes da exclusão.",
          409,
        );
      }
      paths.push(`${userId}/${file.name}`);
    }

    if (data.length < limit) break;
  }

  for (let i = 0; i < paths.length; i += limit) {
    const { error } = await storage.remove(paths.slice(i, i + limit));
    if (error) {
      console.error("Falha ao remover fotos no Storage.");
      return fail("Não foi possível remover todas as fotos da conta.", 500);
    }
  }

  const { data, error } = await storage.list(userId, { limit: 1 });
  if (error || !data) {
    return fail("Não foi possível verificar a remoção das fotos.", 503);
  }
  if (data.length > 0) {
    return fail("Ainda existem fotos vinculadas à conta.", 409);
  }

  return null;
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return fail("Origem da solicitação não permitida.", 403);
  }

  const type = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (type !== "application/json") {
    return fail("Formato de solicitação inválido.", 415);
  }

  const body: unknown = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return fail("Dados inválidos.", 400);
  }

  const { password, confirmation, accepted } = body as Record<string, unknown>;
  if (
    typeof password !== "string" ||
    !password.length ||
    password.length > 1024 ||
    confirmation !== "EXCLUIR" ||
    accepted !== true
  ) {
    return fail("Confirmação inválida.", 400);
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const adminKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  const dryRun = process.env.ACCOUNT_DELETE_DRY_RUN?.trim().toLowerCase();

  if (!url || !publishableKey || !adminKey || adminKey === publishableKey) {
    console.error(
      "Confira a URL e as chaves pública e administrativa do Supabase.",
    );
    return fail("Serviço temporariamente indisponível.", 503);
  }

  try {
    const headers = getAdminHeaders(adminKey);
    if (!headers) {
      console.error("Formato inválido em SUPABASE_SERVICE_ROLE_KEY.");
      return fail("Serviço temporariamente indisponível.", 503);
    }

    const supabase = await createServerClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user?.email) {
      return fail("Sessão inválida. Entre novamente.", 401);
    }

    const verifier = createSupabaseClient(url, publishableKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const { data: verified, error: passwordError } =
      await verifier.auth.signInWithPassword({ email: user.email, password });

    if (passwordError?.status === 429) {
      return fail(
        "Muitas tentativas. Aguarde um pouco e tente novamente.",
        429,
      );
    }
    if (passwordError || !verified.session) {
      if (passwordError?.code === "invalid_credentials") {
        return fail("Não foi possível confirmar a senha da conta.", 403);
      }
      console.error(
        "Falha na confirmação da senha. HTTP",
        passwordError?.status,
      );
      return fail("Não foi possível verificar sua senha agora.", 503);
    }

    try {
      if (verified.user?.id !== user.id) {
        return fail("Não foi possível confirmar a identidade da conta.", 403);
      }

      const adminUrl = `${url}/auth/v1/admin/users/${encodeURIComponent(user.id)}`;
      const options = {
        headers,
        cache: "no-store",
        redirect: "error",
      } as const;

      const adminCheck = await fetch(adminUrl, { ...options, method: "GET" });
      if (!adminCheck.ok) {
        console.error(
          "Falha na autenticação administrativa. HTTP",
          adminCheck.status,
        );
        return fail("Não foi possível validar o acesso administrativo.", 503);
      }

      const account = await adminCheck.json();
      if ((account?.user ?? account)?.id !== user.id) {
        console.error("A consulta administrativa não confirmou a conta.");
        return fail("Não foi possível validar a conta.", 503);
      }

      if (dryRun !== undefined && dryRun !== "false") {
        console.info("Acesso administrativo validado. HTTP", adminCheck.status);
        return fail(
          "Modo de teste ativo. Acesso validado. Nada foi excluído.",
          409,
        );
      }

      const storageFailure = await removeAvatars(verifier, user.id);
      if (storageFailure) return storageFailure;

      const deletion = await fetch(adminUrl, {
        ...options,
        method: "DELETE",
        body: JSON.stringify({ should_soft_delete: false }),
      });

      if (!deletion.ok) {
        console.error("Falha ao excluir usuário. HTTP", deletion.status);
        return fail(
          "Não foi possível concluir a exclusão. As fotos podem ter sido removidas.",
          500,
        );
      }

      return NextResponse.json({ success: true }, { headers: noStore });
    } finally {
      const { error } = await verifier.auth
        .signOut({ scope: "local" })
        .catch(() => ({ error: true }));
      if (error) console.warn("Falha ao encerrar a sessão temporária.");
    }
  } catch {
    console.error("Falha inesperada ao processar a exclusão da conta.");
    return fail("Não foi possível confirmar o resultado da solicitação.", 500);
  }
}
