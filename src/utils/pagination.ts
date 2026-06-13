export function toInt(value: unknown, fallback: number) {
  const n = typeof value === "string" ? Number(value) : typeof value === "number" ? value : NaN;
  return Number.isFinite(n) ? n : fallback;
}

export function getPagination(input: { page?: unknown; pageSize?: unknown }, opts?: { maxPageSize?: number }) {
  const maxPageSize = opts?.maxPageSize ?? 50;
  const page = Math.max(1, toInt(input.page, 1));
  const pageSize = Math.min(maxPageSize, Math.max(1, toInt(input.pageSize, 12)));
  const skip = (page - 1) * pageSize;
  const take = pageSize;
  return { page, pageSize, skip, take };
}

