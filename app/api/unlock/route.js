import {
  SITE_COOKIE,
  accessCookie,
  passwordMatches,
  privateHeaders,
  readPassword,
  safeNextPath,
  sameOriginWrite,
  sitePassword,
  tooManyAttempts,
} from "../../../lib/gate.js";
import { gatePage, gateResponse } from "../../../lib/gate-page.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function nextFrom(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) return "/";
  const form = await request.clone().formData().catch(() => null);
  return safeNextPath(form?.get("next"));
}

export async function POST(request) {
  if (!sameOriginWrite(request)) {
    return Response.json({ error: "tidak diizinkan" }, { status: 403, headers: privateHeaders() });
  }
  if (tooManyAttempts(request, "site")) {
    return gateResponse(gatePage({
      title: "buat Valen, dari Vian",
      kicker: "dulu satu kata",
      heading: "situs ini tertutup",
      action: "/api/unlock",
      error: "terlalu banyak percobaan. coba lagi nanti ya.",
    }), 429);
  }

  const nextPath = await nextFrom(request);
  const password = await readPassword(request);
  if (!passwordMatches(password, sitePassword())) {
    return gateResponse(gatePage({
      title: "buat Valen, dari Vian",
      kicker: "dulu satu kata",
      heading: "situs ini tertutup",
      action: "/api/unlock",
      nextPath,
      error: "kata sandinya belum pas.",
    }));
  }

  return new Response(null, {
    status: 303,
    headers: privateHeaders({
      location: nextPath,
      "set-cookie": await accessCookie(request, SITE_COOKIE, "site"),
    }),
  });
}
