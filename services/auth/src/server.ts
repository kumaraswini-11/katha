import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import sensible from "@fastify/sensible";
import { createLogger } from "@katha/logger";
import { fromNodeHeaders } from "better-auth/node";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import Fastify, { type FastifyBaseLogger, type FastifyInstance } from "fastify";

import type { auth as authInstance } from "./auth.js";
import type { Config } from "./config.js";
import type * as schema from "./db/schema.js";

// Security baseline is the official plugin set, never hand-rolled middleware
// (Fastify research baseline, spec 002). Logging goes through @katha/logger —
// its redaction paths cover passwords, tokens, and cookies, which is exactly
// the exposure surface of an auth service.
export async function buildServer({
  auth,
  config,
  db,
}: {
  auth: typeof authInstance;
  config: Config;
  db: NodePgDatabase<typeof schema>;
}): Promise<FastifyInstance> {
  const logger = createLogger({ service: "auth" });
  const fastify = Fastify({ loggerInstance: logger as unknown as FastifyBaseLogger });

  await fastify.register(sensible);
  await fastify.register(helmet);
  await fastify.register(cors, {
    origin: [config.WEB_ORIGIN],
    credentials: true,
  });
  await fastify.register(rateLimit, { max: 200, timeWindow: "1 minute" });

  // Liveness: shallow — the process is up. Kubernetes-style probes restart
  // on this, so it must not depend on downstream health.
  fastify.get(
    "/health",
    {
      schema: {
        response: {
          200: {
            type: "object",
            properties: { status: { type: "string" }, service: { type: "string" } },
          },
        },
      },
    },
    async () => ({ status: "ok", service: "auth" }),
  );

  // Readiness: deep — the one hard dependency (Postgres) answers. Traffic
  // should only flow here when this passes.
  fastify.get(
    "/ready",
    {
      schema: {
        response: {
          200: {
            type: "object",
            properties: { status: { type: "string" }, service: { type: "string" } },
          },
          503: {
            type: "object",
            properties: { status: { type: "string" }, service: { type: "string" } },
          },
        },
      },
    },
    async (_request, reply) => {
      try {
        await db.execute("SELECT 1");
        return { status: "ready", service: "auth" };
      } catch {
        return reply.status(503).send({ status: "unavailable", service: "auth" });
      }
    },
  );

  // Better Auth catch-all — the official Fastify integration pattern:
  // convert to a Fetch API Request, hand to auth.handler, copy the response.
  fastify.route({
    method: ["GET", "POST"],
    url: "/api/auth/*",
    async handler(request, reply) {
      const url = new URL(request.url, `http://${request.headers.host}`);
      const headers = fromNodeHeaders(request.headers);
      // The Fetch conversion loses the socket IP, so Better Auth cannot
      // rate-limit per client without it. ALWAYS overwrite — never trust a
      // client-supplied x-forwarded-for: with no proxy in front, honoring it
      // lets callers rotate fake IPs and defeat rate limiting entirely.
      // Proxy-trust logic arrives with the gateway step, at the gateway.
      headers.set("x-forwarded-for", request.ip);
      const req = new Request(url.toString(), {
        method: request.method,
        headers,
        ...(request.body ? { body: JSON.stringify(request.body) } : {}),
      });
      const response = await auth.handler(req);
      reply.status(response.status);
      // Headers iteration CONCATENATES duplicate keys with commas — fatal
      // for set-cookie (Expires dates contain commas). getSetCookie returns
      // each cookie separately; everything else copies normally.
      for (const cookie of response.headers.getSetCookie()) {
        reply.header("set-cookie", cookie);
      }
      response.headers.forEach((value: string, key: string) => {
        if (key.toLowerCase() !== "set-cookie") {
          reply.header(key, value);
        }
      });
      return reply.send(response.body ? await response.text() : null);
    },
  });

  return fastify;
}
