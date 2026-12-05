import { createClient } from "@/lib/supabase/client";

export type AuthenticationStatus =
  | "authenticated"
  | "unauthenticated"
  | "error";

export async function checkAuthentication(): Promise<AuthenticationStatus> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase.auth.getUser();

    if (error) {
      if (error.name === "AuthSessionMissingError") {
        return "unauthenticated";
      }

      return "error";
    }

    return data.user ? "authenticated" : "unauthenticated";
  } catch {
    return "error";
  }
}
