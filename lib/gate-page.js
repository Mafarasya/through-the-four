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

export function gatePage({ title, kicker, heading, action, nextPath = "/", error = "" }) {
  const nextField = nextPath === "/for-vian"
    ? `<input type="hidden" name="next" value="/for-vian">`
    : "";
  const message = error
    ? `<p class="error">${error}</p>`
    : `<p class="hint">kata sandinya sudah dikasih. ketik di sini ya.</p>`;

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${title}</title>${previewTags()}
  <style>
    :root { color-scheme: dark; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 32px 20px;
      background: #3a1c24;
      color: #fff6ea;
      font-family: Georgia, serif;
    }
    main {
      width: min(28rem, 100%);
      padding: 28px 24px;
      border-radius: 24px;
      background: rgba(28, 12, 16, 0.42);
      border: 1px solid rgba(246, 239, 230, 0.18);
    }
    .kicker {
      margin: 0;
      color: #f0c98a;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      font-size: 0.78rem;
      font-family: sans-serif;
    }
    h1 { margin: 10px 0 12px; font-weight: 500; font-size: 2rem; }
    p { margin: 0 0 16px; line-height: 1.6; color: #f0dcc4; }
    label { display: block; margin-bottom: 8px; font-family: sans-serif; font-size: 0.92rem; }
    input[type="password"] {
      width: 100%;
      box-sizing: border-box;
      margin-bottom: 16px;
      padding: 12px 14px;
      border-radius: 12px;
      border: 1px solid rgba(246, 239, 230, 0.28);
      background: rgba(255, 246, 234, 0.08);
      color: #fff6ea;
      font: inherit;
    }
    button {
      width: 100%;
      padding: 12px 16px;
      border: 0;
      border-radius: 999px;
      background: #f0c98a;
      color: #3a1c24;
      font: inherit;
      cursor: pointer;
    }
    .error { color: #ffd0c8; }
  </style>
</head>
<body>
  <main>
    <p class="kicker">${kicker}</p>
    <h1>${heading}</h1>
    ${message}
    <form method="post" action="${action}">
      ${nextField}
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
