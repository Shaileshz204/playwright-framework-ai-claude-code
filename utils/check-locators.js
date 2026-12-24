/**
 * utils/check-locators.js — tiny guardrail for the .claude rules.
 * Fails if a spec or page object uses a banned pattern:
 *  - text= / :text() selectors (use getByRole / getByText instead)
 *  - page.waitForTimeout (use web-first assertions / expect polling)
 *  - hard-coded passwords in specs
 * Run: npm run lint:locators
 */
const fs = require('node:fs');
const path = require('node:path');

const banned = [
  { pattern: /text=|":text\(|:text\(/, label: 'text= / :text() selector — use getByRole/getByText' },
  { pattern: /waitForTimeout\(/, label: 'waitForTimeout — use web-first assertions' },
  { pattern: /secret_sauce/, label: 'hard-coded password — use config/env.ts' },
];

let failures = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!['node_modules', 'dist'].includes(entry.name)) walk(full); continue; }
    if (!/\.(ts|js)$/.test(entry.name)) continue;
    const src = fs.readFileSync(full, 'utf8');
    for (const { pattern, label } of banned) {
      if (pattern.test(src)) { console.error(`FAIL ${full}: ${label}`); failures++; }
    }
  }
}
for (const dir of ['pages', 'tests', 'fixtures', 'api']) walk(dir);
if (failures) { console.error(`${failures} banned pattern(s) found.`); process.exit(1); }
console.log('Locator guardrail passed: no banned patterns.');
