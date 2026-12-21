export function privateHeaders(extra = {}) {
  return {
    "cache-control": "private, no-store",
    ...extra,
  };
}
