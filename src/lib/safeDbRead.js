/**
 * Read-only page queries should not take the public storefront offline if the
 * hosted database is temporarily unavailable. Database-backed APIs and writes
 * remain strict so the application never pretends a write succeeded.
 */
export async function safeDbRead(read, fallback) {
  try {
    return await read();
  } catch (error) {
    console.error("Page database read failed", error?.code || error?.name || "unknown error");
    return fallback;
  }
}
