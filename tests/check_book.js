// Fails when site/book/ is out of date with book/, or a link in the book or its website leads nowhere.
// Regenerate with: node tools/build-book.js
"use strict";
const fs = require("fs");
const path = require("path");
const { all } = require("../tools/build-book.js");

const root = path.resolve(__dirname, "..");
const problems = [];
const files = all();
for (const [f, text] of Object.entries(files)) {
  const disk = path.join(root, f);
  if (!fs.existsSync(disk) || fs.readFileSync(disk, "utf8") !== text) problems.push(`${f} is out of date: run node tools/build-book.js`);
}

// Relative links in the Markdown, outside code, must point at files that exist.
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const md of walk(path.join(root, "book")).filter((f) => f.endsWith(".md"))) {
  const text = fs.readFileSync(md, "utf8").replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "x");
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    if (!fs.existsSync(path.resolve(path.dirname(md), target.split("#")[0]))) problems.push(`${path.relative(root, md)}: broken link ${target}`);
  }
}

// Links between the website's own pages must resolve; links to GitHub must name a file in this repository.
for (const [f, html] of Object.entries(files)) {
  for (const [, href] of html.matchAll(/href="([^"#]+)/g)) {
    const repo = /^https:\/\/github\.com\/SandeepKomal\/Docker\/blob\/main\/(.+)$/.exec(href);
    if (repo) { if (!fs.existsSync(path.join(root, decodeURIComponent(repo[1])))) problems.push(`${f}: GitHub link to a missing file ${repo[1]}`); continue; }
    if (/^https?:/.test(href)) continue;
    if (!files[path.posix.join(path.posix.dirname(f), href)]) problems.push(`${f}: broken link ${href}`);
  }
  if (/\sstyle="|<script(?![^>]*\ssrc=)/i.test(html)) problems.push(`${f}: inline style or script (the CSP forbids them)`);
}

if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`book ok: ${Object.keys(files).length} files, every link resolves`);
