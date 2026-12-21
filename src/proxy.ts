import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }

          const updated = NextResponse.next({ request });

          for (const cookie of response.cookies.getAll()) {
            updated.cookies.set(cookie);
          }

          for (const { name, value, options } of cookiesToSet) {
            updated.cookies.set(name, value, options);
          }

          for (const [name, value] of Object.entries(headers)) {
            updated.headers.set(name, value);
          }

          response = updated;
        },
      },
    },
  );

  let authenticated = false;

  try {
    const { data, error } = await supabase.auth.getUser();

    authenticated = !error && Boolean(data.user);
  } catch {
    console.error("Não foi possível verificar a sessão no servidor.");
  }

  if (!authenticated) {
    const loginUrl = request.nextUrl.clone();

    loginUrl.pathname = "/login";
    loginUrl.search = "";

    const redirectResponse = NextResponse.redirect(loginUrl);

    for (const cookie of response.cookies.getAll()) {
      redirectResponse.cookies.set(cookie);
    }

    response = redirectResponse;
  }

  response.headers.set("Cache-Control", "private, no-store, max-age=0");

  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
}

export const config = {
  matcher: ["/cliente/:path*"],
};
