import "dotenv/config";
import { resolve, sep } from "node:path";

export function databaseUrl(fallback?: string) {
  const url = process.env.DATABASE_URL ?? fallback;
  if (!url?.startsWith("file:") || !url.slice(5).endsWith(".db")) {
    throw new Error("DATABASE_URL must point to a SQLite .db file");
  }
  return "file:" + resolve(url.slice(5)).split(sep).join("/");
}

export function jwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32)
    throw new Error("JWT_SECRET must contain at least 32 characters");
  return secret;
}

export function httpConfig() {
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? "127.0.0.1";
  const origin = new URL(
    process.env.FRONTEND_ORIGIN ?? "http://127.0.0.1:5173",
  );
  if (
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !["http:", "https:"].includes(origin.protocol) ||
    origin.href !== origin.origin + "/" ||
    !["127.0.0.1", "0.0.0.0", "::1", "::"].includes(host)
  ) {
    throw new Error("Invalid HOST, PORT or FRONTEND_ORIGIN");
  }
  return { host, port, origin: origin.origin };
}
