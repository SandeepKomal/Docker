// Writes this repository's course as Markdown, from the same data its site uses (site/data.js), so the
// repository reads as a course on GitHub too: course/ holds a study guide, one lesson per level, every
// error the site explains and a cheat sheet. tests/check_course.js fails when they are out of date.
// Run with: node tools/build-course.js
"use strict";
const fs = require("fs");
const { execFileSync } = require("child_process");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const NAME = "Docker", SELF = "tools/build-course.js", WORKFLOWS = false;

const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const slug = (s) => String(s).toLowerCase().replace(/`/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const cell = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
const fence = (lines, lang = "bash") => (lines.length ? `\`\`\`${lang}\n${lines.join("\n")}\n\`\`\`\n` : "");
const link = (p) => p.split("/").map(encodeURIComponent).join("/");
// A lab line written as an instruction, not a command.
const sentence = (s) => /^[A-Z]/.test(s) && /[.!?)]$/.test(s.trim()) && / /.test(s);

// --- the reference library: every file a learner can read, run or copy, with a line on what it is ---
const META = /^(LICENSE|PRIVACY\.md|SECURITY\.md|CONTRIBUTING\.md|CODE_OF_CONDUCT\.md|CHANGELOG\.md|README\.md|\.gitignore|\.secretsallow|\.piiallow|\.gitleaks\.toml)$/;
const SKIP_DIRS = /^(\.git|node_modules|site|tests|site-tests|course|tools|\.devcontainer)$/;
const MEDIA = /\.(png|jpe?g|gif|svg|ico|webp|pdf)$/i;
const KINDS = [[/\.md$/i, "Guides and notes"], [/(^|\/)Dockerfile|\.dockerfile$/i, "Dockerfiles"], [/\.sh$/, "Shell scripts"], [/\.py$/, "Python scripts"],
  [/\.(tf|tfvars)$/, "Terraform"], [/^\.github\/workflows\//, "GitHub Actions workflows"], [/\.ya?ml$/i, "YAML"], [/.*/, "Other files"]];
function libraryFiles(dir) {
  const tracked = execFileSync("git", ["ls-files", "-z"], { cwd: dir, encoding: "utf8" }).split("\0").filter(Boolean);
  return tracked.filter((f) => {
    const parts = f.split("/"), name = parts[parts.length - 1];
    if (parts.length > 1 && SKIP_DIRS.test(parts[0])) return false;
    if (parts[0] === ".github") return WORKFLOWS && parts[1] === "workflows";
    return !(parts.length === 1 && META.test(name)) && !MEDIA.test(name) && f !== SELF && !/(^|\/)build-[\w-]+\.js$/.test(f);
  }).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}
// One line on what a file is: what its contents show, else its own first heading or comment, else its name.
const KNOWN = { ".dockerignore": "What Docker leaves out of the build context", "package.json": "Node.js package manifest", "requirements.txt": "Python dependencies",
  "requirements.yml": "Ansible collections and roles to install", "ansible.cfg": "Ansible settings", Makefile: "Make targets", ".terraform.lock.hcl": "Terraform provider versions, locked" };
// Titles that say nothing on their own ("Explanation") get their folder's name in front.
function describe(file, text) {
  const d = describeFile(file, text), dir = path.dirname(file);
  return /^(explanation|installation|readme|notes?|overview)$/i.test(d) && dir !== "." ? `${path.basename(dir)}: ${d.toLowerCase()}` : d;
}
function describeFile(file, text) {
  const base = path.basename(file);
  if (KNOWN[base]) return KNOWN[base];
  const tidy = (s) => s.replace(/[*`]/g, "").replace(/[#=*-]{3,}/g, "").replace(/\s+/g, " ").trim().replace(/[.:]$/, "").slice(0, 140);
  const prose = (s) => (s && /^[A-Z0-9]/.test(s) && !/[{}();<>]|-->|\s--?\w/.test(s) ? s : "");
  const named = () => { const n = base.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim(); return n.charAt(0).toUpperCase() + n.slice(1); };
  const from = [...text.matchAll(/^FROM\s+(\S+)/gim)].map((m) => m[1]);
  if (from.length && !/\.(md|ya?ml|sh|py)$/i.test(file)) return `Dockerfile, from \`${from.join("` then `")}\``;
  if (/\.ya?ml$/i.test(file)) {
    const kinds = [...new Set([...text.matchAll(/^kind:\s*(\w+)/gm)].map((m) => m[1]))];
    if (kinds.length) return `Kubernetes ${kinds.join(", ")}`;
    if (/^services:/m.test(text)) return `Docker Compose: ${[...text.matchAll(/^ {2}([\w.-]+):\s*$/gm)].map((m) => m[1]).slice(0, 6).join(", ")}`;
    if (/^on:/m.test(text) && /^jobs:/m.test(text)) { const n = /^name:\s*(.+)$/m.exec(text); return `Workflow${n ? `: ${tidy(n[1].replace(/["']/g, ""))}` : ""}`; }
    const play = /^- (?:name:\s*(.+)|hosts:)/m.exec(text);
    if (play) return `Ansible playbook${play[1] ? `: ${tidy(play[1].replace(/["']/g, ""))}` : ""}`;
  }
  if (/\.tf$/.test(file)) {
    const r = [...new Set([...text.matchAll(/^(?:resource|data|module)\s+"([\w-]+)"/gm)].map((m) => m[1]))];
    if (r.length) return `Terraform: ${r.slice(0, 5).join(", ")}${r.length > 5 ? " and more" : ""}`;
    if (/^variable\s/m.test(text)) return "Terraform input variables";
    if (/^output\s/m.test(text)) return "Terraform outputs";
  }
  if (/^\[[\w:-]+\]/m.test(text) && /inventory|hosts/i.test(file)) return "Ansible inventory";
  if (/\.md$/i.test(file)) { const h = /^#{1,3}\s+(.+)$/m.exec(text); const t = h && prose(tidy(h[1])); if (t) return t; }
  const doc = /^(?:#!.*\n)?(?:#.*\n)*\s*(?:"""|''')\s*(\S[^\n]*)/.exec(text);
  const docLine = doc && prose(tidy(doc[1].replace(/"""|'''/g, "")));
  if (/\.py$/.test(file) && docLine) return docLine;
  const comment = text.split("\n").slice(0, 12).map((l) => l.trim())
    .map((l) => (/^(#|\/\/)\s*[A-Za-z]/.test(l) && !/^#!|^#\s*(-\*-|shellcheck|syntax|cloud-config|vim?:|noqa|author|version|date|copyright|license)\b/i.test(l) ? prose(tidy(l.replace(/^(#|\/\/)\s*/, ""))) : ""))
    .find((l) => l.length > 12);
  return comment || named();
}
function library(dir, name) {
  const lib = libraryFiles(dir);
  const groups = KINDS.map(([re, label]) => [label, lib.filter((f) => KINDS.find(([r]) => r.test(f))[1] === label)]).filter(([, fs2]) => fs2.length);
  const row = (f) => { const text = fs.readFileSync(path.join(dir, f), "utf8"); return `| [\`${cell(f)}\`](../${link(f)}) | ${cell(text.includes("\0") ? "" : describe(f, text))} |`; };
  return { count: lib.length, text: [`# ${name}: every file in this repository`, "",
    `${lib.length} files to read, run and copy, by kind. Each line says what the file is; open it for the details.`, "",
    ...groups.map(([k, fs2]) => `- [${k}](#${slug(k)}) (${fs2.length})`), "",
    ...groups.flatMap(([k, fs2]) => [`## ${k}`, "", "| File | What it is |", "| --- | --- |", ...fs2.map(row), ""]),
  ].join("\n") };
}

function load(dir) {
  global.window = {};
  const file = path.join(dir, "site", "data.js");
  delete require.cache[require.resolve(file)];
  require(file);
  return global.window.TRACK;
}

function build() {
  const dir = ROOT, name = NAME, track = "docker";
  const T = load(dir);
  const exists = (p) => fs.existsSync(path.join(dir, p));
  // A reference by file name alone (such as gitleaks.yml) is found where it lives in the track.
  const walk = (d) => fs.readdirSync(path.join(dir, d), { withFileTypes: true }).flatMap((e) => (/^(site|tests|site-tests|course|node_modules)$/.test(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const all = walk(".");
  const locate = (p) => (exists(p) ? p : all.filter((f) => f.endsWith(`/${p}`) || f === p).length === 1 ? all.find((f) => f.endsWith(`/${p}`) || f === p) : null);
  const play = (id) => `[${id}](${T.site}#play/${id})`;
  const levels = T.levels;
  const lessonFile = (lv) => `${lv.id}-${slug(lv.slug ? lv.slug.replace(/^\d+-/, "") : lv.title)}.md`;
  const errors = T.doctor?.length ? T.doctor : T.problems || [];
  const groups = T.doctorGroups || T.problemGroups || null;
  const titleOf = (e) => e.title || e.status || list(e.error || e.errors)[0].split("\n")[0];
  const files = {};

  // --- one lesson per level ---------------------------------------------------------------------
  levels.forEach((lv, i) => {
    const out = [`# Lesson ${lv.id} · ${lv.title}`, "", `**Stage:** ${lv.stage} · **Topic:** ${lv.topic}`, ""];
    if (lv.slug && exists(`labs/${lv.slug}/README.md`)) {
      out.push(`This lesson is a hands-on lab. Open **[labs/${lv.slug}](../../labs/${lv.slug}/README.md)**: it has the story, the mission, field notes, hints and a solution.`, "");
    }
    const learn = list(lv.learn);
    if (learn.length) out.push("## What you will learn", "", ...learn.map((l) => `- ${l}`), "");

    const lab = lv.lab, steps = [], cmds = [];
    const scenarios = [...list(lv.practise), ...list(lv.scenarios)];
    if (track === "terraform") scenarios.push(...list(lab));
    else if (lab && typeof lab === "object" && !Array.isArray(lab)) { steps.push(lab.text); cmds.push(...list(lab.cmds)); }
    else for (const l of list(lab)) (sentence(l) ? steps : cmds).push(l);
    cmds.push(...list(lv.cmds), ...list(lv.cmd));
    if (steps.length || cmds.length) {
      out.push("## Lab", "", "Do this on a practice machine or a throwaway account, never on production.", "");
      if (steps.length) out.push(...steps.map((s, k) => `${k + 1}. ${s}`), "");
      if (cmds.length) out.push(fence(cmds));
    }

    const refs = [...list(lv.docs), ...list(lv.refs), ...list(lv.files), ...list(lv.scripts), ...list(lv.workflows), ...list(lv.example)].filter((p, k, a) => a.indexOf(p) === k);
    // Files the lab itself uses count as references too.
    const named = [...steps, ...cmds].join(" ").match(/[\w./-]+\.(?:py|sh|ya?ml|md|tf|json|ini|cfg|txt)\b/g) || [];
    const found = [...new Set([...refs, ...named].map(locate).filter(Boolean))];
    if (found.length) out.push("## Reference in this repository", "", ...found.map((p) => `- [\`${p}\`](../../${link(p)})`), "");
    if (scenarios.length) out.push("## Practise it in your browser", "", `Real incidents to fix in the ${name} playground, no install: ${[...new Set(scenarios)].map(play).join(", ")}.`, "");

    const mine = errors.filter((e) => e.level === lv.id);
    if (mine.length) out.push("## Errors you may meet", "", ...mine.map((e) => `- [${titleOf(e)}](../errors.md#${e.id})`), "");

    const prev = levels[i - 1], next = levels[i + 1];
    out.push("---", "", [prev && `← [Lesson ${prev.id}](${lessonFile(prev)})`, "[Course home](../README.md)", next && `[Lesson ${next.id}](${lessonFile(next)}) →`].filter(Boolean).join(" · "), "");
    files[`lessons/${lessonFile(lv)}`] = out.join("\n");
  });

  // --- every error, grouped -------------------------------------------------------------------------
  const byId = Object.fromEntries(errors.map((e) => [e.id, e]));
  const sections = groups
    ? groups.map(([g, ids]) => [g, ids.map((id) => byId[id]).filter(Boolean)])
    : [...new Set(errors.map((e) => e.group || "Errors"))].map((g) => [g, errors.filter((e) => (e.group || "Errors") === g)]);
  const placed = new Set(sections.flatMap(([, es]) => es.map((e) => e.id)));
  const rest = errors.filter((e) => !placed.has(e.id));
  if (rest.length) sections.push(["More errors", rest]);
  const err = [`# ${name}: every error explained`, "", `${errors.length} error messages: what each one means, how to confirm the cause and how to fix it. Search this page for the words in your error.`, ""];
  for (const [g, es] of sections) err.push(`- [${g}](#${slug(g)}) (${es.length})`);
  err.push("");
  for (const [g, es] of sections) {
    err.push(`## ${g}`, "");
    for (const e of es) {
      err.push(`<a id="${e.id}"></a>`, "", `### ${titleOf(e)}`, "", fence(list(e.error || e.errors), "text"));
      if (e.symptom) err.push(`**What you see:** ${e.symptom}`, "");
      err.push(`**What it means:** ${e.meaning}`, "");
      list(e.causes).forEach((c, k) => {
        err.push(`**Cause ${k + 1}:** ${c.why}`, "");
        if (list(c.check).length) err.push("Check:", "", fence(list(c.check)));
        if (c.fix) err.push(`Fix: ${c.fix}`, "");
      });
      const prevent = list(e.prevent);
      if (prevent.length) err.push("**Prevent it:**", "", ...prevent.map((p) => `- ${p}`), "");
      const sc = [...list(e.scenarios), ...list(e.practise)];
      if (sc.length) err.push(`Practise: ${sc.map(play).join(", ")}`, "");
    }
  }
  files["errors.md"] = err.join("\n");

  // --- cheat sheet ----------------------------------------------------------------------------------
  const cheats = list(T.cheats);
  const cg = [...new Set(cheats.map((c) => c[2]))];
  files["cheat-sheet.md"] = [`# ${name} cheat sheet`, "", "The commands you will use most, grouped by task.", "",
    ...cg.flatMap((g) => [`## ${g}`, "", "| Command | What it does |", "| --- | --- |", ...cheats.filter((c) => c[2] === g).map((c) => `| \`${cell(c[0])}\` | ${cell(c[1])} |`), ""])].join("\n");

  // --- the script library (Python and Bash) and the security workflows (DevSecOps) ---------------------
  const scripts = list(T.scripts).filter((x) => x && typeof x === "object");
  if (scripts.length) {
    files["scripts.md"] = [`# ${name}: the script library`, "", `${scripts.length} ready-to-use scripts in this repository: what each does, how to run it and what it prints.`, "",
      ...scripts.flatMap((x) => {
        const p = locate(x.path || x.file) || x.path || x.file;
        return [`## ${x.title || p}`, "", `[\`${p}\`](../${link(p)})${x.group ? ` · ${x.group}` : ""}`, "", x.what, "", fence(list(x.usage)),
          ...(x.sample ? ["Prints, for example:", "", fence(list(x.sample).flatMap((l) => l.split("\n")), "text")] : []), ...(x.exit ? [`**Exit status:** ${x.exit}`, ""] : [])];
      })].join("\n");
  }
  if (T.workflows && !Array.isArray(T.workflows)) {
    const wf = Object.entries(T.workflows);
    files["workflows.md"] = [`# ${name}: the security workflows`, "", `${wf.length} GitHub Actions workflows in this repository, each one a check you can copy into your own.`, "", "| Workflow | What it checks |", "| --- | --- |",
      ...wf.map(([f, what]) => { const p = locate(f); return `| ${p ? `[\`${f}\`](../${link(p)})` : `\`${f}\``} | ${cell(what)} |`; }), ""].join("\n");
  }

  const lib = library(dir, name);
  files["library.md"] = lib.text;

  // --- the study guide --------------------------------------------------------------------------------
  const stages = [...new Set(levels.map((l) => l.stage))];
  files["README.md"] = [
    `# ${name}: the course`, "",
    `Welcome. This folder is the ${name} course written out so you can follow it right here on GitHub: ${levels.length} lessons from the first step to production, ${errors.length} real error messages explained, and a cheat sheet. The same lessons are on [the learning site](${T.site}), with a playground to practise in.`, "",
    "## How to study", "",
    "1. **Read the lesson.** Each one says what you will learn and points to the reference files in this repository.",
    "2. **Do the lab** on a practice machine or a throwaway account. Type every command yourself; reading is not enough.",
    `3. **Practise the incidents** in the [${name} playground](${T.site}): real problems, real error messages, nothing to install.`,
    "4. **When something breaks**, find your error in [errors.md](errors.md): what it means, how to confirm it and how to fix it.",
    "5. **Keep [the cheat sheet](cheat-sheet.md) open** while you work, until you no longer need it.", "",
    "Go in order: each lesson assumes the ones before it.", "",
    ...stages.flatMap((st) => [`## ${st}`, "", ...(T.stageNotes?.[st] ? [T.stageNotes[st], ""] : []), "| Lesson | Topic |", "| --- | --- |",
      ...levels.filter((l) => l.stage === st).map((l) => `| [${l.id} · ${cell(l.title)}](lessons/${lessonFile(l)}) | ${cell(l.topic)} |`), ""]),
    "## Also in this folder", "", `- [library.md](library.md): every file in this repository and what it is (${lib.count})`, `- [errors.md](errors.md): every error explained (${errors.length})`, `- [cheat-sheet.md](cheat-sheet.md): ${cheats.length} commands`,
    ...(files["scripts.md"] ? [`- [scripts.md](scripts.md): the script library (${scripts.length} scripts)`] : []),
    ...(files["workflows.md"] ? [`- [workflows.md](workflows.md): the security workflows (${Object.keys(T.workflows).length})`] : []), "",
    "_These pages are generated from the site's data (`site/data.js`) by `tools/build-course.js`, so the course and the site always agree._", "",
  ].join("\n");
  return files;
}

// The course: { "course/<file>": text }.
const all = () => Object.fromEntries(Object.entries(build()).map(([f, text]) => [`course/${f}`, text]));

if (require.main === module) {
  fs.rmSync(path.join(ROOT, "course"), { recursive: true, force: true });
  const files = all();
  for (const [f, text] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), text); }
  console.log(`wrote ${Object.keys(files).length} course files`);
}
module.exports = { all };
