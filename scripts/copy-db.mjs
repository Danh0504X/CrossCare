import { copyDatabase } from "./database.mjs";

const [source, destination, extra] = process.argv.slice(2);
if (!source || !destination || extra !== undefined) {
  console.error("Usage: npm run db:copy -- source.db new-destination.db");
  process.exitCode = 1;
} else {
  try {
    console.log("Verified SQLite copy:", copyDatabase(source, destination));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
