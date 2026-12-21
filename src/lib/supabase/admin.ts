import "server-only";

const ADMIN_TIMEOUT = 10_000;

export function createAccountAdmin(url: string, key: string) {
  const headers = new Headers({
    "Content-Type": "application/json",
  });

  if (key.startsWith("sb_secret_")) {
    headers.set("apikey", key);
  } else if (/^eyJ[\w-]+\.[\w-]+\.[\w-]+$/.test(key)) {
    headers.set("apikey", key);
    headers.set("Authorization", `Bearer ${key}`);
  } else {
    return null;
  }

  async function request(userId: string, method: "GET" | "DELETE") {
    const adminUrl = `${url}/auth/v1/admin/users/${encodeURIComponent(userId)}`;

    return fetch(adminUrl, {
      method,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(ADMIN_TIMEOUT),

      ...(method === "DELETE" && {
        body: JSON.stringify({
          should_soft_delete: false,
        }),
      }),
    });
  }

  return {
    async validateUser(userId: string): Promise<boolean> {
      const response = await request(userId, "GET");

      if (!response.ok) {
        console.error(
          "Falha na validação administrativa. HTTP",
          response.status,
        );

        return false;
      }

      const account = await response.json();

      return (account?.user ?? account)?.id === userId;
    },

    async deleteUser(userId: string): Promise<boolean> {
      const response = await request(userId, "DELETE");

      if (!response.ok) {
        console.error("Falha ao excluir usuário. HTTP", response.status);

        return false;
      }

      return true;
    },
  };
}
