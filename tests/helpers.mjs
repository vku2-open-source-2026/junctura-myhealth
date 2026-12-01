// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
import { createSign, generateKeyPairSync } from "node:crypto";
import { createServer } from "node:http";
import { createApp } from "../server/app.mjs";
import { createVerifier } from "../server/jwt.mjs";
import { createProfileStore } from "../server/profile.mjs";

export const ISSUER = "https://id.example.test/identity/realms/junctura";
export const CLIENT = "health-myhealth-web";
export const NOW = new Date("2026-11-20T10:00:00.000Z");

export const APP_IDS = Object.freeze({
  "junctura-clinic": "11111111-1111-4111-8111-111111111111",
  "junctura-hospital": "22222222-2222-4222-8222-222222222222",
  "junctura-pharmacy": "44444444-4444-4444-8444-444444444444",
  "junctura-insurance": "55555555-5555-4555-8555-555555555555",
  "junctura-myhealth": "33333333-3333-4333-8333-333333333333",
});

export const PATIENTS = new Map([
  ["benhnhan.an", Object.freeze({ username: "benhnhan.an", subject: "s-an", displayName: "Nguyễn Văn An", role: "patient", patientCode: "P0001" })],
  ["benhnhan.binh", Object.freeze({ username: "benhnhan.binh", subject: "s-binh", displayName: "Trần Thị Bình", role: "patient", patientCode: "P0002" })],
]);

export function makeSigner(kid = "k1") {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const jwk = { ...publicKey.export({ format: "jwk" }), kid, use: "sig", alg: "RS256" };
  const encode = value => Buffer.from(JSON.stringify(value)).toString("base64url");
  const sign = (claims = {}, { header = {}, key = privateKey } = {}) => {
    const now = Math.floor(Date.now() / 1000);
    const body = { iss: ISSUER, azp: CLIENT, exp: now + 300, preferred_username: "benhnhan.an", ...claims };
    const head = encode({ alg: "RS256", typ: "JWT", kid, ...header });
    const input = `${head}.${encode(body)}`;
    return `${input}.${createSign("RSA-SHA256").update(input).sign(key).toString("base64url")}`;
  };
  return { jwk, sign, privateKey };
}

/**
 * A stand-in for Junctura's patient API that remembers what it was asked, keyed by token so one
 * patient can never see another's consents. It follows the documented shapes of /v1/me/*.
 */
