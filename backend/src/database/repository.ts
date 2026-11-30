import { randomUUID } from "node:crypto";
import {
  Schema,
  type ClientSession,
  type Connection,
  type Model,
} from "mongoose";
import { modelDefinitions, type Models } from "./models";

type Name = keyof Models;
type Row = Record<string, unknown>;
type Field = {
  type: string;
  nullable?: boolean;
  enum?: readonly string[];
  default?: string;
  updated?: boolean;
};
type Relation = {
  model: Name;
  local: string;
  foreign: string;
  many: boolean;
  inverse?: boolean;
};
type Definition = {
  fields: Record<string, Field>;
  relations: Record<string, Relation>;
  indexes: readonly { fields: readonly string[]; unique: boolean }[];
};
const definitions: Record<Name, Definition> = modelDefinitions;
const factories = {
  String,
  Number,
  Boolean,
  Date,
  Buffer,
  Json: Schema.Types.Mixed,
};

export type QueryOptions = {
  where?: Row;
  select?: Row;
  orderBy?: Row | Row[];
  distinct?: string[];
  take?: number;
  skip?: number;
};
type Related<T, S> = T extends (infer U)[]
  ? Related<U, S>[]
  : T extends null
    ? null
    : S extends { select: infer Selection }
      ? SelectionResult<T, Selection>
      : T;
type SelectionResult<T, Selection> = {
  [K in keyof Selection]: K extends keyof T
    ? Related<T[K], Selection[K]>
    : Record<string, number>;
};
export type Result<T, A> = A extends { select: infer Selection }
  ? SelectionResult<T, Selection>
  : T;
type Write = QueryOptions & { data: Row };

export function registerModels(connection: Connection) {
  // SQL NOT NULL accepted empty text. Required strings in MongoDB keep that contract.
  Schema.Types.String.checkRequired((value) => typeof value === "string");
  return Object.fromEntries(
    Object.entries(definitions).map(([name, definition]) => {
      const paths = Object.fromEntries(
        Object.entries(definition.fields).map(([key, field]) => {
          const defaults = field.default;
          const value =
            defaults === "cuid()"
              ? randomUUID
              : defaults === "now()" || field.updated
                ? Date.now
                : defaults === "true"
                  ? true
                  : defaults === "false"
                    ? false
                    : field.type === "Number" && defaults
                      ? Number(defaults)
                      : defaults;
          return [
            key,
            {
              type: factories[field.type as keyof typeof factories],
              required: !field.nullable,
              enum: field.enum,
              ...(field.type === "Buffer"
                ? {
                    set: (value: unknown) =>
                      ArrayBuffer.isView(value)
                        ? Buffer.from(value as Uint8Array)
                        : value,
                  }
                : {}),
              ...(value !== undefined
                ? { default: value }
                : field.nullable
                  ? { default: null }
                  : {}),
            },
          ];
        }),
      );
      const schema = new Schema<Row>(
        { ...paths, _writeRevision: Number },
        {
          id: false,
          versionKey: false,
          collection: name,
          strict: "throw",
        },
      );
      for (const index of definition.indexes) {
        schema.index(
          Object.fromEntries(index.fields.map((field) => [field, 1 as const])),
          { unique: index.unique },
        );
      }
      return [name, connection.model<Row>(name, schema)];
    }),
  ) as Record<Name, Model<Row>>;
}

function isRecord(value: unknown): value is Row {
  return Boolean(
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !ArrayBuffer.isView(value),
  );
}

const comparisons: Record<string, string> = {
  in: "$in",
  notIn: "$nin",
  not: "$ne",
  equals: "$eq",
  gt: "$gt",
  gte: "$gte",
  lt: "$lt",
  lte: "$lte",
};

export class RepositorySet {
  private tail = Promise.resolve();

  constructor(
    private readonly models: Record<Name, Model<Row>>,
    private readonly session?: ClientSession,
  ) {}

