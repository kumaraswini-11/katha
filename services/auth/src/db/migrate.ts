import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

// Boot-time migrations via drizzle-orm's programmatic migrator — the
// officially supported API. Legitimate here because auth-service owns
// auth_db exclusively (database-per-service): no concurrent migrators, no
// shared schema. Re-evaluate if the service ever scales horizontally before
// a deployment pipeline exists.
export async function runMigrations<T extends Record<string, unknown>>(
  db: NodePgDatabase<T>,
): Promise<void> {
  await migrate(db, { migrationsFolder: "./src/db/migrations" });
}
