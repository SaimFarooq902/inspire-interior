require("@next/env").loadEnvConfig(process.cwd());

const planOnly = process.argv.includes("--plan-only");
if (!planOnly && !process.env.DATABASE_URL?.startsWith("postgres")) {
  console.error("Set DATABASE_URL to the target PostgreSQL database in your local .env before importing.");
  process.exit(1);
}

const { PrismaClient: SqliteClient, Prisma: SqlitePrisma } = require("@prisma/client");
const { PrismaClient: PostgresClient } = require("@prisma/client-postgres");

const sqlite = new SqliteClient();
const postgres = new PostgresClient({
  datasources: { db: { url: process.env.DATABASE_URL_UNPOOLED || process.env.DIRECT_URL || process.env.DATABASE_URL || "postgresql://plan:plan@127.0.0.1:5432/plan" } },
});
const models = SqlitePrisma.dmmf.datamodel.models;
const chunkSize = 150;

function modelOrder() {
  const runtimeModels = sqlite._runtimeDataModel?.models;
  if (!runtimeModels || Object.keys(runtimeModels).length !== models.length) {
    throw new Error("Generated Prisma runtime model metadata is unavailable or out of sync.");
  }
  if (Object.values(runtimeModels).some((model) => !Array.isArray(model.fields))) {
    throw new Error("Generated Prisma runtime fields are unavailable.");
  }
  const byName = new Map(models.map((model) => [model.name, model]));
  const states = new Map();
  const ordered = [];

  function visit(model) {
    const state = states.get(model.name);
    if (state === "done") return;
    if (state === "visiting") throw new Error(`Circular foreign-key dependency found at ${model.name}; stopping before import.`);
    states.set(model.name, "visiting");
    for (const field of model.fields) {
      if (field.kind === "object" && field.relationFromFields?.length) {
        const dependency = byName.get(field.type);
        if (dependency) visit(dependency);
      }
    }
    states.set(model.name, "done");
    ordered.push(model);
  }

  for (const model of models) visit(model);
  return ordered;
}

function delegate(client, modelName) {
  return client[modelName[0].toLowerCase() + modelName.slice(1)];
}

async function main() {
  const orderedModels = modelOrder();
  if (planOnly) {
    console.log(`PostgreSQL import order validated for ${orderedModels.length} models.`);
    console.log(orderedModels.map((model) => model.name).join(" -> "));
    return;
  }

  for (const model of orderedModels) {
    const count = await delegate(postgres, model.name).count();
    if (count !== 0) {
      throw new Error(`Target table ${model.name} already has ${count} rows. Import only into a fresh, empty PostgreSQL database.`);
    }
  }

  const sourceRows = new Map();
  for (const model of orderedModels) {
    sourceRows.set(model.name, await delegate(sqlite, model.name).findMany());
  }

  await postgres.$transaction(async (transaction) => {
    for (const model of orderedModels) {
      const rows = sourceRows.get(model.name);
      const table = delegate(transaction, model.name);
      for (let start = 0; start < rows.length; start += chunkSize) {
        await table.createMany({ data: rows.slice(start, start + chunkSize) });
      }
    }

    for (const model of orderedModels) {
      const idField = model.fields.find((field) => field.name === "id" && field.type === "Int");
      if (!idField) continue;
      const tableName = `"${model.dbName || model.name}"`;
      await transaction.$queryRawUnsafe(
        `SELECT setval(pg_get_serial_sequence($1, $2), COALESCE(MAX("id"), 1), COUNT(*) > 0) FROM ${tableName}`,
        tableName,
        idField.dbName || idField.name,
      );
    }
  }, { timeout: 120000, maxWait: 15000 });

  for (const model of orderedModels) {
    const sourceCount = sourceRows.get(model.name).length;
    const targetCount = await delegate(postgres, model.name).count();
    if (sourceCount !== targetCount) {
      throw new Error(`Verification failed for ${model.name}: SQLite=${sourceCount}, PostgreSQL=${targetCount}.`);
    }
    console.log(`${model.name}: ${targetCount} rows`);
  }
  console.log("SQLite to PostgreSQL data copy completed and row counts verified.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await Promise.allSettled([sqlite.$disconnect(), postgres.$disconnect()]);
  });
