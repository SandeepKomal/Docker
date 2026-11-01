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

// A link that carries an error: #doctor?q=<text>. The page sets the route as the new hash
// (so the error leaves the address bar), puts the error in the search box and runs it.
const { fromLink } = window.DQMatch;
const linked = fromLink("#doctor?q=" + encodeURIComponent("Bind for 0.0.0.0:8080 failed: port is already allocated"));
assert.strictEqual(linked.route, "doctor", "the route is what comes before the ?");
assert.strictEqual(top(linked.error)[0], "port-allocated", "the linked error is looked up");
assert.deepStrictEqual(fromLink("#fix/port-allocated"), { route: "fix/port-allocated", error: null }, "links without a query keep working");
assert.deepStrictEqual(fromLink("#doctor/x?ref=hub"), { route: "doctor/x", error: null }, "no q, no error");
assert.doesNotThrow(() => fromLink("#doctor?q=%E0%A4%A"));
assert.strictEqual(fromLink("#doctor?q=%E0%A4%A").error, "", "a broken encoding gives an empty box");
const markup = "<img src=x onerror=alert(1)>";
assert.strictEqual(fromLink("#doctor?q=" + encodeURIComponent(markup)).error, markup, "markup comes back as plain text");
assert.deepStrictEqual(search(markup).strong, []);
assert.strictEqual(fromLink("#doctor?q=" + "a".repeat(5000)).error.length, 4000, "at most 4000 characters");
assert.strictEqual(fromLink("#doctor?q=" + encodeURIComponent("why? a&b")).error, "why? a&b", "? and & inside the error survive");

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log(`doctor search ok: ${right}/${corpus.onTopic.length} pasted errors answered correctly, ${wrongOff}/${corpus.offTopic.length} errors from other tools answered`);
