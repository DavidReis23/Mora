export type PropertyHistoryItem = {
  propertyId: string;
  viewedAt: string;
};

const MAX_HISTORY_ITEMS = 100;

export function getHistoryKey(userId: string) {
  return `mora:property-history:${userId}`;
}

function isHistoryItem(value: unknown): value is PropertyHistoryItem {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Record<string, unknown>;

  return (
    typeof item.propertyId === "string" &&
    item.propertyId.length > 0 &&
    typeof item.viewedAt === "string" &&
    Number.isFinite(Date.parse(item.viewedAt))
  );
}

export function getPropertyHistory(
  userId: string,
): PropertyHistoryItem[] {
  const stored = localStorage.getItem(getHistoryKey(userId));

  if (!stored) return [];

  const data: unknown = JSON.parse(stored);

  if (!Array.isArray(data)) {
    return [];
  }

  const items = data.filter(isHistoryItem).sort(
    (first, second) =>
      Date.parse(second.viewedAt) - Date.parse(first.viewedAt),
  );

  const seen = new Set<string>();

  return items
    .filter((item) => {
      if (seen.has(item.propertyId)) {
        return false;
      }

      seen.add(item.propertyId);

      return true;
    })
    .slice(0, MAX_HISTORY_ITEMS);
}

export function registerPropertyView(
  userId: string,
  propertyId: string,
): PropertyHistoryItem[] {
  const history = getPropertyHistory(userId);

  const updated = [
    {
      propertyId,
      viewedAt: new Date().toISOString(),
    },
    ...history.filter((item) => item.propertyId !== propertyId),
  ].slice(0, MAX_HISTORY_ITEMS);

  localStorage.setItem(
    getHistoryKey(userId),
    JSON.stringify(updated),
  );

  return updated;
}

export function removePropertyHistory(
  userId: string,
  propertyId: string,
): PropertyHistoryItem[] {
  const updated = getPropertyHistory(userId).filter(
    (item) => item.propertyId !== propertyId,
  );

  localStorage.setItem(
    getHistoryKey(userId),
    JSON.stringify(updated),
  );

  return updated;
}

export function clearPropertyHistory(userId: string) {
  localStorage.removeItem(getHistoryKey(userId));
}