import { hasAnswersAccess, hasSiteAccess, privateHeaders } from "../../lib/gate.js";
import { gatePage, gateResponse } from "../../lib/gate-page.js";
import { sql } from "../../lib/db.js";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function formatWhen(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function answersPage(latest, earlier) {
  const body = latest
    ? `<p>Yang terakhir dia pilih:</p>
       <p class="answer">${escapeHtml(latest.answer_label)}</p>
       <p class="when">${escapeHtml(formatWhen(latest.created_at))} WIB</p>
       ${earlier.length ? `<div class="earlier"><p class="kicker">sebelumnya</p>${earlier.map((row) => `<p>${escapeHtml(row.answer_label)} <span class="when">· ${escapeHtml(formatWhen(row.created_at))} WIB</span></p>`).join("")}</div>` : ""}`
    : `<p>Belum ada jawaban yang tersimpan.</p>`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>buat Vian</title>
  <style>
    body { margin: 0; min-height: 100vh; padding: 48px 20px; background: #3a1c24; color: #fff6ea; font-family: Georgia, serif; }
    main { max-width: 36rem; margin: 0 auto; padding: 28px 24px; border-radius: 24px; background: rgba(28, 12, 16, 0.42); border: 1px solid rgba(246, 239, 230, 0.18); }
    .kicker { margin: 0; color: #f0c98a; letter-spacing: 0.14em; text-transform: uppercase; font-size: 0.78rem; font-family: sans-serif; }
    h1 { margin: 10px 0 16px; font-weight: 500; font-size: 2rem; }
    p { margin: 0 0 12px; line-height: 1.6; color: #f0dcc4; }
    .answer { font-size: 1.6rem; color: #fff6ea; }
    .when { font-family: sans-serif; font-size: 0.92rem; }
    .earlier { margin-top: 22px; padding-top: 16px; border-top: 1px solid rgba(246, 239, 230, 0.18); }
  </style>
</head>
<body>
  <main>
    <p class="kicker">cuma buat kamu</p>
    <h1>Jawaban Valen</h1>
    ${body}
  </main>
</body>
</html>`;
}

export async function GET(request) {
  if (!(await hasSiteAccess(request))) {
    return gateResponse(gatePage({
      title: "buat Valen, dari Vian",
      kicker: "dulu satu kata",
      heading: "situs ini tertutup",
      action: "/api/unlock",
      nextPath: "/for-vian",
    }));
  }

  if (!(await hasAnswersAccess(request))) {
    return gateResponse(gatePage({
      title: "buat Vian",
      kicker: "cuma buat kamu",
      heading: "halaman ini tertutup",
      action: "/api/unlock-answers",
    }));
  }

  const rows = await sql(
    "select answer_label, created_at from answers where stage = $1 order by created_at desc, id desc",
    ["production"],
  );
  return new Response(answersPage(rows[0] ?? null, rows.slice(1)), {
    headers: privateHeaders({ "content-type": "text/html; charset=utf-8" }),
  });
}
