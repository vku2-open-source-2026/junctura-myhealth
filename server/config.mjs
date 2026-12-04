// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "./env.mjs";

const DEFAULT_PORT = 5183;

/**
 * Configuration comes from the environment. For the local demo, the credentials file that
 * `npm run demo:setup` (junctura-health) wrote for this app is read too; real environment
 * variables win over the file. The browser receives the public issuer, web client id and
 * provenance settings. Consents and the access log use the signed-in person's own token, so
 * Junctura decides what that person may see and change. The app's backend credential is used only
 * for MyHealth's own record collections (the self-declared profile and its marks) through /v2.
 */
export function loadConfig({ env = process.env, cwd = process.cwd() } = {}) {
  const healthDir = resolve(cwd, env.JUNCTURA_HEALTH_DIR ?? "../junctura-health");
  const envFile = resolve(cwd, env.JUNCTURA_MYHEALTH_ENV ?? `${healthDir}/.junctura/demo/junctura-myhealth.env`);
  const fromFile = existsSync(envFile) ? parseEnv(readFileSync(envFile, "utf8")) : {};
  const get = key => env[key] ?? fromFile[key];

  const issuer = get("JUNCTURA_ISSUER");
  const webClientId = get("JUNCTURA_WEB_CLIENT_ID");
  const consoleUrl = get("JUNCTURA_CONSOLE_URL");
  const ownerAppId = get("JUNCTURA_APP_ID");
  if (!issuer || !webClientId) {
    throw new Error("JUNCTURA_ISSUER and JUNCTURA_WEB_CLIENT_ID are required. Run `npm run demo:setup` in junctura-health, or set them in the environment.");
  }
  const port = Number(get("PORT") ?? get("WEB_PORT") ?? DEFAULT_PORT);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new RangeError("PORT must be a valid port number");
  const baseUrl = get("JUNCTURA_URL");
  if (baseUrl && !/^https?:\/\//.test(baseUrl)) throw new Error("JUNCTURA_URL must start with http:// or https://");
  return Object.freeze({
    /** Gateway of Junctura DX-OS (Layer 1); null when not set, and then consent calls answer 503. */
    junctura: baseUrl ? Object.freeze({
      baseUrl: baseUrl.replace(/\/+$/, ""),
      /** Backend credential of this app, used only for its own /v2 record collections. */
      clientId: get("JUNCTURA_APP_CLIENT_ID"),
      clientSecret: get("JUNCTURA_APP_CLIENT_SECRET"),
    }) : null,
    issuer: issuer.replace(/\/+$/, ""),
    /** Where to fetch the signing keys when the public issuer address is not reachable from here (for example inside a container). Tokens are still checked against `issuer`. */
    issuerInternal: (get("JUNCTURA_ISSUER_INTERNAL") ?? issuer).replace(/\/+$/, ""),
    webClientId,
    provenance: consoleUrl && ownerAppId ? Object.freeze({ consoleUrl, ownerAppId }) : null,
    port,
    host: get("HOST") ?? "127.0.0.1",
    healthDir,
    staticDir: resolve(cwd, get("MYHEALTH_STATIC_DIR") ?? "web/dist"),
  });
}
