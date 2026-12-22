import { createClient } from "@/lib/supabase/client";

import type { LoginData, RegisterData } from "./validation";

export async function signInWithEmail(data: LoginData) {
  const supabase = createClient();

  return supabase.auth.signInWithPassword({
    email: data.email,
    password: data.password,
  });
}

export async function registerAccount(data: RegisterData, origin: string) {
  const supabase = createClient();

  return supabase.auth.signUp({
    email: data.email,
    password: data.password,
    options: {
      data: {
        full_name: data.fullName,
        account_type: data.accountType,
      },
      emailRedirectTo: `${origin}/login`,
    },
  });
}

export async function requestPasswordReset(email: string, origin: string) {
  const supabase = createClient();

  return supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback`,
  });
}

export async function getCurrentUser() {
  const supabase = createClient();

  return supabase.auth.getUser();
}

export async function updatePasswordAndSignOut(password: string) {
  const supabase = createClient();

  const result = await supabase.auth.updateUser({
    password,
  });

  let signOutFailed = false;

  if (!result.error) {
    try {
      const { error } = await supabase.auth.signOut({
        scope: "global",
      });

      signOutFailed = Boolean(error);
    } catch {
      signOutFailed = true;
    }
  }

  return {
    ...result,
    signOutFailed,
  };
}