export function fakeGateway({ access = {} } = {}) {
  const consents = new Map();
  const calls = [];
  let counter = 0;
  const forToken = token => consents.get(token) ?? consents.set(token, []).get(token);
  return {
    calls,
    listConsents: async token => { calls.push(["list", token]); return { consents: forToken(token) }; },
    grantConsent: async (token, body) => {
      calls.push(["grant", token, body]);
      const id = `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;
      const app = Object.entries(APP_IDS).find(([, value]) => value === body.consumerAppId)?.[0] ?? "unknown";
      const consent = { consentId: id, consumer: { appId: body.consumerAppId, displayName: app }, capabilityId: body.capabilityId, capabilityTitle: body.capabilityId.split(":").at(-1),
        purposes: body.purposes, createdAt: NOW.toISOString(), expiresAt: body.expiresAt, revokedAt: null, state: "active" };
      forToken(token).push(consent);
      return consent;
    },
    revokeConsent: async (token, id) => {
      calls.push(["revoke", token, id]);
      const consent = forToken(token).find(item => item.consentId === id);
      if (!consent) { const { GatewayError } = await import("../server/gateway.mjs"); throw new GatewayError(404, "not_found"); }
      Object.assign(consent, { state: "revoked", revokedAt: NOW.toISOString() });
      return consent;
    },
    accessLog: async token => { calls.push(["access", token]); return { entries: access[token] ?? [], truncated: false, generatedAt: NOW.toISOString() }; },
  };
}

/**
 * A stand-in for the Core /v2 record store: keeps appended record bodies per collection, honours
 * the indexed `where[field]=eq:"value"` filter, declares schemas with PUT, and pages with a cursor.
 * It records every call so tests can see the body shape and Idempotency-Key.
 */
export function fakeRecordClient({ pageSize = 100 } = {}) {
  const schemas = new Map();
  const records = new Map();
  const calls = [];
  let counter = 0;
  let failing = false;
  const reply = (status, body) => ({ ok: status < 400, status, json: async () => body });
  const collectionOf = name => records.get(name) ?? records.set(name, []).get(name);
  const request = async (path, { method = "GET", json, idempotencyKey } = {}) => {
    calls.push({ path, method, json, idempotencyKey });
    if (failing) throw new Error("core unavailable");
    const url = new URL(path, "http://core.test");
    const schema = /^\/v2\/data-schemas\/([^/]+)$/.exec(url.pathname);
    if (schema) {
      const name = decodeURIComponent(schema[1]);
      if (method !== "PUT") return reply(405, { error: "method_not_allowed" });
      schemas.set(name, json);
      return reply(200, { collection: name, ...json });
    }
    const collection = /^\/v2\/data\/([^/]+)$/.exec(url.pathname);
    if (!collection) return reply(404, { error: "not_found" });
    const name = decodeURIComponent(collection[1]);
    if (method === "POST") {
      const record = { id: `record-${++counter}`, data: json.data };
      collectionOf(name).push(record);
      return reply(201, { id: record.id, collection: name, data: record.data });
    }
    if (method === "GET") {
      let items = collectionOf(name).map(record => record.data);
      for (const [key, condition] of url.searchParams) {
        const match = /^where\[(.+)\]$/.exec(key);
        if (!match || !condition.startsWith("eq:")) continue;
        const value = JSON.parse(condition.slice(3));
        items = items.filter(item => item[match[1]] === value);
      }
      const start = Number(url.searchParams.get("cursor") ?? 0);
      const page = items.slice(start, start + pageSize);
      const next = start + pageSize < items.length ? String(start + pageSize) : null;
      return reply(200, { items: page.map((data, index) => ({ id: `record-${start + index + 1}`, collection: name, data })), nextCursor: next });
    }
    return reply(405, { error: "method_not_allowed" });
  };
  return {
    request,
    schemas,
    records,
    calls,
    fail: (value = true) => { failing = value; },
  };
}

export const accessLine = (patch = {}) => {
  const executionId = patch.executionId ?? "99999999-9999-4999-8999-999999999999";
  return {
    source: "capability", accessId: `capability:${executionId}`, executionId, accessedAt: "2026-11-18T08:00:00.000Z", purpose: "treatment", state: "succeeded",
    consumer: { appId: APP_IDS["junctura-hospital"], displayName: "Bệnh viện Đà Nẵng" }, provider: { appId: APP_IDS["junctura-clinic"], displayName: "Trạm Y tế" },
    capability: { capabilityId: `urn:junctura:capability:${APP_IDS["junctura-clinic"]}:allergy-list`, version: "1.0.0", title: "Danh sách dị ứng" },
    emergency: false, review: null, flaggedAt: null, ...patch,
  };
};

/** A DX-OS 0.3 application-sourced access event, which has an app and an action instead of a capability. */
export const appAccessLine = (patch = {}) => ({
  source: "application", accessId: "app:aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", accessedAt: "2026-11-19T08:00:00.000Z",
  purpose: "resource.read", flaggedAt: null, app: { appId: APP_IDS["junctura-hospital"], displayName: "Bệnh viện Đà Nẵng" },
  action: "record.viewed", outcome: "success", ...patch,
});

/** Starts the real app on an ephemeral port with a fake identity provider key set and a fake Junctura. */
export async function startApp(options = {}) {
  const { staticDir = "/nonexistent", appIds = APP_IDS } = options;
  const gateway = "gateway" in options ? options.gateway : fakeGateway();
  const client = options.client ?? fakeRecordClient();
  const signer = makeSigner();
  const config = { issuer: ISSUER, webClientId: CLIENT, staticDir };
  const verifier = createVerifier({ issuer: ISSUER, clientId: CLIENT, getJson: async () => ({ keys: [signer.jwk] }) });
  const profiles = createProfileStore({ client });
  await profiles.ready();
  const server = createServer(createApp({ config, patients: PATIENTS, verifier, gateway, profiles, appIds, now: () => NOW }));
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (path, { token, method = "GET", body } = {}) => {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: { ...(token && { authorization: `Bearer ${token}` }), ...(body !== undefined && { "content-type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, body: await response.json().catch(() => null) };
  };
  return { signer, base, gateway, client, profiles, call, close: () => new Promise(resolve => server.close(resolve)) };
}
