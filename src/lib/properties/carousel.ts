export type Direction = -1 | 0 | 1;

export function wrapIndex(index: number, total: number): number {
  if (total === 0) return 0;

  return ((index % total) + total) % total;
}
