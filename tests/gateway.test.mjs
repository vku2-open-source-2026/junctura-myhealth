// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
import assert from "node:assert/strict";
import test from "node:test";
import { GatewayError, createGateway } from "../server/gateway.mjs";

const respond = (status, body) => ({ ok: status < 400, status, json: async () => body });

test("calls carry the patient's own token and the documented paths", async () => {
  const seen = [];
  const gateway = createGateway({ baseUrl: "http://j.test", fetchImpl: async (url, init) => { seen.push([init.method, url, init.headers.authorization, init.body]); return respond(200, {}); } });
  await gateway.listConsents("T");
  await gateway.accessLog("T");
  await gateway.grantConsent("T", { a: 1 });
  await gateway.revokeConsent("T", "id-1");
  assert.deepEqual(seen, [
    ["GET", "http://j.test/v1/me/consents", "Bearer T", undefined],
    ["GET", "http://j.test/v1/me/data-access", "Bearer T", undefined],
    ["POST", "http://j.test/v1/me/consents", "Bearer T", '{"a":1}'],
    ["POST", "http://j.test/v1/me/consents/id-1/revoke", "Bearer T", "{}"],
  ]);
});

test("a consent grant sends a fresh UUID Idempotency-Key, as DX-OS 0.3 requires", async () => {
  const keys = [];
  const gateway = createGateway({ baseUrl: "http://j.test", fetchImpl: async (url, init) => { keys.push(init.headers["idempotency-key"]); return respond(201, {}); } });
  await gateway.grantConsent("T", { a: 1 });
  await gateway.grantConsent("T", { a: 1 });
  const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  assert.match(keys[0], uuid);
  assert.match(keys[1], uuid);
  assert.notEqual(keys[0], keys[1], "each grant gets its own key");
});

test("Junctura errors keep their meaning; anything else becomes unavailable", async () => {
  const run = (status, body) => createGateway({ baseUrl: "http://j.test", fetchImpl: async () => respond(status, body) }).listConsents("T");
  await assert.rejects(() => run(401, { error: "unauthorized" }), error => error instanceof GatewayError && error.status === 401);
  await assert.rejects(() => run(404, { error: "not_found" }), error => error.status === 404 && error.code === "not_found");
  await assert.rejects(() => run(409, { error: "consent_request_already_pending" }), error => error.status === 409 && error.code === "consent_request_already_pending");
  await assert.rejects(() => run(422, { error: "idempotency_key_reused" }), error => error.status === 422 && error.code === "idempotency_key_reused");
  await assert.rejects(() => run(500, {}), error => error.status === 503);
  await assert.rejects(() => run(503, { error: "identity_unavailable" }), error => error.status === 503 && error.code === "identity_unavailable");
  const down = createGateway({ baseUrl: "http://j.test", fetchImpl: async () => { throw new Error("connect refused"); } });
  await assert.rejects(() => down.accessLog("T"), error => error.status === 503 && error.code === "junctura-unreachable");
});
