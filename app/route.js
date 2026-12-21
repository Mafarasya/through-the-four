import { readFile } from "node:fs/promises";
import path from "node:path";
import { privateHeaders } from "../lib/headers.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const html = await readFile(path.join(process.cwd(), "content", "index.html"));
  return new Response(html, {
    headers: privateHeaders({ "content-type": "text/html; charset=utf-8" }),
  });
}
