// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
import assert from "node:assert/strict";
import test from "node:test";
import { FLAGGED_COLLECTION, PROFILE_COLLECTION, createProfileStore } from "../server/profile.mjs";
import { listRecords, storeUnavailable } from "../server/records.mjs";
import { NOW, fakeRecordClient } from "./helpers.mjs";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

test("startup declares both collections with the subject indexed", async () => {
  const client = fakeRecordClient();
  await createProfileStore({ client }).ready();
  for (const name of [PROFILE_COLLECTION, FLAGGED_COLLECTION]) {
    const schema = client.schemas.get(name);
    assert.ok(schema, name);
    assert.ok(schema.indexed.includes("subject"));
    assert.equal(Object.hasOwn(schema.schema.properties, "subject"), true);
  }
  assert.ok(client.schemas.get(PROFILE_COLLECTION).sensitive.includes("note"));
});

test("a saved profile is an app record with a fresh Idempotency-Key and survives a restart", async () => {
  const client = fakeRecordClient();
  const store = createProfileStore({ client });
  await store.ready();
  const saved = await store.save("s-an", { contactName: "Nguyễn Thị Lan", contactPhone: "0901234567", bloodType: "O+", note: "Dị ứng hải sản" }, NOW);
  assert.equal(saved.contactName, "Nguyễn Thị Lan");
  assert.equal(saved.recordId, client.records.get(PROFILE_COLLECTION)[0].id);
  const append = client.calls.find(call => call.method === "POST");
  assert.equal(append.path, "/v2/data/myhealth_profile");
  assert.deepEqual(append.json, { data: {
    subject: "s-an", contactName: "Nguyễn Thị Lan", contactPhone: "0901234567", bloodType: "O+", note: "Dị ứng hải sản", updatedAt: NOW.toISOString(),
  } });
  assert.match(append.idempotencyKey, uuid);

  const restarted = createProfileStore({ client });
  await restarted.ready();
  const profile = await restarted.get("s-an");
  assert.equal(profile.note, "Dị ứng hải sản");
  assert.equal(profile.recordId, saved.recordId);
  assert.deepEqual(await restarted.get("s-binh"), {
    contactName: "", contactPhone: "", bloodType: "", note: "", updatedAt: null, recordId: null,
  });
});

test("the newest profile record wins, still per patient", async () => {
  const client = fakeRecordClient();
  const store = createProfileStore({ client });
  await store.ready();
  await store.save("s-an", { contactName: "Cũ" }, new Date("2026-11-01T00:00:00.000Z"));
  await store.save("s-an", { contactName: "Mới" }, new Date("2026-11-02T00:00:00.000Z"));
  await store.save("s-binh", { contactName: "Bình" }, new Date("2026-11-03T00:00:00.000Z"));
  const [, latestAn, latestBinh] = client.records.get(PROFILE_COLLECTION);
  const an = await store.get("s-an");
  const binh = await store.get("s-binh");
  assert.equal(an.contactName, "Mới");
  assert.equal(an.recordId, latestAn.id);
  assert.equal(binh.contactName, "Bình");
  assert.equal(binh.recordId, latestBinh.id);
});

test("marks are stored per patient and an older bare uuid mark still counts", async () => {
  const client = fakeRecordClient({ pageSize: 1 });
  const store = createProfileStore({ client });
  await store.ready();
  await store.flags.add("s-an", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", NOW);
  await store.flags.add("s-an", "capability:bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb", NOW);
  await store.flags.add("s-binh", "cccccccc-cccc-4ccc-8ccc-cccccccccccc", NOW);
  assert.deepEqual([...(await store.flags.list("s-an"))].sort(), [
    "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "capability:bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
  ]);
  assert.deepEqual([...(await store.flags.list("s-binh"))], ["cccccccc-cccc-4ccc-8ccc-cccccccccccc"]);
  await store.flags.remove("s-an", "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa", NOW);
  assert.deepEqual([...(await store.flags.list("s-an"))], ["capability:bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"]);
});

test("listRecords follows the v2 cursor to the last page", async () => {
  const client = fakeRecordClient({ pageSize: 2 });
  for (let index = 0; index < 5; index += 1) {
    await client.request(`/v2/data/${PROFILE_COLLECTION}`, { method: "POST", json: { data: { subject: "s-an", n: index } }, idempotencyKey: "k" });
  }
  const records = await listRecords(client, PROFILE_COLLECTION, { where: { subject: 'eq:"s-an"' } });
  assert.equal(records.length, 5);
  assert.deepEqual(records.map(record => record.n), [0, 1, 2, 3, 4]);
});

test("an unreachable record store is reported as unavailable", async () => {
  const client = fakeRecordClient();
  client.fail();
  await assert.rejects(() => listRecords(client, PROFILE_COLLECTION), error => error.status === 503 && error.code === "store-unavailable");
  assert.equal(storeUnavailable().status, 503);
});