  repository<K extends Name>(name: K) {
    type Item = Models[K];
    return {
      findMany: <A extends QueryOptions = QueryOptions>(args?: A) =>
        this.run(() => this.find(name, args ?? {})) as Promise<
          Result<Item, A>[]
        >,
      findFirst: <A extends QueryOptions>(args: A) =>
        this.run(
          async () => (await this.find(name, { ...args, take: 1 }))[0] ?? null,
        ) as Promise<Result<Item, A> | null>,
      findUnique: <A extends QueryOptions>(args: A) =>
        this.run(
          async () => (await this.find(name, { ...args, take: 1 }))[0] ?? null,
        ) as Promise<Result<Item, A> | null>,
      findUniqueOrThrow: <A extends QueryOptions>(args: A) =>
        this.run(async () => {
          const row = (await this.find(name, { ...args, take: 1 }))[0];
          if (!row) throw new Error("Document not found: " + name);
          return row;
        }) as Promise<Result<Item, A>>,
      create: <A extends Write>(args: A) =>
        this.run(async () =>
          this.project(name, await this.insert(name, args.data), args.select),
        ) as Promise<Result<Item, A>>,
      createMany: (args: { data: Row[] }) =>
        this.run(async () => {
          const inserted = await this.models[name].insertMany(args.data, {
            session: this.session,
          });
          return { count: inserted.length };
        }),
      serializeWrite: (where: Row) =>
        this.run(async () => {
          if (!this.session)
            throw new Error("serializeWrite requires a transaction");
          const result = await this.models[name].updateOne(
            await this.filter(name, where),
            { $inc: { _writeRevision: 1 } },
            { session: this.session },
          );
          if (!result.matchedCount)
            throw new Error("Document not found: " + name);
        }),
      updateMany: (args: Write) =>
        this.run(async () => {
          const result = await this.models[name].updateMany(
            await this.filter(name, args.where),
            { $set: this.withUpdatedAt(name, args.data) },
            { session: this.session, runValidators: true },
          );
          return { count: result.matchedCount };
        }),
      deleteMany: (args: { where: Row }) =>
        this.run(async () => {
          // An empty filter would remove the whole collection.
          if (!Object.keys(args.where).length)
            throw new Error("deleteMany requires a filter: " + name);
          const result = await this.models[name].deleteMany(
            await this.filter(name, args.where),
            { session: this.session },
          );
          return { count: result.deletedCount };
        }),
      update: <A extends Write>(args: A) =>
        this.run(async () => {
          const row = await this.models[name]
            .findOneAndUpdate(
              await this.filter(name, args.where),
              { $set: this.withUpdatedAt(name, args.data) },
              {
                session: this.session,
                returnDocument: "after",
                runValidators: true,
              },
            )
            .lean()
            .exec();
          if (!row) throw new Error("Document not found: " + name);
          return this.project(name, row, args.select);
        }) as Promise<Result<Item, A>>,
      upsert: <A extends QueryOptions & { create: Row; update: Row }>(
        args: A,
      ) =>
        this.run(async () => {
          const update = Object.keys(args.update).length
            ? this.withUpdatedAt(name, args.update)
            : {};
          const insert = Object.fromEntries(
            Object.entries(args.create).filter(([key]) => !(key in update)),
          );
          const row = await this.models[name]
            .findOneAndUpdate(
              await this.filter(name, args.where),
              {
                $setOnInsert: insert,
                ...(Object.keys(update).length ? { $set: update } : {}),
              },
              {
                session: this.session,
                returnDocument: "after",
                runValidators: true,
                upsert: true,
              },
            )
            .lean()
            .exec();
          if (!row)
            throw new Error("Upsert did not return a document: " + name);
          return this.project(name, row, args.select);
        }) as Promise<Result<Item, A>>,
      groupBy: <K extends keyof Item & string>(args: {
        by: K[];
        where?: Row;
        _count: { _all: boolean };
      }) =>
        this.run(async () => {
          const result = await this.models[name]
            .aggregate<Row>([
              { $match: await this.filter(name, args.where) },
              {
                $group: {
                  _id: Object.fromEntries(
                    args.by.map((key) => [key, "$" + key]),
                  ),
                  count: { $sum: 1 },
                },
              },
            ])
            .session(this.session ?? null)
            .exec();
          return result.map((row) => ({
            ...(row._id as Row),
            _count: { _all: row.count },
          }));
        }) as Promise<(Pick<Item, K> & { _count: { _all: number } })[]>,
    };
  }

