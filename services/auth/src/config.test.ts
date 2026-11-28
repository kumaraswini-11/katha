import { describe, expect, it } from "vitest";

import { loadConfig } from "./config.js";

const valid = {
  DATABASE_URL: "postgres://auth_service:x@localhost:5432/auth_db",
  BETTER_AUTH_SECRET: "a-secret-that-is-at-least-32-characters-long",
  BETTER_AUTH_URL: "http://localhost:8081",
  WEB_ORIGIN: "http://localhost:3000",
  GOOGLE_CLIENT_ID: "test-client-id",
  GOOGLE_CLIENT_SECRET: "test-client-secret",
};

describe("loadConfig", () => {
  it("applies documented defaults", () => {
    const config = loadConfig(valid);
    expect(config.PORT).toBe(8081);
    expect(config.SMTP_PORT).toBe(1025);
  });

  it("rejects a short secret without echoing its value", () => {
    expect(() => loadConfig({ ...valid, BETTER_AUTH_SECRET: "short" })).toThrow(
      /^Invalid environment: [^s]*$/,
    );
    expect(() => loadConfig({ ...valid, BETTER_AUTH_SECRET: "short" })).toThrow(
      "BETTER_AUTH_SECRET",
    );
  });

  it("rejects missing database url", () => {
    const { DATABASE_URL: _drop, ...rest } = valid;
    expect(() => loadConfig(rest)).toThrow("DATABASE_URL");
  });
});
