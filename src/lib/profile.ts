import type { SupabaseClient, User } from "@supabase/supabase-js";

export const AVATAR_BUCKET = "avatars";
export const AVATAR_URL_TTL = 300;
export const DEFAULT_PROFILE_NAME = "Cliente";

export type Profile = {
  id: string;
  name: string;
  email: string;
  avatarPath: string | null;
};

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) return "CL";

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getUserProfile(user: User): Profile {
  const fullName = user.user_metadata?.full_name;
  const storedPath = user.user_metadata?.avatar_path;

  const name =
    typeof fullName === "string" && fullName.trim()
      ? fullName.trim()
      : user.email?.split("@")[0] || DEFAULT_PROFILE_NAME;

  return {
    id: user.id,
    name,
    email: user.email || "",
    avatarPath:
      typeof storedPath === "string" && storedPath.startsWith(`${user.id}/`)
        ? storedPath
        : null,
  };
}

export async function getAvatarUrl(
  supabase: SupabaseClient,
  avatarPath: string,
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(avatarPath, AVATAR_URL_TTL);

  if (error || !data?.signedUrl) {
    throw new Error("Não foi possível gerar a URL da foto.");
  }

  return data.signedUrl;
}
