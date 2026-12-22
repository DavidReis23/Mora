import { getCurrentUser } from "./authService";

export type AuthenticationStatus =
  | "authenticated"
  | "unauthenticated"
  | "error";

const INVALID_SESSION_CODES = new Set([
  "session_not_found",
  "session_expired",
  "refresh_token_not_found",
  "user_not_found",
]);

export async function checkAuthentication(): Promise<AuthenticationStatus> {
  try {
    const { data, error } = await getCurrentUser();

    if (error) {
      if (
        error.name === "AuthSessionMissingError" ||
        (error.code && INVALID_SESSION_CODES.has(error.code))
      ) {
        return "unauthenticated";
      }

      return "error";
    }

    return data.user ? "authenticated" : "unauthenticated";
  } catch {
    return "error";
  }
}
