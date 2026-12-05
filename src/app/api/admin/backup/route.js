import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createDatabaseBackup, restoreDatabaseBackup, validateDatabaseBackup } from "@/lib/adminBackup";
import { getAdminUser, requireAdmin } from "@/lib/adminAuth";

const MAX_BACKUP_SIZE = 50 * 1024 * 1024;

function downloadResponse(backup, filename, headers = {}) {
  const body = JSON.stringify(backup, (_key, value) => typeof value === "bigint" ? value.toString() : value);
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      ...headers,
    },
  });
}

function timestamp() {
  return new Date().toISOString().replace(/[:.]/g, "-");
}

export async function GET(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const admin = await getAdminUser(req);
  await prisma.auditLog.create({ data: { actor: admin.username, action: "database_backup_downloaded", detail: "" } });
  const backup = await createDatabaseBackup();
  return downloadResponse(backup, `Inspire_Interiors_Backup_${timestamp()}.json`);
}

export async function POST(req) {
  const denied = await requireAdmin(req);
  if (denied) return denied;
  const admin = await getAdminUser(req);

  let form;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Upload a valid JSON backup file" }, { status: 400 });
  }
  const file = form.get("backup");
  if (!file || typeof file.text !== "function") {
    return NextResponse.json({ error: "Choose a backup file to restore" }, { status: 400 });
  }
  if (file.size > MAX_BACKUP_SIZE) {
    return NextResponse.json({ error: "Backup files must be 50 MB or smaller" }, { status: 413 });
  }

  let backup;
  try {
    backup = JSON.parse(await file.text());
    await validateDatabaseBackup(backup);
  } catch (error) {
    return NextResponse.json({ error: error.message || "Backup file is invalid" }, { status: 400 });
  }

  const preRestoreBackup = await createDatabaseBackup();
  try {
    await restoreDatabaseBackup(backup);
  } catch (error) {
    console.error("Database restore failed; transaction rolled back", error);
    return NextResponse.json({ error: "Restore failed; the database was not changed." }, { status: 500 });
  }

  await prisma.auditLog.create({
    data: { actor: admin.username, action: "database_restored", detail: `source=${String(backup.createdAt || "unknown").slice(0, 40)}` },
  });
  return downloadResponse(
    preRestoreBackup,
    `Inspire_Interiors_Pre_Restore_${timestamp()}.json`,
    { "X-Restore-Completed": "true" },
  );
}
