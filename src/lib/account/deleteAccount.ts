import "server-only";

import { createClient as createSupabaseClient } from "@supabase/supabase-js";

import { createClient as createServerClient } from "@/lib/supabase/server";

import { createAccountAdmin } from "@/lib/supabase/admin";
import { removeAvatars } from "./removeAvatars";

type DeleteAccountResult =
  | {
      success: true;
    }
  | {
      success: false;
      error: string;
      status: number;
    };

function fail(error: string, status: number): DeleteAccountResult {
  return {
    success: false,
    error,
    status,
  };
}

export async function deleteAccount(
  password: string,
): Promise<DeleteAccountResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");

  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();

  const adminKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  const dryRun = process.env.ACCOUNT_DELETE_DRY_RUN?.trim().toLowerCase();

  if (!url || !publishableKey || !adminKey || adminKey === publishableKey) {
    console.error("Configuração do Supabase incompleta ou inválida.");

    return fail("Serviço temporariamente indisponível.", 503);
  }

  try {
    const admin = createAccountAdmin(url, adminKey);

    if (!admin) {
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
      await verifier.auth.signInWithPassword({
        email: user.email,
        password,
      });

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

      if (!(await admin.validateUser(user.id))) {
        return fail("Não foi possível validar o acesso administrativo.", 503);
      }

      if (dryRun !== "false") {
        console.info("Acesso administrativo validado. Modo de teste ativo.");

        return fail(
          "Modo de teste ativo. Acesso validado. Nada foi excluído.",
          409,
        );
      }

      const storageFailure = await removeAvatars(verifier, user.id);

      if (storageFailure) {
        return fail(storageFailure.error, storageFailure.status);
      }

      if (!(await admin.deleteUser(user.id))) {
        return fail(
          "Não foi possível concluir a exclusão. As fotos podem ter sido removidas.",
          500,
        );
      }

      return {
        success: true,
      };
    } finally {
      const { error } = await verifier.auth
        .signOut({ scope: "local" })
        .catch(() => ({ error: true }));

      if (error) {
        console.warn("Falha ao encerrar a sessão temporária.");
      }
    }
  } catch {
    console.error("Falha inesperada ao processar a exclusão da conta.");

    return fail("Não foi possível confirmar o resultado da solicitação.", 500);
  }
}
