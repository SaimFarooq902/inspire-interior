import { PrismaClient } from "@prisma/client";
import { PrismaClient as PrismaPostgresClient } from "@prisma/client-postgres";

const globalForPrisma = globalThis;
const postgresUrl = [process.env.DATABASE_URL, process.env.DIRECT_URL, process.env.DATABASE_URL_UNPOOLED]
  .find((url) => /^postgres(?:ql)?:\/\//i.test(url || ""));
const hasPostgresUrl = Boolean(postgresUrl);

export const prisma = globalForPrisma.prisma || (hasPostgresUrl
  ? new PrismaPostgresClient({ datasources: { db: { url: postgresUrl } } })
  : new PrismaClient());
export const prismaProvider = hasPostgresUrl ? "postgresql" : "sqlite";

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
