import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

import { AVATAR_BUCKET } from "@/lib/profile";

const BATCH_SIZE = 100;
const MAX_FILES = 10_000;

type RemovalFailure = {
  error: string;
  status: number;
};

export async function removeAvatars(
  client: SupabaseClient,
  userId: string,
): Promise<RemovalFailure | null> {
  const storage = client.storage.from(AVATAR_BUCKET);

  const paths: string[] = [];

  for (let offset = 0; offset <= MAX_FILES; offset += BATCH_SIZE) {
    const { data, error } = await storage.list(userId, {
      limit: BATCH_SIZE,
      offset,
      sortBy: {
        column: "name",
        order: "asc",
      },
    });

    if (error || !data) {
      console.error("Falha ao listar fotos no Storage.");

      return {
        error: "Não foi possível consultar as fotos da conta.",
        status: 503,
      };
    }

    if (offset + data.length > MAX_FILES) {
      return {
        error: "Há arquivos demais para a exclusão automática.",
        status: 409,
      };
    }

    for (const file of data) {
      if (
        !file.id ||
        !file.name ||
        /[/\\]/.test(file.name) ||
        file.name === "." ||
        file.name === ".."
      ) {
        return {
          error: "Há arquivos que precisam de revisão antes da exclusão.",
          status: 409,
        };
      }

      paths.push(`${userId}/${file.name}`);
    }

    if (data.length < BATCH_SIZE) break;
  }

  for (let i = 0; i < paths.length; i += BATCH_SIZE) {
    const { error } = await storage.remove(paths.slice(i, i + BATCH_SIZE));

    if (error) {
      console.error("Falha ao remover fotos no Storage.");

      return {
        error: "Não foi possível remover todas as fotos da conta.",
        status: 500,
      };
    }
  }

  const { data, error } = await storage.list(userId, {
    limit: 1,
  });

  if (error || !data) {
    return {
      error: "Não foi possível verificar a remoção das fotos.",
      status: 503,
    };
  }

  if (data.length > 0) {
    return {
      error: "Ainda existem fotos vinculadas à conta.",
      status: 409,
    };
  }

  return null;
}
