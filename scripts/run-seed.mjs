import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
await import("../prisma/seed.js");
