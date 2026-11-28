import { closeSync, openSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";

function checkedSource(path) {
  if (!statSync(path).isFile())
    throw new Error("Source must be a regular database file");
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    db.exec("PRAGMA busy_timeout=5000");
    const result = db.prepare("PRAGMA integrity_check").all();
    const invalidReferences = db.prepare("PRAGMA foreign_key_check").get();
    if (
      result.length !== 1 ||
      result[0].integrity_check !== "ok" ||
      invalidReferences
    ) {
      throw new Error("SQLite integrity or foreign key validation failed");
    }
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}

export function copyDatabase(source, destination) {
  const input = resolve(source);
  const output = resolve(destination);
  if (!input.endsWith(".db") || !output.endsWith(".db"))
    throw new Error("Source and destination must end in .db");
  const db = checkedSource(input);
  try {
    // Reserve a new path so the source or an existing deployment cannot be overwritten.
    closeSync(openSync(output, "wx", 0o600));
    db.prepare("VACUUM INTO ?").run(output);
  } finally {
    db.close();
  }
  checkedSource(output).close();
  return output;
}
