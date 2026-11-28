import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import type { Config } from "../config.js";
import * as schema from "./schema.js";

// Plain pg Pool against local Docker Postgres — DATABASE_URL is the single
// seam, so the future managed-Postgres migration is a connection-string swap
// (owner decision, spec 002).
//
// getDb is a lazy process-wide singleton: exactly ONE pool exists per
// service process — the module-scope Better Auth instance (needed for CLI
// discovery) and the boot migrator share it, and shutdown closes it. An
// earlier version constructed a pool per call site, leaking connections on
// every watch-mode restart; the singleton is the fix, not a style choice.
export function createDb(config: Config) {
  const pool = new Pool({ connectionString: config.DATABASE_URL });
  return { db: drizzle(pool, { schema }), pool };
}

let instance: { db: NodePgDatabase<typeof schema>; pool: Pool } | undefined;

export function getDb(config: Config) {
  instance ??= createDb(config);
  return instance;
}

export async function closeDb(): Promise<void> {
  if (instance) {
    await instance.pool.end();
    instance = undefined;
  }
}
