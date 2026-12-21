import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "./db.js";

export const SITE_COOKIE = "site_gate";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;
const ATTEMPT_WINDOW_MS = 10 * 60 * 1000;
const ATTEMPT_LIMIT = 12;

const attempts = globalThis;

function envPassword(name) {
  return process.env[name]?.trim() ?? "";
}

export function sitePassword() {
  return envPassword("ADMIN_PASSWORD");
}

function digest(value) {
  return createHash("sha256").update(value).digest();
}

export function passwordMatches(given, expected) {
  if (typeof given !== "string" || expected === "") return false;
  return timingSafeEqual(digest(given), digest(expected));
}

export function sameOriginWrite(request) {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return true;
  if (site) return false;
  const origin = request.headers.get("origin");
  return Boolean(origin && origin !== "null");
}

function attemptKey(request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || request.headers.get("x-real-ip") || "local";
  return `site:${ip}`;
}

export function tooManyAttempts(request) {
  attempts.gateAttempts ??= new Map();
  const key = attemptKey(request);
  const now = Date.now();
  const current = attempts.gateAttempts.get(key);
  if (!current || now - current.started > ATTEMPT_WINDOW_MS) {
    attempts.gateAttempts.set(key, { started: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > ATTEMPT_LIMIT;
}

export async function readPassword(request) {
  const type = request.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    const body = await request.json().catch(() => null);
    return typeof body?.password === "string" ? body.password : "";
  }
  const form = await request.formData().catch(() => null);
  const value = form?.get("password");
  return typeof value === "string" ? value : "";
}

async function gateSecret() {
  const existing = await sql("select secret from gate_keys where id = 1");
  if (existing[0]?.secret) return existing[0].secret;
  const secret = randomBytes(32).toString("hex");
  await sql(
    "insert into gate_keys (id, secret) values (1, $1) on conflict (id) do nothing",
    [secret],
  );
  const stored = await sql("select secret from gate_keys where id = 1");
  return stored[0].secret;
}

async function tokenFor() {
  const secret = await gateSecret();
  return createHmac("sha256", secret).update("site").digest("hex");
}

function cookieValue(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === name) return rest.join("=");
  }
  return "";
}

function tokensMatch(given, expected) {
  if (!given || given.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

export async function hasSiteAccess(request) {
  return tokensMatch(cookieValue(request, SITE_COOKIE), await tokenFor());
}

function cookieSecure(request) {
  const forwarded = request.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  return new URL(request.url).protocol === "https:";
}

export async function accessCookie(request) {
  const parts = [
    `${SITE_COOKIE}=${await tokenFor()}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${COOKIE_MAX_AGE}`,
  ];
  if (cookieSecure(request)) parts.push("Secure");
  return parts.join("; ");
}

export function privateHeaders(extra = {}) {
  return {
    "cache-control": "private, no-store",
    ...extra,
  };
}
