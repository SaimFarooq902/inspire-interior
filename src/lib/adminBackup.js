import { prisma } from "@/lib/prisma";

const OMITTED_TABLES = new Set(["AdminSession", "CustomerSession"]);

function quoteIdentifier(identifier) {
  return `"${identifier.replace(/"/g, '""')}"`;
}

async function getRestorableTableNames(client) {
  const rows = await client.$queryRaw`
    SELECT name FROM sqlite_master
    WHERE type = 'table'
      AND name NOT LIKE 'sqlite_%'
      AND name NOT LIKE '_prisma_%'
  `;
  return rows.map(row => row.name).filter(name => !OMITTED_TABLES.has(name)).sort();
}

export async function createDatabaseBackup() {
  const names = await getRestorableTableNames(prisma);
  const tables = {};
  for (const name of names) {
    tables[name] = await prisma.$queryRawUnsafe(`SELECT * FROM ${quoteIdentifier(name)}`);
  }
  return {
    format: "inspire-interiors-sqlite-backup",
    version: 1,
    createdAt: new Date().toISOString(),
    tables,
  };
}

export async function validateDatabaseBackup(backup) {
  if (!backup || backup.format !== "inspire-interiors-sqlite-backup" || backup.version !== 1 || !backup.tables || typeof backup.tables !== "object") {
    throw new Error("Unsupported or invalid backup file");
  }

  const names = await getRestorableTableNames(prisma);
  const backupNames = Object.keys(backup.tables).sort();
  if (names.length !== backupNames.length || names.some((name, index) => name !== backupNames[index])) {
    throw new Error("Backup schema does not match this installation");
  }
  if (!Array.isArray(backup.tables.AdminUser) || backup.tables.AdminUser.length === 0) {
    throw new Error("Backup must contain at least one admin account");
  }

  const columnsByTable = new Map();
  for (const name of names) {
    const info = await prisma.$queryRawUnsafe(`PRAGMA table_info(${quoteIdentifier(name)})`);
    const columns = info.map(column => column.name);
    columnsByTable.set(name, columns);
    const rows = backup.tables[name];
    if (!Array.isArray(rows) || rows.some(row =>
      !row || typeof row !== "object" || Array.isArray(row) ||
      Object.keys(row).length !== columns.length ||
      Object.keys(row).some(column => !columns.includes(column))
    )) {
      throw new Error(`Backup contains invalid rows for ${name}`);
    }
  }

  return { names, columnsByTable };
}

export async function restoreDatabaseBackup(backup) {
  const { names, columnsByTable } = await validateDatabaseBackup(backup);
  await prisma.$transaction(async transaction => {
    await transaction.$executeRawUnsafe("PRAGMA defer_foreign_keys = ON");
    const tablesToClear = [...names, ...OMITTED_TABLES];
    for (const name of tablesToClear.reverse()) {
      await transaction.$executeRawUnsafe(`DELETE FROM ${quoteIdentifier(name)}`);
    }

    for (const name of names) {
      const columns = columnsByTable.get(name);
      if (!backup.tables[name].length) continue;
      const columnSql = columns.map(quoteIdentifier).join(", ");
      const valuesSql = `(${columns.map(() => "?").join(", ")})`;
      const insertSql = `INSERT INTO ${quoteIdentifier(name)} (${columnSql}) VALUES ${valuesSql}`;
      for (const row of backup.tables[name]) {
        await transaction.$executeRawUnsafe(insertSql, ...columns.map(column => row[column]));
      }
    }
  }, { timeout: 120000 });
}