  private run<T>(work: () => Promise<T>) {
    if (!this.session) return work();
    // The MongoDB driver requires sequential operations on a transaction session.
    const result = this.tail.then(work);
    this.tail = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  private withUpdatedAt(name: Name, values: Row) {
    return Object.values(definitions[name].fields).some(
      (field) => field.updated,
    )
      ? { ...values, updatedAt: new Date() }
      : values;
  }

  private async filter(name: Name, where: Row = {}): Promise<Row> {
    const conditions: Row[] = [];
    for (const [key, value] of Object.entries(where)) {
      if (value === undefined) continue;
      if (key === "AND" || key === "OR" || key === "NOT") {
        const filters: Row[] = [];
        for (const item of Array.isArray(value) ? value : [value])
          filters.push(await this.filter(name, item as Row));
        if (filters.length)
          conditions.push({
            [key === "NOT" ? "$nor" : "$" + key.toLowerCase()]: filters,
          });
        else if (key === "OR") conditions.push({ $expr: false });
        continue;
      }
      const definition = definitions[name];
      const relation = definition.relations[key];
      if (relation) {
        const criterion = isRecord(value) ? value : {};
        const negated =
          value === null || "none" in criterion || "isNot" in criterion;
        const related = (criterion.none ??
          criterion.some ??
          criterion.is ??
          criterion.isNot ??
          criterion) as Row;
        const query = await this.filter(relation.model, related);
        const matching = await this.models[relation.model]
          .find(query)
          .select(relation.foreign)
          .session(this.session ?? null)
          .lean()
          .exec();
        conditions.push({
          [relation.local]: {
            [negated ? "$nin" : "$in"]: matching.map(
              (row) => row[relation.foreign],
            ),
          },
        });
      } else if (key in definition.fields) {
        const predicate = isRecord(value)
          ? Object.fromEntries(
              Object.entries(value)
                .filter(([, item]) => item !== undefined)
                .map(([operator, item]) => {
                  if (!comparisons[operator])
                    throw new Error("Unsupported filter operator: " + operator);
                  return [comparisons[operator], item];
                }),
            )
          : value;
        conditions.push({ [key]: predicate });
      } else {
        const index = definition.indexes.find(
          (item) => item.unique && item.fields.join("_") === key,
        );
        if (!index || !isRecord(value))
          throw new Error("Unsupported filter: " + name + "." + key);
        conditions.push(await this.filter(name, value));
      }
    }
    return conditions.length > 1 ? { $and: conditions } : (conditions[0] ?? {});
  }

  private async find(name: Name, args: QueryOptions) {
    const sort = Object.fromEntries(
      (Array.isArray(args.orderBy)
        ? args.orderBy
        : [args.orderBy ?? {}]
      ).flatMap((item) =>
        Object.entries(item).map(([key, direction]) => [
          key,
          direction === "desc" ? (-1 as const) : (1 as const),
        ]),
      ),
    );
    const projection = args.select ? this.projection(name, args.select) : {};
    const query = this.models[name]
      .find(await this.filter(name, args.where))
      .sort(sort)
      .select(projection)
      .session(this.session ?? null)
      .lean();
    if (args.skip !== undefined && !args.distinct) query.skip(args.skip);
    if (args.take !== undefined && !args.distinct) query.limit(args.take);
    let rows: Row[] = await query.exec();
    if (args.distinct) {
      const seen = new Set<string>();
      rows = rows.filter((row) => {
        const key = JSON.stringify(args.distinct!.map((field) => row[field]));
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    if (args.skip !== undefined && args.distinct) rows = rows.slice(args.skip);
    if (args.take !== undefined) rows = rows.slice(0, args.take);
    const output: Row[] = [];
    for (const row of rows)
      output.push(await this.project(name, row, args.select));
    return output;
  }

  private projection(name: Name, select: Row) {
    const definition = definitions[name];
    const keys = Object.entries(select)
      .filter(([, value]) => value)
      .flatMap(([key]) => {
        if (key === "_count")
          return Object.values(definition.relations).map(
            (relation) => relation.local,
          );
        if (definition.relations[key]) return [definition.relations[key].local];
        return key in definition.fields ? [key] : [];
      });
    return Object.fromEntries(keys.map((key) => [key, 1]));
  }

  private async project(name: Name, row: Row, select?: Row) {
    const definition = definitions[name];
    if (!select)
      return Object.fromEntries(
        Object.keys(definition.fields).map((key) => [key, row[key] ?? null]),
      );
    const output: Row = {};
    for (const [key, value] of Object.entries(select)) {
      if (!value) continue;
      if (key === "_count") {
        const count: Row = {};
        for (const [relation, args] of Object.entries(
          (value as { select: Row }).select,
        )) {
          const related = await this.related(name, row, relation, args);
          count[relation] = related.length;
        }
        output[key] = count;
      } else if (definition.relations[key]) {
        const related = await this.related(name, row, key, value);
        output[key] = definition.relations[key].many
          ? related
          : (related[0] ?? null);
      } else output[key] = row[key] ?? null;
    }
    return output;
  }

  private related(name: Name, row: Row, key: string, options: unknown) {
    const relation = definitions[name].relations[key];
    if (row[relation.local] == null) return Promise.resolve([]);
    const args = isRecord(options) ? (options as QueryOptions) : {};
    return this.find(relation.model, {
      ...args,
      where: {
        AND: [{ [relation.foreign]: row[relation.local] }, args.where ?? {}],
      },
      ...(relation.many ? {} : { take: 1 }),
    });
  }

  private async insert(name: Name, data: Row): Promise<Row> {
    const relations = definitions[name].relations;
    const values: Row = {};
    for (const [key, value] of Object.entries(data)) {
      if (!relations[key]) values[key] = value;
    }
    const [document] = await this.models[name].create([values], {
      session: this.session,
    });
    const row = document.toObject() as Row;
    for (const [key, value] of Object.entries(data)) {
      const relation = relations[key];
      if (!relation || value === undefined) continue;
      if (!relation.inverse || !isRecord(value) || !("create" in value))
        throw new Error("Unsupported nested write: " + name + "." + key);
      for (const item of Array.isArray(value.create)
        ? value.create
        : [value.create]) {
        await this.insert(relation.model, {
          ...(item as Row),
          [relation.foreign]: row[relation.local],
        });
      }
    }
    return row;
  }
}
