export function getPostLoginDestination(
  search: string,
  accountType: unknown,
): string | null {
  const params = new URLSearchParams(search);

  const returnTo = params.get("next");

  if (returnTo && /^\/imoveis(?:\/[a-zA-Z0-9_-]+)?$/.test(returnTo)) {
    return returnTo;
  }

  if (accountType === "cliente") {
    return "/cliente";
  }

  return null;
}
