import { existsSync } from "node:fs";
import path from "node:path";

function previewTags() {
  const card = path.join(process.cwd(), "public", "og.jpg");
  if (!existsSync(card)) return "";
  return `
  <meta property="og:title" content="through-the-four">
  <meta property="og:image" content="/og.jpg">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">`;
}

export function gatePage({ error = "" } = {}) {
  const message = error
    ? `<p class="error">${error}</p>`
    : `<p class="hint">yang ini cuma buat kita.</p>`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>buat Valen, dari Vian</title>${previewTags()}
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: 32px 20px;
      background: #3a1c24;
      color: #fff6ea;
      font-family: Georgia, serif;
    }
    main {
      width: min(22rem, 100%);
      text-align: center;
    }
    .kicker {
      margin: 0;
      color: #f0c98a;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      font-size: 0.78rem;
      font-family: sans-serif;
    }
    h1 { margin: 14px 0 8px; font-weight: 500; font-size: clamp(2rem, 8vw, 2.6rem); }
    p { margin: 0 0 22px; line-height: 1.6; color: #f0dcc4; }
    label {
      display: block;
      margin-bottom: 8px;
      color: #f0c98a;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      font-size: 0.72rem;
      font-family: sans-serif;
    }
    input[type="password"] {
      width: 100%;
      box-sizing: border-box;
      margin-bottom: 16px;
      padding: 12px 14px;
      border-radius: 999px;
      border: 1px solid rgba(246, 239, 230, 0.28);
      background: rgba(255, 246, 234, 0.08);
      color: #fff6ea;
      font: inherit;
      text-align: center;
    }
    button {
      width: 100%;
      padding: 12px 16px;
      border: 1px solid rgba(246, 239, 230, 0.45);
      border-radius: 999px;
      background: transparent;
      color: #f6efe6;
      font: inherit;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      font-size: 0.78rem;
      cursor: pointer;
    }
    .error { color: #ffd0c8; }
  </style>
</head>
<body>
  <main>
    <p class="kicker">buat Valen</p>
    <h1>masuk dulu ya</h1>
    ${message}
    <form method="post" action="/api/unlock">
      <label for="password">kata sandi</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required>
      <button type="submit">buka</button>
    </form>
  </main>
</body>
</html>`;
}

export function gateResponse(html, status = 200) {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
    },
  });
}
