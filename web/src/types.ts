// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0

export interface PublicConfig {
  issuer: string;
  clientId: string;
  provenance: { consoleUrl: string; ownerAppId: string } | null;
}
export interface Me { username: string; displayName: string; role: string; patientCode: string | null }

export interface Purpose { value: string; label: string }

/** One thing a patient can allow: a place (consumer) reading one kind of data for stated purposes. */
export interface ConsentOption {
  id: string; consumerAppId: string; consumerName: string; capabilityId: string; capabilitySlug: string;
  shares: string; fromName: string; purposes: Purpose[]; emergencyAccess: boolean;
}

export type ConsentState = "active" | "expired" | "revoked";
export interface Consent {
  id: string; who: string; whoAppId?: string; recipientUnit?: string | null; what: string; capabilityId: string; purposes: Purpose[];
  createdAt: string; expiresAt: string; revokedAt: string | null; state: ConsentState;
}

export type Outcome = "done" | "pending" | "blocked" | "unknown";
export type Review = "pending" | "justified" | "unjustified" | null;
export interface AccessEntry {
  id: string; at: string; who: string; whoAppId?: string; provider: string | null; what: string;
  purpose: string; purposeLabel: string; outcome: Outcome; emergency: boolean; review: Review; flagged?: boolean;
}

export interface DayCount { date: string; count: number; blocked: number }
/** Active consents given to one place. */
export interface Place { who: string; whoAppId?: string; recipientUnit?: string | null; consents: Consent[] }

/** What happened to the patient's data this month, as plain sentences. */
export interface MonthSummary {
  month: string; label: string; looks: number; places: number; previousLooks: number; blocked: number; emergency: number; granted: number; revoked: number;
  topPlace: { who: string; count: number } | null; lines: string[];
}

type ConsentOverview = { activeConsents: number; parties: number; expiringSoon: Consent[]; places: Place[]; lines: string[] };

export type Overview = ConsentOverview & ({ accessUnavailable: true } | {
  accessUnavailable?: false;
  accessLast30Days: number; pendingEmergency: number; lastAccess: AccessEntry | null;
  daily: DayCount[]; recent: AccessEntry[]; month: MonthSummary; flagged: number; flagsUnavailable?: boolean;
});

export interface Profile { contactName: string; contactPhone: string; bloodType: string; note: string; updatedAt: string | null; patientCode: string | null; recordId: string | null }
export type ProfileInput = Pick<Profile, "contactName" | "contactPhone" | "bloodType" | "note">;
