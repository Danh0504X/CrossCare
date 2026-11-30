import { randomBytes } from "node:crypto";
import type { mongo } from "mongoose";

export const snapshotName = /^crosscare_snapshot_[0-9a-f]{16}$/;

export async function restoreDemoSnapshot(
  client: mongo.MongoClient,
  snapshot: string,
) {
  if (!snapshotName.test(snapshot))
    throw new Error("Invalid demo snapshot name.");
  const targetName = "crosscare_demo_run_" + randomBytes(8).toString("hex");
  const target = client.db(targetName);
  if ((await target.listCollections().toArray()).length)
    throw new Error("Demo destination already exists.");
  const source = client.db(snapshot);
  if (!(await source.collection("demoSnapshot").findOne({ version: 1 })))
    throw new Error(
      "Snapshot is missing, incomplete, or from an unsupported version.",
    );
  const collections = await source
    .listCollections({
      type: "collection",
      name: { $ne: "demoSnapshot" },
    })
    .toArray();
  for (const { name } of collections) {
    await target.createCollection(name);
    const indexes = (await source.collection(name).indexes())
      .filter(({ name }) => name !== "_id_")
      .map(({ v: version, ...index }) => {
        // The server chooses the index version for the new namespace.
        void version;
        return index;
      });
    if (indexes.length) await target.collection(name).createIndexes(indexes);
  }
  await client.withSession((session) =>
    session.withTransaction(async () => {
      for (const { name } of collections) {
        const documents = await source
          .collection(name)
          .find({}, { session })
          .toArray();
        if (documents.length)
          await target.collection(name).insertMany(documents, { session });
      }
    }),
  );
  return targetName;
}
