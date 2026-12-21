import { readFile } from "node:fs/promises";
import path from "node:path";
import { hasSiteAccess, privateHeaders } from "../lib/gate.js";
import { gatePage, gateResponse } from "../lib/gate-page.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request) {
  if (!(await hasSiteAccess(request))) {
    return gateResponse(gatePage({
      title: "buat Valen, dari Vian",
      kicker: "dulu satu kata",
      heading: "situs ini tertutup",
      action: "/api/unlock",
    }));
  }

  const html = await readFile(path.join(process.cwd(), "content", "index.html"));
  return new Response(html, {
    headers: privateHeaders({ "content-type": "text/html; charset=utf-8" }),
  });
}
