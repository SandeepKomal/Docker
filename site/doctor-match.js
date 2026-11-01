// Matches a pasted error to a troubleshooting entry, offline. An entry is the answer
// only when the paste contains one of its own error lines or codes (its `match`
// patterns); shared common words are never enough. tests/check_doctor_search.js
// drives it under Node with a corpus of real errors.
"use strict";

(function (root) {
  // Pasted text: one line, lower case, plain quotes, no colour codes.
  const clean = (s) => String(s || "")
    .replace(/\x1b\[[0-9;]*[A-Za-z]/g, " ") // eslint-disable-line no-control-regex
    .replace(/[‘’]/g, "'").replace(/[“”]/g, "\"")
    .replace(/\s+/g, " ").trim().toLowerCase();

  // Words that say nothing about which problem it is: log levels and prefixes,
  // and words almost every error shares.
  const GENERIC = new Set(("the a an to of and or in on at for is it by with from as be was are has have had this that " +
    "not no can't cannot could unable failed fail failure error errors err warn warning info debug trace critical fatal " +
    "main __main__ denied access user users connection connect connecting connected refused timeout timed out found " +
    "permission permissions file directory such operation operational process exit code status response unknown while " +
    "trying after before when then see help run running more information docker daemon container containers image images " +
    "server host service my why does do get got still every using use used try again but all yes true false can will " +
    "com org net http https www example internal remote read bash command system logs details version required current " +
    "following object url configuration config missing").split(" "));
  // Timestamps, ids, paths, numbers and quoted names change from paste to paste.
  const NOISE = [
    /\b\d{4}[-/]\d{2}[-/]\d{2}[t ]?\d{0,2}:?\d{0,2}:?\d{0,2}(\.\d+)?z?/g,
    /\b\d{1,2}:\d{2}:\d{2}(\.\d+)?\b/g,
    /\b[0-9a-f]{12,}\b/g,
    /(^| )(\/[\w.@%-]+)+/g,
    /'[^']*'|"[^"]*"/g,
    /\b\d+\b/g
  ];
  function words(s) {
    let t = clean(s);
    for (const re of NOISE) t = t.replace(re, " ");
    return [...new Set(t.split(/[^a-z0-9_]+/).filter((w) => w.length > 2 && !GENERIC.has(w) && !/^\d+$/.test(w)))];
  }

  function create(doctor) {
    const vocab = doctor.map((d) => new Set(words([d.status, d.error, d.meaning, ...d.causes.map((c) => c.why)].join(" "))));
    const df = new Map();
    for (const set of vocab) for (const w of set) df.set(w, (df.get(w) || 0) + 1);
    const weight = (w) => Math.log((doctor.length + 1) / df.get(w));

    // strong: entries whose own error line or code is in the paste, best first.
    // related: when nothing is strong, entries that share at least two distinctive words.
    return function search(query) {
      const text = clean(query);
      const strong = [];
      if (text) {
        doctor.forEach((d, i) => {
          if ((d.unless || []).some((re) => re.test(text))) return;
          let score = 0;
          for (const re of d.match || []) {
            const m = text.match(re);
            if (m) score += m[0].length;
          }
          if (score) strong.push([score, i]);
        });
      }
      strong.sort((x, y) => y[0] - x[0]);
      let related = [];
      const want = words(query);
      if (!strong.length && want.length) {
        related = vocab.map((set, i) => {
          const shared = want.filter((w) => set.has(w));
          return [shared.length, shared.reduce((n, w) => n + weight(w), 0), i];
        }).filter(([n, w]) => n >= 2 && w >= 3).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([, , i]) => i);
      }
      return { strong: strong.map(([, i]) => i), related, words: want };
    };
  }

  // A link can carry an error to look up: #doctor?q=port%20is%20already%20allocated.
  // Returns the route before the "?" and the error, decoded and cut to 4000 characters:
  // null when the link carries none, "" when its encoding is broken.
  function fromLink(hash) {
    const link = String(hash).replace(/^#/, "");
    const at = link.indexOf("?");
    if (at < 0) return { route: link, error: null };
    const q = /(?:^|&)q=([^&]*)/.exec(link.slice(at + 1));
    let error = null;
    if (q) try { error = decodeURIComponent(q[1]).slice(0, 4000); } catch { error = ""; }
    return { route: link.slice(0, at), error };
  }

  root.DQMatch = { create, clean, words, fromLink };
})(typeof window !== "undefined" ? window : globalThis);
