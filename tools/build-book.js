// Writes the book (book/**/*.md) as a small static website in site/book/, with no dependencies.
// The Markdown is the book's own, simple subset: headings, paragraphs, lists, tables, code,
// quotes and <details> questions. Run with: node tools/build-book.js
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const BOOK = path.join(ROOT, "book");
const OUT = path.join(ROOT, "site", "book");
const REPO = "https://github.com/SandeepKomal/Docker/blob/main";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const pageOf = (md) => md.replace(/(^|\/)README\.md$/, "$1index.html").replace(/\.md$/, ".html");

// Every page, in reading order: the contents, the chapters, then the reference.
const chapters = fs.readdirSync(BOOK).filter((d) => /^\d\d-/.test(d)).sort().map((d) => `${d}/README.md`);
const reference = ["commands", "dockerfile", "compose", "glossary"].map((r) => `reference/${r}.md`);
const pages = ["README.md", ...chapters, ...reference];
const titleOf = (md) => /^# (.+)$/m.exec(fs.readFileSync(path.join(BOOK, md), "utf8"))[1];

// A link in the Markdown of `from`: book pages become site pages; anything else opens on GitHub.
function href(target, from) {
  if (/^(https?:|mailto:|#)/.test(target)) return target;
  const [file, hash] = target.split("#");
  const abs = path.posix.normalize(path.posix.join(path.posix.dirname(from), file));
  if (pages.includes(abs)) return path.posix.relative(path.posix.dirname(pageOf(from)), pageOf(abs)) + (hash ? `#${hash}` : "");
  const repoPath = abs.startsWith("../") ? abs.slice(3) : `book/${abs}`;
  return `${REPO}/${repoPath.split("/").map(encodeURIComponent).join("/")}${hash ? `#${hash}` : ""}`;
}

// Inline Markdown: links (whose text may hold code), code, <urls> and bold; everything else is escaped.
function inline(text, from) {
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|<(https?:[^>\s]+)>|\*\*([^*]+)\*\*/g;
  let out = "", last = 0, m;
  while ((m = re.exec(text))) {
    out += esc(text.slice(last, m.index));
    if (m[1]) out += `<a href="${esc(href(m[2], from))}">${inline(m[1], from)}</a>`;
    else if (m[3]) out += `<code>${esc(m[3])}</code>`;
    else if (m[4]) out += `<a href="${esc(m[4])}">${esc(m[4])}</a>`;
    else out += `<strong>${inline(m[5], from)}</strong>`;
    last = re.lastIndex;
  }
  return out + esc(text.slice(last));
}

const slug = (s) => s.toLowerCase().replace(/<[^>]+>|`/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Block-level Markdown to HTML.
function blocks(md, from) {
  const lines = md.replace(/\r/g, "").split("\n");
  const out = [];
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const fence = /^```(\w*)/.exec(line);
    if (fence) {
      const code = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]);
      i++;
      out.push(`<pre class="code${fence[1] ? ` lang-${fence[1]}` : ""}"><code>${esc(code.join("\n"))}</code></pre>`);
      continue;
    }
    const h = /^(#{1,3}) (.+)$/.exec(line);
    if (h) { const n = h[1].length; out.push(`<h${n} id="${slug(h[2])}">${inline(h[2], from)}</h${n}>`); i++; continue; }
    if (/^<details><summary>/.test(line)) {
      const summary = /<summary>(.*)<\/summary>/.exec(line)[1];
      const body = [];
      for (i++; i < lines.length && !/^<\/details>/.test(lines[i]); i++) body.push(lines[i]);
      i++;
      out.push(`<details><summary>${inline(summary.replace(/<\/?code>/g, "`"), from)}</summary>${blocks(body.join("\n"), from)}</details>`);
      continue;
    }
    if (/^\|/.test(line)) {
      const rows = [];
      for (; i < lines.length && /^\|/.test(lines[i]); i++) rows.push(lines[i]);
      const cells = (r) => r.slice(1, -1).split(/(?<!\\)\|/).map((c) => inline(c.trim().replace(/\\\|/g, "|"), from));
      const [head, , ...body] = rows;
      out.push(`<div class="table"><table><thead><tr>${cells(head).map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${cells(r).map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
      continue;
    }
    if (/^> /.test(line)) {
      const q = [];
      for (; i < lines.length && /^> ?/.test(lines[i]); i++) q.push(lines[i].replace(/^> ?/, ""));
      out.push(`<blockquote>${blocks(q.join("\n"), from)}</blockquote>`);
      continue;
    }
    const item = /^(\d+\.|-) /;
    if (item.test(line)) {
      const ordered = /^\d/.test(line), items = [];
      while (i < lines.length && (item.test(lines[i]) || /^ {2,}\S/.test(lines[i]) || (!lines[i].trim() && /^ {2,}\S/.test(lines[i + 1] || "")))) {
        if (item.test(lines[i])) items.push([lines[i].replace(item, "")]);
        else items[items.length - 1].push(lines[i].replace(/^ {3}/, ""));
        i++;
      }
      const tag = ordered ? "ol" : "ul";
      out.push(`<${tag}>${items.map((it) => `<li>${it.length > 1 ? blocks(it.join("\n"), from) : inline(it[0], from)}</li>`).join("")}</${tag}>`);
      continue;
    }
    const para = [];
    for (; i < lines.length && lines[i].trim() && !/^(```|#|\||> |<details>|(\d+\.|-) )/.test(lines[i]); i++) para.push(lines[i]);
    out.push(`<p>${inline(para.join(" "), from)}</p>`);
  }
  return out.join("\n");
}

// The contents page: a hero with the artwork, then each part's chapters as cards.
function contents(text, md) {
  const [intro, ...rest] = text.split(/\n(?=## )/);
  const lines = intro.split("\n").filter((l) => l.trim());
  const art = fs.readFileSync(path.join(__dirname, "book-art.svg"), "utf8");
  const hero = `<section class="hero"><div class="hero-text"><p class="eyebrow">A free book, every example tested</p><h1>${inline(lines[0].replace(/^# /, ""), md)}</h1><p class="lede">${inline(lines[1], md)}</p>
  <p class="cta"><a class="button" href="${pageOf(chapters[0])}">Start reading</a><a class="button ghost" href="${pageOf(reference[0])}">Reference</a></p>
  <div class="progress" aria-hidden="true"><span></span></div><p class="progress-label"></p></div><div class="hero-art">${art}</div></section>`;
  const how = blocks(lines.slice(2).join("\n\n"), md);
  const parts = rest.filter((sec) => /^## Part/.test(sec)).map((sec) => {
    const [head, ...body] = sec.split("\n");
    const cards = body.filter((l) => /^\| \[/.test(l)).map((row) => {
      const [, title, target, can] = /^\| \[([^\]]+)\]\(([^)]+)\) \| (.+) \|$/.exec(row);
      const [num, name] = title.split(" · ");
      return `<a class="card" data-chapter="${target}" href="${pageOf(target)}"><span class="num">${esc(num)}</span><span class="name">${inline(name, md)}</span><span class="can">${inline(can, md)}</span><span class="tick" aria-hidden="true">✓</span></a>`;
    }).join("");
    return `<h2 id="${slug(head.slice(3))}">${inline(head.slice(3), md)}</h2><div class="cards">${cards}</div>`;
  }).join("\n");
  const tail = rest.filter((sec) => !/^## Part/.test(sec)).map((sec) => blocks(sec, md)).join("\n");
  return `${hero}\n${how}\n${parts}\n${tail}`;
}

function render(md) {
  const text = fs.readFileSync(path.join(BOOK, md), "utf8");
  const at = pages.indexOf(md), here = pageOf(md);
  const rel = (p) => path.posix.relative(path.posix.dirname(here), pageOf(p)) || "index.html";
  const asset = (f) => path.posix.relative(path.posix.dirname(here), f);
  const nav = (p, label) => (p ? `<a class="pager-${label}" href="${rel(p)}"><span>${label === "prev" ? "← Previous" : "Next →"}</span>${esc(titleOf(p))}</a>` : "<span></span>");
  const toc = pages.map((p) => `<li${p === md ? ' aria-current="page"' : ""}><a href="${rel(p)}"${chapters.includes(p) ? ` data-chapter="${p}"` : ""}>${esc(titleOf(p))}</a></li>`).join("");
  const isChapter = chapters.includes(md);
  const body = md === "README.md" ? contents(text, md) : blocks(text, md);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'">
  <title>${esc(titleOf(md).replace(/`/g, ""))} · Docker, from zero to production</title>
  <link rel="stylesheet" href="${asset("book.css")}">
  <script src="${asset("book.js")}" defer></script>
</head>
<body${md === "README.md" ? ' class="home-page"' : ""}>
  <div class="reading" aria-hidden="true"><span></span></div>
  <header class="top"><a class="home" href="${rel("README.md")}"><span class="logo" aria-hidden="true"></span>Docker, from zero to production</a>
    <span class="top-actions"><button class="theme" type="button" aria-label="Switch light or dark">◐</button><a class="gh" href="${REPO.replace("/blob/main", "")}">GitHub</a></span></header>
  <div class="layout">
    <nav class="toc" aria-label="Chapters"><input class="toc-filter" type="search" placeholder="Filter chapters" aria-label="Filter chapters"><div class="progress" aria-hidden="true"><span></span></div><p class="progress-label"></p><ol>${toc}</ol></nav>
    <main>
${body}
      ${isChapter ? `<p class="done-row"><button class="mark-done" type="button" data-page="${md}" aria-pressed="false">Mark as done</button><span>Saved in this browser only.</span></p>` : ""}
      <nav class="pager" aria-label="Pages">${nav(pages[at - 1], "prev")}${nav(pages[at + 1], "next")}</nav>
    </main>
  </div>
  <footer><p>Every example in this book is tested with real Docker. Docker® is a registered trademark of Docker, Inc.; this book is independent and not affiliated with Docker, Inc.</p></footer>
</body>
</html>
`;
}

// { "site/book/<page>.html": html } for every page, plus the stylesheet.
function all() {
  const files = Object.fromEntries(["book.css", "book.js", "bg.svg"].map((f) => [`site/book/${f}`, fs.readFileSync(path.join(__dirname, f), "utf8")]));
  for (const md of pages) files[`site/book/${pageOf(md)}`] = render(md);
  return files;
}

if (require.main === module) {
  fs.rmSync(OUT, { recursive: true, force: true });
  const files = all();
  for (const [f, html] of Object.entries(files)) { fs.mkdirSync(path.dirname(path.join(ROOT, f)), { recursive: true }); fs.writeFileSync(path.join(ROOT, f), html); }
  console.log(`wrote ${Object.keys(files).length} files to site/book/`);
}
module.exports = { all, pages };
