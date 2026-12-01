// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
// Layer 3 apps keep no business data locally: records live on Junctura DX-OS. This guard scans
// the runtime server code and fails on SQLite or host-file writes. Tests are outside its scope.
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../server/", import.meta.url));
const rules = [
  {
    rule: "sqlite",
    pattern: /\bnode:sqlite\b|\bDatabaseSync\b|\bbetter-sqlite3\b/,
    message: "SQLite is not allowed; business records belong on Junctura DX-OS through @junctura/server-client",
  },
  {
    rule: "file-write",
    pattern: /\b(?:writeFile|writeFileSync|appendFile|appendFileSync|createWriteStream)\b/,
    message: "host file writes are not allowed; business records belong on Junctura DX-OS through @junctura/server-client",
  },
];

function runtimeFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...runtimeFiles(path));
    } else if (/\.(?:[mc]?js|jsx|ts|tsx)$/.test(entry.name) && !/\.(?:test|spec)\./.test(entry.name)) {
      files.push(path);
    }
  }
  return files;
}

const violations = [];
for (const file of runtimeFiles(root)) {
  const lines = readFileSync(file, "utf8").split(/\r\n|\n|\r/);
  for (const [index, line] of lines.entries()) {
    for (const { rule, pattern, message } of rules) {
      if (pattern.test(line)) violations.push(`${relative(process.cwd(), file)}:${index + 1}: ${rule}: ${message}`);
    }
  }
}

if (violations.length > 0) {
  for (const violation of violations) console.log(violation);
  console.log(`Storage check failed: ${violations.length} violation(s)`);
  process.exit(1);
}
console.log(`Storage check passed: ${runtimeFiles(root).length} runtime files scanned`);
