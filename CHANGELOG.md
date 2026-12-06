<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Changelog

All notable changes to Junctura MyHealth are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow
[Semantic Versioning](https://semver.org/).

## Unreleased

- Align quick-start, consent, access history, and dependency documentation with the release.

## 0.6.0

- Use the shared Junctura Suite version for the component release.
- Include full browser dependency and font license notices in the built application and verify them in the runtime image.

## 0.3.1

- Document consent and identity requirements, and include web font notices and the runtime project license.

### Fixed

- Keep consent details visible when access activity is unavailable, restore the consent page after sign-in, and offer account switching on sign-in failures.
- Keep MyHealth available while record schema registration retries and show when saved marks cannot load.
- Show reasons for emergency access when Junctura provides them.
- Put the profile and patient QR code in the mobile navigation bar.
- Renew consents only after revoking the old grant and clarify remaining permissions.
- Open the full marked access log from the overview and include marks in CSV exports.

## [0.3.0] - 2026-12-04

### Added

- Link saved profiles to their core records using optional Junctura console and app settings.

## [0.2.1] - 2026-12-01

### Changed

- Store the self-declared profile and "not recognised" marks as app records on Junctura DX-OS through
  `@junctura/server-client` (`myhealth_profile`, `myhealth_flagged_access`); remove SQLite, `MYHEALTH_DB`,
  the data directory and the Compose data volume.

## [0.2.0] - 2026-12-01

### Added

- **Mark a look you do not recognise** on Who has looked: a button on each look, a "Đã đánh dấu" label, a hint to
  revoke that place's consent (link to Consents) and a way to take the mark back. The Overview reminds how many looks
  are marked. Marks are kept in the local SQLite per patient (only the log line's id), never sent to the place or to
  Junctura. New `POST/DELETE /api/access/:id/flag`; only lines of the patient's own log can be marked.
- **Pause everything** on Consents: one button revokes every active consent after a single confirmation that says how
  many consents and places it covers. A partial failure is reported ("revoked 2, 1 left") and can be retried.
- **Renew** a consent that ends within 14 days: grants it again for 90 days, then revokes the old one. If granting fails
  the old consent is left untouched.
- **Quick bundles** ("Visit the hospital", "Buy medicine", "Insurance claim"): the person reviews each item and picks a
  duration; items already allowed are skipped. Matching uses the application id, so a place whose name is longer than
  the option name ("Bệnh viện Đà Nẵng") is recognised.
- **This month in plain sentences** on the Overview: looks and places this calendar month (Vietnam time), the place
  that looked most, comparison with last month, blocked and emergency looks, consents given and revoked. Composed by
  fixed rules from the access log (no model) and never says what was read. `/api/overview` returns it as `month`.
- **Download the access log** as a CSV file (Who has looked): exactly the rows on screen, Vietnam time, with a byte
  order mark for Excel, spreadsheet formulas defused. It holds who, when, kind of data, purpose and outcome, never the
  content that was read.

### Changed

- Redesigned the interface: Overview shows places allowed, a 14-day activity chart with a text alternative and the
  latest looks; Consents groups by place and suggests places not yet allowed; Who has looked is grouped by day with a
  stat strip; Emergency explains the three steps. `/api/overview` now also returns `places`, `daily` and `recent`.
- Target Junctura DX-OS 0.3.0: use `accessId`, merged application access events and `exceptionalAccess` from
  `/v1/me/data-access`, show recipient-unit consents, send the required consent `Idempotency-Key`, and pass
  Junctura's 4xx error codes through.

### Notes

- Requires Junctura DX-OS 0.3.0.
- 0.1.0 was never released or tagged; 0.2.0 is the first published version.

## 0.1.0 - 2026-11-20

### Added

- **Sign-in** with a Junctura account (OpenID Connect, PKCE). Only accounts with the `patient` role of this
  application get in; staff accounts and unknown roles are refused with 403.
- **Consent** screen: grant a place access to one kind of data for stated purposes and a chosen duration
  (30 days to 1 year), see what is allowed and the history, revoke with confirmation. Backed by Junctura's
  `/v1/me/consents`; MyHealth forwards the patient's own token, so a patient can only ever see and change their own.
- **Who has looked**: the access log from `/v1/me/data-access`, filtered by period and by place, with blocked
  attempts shown as blocked.
- **Emergency**: break-glass accesses to the patient's data with their review state.
- **Overview**: counts and plain sentences (places allowed, looks in the last 30 days, emergencies waiting for
  review, consents about to expire), composed by fixed rules.
- **My information**: self-declared emergency contact, blood type and a note (SQLite), and the patient code as a QR
  for a clinic to find the right record.
- Phone-first interface on `@junctura/health-ui` (large text by default, bottom navigation, light and dark).
- Server and web tests, `npm run check` and `npm run check:reuse`, GitHub Actions, Dockerfile and `compose.yaml`,
  release workflow that publishes `junctura-myhealth-X.Y.Z.tar.gz`.
- Project policies: `SECURITY.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `THIRD-PARTY.md`.
