import { readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.join(process.cwd(), "content");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".mp3": "audio/mpeg",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
};

const TOP_LEVEL = new Set(["index.html", "styles.css", "app.js", "memories.js"]);
const SAFE_NAME = /^[A-Za-z0-9._-]+$/;

function insideRoot(filePath) {
  const resolved = path.resolve(filePath);
  const root = path.resolve(ROOT);
  return resolved === root || resolved.startsWith(root + path.sep);
}

export function resolveContent(segments) {
  if (!Array.isArray(segments) || segments.length === 0) return null;
  if (segments.some((part) => typeof part !== "string" || !SAFE_NAME.test(part))) return null;

  let relative = null;
  if (segments.length === 1 && TOP_LEVEL.has(segments[0])) {
    relative = segments[0];
  } else if (segments.length === 2 && segments[0] === "photos" && segments[1].toLowerCase().endsWith(".jpg")) {
    relative = path.join("photos", segments[1]);
  } else if (
    segments.length === 2 &&
    segments[0] === "audio" &&
    /\.(mp3|m4a|ogg)$/i.test(segments[1])
  ) {
    relative = path.join("audio", segments[1]);
  }
  if (!relative) return null;

  const filePath = path.join(ROOT, relative);
  if (!insideRoot(filePath)) return null;
  return filePath;
}

export async function readContent(filePath) {
  const body = await readFile(filePath);
  const type = TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
  return { body, type };
}
