import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";

const host = "127.0.0.1:27018";
const set = "crosscareLocal";
const root = fileURLToPath(
  new URL("../backend/data/mongo-demo/", import.meta.url),
);
const uri = "mongodb://" + host + "/admin?directConnection=true";

async function connect() {
  const connection = mongoose.createConnection();
  try {
    return await connection.openUri(uri, { serverSelectionTimeoutMS: 1000 });
  } catch {
    await connection.close();
    return null;
  }
}

function executable() {
  if (process.env.MONGOD_PATH) return process.env.MONGOD_PATH;
  if (process.platform === "win32") {
    const directory = join(
      process.env.ProgramFiles ?? "C:/Program Files",
      "MongoDB",
      "Server",
    );
    if (existsSync(directory)) {
      for (const version of readdirSync(directory).sort().reverse()) {
        const path = join(directory, version, "bin", "mongod.exe");
        if (existsSync(path)) return path;
      }
    }
  }
  return "mongod";
}

let connection = await connect();
if (!connection) {
  mkdirSync(root, { recursive: true });
  const process = spawn(
    executable(),
    [
      "--dbpath",
      root,
      "--bind_ip",
      "127.0.0.1",
      "--port",
      "27018",
      "--replSet",
      set,
      "--logpath",
      join(root, "mongod.log"),
      "--logappend",
    ],
    { detached: true, windowsHide: true, stdio: "ignore" },
  );
  let spawnError;
  process.on("error", (error) => {
    spawnError = error;
  });
  process.unref();
  for (let attempt = 0; attempt < 10 && !connection; attempt++) {
    if (spawnError) throw spawnError;
    await setTimeout(250);
    connection = await connect();
  }
}
if (!connection)
  throw new Error(
    "MongoDB could not start on " +
      host +
      ". See backend/data/mongo-demo/mongod.log",
  );
try {
  let hello = await connection.db.admin().command({ hello: 1 });
  if (!hello.setName) {
    if (!hello.isreplicaset)
      throw new Error(
        "An unrelated MongoDB standalone is already running on " + host,
      );
    try {
      await connection.db.admin().command({
        replSetInitiate: { _id: set, members: [{ _id: 0, host }] },
      });
    } catch (error) {
      if (error.codeName !== "AlreadyInitialized") throw error;
    }
  } else if (hello.setName !== set) {
    throw new Error("A different replica set is already running on " + host);
  }
  for (let attempt = 0; attempt < 40; attempt++) {
    hello = await connection.db.admin().command({ hello: 1 });
    if (hello.setName === set && hello.isWritablePrimary) {
      console.log(
        "MongoDB local ready: mongodb://" +
          host +
          "/crosscare_demo?replicaSet=" +
          set,
      );
      break;
    }
    if (attempt === 39)
      throw new Error("Local MongoDB replica set did not become primary");
    await setTimeout(250);
  }
} finally {
  await connection.close();
}
