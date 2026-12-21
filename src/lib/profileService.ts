import type { SupabaseClient } from "@supabase/supabase-js";

import { AVATAR_BUCKET, getUserProfile, type Profile } from "./profile";

const MAX_AVATAR_SIZE = 2 * 1024 * 1024;

function getAvatarExtension(mimeType: string): string | null {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";

    case "image/png":
      return "png";

    case "image/webp":
      return "webp";

    default:
      return null;
  }
}

export function validateAvatar(file: File): string | null {
  if (!getAvatarExtension(file.type)) {
    return "Escolha uma imagem JPG, PNG ou WebP.";
  }

  if (file.size > MAX_AVATAR_SIZE) {
    return "A imagem deve ter no máximo 2 MB.";
  }

  return null;
}

export function validateProfileName(name: string): string | null {
  const length = name.trim().length;

  if (length < 3) {
    return "O nome deve possuir pelo menos 3 caracteres.";
  }

  if (length > 100) {
    return "O nome deve possuir no máximo 100 caracteres.";
  }

  return null;
}

export async function loadUserProfile(
  supabase: SupabaseClient,
): Promise<Profile | null> {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return null;
  }

  return getUserProfile(data.user);
}

type SaveProfileInput = {
  userId: string;
  name: string;
  selectedFile: File | null;
  removeAvatar: boolean;
};

type SaveProfileResult = {
  profile: Profile;
  oldAvatarRemovalFailed: boolean;
};

export async function saveUserProfile(
  supabase: SupabaseClient,
  input: SaveProfileInput,
): Promise<SaveProfileResult> {
  const name = input.name.trim();
  const nameError = validateProfileName(name);

  if (nameError) {
    throw new Error(nameError);
  }

  const profile = await loadUserProfile(supabase);

  if (!profile || profile.id !== input.userId) {
    throw new Error("Sessão inválida.");
  }

  const storage = supabase.storage.from(AVATAR_BUCKET);

  const previousPath = profile.avatarPath;

  let nextPath = input.removeAvatar ? null : previousPath;
  let uploadedPath: string | null = null;

  try {
    if (input.selectedFile) {
      const file = input.selectedFile;
      const extension = getAvatarExtension(file.type);
      const fileError = validateAvatar(file);

      if (fileError || !extension) {
        throw new Error(fileError ?? "Arquivo inválido.");
      }

      uploadedPath = `${profile.id}/${crypto.randomUUID()}.${extension}`;

      const { error } = await storage.upload(uploadedPath, file, {
        contentType: file.type,
        cacheControl: "60",
        upsert: false,
      });

      if (error) {
        throw error;
      }

      nextPath = uploadedPath;
    }

    const { error: updateError } = await supabase.auth.updateUser({
      data: {
        full_name: name,
        avatar_path: nextPath,
      },
    });

    if (updateError) {
      throw updateError;
    }
  } catch (error) {
    if (uploadedPath) {
      try {
        const { error: cleanupError } = await storage.remove([uploadedPath]);

        if (cleanupError) {
          throw cleanupError;
        }
      } catch (cleanupError) {
        console.error("Erro ao limpar upload:", cleanupError);
      }
    }

    throw error;
  }

  let oldAvatarRemovalFailed = false;

  if (previousPath && previousPath !== nextPath) {
    try {
      const { error } = await storage.remove([previousPath]);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error("Erro ao excluir foto antiga:", error);

      oldAvatarRemovalFailed = true;
    }
  }

  return {
    profile: {
      ...profile,
      name,
      avatarPath: nextPath,
    },

    oldAvatarRemovalFailed,
  };
}
