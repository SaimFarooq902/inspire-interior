const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

const root = path.resolve(__dirname, "..");
const sqliteSchemaPath = path.join(root, "prisma", "schema.prisma");
const postgresSchemaPath = path.join(root, "prisma", "schema.postgresql.prisma");
const normalizeModels = (schema) => schema
  .slice(schema.indexOf("model Product"))
  .replace(/\r\n/g, "\n")
  .split("\n")
  .map((line) => line.trimEnd())
  .join("\n")
  .trim();

const sqliteSchema = fs.readFileSync(sqliteSchemaPath, "utf8");
const postgresSchema = fs.readFileSync(postgresSchemaPath, "utf8");
if (normalizeModels(sqliteSchema) !== normalizeModels(postgresSchema)) {
  throw new Error("SQLite and PostgreSQL Prisma models differ. Keep both schemas in sync before generating clients.");
}

const prismaCli = require.resolve("prisma");
const env = {
  ...process.env,
  DATABASE_URL: process.env.DATABASE_URL || "postgresql://generate:generate@127.0.0.1:5432/generate?schema=public",
  DATABASE_URL_UNPOOLED: process.env.DATABASE_URL_UNPOOLED || process.env.DIRECT_URL || "postgresql://generate:generate@127.0.0.1:5432/generate?schema=public",
};

for (const schemaPath of [sqliteSchemaPath, postgresSchemaPath]) {
  const result = spawnSync(process.execPath, [prismaCli, "generate", "--schema", schemaPath], {
    cwd: root,
    env,
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
