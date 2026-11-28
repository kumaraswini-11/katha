import { createLogger } from "@katha/logger";

import { auth } from "./auth.js";
import { loadConfig } from "./config.js";
import { closeDb, getDb } from "./db/index.js";
import { runMigrations } from "./db/migrate.js";
import { buildServer } from "./server.js";

const logger = createLogger({ service: "auth" });
const config = loadConfig();
const { db } = getDb(config);
await runMigrations(db);
const server = await buildServer({ auth, config, db });

async function shutdown(signal: string) {
  logger.info({ signal }, "shutting down");
  await server.close();
  await closeDb();
  process.exit(0);
}
process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

await server.listen({ port: config.PORT, host: config.HOST });
logger.info({ port: config.PORT, host: config.HOST }, "auth-service listening");
