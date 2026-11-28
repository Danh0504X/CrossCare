import { readFileSync } from "node:fs";
import type { IncomingMessage, ServerResponse } from "node:http";
import { join, resolve } from "node:path";
import type { NestExpressApplication } from "@nestjs/platform-express";

export function serveFrontend(app: NestExpressApplication) {
  const directory = process.env.FRONTEND_DIST
    ? resolve(process.env.FRONTEND_DIST)
    : resolve(__dirname, "../../../../frontend/dist");
  const index = readFileSync(join(directory, "index.html"));
  // Vite emits hashed assets in a dedicated directory.
  app.useStaticAssets(join(directory, "assets"), {
    prefix: "/assets/",
    maxAge: "1y",
    immutable: true,
  });
  app.use(
    (request: IncomingMessage, response: ServerResponse, next: () => void) => {
      const path = (request.url ?? "").split("?")[0];
      if (
        !["GET", "HEAD"].includes(request.method ?? "") ||
        !/^(\/|\/login\/?|\/(business|customer)(\/.*)?)$/.test(path)
      ) {
        next();
        return;
      }
      response.setHeader("Content-Type", "text/html; charset=utf-8");
      response.setHeader("Cache-Control", "no-cache");
      response.end(request.method === "HEAD" ? undefined : index);
    },
  );
}
