import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";

const require = createRequire(import.meta.url);
const { bin } = require("prisma/package.json");
const cli = resolve(
  dirname(require.resolve("prisma/package.json")),
  bin.prisma,
);
const env = { ...process.env };
// Prisma 7.10.1 can report a blank schema engine error on a fresh Windows SQLite file.
if (process.platform === "win32") env.RUST_LOG = "info";

const result = spawnSync(process.execPath, [cli, "migrate", "deploy"], {
  env,
  stdio: "inherit",
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
