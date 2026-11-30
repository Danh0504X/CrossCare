import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

const require = createRequire(import.meta.url);
const { snapshotName, restoreDemoSnapshot } = require("tsx/cjs/api").require(
  "../backend/src/database/demo-snapshot.ts",
  import.meta.url,
);

const uri = "mongodb://127.0.0.1:27018/?replicaSet=crosscareLocal";
const [action, snapshot, ...extra] = process.argv.slice(2);
const valid =
  action === "snapshot"
    ? snapshot === undefined
    : action === "reset" && snapshotName.test(snapshot ?? "");
if (!valid || extra.length || process.env.NODE_ENV === "production") {
  console.error(
    "Cách dùng local: npm run demo:snapshot hoặc npm run demo:reset -- <tên snapshot>.",
  );
  process.exit(1);
}

let targetName;
const connection = await mongoose
  .createConnection(uri, { serverSelectionTimeoutMS: 5000 })
  .asPromise();
try {
  const client = connection.getClient();
  if (action === "snapshot") {
    targetName = "crosscare_snapshot_" + randomBytes(8).toString("hex");
    const target = client.db(targetName);
    if ((await target.listCollections().toArray()).length)
      throw new Error("Database đích đã tồn tại.");
    const backend = fileURLToPath(new URL("../backend/", import.meta.url));
    const tsx = createRequire(import.meta.url).resolve("tsx/cli");
    const databaseUrl = new URL(uri);
    databaseUrl.pathname = "/" + targetName;
    for (const seed of ["seed/seed.ts", "seed/demo.ts"])
      execFileSync(process.execPath, [tsx, seed], {
        cwd: backend,
        env: {
          ...process.env,
          NODE_ENV: "development",
          MONGO_URL: databaseUrl.toString(),
        },
        stdio: "inherit",
      });
    await target.collection("demoSnapshot").insertOne({ version: 1 });
  } else {
    targetName = await restoreDemoSnapshot(client, snapshot);
  }
  console.log(targetName);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  if (targetName)
    console.error(
      "Kiểm tra database mới nếu đã có dữ liệu dở dang: " + targetName,
    );
  process.exitCode = 1;
} finally {
  await connection.close();
}
