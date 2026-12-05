// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
import { appendRecord, listRecords, registerSchema, storeUnavailable } from "./records.mjs";

export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
export const PROFILE_COLLECTION = "myhealth_profile";
export const FLAGGED_COLLECTION = "myhealth_flagged_access";

const PROFILE_SCHEMA = Object.freeze({
  schema: Object.freeze({
    type: "object",
    required: ["subject", "updatedAt"],
    properties: {
      subject: { type: "string", minLength: 1, maxLength: 255 },
      contactName: { type: "string", maxLength: 80 },
      contactPhone: { type: "string", maxLength: 20 },
      bloodType: { type: "string", maxLength: 3 },
      note: { type: "string", maxLength: 500 },
      updatedAt: { type: "string", format: "date-time" },
    },
  }),
  indexed: ["subject"],
  uniqueKey: null,
  searchable: [],
  sensitive: ["contactName", "contactPhone", "bloodType", "note"],
});

const FLAGGED_SCHEMA = Object.freeze({
  schema: Object.freeze({
    type: "object",
    required: ["subject", "entryId", "flagged", "at"],
    properties: {
      subject: { type: "string", minLength: 1, maxLength: 255 },
      entryId: { type: "string", minLength: 1, maxLength: 128 },
      flagged: { type: "boolean" },
      at: { type: "string", format: "date-time" },
    },
  }),
  indexed: ["subject"],
  uniqueKey: null,
  searchable: [],
  sensitive: [],
});

const emptyProfile = { contactName: "", contactPhone: "", bloodType: "", note: "", updatedAt: null, recordId: null };
const shape = (data, id) => (data
  ? {
    contactName: data.contactName ?? "",
    contactPhone: data.contactPhone ?? "",
    bloodType: data.bloodType ?? "",
    note: data.note ?? "",
    updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : null,
    recordId: typeof id === "string" && id ? id : null,
  }
  : { ...emptyProfile });

const forSubject = subject => ({ where: { subject: `eq:${JSON.stringify(subject)}` } });
const validProfile = (record, subject) => record?.subject === subject
  && typeof record.updatedAt === "string" && Number.isFinite(Date.parse(record.updatedAt));
const validFlag = (record, subject) => record?.subject === subject
  && typeof record.entryId === "string" && record.entryId.length > 0 && typeof record.flagged === "boolean";

/**
 * What a person writes about themselves (emergency contact, blood type, a note) and the access-log
 * lines they marked as not recognised. Both live as records of this app on the Junctura DX-OS
 * record store, keyed by the person's Junctura subject. The store is append-only: the newest
 * profile record and the newest mark per access id are the current state. Clinical records stay
 * with the clinic and hospital; this is not one of them.
 */
export function createProfileStore({ client }) {
  const declared = new Set();
  let starting;

  async function declare(collection, schema, delay = 1000) {
    try {
      await registerSchema(client, collection, schema);
      declared.add(collection);
    } catch (error) {
      setTimeout(() => {
        void declare(collection, schema, Math.min(delay * 2, 30_000)).catch(() => {});
      }, delay).unref();
      throw error;
    }
  }

  const requireSchema = collection => {
    if (!declared.has(collection)) throw storeUnavailable();
  };
  const list = async (collection, subject) => {
    requireSchema(collection);
    return listRecords(client, collection, forSubject(subject));
  };
  const append = async (collection, data) => {
    requireSchema(collection);
    return appendRecord(client, collection, data);
  };

  return Object.freeze({
    /** Starts declaration of both schemas and reports the result of the first attempt. */
    async ready() {
      if (declared.size === 2) return;
      await (starting ??= Promise.all([
        declare(PROFILE_COLLECTION, PROFILE_SCHEMA),
        declare(FLAGGED_COLLECTION, FLAGGED_SCHEMA),
      ]));
    },

    async get(subject) {
      let latest = null;
      let latestTime = -Infinity;
      for (const record of await list(PROFILE_COLLECTION, subject)) {
        if (!validProfile(record, subject)) continue;
        const time = Date.parse(record.updatedAt);
        if (time < latestTime) continue;
        latest = record;
        latestTime = time;
      }
      return shape(latest, latest?.id);
    },

    async save(subject, value, now = new Date()) {
      const entry = {
        subject,
        contactName: value.contactName ?? "",
        contactPhone: value.contactPhone ?? "",
        bloodType: value.bloodType ?? "",
        note: value.note ?? "",
        updatedAt: now.toISOString(),
      };
      const record = await append(PROFILE_COLLECTION, entry);
      return shape(entry, record?.id);
    },

    /** Access-log lines the person marked "I do not recognise this". Only the line's id is kept, never what it was about. */
    flags: Object.freeze({
      async list(subject) {
        const marks = new Map();
        for (const record of await list(FLAGGED_COLLECTION, subject)) {
          if (validFlag(record, subject)) marks.set(record.entryId, record.flagged);
        }
        return new Set([...marks].filter(([, flagged]) => flagged).map(([entryId]) => entryId));
      },
      async add(subject, entryId, now = new Date()) {
        await append(FLAGGED_COLLECTION, { subject, entryId, flagged: true, at: now.toISOString() });
      },
      async remove(subject, entryId, now = new Date()) {
        await append(FLAGGED_COLLECTION, { subject, entryId, flagged: false, at: now.toISOString() });
      },
    }),
  });
}
