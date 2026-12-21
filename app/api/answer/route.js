import { ANSWER_LABELS, privateHeaders } from "../../../lib/answers.js";
import { sql } from "../../../lib/db.js";
import { hasAnswersAccess, hasSiteAccess, sameOriginWrite } from "../../../lib/gate.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request) {
  if (!sameOriginWrite(request)) {
    return Response.json({ error: "tidak diizinkan" }, { status: 403, headers: privateHeaders() });
  }
  if (!(await hasSiteAccess(request))) {
    return Response.json({ error: "tertutup" }, { status: 401, headers: privateHeaders() });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "jawaban tidak kebaca" }, { status: 400, headers: privateHeaders() });
  }

  const key = typeof body?.answer === "string" ? body.answer : "";
  const label = ANSWER_LABELS[key];
  if (!label) {
    return Response.json({ error: "pilihan tidak dikenal" }, { status: 400, headers: privateHeaders() });
  }

  const rows = await sql(
    "insert into answers (answer_key, answer_label, stage) values ($1, $2, $3) returning answer_label, created_at",
    [key, label, "production"],
  );

  return Response.json(
    { saved: true, label: rows[0].answer_label },
    { headers: privateHeaders() },
  );
}

export async function GET(request) {
  if (!(await hasAnswersAccess(request))) {
    return Response.json({ error: "private" }, { status: 401, headers: privateHeaders() });
  }

  const rows = await sql(
    "select answer_label, created_at from answers where stage = $1 order by created_at desc, id desc",
    ["production"],
  );

  return Response.json(
    {
      latest: rows[0] ? { label: rows[0].answer_label, savedAt: rows[0].created_at } : null,
      earlier: rows.slice(1).map((row) => ({ label: row.answer_label, savedAt: row.created_at })),
    },
    { headers: privateHeaders() },
  );
}
