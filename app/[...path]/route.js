import { hasSiteAccess, privateHeaders } from "../../lib/gate.js";
import { readContent, resolveContent } from "../../lib/content.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request, context) {
  const params = await context.params;
  const filePath = resolveContent(params.path);
  if (!filePath) {
    return new Response("tidak ada", { status: 404, headers: privateHeaders() });
  }
  if (!(await hasSiteAccess(request))) {
    return new Response("tertutup", { status: 401, headers: privateHeaders() });
  }
  try {
    const file = await readContent(filePath);
    return new Response(file.body, {
      headers: privateHeaders({ "content-type": file.type }),
    });
  } catch {
    return new Response("tidak ada", { status: 404, headers: privateHeaders() });
  }
}
