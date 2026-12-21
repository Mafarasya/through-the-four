export const ANSWER_LABELS = {
  lanjut: "lanjut, sayang",
  pelan: "lanjut, tapi kita omongin pelan-pelan",
  waktu: "aku butuh waktu dulu",
};

export function privateHeaders(extra = {}) {
  return {
    "cache-control": "private, no-store",
    ...extra,
  };
}

export function sameOriginWrite(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null");
}
