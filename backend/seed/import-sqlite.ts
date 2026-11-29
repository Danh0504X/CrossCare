import { DatabaseSync } from "node:sqlite";
import mongoose from "mongoose";
import { mongoUrl } from "../src/config/environment";
import { modelDefinitions } from "../src/database/models";
import { registerModels } from "../src/database/repository";

async function importSqlite(sourcePath: string) {
  const source = new DatabaseSync(sourcePath, { readOnly: true });
  const mongo = mongoose.createConnection();
  try {
    const problems = source.prepare("PRAGMA foreign_key_check").all();
    if (problems.length)
      throw new Error("SQLite foreign key validation failed");
    const collections = registerModels(mongo);
    await mongo.openUri(mongoUrl(), { serverSelectionTimeoutMS: 7000 });
    await Promise.all(Object.values(collections).map((model) => model.init()));
    const counts: Record<string, number> = {};
    await mongo.transaction(async (session) => {
      for (const model of Object.values(collections)) {
        if (await model.exists({}).session(session)) {
          throw new Error(
            "The MongoDB destination already contains CrossCare data. Choose an empty database.",
          );
        }
      }
      for (const name of Object.keys(
        modelDefinitions,
      ) as (keyof typeof modelDefinitions)[]) {
        const definition = modelDefinitions[name];
        const table = name[0].toUpperCase() + name.slice(1);
        const rows = source.prepare(`SELECT * FROM "${table}"`).all();
        const documents = rows.map((row) =>
          Object.fromEntries(
            Object.entries(definition.fields).flatMap(([key, field]) => {
              const value = row[key];
              if (value === undefined) return [];
              if (value === null) return [[key, null]];
              switch (field.type) {
                case "Boolean":
                  return [[key, Boolean(value)]];
                case "Date":
                  return [
                    [
                      key,
                      new Date(
                        typeof value === "number" ? value : String(value),
                      ),
                    ],
                  ];
                case "Json":
                  return [[key, JSON.parse(String(value)) as unknown]];
                case "Buffer":
                  return [[key, Buffer.from(value as Uint8Array)]];
                default:
                  return [[key, value]];
              }
            }),
          ),
        );
        if (documents.length)
          await collections[name].insertMany(documents, { session });
        counts[table] = documents.length;
      }
    });
    console.log("SQLite import completed:", counts);
  } finally {
    source.close();
    await mongo.close();
  }
}

const path = process.argv[2];
if (!path || !path.endsWith(".db") || process.argv.length !== 3) {
  console.error(
    "Usage: npm run db:import:sqlite -w backend -- path-to-existing.db",
  );
  process.exitCode = 1;
} else {
  void importSqlite(path).catch((error: unknown) => {
    console.error(
      error instanceof Error ? error.message : "SQLite import failed",
    );
    process.exitCode = 1;
  });
}
