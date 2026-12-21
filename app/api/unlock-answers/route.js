import {
  ANSWERS_COOKIE,
  accessCookie,
  answersPassword,
  hasSiteAccess,
  passwordMatches,
  privateHeaders,
  readPassword,
  sameOriginWrite,
  tooManyAttempts,
} from "../../../lib/gate.js";
import { gatePage, gateResponse } from "../../../lib/gate-page.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  if (!sameOriginWrite(request)) {
    return Response.json({ error: "tidak diizinkan" }, { status: 403, headers: privateHeaders() });
  }
  if (!(await hasSiteAccess(request))) {
    return gateResponse(gatePage({
      title: "buat Valen, dari Vian",
      kicker: "dulu satu kata",
      heading: "situs ini tertutup",
      action: "/api/unlock",
      nextPath: "/for-vian",
    }));
  }
  if (tooManyAttempts(request, "answers")) {
    return gateResponse(gatePage({
      title: "buat Vian",
      kicker: "cuma buat kamu",
      heading: "halaman ini tertutup",
      action: "/api/unlock-answers",
      error: "terlalu banyak percobaan. coba lagi nanti ya.",
    }), 429);
  }

  const password = await readPassword(request);
  if (!passwordMatches(password, answersPassword())) {
    return gateResponse(gatePage({
      title: "buat Vian",
      kicker: "cuma buat kamu",
      heading: "halaman ini tertutup",
      action: "/api/unlock-answers",
      error: "kata sandinya belum pas.",
    }));
  }

  return new Response(null, {
    status: 303,
    headers: privateHeaders({
      location: "/for-vian",
      "set-cookie": await accessCookie(request, ANSWERS_COOKIE, "answers"),
    }),
  });
}
