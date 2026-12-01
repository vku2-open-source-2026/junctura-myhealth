// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
import { randomUUID } from "node:crypto";

/** Error every store raises when the Junctura record store cannot be reached. */
export function storeUnavailable() {
  const error = new Error("store-unavailable");
  error.status = 503;
  error.code = "store-unavailable";
  return error;
}

const collectionPath = collection => `/v2/data/${encodeURIComponent(collection)}`;

async function requestJson(client, path, options) {
  let response;
  try {
    response = await client.request(path, options);
  } catch {
    throw storeUnavailable();
  }
  if (!response || response.ok === false) throw storeUnavailable();
  try {
    return await response.json();
  } catch {
    throw storeUnavailable();
  }
}

/**
 * Lists the record bodies of one collection with their record id, following the v2 cursor until
 * the store has no more pages. An optional `where` filter is sent as documented indexed-field
 * conditions (for example `{ subject: 'eq:"s-an"' }`).
 */
export async function listRecords(client, collection, { where } = {}) {
  const records = [];
  const seen = new Set();
  const cursors = new Set();
  let cursor;
  do {
    const query = new URLSearchParams({ limit: "100" });
    for (const [field, condition] of Object.entries(where ?? {})) query.append(`where[${field}]`, condition);
    if (cursor) query.set("cursor", cursor);
    const body = await requestJson(client, `${collectionPath(collection)}?${query}`);
    for (const item of Array.isArray(body?.items) ? body.items : []) {
      if (!item?.data || typeof item.data !== "object" || Array.isArray(item.data)) continue;
      if (typeof item.id === "string") {
        if (seen.has(item.id)) continue;
        seen.add(item.id);
        records.push({ ...item.data, id: item.id });
      } else {
        records.push({ ...item.data });
      }
    }
    cursor = typeof body?.nextCursor === "string" && body.nextCursor ? body.nextCursor : undefined;
    if (cursor) {
      if (cursors.has(cursor)) throw storeUnavailable();
      cursors.add(cursor);
    }
  } while (cursor);
  return records;
}

/** Appends one record body with a fresh UUID Idempotency-Key, as the v2 store expects. */
export async function appendRecord(client, collection, data) {
  const body = await requestJson(client, collectionPath(collection), {
    method: "POST",
    json: { data },
    idempotencyKey: randomUUID(),
  });
  return body?.data ?? data;
}

/** Declares or replaces the calling app's collection schema at startup. */
export async function registerSchema(client, collection, schema) {
  await requestJson(client, `/v2/data-schemas/${encodeURIComponent(collection)}`, {
    method: "PUT",
    json: schema,
  });
}
