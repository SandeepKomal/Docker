// Checks the troubleshooting search against real pasted errors (tests/doctor_corpus.json):
// every Docker error gets its own entry as the answer, and errors from other tools
// (a MySQL "Access denied", an ssh "Connection refused") get no answer at all.
// Run with: node tests/check_doctor_search.js
"use strict";
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const root = path.resolve(__dirname, "..");
global.window = {};
require(path.join(root, "site/data.js"));
require(path.join(root, "site/doctor-match.js"));
const Q = window.TRACK;
const search = window.DQMatch.create(Q.doctor);
const corpus = JSON.parse(fs.readFileSync(path.join(__dirname, "doctor_corpus.json"), "utf8"));
const ids = new Set(Q.doctor.map((d) => d.id));
const top = (q) => search(q).strong.map((i) => Q.doctor[i].id);

assert.ok(corpus.onTopic.length >= 40 && corpus.offTopic.length >= 15, "corpus size");
const failures = [];
let right = 0;
for (const c of corpus.onTopic) {
  assert.ok(c.expect === null || ids.has(c.expect), `corpus names a missing entry: ${c.expect}`);
  const got = top(c.q);
  if ((got[0] || null) === c.expect) right++;
  else failures.push(`on-topic: expected ${c.expect}, got ${got.join(", ") || "no answer"}\n    ${c.q.split("\n").pop().slice(0, 120)}`);
}
let wrongOff = 0;
for (const c of corpus.offTopic) {
  const got = top(c.q);
  if (got.length) { wrongOff++; failures.push(`off-topic (${c.why}) was answered with ${got.join(", ")}`); }
}
// Every entry is reached by at least one real-world paste.
const covered = new Set(corpus.onTopic.map((c) => c.expect));
for (const d of Q.doctor) {
  assert.ok(d.match && d.match.length && d.match.every((re) => re instanceof RegExp), `doctor ${d.id}: match patterns`);
  if (!covered.has(d.id)) failures.push(`no corpus case for ${d.id}`);
}
// Related suggestions must share distinctive words, never only "error", "denied" or "access".
assert.deepStrictEqual(search("error access denied failed").related, [], "common words alone suggest nothing");
assert.deepStrictEqual(search("").strong, [], "an empty search answers nothing");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`doctor search ok: ${right}/${corpus.onTopic.length} pasted errors answered correctly, ${wrongOff}/${corpus.offTopic.length} errors from other tools answered`);
