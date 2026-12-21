import { NextResponse } from "next/server";

import { deleteAccount } from "@/lib/account/deleteAccount";

const noStore = {
  "Cache-Control": "no-store",
};

const MAX_BODY_SIZE = 8 * 1024;

function fail(error: string, status: number) {
  return NextResponse.json(
    {
      success: false,
      error,
    },
    {
      status,
      headers: noStore,
    },
  );
}

async function readBody(request: Request): Promise<unknown> {
  if (!request.body) return null;

  const reader = request.body.getReader();

  const decoder = new TextDecoder("utf-8", {
    fatal: true,
  });

  let size = 0;
  let body = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      size += value.byteLength;

      if (size > MAX_BODY_SIZE) {
        await reader.cancel().catch(() => {});

        return undefined;
      }

      body += decoder.decode(value, {
        stream: true,
      });
    }

    body += decoder.decode();

    return JSON.parse(body);
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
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

  if (Number(request.headers.get("content-length")) > MAX_BODY_SIZE) {
    return fail("Solicitação muito grande.", 413);
  }

  const body = await readBody(request);

  if (body === undefined) {
    return fail("Solicitação muito grande.", 413);
  }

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

  const result = await deleteAccount(password);

  if (!result.success) {
    return fail(result.error, result.status);
  }

  return NextResponse.json(
    {
      success: true,
    },
    {
      headers: noStore,
    },
  );
}
