// Fails when the course (course/) is out of date with the site data, or when a
// link in it points at a file that is not there. Regenerate with: node tools/build-course.js
"use strict";
const fs = require("fs");
const path = require("path");
const { all } = require("../tools/build-course.js");

const root = path.resolve(__dirname, "..");
const problems = [];
const files = all();
for (const [f, text] of Object.entries(files)) {
  const disk = path.join(root, f);
  if (!fs.existsSync(disk) || fs.readFileSync(disk, "utf8") !== text) problems.push(`${f} is out of date: run node tools/build-course.js`);
  const prose = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  for (const [, target] of prose.matchAll(/\]\(((?!https?:|#)[^)#]+)(#[^)]*)?\)/g)) {
    if (!fs.existsSync(path.join(path.dirname(disk), decodeURIComponent(target)))) problems.push(`${f}: broken link ${target}`);
  }
  for (const [, anchor] of text.matchAll(/\]\(\.\.\/errors\.md#([^)]+)\)/g)) {
    if (!files["course/errors.md"].includes(`<a id="${anchor}"></a>`)) problems.push(`${f}: no error #${anchor}`);
  }
}
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk(path.join(root, "course"))) if (!files[path.relative(root, f)]) problems.push(`${path.relative(root, f)} is not generated: remove it`);
if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`course ok: ${Object.keys(files).length} files, every link resolves`);
