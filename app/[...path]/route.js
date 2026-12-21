import { privateHeaders } from "../../lib/answers.js";
import { readContent, resolveContent } from "../../lib/content.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(_request, context) {
  const params = await context.params;
  const filePath = resolveContent(params.path);
  if (!filePath) {
    return new Response("tidak ada", { status: 404, headers: privateHeaders() });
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
