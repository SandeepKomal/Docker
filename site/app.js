// Docker Quest site. No dependencies, no network requests.
"use strict";

(function () {
  const Q = window.TRACK;
  const $ = (sel) => document.querySelector(sel);
  const { spring, resist, coast, drag, still } = window.Fluid;
  const scrollToEl = (el) => el.scrollIntoView({ block: "start", behavior: still() ? "auto" : "smooth" });

  // h("tag.class", {attr: value}, ...children): build DOM from elements and text nodes only.
  function h(spec, attrs, ...kids) {
    const [tag, ...classes] = spec.split(".");
    const el = document.createElement(tag);
    if (classes.length) el.className = classes.join(" ");
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else if (v !== false && v != null) el.setAttribute(k, v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }

  // Text with `code` spans.
  const rich = (text) => text.split(/(`[^`]+`)/).map((part) => (part.startsWith("`") ? h("code", null, part.slice(1, -1)) : part));

  const store = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem("dq-docker:" + key)) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem("dq-docker:" + key, JSON.stringify(value)); } catch { /* private mode */ }
    }
  };

  // Everything the site keeps lives under "dq-docker:" in this browser; one click removes it.
  function forgetEverything() {
    if (!confirm("Clear your progress, quiz scores and saved names from this browser?")) return;
    try { for (const k of Object.keys(localStorage)) if (k.startsWith("dq-docker:")) localStorage.removeItem(k); } catch { /* storage blocked */ }
    location.reload();
  }

  // --- features that load after the first screen -----------------------------

  // The first screen needs only data.js, engage.js and this file. The rest loads in the
  // background once it is drawn, or at once when someone asks for it; whatever calls
  // into one of these modules waits for need() first.
  const LAZY = { quiz: ["quiz-bank.js"], xray: ["xray.js"], arch: ["architecture.js"], play: ["playground.js"] };
  const loading = {};
  function load(srcs) {
    return Promise.all(srcs.map((src) => loading[src] || (loading[src] = new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = src;
      el.async = false; // run in the order asked for
      el.addEventListener("load", resolve);
      el.addEventListener("error", () => { delete loading[src]; el.remove(); reject(new Error("could not load " + src)); });
      document.body.append(el);
    }))));
  }
  const need = (...names) => load(names.flatMap((n) => LAZY[n]));
  const needAll = () => need("quiz", "xray", "arch", "play");

  const scenarioTitles = () => Object.fromEntries(Q.scenarios.map((x) => [x.id, x.title]));
  // Open a scenario in the playground, from anywhere on the site.
  function practise(id) { location.hash = "play/" + id; }
  // Copy a link to something on this page, for sharing or bookmarking.
  function copyLink(hash, label) {
    return h("button.copy", {
      type: "button", title: "Copy a link to this " + label,
      onclick: async (e) => {
        const b = e.currentTarget;
        const url = location.href.replace(/#.*$/, "") + "#" + hash;
        try { await navigator.clipboard.writeText(url); b.textContent = "Link copied"; } catch { b.textContent = url; }
        setTimeout(() => { b.textContent = "Copy link"; }, 1600);
      }
    }, "Copy link");
  }
  const practiseRow = (ids, label) => {
    const titles = scenarioTitles();
    const known = (ids || []).filter((id) => titles[id]);
    return known.length ? h("div.doctor-practise", null, h("span.muted.small", null, label),
      known.map((id) => h("button.chip", { type: "button", onclick: () => practise(id) }, titles[id]))) : null;
  };

  const repoUrl = (p) => `${Q.repo}/${/\.[a-z]+$|^Docker Networks$/.test(p) ? "blob" : "tree"}/main/${p.split("/").map(encodeURIComponent).join("/")}`;
  document.querySelectorAll("[data-repo]").forEach((a) => { a.href = Q.repo + a.dataset.repo; });

  // --- tabs ----------------------------------------------------------------

  // Deep links: #fix/<id> opens a troubleshooting entry, #play/<id> a scenario.
  const tabs = ["path", "quiz", "xray", "doctor", "cheats", "arch"];
  const ALIAS = { fix: "doctor", play: "path" };
  const FIX_TAB = $(".sw.fix").hash.slice(1);
  let current = null;
  function show() {
    const { route, error } = window.DQMatch.fromLink(location.hash);
    const [want, sub] = route.split("/");
    const tab = tabs.includes(want) ? want : ALIAS[want] || "path";
    if (tab === "quiz" && !$("#quiz-list").firstChild) renderQuiz();
    if (tab === "cheats" && !$("#cheat-out").firstChild) renderCheats();
    if (tab === "xray") need("xray").catch(() => {});
    if (tab === "arch") need("arch").catch(() => {});
    if (want === "play" || want === "pg-title") need("play").catch(() => {});
    if (want === "fix" && sub) {
      const i = Q.doctor.findIndex((d) => d.id === sub);
      if (i >= 0) renderDoctor(i, true);
    }
    if (tab !== current) {
      const page = $("#tab-" + tab);
      page.classList.remove("tab-in");
      if (current) void page.offsetWidth; // restart the fade (the first one needs no restart)
      page.classList.add("tab-in");
    }
    current = tab;
    for (const t of tabs) $("#tab-" + t).hidden = t !== tab;
    const fixTabs = [...document.querySelectorAll(".mode.fix a[data-tab]")].map((a) => a.dataset.tab);
    const mode = fixTabs.includes(tab) ? "fix" : "learn";
    document.documentElement.dataset.mode = mode;
    document.querySelectorAll(".sw").forEach((a) => (a.classList.contains(mode) ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
    document.querySelectorAll(".subnav a").forEach((a) => {
      if (a.dataset.tab === tab) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    modeSwitch.follow(mode);
    underline.follow($(".subnav a[aria-current]"));
    // An error in the link is looked up as if it were pasted, then dropped from the address
    // bar and the history so it is not kept or shared by accident.
    if (tab === FIX_TAB && error !== null) {
      history.replaceState(null, "", "#" + FIX_TAB);
      $("#doctor-q").value = error;
      renderDoctorList(true);
    }
  }
  window.addEventListener("hashchange", () => {
    const before = current;
    show();
    if (current !== before) window.scrollTo(0, 0);
  });

  // --- header: the translucent bar, the Learn | Fix switch, the tab underline --

  const header = $(".top");
  const scrolled = () => header.classList.toggle("scrolled", scrollY > 4);
  addEventListener("scroll", scrolled, { passive: true });
  scrolled();

  // A value on screen that springs to each new target from where it is and at the speed it
  // already has, so a change mid-flight bends the motion instead of restarting it.
  function springy(draw, response = 0.4) {
    const value = { at: 0, speed: 0, to: null, response };
    let halt = () => {};
    const frame = (at, speed) => { value.at = at; value.speed = speed; draw(); };
    value.go = (to, { velocity = value.speed, damping = 1, rest } = {}) => {
      halt();
      value.to = to;
      halt = spring({ from: value.at, to, velocity, damping, response: value.response, frame, rest });
    };
    value.set = (at, speed = 0) => { halt(); frame(at, speed); };
    value.jump = (to) => { value.to = to; value.set(to); };
    return value;
  }

  // Width changes move things; a change of height alone must not.
  function onWidth(el, fn) {
    let width = el.getBoundingClientRect().width;
    new ResizeObserver(([entry]) => {
      if (entry.borderBoxSize[0].inlineSize === width) return;
      width = entry.borderBoxSize[0].inlineSize;
      fn();
    }).observe(el);
  }

  // The switch's chip goes where the route is, follows a drag 1:1 and rubber-bands past both
  // ends. The label it lights lets presses through to it (style.css), so it can be grabbed.
  function segmented() {
    const box = $(".switch");
    const chip = box.querySelector(".sw-chip");
    const links = { learn: box.querySelector(".sw.learn"), fix: box.querySelector(".sw.fix") };
    let span = 0, mode = "learn", lit = null;
    const at = (side) => (side === "fix" ? span : 0);
    const light = (side) => { if (side !== lit) box.dataset.side = lit = side; };
    const x = springy(() => {
      // Speed stretches the chip slightly along its path, so a throw reads as motion.
      const stretch = still() ? 1 : 1 + Math.min(Math.abs(x.speed) / 25000, 0.08);
      chip.style.transform = `translateX(${x.at}px) scaleX(${stretch})`;
      light(x.at > span / 2 ? "fix" : "learn");
    });
    const measure = () => {
      span = links.fix.getBoundingClientRect().left - links.learn.getBoundingClientRect().left;
      x.jump(at(mode));
    };

    let from = 0, moved = false, last = 0;
    drag(chip, "clientX", {
      start: () => { x.set(x.at); from = x.at; moved = false; last = performance.now(); return x.at; },
      move: (want) => {
        if (!moved && Math.abs(want - from) < 10) return x.at; // under 10 px it is still a tap
        moved = true;
        const to = want < 0 ? -resist(-want, span) : want > span ? span + resist(want - span, span) : want;
        const now = performance.now(), dt = (now - last) / 1000;
        last = now;
        x.set(to, dt > 0 ? (x.speed + (to - x.at) / dt) / 2 : x.speed);
        return x.at;
      },
      release: (velocity) => {
        if (!moved) { links[lit].click(); x.go(at(mode)); return; }
        const side = coast(x.at, velocity) > span / 2 ? "fix" : "learn";
        // The tick lands on the frame the chip comes to rest on its side.
        x.go(at(side), { velocity, damping: Math.abs(velocity) > 300 ? 0.8 : 1, rest: () => navigator.vibrate?.(10) });
        if (side !== mode) links[side].click();
      }
    });
    measure();
    onWidth(box, measure);
    return {
      follow(next) {
        const first = x.to === null;
        mode = next;
        if (first) x.jump(at(mode));
        else if (x.to !== at(mode)) x.go(at(mode));
      }
    };
  }

  // One underline under the tab row, with its position and its width on independent springs.
  // It lives inside the row, which scrolls sideways on phones, so it scrolls with the tabs.
  function tabUnderline() {
    const row = $(".subnav");
    const bar = row.querySelector(".tab-ind");
    let active = null;
    const draw = () => { bar.style.transform = `translateX(${left.at}px) scaleX(${width.at})`; };
    const left = springy(draw, 0.35), width = springy(draw, 0.35);
    const place = (animate) => {
      if (!active) return;
      const tab = active.getBoundingClientRect(), pad = parseFloat(getComputedStyle(active).paddingLeft);
      const to = [tab.left - row.getBoundingClientRect().left + row.scrollLeft + pad, tab.width - 2 * pad];
      if (animate) { left.go(to[0]); width.go(to[1]); } else { left.jump(to[0]); width.jump(to[1]); }
    };
    onWidth(row, () => place(false));
    return {
      follow(link) {
        if (link === active) return;
        const animate = left.to !== null;
        active = link;
        place(animate);
        if (link && row.scrollWidth > row.clientWidth) link.scrollIntoView({ block: "nearest", inline: "nearest", behavior: still() ? "auto" : "smooth" });
      }
    };
  }

  const modeSwitch = segmented();
  const underline = tabUnderline();

  // --- hero: the image-layers signature and the counts ----------------------

  // Each bar is a layer, as wide as what it adds; the toggle applies the fix.
  function renderStage() {
    const list = h("div.layers");
    const total = h("b");
    const mb = (n) => (n < 1 ? "<1 MB" : n >= 1000 ? `${(n / 1000).toFixed(2)} GB` : `${Math.round(n)} MB`);
    const draw = (rows) => {
      const max = Q.signature.before[0][1];
      list.replaceChildren(...rows.map(([by, size]) => {
        const bar = h("i.bar");
        bar.style.width = "0%";
        requestAnimationFrame(() => { bar.style.width = `${Math.max(0.4, size / max * 100)}%`; });
        return h("div.layer" + (size > 250 ? ".heavy" : ""), { title: `${by}: ${mb(size)}` }, h("span.layer-by", null, by), h("div", null, bar), h("span.size", null, mb(size)));
      }));
      const sum = rows.reduce((n, r) => n + r[1], 0);
      total.textContent = mb(sum);
      total.className = sum > 1000 ? "bad" : "good";
    };
    const toggle = h("button.toggle", { type: "button", "aria-pressed": "false" }, "Apply .dockerignore and a multi-stage build");
    toggle.addEventListener("click", () => {
      const on = toggle.getAttribute("aria-pressed") !== "true";
      toggle.setAttribute("aria-pressed", String(on));
      draw(on ? Q.signature.after : Q.signature.before);
    });
    $("#stage").replaceChildren(
      h("div.stage-bar", null, h("div", null, h("strong", { id: "stage-title" }, "nimbus/shop"), h("div", null, "Each bar is a layer, as wide as what it adds.")), toggle),
      list, h("div.total", null, h("span", null, "Image size"), total),
      h("a.stage-try", { href: "#play/bigimage" }, "Shrink it yourself in the playground"));
    draw(Q.signature.before);
  }
  function renderStats() {
    const n = Q.scenarios.length;
    $("#stats").replaceChildren(...[[n, "incidents to fix"], [Q.levels.length, "levels, basics to production"], [Q.doctor.length, "errors explained"]]
      .map(([v, label]) => h("div", null, h("b", null, String(v)), h("span", null, label))));
  }

  // --- path ----------------------------------------------------------------

  const stageId = (name) => "stage-" + name.toLowerCase().replace(/\s+/g, "-");
  function renderPath() {
    const done = new Set(store.get("done", []));
    const scores = store.get("quiz", {});
    const box = $("#levels");
    box.replaceChildren();
    let stage = "";
    let list;
    for (const lv of Q.levels) {
      if (lv.stage !== stage) {
        stage = lv.stage;
        list = h("ol.levels");
        box.append(h("h3.stage", { id: stageId(stage) }, stage), list);
      }
      const isDone = done.has(lv.id);
      list.append(h("li.level" + (isDone ? ".done" : ""), { id: "lv-" + lv.id },
        h("input", {
          type: "checkbox", checked: isDone, "aria-label": `Mark level ${lv.id} complete`,
          onchange: (e) => {
            if (e.target.checked) done.add(lv.id); else done.delete(lv.id);
            store.set("done", [...done]);
            if (e.target.checked) window.DQEngage.active();
            renderPath();
          }
        }),
        h("span.num", null, lv.id),
        h("details.what", null,
          h("summary", null, h("span.title", null, lv.title), h("span.topic", null, lv.topic)),
          h("div.level-body", null,
            h("div", null, h("h4", null, "What you learn"), h("ul", null, lv.learn.map((t) => h("li", null, ...rich(t))))),
            h("div", null, h("h4", null, "Lab on your machine"), window.DQEngage.order(lv, h("pre", null, h("code", null, lv.lab.join("\n"))))),
            h("p.level-links", null, h("a", { href: repoUrl(lv.docs) }, `Guide: ${lv.docs}`)),
            practiseRow(lv.practise, "Practise in the playground:"))),
        h("span.actions", null,
          h("a.small", { href: "#quiz", onclick: () => { $("#quiz-level").value = lv.id; renderQuiz(); } }, lv.id in scores ? `Quiz ${scores[lv.id]}%` : "Quiz"))
      ));
    }
    renderStages(done);
    $("#bar-fill").style.width = (done.size / Q.levels.length * 100) + "%";
    $("#bar").setAttribute("aria-valuenow", String(done.size));
    $("#bar-text").textContent = `${done.size} of ${Q.levels.length} levels complete`;
  }

  function renderStages(done) {
    const stages = [];
    for (const lv of Q.levels) {
      let st = stages.find((x) => x.name === lv.stage);
      if (!st) stages.push(st = { name: lv.stage, levels: [] });
      st.levels.push(lv);
    }
    $("#stages").replaceChildren(...stages.map((st, i) => {
      const n = st.levels.filter((l) => done.has(l.id)).length;
      const ring = h("span.ring", { "aria-hidden": "true" });
      ring.style.setProperty("--p", Math.round(n / st.levels.length * 100));
      return h("a.stage-card" + (n === st.levels.length ? ".complete" : ""), {
        role: "listitem", href: "#" + stageId(st.name),
        onclick: (e) => { e.preventDefault(); scrollToEl(document.getElementById(stageId(st.name))); }
      }, ring, h("span.stage-num", null, `Stage ${i + 1}`), h("strong", null, st.name), h("span.muted", null, `${n} of ${st.levels.length} levels`));
    }));
  }

  // --- quiz ----------------------------------------------------------------

  const EXAM_SIZE = 20;
  const questionsFor = (id) => (window.TRACK_QUIZ[id] || []).map((item) => ({ ...item, level: id }));
  function shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // The question bank loads after the first screen; the levels list is there from the start.
  const quizLabel = (lv) => `${lv.id} · ${lv.topic}` + (window.TRACK_QUIZ ? ` (${questionsFor(lv.id).length} questions)` : "");
  const quizBank = () => need("quiz").then(() => {
    for (const o of $("#quiz-level").options) { const lv = Q.levels.find((l) => l.id === o.value); if (lv) o.textContent = quizLabel(lv); }
  });
  function renderQuiz() {
    if (!window.TRACK_QUIZ) { quizBank().then(renderQuiz, () => {}); return; }
    const mode = $("#quiz-level").value;
    const exam = mode === "exam";
    const items = exam ? shuffle(Q.levels.flatMap((l) => questionsFor(l.id))).slice(0, EXAM_SIZE) : questionsFor(mode);
    const out = $("#quiz-list");
    out.replaceChildren();
    let answered = 0;
    let correct = 0;
    const score = h("div.score", { "aria-live": "polite" });
    const bar = h("span.fill");
    const updateScore = () => {
      score.replaceChildren(
        h("span", null, h("strong", null, `${correct}`), ` correct of ${answered} answered · ${items.length} questions`),
        h("span.meter", { role: "progressbar", "aria-label": "Answered", "aria-valuemin": "0", "aria-valuemax": String(items.length), "aria-valuenow": String(answered) }, bar));
      bar.style.width = (answered / items.length * 100) + "%";
      if (answered !== items.length) return;
      const pct = Math.round(correct / items.length * 100);
      if (!exam) {
        const all = store.get("quiz", {});
        all[mode] = Math.max(all[mode] || 0, pct);
        store.set("quiz", all);
        window.DQEngage.active();
        renderPath();
      }
      score.append(h("p.result", null, h("strong", null, `${pct}%. `),
        pct === 100 ? "Perfect score." : pct >= 75 ? "Strong. Review the explanations you missed." : "Read the explanations, then practise the level and try again.",
        " ", h("button.linkish", { type: "button", onclick: renderQuiz }, exam ? "New exam" : "Try again")));
    };
    items.forEach((item, qi) => {
      const fb = h("p.feedback", { "aria-live": "polite" });
      const opts = h("div.options", { role: "group", "aria-label": `Question ${qi + 1}` });
      // A new order each time, so position gives nothing away.
      shuffle(item.options.map((text, index) => ({ text, index }))).forEach((opt) => {
        opts.append(h("button.opt", {
          type: "button", "data-right": opt.index === item.answer ? "1" : null,
          onclick: (e) => {
            const right = opt.index === item.answer;
            opts.querySelectorAll("button").forEach((b) => { b.disabled = true; if (b.dataset.right) b.classList.add("right"); });
            if (!right) e.currentTarget.classList.add("wrong");
            fb.replaceChildren(h("strong", null, right ? "Correct. " : "Not quite. "), ...rich(item.why));
            fb.className = "feedback " + (right ? "ok" : "bad");
            answered++;
            if (right) correct++;
            updateScore();
          }
        }, ...rich(opt.text)));
      });
      const from = exam ? Q.levels.find((l) => l.id === item.level) : null;
      out.append(h("div.card.question", null, from ? h("p.tag", null, `Level ${from.id} · ${from.topic}`) : null,
        h("h3", null, `${qi + 1}. `, ...rich(item.q)), opts, fb));
    });
    out.prepend(score);
    updateScore();
  }

  // --- Dockerfile X-ray ----------------------------------------------------

  // On narrow screens the note sits under the picked line; elsewhere beside the code.
  const narrow = () => matchMedia("(max-width: 860px)").matches;
  function placeNote(li) {
    const note = $("#xray-note");
    if (li && narrow()) {
      const slot = $("#xray-lines .note-slot") || h("li.note-slot");
      li.after(slot);
      slot.append(note);
    } else if (note.parentElement !== $("#xray-view")) {
      $("#xray-view").append(note);
      const slot = $("#xray-lines .note-slot");
      if (slot) slot.remove();
    }
  }

  // The X-ray shows either the paste box or an explained Dockerfile.
  let xrayPick = -1;
  let pasted = null;
  function renderXray(index) {
    if (index >= 0 && !window.DQExplain) { need("xray").then(() => renderXray(index), () => {}); return; }
    xrayPick = index;
    document.querySelectorAll("#xray-pick button").forEach((b) => b.setAttribute("aria-selected", String(Number(b.dataset.index) === index)));
    const paste = index < 0;
    const res = paste ? pasted : window.DQExplain.explain(Q.xray[index].lines.join("\n"));
    $("#xray-edit").hidden = !paste || Boolean(pasted);
    $("#xray-result").hidden = !res;
    $("#xray-view").hidden = !res;
    $("#xray-actions").hidden = !paste;
    if (!res) return;
    const rows = res.lines;
    const lines = $("#xray-lines");
    placeNote(null);
    lines.replaceChildren(...rows.map(({ line, note, level, warns }, i) => {
      if (!note) return h("li", null, h("span.line.blank", null, line || " "));
      const flag = warns.length ? ".warn" : level === "unknown" ? ".unknown" : "";
      return h("li", null, h("button.line" + flag, {
        type: "button",
        onclick: (e) => {
          lines.querySelectorAll(".line").forEach((b) => b.classList.remove("on"));
          e.currentTarget.classList.add("on");
          placeNote(e.currentTarget.parentElement);
          $("#xray-note").replaceChildren(h("pre", null, h("code", null, line.trim())), h("p", null, ...rich(note)),
            ...warns.map((w) => h("p.xray-warn", null, ...rich(w))), h("p.muted", null, `Line ${i + 1} of ${rows.length}`));
        }
      }, line));
    }));
    $("#xray-note").replaceChildren(h("p.muted", null, "Select any line to see what it does."));
    const warned = rows.filter((r) => r.warns.length).length;
    $("#xray-summary").textContent = [paste ? null : Q.xray[index].path, `${rows.filter((r) => r.note).length} lines explained`, warned ? `${warned} worth a second look` : null].filter(Boolean).join(" · ");
    $("#xray-review").replaceChildren(...(res.review.length ? [h("details.xray-missing", { open: !narrow() },
      h("summary", null, `${res.review.length} thing${res.review.length === 1 ? "" : "s"} missing or worth a look`),
      h("ul.xray-review", null, res.review.map((n) => h("li", null, ...rich(n)))))] : []));
    const first = $("#xray-lines .line.warn") || $("#xray-lines button.line");
    if (first && !narrow()) first.click();
  }
  function explainPasted() {
    const text = $("#xray-input").value;
    const error = $("#xray-error");
    const fail = (msg) => { error.textContent = msg; error.hidden = false; };
    if (!text.trim()) return fail("Paste a Dockerfile first, or choose Load an example.");
    if (!window.DQExplain) return void need("xray").then(explainPasted, () => fail("The X-ray could not load. Reload the page and try again."));
    const res = window.DQExplain.explain(text);
    if (res.error) return fail(res.error);
    error.hidden = true;
    pasted = res;
    renderXray(-1);
    scrollToEl($("#xray-result"));
  }

  // --- troubleshooting reference ---------------------------------------------

  function buildDoctorList() {
    const index = new Map(Q.doctor.map((d, i) => [d.id, i]));
    $("#doctor-list").replaceChildren(...Q.doctorGroups.map(([name, ids]) => h("div.doctor-group", null,
      h("div.doctor-group-name", null, name, h("span.doctor-group-count", null, String(ids.length))),
      h("div.doctor-group-items", null, ids.map((id) => h("button.chip", {
        type: "button", "data-index": index.get(id), "aria-pressed": "false", onclick: () => renderDoctor(index.get(id))
      }, Q.doctor[index.get(id)].status))))));
  }
  // A word or two typed into the search filters the list: an entry stays when it
  // contains every meaningful word.
  const STOP = new Set(["the", "a", "an", "to", "of", "and", "or", "in", "on", "at", "for", "is", "it", "by", "with", "from", "error", "response", "daemon", "docker", "unknown", "see", "help", "run", "more", "information"]);
  const terms = (s) => s.toLowerCase().replace(/\b[0-9a-f]{12,}\b/g, " ").split(/[^a-z0-9_.$-]+/).map((t) => t.replace(/^[.-]+|[.-]+$/g, "")).filter((t) => t.length > 1 && !STOP.has(t));
  const docText = Q.doctor.map((d) => terms([d.id, d.status, d.error, d.meaning, ...d.causes.flatMap((c) => [c.why, ...c.check, c.fix])].join(" ")));
  function doctorScores(q) {
    const want = [...new Set(terms(q))];
    return docText.map((words) => (want.length ? want.filter((w) => words.some((x) => x === w || (w.length > 3 && x.startsWith(w)))).length / want.length : 1));
  }
  // A pasted error names one problem only when it contains that problem's own error
  // line or code (site/doctor-match.js). Anything weaker is never shown as the answer.
  const doctorSearch = window.DQMatch.create(Q.doctor);
  const doctorChip = (i) => h("button.chip", { type: "button", onclick: () => renderDoctor(i) }, Q.doctor[i].status);
  function renderDoctorList(open) {
    const q = $("#doctor-q").value;
    const found = doctorSearch(q);
    // More than a couple of words is a pasted error: show only what it matches.
    // A word or two (137, denied, port) filters the list instead.
    const pasted = terms(q).length > 2;
    const keep = new Set([...found.strong, ...found.related]);
    const scores = doctorScores(q);
    let shown = 0;
    for (const group of document.querySelectorAll(".doctor-group")) {
      let inGroup = 0;
      for (const b of group.querySelectorAll("button")) {
        b.hidden = pasted ? !keep.has(Number(b.dataset.index)) : scores[b.dataset.index] < 1;
        if (!b.hidden) inGroup++;
      }
      group.hidden = !inGroup;
      group.querySelector(".doctor-group-count").textContent = String(inGroup);
      shown += inGroup;
    }
    const best = found.strong.slice(0, 3);
    $("#doctor-best").replaceChildren(...(best.length ? [h("span.muted.small", null, "Best match"), ...best.map(doctorChip)] : []));
    const miss = pasted && !best.length;
    $("#doctor-miss").hidden = !miss;
    if (miss) {
      $("#doctor-miss").replaceChildren(...[
        h("h3", null, "No exact answer for this error yet"),
        h("p.muted", null, "Search with the key line of the error, the one that says what failed, such as “port is already allocated” or “Exited (137)”."),
        found.related.length ? h("div.doctor-practise", null, h("span.muted.small", null, "Related, may not apply"), ...found.related.map(doctorChip)) : null].filter(Boolean));
    }
    $("#doctor-list").hidden = !shown;
    $("#doctor-none").hidden = shown > 0 || miss;
    // A pasted error opens its answer at once, but only a strong one; otherwise an
    // answer left open from an earlier search would look like the answer to this one.
    if (open && best.length) renderDoctor(best[0]);
    else if (miss || (open && pasted)) {
      $("#doctor-out").replaceChildren();
      document.querySelectorAll("#doctor-list button").forEach((b) => b.setAttribute("aria-pressed", "false"));
      if (location.hash.startsWith("#fix/")) history.replaceState(null, "", "#doctor");
    }
  }
  function renderDoctor(index, fromHash) {
    const d = Q.doctor[index];
    document.querySelectorAll("#doctor-list button").forEach((b) => b.setAttribute("aria-pressed", String(Number(b.dataset.index) === index)));
    const lv = Q.levels.find((l) => l.id === d.level);
    // Each problem has its own link, so it can be shared or bookmarked.
    if (!fromHash) history.replaceState(null, "", "#fix/" + d.id);
    $("#doctor-out").replaceChildren(h("article.card.fix", { id: "fix-" + d.id },
      h("div.fix-head", null, h("h3", null, d.status), copyLink("fix/" + d.id, "problem")),
      h("h4", null, "The error"), h("pre.fix-error", null, h("code", null, d.error)),
      h("h4", null, "What it means"), h("p", null, d.meaning),
      h("h4", null, d.causes.length > 1 ? "Causes, most likely first" : "Cause"),
      // Each cause carries its own check and its own fix, so nothing has to be matched up.
      h("ol.causes", null, d.causes.map((c) => h("li.cause", null,
        h("p.cause-why", null, c.why),
        h("p.cause-label", null, "Check"), h("pre.cause-check", null, h("code", null, c.check.join("\n"))),
        h("p.cause-label", null, "Fix"), h("p.cause-fix", null, c.fix)))),
      h("h4", null, "Prevent it"), h("p", null, d.prevent),
      // Fixing is the way in; the point is to learn it, so every answer ends in practice.
      h("div.learn-it", null,
        h("h4", null, "Now learn it"),
        h("p", null, "Break this yourself in a safe playground and fix it. Doing it once is what makes you recognise it next time."),
        practiseRow(d.scenarios, "Practise:"),
        h("p.note", null, "Then the level that teaches it: ", h("a", { href: "#path", onclick: (e) => { e.preventDefault(); goTab("path", () => scrollToEl($("#" + stageId(lv.stage)))); } }, `Level ${lv.id} · ${lv.title}`)))));
    if (!fromHash) scrollToEl($("#doctor-out"));
  }

  // --- cheat sheet ---------------------------------------------------------

  function copyButton(text) {
    return h("button.copy", {
      type: "button", "aria-label": "Copy command",
      onclick: async (e) => {
        const b = e.currentTarget;
        try { await navigator.clipboard.writeText(text); b.textContent = "Copied"; } catch { b.textContent = "Select it"; }
        setTimeout(() => { b.textContent = "Copy"; }, 1200);
      }
    }, "Copy");
  }

  // Placeholders the reader can fill in once for every command.
  const FILL = [
    { key: "name", label: "Container", example: "web" },
    { key: "image", label: "Image", example: "nginx:1.27" },
    { key: "tag", label: "New tag", example: "myapp:1.0" },
    { key: "network", label: "Network", example: "app-net" }
  ];
  const fills = store.get("fill", {});
  const fillParts = (cmd) => cmd.split(/(<[a-z]+>)/).filter(Boolean).map((part) => {
    const m = /^<([a-z]+)>$/.exec(part);
    if (!m) return { text: part };
    const value = fills[m[1]];
    return value ? { text: value, filled: true } : { text: part, hole: true };
  });
  function renderFill() {
    $("#cheat-fill").replaceChildren(...FILL.map((f) => h("label.fill", null, f.label,
      h("input", {
        type: "text", value: fills[f.key] || "", placeholder: f.example, spellcheck: "false", autocapitalize: "off",
        oninput: (e) => {
          const v = e.target.value.trim().replace(/[^\w.:/@-]/g, "");
          if (v) fills[f.key] = v; else delete fills[f.key];
          store.set("fill", fills);
          renderCheats();
        }
      }))));
  }
  function renderCheats() {
    const q = $("#cheat-q").value.trim().toLowerCase();
    const out = $("#cheat-out");
    out.replaceChildren();
    const groups = new Map();
    for (const [cmd, what, group, where] of Q.cheats) {
      if (q && !(cmd + " " + what + " " + group).toLowerCase().includes(q)) continue;
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push([cmd, what, where]);
    }
    if (!groups.size) { out.append(h("p.muted", null, "No match. Try a word like logs, network or prune.")); return; }
    const titles = scenarioTitles();
    for (const [group, rows] of groups) {
      out.append(h("h3.group", null, group), h("ul.cheats", null, rows.map(([cmd, what, where]) => {
        const parts = fillParts(cmd);
        const full = parts.map((p) => p.text).join("");
        const code = h("code", null, parts.map((p) => (p.filled ? h("span.filled", null, p.text) : p.hole ? h("span.hole", null, p.text) : p.text)));
        // Where names the scenario a command needs ("any" for whichever is open);
        // without one it needs Docker on your machine.
        const actions = h("div.cheat-actions", null,
          where ? h("button.copy", {
            type: "button", title: where === "any" ? "Run it in the playground" : `Run it in the playground scenario "${titles[where]}"`,
            onclick: () => { location.hash = where === "any" ? "path" : "play/" + where; show(); need("play").then(() => window.DQPlayground.prefill(full, where), () => {}); }
          }, "Try") : h("a.copy.lab", { href: repoUrl("docker_installation.md"), title: "Needs Docker on your machine" }, "Lab"),
          copyButton(full));
        return h("li", null, h("div", null, code, h("span.muted", null, what)), actions);
      })));
    }
  }

  // --- page guides -------------------------------------------------------------

  // Open on the inner pages, closed on the busy landing page and the references;
  // whatever the reader chooses afterwards is remembered per page.
  const GUIDES_CLOSED_BY_DEFAULT = ["playground", "path", "doctor", "xray"];
  function renderGuides() {
    const state = store.get("guides", {});
    document.querySelectorAll(".guide-slot").forEach((slot) => {
      const key = slot.dataset.guide;
      const g = Q.guides[key];
      const box = h("details.guide", { open: state[key] ?? !GUIDES_CLOSED_BY_DEFAULT.includes(key) },
        h("summary", null, "How to use this"),
        h("div.guide-body", null,
          h("p", null, ...rich(g.what)),
          h("div.guide-cols", null,
            h("div", null, h("h3", null, "How to use it"), h("ol", null, g.steps.map((t) => h("li", null, ...rich(t))))),
            h("div", null,
              h("h3", null, "What it is for"), h("ul", null, g.uses.map((t) => h("li", null, ...rich(t)))),
              h("h3", null, "Tips"), h("ul", null, g.tips.map((t) => h("li", null, ...rich(t))))))));
      // Browsers also fire "toggle" for a guide that starts open; save real changes only.
      let shown = box.open;
      box.addEventListener("toggle", () => {
        if (box.open === shown) return;
        shown = box.open;
        store.set("guides", { ...store.get("guides", {}), [key]: shown });
      });
      slot.replaceChildren(box);
    });
  }

  // --- command palette (Ctrl+K, Cmd+K or /) --------------------------------

  const palette = $("#palette");
  const paletteInput = $("#palette-input");
  const paletteList = $("#palette-list");
  let paletteItems = [];
  let paletteActive = 0;
  function goTab(tab, then) {
    location.hash = tab;
    show();
    if (then) then();
  }
  const ACTIONS = [
    { label: "Playground: fix a broken container", kind: "Section", run: () => goTab("path", () => { $("#pg-input").focus(); $(".playground").scrollIntoView(); }) },
    { label: "Your path", kind: "Section", run: () => goTab("path", () => $("#path-title").scrollIntoView()) },
    { label: "Exam: random questions from every level", kind: "Quiz", run: () => goTab("quiz", () => { $("#quiz-level").value = "exam"; renderQuiz(); }) },
    { label: "Dockerfile X-ray", kind: "Section", run: () => goTab("xray") },
    { label: "Fix: troubleshoot an error", kind: "Section", run: () => goTab("doctor") },
    { label: "Cheat sheet", kind: "Section", run: () => goTab("cheats", () => $("#cheat-q").focus()) },
    { label: "Docker architecture: every component explained", kind: "Section", run: () => goTab("arch") },
    ...Q.levels.map((lv) => ({ label: `${lv.id} · ${lv.title}`, hint: lv.topic, kind: "Level", run: () => goTab("path", () => scrollToEl(document.getElementById(stageId(lv.stage)))) })),
    ...Q.levels.map((lv) => ({ label: `Quiz: ${lv.id} · ${lv.topic}`, kind: "Quiz", run: () => goTab("quiz", () => { $("#quiz-level").value = lv.id; renderQuiz(); }) })),
    ...Q.doctor.map((d) => ({ label: `Troubleshoot: ${d.status}`, hint: d.error, kind: "Reference", run: () => { location.hash = "fix/" + d.id; } }))
  ];
  function renderPalette() {
    const words = paletteInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    const scenarios = Q.scenarios.map((sc) => ({ label: `Playground: ${sc.title}`, kind: "Practice", run: () => practise(sc.id) }));
    paletteItems = [...ACTIONS, ...scenarios].filter((a) => words.every((w) => `${a.label} ${a.hint || ""} ${a.kind}`.toLowerCase().includes(w))).slice(0, 8);
    paletteActive = Math.min(paletteActive, Math.max(0, paletteItems.length - 1));
    paletteList.replaceChildren(...paletteItems.map((a, i) => h("li", {
      role: "option", id: "pal-" + i, "aria-selected": String(i === paletteActive),
      onclick: () => choose(i), onmousemove: () => { if (paletteActive !== i) { paletteActive = i; renderPalette(); } }
    }, h("span.pal-label", null, a.label), h("span.pal-kind", null, a.kind))));
    if (!paletteItems.length) paletteList.append(h("li.pal-empty", null, "Nothing matches. Try a topic such as volumes or OOM."));
    paletteInput.setAttribute("aria-activedescendant", paletteItems.length ? "pal-" + paletteActive : "");
  }
  // The palette grows out of the search button and shrinks back into it; on phones it is a
  // sheet that rises from the bottom edge instead. One spring, in percent because springs
  // settle to within half a unit, drives --p from 0 to 1; the CSS turns it into scale or
  // slide, opacity, blur and the dimmed page.
  const paletteButton = $("#palette-open");
  const phone = matchMedia("(max-width: 720px)");
  const reveal = springy(() => palette.style.setProperty("--p", (reveal.at / 100).toFixed(3)));
  function openPalette() {
    if (!palette.open) {
      needAll().catch(() => {});
      paletteInput.value = "";
      paletteActive = 0;
      renderPalette();
      palette.classList.toggle("sheet", phone.matches);
      reveal.response = phone.matches ? 0.35 : 0.3;
      reveal.jump(0);
      palette.showModal();
      paletteInput.focus();
      // From the button when it is on screen; opened by keyboard without it, from the top centre.
      const from = paletteButton.getBoundingClientRect();
      const shown = from.width > 0 && from.bottom > 0;
      palette.style.setProperty("--ox", `${shown ? from.left + from.width / 2 - palette.offsetLeft : palette.offsetWidth / 2}px`);
      palette.style.setProperty("--oy", `${shown ? from.top + from.height / 2 - palette.offsetTop : 0}px`);
    }
    reveal.go(100);
  }
  const closePalette = (velocity) => reveal.go(0, { velocity, rest: () => palette.close() });
  // The sheet follows its grip down 1:1 and resists being pulled up past open. Let go past
  // half its height, or flick it down, and it leaves; otherwise it springs back.
  const sheetY = () => (1 - reveal.at / 100) * palette.offsetHeight;
  drag($(".palette-grip"), "clientY", {
    start: () => { reveal.set(reveal.at); return sheetY(); },
    move: (want) => {
      const height = palette.offsetHeight;
      const y = want < 0 ? -resist(-want, height) : want;
      reveal.set(100 - (y / height) * 100);
      return y;
    },
    release: (velocity) => {
      const speed = (-velocity / palette.offsetHeight) * 100;
      if (coast(sheetY(), velocity) > palette.offsetHeight / 2) closePalette(Math.min(speed, 0));
      else reveal.go(100, { velocity: speed, damping: Math.abs(velocity) > 300 ? 0.8 : 1 });
    }
  });
  function choose(i) {
    const action = paletteItems[i];
    if (!action) return;
    palette.close();
    action.run();
  }
  paletteInput.addEventListener("input", () => { paletteActive = 0; renderPalette(); });
  paletteInput.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = paletteItems.length;
      if (n) paletteActive = (paletteActive + (e.key === "ArrowDown" ? 1 : n - 1)) % n;
      renderPalette();
      $("#pal-" + paletteActive)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(paletteActive);
    }
  });
  // Only a click outside the panel closes it: a press that starts in the input and ends
  // elsewhere in the panel also reaches the dialog itself.
  palette.addEventListener("click", (e) => {
    const r = palette.getBoundingClientRect();
    if (e.target === palette && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) closePalette();
  });
  palette.addEventListener("cancel", (e) => { e.preventDefault(); closePalette(); });
  palette.addEventListener("close", () => reveal.jump(0));
  paletteButton.addEventListener("click", openPalette);
  if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) $("#palette-key").textContent = "⌘K";
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName);
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); openPalette(); }
    else if (e.key === "/" && !typing) { e.preventDefault(); openPalette(); }
  });

  // --- playground split ----------------------------------------------------

  // On desktop the terminal and the engine view share a row. The divider between them follows
  // a drag 1:1, resists past the limits, settles on a snap width when thrown at one, and
  // otherwise stays exactly where it is let go. The terminal's share is remembered.
  function splitter() {
    const body = $(".pg-body");
    const bar = $(".pg-split");
    // Shares are percent of the row. The terminal keeps 420px; the panel keeps 240px beside the 16px divider.
    const DEFAULT = 72, SNAPS = [72, 82, 58], MIN = 420, PANEL = 240 + 16;
    let width = 0, share = Number(store.get("split", DEFAULT)) || DEFAULT;
    const max = () => width - PANEL;
    const clamp = (px) => Math.min(Math.max(px, MIN), max());
    const pct = (px) => (px / width) * 100;
    const x = springy(() => {
      body.style.setProperty("--term", pct(x.at).toFixed(3) + "%");
      bar.setAttribute("aria-valuenow", String(Math.round(pct(x.at))));
    });
    const keep = () => { share = pct(x.at); store.set("split", Math.round(share * 10) / 10); };
    const go = (px, velocity = 0, damping = 1) => x.go(px, { velocity, damping, rest: keep });
    const measure = () => {
      width = body.getBoundingClientRect().width;
      if (!width) return; // the playground's tab is hidden
      bar.setAttribute("aria-valuemin", String(Math.round(pct(MIN))));
      bar.setAttribute("aria-valuemax", String(Math.round(pct(max()))));
      x.jump(clamp((share / 100) * width));
    };

    drag(bar, "clientX", {
      start: () => { x.set(x.at); return x.at; },
      move: (want) => {
        x.set(want < MIN ? MIN - resist(MIN - want, width) : want > max() ? max() + resist(want - max(), width) : want);
        return x.at;
      },
      release: (velocity) => {
        const aim = clamp(coast(x.at, velocity));
        const snap = SNAPS.map((s) => clamp((s / 100) * width)).reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a));
        const flick = Math.abs(velocity) > 300;
        if (flick || Math.abs(snap - aim) < 24) go(snap, velocity, flick ? 0.8 : 1);
        else if (x.at !== clamp(x.at)) go(clamp(x.at), velocity);
        else keep();
      }
    });
    bar.addEventListener("dblclick", () => go(clamp((DEFAULT / 100) * width)));
    bar.addEventListener("keydown", (e) => {
      const step = (e.shiftKey ? 0.1 : 0.02) * width;
      const to = { ArrowLeft: x.at - step, ArrowRight: x.at + step, Home: MIN, End: max(), Enter: (DEFAULT / 100) * width }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      go(clamp(to));
    });
    measure();
    onWidth(body, measure);
  }

  // --- init ----------------------------------------------------------------

  $("#quiz-level").append(h("option", { value: "exam" }, `Exam: ${EXAM_SIZE} random questions from every level`));
  for (const lv of Q.levels) $("#quiz-level").append(h("option", { value: lv.id }, quizLabel(lv)));
  $("#quiz-level").value = "00";
  $("#quiz-level").addEventListener("change", renderQuiz);
  $("#quiz-again").addEventListener("click", () => { renderQuiz(); $("#quiz-list").scrollIntoView({ block: "start" }); });
  // Pasting your own comes first; the repository's Dockerfiles follow.
  $("#xray-pick").append(h("button", { type: "button", role: "tab", "data-index": -1, onclick: () => { renderXray(-1); if (!pasted) $("#xray-input").focus(); } }, "Paste your Dockerfile"));
  Q.xray.forEach((x, i) => $("#xray-pick").append(h("button", { type: "button", role: "tab", "data-index": i, onclick: () => renderXray(i) }, x.name)));
  $("#xray-go").addEventListener("click", explainPasted);
  $("#xray-edit-btn").addEventListener("click", () => { pasted = null; renderXray(-1); $("#xray-input").focus(); });
  $("#xray-clear").addEventListener("click", () => { pasted = null; $("#xray-input").value = ""; $("#xray-error").hidden = true; renderXray(-1); $("#xray-input").focus(); });
  $("#xray-input").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) explainPasted(); });
  $("#xray-example").addEventListener("click", () => { $("#xray-input").value = Q.xrayExample.join("\n") + "\n"; explainPasted(); });
  matchMedia("(max-width: 860px)").addEventListener("change", () => renderXray(xrayPick));
  buildDoctorList();
  $("#forget").addEventListener("click", forgetEverything);
  $("#doctor-list").before(h("div.doctor-practise", { id: "doctor-best", "aria-live": "polite" }), h("div.doctor-miss", { id: "doctor-miss", "aria-live": "polite", hidden: true }));
  $("#doctor-list").after(h("p.muted", { id: "doctor-none", hidden: true }, "No problem matches. Paste the error line itself, or try an exit code (137), a word (denied, refused) or a thing (port, volume)."));
  // Search boxes are one line: a pasted multi-line error keeps a space between its lines,
  // instead of the browser running them together.
  const pasteOneLine = (input, then) => input.addEventListener("paste", (e) => {
    const text = e.clipboardData && e.clipboardData.getData("text");
    if (!text || !/[\r\n]/.test(text)) return;
    e.preventDefault();
    input.setRangeText(text.replace(/\s*[\r\n]+\s*/g, " ").trim(), input.selectionStart, input.selectionEnd, "end");
    if (then) then();
  });
  pasteOneLine($("#doctor-q"), () => renderDoctorList(true));
  pasteOneLine($("#door-q"));
  $("#doctor-q").addEventListener("input", (e) => renderDoctorList(e.inputType === "insertFromPaste"));
  // The home page's "Something broken?" box hands the pasted error to Troubleshoot.
  const doorGo = () => {
    $("#doctor-q").value = $("#door-q").value;
    goTab("doctor", () => { $("#doctor-q").focus({ preventScroll: true }); renderDoctorList(true); });
  };
  $("#door-go").addEventListener("click", doorGo);
  $("#door-q").addEventListener("keydown", (e) => { if (e.key === "Enter") doorGo(); });
  $("#cheat-q").addEventListener("input", renderCheats);
  splitter();
  renderFill();
  $("#cheat-fill-box").open = matchMedia("(min-width: 721px)").matches || Object.keys(fills).length > 0;

  // Shared with engage.js, architecture.js and playground.js.
  window.DQUI = { h, rich, practiseRow, copyLink };

  // The first screen, in one pass, so the hero, stats, path and scoreboard appear together.
  renderGuides();
  renderStage();
  renderStats();
  window.DQEngage.render();
  renderPath();
  renderXray(-1);
  show();

  // A #play/<id> link opens its scenario as soon as the playground has loaded.
  const openPlay = () => {
    if (location.hash.startsWith("#play/")) need("play").then(() => window.DQPlayground.open(location.hash.slice(6)), () => {});
  };
  openPlay();
  window.addEventListener("hashchange", openPlay);
  // Everything else loads while the reader looks at the first screen.
  (window.requestIdleCallback || ((fn) => setTimeout(fn, 200)))(() => {
    if (!$("#cheat-out").firstChild) renderCheats();
    needAll().catch(() => {});
    quizBank().then(() => { if (!$("#quiz-list").firstChild) renderQuiz(); }, () => {});
  });
})();
