import { getIdentity } from "../../../cursor/identity.js";
import { ANSWER_LABELS, answerStage, canReadAnswers, privateHeaders } from "../../../lib/answers.js";
import { sql } from "../../../lib/db.js";

export const dynamic = "force-dynamic";

export async function POST(request) {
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

  const identity = await getIdentity(request);
  const stage = answerStage(identity);
  const rows = await sql(
    "insert into answers (answer_key, answer_label, stage) values ($1, $2, $3) returning answer_label, created_at",
    [key, label, stage],
  );

  return Response.json(
    { saved: true, label: rows[0].answer_label },
    { headers: privateHeaders() },
  );
}

export async function GET(request) {
  const identity = await getIdentity(request);
  if (!canReadAnswers(identity)) {
    return Response.json({ error: "private" }, { status: 401, headers: privateHeaders() });
  }

  const stage = answerStage(identity);
  const rows = await sql(
    "select answer_label, created_at from answers where stage = $1 order by created_at desc, id desc",
    [stage],
  );

  return Response.json(
    {
      latest: rows[0] ? { label: rows[0].answer_label, savedAt: rows[0].created_at } : null,
      earlier: rows.slice(1).map((row) => ({ label: row.answer_label, savedAt: row.created_at }))
    },
    { headers: privateHeaders() },
  );
}
