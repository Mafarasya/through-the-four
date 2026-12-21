import {
  accessCookie,
  passwordMatches,
  privateHeaders,
  readPassword,
  sameOriginWrite,
  sitePassword,
  tooManyAttempts,
} from "../../../lib/gate.js";
import { gatePage, gateResponse } from "../../../lib/gate-page.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  if (!sameOriginWrite(request)) {
    return Response.json({ error: "tidak diizinkan" }, { status: 403, headers: privateHeaders() });
  }
  if (tooManyAttempts(request)) {
    return gateResponse(gatePage({
      error: "terlalu banyak percobaan. coba lagi nanti ya.",
    }), 429);
  }

  const password = await readPassword(request);
  if (!passwordMatches(password, sitePassword())) {
    return gateResponse(gatePage({
      error: "kata sandinya belum pas.",
    }));
  }

  return new Response(null, {
    status: 303,
    headers: privateHeaders({
      location: "/",
      "set-cookie": await accessCookie(request),
    }),
  });
}
