import "dotenv/config";
export function mongoUrl() {
  const uri = process.env.MONGO_URL;
  if (!uri || !/^mongodb(?:\+srv)?:\/\/[^/]+\/[^/?]+(?:\?|$)/.test(uri)) {
    throw new Error(
      "Set MONGO_URL to a MongoDB connection URI with a database name",
    );
  }
  return uri;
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
