// The book's small interactions: copy buttons, progress kept in this browser only, chapter filter,
// a light/dark switch, a reading-progress line and arrow keys for the next and previous page.
"use strict";
(() => {
  const KEY = "docker-book-done", THEME = "docker-book-theme";
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
  const el = (tag, props = {}, text) => { const e = Object.assign(document.createElement(tag), props); if (text) e.textContent = text; return e; };

  // Theme: the reader's choice, else the system's.
  const root = document.documentElement;
  const apply = (t) => { if (t) root.dataset.theme = t; else delete root.dataset.theme; };
  apply(read(THEME, null));
  const toggle = document.querySelector(".theme");
  toggle?.addEventListener("click", () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    apply(next); write(THEME, next);
  });

  // Copy buttons on code blocks.
  for (const pre of document.querySelectorAll("pre.code")) {
    const btn = el("button", { className: "copy", type: "button" }, "Copy");
    btn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(pre.querySelector("code").textContent); btn.textContent = "Copied"; }
      catch { btn.textContent = "Select and copy"; }
      setTimeout(() => { btn.textContent = "Copy"; }, 1500);
    });
    pre.append(btn);
  }

  // Progress: which chapters the reader marked done.
  const done = new Set(read(KEY, []));
  const chapterLinks = [...document.querySelectorAll(".toc a[data-chapter]")];
  const bars = document.querySelectorAll(".progress span"), labels = document.querySelectorAll(".progress-label");
  const paint = () => {
    for (const a of document.querySelectorAll("[data-chapter]")) a.classList.toggle("is-done", done.has(a.dataset.chapter));
    const n = chapterLinks.filter((a) => done.has(a.dataset.chapter)).length;
    for (const bar of bars) bar.style.width = `${(100 * n) / Math.max(chapterLinks.length, 1)}%`;
    for (const label of labels) label.textContent = `${n} of ${chapterLinks.length} chapters done`;
    const mark = document.querySelector(".mark-done");
    if (mark) { const on = done.has(mark.dataset.page); mark.textContent = on ? "✓ Done" : "Mark as done"; mark.setAttribute("aria-pressed", String(on)); }
  };
  document.querySelector(".mark-done")?.addEventListener("click", (e) => {
    const id = e.currentTarget.dataset.page;
    if (done.has(id)) done.delete(id); else done.add(id);
    write(KEY, [...done]); paint();
  });
  paint();

  // Filter the chapter list.
  document.querySelector(".toc-filter")?.addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    for (const li of document.querySelectorAll(".toc li")) li.hidden = q !== "" && !li.textContent.toLowerCase().includes(q);
  });

  // Reading progress along the top.
  const line = document.querySelector(".reading span");
  if (line) {
    const update = () => { const max = document.documentElement.scrollHeight - innerHeight; line.style.width = `${max > 0 ? (100 * scrollY) / max : 0}%`; };
    addEventListener("scroll", update, { passive: true }); update();
  }

  // Arrow keys: previous and next page, unless the reader is typing.
  addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    const a = document.querySelector(e.key === "ArrowRight" ? ".pager-next" : e.key === "ArrowLeft" ? ".pager-prev" : null);
    if (a) location.href = a.href;
  });
})();
