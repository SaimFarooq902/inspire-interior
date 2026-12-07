import { PrismaClient } from "@prisma/client";
import { PrismaClient as PrismaPostgresClient } from "@prisma/client-postgres";

const globalForPrisma = globalThis;
const hasPostgresUrl = /^postgres(?:ql)?:\/\//i.test(process.env.DATABASE_URL || "");
const PrismaClientForRuntime = hasPostgresUrl ? PrismaPostgresClient : PrismaClient;

export const prisma = globalForPrisma.prisma || new PrismaClientForRuntime();
export const prismaProvider = hasPostgresUrl ? "postgresql" : "sqlite";

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
