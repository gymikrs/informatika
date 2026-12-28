/* ===== ANIMÁCIE A VZHĽAD – spoločný súbor pre všetky hodiny (gymrs.eu/anim.js) =====
   Iba vzhľad: body, ukladanie, PIN a vyhodnocovanie ostávajú bez zmeny.
   Hodina ho načíta riadkom <script src="anim.js"></script> pred </body>; bez neho funguje ako predtým.
   Nastavenia pre konkrétnu hodinu (nepovinné): window.ANIM_CFG = { bucketIcons: { idUlohy: { idKosa: "🎨" } }, hideSortPic: ["idUlohy"] } */
(() => {
  const STATIC = typeof render !== "function" && typeof S === "undefined" && !!document.querySelector("main h2");
  if (window.__ANIM_ON || (!STATIC && (typeof render !== "function" || typeof S === "undefined" || typeof STEPS === "undefined"))) return;
  if (STATIC) { window.S = { cur: 0, t: {} }; window.STEPS = [{ id: "static" }]; }
  window.__ANIM_ON = true; window.ANIM_VER = "1.16";
  const CFG = window.ANIM_CFG || {};
  const RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const escA = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const main = document.getElementById("main") || (STATIC ? document.querySelector("main") : null); if (!main) return;
  let lastCur = -1, LAST = null, justRan = null, justSub = null, dropRect = null;
  const typed = new Set(), prevPct = {}, prevCnt = {};
  const ATTRS = ["mc", "pick", "bucket", "place", "unplace", "tord", "tun", "tpk", "tg", "tus", "chs"];

  /* čo žiak práve klikol – len na krátku animáciu toho prvku */
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest(ATTRS.map(a => "[data-" + a + "]").join(","));
    if (!b) return; for (const a of ATTRS) if (b.dataset[a] !== undefined) { LAST = { a, v: b.dataset[a], cur: S.cur }; break; } }, true);

  /* kľúč kartičky, aby sa dala sledovať, kam sa presunula */
  const FK = el => { const d = el.dataset, v = d.pick || d.place || d.unplace || d.tord || d.tun || d.tpk || d.tus; if (v === undefined) return null; const p = v.split("|"); return p[0] + "|" + p[1]; };
  function snapshot() { const m = new Map(); $$("button", main).forEach(el => { const k = FK(el); if (k) m.set(k, el.getBoundingClientRect()); });
    if (dropRect) { m.set(dropRect.k, dropRect.r); dropRect = null; } return m; }

  /* --- vstup do zastávky: čo je nad spodným okrajom obrazovky, sa ukáže (aj pri skoku na koniec) --- */
  let pend = [], raf = 0;
  function reveal() { raf = 0; if (!pend.length) return; let k = 0; const H = innerHeight;
    pend = pend.filter(el => { if (!el.isConnected) return false; if (el.getBoundingClientRect().top < H - 30) { const d = Math.min(k++, 6) * 70;
      el.style.transitionDelay = d + "ms"; el.classList.add("wshow"); chartsReveal(el, d); themeReveal(el, d); setTimeout(() => { el.style.transitionDelay = ""; }, 1200 + d); return false; } return true; }); }
  const ask = () => { if (!raf) raf = requestAnimationFrame(reveal); };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask);
  function entry() {
    pend.forEach(el => el.classList.add("wshow")); pend = [];
    if (RM) return;
    const els = [...main.children].filter(x => !x.classList.contains("lockban"));
    els.forEach(el => { if (el.classList.contains("ublock") || el.classList.contains("tsplit") || el.classList.contains("theory")) {
        $$(":scope > .pstbody > .task > fieldset.q, :scope > .pstbody > .task > .tq, :scope > .pstbody > .task > .buckets, :scope > .pstbody > .ide", el).forEach(x => { x.classList.add("wrv"); pend.push(x); }); }
      el.classList.add("wrv"); pend.push(el); });
    pend.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    requestAnimationFrame(() => requestAnimationFrame(reveal));
  }

  /* --- farebný kód v editore --- */
  const KW = /^(import|from|as|for|in|if|elif|else|while|def|return|and|or|not|True|False|None|break|continue|pass|global)$/;
  const BI = /^(print|range|str|int|float|len|input|round|abs|min|max)$/;
  function hl2(code) {
    return code.split("\n").map(line => { let out = "", i = 0;
      while (i < line.length) { const c = line[i];
        if (c === "#") { out += `<span class="c">${escA(line.slice(i))}</span>`; break; }
        if (c === "'" || c === '"') { let j = line.indexOf(c, i + 1); if (j < 0) j = line.length - 1; out += `<span class="s">${escA(line.slice(i, j + 1))}</span>`; i = j + 1; continue; }
        if (/[0-9]/.test(c) && !/[A-Za-z_]/.test(line[i - 1] || "")) { let j = i; while (j < line.length && /[0-9.]/.test(line[j])) j++; out += `<span class="n">${line.slice(i, j)}</span>`; i = j; continue; }
        if (/[A-Za-z_]/.test(c)) { let j = i; while (j < line.length && /\w/.test(line[j])) j++; const w = line.slice(i, j), prev = line[i - 1], rest = line.slice(j);
          if (KW.test(w)) out += `<span class="k">${w}</span>`;
          else if (prev === "." && /^\s*\(/.test(rest)) out += `<span class="f">${w}</span>`;
          else if (BI.test(w) && /^\s*\(/.test(rest)) out += `<span class="b">${w}</span>`;
          else if (/^\s*=(?!=)/.test(rest) && /[(,]\s*$/.test(line.slice(0, i))) out += `<span class="p">${w}</span>`;
          else out += w;
          i = j; continue; }
        out += escA(c); i++; }
      return out; }).join("\n");
  }
  function syncEd(ta) { const w = ta.closest(".edw"); if (!w) return; const pre = w.querySelector(".hlp"), g = w.querySelector(".gut");
    pre.innerHTML = hl2(ta.value) + "\n\n"; const n = ta.value.split("\n").length; g.textContent = Array.from({ length: n }, (_, i) => i + 1).join("\n") + "\n\n";
    pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; g.scrollTop = ta.scrollTop; }
  function enhanceEditors() {
    $$("textarea[data-ied], textarea[data-ed]", main).forEach(ta => { if (ta.closest(".edw")) return;
      const cs = getComputedStyle(ta), w = document.createElement("div"), g = document.createElement("div"), box = document.createElement("div"), pre = document.createElement("pre");
      w.className = "edw"; g.className = "gut"; box.className = "edb"; pre.className = "hlp"; pre.setAttribute("aria-hidden", "true");
      ["fontFamily", "fontSize", "lineHeight", "letterSpacing", "tabSize", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"].forEach(p => { pre.style[p] = cs[p]; });
      g.style.lineHeight = cs.lineHeight; g.style.fontSize = cs.fontSize; g.style.paddingTop = cs.paddingTop;
      ta.parentNode.insertBefore(w, ta); box.appendChild(pre); box.appendChild(ta); w.appendChild(g); w.appendChild(box);
      ta.addEventListener("scroll", () => { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; g.scrollTop = ta.scrollTop; });
      syncEd(ta); });
  }
  document.addEventListener("input", e => { if (e.target.dataset && (e.target.dataset.ied || e.target.dataset.ed)) syncEd(e.target); });
  document.addEventListener("keydown", e => { if (e.target.dataset && (e.target.dataset.ied || e.target.dataset.ed)) setTimeout(() => syncEd(e.target), 0); });

  /* --- cieľový obrázok: okno tk, písací stroj, bod ukotvenia --- */
  function taskOfBlock(el) { const b = el.closest(".pstbody") || el.closest(".ublock") || main; const c = b.querySelector("[data-chs]"); return c ? c.dataset.chs.split("|")[0] : null; }
  function enhanceTargets() {
    $$(".tgt .pv", main).forEach(pv => { if (pv.classList.contains("wmini")) return; const t = taskOfBlock(pv); if (!t || typeof CH === "undefined" || !CH[t]) return;
      const sel = Math.min((S.chsel || {})[t] || 0, CH[t].length - 1), it = CH[t][sel];
      pv.classList.add("wmini"); pv.insertAdjacentHTML("afterbegin", `<div class="wt">🪶 tk · <b>takto to má vyzerať</b><span class="dots">— ▢ ✕</span></div>`);
      const svg = pv.querySelector("svg"); if (!svg) return; const texts = $$("text", svg);
      if (texts.length && texts.length <= 2 && it && it.ref) { let env = null; try { env = tkRun(it.ref); } catch (er) {}
        if (env) env.shapes.filter(s => s.t === "text").forEach(s => { const [x, y] = s.pts, W = env.canv.w, H = env.canv.h;
          svg.insertAdjacentHTML("beforeend", `<line class="wcross" x1="${x}" y1="0" x2="${x}" y2="${H}"/><line class="wcross" x1="0" y1="${y}" x2="${W}" y2="${y}"/><circle class="wdot" cx="${x}" cy="${y}" r="3.5" fill="#E53935"/><text class="wlab" x="${Math.min(x + 8, W - 70)}" y="${y > H - 20 ? y - 10 : y + 20}">(${x}, ${y})</text>`); }); }
      const key = t + ":" + sel; if (RM || typed.has(key)) return; typed.add(key);
      let dl = 0.25; texts.filter(x => !x.classList.contains("wlab")).forEach(x => { const n = Math.max(3, (x.textContent || "").length), d = Math.min(1.8, 0.07 * n + 0.3);
        x.classList.add("wtype"); x.style.setProperty("--n", n); x.style.setProperty("--d", d + "s"); x.style.setProperty("--dl", dl + "s"); dl += d * 0.6; });
    });
  }

  /* --- označenie zvolených odpovedí a pruh postupu --- */
  function prog(task, key, n, tot, word) { if (!tot) return; const pct = Math.round(100 * n / tot), from = prevPct[key] !== undefined ? prevPct[key] : 0; prevPct[key] = pct;
    const d = document.createElement("div"); d.className = "wprog" + (n === tot ? " full" : ""); d.innerHTML = `<div class="wbar"><i style="width:${from}%"></i></div><span>${n === tot ? "✓ " : ""}${word} ${n} / ${tot}</span>`;
    const cb = task.querySelector(":scope > .checkbar"); if (cb) task.insertBefore(d, cb); else task.appendChild(d);
    requestAnimationFrame(() => requestAnimationFrame(() => { const i = d.querySelector("i"); if (i) i.style.width = pct + "%"; })); }
  const BIC = CFG.bucketIcons || {}, HIDEPIC = CFG.hideSortPic || [];
  function decorate() {
    const isTest = STEPS[S.cur].id === "test", rv = typeof REVEAL === "function" && REVEAL();
    $$(".task", main).forEach((task, ti) => {
      const qs = $$(":scope > fieldset.q", task);
      if (qs.length && !isTest) {
        let n = 0; qs.forEach(q => { const s = q.querySelector(".opt.sel"); if (s) { n++; const f = q.querySelector(".hq"); if (f && !rv && !f.querySelector(".zv")) f.insertAdjacentHTML("beforeend", `<span class="zv">✓ zvolené</span>`); } });
        if (!rv) prog(task, "mc" + S.cur + ":" + ti, n, qs.length, "Zodpovedané");
      }
      const bk = task.querySelector(":scope > .buckets"); const bb = bk ? $$(".bucket[data-bucket]", bk) : [];
      if (bb.length) { const tid = bb[0].dataset.bucket.split("|")[0];
        if (HIDEPIC.includes(tid)) { const fig = task.querySelector(":scope > figure.tpic"); if (fig) fig.remove(); }
        bb.forEach(b => { const bid = b.dataset.bucket.split("|")[1], h = b.querySelector(".bh"), c = b.querySelectorAll(".bc .chipb").length;
          const ic = (BIC[tid] || {})[bid]; if (ic && h && !h.querySelector(".bic")) h.insertAdjacentHTML("afterbegin", `<span class="bic">${ic}</span>`);
          if (h && !rv) { h.insertAdjacentHTML("beforeend", `<span class="bcnt">${c}</span>`); const pk = b.dataset.bucket; if (prevCnt[pk] !== undefined && prevCnt[pk] !== c) h.querySelector(".bcnt").classList.add("jn"); prevCnt[pk] = c; } });
        if (task.querySelector(".chipb.sel[data-pick]")) bk.classList.add("armed");
        const all = $$(".chipb[data-pick]", task).length + bb.reduce((a, b) => a + b.querySelectorAll(".bc .chipb").length, 0) - $$(".bucket .chipb[data-pick]", task).length;
        const placed = bb.reduce((a, b) => a + b.querySelectorAll(".bc .chipb").length, 0);
        if (!rv && !S.t[tid]) prog(task, "s:" + tid, placed, all, "Roztriedené");
      }
    });
    if (isTest) $$(".tq .buckets", main).forEach(bk => { if (bk.parentNode.querySelector(".chipb.sel[data-tpk]")) bk.classList.add("armed"); });
    $$("[data-pick],[draggable]", main).forEach(x => x.setAttribute("draggable", "false"));
    $$(".tool select[data-sel], .mtt select", main).forEach(s => { s.classList.toggle("wpicked", !!s.value); const r = s.parentNode; if (r && r.tagName === "DIV" && s.dataset.sel) r.classList.add("wrow"); });
  }

  /* --- krátke animácie toho, čo sa práve zmenilo --- */
  function justNow() {
    if (!LAST || LAST.cur !== S.cur || RM) { LAST = null; return; }
    const { a, v } = LAST; LAST = null; const css = s => (window.CSS && CSS.escape ? CSS.escape(s) : s.replace(/"/g, '\\"'));
    if (a === "mc") { const el = main.querySelector(`[data-mc="${css(v)}"]`); if (el) { el.classList.add("jn"); const z = el.closest(".q") && el.closest(".q").querySelector(".zv"); if (z) z.classList.add("jn"); } }
    if (a === "pick" || a === "tpk") { const el = main.querySelector(`[data-${a}="${css(v)}"]`); if (el && el.classList.contains("sel")) el.classList.add("jn"); }
    if (a === "bucket" || a === "tg") { const el = main.querySelector(`[data-${a}="${css(v)}"]`); if (el) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); } }
    if (a === "chs") { const el = main.querySelector(`[data-chs="${css(v)}"]`); if (el) el.classList.add("jn"); }
  }
  function flip(snap) {
    if (RM || !snap.size) return;
    $$("button", main).forEach(el => { const k = FK(el); if (!k || !snap.has(k)) return; const o = snap.get(k), n = el.getBoundingClientRect(); const dx = o.left - n.left, dy = o.top - n.top;
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return; if (!el.animate) return;
      el.animate([{ transform: `translate(${dx}px,${dy}px)`, zIndex: 5 }, { transform: "none", zIndex: 5 }], { duration: 480, easing: "cubic-bezier(.2,.8,.2,1)" }); });
  }
  function afterRun() {
    if (!justRan) return; const k = justRan; justRan = null; if (RM) return;
    const ta = main.querySelector(`[data-ied="${k}"]`), ide = ta && ta.closest(".ide"); if (!ide) return;
    const sh = ide.querySelector(".shell"); if (sh && sh.querySelector(".e")) { sh.classList.add("shake"); return; }
    const tw = ide.querySelector(".tkwin"); if (!tw) return; tw.classList.add("open");
  }
  function afterSub() {
    if (!justSub) return; const j = justSub; justSub = null;
    const s = typeof chSub === "function" ? chSub(j.t, j.sel) : null; if (!s || (j.at !== null && s.at === j.at)) return;
    const tab = main.querySelector(`[data-chs="${j.t}|${j.sel}"]`); if (!tab) return; tab.classList.add("jn");
    if (RM) return; const blk = tab.closest(".ublock") || tab.parentNode; const n = CH[j.t][j.sel] && CH[j.t][j.sel].n;
    const st = document.createElement("div"); st.className = "wstamp"; st.innerHTML = `ODOVZDANÉ<small>${n && n.length <= 2 ? "úloha " + n : ""}</small>`;
    blk.appendChild(st); blk.classList.add("stamped"); setTimeout(() => { st.remove(); blk.classList.remove("stamped"); }, 2400);
  }

  /* --- GRAFY: stĺpce vyrastú, čiara sa nakreslí, koláč sa roztočí; pri zmene údajov sa graf plynulo prekreslí --- */
  const GEO = new Map(), SEEN = new WeakSet(), PEND = new WeakSet();
  const SPRING = "cubic-bezier(.34,1.4,.64,1)", EASE = "cubic-bezier(.2,.8,.2,1)";
  const nm = (el, a) => parseFloat(el.getAttribute(a)) || 0;
  function dark(f) { if (!f) return false; f = f.trim(); let m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(f); if (!m) return false; let h = m[1]; if (h.length === 3) h = h.split("").map(x => x + x).join("");
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.78; }
  function marks(svg) {
    const vb = svg.viewBox && svg.viewBox.baseVal, VW = vb && vb.width ? vb.width : 600;
    const R = [...svg.querySelectorAll("rect")].filter(r => { if (r.classList.contains("hit") || r.closest("defs,pattern,mask,clipPath,marker")) return false; const w = nm(r, "width"), h = nm(r, "height");
      if (w < 3 || h < 3 || (w <= 16 && h <= 16) || w > VW * 0.6 || nm(r, "rx") > 4) return false; return dark(r.getAttribute("fill")); }).map(r => ({ el: r, x: nm(r, "x"), y: nm(r, "y"), w: nm(r, "width"), h: nm(r, "height") }));
    const key = (a, b) => a.toFixed(1) + "_" + b.toFixed(1), gv = {}, gh = {};
    R.forEach(r => { (gv[key(r.w, r.y + r.h)] = gv[key(r.w, r.y + r.h)] || []).push(r); (gh[key(r.x, r.h)] = gh[key(r.x, r.h)] || []).push(r); });
    const vb2 = new Set(), hb = new Set();
    Object.values(gv).forEach(g => { if (g.length >= 2 && new Set(g.map(r => r.h.toFixed(1))).size > 1) g.forEach(r => vb2.add(r)); });
    Object.values(gh).forEach(g => { if (g.length >= 2 && new Set(g.map(r => r.w.toFixed(1))).size > 1) g.forEach(r => { if (!vb2.has(r)) hb.add(r); }); });
    /* klamlivý graf a podobné: 2 stĺpce rovnakej šírky, ktoré stoja na tej istej osi */
    const bars = [...vb2].map(r => Object.assign(r, { o: "v" })).concat([...hb].map(r => Object.assign(r, { o: "h" })));
    const pies = {}; [...svg.querySelectorAll("path")].forEach(p => { const d = p.getAttribute("d") || "", m = /^M\s*(-?[\d.]+)[ ,]\s*(-?[\d.]+)\s*L.*A/i.exec(d); if (!m || !dark(p.getAttribute("fill"))) return; const k = m[1] + "," + m[2]; (pies[k] = pies[k] || []).push(p); });
    const slices = Object.entries(pies).filter(([, a]) => a.length >= 2).flatMap(([k, a]) => a.map(el => ({ el, cx: +k.split(",")[0], cy: +k.split(",")[1] })));
    const lines = [...svg.querySelectorAll("polyline,path")].filter(p => { if ((p.getAttribute("fill") || "") !== "none" || p.getAttribute("stroke-dasharray") || p.closest("marker,defs")) return false;
      const sw = parseFloat(p.getAttribute("stroke-width") || "1"); if (sw < 2 || !dark(p.getAttribute("stroke"))) return false; try { return p.getTotalLength() > 40; } catch (e) { return false; } });
    const pts = [...svg.querySelectorAll("circle")].filter(c => { const r = nm(c, "r"); return r >= 2.5 && r <= 6.5 && dark(c.getAttribute("fill")) && !c.closest("marker,defs"); }).map(c => ({ el: c, x: nm(c, "cx"), y: nm(c, "cy") }));
    const labels = bars.length ? [...svg.querySelectorAll("text")].filter(t => { const x = nm(t, "x"), y = nm(t, "y"); return bars.some(b => b.o === "v" ? Math.abs(x - (b.x + b.w / 2)) < 3 && y < b.y + 4 && y > b.y - 24 : y > b.y && y < b.y + b.h + 6 && x >= b.x + b.w - 2 && x < b.x + b.w + 40); }) : [];
    return { bars, slices, lines, pts, labels, sig: JSON.stringify([bars.map(b => [b.o, Math.round(b.x), Math.round(b.y), Math.round(b.w), Math.round(b.h)]), slices.map(s => s.el.getAttribute("d")), lines.map(l => l.getAttribute("points") || l.getAttribute("d")), pts.map(p => [Math.round(p.x), Math.round(p.y)])]) };
  }
  const has = g => g.bars.length || g.slices.length || g.lines.length || g.pts.length > 1;
  function grow(svg, g, d0) {
    if (RM || !svg.isConnected) return; d0 = d0 || 0; const A = (el, kf, o) => { if (el.animate) el.animate(kf, Object.assign({ fill: "backwards" }, o)); };
    g.bars.forEach((b, i) => { b.el.style.transformBox = "view-box"; b.el.style.transformOrigin = b.o === "v" ? `${b.x + b.w / 2}px ${b.y + b.h}px` : `${b.x}px ${b.y + b.h / 2}px`;
      A(b.el, [{ transform: b.o === "v" ? "scaleY(0)" : "scaleX(0)" }, { transform: "none" }], { duration: 750, delay: d0 + i * 90, easing: SPRING }); });
    const lastBar = d0 + g.bars.length * 90 + 450;
    g.labels.forEach(t => A(t, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 400, delay: lastBar }));
    g.slices.forEach((s, i) => { s.el.style.transformBox = "view-box"; s.el.style.transformOrigin = `${s.cx}px ${s.cy}px`;
      A(s.el, [{ transform: "scale(0) rotate(-120deg)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 700, delay: d0 + i * 120, easing: EASE }); });
    let lineEnd = d0;
    g.lines.forEach(l => { let L = 0; try { L = l.getTotalLength(); } catch (e) {} if (!L) return; l.style.strokeDasharray = L; l.style.strokeDashoffset = L;
      const an = l.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1100, delay: d0, easing: "ease-in-out", fill: "forwards" });
      an.onfinish = () => { l.style.strokeDasharray = ""; l.style.strokeDashoffset = ""; an.cancel(); }; lineEnd = d0 + 300; });
    g.pts.forEach((p, i) => { p.el.style.transformBox = "view-box"; p.el.style.transformOrigin = `${p.x}px ${p.y}px`;
      A(p.el, [{ transform: "scale(0)" }, { transform: "scale(1.6)", offset: .7 }, { transform: "none" }], { duration: 450, delay: lineEnd + i * 110, easing: EASE }); });
  }
  function morph(svg, o, g) {
    if (RM) return; const A = (el, kf, d) => el.animate && el.animate(kf, { duration: d || 650, easing: SPRING });
    if (o.bars.length === g.bars.length && g.bars.length) g.bars.forEach((b, i) => { const a = o.bars[i]; if (!b.w || !b.h) return; const sx = a.w / b.w, sy = a.h / b.h, tx = a.x - b.x * sx, ty = a.y - b.y * sy;
      if (Math.abs(sx - 1) < 0.01 && Math.abs(sy - 1) < 0.01 && Math.abs(tx) < 0.5 && Math.abs(ty) < 0.5) return; b.el.style.transformBox = "view-box"; b.el.style.transformOrigin = "0 0";
      A(b.el, [{ transform: `matrix(${sx},0,0,${sy},${tx},${ty})` }, { transform: "none" }]); });
    else if (g.bars.length) grow(svg, { bars: g.bars, slices: [], lines: [], pts: [], labels: g.labels }, 0);
    if (g.pts.length && o.pts.length === g.pts.length) g.pts.forEach((p, i) => { const a = o.pts[i], dx = a.x - p.x, dy = a.y - p.y; if (Math.abs(dx) + Math.abs(dy) < 0.5) return; A(p.el, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }]); });
    if (g.lines.length && JSON.stringify(o.lines) !== JSON.stringify(g.lines.map(l => l.getAttribute("points") || l.getAttribute("d")))) grow(svg, { bars: [], slices: [], lines: g.lines, pts: o.pts.length === g.pts.length ? [] : g.pts, labels: [] }, 0);
    else if (g.pts.length && o.pts.length !== g.pts.length) grow(svg, { bars: [], slices: [], lines: [], pts: g.pts, labels: [] }, 0);
    if (g.slices.length && JSON.stringify(o.slices) !== JSON.stringify(g.slices.map(s => s.el.getAttribute("d")))) grow(svg, { bars: [], slices: g.slices, lines: [], pts: [], labels: [] }, 0);
    g.labels.forEach(t => t.animate && t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 250 }));
  }
  const store = g => ({ bars: g.bars.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h })), pts: g.pts.map(p => ({ x: p.x, y: p.y })), lines: g.lines.map(l => l.getAttribute("points") || l.getAttribute("d")), slices: g.slices.map(s => s.el.getAttribute("d")), sig: g.sig });
  const gio = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; gio.unobserve(x.target); const g = marks(x.target); if (has(g)) grow(x.target, g, 100); }), { threshold: 0.35 }) : null;
  function keyOf(svg, cnt) { const host = svg.closest("[id]"), hid = host && host !== main && main.contains(host) ? host.id : ""; const t = svg.querySelector("text");
    const base = STEPS[S.cur].id + "|" + hid + "|" + (svg.getAttribute("aria-label") || "") + "|" + (t ? t.textContent.slice(0, 24) : "") + "|" + svg.querySelectorAll("*").length; cnt[base] = (cnt[base] || 0) + 1; return base + "#" + cnt[base]; }
  function chartsScan(root, fresh) {
    const cnt = {}; [...main.querySelectorAll("svg")].forEach(svg => { if (svg.closest(".wghost")) return; const k = keyOf(svg, cnt); if (root && !root.contains(svg)) return; if (SEEN.has(svg)) return; SEEN.add(svg);
      const g = marks(svg); if (!has(g)) return; const o = GEO.get(k); GEO.set(k, store(g));
      if (o && !fresh) { if (o.sig !== g.sig) morph(svg, o, g); return; }
      if (RM) return; const hid = svg.closest(".wrv:not(.wshow)"); if (hid) { PEND.add(svg); return; }
      const r = svg.getBoundingClientRect(); if (r.top < innerHeight - 40 && r.bottom > 0) grow(svg, g, 150); else if (gio) gio.observe(svg); });
  }
  function chartsReveal(el, d) { [el, ...el.querySelectorAll("svg")].forEach(svg => { if (!PEND.has(svg)) return; PEND.delete(svg); const g = marks(svg);
    const r = svg.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) grow(svg, g, d + 250); else if (gio) gio.observe(svg); }); }
  const inCard = ms => ms.every(m => m.target && m.target.closest && m.target.closest(".wfx-card"));
  let moT = 0; new MutationObserver(ms => { if (inCard(ms) || moT) return; moT = requestAnimationFrame(() => { moT = 0; chartsScan(null, false); try { themeScan(); } catch (e) {} }); }).observe(main, { childList: true, subtree: true });

  /* --- body úlohy v Exceli: splnený bod „vyskočí“ --- */
  if (typeof goalsLive === "function") { const _gl = goalsLive; goalsLive = function () { const before = new Set($$(".gls li.ok").map(li => li.closest(".gls").dataset.gid + ":" + li.dataset.gi)); const r = _gl.apply(this, arguments);
    if (!RM) $$(".gls li.ok").forEach(li => { const k = li.closest(".gls").dataset.gid + ":" + li.dataset.gi; if (!before.has(k)) { li.classList.remove("jn"); void li.offsetWidth; li.classList.add("jn"); } }); return r; }; }

  /* --- VÝSLEDOK: body sa napočítajú, známka dopadne ako pečiatka, pruhy zastávok vyrastú, pri 1 a 2 konfety --- */
  let resDone = null, revWas = !!S.revealed;
  function confetti() {
    if (RM) return; const c = document.createElement("canvas"); c.className = "wconf"; document.body.appendChild(c); const x = c.getContext("2d");
    const W = c.width = innerWidth, H = c.height = innerHeight, col = ["#2F5BEA", "#F2A516", "#12805A", "#E53935", "#8E24AA", "#00ACC1", "#FFD54F"];
    const P = Array.from({ length: 140 }, (_, i) => ({ x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3, c: col[i % col.length] }));
    const t0 = performance.now(); (function f(t) { const e = t - t0; x.clearRect(0, 0, W, H); P.forEach(p => { p.vy += 0.32; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.a += p.va;
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - e / 3200); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (e < 3200) requestAnimationFrame(f); else c.remove(); })(t0); }
  function resultFx() {
    if (STEPS[S.cur].id !== "vysledok" || !S.t || !(S.t.test || (window.__DUS_ON && S.finished))) return;
    const box = main.querySelector(".result"); if (!box) return;
    const nEl = box.querySelector(".big .n, .bign .n"), gEl = box.querySelector(".grade"), total = nEl ? parseInt(nEl.textContent, 10) || 0 : 0;
    const of = box.querySelector(".big .of, .bign .of"), m = of && /z\s*(\d+)/.exec(of.textContent), max = m ? +m[1] : 0, pct = max ? Math.round(total / max * 100) : 0;
    const g = gEl ? parseInt(gEl.querySelector("b").textContent, 10) : 0; if (gEl) gEl.classList.add("wg" + g);
    const big = box.querySelector(".big, .bign"); if (big && !box.querySelector(".wpbar")) big.insertAdjacentHTML("afterend", `<div class="wpbar"><i></i></div>`);
    const rows = $$("tbody tr", box); rows.forEach(tr => { const td = tr.children[1], mm = td && /(\d+)\s*\/\s*(\d+)/.exec(td.textContent); if (!mm || td.querySelector(".wrbar")) return;
      const p = +mm[2] ? Math.round(+mm[1] / +mm[2] * 100) : 0; td.insertAdjacentHTML("beforeend", `<span class="wrbar"><i data-w="${p}" class="${p >= 75 ? "hi" : p >= 50 ? "mid" : "lo"}"></i></span>`); });
    const key = (S.finished || 0) + ":" + total, first = resDone !== key; resDone = key;
    const fill = () => { const pb = box.querySelector(".wpbar i"); if (pb) pb.style.width = pct + "%"; $$(".wrbar i", box).forEach(i => { i.style.width = i.dataset.w + "%"; }); };
    if (!first || RM) { box.classList.add("wfin"); fill(); return; }
    box.classList.add("wanim"); if (nEl) nEl.textContent = "0";
    requestAnimationFrame(() => requestAnimationFrame(() => { const pb = box.querySelector(".wpbar i"); if (pb) pb.style.width = pct + "%"; }));
    const dur = Math.min(2200, 600 + total * 25), t0 = performance.now();
    (function step(t) { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); if (nEl && nEl.isConnected) nEl.textContent = Math.round(total * e);
      if (k < 1) return requestAnimationFrame(step);
      if (nEl) { nEl.classList.add("wbump"); } box.classList.add("wfin");
      setTimeout(() => { $$(".wrbar i", box).forEach((i, n) => setTimeout(() => { i.style.width = i.dataset.w + "%"; }, n * 120)); }, 300);
      if (g && g <= 2) setTimeout(confetti, 450); })(t0);
  }
  function revealFx() { const now = !!S.revealed; if (now && !revWas && !RM) { const n = document.getElementById("revnote"); if (n) { n.classList.add("wunlock"); n.insertAdjacentHTML("afterbegin", "🔓 "); } } revWas = now; }

  /* ===== KRESLENIE KROK ZA KROKOM: korytnačka (Kvarta) a tkinter (3. ročník) =====
     Variant A: po spustení kreslí samo postupne (🐢 / 🐇 / ⚡ hneď).  Variant B: kreslí hneď, postupne až po kliknutí na ▶. */
  const LS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const DRAW_VAR = () => (CFG.demoDraw && LS("animDrawVar")) || CFG.drawVariant || window.ANIM_DRAW_VARIANT || "A";
  const DRAW_SPD = () => LS("animDrawSpeed") || "slow";
  let RUNFLAG = false; const DSIG = new Map(), PLAY = new Map();
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-run],[data-irun]"); if (b) RUNFLAG = b.dataset.run || b.dataset.irun; }, true);
  document.addEventListener("keydown", e => { if (e.key === "F5" && e.target.dataset && (e.target.dataset.ed || e.target.dataset.ied)) RUNFLAG = e.target.dataset.ed || e.target.dataset.ied; }, true);
  /* značky: ktorý riadok programu nakreslil ktorú čiaru / tvar */
  let CUR = "";
  if (typeof execOne === "function" && typeof step === "function" && typeof turtleSVG === "function") {
    const _ex = execOne; execOne = function (W, c) { CUR = c; return _ex.apply(this, arguments); };
    const _st = step; step = function (W) { const n = W && W.segs ? W.segs.length : 0; const r = _st.apply(this, arguments); if (W && W.segs) for (let i = n; i < W.segs.length; i++) W.segs[i].src = CUR; return r; };
    const _ts = turtleSVG; turtleSVG = function (W, vb) { const out = _ts.apply(this, arguments); if (vb || !W || !W.segs) return out; const k = out.indexOf("</g>") + 4; if (k < 4) return out; let i = 0;
      return out.slice(0, k) + out.slice(k).replace(/<(line|circle) /g, (m, t) => { const g = W.segs[i++]; return `<${t} data-wseg="${i - 1}" data-src="${escA((g && g.src) || "").replace(/"/g, "&quot;")}" `; }); };
  }
  if (typeof tkSVG === "function") {
    const _tk = tkSVG; tkSVG = function (env, opt) { const out = _tk.apply(this, arguments); if (!env || !env.canv || !env.packed || !env.shapes || !env.shapes.length) return out;
      try { const base = _tk.call(this, Object.assign({}, env, { shapes: [] }), opt); if (!/<\/svg>$/.test(base) || !/<\/svg>$/.test(out)) return out;
        const parts = env.shapes.map((sh, i) => { const s = _tk.call(this, Object.assign({}, env, { shapes: [sh] }), opt); return `<g data-wsh="${i}" data-ln="${sh.line || 0}">${s.slice(base.length - 6, -6)}</g>`; });
        return base.slice(0, -6) + parts.join("") + "</svg>"; } catch (e) { return out; } };
  }
  function edOf(svg) { const box = svg.closest(".ws,.ide,.ublock,.task") || main; return box.querySelector("textarea[data-ed],textarea[data-ied]"); }
  function lineOfSrc(ta, src) { if (!ta || !src) return 0; const L = ta.value.split("\n"); for (let i = 0; i < L.length; i++) { const c = L[i].replace(/#.*$/, "").trim(); if (c && c.split(";").map(s => s.trim()).includes(src)) return i + 1; } return 0; }
  function hl(ta, ln) { const w = ta && ta.closest(".edw"); if (!w) return; const box = w.querySelector(".edb"); let b = box.querySelector(".hlline");
    if (!ln) { if (b) b.style.opacity = 0; return; } if (!b) { b = document.createElement("div"); b.className = "hlline"; box.insertBefore(b, box.firstChild); }
    const cs = getComputedStyle(ta), lh = parseFloat(cs.lineHeight) || 22, pt = parseFloat(cs.paddingTop) || 10; b.style.height = lh + "px"; b.style.top = (pt + (ln - 1) * lh - ta.scrollTop) + "px"; b.style.opacity = 1;
    const top = pt + (ln - 1) * lh; if (top < ta.scrollTop || top + lh > ta.scrollTop + ta.clientHeight) { ta.scrollTop = Math.max(0, top - ta.clientHeight / 2); b.style.top = (top - ta.scrollTop) + "px"; } }
  function itemsOf(svg) {
    const tur = $$("[data-wseg]", svg); if (tur.length) return { kind: "t", items: tur.map(el => ({ el, src: el.dataset.src })), sig: tur.map(el => el.getAttribute("x1") + "," + el.getAttribute("y1") + "," + el.getAttribute("x2") + "," + el.getAttribute("y2") + el.getAttribute("cx") + el.getAttribute("stroke")) };
    const tk = $$("g[data-wsh]", svg); if (tk.length) return { kind: "k", items: tk.map(el => ({ el, ln: +el.dataset.ln })), sig: tk.map(el => el.innerHTML.length + ":" + el.dataset.ln + ":" + el.innerHTML.slice(0, 60)) };
    return null; }
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function play(svg, key, from, speed) {
    const I = itemsOf(svg); if (!I || RM) return; const tok = {}; PLAY.set(key, tok); const ta = edOf(svg), live = () => PLAY.get(key) === tok && svg.isConnected;
    const it = I.items.slice(from), slow = speed !== "fast";
    const head = I.kind === "t" ? [...svg.querySelectorAll("g[transform]")].pop() : null, headT = head ? head.getAttribute("transform") : null;
    it.forEach(x => { x.el.style.opacity = 0; });
    svg.closest(".win") && svg.closest(".win").classList.add("wdrawing");
    let lens = it.map(x => { const e = x.el; return e.tagName === "line" ? Math.hypot(+e.getAttribute("x2") - +e.getAttribute("x1"), +e.getAttribute("y2") - +e.getAttribute("y1")) : 0; });
    let per = I.kind === "t" ? lens.map(l => Math.max(slow ? 90 : 25, l / (slow ? 0.13 : 0.55))) : it.map(() => slow ? 650 : 200);
    const tot = per.reduce((a, b) => a + b, 0), cap = slow ? 24000 : 6000; if (tot > cap) per = per.map(p => p * cap / tot);
    if (head) { head.style.transformBox = "view-box"; head.style.transformOrigin = "0 0"; }
    for (let i = 0; i < it.length; i++) { if (!live()) return; const x = it[i], e = x.el, d = per[i];
      hl(ta, I.kind === "t" ? lineOfSrc(ta, x.src) : x.ln); e.style.opacity = "";
      if (I.kind === "t") {
        if (e.tagName === "line") { const L = lens[i] || 1, x1 = +e.getAttribute("x1"), y1 = +e.getAttribute("y1"), x2 = +e.getAttribute("x2"), y2 = +e.getAttribute("y2"), ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
          e.style.strokeDasharray = L; e.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: d, easing: "linear", fill: "forwards" });
          if (head) { head.removeAttribute("transform"); head.animate([{ transform: `translate(${x1}px,${y1}px) rotate(${ang}deg)` }, { transform: `translate(${x2}px,${y2}px) rotate(${ang}deg)` }], { duration: d, easing: "linear", fill: "forwards" }); }
        } else e.animate([{ transform: "scale(0)" }, { transform: "scale(1.4)", offset: .7 }, { transform: "none" }], { duration: Math.max(120, d), easing: "ease-out" });
      } else {
        const t = e.querySelector("text"), ln = e.querySelector("line,polyline");
        if (t && !e.querySelector("rect,ellipse,polygon:not([points*=' '])")) { const n = Math.max(3, (t.textContent || "").length); e.animate([{ clipPath: "inset(-30% 100% -30% 0)" }, { clipPath: "inset(-30% -5% -30% 0)" }], { duration: d * 1.3, easing: `steps(${n})`, fill: "both" }); }
        else if (ln) { [...e.querySelectorAll("line,polyline")].forEach(l => { let L = 0; try { L = l.getTotalLength(); } catch (er) {} if (!L) return; l.style.strokeDasharray = L; l.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: d, fill: "forwards" }); });
          [...e.querySelectorAll("polygon")].forEach(p => p.animate([{ opacity: 0 }, { opacity: 0, offset: .8 }, { opacity: 1 }], { duration: d })); }
        else { e.style.transformBox = "fill-box"; e.style.transformOrigin = "center"; e.animate([{ transform: "scale(.2)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1, offset: .7 }, { transform: "none", opacity: 1 }], { duration: d, easing: "ease-out" }); }
      }
      await sleep(d + (I.kind === "t" ? 0 : (slow ? 120 : 30)));
    }
    if (!live()) return; hl(ta, 0); it.forEach(x => { x.el.style.strokeDasharray = ""; x.el.getAnimations().forEach(a => a.cancel()); [...x.el.querySelectorAll("*")].forEach(c => { c.style.strokeDasharray = ""; c.getAnimations().forEach(a => a.cancel()); }); });
    if (head) { head.getAnimations().forEach(a => a.cancel()); head.setAttribute("transform", headT); head.style.transform = ""; }
    svg.closest(".win") && svg.closest(".win").classList.remove("wdrawing"); PLAY.delete(key);
  }
  function toolbar(win, key, svg) {
    const wt = win.querySelector(".wt"); if (!wt || wt.querySelector(".wdtb")) return; const v = DRAW_VAR(), sp = DRAW_SPD();
    const b = document.createElement("span"); b.className = "wdtb";
    b.innerHTML = v === "A" ? `<button data-wdsp="slow" class="${sp === "slow" ? "on" : ""}" title="Kresliť pomaly">🐢</button><button data-wdsp="fast" class="${sp === "fast" ? "on" : ""}" title="Kresliť rýchlo">🐇</button><button data-wdsp="instant" class="${sp === "instant" ? "on" : ""}" title="Nakresliť hneď">⚡</button>`
      : `<button data-wdplay="slow" title="Prehrať kreslenie pomaly">▶ 🐢 postupne</button><button data-wdplay="fast" title="Prehrať kreslenie rýchlo">🐇</button>`;
    b.dataset.wdkey = key; wt.insertBefore(b, wt.querySelector(".dots"));
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-wdsp],[data-wdplay]"); if (!b) return; e.stopPropagation(); e.preventDefault();
    const tb = b.closest(".wdtb"), key = tb.dataset.wdkey, win = tb.closest(".win"), svg = win && win.querySelector("svg");
    if (b.dataset.wdsp) { LS("animDrawSpeed", b.dataset.wdsp); $$(".wdtb [data-wdsp]").forEach(x => x.classList.toggle("on", x.dataset.wdsp === b.dataset.wdsp)); if (b.dataset.wdsp === "instant") { PLAY.clear(); } else if (svg) play(svg, key, 0, b.dataset.wdsp); return; }
    if (svg) play(svg, key, 0, b.dataset.wdplay); }, true);
  function drawScan() {
    const run = RUNFLAG; RUNFLAG = false; const cur = STEPS[S.cur].id; let idx = 0;
    $$(".twin svg, .tkwin .body svg", main).forEach(svg => { const key = cur + ":" + (idx++), I = itemsOf(svg), win = svg.closest(".win"); if (!I) { DSIG.delete(key); return; }
      if (win) toolbar(win, key, svg);
      const prev = DSIG.get(key), sig = I.sig; DSIG.set(key, sig);
      if (DRAW_VAR() !== "A" || DRAW_SPD() === "instant" || RM) return;
      const ta = win && win.closest(".ws,.ide") ? edOf(svg) : null; if (run && ta && (ta.dataset.ed || ta.dataset.ied) === run) return play(svg, key, 0, DRAW_SPD());
      if (prev && sig.length > prev.length && prev.every((s, i) => s === sig[i])) play(svg, key, prev.length, DRAW_SPD()); });
  }
  if (CFG.demoDraw) { const p = document.createElement("div"); p.className = "wdemo"; const v = DRAW_VAR();
    p.innerHTML = `<b>Ukážka kreslenia:</b><button data-wdv="A" class="${v === "A" ? "on" : ""}">A – kreslí samo postupne</button><button data-wdv="B" class="${v === "B" ? "on" : ""}">B – hneď, postupne na ▶</button>`;
    document.body.appendChild(p); p.addEventListener("click", e => { const b = e.target.closest("[data-wdv]"); if (!b) return; LS("animDrawVar", b.dataset.wdv); location.reload(); }); }

  /* ===== EXCEL: pri písaní vzorca sa odkazované bunky orámujú farbou ako v Exceli, zmenená bunka „blikne“ ===== */
  const XLC = ["#1F6FD1", "#D13438", "#7A3FC2", "#13A10E", "#E3740B", "#0E8A8A", "#B8358F"];
  const XLRE = /(\$?)([A-Z]{1,2})(\$?)(\d{1,4})(?::(\$?)([A-Z]{1,2})(\$?)(\d{1,4}))?(?![A-Za-z(\d])/g;
  const colN = s => s.split("").reduce((a, ch) => a * 26 + ch.charCodeAt(0) - 64, 0) - 1, colS = n => { let s = ""; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
  function xlRefs(f) { const out = [], seen = {}; let m; XLRE.lastIndex = 0; const src = f.toUpperCase();
    while ((m = XLRE.exec(src))) { const pre = src[m.index - 1] || ""; if (/[A-Z_!\]'.]/.test(pre)) continue; const key = m[0].replace(/\$/g, ""); if (seen[key] === undefined) seen[key] = Object.keys(seen).length;
      out.push({ i: m.index, len: m[0].length, c1: colN(m[2]), r1: +m[4], c2: m[6] ? colN(m[6]) : colN(m[2]), r2: m[8] ? +m[8] : +m[4], col: XLC[seen[key] % XLC.length] }); } return out; }
  function xlMirror(inp, f, refs) { let mir = inp.parentNode.querySelector(":scope > .wxmir"); if (!refs.length || f[0] !== "=") { if (mir) mir.remove(); inp.classList.remove("wxcol"); return; }
    if (!mir) { mir = document.createElement("div"); mir.className = "wxmir"; inp.parentNode.insertBefore(mir, inp); }
    const cs = getComputedStyle(inp); ["fontFamily", "fontSize", "fontWeight", "letterSpacing", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom", "borderLeftWidth", "borderTopWidth", "lineHeight", "textAlign"].forEach(p => { mir.style[p] = cs[p]; });
    mir.style.left = inp.offsetLeft + "px"; mir.style.top = inp.offsetTop + "px"; mir.style.width = inp.offsetWidth + "px"; mir.style.height = inp.offsetHeight + "px"; mir.style.zIndex = (parseInt(cs.zIndex, 10) || 1) + 1;
    let h = "", p = 0; refs.forEach(r => { h += escA(f.slice(p, r.i)) + `<b style="color:${r.col}">${escA(f.slice(r.i, r.i + r.len))}</b>`; p = r.i + r.len; }); h += escA(f.slice(p));
    mir.innerHTML = `<span style="display:inline-block;transform:translateX(${-inp.scrollLeft}px)">${h}</span>`; inp.classList.add("wxcol"); }
  function xlBoxes(rx, refs, gsel, cell) { gsel = gsel || ".rx-grid"; cell = cell || (ref => rx.querySelector(`td[data-rc="${ref}"]`)); const grid = rx.querySelector(gsel); if (!grid) return; let lay = grid.querySelector(":scope > .wxlay");
    if (!refs.length) { if (lay) lay.remove(); return; } if (!lay) { lay = document.createElement("div"); lay.className = "wxlay"; grid.appendChild(lay); }
    const g = grid.getBoundingClientRect(), html = [];
    refs.forEach(r => { const a = cell(colS(Math.min(r.c1, r.c2)) + Math.min(r.r1, r.r2)), b = cell(colS(Math.max(r.c1, r.c2)) + Math.max(r.r1, r.r2)); if (!a || !b) return;
      const A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), x = A.left - g.left + grid.scrollLeft, y = A.top - g.top + grid.scrollTop;
      html.push(`<div class="wxbox" style="left:${x - 1}px;top:${y - 1}px;width:${B.right - A.left + 1}px;height:${B.bottom - A.top + 1}px;--c:${r.col}"><i></i><i></i><i></i><i></i></div>`); });
    const sig = html.join(""); if (lay.dataset.sig !== sig) { lay.innerHTML = sig; lay.dataset.sig = sig; } }
  const XLVAL = new Map();
  function xlScan() {
    $$(".rx[id^='rx-']", main).forEach(rx => {
      const inp = rx.querySelector(".rx-in.on") || (document.activeElement && document.activeElement.classList && document.activeElement.classList.contains("rx-fb") && rx.contains(document.activeElement) ? document.activeElement : null);
      const fb = rx.querySelector(".rx-fb"), f = inp ? inp.value : "", refs = inp && f[0] === "=" ? xlRefs(f) : [];
      xlBoxes(rx, refs); if (inp) xlMirror(inp, f, refs); if (fb && fb !== inp) xlMirror(fb, fb.value, inp ? refs : []);
      if (inp) return; const prev = XLVAL.get(rx.id) || {}, now = {}; let changed = [];
      $$("td[data-rc]", rx).forEach(td => { const v = td.textContent; now[td.dataset.rc] = v; if (prev.__ok && prev[td.dataset.rc] !== v && v.trim() !== "") changed.push(td); });
      now.__ok = true; XLVAL.set(rx.id, now); if (!RM && changed.length && changed.length <= 6) changed.forEach(td => { td.classList.remove("wxflash"); void td.offsetWidth; td.classList.add("wxflash"); });
    });
    $$(".qxl[id^='qx-']", main).forEach(qx => { const k = qx.id.slice(3), fi = qx.querySelector(".qfi"), f = fi ? fi.value : "", refs = f[0] === "=" ? xlRefs(f) : [];
      xlBoxes(qx, refs, ".qgw", ref => qx.querySelector(`td[data-qc="${k}|${ref}"]`)); if (fi) xlMirror(fi, f, refs);
      const prev = XLVAL.get(qx.id) || {}, now = {}, changed = [];
      $$("td[data-qc]", qx).forEach(td => { const v = td.textContent, r = td.dataset.qc; now[r] = v; if (prev.__ok && prev[r] !== v && v.trim() !== "") changed.push(td); });
      now.__ok = true; XLVAL.set(qx.id, now); if (!RM && changed.length && changed.length <= 6) changed.forEach(td => { td.classList.remove("wxflash"); void td.offsetWidth; td.classList.add("wxflash"); }); }); }
  let xlT = 0; const xlAsk = () => { if (xlT) return; xlT = requestAnimationFrame(() => { xlT = 0; try { xlScan(); } catch (e) {} }); };
  ["input", "focusin", "focusout", "keyup", "click"].forEach(ev => document.addEventListener(ev, e => { if (e.target && e.target.closest && e.target.closest(".rx,.qxl")) setTimeout(xlAsk, 0); }));
  document.addEventListener("scroll", e => { if (e.target && e.target.classList && (e.target.classList.contains("rx-in") || e.target.classList.contains("rx-fb"))) xlAsk(); }, true);
  new MutationObserver(ms => { if (!inCard(ms)) xlAsk(); }).observe(main, { childList: true, subtree: true });

  /* ===== OBRÁZKY V TEÓRII: šípky ožijú, kroky 1 → 2 → 3 sa rozsvietia, riadky tabuliek sa objavia postupne ===== */
  let wuid = 0;
  function arrowsAlive(svg) { if (RM || svg.dataset.wfx) return; svg.dataset.wfx = 1; let n = 0;
    [...svg.querySelectorAll("line[marker-end],path[marker-end],polyline[marker-end],line[marker-start],path[marker-start]")].forEach(el => { if (n >= 8 || el.closest("defs,marker")) return;
      let L = 0; try { L = el.getTotalLength(); } catch (e) {} if (L < 30) return; const col = el.getAttribute("stroke") || "#2F5BEA"; let d;
      if (el.tagName === "line") { const a = ["x1", "y1", "x2", "y2"].map(k => +el.getAttribute(k) || 0); d = el.getAttribute("marker-end") ? `M${a[0]} ${a[1]}L${a[2]} ${a[3]}` : `M${a[2]} ${a[3]}L${a[0]} ${a[1]}`; }
      else if (el.tagName === "polyline") d = "M" + (el.getAttribute("points") || "").trim().replace(/\s+/g, " L"); else d = el.getAttribute("d");
      if (!d) return; const tr = el.getAttribute("transform"), dur = Math.max(1.1, Math.min(2.6, L / 90));
      el.insertAdjacentHTML("afterend", `<circle class="wflow" opacity="0" r="${Math.max(2.5, Math.min(4.5, (parseFloat(el.getAttribute("stroke-width")) || 1.5) + 1.5))}" fill="${col}"${tr ? ` transform="${tr}"` : ""}><animateMotion dur="${dur}s" repeatCount="indefinite" begin="${(n * 0.35).toFixed(2)}s" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.12;.85;1" dur="${dur}s" repeatCount="indefinite" begin="${(n * 0.35).toFixed(2)}s"/></circle>`); n++; }); }
  function linksAlive(svg) { if (RM || svg.dataset.wlx) return; svg.dataset.wlx = 1;
    const N = [...svg.querySelectorAll("rect,circle,ellipse")].map(e => { if (e.closest("defs,marker")) return null; if (e.tagName === "rect") { const w = nm(e, "width"), h = nm(e, "height"); return w >= 14 && h >= 14 && w <= 120 && h <= 110 ? { x1: nm(e, "x"), y1: nm(e, "y"), x2: nm(e, "x") + w, y2: nm(e, "y") + h } : null; }
      const r = e.tagName === "circle" ? nm(e, "r") : Math.max(nm(e, "rx"), nm(e, "ry")); return r >= 7 && r <= 50 ? { x1: nm(e, "cx") - r, y1: nm(e, "cy") - r, x2: nm(e, "cx") + r, y2: nm(e, "cy") + r } : null; }).filter(Boolean)
      .concat([...svg.querySelectorAll("text")].filter(t => [...(t.textContent || "").trim()].length <= 2 && /[^\w\s.,:;()+\-=]/.test(t.textContent)).map(t => { try { const b = t.getBBox(); return b.width ? { x1: b.x, y1: b.y, x2: b.x + b.width, y2: b.y + b.height } : null; } catch (e) { return null; } }).filter(Boolean));
    if (N.length < 3) return; const near = (x, y) => N.some(b => x >= b.x1 - 7 && x <= b.x2 + 7 && y >= b.y1 - 7 && y <= b.y2 + 7);
    const L = [...svg.querySelectorAll("line")].filter(l => { if (l.getAttribute("marker-end") || l.getAttribute("marker-start") || l.closest("defs,marker,pattern") || l.getAttribute("transform") || l.closest("[transform*='rotate']")) return false;
      const a = ["x1", "y1", "x2", "y2"].map(k => nm(l, k)), len = Math.hypot(a[2] - a[0], a[3] - a[1]); if (len < 35 || len > 420) return false;
      const st = l.getAttribute("stroke") || ""; if (!st || st === "none" || /^#(E|F|D)[0-9A-F]/i.test(st)) return false; return near(a[0], a[1]) && near(a[2], a[3]); });
    if (L.length < 2) return; L.slice(0, 10).forEach((l, i) => { const a = ["x1", "y1", "x2", "y2"].map(k => nm(l, k)), d = i % 2 ? `M${a[2]} ${a[3]}L${a[0]} ${a[1]}` : `M${a[0]} ${a[1]}L${a[2]} ${a[3]}`, dur = Math.max(1.2, Math.min(2.4, Math.hypot(a[2] - a[0], a[3] - a[1]) / 70)), bg = (i * 0.45 % 2.4).toFixed(2);
      l.insertAdjacentHTML("afterend", `<rect class="wflow" opacity="0" x="-4.5" y="-3.5" width="9" height="7" rx="2" fill="#F2A516" stroke="#fff" stroke-width="1"><animateMotion dur="${dur}s" repeatCount="indefinite" begin="${bg}s" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.1;.88;1" dur="${dur}s" repeatCount="indefinite" begin="${bg}s"/></rect>`); }); }
  function stepsGlow(svg, d0) { if (RM) return; const T = [...svg.querySelectorAll("text")].filter(t => /^\s*[1-9]\s*$/.test(t.textContent)); if (T.length < 3) return;
    const C = [...svg.querySelectorAll("circle,rect")]; const badge = t => { const x = nm(t, "x"), y = nm(t, "y"); return C.find(c => c.tagName === "circle" ? Math.abs(nm(c, "cx") - x) < 4 && Math.abs(nm(c, "cy") - y) < 12 && nm(c, "r") < 22 : false); };
    const S2 = T.map(t => ({ n: +t.textContent.trim(), t, c: badge(t) })).filter(x => x.c).sort((a, b) => a.n - b.n); if (S2.length < 3 || S2[0].n !== 1) return;
    S2.forEach((x, i) => { [x.c, x.t].forEach(e => { e.style.transformBox = "fill-box"; e.style.transformOrigin = "center"; });
      const o = { duration: 700, delay: d0 + 250 + i * 450, easing: "cubic-bezier(.34,1.56,.64,1)" };
      x.c.animate([{ transform: "scale(1)" }, { transform: "scale(1.45)", filter: "drop-shadow(0 0 6px rgba(242,165,22,.9))" }, { transform: "scale(1)" }], o);
      x.t.animate([{ transform: "scale(1)" }, { transform: "scale(1.45)" }, { transform: "scale(1)" }], o); }); }
  function rowsIn(el, d0) { if (RM) return; $$("table.rtab tbody tr, .theory table tbody tr", el).forEach((tr, i) => { if (tr.dataset.wfx) return; tr.dataset.wfx = 1; if (i > 14) return;
    tr.animate([{ opacity: 0, transform: "translateX(-14px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: d0 + 150 + i * 90, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); }); }
  function themeReveal(el, d) { try { rowsIn(el, d); $$("svg", el).forEach(svg => { if (svg.closest(".hq,.tqfig,.twin,.tkwin,.wghost,.rx,.qxl,.wfx-card")) return; stepsGlow(svg, d); }); } catch (e) {} }
  function themeScan() { $$("svg", main).forEach(svg => { if (svg.closest(".hq,.tqfig,.twin,.tkwin,.wghost,.rx,.qxl,.scr,.tgt,#axbox,.wfx-card")) return; try { arrowsAlive(svg); linksAlive(svg); } catch (e) {} }); }

  /* ===== ČASŤ C: animované ilustrácie k teórii podľa témy hodiny (neprezrádzajú odpovede úloh) ===== */
  const LESSON = (location.pathname.split("/").pop() || "").replace(/\.html$/i, "").replace(/-UKAZKA$/i, "");
  const card = (title, svg, cap, extra) => { const d = document.createElement("figure"); d.className = "wfx-card"; d.innerHTML = `<div class="wfx-h">🎬 ${title}</div>${svg}${extra || ""}<figcaption>${cap}</figcaption>`; return d; };
  const alive = el => el.isConnected;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  function bitsCard() {
    const W = [128, 64, 32, 16, 8, 4, 2, 1];
    let s = `<svg viewBox="0 0 560 190" role="img" aria-label="Bitové žiarovky"><defs><radialGradient id="wbulb"><stop offset="0" stop-color="#FFF6B0"/><stop offset=".6" stop-color="#FFD43B"/><stop offset="1" stop-color="#F2A516"/></radialGradient></defs>`;
    W.forEach((w, i) => { const x = 46 + i * 66; s += `<text x="${x}" y="22" text-anchor="middle" font-size="13" fill="#566381" font-weight="700">${w}</text><g class="wb" data-i="${i}"><circle cx="${x}" cy="66" r="24" fill="#E6EAF2" stroke="#9AA7C4" stroke-width="2"/><rect x="${x - 9}" y="90" width="18" height="12" rx="3" fill="#9AA7C4"/></g><text class="wbit" x="${x}" y="130" text-anchor="middle" font-size="26" font-weight="800" fill="#16213A" font-family="Consolas,monospace">0</text>`; });
    s += `<text class="wsum" x="280" y="176" text-anchor="middle" font-size="17" fill="#1E3FA8" font-weight="700"> </text></svg>`;
    const c = card("Bitové žiarovky: každý bit má svoju váhu", s, "Rozsvietená žiarovka = bit <b>1</b>. Hodnota čísla je súčet váh rozsvietených žiaroviek.");
    (async () => { await wait(600); const set = n => { const B = c.querySelectorAll(".wb circle"), T = c.querySelectorAll(".wbit"); let parts = [];
        W.forEach((w, i) => { const on = (n & w) > 0; B[i].setAttribute("fill", on ? "url(#wbulb)" : "#E6EAF2"); B[i].setAttribute("stroke", on ? "#E09B00" : "#9AA7C4"); B[i].style.filter = on ? "drop-shadow(0 0 8px rgba(255,200,0,.9))" : ""; T[i].textContent = on ? "1" : "0"; T[i].setAttribute("fill", on ? "#B07400" : "#16213A"); if (on) parts.push(w); });
        c.querySelector(".wsum").textContent = n ? parts.join(" + ") + " = " + n : "0 = 0"; };
      while (alive(c)) { for (const w of [1, 2, 4, 8, 16, 32, 64, 128]) { if (!alive(c)) return; set(w); await wait(900); }
        for (let n = 0; n <= 15; n++) { if (!alive(c)) return; set(n); await wait(800); } set(255); await wait(2200); set(0); await wait(700); } })();
    return c; }
  function rgbCard() {
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Miešanie svetla RGB"><rect width="560" height="230" rx="14" fill="#0B1020"/>
      <g style="mix-blend-mode:normal;isolation:isolate"><circle class="wr" cx="235" cy="95" r="68" fill="#FF0000" style="mix-blend-mode:screen"/><circle class="wg" cx="325" cy="95" r="68" fill="#00FF00" style="mix-blend-mode:screen"/><circle class="wbl" cx="280" cy="160" r="68" fill="#0000FF" style="mix-blend-mode:screen"/></g>
      <text x="170" y="60" fill="#FF6B6B" font-size="18" font-weight="800">R</text><text x="380" y="60" fill="#6BFF6B" font-size="18" font-weight="800">G</text><text x="352" y="214" fill="#7B8CFF" font-size="18" font-weight="800">B</text></svg>`;
    return card("Svetlo sa sčítava: červená, zelená a modrá", s, "Kde sa dve svetlá prekrývajú, vznikne nová farba. Všetky tri naplno dajú <b>bielu</b>, žiadne svetlo je <b>čierna</b>."); }
  function waveCard() {
    const N = 16, X0 = 30, X1 = 530, Y0 = 110, A = 70, f = x => Y0 - A * Math.sin((x - X0) / (X1 - X0) * Math.PI * 2 * 1.5);
    let d = ""; for (let x = X0; x <= X1; x += 4) d += (x === X0 ? "M" : "L") + x + " " + f(x).toFixed(1);
    let st = "", pts = "", stair = ""; for (let i = 0; i < N; i++) { const x = X0 + (X1 - X0) * (i + 0.5) / N, y = f(x), q = Y0 - Math.round((Y0 - y) / 17.5) * 17.5, w = (X1 - X0) / N;
      st += `<line class="wst" x1="${x.toFixed(1)}" y1="${Y0}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#2F5BEA" stroke-width="2" opacity="0"/><circle class="wpt" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5" fill="#2F5BEA" opacity="0"/>`;
      stair += (i ? "L" : "M") + (x - w / 2).toFixed(1) + " " + q.toFixed(1) + "L" + (x + w / 2).toFixed(1) + " " + q.toFixed(1); }
    let grid = ""; for (let k = -4; k <= 4; k++) grid += `<line x1="${X0}" y1="${Y0 + k * 17.5}" x2="${X1}" y2="${Y0 + k * 17.5}" stroke="#EEF1F6"/>`;
    const s = `<svg viewBox="0 0 560 220" role="img" aria-label="Vzorkovanie zvuku">${grid}<line x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" stroke="#9AA7C4"/>
      <path class="wwave" d="${d}" fill="none" stroke="#12805A" stroke-width="3"/>${st}<path class="wstair" d="${stair}" fill="none" stroke="#C0392B" stroke-width="3" opacity="0"/>
      <text class="wlbl" x="280" y="210" text-anchor="middle" font-size="15" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Zo zvukovej vlny na čísla", s, "Zelená = spojitý zvuk. Modré bodky = <b>vzorky</b> odmerané v pravidelných časoch. Červené schody = digitálny zvuk, ktorý sa uloží.");
    (async () => { await wait(500); const w = c.querySelector(".wwave"), lbl = c.querySelector(".wlbl"), S2 = c.querySelectorAll(".wst"), P = c.querySelectorAll(".wpt"), stp = c.querySelector(".wstair");
      while (alive(c)) { const L = w.getTotalLength(); w.style.strokeDasharray = L; lbl.textContent = "1. zvuková vlna (spojitá)"; S2.forEach(x => x.setAttribute("opacity", 0)); P.forEach(x => x.setAttribute("opacity", 0)); stp.setAttribute("opacity", 0); w.setAttribute("opacity", 1);
        await w.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 1800, fill: "forwards" }).finished.catch(() => {}); if (!alive(c)) return;
        lbl.textContent = "2. vzorkovanie: meriame v rovnakých odstupoch"; for (let i = 0; i < S2.length; i++) { if (!alive(c)) return; S2[i].setAttribute("opacity", 1); P[i].setAttribute("opacity", 1); P[i].animate([{ transform: "scale(0)" }, { transform: "scale(1.6)" }, { transform: "none" }], { duration: 300 }); P[i].style.transformBox = "fill-box"; P[i].style.transformOrigin = "center"; await wait(170); }
        await wait(600); lbl.textContent = "3. kvantovanie: hodnoty zaokrúhlime na schody"; stp.setAttribute("opacity", 1); const L2 = stp.getTotalLength(); stp.style.strokeDasharray = L2;
        await stp.animate([{ strokeDashoffset: L2 }, { strokeDashoffset: 0 }], { duration: 2000, fill: "forwards" }).finished.catch(() => {}); if (!alive(c)) return;
        w.animate([{ opacity: 1 }, { opacity: .25 }], { duration: 600, fill: "forwards" }); await wait(2600); w.getAnimations().forEach(a => a.cancel()); } })();
    return c; }
  const loop = (c, fn) => { (async () => { await wait(500); while (alive(c)) { try { await fn(); } catch (e) { return; } } })(); return c; };
  const q = (c, s) => c.querySelector(s), qa = (c, s) => [...c.querySelectorAll(s)];
  const anim = (el, kf, o) => el.animate(kf, Object.assign({ fill: "forwards" }, o)).finished.catch(() => {});
  /* 1.2 kódovanie: správa → kóder → bity → dekóder → správa */
  function codecCard() {
    const s = `<svg viewBox="0 0 560 170" role="img" aria-label="Kódovanie a dekódovanie"><rect x="10" y="55" width="80" height="60" rx="10" fill="#EEF3FF" stroke="#2F5BEA"/><text x="50" y="94" text-anchor="middle" font-size="30">📄</text>
      <rect x="110" y="50" width="100" height="70" rx="12" fill="#2F5BEA"/><text x="160" y="90" text-anchor="middle" fill="#fff" font-weight="700" font-size="15">kóder</text>
      <rect x="350" y="50" width="100" height="70" rx="12" fill="#12805A"/><text x="400" y="90" text-anchor="middle" fill="#fff" font-weight="700" font-size="15">dekóder</text>
      <rect x="470" y="55" width="80" height="60" rx="10" fill="#E8F6F1" stroke="#12805A"/><text class="wout" x="510" y="94" text-anchor="middle" font-size="30" opacity="0">📄</text>
      <line x1="210" y1="85" x2="350" y2="85" stroke="#9AA7C4" stroke-width="2" stroke-dasharray="4 4"/><g class="wbits"></g>
      <text x="280" y="150" text-anchor="middle" font-size="14" fill="#566381">po kábli idú len <tspan font-weight="700">0</tspan> a <tspan font-weight="700">1</tspan></text></svg>`;
    const c = card("Kódovanie: z informácie na signály a späť", s, "Kóder zmení informáciu podľa pravidla na znaky (tu 0 a 1), dekóder ich podľa toho istého pravidla prečíta späť.");
    return loop(c, async () => { const g = q(c, ".wbits"), o = q(c, ".wout"); o.setAttribute("opacity", 0); g.innerHTML = "";
      for (let i = 0; i < 10 && alive(c); i++) { const t = document.createElementNS("http://www.w3.org/2000/svg", "text"); t.setAttribute("y", 80); t.setAttribute("font-size", 18); t.setAttribute("font-weight", 800); t.setAttribute("font-family", "Consolas,monospace"); t.setAttribute("fill", i % 2 ? "#B07400" : "#1E3FA8"); t.textContent = Math.random() < .5 ? "0" : "1"; g.appendChild(t);
        t.animate([{ transform: "translateX(212px)", opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .85 }, { transform: "translateX(338px)", opacity: 0 }], { duration: 1400, fill: "forwards" }); await wait(260); }
      await wait(1300); if (!alive(c)) return; o.setAttribute("opacity", 1); await anim(o, [{ transform: "scale(.3)", transformOrigin: "510px 85px" }, { transform: "scale(1)", transformOrigin: "510px 85px" }], { duration: 450 }); await wait(1800); }); }
  /* 1.3 počítadlo: tachometer sa pretáča */
  function odoCard() {
    const D = 4; let s = `<svg viewBox="0 0 560 160" role="img" aria-label="Počítadlo"><rect x="140" y="30" width="280" height="84" rx="14" fill="#16213A"/>`;
    for (let i = 0; i < D; i++) s += `<rect x="${156 + i * 64}" y="42" width="56" height="60" rx="8" fill="#fff"/><svg x="${156 + i * 64}" y="42" width="56" height="60" viewBox="0 0 56 60"><g class="wdig" data-i="${i}"><text x="28" y="44" text-anchor="middle" font-size="38" font-weight="800" font-family="Consolas,monospace" fill="#16213A">0</text></g></svg>`;
    s += `<text class="wnote" x="280" y="146" text-anchor="middle" font-size="15" fill="#566381"> </text></svg>`;
    const c = card("Počítadlo: keď cifra prejde 9, pretočí sa na 0", s, "V pozičnej sústave sa po najväčšej cifre vráti miesto na 0 a o jedno vyššie miesto sa zvýši. V dvojkovej sústave sa to stane už po cifre 1.");
    let n = 0; const show = async (v, roll) => { const t = String(v).padStart(D, "0"); for (let i = 0; i < D; i++) { const g = qa(c, ".wdig")[i], tx = g.querySelector("text"); if (tx.textContent !== t[i]) { if (roll) await anim(g, [{ transform: "translateY(0)" }, { transform: "translateY(-60px)" }], { duration: 220 }); tx.textContent = t[i]; if (roll) { g.animate([{ transform: "translateY(60px)" }, { transform: "none" }], { duration: 220, fill: "forwards" }); } } } };
    return loop(c, async () => { for (const [a, b, note] of [[6, 12, "jednotky sa pretočia 9 → 0, desiatky +1"], [95, 102, "pri 99 sa pretočia aj desiatky"], [996, 1002, "999 → 1000"]]) { q(c, ".wnote").textContent = note; await show(a, false);
      for (let v = a; v <= b && alive(c); v++) { await show(v, true); await wait(v % 10 === 0 ? 1300 : 600); } await wait(800); } }); }
  /* 1.5 prevod delením: 45 → 101101 */
  function divCard() {
    const N = 45, rows = []; let n = N; while (n > 0) { rows.push([n, Math.floor(n / 2), n % 2]); n = Math.floor(n / 2); }
    let s = `<svg viewBox="0 0 560 ${60 + rows.length * 30}" role="img" aria-label="Prevod delením dvomi">`;
    rows.forEach((r, i) => { const y = 40 + i * 30; s += `<g class="wrow2" opacity="0"><text x="150" y="${y}" font-size="18" font-family="Consolas,monospace" fill="#16213A" text-anchor="end">${r[0]} : 2</text><text x="165" y="${y}" font-size="18" font-family="Consolas,monospace" fill="#16213A">= ${r[1]}</text><text x="250" y="${y}" font-size="16" fill="#566381">zvyšok</text><text class="wrem" x="320" y="${y}" font-size="22" font-weight="800" font-family="Consolas,monospace" fill="#C0392B">${r[2]}</text></g>`; });
    const yb = 40 + (rows.length - 1) * 30; s += `<path class="warr" d="M350 ${yb} L350 ${30}" stroke="#2F5BEA" stroke-width="3" marker-end="url(#wdarr)" fill="none" opacity="0"/><defs><marker id="wdarr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2F5BEA"/></marker></defs>
      <text class="wres" x="380" y="${(yb + 30) / 2 + 8}" font-size="22" font-weight="800" fill="#1E3FA8" font-family="Consolas,monospace"> </text></svg>`;
    const c = card("Prevod do dvojkovej sústavy delením dvomi", s, "Delíme dvomi, kým nedostaneme 0. Zvyšky čítame <b>zdola nahor</b>.");
    return loop(c, async () => { const R = qa(c, ".wrow2"), res = q(c, ".wres"), ar = q(c, ".warr"); R.forEach(r => r.setAttribute("opacity", 0)); ar.setAttribute("opacity", 0); res.textContent = " ";
      for (const r of R) { if (!alive(c)) return; r.setAttribute("opacity", 1); r.animate([{ transform: "translateX(-20px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 350 }); const rem = r.querySelector(".wrem"); rem.style.transformBox = "fill-box"; rem.style.transformOrigin = "center"; rem.animate([{ transform: "translateY(-14px) scale(1.5)" }, { transform: "none" }], { duration: 450, delay: 250 }); await wait(900); }
      ar.setAttribute("opacity", 1); const L = ar.getTotalLength(); ar.style.strokeDasharray = L; await anim(ar, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 900 });
      let out = ""; for (let i = rows.length - 1; i >= 0 && alive(c); i--) { out += rows[i][2]; res.textContent = out; await wait(300); } res.textContent = `${N} = ${out}₂`; await wait(3000); }); }
  /* 1.6 Unicode: každý znak má svoje číslo */
  function uniCard() {
    const CH = [["A", "U+0041"], ["ž", "U+017E"], ["€", "U+20AC"], ["ω", "U+03C9"], ["😀", "U+1F600"], ["字", "U+5B57"]];
    const s = `<svg viewBox="0 0 560 150" role="img" aria-label="Unicode"><rect x="40" y="25" width="140" height="100" rx="16" fill="#EEF3FF" stroke="#2F5BEA" stroke-width="2"/><text class="wch" x="110" y="95" text-anchor="middle" font-size="56">A</text>
      <path d="M200 75 L340 75" stroke="#2F5BEA" stroke-width="3" marker-end="url(#wuarr)"/><defs><marker id="wuarr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#2F5BEA"/></marker></defs>
      <rect x="360" y="45" width="170" height="60" rx="12" fill="#16213A"/><text class="wcp" x="445" y="84" text-anchor="middle" font-size="24" font-weight="800" fill="#FFD43B" font-family="Consolas,monospace">U+0041</text></svg>`;
    const c = card("Unicode: každý znak na svete má svoje číslo", s, "Písmená, symboly aj emoji majú v Unicode jedinečné číslo (kódový bod), zapisované ako U+ a šestnástkové číslo.");
    let i = 0; return loop(c, async () => { const [ch, cp] = CH[i++ % CH.length], a = q(c, ".wch"), b = q(c, ".wcp"); await anim(a, [{ opacity: 1 }, { opacity: 0 }], { duration: 250 }); a.textContent = ch; b.textContent = "…"; a.animate([{ opacity: 0, transform: "scale(.5)", transformOrigin: "110px 75px" }, { opacity: 1, transform: "none", transformOrigin: "110px 75px" }], { duration: 400, fill: "forwards" }); await wait(700); b.textContent = cp; b.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); await wait(1700); }); }
  /* 2.1 digitalizácia obrazu: z hrubých pixelov na ostrý obrázok */
  function pixCard() {
    const F = (x, y) => { if (y > .8) return "#3E9B4F"; if (Math.hypot(x - .25, y - .25) < .12) return "#FFC21A"; if (x > .55 && x < .85 && y > .55) return "#D9534F"; if (y > .36 && y <= .55 && Math.abs(x - .7) < (y - .36) * 1.0) return "#8B4513"; return "#8FD0FF"; };
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Digitalizácia obrazu"><g class="wpx" transform="translate(150,10)"></g><text class="wres2" x="280" y="226" text-anchor="middle" font-size="15" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Digitalizácia: obraz rozdelíme na pixely", s, "Čím viac pixelov (vyššie rozlíšenie), tým presnejšie digitálny obrázok zachytí skutočnosť, ale tým viac miesta zaberie.");
    return loop(c, async () => { for (const n of [4, 8, 16, 32, 64]) { if (!alive(c)) return; const g = q(c, ".wpx"), W = 260, h = W / n; let o = "";
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) o += `<rect x="${(x * h).toFixed(2)}" y="${(y * h * .76).toFixed(2)}" width="${(h + .4).toFixed(2)}" height="${(h * .76 + .4).toFixed(2)}" fill="${F((x + .5) / n, (y + .5) / n)}"/>`;
        g.innerHTML = o; q(c, ".wres2").textContent = `${n} × ${n} pixelov`; g.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 350 }); await wait(n === 64 ? 2600 : 1400); } }); }
  /* 2.3 PNG verzus JPG: stratová kompresia */
  function jpgCard() {
    const n = 16, F = (x, y) => (Math.hypot(x - 8, y - 8) < 5.5 ? [230, 60, 60] : (x + y) % 2 ? [250, 250, 250] : [235, 240, 250]);
    let a = "", b = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c0 = F(x + .5, y + .5); a += `<rect x="${x * 12}" y="${y * 12}" width="12.4" height="12.4" fill="rgb(${c0})"/>`; b += `<rect class="wj" data-x="${x}" data-y="${y}" x="${x * 12}" y="${y * 12}" width="12.4" height="12.4" fill="rgb(${c0})"/>`; }
    const s = `<svg viewBox="0 0 560 240" role="img" aria-label="PNG a JPG"><g transform="translate(60,20)">${a}</g><g transform="translate(308,20)">${b}</g><text x="156" y="228" text-anchor="middle" font-weight="700" font-size="15" fill="#12805A">PNG – bez straty</text><text class="wjq" x="404" y="228" text-anchor="middle" font-weight="700" font-size="15" fill="#C0392B">JPG – kvalita 100 %</text></svg>`;
    const c = card("Stratová kompresia: čím menší súbor, tým viac „kociek“", s, "JPG zahodí detaily, ktoré oko ťažko vidí. Pri silnej kompresii sa objavia kocky a rozmazané hrany. PNG ukladá obrázok bez straty.");
    return loop(c, async () => { const J = qa(c, ".wj"); for (const k of [1, 2, 4, 8]) { if (!alive(c)) return; J.forEach(r => { const x = +r.dataset.x, y = +r.dataset.y, bx = Math.floor(x / k) * k + k / 2, by = Math.floor(y / k) * k + k / 2; let acc = [0, 0, 0], m = 0; for (let yy = Math.floor(y / k) * k; yy < Math.floor(y / k) * k + k; yy++) for (let xx = Math.floor(x / k) * k; xx < Math.floor(x / k) * k + k; xx++) { const v = F(xx + .5, yy + .5); acc = acc.map((s0, i) => s0 + v[i]); m++; } r.setAttribute("fill", `rgb(${acc.map(v => Math.round(v / m))})`); });
      q(c, ".wjq").textContent = `JPG – kvalita ${({ 1: 100, 2: 60, 4: 30, 8: 10 })[k]} %`; await wait(1500); } await wait(1200); }); }
  /* 3.1 vektor verzus raster pri zväčšení */
  function vecCard() {
    let px = ""; const n = 12; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.hypot(x + .5 - 6, y + .5 - 6) < 5) px += `<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="#2F5BEA"/>`;
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Vektor a raster pri zväčšení"><defs><clipPath id="wvc1"><rect x="20" y="20" width="240" height="180" rx="10"/></clipPath><clipPath id="wvc2"><rect x="300" y="20" width="240" height="180" rx="10"/></clipPath></defs>
      <rect x="20" y="20" width="240" height="180" rx="10" fill="#F5F7FA" stroke="#D6DCE6"/><rect x="300" y="20" width="240" height="180" rx="10" fill="#F5F7FA" stroke="#D6DCE6"/>
      <g clip-path="url(#wvc1)"><g class="wz1"><g transform="translate(140,110) scale(4) translate(-6,-6)">${px}</g></g></g><g clip-path="url(#wvc2)"><g class="wz2"><circle cx="420" cy="110" r="20" fill="#12805A"/></g></g>
      <text x="140" y="222" text-anchor="middle" font-weight="700" font-size="15" fill="#2F5BEA">raster (pixely)</text><text x="420" y="222" text-anchor="middle" font-weight="700" font-size="15" fill="#12805A">vektor (tvar)</text><text class="wzl" x="280" y="14" text-anchor="middle" font-size="13" fill="#566381">zväčšenie 1×</text></svg>`;
    const c = card("Zväčšenie: raster sa rozkockuje, vektor ostane ostrý", s, "Rastrový obrázok tvoria pixely, pri zväčšení sa zväčšia aj ony. Vektorový obrázok je opísaný tvarmi a prepočíta sa pre každú veľkosť.");
    return loop(c, async () => { const z1 = q(c, ".wz1"), z2 = q(c, ".wz2"); [z1, z2].forEach(z => { z.style.transformBox = "view-box"; }); z1.style.transformOrigin = "140px 110px"; z2.style.transformOrigin = "420px 110px";
      q(c, ".wzl").textContent = "zväčšujeme…"; await Promise.all([anim(z1, [{ transform: "scale(1)" }, { transform: "scale(4)" }], { duration: 3000, easing: "ease-in-out" }), anim(z2, [{ transform: "scale(1)" }, { transform: "scale(4)" }], { duration: 3000, easing: "ease-in-out" })]);
      q(c, ".wzl").textContent = "zväčšenie 4×"; await wait(2200); await Promise.all([anim(z1, [{ transform: "scale(4)" }, { transform: "scale(1)" }], { duration: 1200 }), anim(z2, [{ transform: "scale(4)" }, { transform: "scale(1)" }], { duration: 1200 })]); q(c, ".wzl").textContent = "zväčšenie 1×"; await wait(1200); }); }
  /* 3.3 listovačka: snímky za sebou vytvoria pohyb */
  function flipCard() {
    const fr = i => { const t = (i + .5) / 8 * Math.PI * 2, lx = 20 * Math.sin(t), ax = 18 * Math.sin(t + Math.PI); return `<g class="wfr" opacity="${i ? 0 : 1}"><circle cx="280" cy="${55 - Math.abs(Math.sin(t)) * 4}" r="14" fill="none" stroke="#16213A" stroke-width="4"/><line x1="280" y1="70" x2="280" y2="120" stroke="#16213A" stroke-width="4"/><line x1="280" y1="82" x2="${280 + ax}" y2="108" stroke="#16213A" stroke-width="4" stroke-linecap="round"/><line x1="280" y1="82" x2="${280 - ax}" y2="108" stroke="#16213A" stroke-width="4" stroke-linecap="round"/><line x1="280" y1="120" x2="${280 + lx}" y2="160" stroke="#16213A" stroke-width="4" stroke-linecap="round"/><line x1="280" y1="120" x2="${280 - lx}" y2="160" stroke="#16213A" stroke-width="4" stroke-linecap="round"/></g>`; };
    const s = `<svg viewBox="0 0 560 200" role="img" aria-label="Listovačka"><rect x="190" y="25" width="180" height="150" rx="12" fill="#FFFBEA" stroke="#E0C66B"/>${Array.from({ length: 8 }, (_, i) => fr(i)).join("")}<line x1="200" y1="162" x2="360" y2="162" stroke="#C9B46A" stroke-width="2"/><text class="wfps" x="280" y="195" text-anchor="middle" font-size="15" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Listovačka: rýchlo za sebou idúce obrázky vytvoria pohyb", s, "Každá snímka je obrázok, ktorý sa trochu líši od predchádzajúceho. Ak sa striedajú dosť rýchlo, oko ich spojí do plynulého pohybu.");
    return loop(c, async () => { const F = qa(c, ".wfr"); for (const [ms, lab] of [[700, "pomaly – vidno jednotlivé snímky"], [230, "rýchlejšie"], [80, "rýchlo – plynulý pohyb"]]) { q(c, ".wfps").textContent = lab; for (let k = 0; k < (ms > 300 ? 8 : 24) && alive(c); k++) { F.forEach((f, j) => f.setAttribute("opacity", j === k % 8 ? 1 : 0)); await wait(ms); } } }); }
  /* 5.1 video = veľa obrázkov za sekundu */
  function filmCard() {
    let fr = ""; for (let i = 0; i < 12; i++) { const x = i * 90, bx = 45 + 30 * Math.sin(i / 12 * Math.PI * 2), by = 70 - Math.abs(Math.sin(i / 6 * Math.PI)) * 34; fr += `<rect x="${x + 8}" y="22" width="74" height="86" rx="4" fill="#fff"/><circle cx="${x + bx}" cy="${by + 20}" r="9" fill="#E53935"/><line x1="${x + 12}" y1="102" x2="${x + 78}" y2="102" stroke="#3E9B4F" stroke-width="3"/>`; }
    let holes = ""; for (let i = 0; i < 48; i++) holes += `<rect x="${i * 22.5 + 6}" y="6" width="10" height="8" rx="2" fill="#fff" opacity=".85"/><rect x="${i * 22.5 + 6}" y="116" width="10" height="8" rx="2" fill="#fff" opacity=".85"/>`;
    const s = `<svg viewBox="0 0 560 190" role="img" aria-label="Filmový pás"><defs><clipPath id="wfc"><rect x="20" y="20" width="520" height="130" rx="8"/></clipPath></defs><g clip-path="url(#wfc)"><g class="wstrip" transform="translate(20,20)"><rect width="1080" height="130" fill="#1B1B1F"/>${holes}${fr}<g transform="translate(1080,0)"><rect width="1080" height="130" fill="#1B1B1F"/>${holes}${fr}</g></g></g>
      <rect x="236" y="14" width="88" height="142" rx="6" fill="none" stroke="#FFD43B" stroke-width="3"/><text x="280" y="180" text-anchor="middle" font-size="15" font-weight="700" fill="#16213A">každá snímka je jeden obrázok</text></svg>`;
    const c = card("Video: veľa obrázkov za sebou", s, "Video je rad snímok, ktoré sa premietajú rýchlo za sebou (napr. 25 alebo 30 za sekundu). Preto má video veľa dát a potrebuje kompresiu.");
    return loop(c, async () => { const st = q(c, ".wstrip"); await anim(st, [{ transform: "translate(20px,20px)" }, { transform: "translate(-1060px,20px)" }], { duration: 9000, easing: "linear", fill: "none" }); }); }
  /* 9.1 šírenie vírusu a antivírus */
  function virCard() {
    const P = [[70, 60], [190, 40], [310, 60], [430, 40], [130, 140], [250, 150], [370, 140], [490, 130]];
    let s = `<svg viewBox="0 0 560 200" role="img" aria-label="Šírenie vírusu">`; P.forEach(([x, y], i) => s += `<g class="wfile" data-i="${i}"><rect x="${x - 22}" y="${y - 26}" width="44" height="52" rx="6" fill="#EEF3FF" stroke="#2F5BEA" stroke-width="2"/><path d="M${x + 8} ${y - 26} L${x + 22} ${y - 12}" stroke="#2F5BEA" stroke-width="2"/><text x="${x}" y="${y + 10}" text-anchor="middle" font-size="18">📄</text></g>`);
    s += `<text class="wbug" x="0" y="0" font-size="24" opacity="0">🦠</text><text class="wshield" x="280" y="110" text-anchor="middle" font-size="46" opacity="0">🛡️</text><text class="wvl" x="280" y="196" text-anchor="middle" font-size="15" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Vírus sa šíri zo súboru na súbor", s, "Vírus sa pripojí k súboru a pri jeho spustení nakazí ďalšie súbory. Antivírus ho rozpozná a súbory vyčistí, preto ho treba mať zapnutý a aktualizovaný.");
    return loop(c, async () => { const F = qa(c, ".wfile"), bug = q(c, ".wbug"), sh = q(c, ".wshield"), lab = q(c, ".wvl"); F.forEach(f => { f.querySelector("rect").setAttribute("fill", "#EEF3FF"); f.querySelector("rect").setAttribute("stroke", "#2F5BEA"); }); sh.setAttribute("opacity", 0); lab.textContent = "nakazený súbor sa spustí…"; bug.setAttribute("opacity", 1);
      let prev = P[0]; for (const i of [0, 1, 4, 2, 5, 6]) { if (!alive(c)) return; const [x, y] = P[i]; await anim(bug, [{ transform: `translate(${prev[0] - 12}px,${prev[1] - 30}px)` }, { transform: `translate(${x - 12}px,${y - 30}px)` }], { duration: 650, easing: "ease-in-out" }); prev = P[i];
        const r = F[i].querySelector("rect"); r.setAttribute("fill", "#FDECEA"); r.setAttribute("stroke", "#C0392B"); F[i].animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "none" }], { duration: 350 }); F[i].style.transformBox = "fill-box"; F[i].style.transformOrigin = "center"; await wait(250); }
      lab.textContent = "antivírus ho zachytí a vyčistí"; bug.setAttribute("opacity", 0); sh.setAttribute("opacity", 1); sh.style.transformBox = "fill-box"; sh.style.transformOrigin = "center"; await anim(sh, [{ transform: "scale(0)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], { duration: 600 });
      for (const f of F) { const r = f.querySelector("rect"); r.setAttribute("fill", "#E8F6EF"); r.setAttribute("stroke", "#12805A"); await wait(120); } await wait(2200); }); }
  /* 10.1 časti URL adresy */
  function urlCard() {
    const P = [["https://", "protokol", "#C0392B"], ["www.priklad.sk", "doména (server)", "#2F5BEA"], ["/oznamy/", "priečinok", "#B07400"], ["rozvrh.html", "súbor", "#12805A"]];
    let x = 30, s = `<svg viewBox="0 0 560 150" role="img" aria-label="Časti URL adresy">`; P.forEach(([t, lab, col], i) => { const w = t.length * 11.4 + 8; s += `<g class="wup" data-i="${i}"><rect x="${x}" y="30" width="${w}" height="40" rx="7" fill="${col}" opacity=".12"/><text x="${x + 4}" y="58" font-size="19" font-family="Consolas,monospace" font-weight="700" fill="${col}">${t}</text><text class="wul" x="${x + w / 2}" y="100" text-anchor="middle" font-size="14" font-weight="700" fill="${col}" opacity="0">${lab}</text><line class="wul" x1="${x + w / 2}" y1="72" x2="${x + w / 2}" y2="86" stroke="${col}" stroke-width="2" opacity="0"/></g>`; x += w + 2; });
    s += `</svg>`; const c = card("Časti URL adresy", s, "URL adresa hovorí, <b>ako</b> (protokol), <b>odkiaľ</b> (doména servera) a <b>čo</b> (cesta k súboru) má prehliadač načítať.");
    return loop(c, async () => { const G = qa(c, ".wup"); G.forEach(g => { g.style.transform = ""; g.querySelectorAll(".wul").forEach(l => l.setAttribute("opacity", 0)); }); await wait(900);
      for (let i = 0; i < G.length && alive(c); i++) { G.forEach((g, j) => g.animate([{ transform: "none" }, { transform: `translateX(${(j - 1.5) * 8}px)` }], { duration: 400, fill: "forwards" })); G[i].querySelectorAll(".wul").forEach(l => l.setAttribute("opacity", 1)); G[i].animate([{ transform: "translateY(0)" }, { transform: "translateY(-8px)" }, { transform: "translateY(0)" }], { duration: 450 }); await wait(1000); }
      await wait(2200); G.forEach(g => g.getAnimations().forEach(a => a.cancel())); }); }
  /* 10.2 TCP: dáta sa rozdelia na očíslované pakety a v cieli sa zložia */
  function tcpCard() {
    const s = `<svg viewBox="0 0 560 210" role="img" aria-label="Pakety TCP"><rect x="10" y="70" width="80" height="70" rx="10" fill="#EEF3FF" stroke="#2F5BEA"/><text x="50" y="114" text-anchor="middle" font-size="30">💻</text><rect x="470" y="70" width="80" height="70" rx="10" fill="#E8F6F1" stroke="#12805A"/><text x="510" y="114" text-anchor="middle" font-size="30">🖥️</text>
      ${[[180, 40], [280, 105], [380, 40], [180, 170], [380, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#9AA7C4" stroke-width="2"/>`).join("")}
      <path d="M90 105 L180 40 L380 40 L470 105 M90 105 L280 105 L470 105 M90 105 L180 170 L380 170 L470 105" fill="none" stroke="#D6DCE6" stroke-width="3"/><g class="wpk"></g><text class="wtl" x="280" y="206" text-anchor="middle" font-size="15" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("TCP: dáta idú po častiach a v cieli sa zložia v poradí", s, "Súbor sa rozdelí na očíslované pakety. Každý môže ísť inou cestou a prísť v inom poradí, TCP ich v cieli zoradí a chýbajúce si vyžiada znova.");
    const R = ["M90 105 L180 40 L380 40 L470 105", "M90 105 L280 105 L470 105", "M90 105 L180 170 L380 170 L470 105"];
    return loop(c, async () => { const g = q(c, ".wpk"); g.innerHTML = ""; q(c, ".wtl").textContent = "posielame pakety 1, 2, 3, 4…"; const order = [2, 0, 1, 0];
      for (let i = 0; i < 4 && alive(c); i++) { const p = document.createElementNS("http://www.w3.org/2000/svg", "g"); p.innerHTML = `<rect x="-13" y="-11" width="26" height="22" rx="5" fill="${["#2F5BEA", "#B07400", "#7A3FC2", "#13A10E"][i]}"/><text y="6" text-anchor="middle" fill="#fff" font-weight="800" font-size="14">${i + 1}</text>`; p.style.offsetPath = `path("${R[order[i]]}")`; g.appendChild(p);
        p.animate([{ offsetDistance: "0%" }, { offsetDistance: "100%" }], { duration: [2400, 1500, 3000, 2000][i], easing: "ease-in-out", fill: "forwards" }); await wait(350); }
      await wait(2800); if (!alive(c)) return; q(c, ".wtl").textContent = "TCP ich v cieli zoradí: 1 2 3 4 ✓"; [...g.children].forEach((p, i) => { p.style.offsetPath = "none"; p.animate([{ transform: "translate(510px,105px)" }, { transform: `translate(${455 + i * 30}px,170px)` }], { duration: 600, fill: "forwards" }); }); await wait(2600); }); }
  /* ===== ŠABLÓNY ANIMÁCIÍ (tok dát, postup, rozklad na časti, strom) ===== */
  const SVGNS = "http://www.w3.org/2000/svg", mk = (tag, at, txt) => { const e = document.createElementNS(SVGNS, tag); for (const k in at) e.setAttribute(k, at[k]); if (txt != null) e.textContent = txt; return e; };
  function flowCard(D) {
    const W = D.w || 560, H = Math.max(D.h || 200, Math.max(...Object.values(D.n).map(v => v[1])) + 72); let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escA(D.t)}">`;
    (D.l || []).forEach(([a, b]) => { const A = D.n[a], B = D.n[b]; s += `<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="#D6DCE6" stroke-width="3"/>`; });
    for (const k in D.n) { const [x, y, ic, lab, col] = D.n[k]; s += `<g class="wn" data-k="${k}"><circle cx="${x}" cy="${y}" r="26" fill="${col || "#EEF3FF"}" stroke="#9AA7C4" stroke-width="2"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="25">${ic}</text>${lab ? `<text x="${x}" y="${y + 44}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#16213A">${lab}</text>` : ""}</g>`; }
    s += `<g class="wtk"></g><text class="wfl" x="${W / 2}" y="${H - 6}" text-anchor="middle" font-size="14.5" font-weight="700" fill="#1E3FA8"> </text></svg>`;
    const c = card(D.t, s, D.cap), node = k => c.querySelector(`.wn[data-k="${k}"] circle`);
    return loop(c, async () => { const g = q(c, ".wtk"); for (const st of D.seq) { if (!alive(c)) return; q(c, ".wfl").textContent = st.lab || " "; const ps = [];
        (st.m || []).forEach(([a, b, tk]) => { const A = D.n[a], B = D.n[b], t = mk("text", { "text-anchor": "middle", "font-size": 22 }, tk || st.tok || "📦"); g.appendChild(t);
          ps.push(anim(t, [{ transform: `translate(${A[0]}px,${A[1] + 8}px)`, opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .9 }, { transform: `translate(${B[0]}px,${B[1] + 8}px)`, opacity: 0 }], { duration: st.ms || 1400, easing: "ease-in-out" }).then(() => { t.remove(); const n = node(b); if (n && alive(c)) { n.style.transformBox = "fill-box"; n.style.transformOrigin = "center"; n.animate([{ transform: "scale(1)", fill: "#FFF4CC" }, { transform: "scale(1.15)", fill: "#FFE08A" }, { transform: "scale(1)" }], { duration: 400 }); } })); });
        (st.hi || []).forEach(k => { const n = node(k); if (n) { n.style.transformBox = "fill-box"; n.style.transformOrigin = "center"; ps.push(anim(n, [{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], { duration: 700, fill: "none" })); } });
        await Promise.all(ps); await wait(st.after || 500); } await wait(1600); }); }
  function stepsCard(D) {
    const n = D.items.length, W = 560, bw = Math.min(120, (W - 20 - (n - 1) * 14) / n); let s = `<svg viewBox="0 0 ${W} 170" role="img" aria-label="${escA(D.t)}">`;
    D.items.forEach(([ic, tx], i) => { const x = 10 + i * (bw + 14); s += `<g class="wsi"><rect x="${x}" y="25" width="${bw}" height="95" rx="12" fill="#F5F7FA" stroke="#D6DCE6" stroke-width="2"/><circle cx="${x + 16}" cy="25" r="12" fill="#9AA7C4"/><text x="${x + 16}" y="30" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${i + 1}</text><text x="${x + bw / 2}" y="68" text-anchor="middle" font-size="28">${ic}</text>`;
      const words = tx.split(" "), L = [""]; words.forEach(w0 => { if ((L[L.length - 1] + " " + w0).trim().length > Math.floor(bw / 7.2)) L.push(w0); else L[L.length - 1] = (L[L.length - 1] + " " + w0).trim(); });
      L.slice(0, 3).forEach((l, j) => s += `<text x="${x + bw / 2}" y="${92 + j * 14}" text-anchor="middle" font-size="11.5" font-weight="600" fill="#16213A">${escA(l)}</text>`); s += `</g>`;
      if (i < n - 1) s += `<path d="M${x + bw + 2} 72 L${x + bw + 12} 72" stroke="#9AA7C4" stroke-width="2.5"/>`; });
    s += `<rect x="10" y="140" width="${W - 20}" height="8" rx="4" fill="#EEF1F6"/><rect class="wsp" x="10" y="140" width="0" height="8" rx="4" fill="#12805A"/></svg>`;
    const c = card(D.t, s, D.cap);
    return loop(c, async () => { const G = qa(c, ".wsi"), bar = q(c, ".wsp"); G.forEach(g => { g.querySelector("rect").setAttribute("fill", "#F5F7FA"); g.querySelector("rect").setAttribute("stroke", "#D6DCE6"); g.querySelector("circle").setAttribute("fill", "#9AA7C4"); }); bar.setAttribute("width", 0);
      for (let i = 0; i < G.length && alive(c); i++) { const g = G[i]; g.querySelector("rect").setAttribute("fill", "#E8F6EF"); g.querySelector("rect").setAttribute("stroke", "#12805A"); g.querySelector("circle").setAttribute("fill", "#12805A"); g.style.transformBox = "fill-box"; g.style.transformOrigin = "center";
        g.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "none" }], { duration: 450 }); bar.setAttribute("width", ((W - 20) * (i + 1) / G.length).toFixed(1)); await wait(D.ms || 1300); } await wait(1800); }); }
  function partsCard(D) {
    const fs = D.fs || 19, cw = fs * .6; let x = 0, tot = D.parts.reduce((a, p) => a + p[0].length * cw + 10, 0), x0 = Math.max(10, (560 - tot) / 2); x = x0;
    let s = `<svg viewBox="0 0 560 ${D.h || 140}" role="img" aria-label="${escA(D.t)}">`; let li = 0; D.parts.forEach(([t, lab, col]) => { const w = t.length * cw + 8, ly = D.stagger && lab && (li++ % 2) ? 20 : 0;
      s += `<g class="wup"><rect x="${x}" y="30" width="${w}" height="40" rx="7" fill="${col}" opacity=".12"/><text x="${x + 4}" y="57" font-size="${fs}" font-family="Consolas,monospace" font-weight="700" fill="${col}" xml:space="preserve">${escA(t)}</text>${lab ? `<line class="wul" x1="${x + w / 2}" y1="72" x2="${x + w / 2}" y2="${86 + ly}" stroke="${col}" stroke-width="2" opacity="0"/><text class="wul" x="${x + w / 2}" y="${102 + ly}" text-anchor="middle" font-size="13" font-weight="700" fill="${col}" opacity="0">${lab}</text>` : ""}</g>`; x += w + 2; });
    s += `</svg>`; const c = card(D.t, s, D.cap);
    return loop(c, async () => { const G = qa(c, ".wup"); G.forEach(g => g.querySelectorAll(".wul").forEach(l => l.setAttribute("opacity", 0))); await wait(800);
      for (let i = 0; i < G.length && alive(c); i++) { const L = G[i].querySelectorAll(".wul"); if (!L.length) continue; L.forEach(l => l.setAttribute("opacity", 1)); G[i].style.transformBox = "fill-box"; G[i].style.transformOrigin = "center"; G[i].animate([{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "none" }], { duration: 450 }); await wait(1100); } await wait(2400); }); }
  function treeCard(D) {
    let s = `<svg viewBox="0 0 560 ${40 + D.nodes.length * 26}" role="img" aria-label="${escA(D.t)}">`;
    D.nodes.forEach(([d, ic, nm], i) => { const x = 30 + d * 30, y = 24 + i * 26; s += `<g class="wtn" opacity="0">${d ? `<path d="M${x - 18} ${y - 18} L${x - 18} ${y - 4} L${x - 4} ${y - 4}" fill="none" stroke="#9AA7C4" stroke-width="1.5"/>` : ""}<text x="${x}" y="${y}" font-size="17">${ic}</text><text class="wtt" x="${x + 24}" y="${y - 1}" font-size="14.5" fill="#16213A">${escA(nm)}</text></g>`; });
    s += `<text class="wpath" x="${D.px || 300}" y="${(40 + D.nodes.length * 26) / 2}" font-size="15" font-family="Consolas,monospace" font-weight="700" fill="#1E3FA8"> </text></svg>`;
    const c = card(D.t, s, D.cap);
    return loop(c, async () => { const N = qa(c, ".wtn"), P = q(c, ".wpath"); N.forEach(n => { n.setAttribute("opacity", 0); n.querySelector(".wtt").setAttribute("font-weight", 400); n.querySelector(".wtt").setAttribute("fill", "#16213A"); }); P.textContent = " ";
      for (const n of N) { if (!alive(c)) return; n.setAttribute("opacity", 1); n.animate([{ transform: "translateX(-10px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300 }); await wait(260); }
      await wait(500); let p = ""; for (const i of D.path) { if (!alive(c)) return; const t = N[i].querySelector(".wtt"); t.setAttribute("font-weight", 800); t.setAttribute("fill", "#C0392B"); p += (p && !p.endsWith(D.sep) ? D.sep : "") + (D.nodes[i][3] || D.nodes[i][2]); P.textContent = p; await wait(700); } await wait(2600); }); }
  /* ===== 2. ročník: špeciálne animácie ===== */
  function hddCard() {
    const s = `<svg viewBox="0 0 560 220" role="img" aria-label="Pevný disk"><rect x="120" y="15" width="320" height="190" rx="16" fill="#C9D1DF"/><g class="wplat"><circle cx="250" cy="110" r="85" fill="#8C9BB5"/><circle cx="250" cy="110" r="85" fill="url(#wpg)"/><circle cx="250" cy="110" r="60" fill="none" stroke="#7A89A3"/><circle cx="250" cy="110" r="38" fill="none" stroke="#7A89A3"/><rect x="246" y="25" width="8" height="22" fill="#FFD43B"/><rect x="290" y="140" width="10" height="16" fill="#FFD43B" transform="rotate(40 295 148)"/></g><circle cx="250" cy="110" r="14" fill="#566381"/>
      <defs><radialGradient id="wpg"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".8" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <g class="warm"><circle cx="400" cy="185" r="12" fill="#566381"/><path d="M400 185 L290 75" stroke="#3A475E" stroke-width="7" stroke-linecap="round"/><rect x="282" y="67" width="14" height="10" rx="2" fill="#16213A" transform="rotate(-45 289 72)"/></g>
      <text x="280" y="214" text-anchor="middle" font-size="13" font-weight="700" fill="#16213A">platňa sa točí, hlavička sa presúva nad stopami</text></svg>`;
    const c = card("Pevný disk (HDD): točiaca sa platňa a čítacia hlavička", s, "Dáta sú zapísané magneticky v stopách na platni. Hlavička sa musí presunúť nad správnu stopu, preto je HDD pomalší ako SSD bez pohyblivých častí.");
    const p = q(c, ".wplat"), a = q(c, ".warm"); p.style.transformBox = "view-box"; p.style.transformOrigin = "250px 110px"; a.style.transformBox = "view-box"; a.style.transformOrigin = "400px 185px";
    p.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 1400, iterations: Infinity, easing: "linear" });
    return loop(c, async () => { for (const d of [0, 12, -6, 18, 4]) { if (!alive(c)) return; await anim(a, [{ transform: a.dataset.r || "rotate(0deg)" }, { transform: `rotate(${d}deg)` }], { duration: 700, easing: "ease-in-out" }); a.dataset.r = `rotate(${d}deg)`; await wait(900); } }); }
  function winCard() {
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Okno"><rect x="10" y="10" width="540" height="190" rx="8" fill="#5B8CFF" opacity=".18"/><rect x="10" y="200" width="540" height="24" rx="4" fill="#16213A"/><text x="30" y="217" font-size="14">⊞</text><rect class="wtask" x="60" y="203" width="70" height="18" rx="3" fill="#2F5BEA"/><text x="95" y="216" text-anchor="middle" font-size="11" fill="#fff">📝 Poznámky</text>
      <g class="wwin"><rect x="120" y="40" width="320" height="140" rx="8" fill="#fff" stroke="#9AA7C4"/><rect x="120" y="40" width="320" height="26" rx="8" fill="#E9EDF3"/><text x="132" y="58" font-size="12.5">📝 Poznámky</text><text x="392" y="58" font-size="13" fill="#566381">—  ▢  ✕</text>
      <rect x="135" y="80" width="200" height="8" rx="4" fill="#D6DCE6"/><rect x="135" y="96" width="260" height="8" rx="4" fill="#D6DCE6"/><rect x="135" y="112" width="160" height="8" rx="4" fill="#D6DCE6"/></g>
      <text class="wwl" x="280" y="30" text-anchor="middle" font-size="14" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Okno: minimalizovať, obnoviť, maximalizovať", s, "Tlačidlami v pravom hornom rohu okno skryješ na panel úloh (—), zväčšíš na celú obrazovku (▢) alebo zavrieš (✕).");
    const w = q(c, ".wwin"), L = q(c, ".wwl"); w.style.transformBox = "view-box"; w.style.transformOrigin = "0 0";
    const T = (sx, sy, tx, ty) => `matrix(${sx},0,0,${sy},${tx},${ty})`;
    return loop(c, async () => { L.textContent = "okno je otvorené"; await wait(1200); L.textContent = "— minimalizovať: okno sa schová na panel úloh"; await anim(w, [{ transform: T(1, 1, 0, 0), opacity: 1 }, { transform: T(.2, .12, 36, 193), opacity: .2 }], { duration: 700 }); await wait(900);
      L.textContent = "klik na panel úloh: okno sa obnoví"; await anim(w, [{ transform: T(.2, .12, 36, 193), opacity: .2 }, { transform: T(1, 1, 0, 0), opacity: 1 }], { duration: 600 }); await wait(900);
      L.textContent = "▢ maximalizovať: okno na celú obrazovku"; await anim(w, [{ transform: T(1, 1, 0, 0) }, { transform: T(540 / 320, 190 / 140, 10 - 120 * 540 / 320, 10 - 40 * 190 / 140) }], { duration: 700 }); await wait(1300);
      await anim(w, [{ transform: T(540 / 320, 190 / 140, 10 - 120 * 540 / 320, 10 - 40 * 190 / 140) }, { transform: T(1, 1, 0, 0) }], { duration: 500 }); w.getAnimations().forEach(a => a.cancel()); }); }
  function slideFixCard() {
    const s = `<svg viewBox="0 0 560 210" role="img" aria-label="Zlá a dobrá snímka"><g><rect x="20" y="20" width="240" height="150" rx="6" fill="#FFF3A0" stroke="#B07400"/><text x="30" y="42" font-size="11" fill="#E53935" font-family="Comic Sans MS,cursive">NADPIS NADPIS NADPIS!!!</text>${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="30" y="${54 + i * 15}" width="${200 - (i % 3) * 20}" height="7" fill="#8C9BB5"/>`).join("")}<text x="200" y="160" font-size="20">🎉🌈</text><text x="140" y="190" text-anchor="middle" font-weight="700" fill="#C0392B" font-size="14">❌ veľa textu, chaos</text></g>
      <g class="wgood" opacity="0"><rect x="300" y="20" width="240" height="150" rx="6" fill="#fff" stroke="#2F5BEA"/><text x="315" y="52" font-size="18" font-weight="800" fill="#1E3FA8">Krátky nadpis</text>${[0, 1, 2].map(i => `<circle cx="320" cy="${78 + i * 22}" r="4" fill="#2F5BEA"/><rect x="332" y="${74 + i * 22}" width="${120 - i * 20}" height="8" rx="4" fill="#9AA7C4"/>`).join("")}<rect x="470" y="70" width="55" height="70" rx="6" fill="#D5DFFB"/><text x="497" y="112" text-anchor="middle" font-size="24">🖼️</text><text x="420" y="190" text-anchor="middle" font-weight="700" fill="#12805A" font-size="14">✔ málo textu, obrázok</text></g>
      <path class="warw" d="M265 95 L295 95" stroke="#2F5BEA" stroke-width="3" opacity="0"/></svg>`;
    const c = card("Z preplnenej snímky prehľadná", s, "Dobrá snímka má krátky nadpis, pár bodov s kľúčovými slovami a obrázok. Podrobnosti povieš ústne.");
    return loop(c, async () => { const g = q(c, ".wgood"), a = q(c, ".warw"); g.setAttribute("opacity", 0); a.setAttribute("opacity", 0); await wait(1500); a.setAttribute("opacity", 1); g.setAttribute("opacity", 1); await anim(g, [{ opacity: 0, transform: "translateX(-20px)" }, { opacity: 1, transform: "none" }], { duration: 700 }); await wait(3500); g.getAnimations().forEach(x => x.cancel()); }); }
  function transCard() {
    const sl = (col, t) => `<rect width="220" height="130" rx="6" fill="${col}"/><text x="110" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${t}</text>`;
    const s = `<svg viewBox="0 0 560 170" role="img" aria-label="Prechody snímok"><defs><clipPath id="wtc"><rect x="170" y="15" width="220" height="130" rx="6"/></clipPath></defs><g clip-path="url(#wtc)"><g class="ws1" transform="translate(170,15)">${sl("#2F5BEA", "Snímka 1")}</g><g class="ws2" transform="translate(170,15)" opacity="0">${sl("#12805A", "Snímka 2")}</g></g></svg>`;
    const c = card("Prechody: ako sa jedna snímka zmení na druhú", s, "Prechod je efekt medzi snímkami. Používaj ho striedmo a v celej prezentácii rovnaký.");
    return loop(c, async () => { const a = q(c, ".ws1"), b = q(c, ".ws2"); const reset = () => { [a, b].forEach(x => x.getAnimations().forEach(y => y.cancel())); b.setAttribute("opacity", 0); };
      reset(); await wait(1000); b.setAttribute("opacity", 1); await anim(b, [{ opacity: 0 }, { opacity: 1 }], { duration: 900 }); await wait(1200); reset();
      await wait(600); b.setAttribute("opacity", 1); await Promise.all([anim(b, [{ transform: "translate(390px,15px)" }, { transform: "translate(170px,15px)" }], { duration: 800 }), anim(a, [{ transform: "translate(170px,15px)" }, { transform: "translate(-50px,15px)" }], { duration: 800 })]); await wait(1200); reset();
      await wait(600); b.setAttribute("opacity", 1); b.style.transformBox = "view-box"; await anim(b, [{ transform: "translate(280px,80px) scale(0) translate(-110px,-65px)" }, { transform: "translate(280px,80px) scale(1) translate(-110px,-65px)" }], { duration: 800 }); await wait(1200); reset(); }); }
  function rleCard() {
    const src = "AAAAAABBBCCCCDD", runs = []; for (const ch of src) { if (runs.length && runs[runs.length - 1][0] === ch) runs[runs.length - 1][1]++; else runs.push([ch, 1]); }
    const COL = { A: "#2F5BEA", B: "#C0392B", C: "#12805A", D: "#B07400" }; let s = `<svg viewBox="0 0 560 190" role="img" aria-label="RLE">`; [...src].forEach((ch, i) => s += `<g class="wrc" data-c="${ch}"><rect x="${40 + i * 32}" y="25" width="28" height="36" rx="5" fill="${COL[ch]}" opacity=".15"/><text x="${54 + i * 32}" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="${COL[ch]}" font-family="Consolas,monospace">${ch}</text></g>`);
    let x = 140; runs.forEach(([ch, n]) => { s += `<g class="wro" opacity="0"><rect x="${x}" y="110" width="62" height="40" rx="6" fill="${COL[ch]}" opacity=".15"/><text x="${x + 31}" y="137" text-anchor="middle" font-size="22" font-weight="800" fill="${COL[ch]}" font-family="Consolas,monospace">${n}${ch}</text></g>`; x += 70; });
    s += `<text x="20" y="49" font-size="12" fill="#566381" text-anchor="start"> </text><text class="wrl" x="280" y="182" text-anchor="middle" font-size="14" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("RLE: opakované znaky zapíšeme ako počet + znak", s, "Namiesto „AAAAAA“ uložíme „6A“. Funguje dobre, keď sa znaky často opakujú za sebou.");
    return loop(c, async () => { const C = qa(c, ".wrc"), O = qa(c, ".wro"), L = q(c, ".wrl"); O.forEach(o => o.setAttribute("opacity", 0)); C.forEach(x => x.setAttribute("opacity", 1)); L.textContent = `pôvodne: ${src.length} znakov`; await wait(1200); let k = 0;
      for (let r = 0; r < runs.length && alive(c); r++) { const grp = C.slice(k, k + runs[r][1]); k += runs[r][1]; grp.forEach(g => g.animate([{ transform: "translateY(0)" }, { transform: "translateY(-8px)" }, { transform: "none" }], { duration: 400 })); await wait(450); O[r].setAttribute("opacity", 1); O[r].animate([{ opacity: 0, transform: "translateY(-30px)" }, { opacity: 1, transform: "none" }], { duration: 450 }); await wait(700); }
      L.textContent = `pôvodne ${src.length} znakov → po kompresii ${runs.length * 2} znakov`; await wait(3000); }); }
  function zipCard() {
    const s = `<svg viewBox="0 0 560 190" role="img" aria-label="Archív ZIP">${[0, 1, 2, 3].map(i => `<g class="wzf"><rect x="${40 + i * 70}" y="30" width="44" height="54" rx="5" fill="#EEF3FF" stroke="#2F5BEA"/><text x="${62 + i * 70}" y="65" text-anchor="middle" font-size="20">${["📄", "🖼️", "📊", "📝"][i]}</text></g>`).join("")}
      <g class="wzip"><rect x="410" y="30" width="80" height="80" rx="10" fill="#FFE08A" stroke="#B07400" stroke-width="2"/><text x="450" y="80" text-anchor="middle" font-size="30">🗜️</text><text x="450" y="128" text-anchor="middle" font-size="13" font-weight="700" fill="#16213A">archiv.zip</text></g>
      <rect x="40" y="150" width="400" height="14" rx="7" fill="#EEF1F6"/><rect class="wzb" x="40" y="150" width="400" height="14" rx="7" fill="#C0392B"/><text class="wzt" x="450" y="162" font-size="13" font-weight="700" fill="#16213A">100 %</text></svg>`;
    const c = card("Archív: súbory sa zbalia do jedného menšieho súboru", s, "Archivátor (napr. 7-Zip) zbalí viac súborov do jedného archívu a pritom ich skomprimuje, takže zaberú menej miesta.");
    return loop(c, async () => { const F = qa(c, ".wzf"), b = q(c, ".wzb"), t = q(c, ".wzt"); F.forEach(f => { f.getAnimations().forEach(a => a.cancel()); f.setAttribute("opacity", 1); }); b.setAttribute("width", 400); b.setAttribute("fill", "#C0392B"); t.textContent = "100 %"; await wait(1000);
      for (let i = 0; i < F.length && alive(c); i++) { await anim(F[i], [{ transform: "none", opacity: 1 }, { transform: `translate(${410 - (40 + i * 70)}px,15px) scale(.4)`, opacity: 0 }], { duration: 650, easing: "ease-in" }); const w = 400 - (i + 1) * 55; b.setAttribute("width", w); t.textContent = Math.round(w / 4) + " %"; q(c, ".wzip").animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "none" }], { duration: 300 }); }
      b.setAttribute("fill", "#12805A"); await wait(2500); }); }
  function rangeCard() {
    const R = [["PAN", 30, "📱"], ["LAN", 58, "🏫"], ["MAN", 88, "🏙️"], ["WAN", 118, "🌍"]], cols = ["#7A3FC2", "#2F5BEA", "#12805A", "#B07400"];
    let s = `<svg viewBox="0 0 560 260" role="img" aria-label="Rozsah sietí">`; R.slice().reverse().forEach(([n, r], j) => { const i = 3 - j; s += `<g class="wrg" data-i="${i}" opacity="0"><circle cx="200" cy="130" r="${r}" fill="${cols[i]}" opacity=".12" stroke="${cols[i]}" stroke-width="2"/></g>`; });
    R.forEach(([n, r, ic], i) => s += `<g class="wrl2" data-i="${i}" opacity="0"><text x="${200 + r - 14}" y="${130 - r * .55}" font-size="${14 + i * 2}">${ic}</text><line x1="${200 + r}" y1="130" x2="360" y2="${60 + i * 45}" stroke="${cols[i]}" stroke-dasharray="3 3"/><text x="368" y="${65 + i * 45}" font-size="16" font-weight="800" fill="${cols[i]}">${n}</text></g>`);
    s += `</svg>`; const c = card("Siete podľa rozsahu: od pár metrov po celý svet", s, "Každá väčšia sieť obsahuje menšie: osobná (PAN), miestna (LAN), mestská (MAN) a rozľahlá (WAN).");
    return loop(c, async () => { const G = qa(c, ".wrg"), L = qa(c, ".wrl2"); G.forEach(g => g.setAttribute("opacity", 0)); L.forEach(g => g.setAttribute("opacity", 0));
      for (let i = 0; i < 4 && alive(c); i++) { const g = G.find(x => +x.dataset.i === i), l = L[i]; g.setAttribute("opacity", 1); g.style.transformBox = "view-box"; g.style.transformOrigin = "200px 130px"; g.animate([{ transform: "scale(.3)" }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.34,1.4,.64,1)" }); l.setAttribute("opacity", 1); await wait(1100); } await wait(2500); }); }
  function mediaCard() {
    const s = `<svg viewBox="0 0 560 210" role="img" aria-label="Prenosové médiá"><text x="20" y="45" font-size="14" font-weight="700" fill="#B07400">meď (UTP)</text><rect x="120" y="32" width="420" height="16" rx="8" fill="#E8C690"/><path class="wsig" d="${Array.from({ length: 22 }, (_, i) => `${i ? "L" : "M"}${120 + i * 20} ${i % 2 ? 34 : 46}`).join("")}" fill="none" stroke="#B07400" stroke-width="2.5"/>
      <text x="20" y="115" font-size="14" font-weight="700" fill="#2F5BEA">optika</text><rect x="120" y="102" width="420" height="16" rx="8" fill="#D5DFFB"/><circle class="wlight" cx="0" cy="110" r="7" fill="#FFD43B" style="filter:drop-shadow(0 0 6px #FFD43B)"/>
      <text x="20" y="185" font-size="14" font-weight="700" fill="#12805A">Wi-Fi</text><text x="130" y="192" font-size="24">📡</text>${[0, 1, 2].map(i => `<circle class="wwave" cx="150" cy="182" r="10" fill="none" stroke="#12805A" stroke-width="2.5"/>`).join("")}<text x="510" y="192" font-size="24">💻</text></svg>`;
    const c = card("Ako putuje signál: elektrina, svetlo, rádiové vlny", s, "Metalický kábel prenáša elektrické impulzy, optický kábel svetlo a Wi-Fi rádiové vlny vzduchom.");
    const sg = q(c, ".wsig"), L = sg.getTotalLength(); sg.style.strokeDasharray = `${L / 6} ${L}`; sg.animate([{ strokeDashoffset: L / 6 }, { strokeDashoffset: -L }], { duration: 1800, iterations: Infinity });
    q(c, ".wlight").animate([{ transform: "translateX(120px)" }, { transform: "translateX(540px)" }], { duration: 900, iterations: Infinity, easing: "linear" });
    qa(c, ".wwave").forEach((w, i) => { w.style.transformBox = "fill-box"; w.style.transformOrigin = "center"; w.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(5.5)", opacity: 0 }], { duration: 2400, delay: i * 800, iterations: Infinity }); });
    return c; }
  function hubCard() {
    const P = [[100, 60], [100, 160], [460, 60], [460, 160]], mkS = (ox, lab) => `<g transform="translate(${ox},0)"><rect x="245" y="90" width="70" height="40" rx="8" fill="#16213A"/><text x="280" y="115" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">${lab}</text>${P.map(([x, y]) => `<line x1="280" y1="110" x2="${x}" y2="${y}" stroke="#D6DCE6" stroke-width="3"/><text x="${x}" y="${y + 9}" text-anchor="middle" font-size="24">💻</text>`).join("")}</g>`;
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Hub a switch"><g class="wmode"></g><text class="wmt" x="280" y="222" text-anchor="middle" font-size="14.5" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Hub verzus switch: komu sa pošle rámec", s, "Hub pošle rámec na všetky porty. Switch si pamätá MAC adresy a pošle ho len tomu, komu patrí.");
    return loop(c, async () => { for (const [lab, all] of [["HUB", true], ["SWITCH", false]]) { if (!alive(c)) return; const g = q(c, ".wmode"); g.innerHTML = mkS(0, lab); q(c, ".wmt").textContent = all ? "hub: rámec dostanú všetci" : "switch: rámec dostane len adresát";
        const t0 = mk("text", { "text-anchor": "middle", "font-size": 20 }, "✉️"); g.appendChild(t0); await anim(t0, [{ transform: "translate(100px,68px)" }, { transform: "translate(280px,118px)" }], { duration: 900 }); t0.remove();
        await Promise.all((all ? [1, 2, 3] : [3]).map(i => { const t = mk("text", { "text-anchor": "middle", "font-size": 20 }, "✉️"); g.appendChild(t); return anim(t, [{ transform: "translate(280px,118px)" }, { transform: `translate(${P[i][0]}px,${P[i][1] + 8}px)` }], { duration: 900 }); })); await wait(1800); } }); }
  function stopaCard() {
    const I = ["📸", "👍", "💬", "📍", "🔍", "🛒", "🎮", "📧"]; let s = `<svg viewBox="0 0 560 170" role="img" aria-label="Digitálna stopa"><path d="M20 120 Q140 40 280 100 T540 70" fill="none" stroke="#D6DCE6" stroke-width="3" stroke-dasharray="6 6"/>`;
    I.forEach((ic, i) => { const x = 40 + i * 64, y = 112 - Math.sin(i / 7 * Math.PI) * 40; s += `<g class="wfp" opacity="0"><text x="${x}" y="${y}" text-anchor="middle" font-size="26">${ic}</text><text x="${x}" y="${y + 22}" text-anchor="middle" font-size="14">👣</text></g>`; });
    s += `<text class="wfl2" x="280" y="160" text-anchor="middle" font-size="14" font-weight="700" fill="#C0392B"> </text></svg>`;
    const c = card("Digitálna stopa: čo raz zverejníš, zostane", s, "Každá fotka, komentár, „páči sa mi“ či vyhľadávanie zanecháva stopu. Spolu prezradia o tebe veľa, preto premýšľaj, čo zverejníš.");
    return loop(c, async () => { const F = qa(c, ".wfp"), L = q(c, ".wfl2"); F.forEach(f => f.setAttribute("opacity", 0)); L.textContent = " "; for (const f of F) { if (!alive(c)) return; f.setAttribute("opacity", 1); f.animate([{ opacity: 0, transform: "translateY(-12px)" }, { opacity: 1, transform: "none" }], { duration: 400 }); await wait(550); } L.textContent = "stopa zostáva aj keď príspevok zmažeš"; await wait(3000); }); }
  function smsCard() {
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Podvodná správa"><rect x="140" y="10" width="280" height="210" rx="26" fill="#16213A"/><rect x="152" y="30" width="256" height="170" rx="10" fill="#F5F7FA"/><text x="280" y="50" text-anchor="middle" font-size="12" fill="#566381">+421 9xx xxx xxx</text>
      <rect x="164" y="60" width="232" height="120" rx="14" fill="#E3E8F2"/><text font-size="13" fill="#16213A"><tspan x="176" y="82">Vaša zásielka bola</tspan><tspan x="176" y="100">zadržaná. <tspan class="wr1" font-weight="700">Zaplaťte do 2 hodín</tspan></tspan><tspan x="176" y="118">poplatok 1,99 € na:</tspan><tspan class="wr2" x="176" y="140" fill="#1E3FA8" text-decoration="underline">http://posta-sk.xyz/pay</tspan></text>
      <g class="wf1" opacity="0"><rect x="10" y="80" width="120" height="44" rx="8" fill="#FDECEA" stroke="#C0392B"/><text x="70" y="98" text-anchor="middle" font-size="12" font-weight="700" fill="#C0392B">⚠️ nátlak</text><text x="70" y="114" text-anchor="middle" font-size="11" fill="#C0392B">„do 2 hodín“</text></g>
      <g class="wf2" opacity="0"><rect x="430" y="118" width="122" height="44" rx="8" fill="#FDECEA" stroke="#C0392B"/><text x="491" y="136" text-anchor="middle" font-size="12" font-weight="700" fill="#C0392B">⚠️ cudzia adresa</text><text x="491" y="152" text-anchor="middle" font-size="11" fill="#C0392B">nie je to pošta</text></g>
      <g class="wf3" opacity="0"><rect x="430" y="40" width="122" height="44" rx="8" fill="#FDECEA" stroke="#C0392B"/><text x="491" y="58" text-anchor="middle" font-size="12" font-weight="700" fill="#C0392B">⚠️ neznáme číslo</text><text x="491" y="74" text-anchor="middle" font-size="11" fill="#C0392B">a žiadosť o platbu</text></g></svg>`;
    const c = card("Ako spoznať podvodnú SMS", s, "Podvodníci tlačia na čas, posielajú odkaz na podobnú, no cudziu stránku a pýtajú platbu alebo údaje. Na odkaz neklikaj.");
    return loop(c, async () => { const F = [".wf1", ".wf2", ".wf3"].map(k => q(c, k)); F.forEach(f => f.setAttribute("opacity", 0)); await wait(1200); for (const f of F) { if (!alive(c)) return; f.setAttribute("opacity", 1); f.animate([{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], { duration: 400 }); f.style.transformBox = "fill-box"; f.style.transformOrigin = "center"; await wait(1300); } await wait(2500); }); }
  function htmlCard() {
    const L = [["<h1>Môj výlet</h1>", "h1"], ["<p>Boli sme v Tatrách.</p>", "p"], ["<ul><li>Štrbské pleso</li></ul>", "ul"], ["<b>Super!</b>", "b"]];
    const s = `<svg viewBox="0 0 560 200" role="img" aria-label="HTML a výsledok"><rect x="10" y="10" width="270" height="180" rx="8" fill="#1E1E2E"/><text x="22" y="30" font-size="11" fill="#9AA7C4">index.html</text>${L.map(([t], i) => `<text class="wcl" x="22" y="${58 + i * 30}" font-size="12.5" font-family="Consolas,monospace" fill="#FFD43B" opacity="0">${escA(t)}</text>`).join("")}
      <rect x="290" y="10" width="260" height="180" rx="8" fill="#fff" stroke="#D6DCE6"/><rect x="290" y="10" width="260" height="22" rx="8" fill="#E9EDF3"/><text x="300" y="26" font-size="11" fill="#566381">🌐 prehliadač</text>
      <text class="wpv" x="304" y="62" font-size="22" font-weight="800" fill="#16213A" opacity="0">Môj výlet</text><text class="wpv" x="304" y="90" font-size="13" fill="#16213A" opacity="0">Boli sme v Tatrách.</text><text class="wpv" x="304" y="118" font-size="13" fill="#16213A" opacity="0">• Štrbské pleso</text><text class="wpv" x="304" y="146" font-size="13" font-weight="800" fill="#16213A" opacity="0">Super!</text></svg>`;
    const c = card("HTML: značky v kóde → stránka v prehliadači", s, "Prehliadač číta značky a podľa nich zobrazí nadpis, odsek, zoznam či tučný text.");
    return loop(c, async () => { const A = qa(c, ".wcl"), B = qa(c, ".wpv"); A.forEach(x => x.setAttribute("opacity", 0)); B.forEach(x => x.setAttribute("opacity", 0));
      for (let i = 0; i < A.length && alive(c); i++) { A[i].setAttribute("opacity", 1); await anim(A[i], [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 900, easing: "steps(20)" }); B[i].setAttribute("opacity", 1); B[i].animate([{ opacity: 0, transform: "translateX(-8px)" }, { opacity: 1, transform: "none" }], { duration: 400 }); await wait(500); } await wait(2800); }); }
  function wysCard() {
    const s = `<svg viewBox="0 0 560 170" role="img" aria-label="WYSIWYG"><rect x="10" y="10" width="270" height="150" rx="8" fill="#fff" stroke="#D6DCE6"/><rect x="10" y="10" width="270" height="30" rx="8" fill="#F5F7FA"/><g class="wbtn"><rect x="20" y="15" width="22" height="20" rx="4" fill="#fff" stroke="#9AA7C4"/><text x="31" y="30" text-anchor="middle" font-weight="800" font-size="13">B</text></g><rect x="48" y="15" width="22" height="20" rx="4" fill="#fff" stroke="#9AA7C4"/><text x="59" y="30" text-anchor="middle" font-style="italic" font-size="13">I</text>
      <text x="24" y="80" font-size="15" fill="#16213A">Dnes je <tspan class="wword">pekný</tspan> deň.</text><text x="170" y="140" font-size="22" class="wcur">🖱️</text>
      <rect x="290" y="10" width="260" height="150" rx="8" fill="#1E1E2E"/><text x="300" y="30" font-size="11" fill="#9AA7C4">kód, ktorý vznikne</text><text font-size="13" font-family="Consolas,monospace" fill="#E6E9EF"><tspan x="300" y="80">&lt;p&gt;Dnes je </tspan><tspan class="wtag1" fill="#FFD43B"></tspan><tspan>pekný</tspan><tspan class="wtag2" fill="#FFD43B"></tspan><tspan> deň.&lt;/p&gt;</tspan></text></svg>`;
    const c = card("WYSIWYG: klikneš na tlačidlo, editor napíše kód", s, "Vo WYSIWYG editore vidíš hneď výsledok. Editor za teba vloží správne HTML značky, napr. &lt;b&gt; pre tučné písmo.");
    return loop(c, async () => { const w = q(c, ".wword"), t1 = q(c, ".wtag1"), t2 = q(c, ".wtag2"), cur = q(c, ".wcur"); w.setAttribute("font-weight", 400); w.removeAttribute("fill"); t1.textContent = ""; t2.textContent = ""; await wait(900);
      w.setAttribute("fill", "#2F5BEA"); await anim(cur, [{ transform: "translate(0,0)" }, { transform: "translate(-140px,-110px)" }], { duration: 900 }); cur.style.transformBox = "fill-box"; await anim(cur, [{ transform: "translate(-140px,-110px) scale(1)" }, { transform: "translate(-140px,-110px) scale(.8)" }, { transform: "translate(-140px,-110px) scale(1)" }], { duration: 300 });
      w.setAttribute("font-weight", 800); w.setAttribute("fill", "#16213A"); t1.textContent = "<b>"; t2.textContent = "</b>"; [t1, t2].forEach(t => t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 })); await wait(2800); cur.getAnimations().forEach(a => a.cancel()); }); }
  function ecgCard() {
    let d = "M10 90"; for (let i = 0; i < 6; i++) { const x = 10 + i * 90; d += ` L${x + 30} 90 L${x + 38} 80 L${x + 44} 90 L${x + 50} 30 L${x + 56} 125 L${x + 62} 90 L${x + 90} 90`; }
    const s = `<svg viewBox="0 0 560 170" role="img" aria-label="Tep"><rect x="0" y="0" width="560" height="150" rx="10" fill="#0B1020"/><path class="wecg" d="${d}" fill="none" stroke="#2FE07A" stroke-width="3"/><text x="440" y="40" font-size="28">❤️</text><text class="wbpm" x="480" y="40" font-size="22" font-weight="800" fill="#2FE07A">72</text><text x="480" y="58" font-size="11" fill="#9AA7C4">úderov/min</text><text x="280" y="166" text-anchor="middle" font-size="13" font-weight="700" fill="#16213A">hodinky merajú tep počas tréningu</text></svg>`;
    const c = card("Dáta z tréningu: hodinky merajú tep", s, "Športové hodinky a aplikácie zaznamenávajú tep, rýchlosť či vzdialenosť. Z dát vidno, ako sa výkon zlepšuje.");
    const p = q(c, ".wecg"), L = p.getTotalLength(); p.style.strokeDasharray = `${L * .35} ${L}`; p.animate([{ strokeDashoffset: L * .35 }, { strokeDashoffset: -L }], { duration: 4000, iterations: Infinity, easing: "linear" });
    return loop(c, async () => { q(c, ".wbpm").textContent = 68 + Math.floor(Math.random() * 30); await wait(1500); }); }
  function permCard() {
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Povolenia aplikácie"><rect x="180" y="10" width="200" height="210" rx="24" fill="#16213A"/><rect x="190" y="30" width="180" height="170" rx="10" fill="#F5F7FA"/><text x="280" y="70" text-anchor="middle" font-size="30" class="wpi">📷</text>
      <text x="280" y="100" text-anchor="middle" font-size="12" font-weight="700" fill="#16213A">Povoliť aplikácii</text><text class="wpt" x="280" y="116" text-anchor="middle" font-size="12" font-weight="700" fill="#16213A">Baterka prístup ku kamere?</text>
      <rect class="wpa" x="200" y="140" width="160" height="22" rx="11" fill="#E3E8F2"/><text x="280" y="155" text-anchor="middle" font-size="12" fill="#16213A">Povoliť</text><rect class="wpd" x="200" y="168" width="160" height="22" rx="11" fill="#E3E8F2"/><text x="280" y="183" text-anchor="middle" font-size="12" fill="#16213A">Zamietnuť</text>
      <text class="wpq" x="460" y="110" text-anchor="middle" font-size="13" font-weight="700" fill="#C0392B"> </text></svg>`;
    const c = card("Povolenia: dávaj aplikácii len to, čo naozaj potrebuje", s, "Pýtaj sa: prečo potrebuje baterka kameru alebo kontakty? Ak to nedáva zmysel, povolenie zamietni.");
    return loop(c, async () => { const dd = q(c, ".wpd"), Q = q(c, ".wpq"); dd.setAttribute("fill", "#E3E8F2"); Q.textContent = " "; await wait(1300); Q.textContent = "načo baterke kamera? 🤔"; await wait(1500); dd.setAttribute("fill", "#FDECEA"); dd.animate([{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "none" }], { duration: 400 }); dd.style.transformBox = "fill-box"; dd.style.transformOrigin = "center"; Q.textContent = "✔ zamietnuté"; await wait(2500); }); }
  const T2 = {
    "2rocnik-1-3-zakladna-doska": { doska: () => flowCard({ t: "Základná doska prepája všetky súčiastky", cap: "Cez základnú dosku si procesor, pamäť, grafická karta a disk vymieňajú dáta. Napájanie prichádza zo zdroja.", n: { z: [60, 100, "⚡", "zdroj"], d: [250, 100, "🟩", "doska"], c: [430, 40, "🧠", "procesor"], r: [480, 110, "📏", "RAM"], g: [430, 170, "🎮", "grafika"], s: [250, 170, "💽", "disk"] }, l: [["z", "d"], ["d", "c"], ["d", "r"], ["d", "g"], ["d", "s"]], h: 220,
      seq: [{ m: [["z", "d", "⚡"]], lab: "zdroj napája dosku" }, { m: [["d", "c", "⚡"], ["d", "r", "⚡"], ["d", "g", "⚡"], ["d", "s", "⚡"]], lab: "doska rozvedie energiu" }, { m: [["s", "d", "📦"]], lab: "dáta z disku…" }, { m: [["d", "r", "📦"]], lab: "…idú do RAM…" }, { m: [["r", "d", "📦"], ["d", "c", "📦"]], lab: "…a procesor ich spracuje" }] }) },
    "2rocnik-1-4-pamate-procesor": { procesor: () => flowCard({ t: "Program putuje: disk → RAM → procesor", cap: "Program je uložený na disku. Pri spustení sa načíta do rýchlej pamäte RAM a procesor z nej berie inštrukcie.", n: { s: [80, 90, "💽", "disk"], r: [280, 90, "📏", "RAM"], c: [480, 90, "🧠", "procesor"] }, l: [["s", "r"], ["r", "c"]], h: 170,
      seq: [{ m: [["s", "r", "📄"]], lab: "spustenie: program sa načíta do RAM", ms: 1600 }, { m: [["r", "c", "🔢"]], lab: "procesor číta inštrukcie…" }, { m: [["c", "r", "✅"]], lab: "…a výsledky zapisuje späť do RAM" }, { m: [["r", "c", "🔢"]], lab: "a tak stále dookola", ms: 900 }, { m: [["c", "r", "✅"]], ms: 900 }] }) },
    "2rocnik-1-5-disk-karty": { hdd: hddCard },
    "2rocnik-1-6-periferne-zariadenia": { uvod: () => flowCard({ t: "Vstup → počítač → výstup", cap: "Vstupné zariadenia posielajú údaje do počítača, výstupné ich od neho prijímajú a zobrazia, vytlačia alebo prehrajú.", n: { k: [60, 40, "⌨️", "klávesnica"], m: [60, 110, "🖱️", "myš"], mi: [60, 180, "🎤", "mikrofón"], p: [280, 110, "💻", "počítač"], o: [500, 40, "🖥️", "monitor"], t: [500, 110, "🖨️", "tlačiareň"], r: [500, 180, "🔊", "reproduktor"] }, l: [["k", "p"], ["m", "p"], ["mi", "p"], ["p", "o"], ["p", "t"], ["p", "r"]], h: 235,
      seq: [{ m: [["k", "p", "🔤"], ["m", "p", "👆"], ["mi", "p", "🎵"]], lab: "vstupné zariadenia: údaje DO počítača" }, { hi: ["p"], lab: "počítač ich spracuje", after: 300 }, { m: [["p", "o", "🖼️"], ["p", "t", "📄"], ["p", "r", "🎵"]], lab: "výstupné zariadenia: údaje Z počítača" }] }) },
    "2rocnik-2-1-subory-priecinky": { strom: () => treeCard({ t: "Priečinky a cesta k súboru", cap: "Cesta k súboru vznikne, keď od disku postupne vymenujeme priečinky až po súbor, oddelené znakom \\.", sep: "\\", px: 330, nodes: [[0, "💽", "C:"], [1, "📁", "Používatelia", "Users"], [2, "📁", "ziak"], [3, "📁", "Dokumenty"], [4, "📄", "projekt.pptx"], [3, "📁", "Obrázky"], [1, "📁", "Program Files"]], path: [0, 1, 2, 3, 4] }) },
    "2rocnik-2-2-operacny-system": { uvod: () => stepsCard({ t: "Bootovanie: čo sa deje po zapnutí", cap: "Po zapnutí firmvér (BIOS/UEFI) otestuje hardvér, nájde zavádzač a ten spustí operačný systém.", items: [["⚡", "zapnutie počítača"], ["🔍", "BIOS/UEFI testuje hardvér"], ["💽", "hľadá disk so systémom"], ["🚀", "zavádzač spustí OS"], ["🖥️", "prihlásenie a plocha"]] }) },
    "2rocnik-2-3-prostredie-windows": { okno: winCard },
    "2rocnik-2-4-systemove-nastroje": { spustit: () => stepsCard({ t: "Rýchle spustenie: Win + R", cap: "Klávesová skratka Win + R otvorí okno Spustiť. Napíšeš názov programu alebo príkazu a potvrdíš Enter.", items: [["⊞", "stlač Win + R"], ["🪟", "otvorí sa okno Spustiť"], ["⌨️", "napíš príkaz"], ["↵", "potvrď Enter"], ["✅", "program sa spustí"]] }) },
    "2rocnik-2-5-linux": { subory: () => treeCard({ t: "Súborový systém Linuxu začína koreňom /", cap: "V Linuxe nie sú písmená diskov. Všetko je v jednom strome, ktorý začína koreňom /. Domovské priečinky sú v /home.", sep: "/", px: 260, nodes: [[0, "🌳", "/"], [1, "📁", "bin"], [1, "📁", "etc"], [1, "📁", "home"], [2, "📁", "ziak"], [3, "📁", "Dokumenty"], [4, "📄", "poznamky.txt"], [1, "📁", "usr"]], path: [0, 3, 4, 5, 6] }) },
    "2rocnik-2-6-android-ios": { povolenia: permCard },
    "2rocnik-3-1-zasady-prezentacie": { zasady: slideFixCard },
    "2rocnik-3-2-animacie-odkazy": { prechody: transCard },
    "2rocnik-4-1-komprimacia-dat": { rle: rleCard },
    "2rocnik-4-2-komprimacne-programy": { archivy: zipCard },
    "2rocnik-5-1-typy-sieti": { rozsah: rangeCard },
    "2rocnik-5-2-kable-utp-rj45": { media: mediaCard },
    "2rocnik-5-3-nic-hub-switch": { hubswitch: hubCard },
    "2rocnik-5-4-tcpip-ip-maska-dns": { adresa: () => partsCard({ t: "IP adresa a maska: časť siete a časť počítača", cap: "Maska 255.255.255.0 hovorí, že prvé tri čísla určujú sieť a posledné číslo konkrétne zariadenie v nej.", parts: [["192.168.10.", "sieť", "#2F5BEA"], ["37", "počítač", "#C0392B"], ["   /   ", "", "#9AA7C4"], ["255.255.255.", "maska siete", "#2F5BEA"], ["0", "maska PC", "#C0392B"]], fs: 18, stagger: true, h: 160 }) },
    "2rocnik-5-5-smerovac-router": { smerovanie: () => flowCard({ t: "Router posiela pakety ďalej k cieľu", cap: "Domáci router spojí domácu sieť s internetom. Každý router sa podľa cieľovej IP adresy rozhodne, kam paket pošle ďalej.", n: { pc: [50, 110, "💻", "tvoj PC"], r: [170, 110, "📶", "domáci router"], isp: [300, 60, "🏢", "poskytovateľ"], i1: [300, 160, "🔀", "router"], i2: [420, 110, "🔀", "router"], srv: [520, 110, "🖥️", "server"] }, l: [["pc", "r"], ["r", "isp"], ["r", "i1"], ["isp", "i2"], ["i1", "i2"], ["i2", "srv"]], h: 225,
      seq: [{ m: [["pc", "r", "📦"]], lab: "paket ide do domáceho routera" }, { m: [["r", "isp", "📦"]], lab: "router ho pošle k poskytovateľovi" }, { m: [["isp", "i2", "📦"]], lab: "ďalší router vyberie cestu" }, { m: [["i2", "srv", "📦"]], lab: "paket dorazí na server ✓" }, { m: [["srv", "i2", "🌐"], ], lab: "odpoveď ide späť", ms: 900 }, { m: [["i2", "isp", "🌐"]], ms: 800 }, { m: [["isp", "r", "🌐"]], ms: 800 }, { m: [["r", "pc", "🌐"]], ms: 800 }] }) },
    "2rocnik-5-6-realizacia-siete": { plan: () => stepsCard({ t: "Postup pri stavbe malej siete", cap: "Najprv plán, potom kabeláž a zariadenia, nastavenie adries a nakoniec test spojenia.", items: [["📝", "nakresli plán siete"], ["🔌", "natiahni káble"], ["🔀", "zapoj switch a router"], ["⚙️", "nastav IP adresy"], ["📶", "otestuj ping"]] }) },
    "2rocnik-6-1-elektronicka-posta": { princip: () => flowCard({ t: "Ako putuje e-mail", cap: "E-mail neputuje priamo k adresátovi. Ide cez poštový server odosielateľa na server adresáta a odtiaľ si ho adresát stiahne.", n: { a: [50, 100, "🧑", "odosielateľ"], s1: [200, 100, "🏤", "server odosielateľa"], s2: [370, 100, "🏤", "server adresáta"], b: [510, 100, "👩", "adresát"] }, l: [["a", "s1"], ["s1", "s2"], ["s2", "b"]], h: 190,
      seq: [{ m: [["a", "s1", "✉️"]], lab: "odoslanie na odchádzajúci server" }, { m: [["s1", "s2", "✉️"]], lab: "servery si správu odovzdajú cez internet" }, { hi: ["s2"], lab: "správa čaká v schránke adresáta", after: 700 }, { m: [["s2", "b", "✉️"]], lab: "adresát si ju stiahne a prečíta" }] }) },
    "2rocnik-6-2-ip-telefonia-digitalna-tv": { voip: () => flowCard({ t: "VoIP: hlas cestuje v paketoch", cap: "Hlas sa zdigitalizuje, rozdelí na malé pakety a pošle cez internet. Na druhej strane sa z nich znova poskladá zvuk.", n: { a: [60, 100, "🗣️", "hovoríš"], d: [190, 100, "🔢", "digitalizácia"], i: [330, 100, "🌐", "internet"], z: [460, 100, "👂", "počúva"] }, l: [["a", "d"], ["d", "i"], ["i", "z"]], h: 180,
      seq: [{ m: [["a", "d", "🎵"]], lab: "hlas sa zmení na čísla" }, { m: [["d", "i", "📦"], ["d", "i", "📦"]], lab: "čísla sa pošlú v paketoch" }, { m: [["i", "z", "📦"]], lab: "pakety dorazia…" }, { m: [["i", "z", "🎵"]], lab: "…a znova z nich vznikne hlas" }] }) },
    "2rocnik-7-1-zasady-komunikacie": { stopa: stopaCard },
    "2rocnik-7-2-bezpecnost-na-internete": { sms: smsCard },
    "2rocnik-8-1-html": { html: htmlCard },
    "2rocnik-8-2-editory-wysiwyg": { kod: wysCard },
    "2rocnik-9-1-elektronicka-kancelaria": { cloud: () => flowCard({ t: "Cloud: jeden dokument na všetkých zariadeniach", cap: "Dokument v cloude je uložený na serveri. Zmena z jedného zariadenia sa hneď prejaví na ostatných aj u spolužiakov, s ktorými ho zdieľaš.", n: { c: [280, 60, "☁️", "cloud"], pc: [80, 160, "💻", "počítač"], m: [280, 180, "📱", "mobil"], s: [480, 160, "👩‍🎓", "spolužiačka"] }, l: [["pc", "c"], ["m", "c"], ["s", "c"]], h: 235,
      seq: [{ m: [["pc", "c", "📝"]], lab: "uložíš zmenu na počítači" }, { m: [["c", "m", "📝"], ["c", "s", "📝"]], lab: "cloud ju pošle ďalej" }, { m: [["s", "c", "💬"]], lab: "spolužiačka pridá komentár" }, { m: [["c", "pc", "💬"], ["c", "m", "💬"]], lab: "a vidíš ho všade" }] }) },
    "2rocnik-9-2-ikt-sport-umenie-zabava": { trening: ecgCard },
    "2rocnik-9-3-elearning": { elearning: () => flowCard({ t: "E-learning: zadanie a odovzdanie online", cap: "Učiteľ zverejní zadanie na platforme, žiaci ho vypracujú a odovzdajú, učiteľ ohodnotí a pošle spätnú väzbu.", n: { u: [70, 110, "👨‍🏫", "učiteľ"], p: [280, 110, "🖥️", "platforma"], a: [480, 40, "🧑‍🎓", "žiak"], b: [500, 110, "👩‍🎓", "žiačka"], d: [480, 180, "🧑‍🎓", "žiak"] }, l: [["u", "p"], ["p", "a"], ["p", "b"], ["p", "d"]], h: 235,
      seq: [{ m: [["u", "p", "📋"]], lab: "učiteľ zverejní zadanie" }, { m: [["p", "a", "📋"], ["p", "b", "📋"], ["p", "d", "📋"]], lab: "žiaci ho dostanú" }, { m: [["a", "p", "📤"], ["b", "p", "📤"], ["d", "p", "📤"]], lab: "odovzdajú prácu" }, { m: [["p", "u", "📚"]], lab: "učiteľ ohodnotí" }, { m: [["p", "a", "⭐"], ["p", "b", "⭐"], ["p", "d", "⭐"]], lab: "spätná väzba" }] }) }
  };
  const THEMES = { "1rocnik-1-4-binarna-hexa": { binarna: bitsCard }, "1rocnik-2-2-kodovanie-farieb": { rgb: rgbCard }, "1rocnik-4-1-digitalizacia-zvuku": { vzorkovanie: waveCard },
    "1rocnik-1-2-informatika-kodovanie": { kodovanie: codecCard }, "1rocnik-1-3-ciselne-sustavy": { pozicne: odoCard }, "1rocnik-1-5-prevody-sustav": { z10: divCard }, "1rocnik-1-6-reprezentacia-znakov": { unicode: uniCard },
    "1rocnik-2-1-digitalizacia-obrazu": { digitalizacia: pixCard }, "1rocnik-2-3-graficke-formaty": { prehlad: jpgCard }, "1rocnik-3-1-vektorova-grafika": { princip: vecCard }, "1rocnik-3-3-princip-animacie": { princip: flipCard },
    "1rocnik-5-1-digitalizacia-videa": { video: filmCard }, "1rocnik-9-1-kriminalita-malver": { sirenie: virCard }, "1rocnik-10-1-internet-url-isp": { url: urlCard }, "1rocnik-10-2-protokoly-internetu": { tcpudp: tcpCard } };
  Object.assign(THEMES, T2);
  /* ===== Tercia: špeciálne animácie ===== */
  function soundCard() {
    const s = `<svg viewBox="0 0 560 200" role="img" aria-label="Zvuková vlna"><text x="20" y="112" font-size="40">🔊</text><path class="wsw" fill="none" stroke="#2F5BEA" stroke-width="3"/><line x1="80" y1="100" x2="545" y2="100" stroke="#D6DCE6"/><text class="wsl" x="310" y="192" text-anchor="middle" font-size="14.5" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Zvuk je vlnenie: hlasitosť a výška tónu", s, "Väčšia výška vlny (amplitúda) = hlasnejší zvuk. Hustejšie vlny (vyššia frekvencia) = vyšší tón.");
    const p = q(c, ".wsw"); let A = 30, F = 3, tA = 30, tF = 3, ph = 0; const draw = () => { let d = ""; for (let x = 80; x <= 545; x += 3) d += (x === 80 ? "M" : "L") + x + " " + (100 - A * Math.sin((x - 80) / 465 * Math.PI * 2 * F - ph)).toFixed(1); p.setAttribute("d", d); };
    let fr0 = 0; (function fr() { if (!alive(c) && fr0++ > 30) return; A += (tA - A) * .06; F += (tF - F) * .06; ph += .12; draw(); requestAnimationFrame(fr); })();
    return loop(c, async () => { for (const [a, f, l] of [[30, 3, "bežný tón"], [70, 3, "hlasnejšie: vyššie vlny"], [12, 3, "tichšie: nižšie vlny"], [30, 8, "vyšší tón: hustejšie vlny"], [30, 1.5, "nižší tón: redšie vlny"]]) { if (!alive(c)) return; tA = a; tF = f; q(c, ".wsl").textContent = l; await wait(2200); } }); }
  function cutCard() {
    let bars = ""; for (let i = 0; i < 70; i++) { const h = 8 + Math.abs(Math.sin(i * .7) * 30 + Math.sin(i * 1.9) * 14); bars += `<rect class="wcb" data-i="${i}" x="${30 + i * 7.2}" y="${90 - h}" width="5" height="${h * 2}" rx="2" fill="#2F5BEA"/>`; }
    const s = `<svg viewBox="0 0 560 190" role="img" aria-label="Strih zvuku"><rect x="20" y="30" width="520" height="120" rx="8" fill="#F5F7FA"/>${bars}<rect class="wsel" x="246" y="34" width="0" height="112" fill="#FFD43B" opacity=".35"/><text class="wcl" x="280" y="180" text-anchor="middle" font-size="14.5" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Strih: označ časť a vystrihni ju", s, "V zvukovom editore označíš nepotrebný úsek (napr. kašeľ alebo ticho), vystrihneš ho a zvyšok sa spojí.");
    return loop(c, async () => { const B = qa(c, ".wcb"), sel = q(c, ".wsel"), L = q(c, ".wcl"); B.forEach(b => { b.getAnimations().forEach(a => a.cancel()); b.setAttribute("opacity", 1); b.setAttribute("fill", "#2F5BEA"); }); sel.setAttribute("width", 0); L.textContent = "nahrávka"; await wait(1200);
      L.textContent = "1. označ úsek"; for (let w = 0; w <= 108; w += 6) { sel.setAttribute("width", w); await wait(30); } B.slice(30, 45).forEach(b => b.setAttribute("fill", "#C0392B")); await wait(900);
      L.textContent = "2. vystrihni"; B.slice(30, 45).forEach(b => b.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" })); sel.setAttribute("width", 0); await wait(500);
      L.textContent = "3. zvyšok sa spojí"; B.slice(45).forEach(b => b.animate([{ transform: "none" }, { transform: "translateX(-108px)" }], { duration: 600, fill: "forwards", easing: "ease-in-out" })); await wait(2600); }); }
  function timelineCard() {
    const C = [["#2F5BEA", "klip 1", 40, 150], ["#12805A", "klip 2", 194, 130], ["#B07400", "klip 3", 328, 180]];
    const s = `<svg viewBox="0 0 560 200" role="img" aria-label="Časová os"><rect x="150" y="10" width="260" height="80" rx="6" fill="#0B1020"/><text class="wpvw" x="280" y="58" text-anchor="middle" font-size="24">🎬</text>
      <text x="2" y="129" font-size="10" fill="#566381">video</text>${C.map(([col, l, x, w], i) => `<g class="wcl2" data-i="${i}"><rect x="${x}" y="110" width="${w}" height="30" rx="5" fill="${col}"/><text x="${x + 8}" y="130" font-size="12" font-weight="700" fill="#fff">${l}</text></g>`).join("")}
      <text x="2" y="166" font-size="10" fill="#566381">hudba</text><rect x="40" y="152" width="468" height="20" rx="5" fill="#7A3FC2" opacity=".6"/><text x="48" y="166" font-size="11" fill="#fff">♪ ♫ ♪ ♫ ♪</text>
      <line class="wph" x1="40" y1="100" x2="40" y2="180" stroke="#E53935" stroke-width="3"/><text class="wtl2" x="280" y="196" text-anchor="middle" font-size="13.5" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Strih videa na časovej osi", s, "Klipy ukladáš za sebou na časovú os, pod ne pridáš hudbu. Červená čiara (prehrávacia hlava) ukazuje, čo sa práve prehráva.");
    const ic = ["🏔️", "🚴", "🌅"];
    return loop(c, async () => { const ph = q(c, ".wph"), pv = q(c, ".wpvw"), L = q(c, ".wtl2"); L.textContent = "prehrávanie"; for (let x = 40; x <= 508 && alive(c); x += 6) { ph.setAttribute("x1", x); ph.setAttribute("x2", x); const i = x < 194 ? 0 : x < 328 ? 1 : 2; pv.textContent = ic[i]; await wait(40); }
      L.textContent = "presunieme klip 3 pred klip 2"; const g = qa(c, ".wcl2"); await Promise.all([anim(g[2], [{ transform: "none" }, { transform: "translate(-134px,0)" }], { duration: 700 }), anim(g[1], [{ transform: "none" }, { transform: "translate(180px,0)" }], { duration: 700 })]); await wait(1800); g.forEach(x => x.getAnimations().forEach(a => a.cancel())); }); }
  function respCard() {
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Responzívna stránka"><g class="wdev"><rect class="wfr2" x="60" y="10" width="440" height="200" rx="10" fill="#16213A"/><rect class="wscr" x="70" y="20" width="420" height="180" rx="4" fill="#fff"/></g>
      <rect class="wb1" x="80" y="30" width="400" height="26" rx="4" fill="#2F5BEA"/><rect class="wb2" x="80" y="66" width="120" height="120" rx="4" fill="#D5DFFB"/><rect class="wb3" x="210" y="66" width="130" height="120" rx="4" fill="#E8F6F1"/><rect class="wb4" x="350" y="66" width="130" height="120" rx="4" fill="#FFF4CC"/><text class="wrl3" x="280" y="226" text-anchor="middle" font-size="13.5" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Responzívny web: stránka sa prispôsobí mobilu", s, "Na počítači sú bloky vedľa seba, na mobile pod sebou. Stránka sa tak dá čítať bez približovania.");
    const set = (el, a) => { for (const k in a) el.setAttribute(k, a[k]); };
    return loop(c, async () => { const [b1, b2, b3, b4, fr, sc, L] = [".wb1", ".wb2", ".wb3", ".wb4", ".wfr2", ".wscr", ".wrl3"].map(k => q(c, k));
      const pc = () => { set(fr, { x: 60, width: 440, height: 200 }); set(sc, { x: 70, width: 420, height: 180 }); set(b1, { x: 80, y: 30, width: 400, height: 26 }); set(b2, { x: 80, y: 66, width: 120, height: 120 }); set(b3, { x: 210, y: 66, width: 130, height: 120 }); set(b4, { x: 350, y: 66, width: 130, height: 120 }); };
      const mob = () => { set(fr, { x: 215, width: 130, height: 198 }); set(sc, { x: 222, width: 116, height: 178 }); set(b1, { x: 228, y: 26, width: 104, height: 18 }); set(b2, { x: 228, y: 50, width: 104, height: 44 }); set(b3, { x: 228, y: 98, width: 104, height: 44 }); set(b4, { x: 228, y: 146, width: 104, height: 40 }); };
      [b1, b2, b3, b4, fr, sc].forEach(e => e.style.transition = "all .9s cubic-bezier(.2,.8,.2,1)"); pc(); L.textContent = "počítač: bloky vedľa seba"; await wait(2200); mob(); L.textContent = "mobil: bloky pod sebou"; await wait(2600); }); }
  function pwdCard() {
    const P = [["pes", 8, "slabé – prelomené okamžite"], ["Pes7", 30, "stále slabé – sekundy"], ["Pes7!mrkva", 65, "lepšie – roky"], ["Pes7!mrkva#Lesy", 100, "silné – tisíce rokov"]];
    const s = `<svg viewBox="0 0 560 170" role="img" aria-label="Sila hesla"><rect x="80" y="30" width="400" height="44" rx="10" fill="#fff" stroke="#9AA7C4" stroke-width="2"/><text x="96" y="58" font-size="14">🔑</text><text class="wpw" x="122" y="60" font-size="20" font-family="Consolas,monospace" font-weight="700" fill="#16213A"> </text>
      <rect x="80" y="92" width="400" height="16" rx="8" fill="#EEF1F6"/><rect class="wpm" x="80" y="92" width="0" height="16" rx="8" fill="#C0392B" style="transition:width .5s,fill .5s"/><text class="wpl" x="280" y="140" text-anchor="middle" font-size="15" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Čím dlhšie a pestrejšie heslo, tým silnejšie", s, "Dĺžka a kombinácia malých a veľkých písmen, číslic a znakov rozhodujú, ako dlho by útočník heslo hádal.");
    return loop(c, async () => { const w = q(c, ".wpw"), m = q(c, ".wpm"), L = q(c, ".wpl"); w.textContent = ""; m.setAttribute("width", 0);
      for (const [p, v, l] of P) { while (w.textContent.length < p.length && alive(c)) { w.textContent = p.slice(0, w.textContent.length + 1); await wait(110); } m.setAttribute("width", v * 4); m.setAttribute("fill", v < 40 ? "#C0392B" : v < 80 ? "#F2A516" : "#12805A"); L.textContent = l; await wait(1500); } await wait(1500); }); }
  function layersCard() {
    const R = [[150, "#C0392B", "firewall"], [118, "#B07400", "antivírus"], [86, "#2F5BEA", "aktualizácie"], [54, "#12805A", "silné heslo"]];
    let s = `<svg viewBox="0 0 560 330" role="img" aria-label="Vrstvy ochrany">`; R.forEach(([r, col, l], i) => s += `<g class="wly" opacity="0"><circle cx="280" cy="165" r="${r}" fill="${col}" opacity=".1" stroke="${col}" stroke-width="3"/><text x="280" y="${165 - r + 22}" text-anchor="middle" font-size="13" font-weight="700" fill="${col}">${l}</text></g>`);
    s += `<text x="280" y="180" text-anchor="middle" font-size="38">💻</text><text class="wth" x="0" y="0" font-size="26" opacity="0">🦠</text></svg>`;
    const c = card("Vrstvy ochrany počítača", s, "Žiadna ochrana nie je dokonalá, preto ich kombinujeme. Čo prejde jednou vrstvou, zachytí ďalšia.");
    return loop(c, async () => { const Ly = qa(c, ".wly"), t = q(c, ".wth"); Ly.forEach(l => l.setAttribute("opacity", 0)); for (const l of Ly) { if (!alive(c)) return; l.setAttribute("opacity", 1); l.style.transformBox = "fill-box"; l.style.transformOrigin = "center"; l.animate([{ transform: "scale(.7)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 500 }); await wait(500); }
      for (const [x0, y0, stopR] of [[20, 20, 150], [540, 60, 118], [30, 310, 86]]) { if (!alive(c)) return; t.setAttribute("opacity", 1); const ang = Math.atan2(165 - y0, 280 - x0), ex = 280 - Math.cos(ang) * (stopR + 14), ey = 165 - Math.sin(ang) * (stopR + 14);
        await anim(t, [{ transform: `translate(${x0 - 13}px,${y0 + 9}px)` }, { transform: `translate(${ex - 13}px,${ey + 9}px)` }], { duration: 900, easing: "ease-in" }); await anim(t, [{ transform: `translate(${ex - 13}px,${ey + 9}px)`, opacity: 1 }, { transform: `translate(${x0 - 13}px,${y0 + 9}px)`, opacity: 0 }], { duration: 600, easing: "ease-out" }); }
      await wait(1200); }); }
  function versCard() {
    const s = `<svg viewBox="0 0 560 170" role="img" aria-label="História verzií">${[0, 1, 2].map(i => `<g class="wvv" data-i="${i}" opacity="0"><rect x="${60 + i * 160}" y="30" width="110" height="80" rx="8" fill="#fff" stroke="#2F5BEA" stroke-width="2"/><text x="${115 + i * 160}" y="62" text-anchor="middle" font-size="24">📄</text><text x="${115 + i * 160}" y="96" text-anchor="middle" font-size="13" font-weight="700" fill="#16213A">verzia ${i + 1}</text></g>`).join("")}
      <text class="wvl" x="280" y="150" text-anchor="middle" font-size="14.5" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("História verzií: vráť sa k staršej verzii", s, "Cloud si pamätá staršie verzie dokumentu. Keď niečo pokazíš alebo omylom zmažeš, obnovíš predchádzajúci stav.");
    return loop(c, async () => { const V = qa(c, ".wvv"), L = q(c, ".wvl"); V.forEach(v => { v.setAttribute("opacity", 0); v.querySelector("rect").setAttribute("stroke", "#2F5BEA"); v.querySelector("rect").setAttribute("fill", "#fff"); });
      for (let i = 0; i < 3 && alive(c); i++) { V[i].setAttribute("opacity", 1); V[i].animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 400 }); L.textContent = i === 2 ? "verzia 3: omylom zmazaný odsek 😱" : `ukladáš zmeny… verzia ${i + 1}`; await wait(1100); }
      V[2].querySelector("rect").setAttribute("stroke", "#C0392B"); V[2].querySelector("rect").setAttribute("fill", "#FDECEA"); await wait(900); L.textContent = "obnovíš verziu 2 ✓"; V[1].querySelector("rect").setAttribute("fill", "#E8F6EF"); V[1].querySelector("rect").setAttribute("stroke", "#12805A"); V[1].style.transformBox = "fill-box"; V[1].style.transformOrigin = "center"; V[1].animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "none" }], { duration: 600 }); await wait(2500); }); }
  const cloudFlow = () => flowCard({ t: "Cloud: jeden dokument na všetkých zariadeniach", cap: "Dokument v cloude je uložený na serveri. Zmena z jedného zariadenia sa hneď prejaví na ostatných aj u spolužiakov, s ktorými ho zdieľaš.", n: { c: [280, 60, "☁️", "cloud"], pc: [80, 160, "💻", "počítač"], m: [280, 180, "📱", "mobil"], s: [480, 160, "👩‍🎓", "spolužiačka"] }, l: [["pc", "c"], ["m", "c"], ["s", "c"]], h: 235,
      seq: [{ m: [["pc", "c", "📝"]], lab: "uložíš zmenu na počítači" }, { m: [["c", "m", "📝"], ["c", "s", "📝"]], lab: "cloud ju pošle ďalej" }, { m: [["s", "c", "💬"]], lab: "spolužiačka pridá komentár" }, { m: [["c", "pc", "💬"], ["c", "m", "💬"]], lab: "a vidíš ho všade" }] });
  const T3 = {
    "tercia-2-1-komprimacia": { rle: rleCard },
    "tercia-2-2-komprimacne-programy": { praca: zipCard },
    "tercia-3-1-zvuk": { zvuk: soundCard },
    "tercia-3-2-uprava-zvuku": { strih: cutCard },
    "tercia-3-3-konverzia-formatov": { pojmy: () => flowCard({ t: "Konverzia: rovnaký obsah, iný formát", cap: "Konvertor prečíta súbor v jednom formáte a uloží ho v inom, napr. obrázok z PNG do JPG. Obsah ostane, zmení sa spôsob uloženia aj veľkosť.", n: { a: [80, 90, "🖼️", "fotka.png"], k: [280, 90, "⚙️", "konvertor"], b: [480, 90, "🖼️", "fotka.jpg"] }, l: [["a", "k"], ["k", "b"]], h: 170,
      seq: [{ m: [["a", "k", "📄"]], lab: "konvertor načíta PNG…" }, { hi: ["k"], lab: "…prepočíta údaje…", after: 300 }, { m: [["k", "b", "📄"]], lab: "…a uloží ako JPG (menší súbor)" }] }) },
    "tercia-4-1-digitalne-video": { snimky: filmCard },
    "tercia-4-2-strih-videa": { strih: timelineCard },
    "tercia-6-1-prepojenie-zariadeni": { bezdrot: () => flowCard({ t: "Bezdrôtové prepojenia okolo nás", cap: "Bluetooth spája zariadenia na krátku vzdialenosť (slúchadlá, myš), Wi-Fi pripája do siete a internetu, NFC funguje len na pár centimetrov.", n: { m: [280, 90, "📱", "mobil"], h: [80, 40, "🎧", "slúchadlá"], r: [480, 40, "📶", "Wi-Fi router"], t: [480, 160, "💳", "terminál (NFC)"], w: [80, 160, "⌚", "hodinky"] }, l: [["m", "h"], ["m", "r"], ["m", "t"], ["m", "w"]], h: 220,
      seq: [{ m: [["m", "h", "🎵"]], lab: "Bluetooth: hudba do slúchadiel" }, { m: [["m", "r", "📦"], ["r", "m", "🌐"]], lab: "Wi-Fi: internet" }, { m: [["w", "m", "❤️"]], lab: "Bluetooth: dáta z hodiniek" }, { m: [["m", "t", "💶"]], lab: "NFC: platba priložením" }] }) },
    "tercia-6-2-pripojenie-do-siete": { router: () => flowCard({ t: "Domáca sieť: všetko ide cez router", cap: "Router prideľuje zariadeniam adresy, spája ich navzájom a sprostredkuje im pripojenie na internet.", n: { r: [280, 110, "📶", "router"], i: [480, 110, "🌐", "internet"], pc: [80, 40, "💻", "počítač"], m: [80, 110, "📱", "mobil"], tv: [80, 180, "📺", "televízor"] }, l: [["pc", "r"], ["m", "r"], ["tv", "r"], ["r", "i"]], h: 235,
      seq: [{ m: [["m", "r", "📦"]], lab: "mobil pošle požiadavku" }, { m: [["r", "i", "📦"]], lab: "router ju pošle na internet" }, { m: [["i", "r", "🌐"]], lab: "odpoveď sa vráti" }, { m: [["r", "m", "🌐"]], lab: "router ju doručí správnemu zariadeniu" }] }) },
    "tercia-6-3-sietove-disky-cloud": { cloud: cloudFlow },
    "tercia-6-4-google-disk-icloud": { kos: versCard },
    "tercia-6-5-lokalne-sietove-subory": { cesty: () => partsCard({ t: "Sieťová cesta: server a zdieľaný priečinok", cap: "Sieťová cesta začína dvoma spätnými lomkami a menom počítača (servera), za ním nasleduje zdieľaný priečinok a súbor.", parts: [["\\\\", "začiatok", "#7A3FC2"], ["skola-server", "server", "#2F5BEA"], ["\\ziaci", "zdieľaný priečinok", "#B07400"], ["\\referat.docx", "súbor", "#12805A"]], fs: 18 }) },
    "tercia-7-1-zaklady-html": { znacky: () => partsCard({ t: "Anatómia HTML značky", cap: "Párová značka má začiatočnú a koncovú časť, medzi nimi je obsah. Atribút dopĺňa vlastnosť značky, napr. adresu odkazu.", parts: [["<a ", "značka", "#C0392B"], ['href="kontakt.html"', "atribút = hodnota", "#B07400"], [">", "", "#C0392B"], ["Kontakt", "obsah", "#16213A"], ["</a>", "koncová značka", "#C0392B"]], fs: 17, stagger: true, h: 160 }) },
    "tercia-7-2-tvorba-html-dokumentu": { texty: htmlCard },
    "tercia-7-3-editory-wysiwyg": { pojem: wysCard },
    "tercia-8-1-zasady-tvorby-webu": { rychlost: respCard },
    "tercia-8-2-autorske-prava": { zakon: () => stepsCard({ t: "Autorské právo vzniká samo", cap: "Dielo je chránené hneď, ako ho autor vytvorí, nemusí ho nikde registrovať. Kto ho chce použiť, potrebuje súhlas alebo licenciu.", items: [["🎨", "autor vytvorí dielo"], ["©", "dielo je hneď chránené"], ["🙋", "chceš ho použiť"], ["📜", "súhlas alebo licencia"], ["✍️", "uvedieš autora"]] }) },
    "tercia-8-3-publikovanie-stranky": { pojmy: () => flowCard({ t: "Doména → IP adresa → hosting → stránka", cap: "Prehliadač sa cez DNS spýta, na akej IP adrese je doména. Potom si stránku stiahne zo servera hostingu.", n: { b: [70, 110, "🌐", "prehliadač"], d: [280, 40, "📖", "DNS"], h: [490, 110, "🖥️", "hosting"] }, l: [["b", "d"], ["b", "h"]], h: 200,
      seq: [{ m: [["b", "d", "❓"]], lab: "kde je moja-stranka.sk?" }, { m: [["d", "b", "🔢"]], lab: "DNS vráti IP adresu servera" }, { m: [["b", "h", "📨"]], lab: "prehliadač požiada server" }, { m: [["h", "b", "📄"]], lab: "server pošle stránku ✓" }] }) },
    "tercia-9-1-hesla": { zasady: pwdCard },
    "tercia-9-2-ochrana-osobnych-udajov": { pojmy: () => flowCard({ t: "Kam putujú osobné údaje z formulára", cap: "Údaje, ktoré vyplníš, si firma uloží do databázy. Smie ich použiť len na dohodnutý účel a musí ich chrániť.", n: { f: [70, 100, "📝", "formulár"], s: [280, 100, "🏢", "firma"], db: [490, 100, "🗄️", "databáza"] }, l: [["f", "s"], ["s", "db"]], h: 190,
      seq: [{ m: [["f", "s", "👤"]], lab: "vyplníš meno, e-mail, adresu" }, { m: [["s", "db", "🔒"]], lab: "firma ich uloží zabezpečené" }, { hi: ["db"], lab: "a smie ich použiť len na dohodnutý účel", after: 900 }] }) },
    "tercia-9-3-zabezpecenie-pc-mobilu": { zaklad: layersCard },
    "tercia-10-1-licencie-upgrade": { update: () => stepsCard({ t: "Verzie programu: oprava a nová verzia", cap: "Menšie aktualizácie opravujú chyby a bezpečnostné diery, väčšie prinášajú novú verziu s novými funkciami.", items: [["📦", "verzia 1.0"], ["🩹", "1.0.1 oprava chyby"], ["🛡️", "1.0.2 bezpečnostná oprava"], ["✨", "2.0 nové funkcie"]] }) },
    "tercia-10-2-elektronicka-dokumentacia": { pisanie: () => stepsCard({ t: "Dobrý návod: krátke kroky s obrázkom", cap: "Dobrý návod má očíslované kroky, v každom jednu činnosť a obrázok. Čitateľ ho zvládne bez otázok.", items: [["🫖", "nalej vodu do kanvice"], ["🔌", "zapni kanvicu"], ["🍵", "vlož vrecúško do šálky"], ["💧", "zalej horúcou vodou"], ["⏱️", "počkaj 3 minúty"]] }) },
    "tercia-11-1-digitalne-bankovnictvo": { iban: () => partsCard({ t: "Z čoho sa skladá IBAN", cap: "IBAN je medzinárodné číslo účtu. Začína kódom krajiny a kontrolným číslom, nasleduje kód banky a číslo účtu.", parts: [["SK", "krajina", "#C0392B"], ["31", "kontrolné číslo", "#7A3FC2"], [" 1200", "kód banky", "#2F5BEA"], [" 0000 1987 4263 7541", "číslo účtu", "#12805A"]], fs: 18, stagger: true, h: 160 }) },
    "tercia-11-2-digitalne-technologie-auta": { auto: () => flowCard({ t: "Senzory v aute pomáhajú vodičovi", cap: "Kamery a radary sledujú okolie, riadiaca jednotka vyhodnotí situáciu a môže sama zabrzdiť alebo upozorniť vodiča.", n: { k: [70, 50, "📷", "kamera"], r: [70, 160, "📡", "radar"], j: [280, 105, "🧠", "riadiaca jednotka"], b: [490, 50, "🛑", "brzda"], u: [490, 160, "🔔", "upozornenie"] }, l: [["k", "j"], ["r", "j"], ["j", "b"], ["j", "u"]], h: 225,
      seq: [{ m: [["k", "j", "🚶"], ["r", "j", "📏"]], lab: "senzory zachytia chodca" }, { hi: ["j"], lab: "jednotka vyhodnotí nebezpečenstvo", after: 300 }, { m: [["j", "u", "⚠️"], ["j", "b", "⚡"]], lab: "upozorní vodiča a pribrzdí" }] }) }
  };
  Object.assign(THEMES, T3);
  /* ===== Prima: špeciálne animácie ===== */
  function searchCard(D) {
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Vyhľadávanie"><rect x="60" y="15" width="440" height="40" rx="20" fill="#fff" stroke="#9AA7C4" stroke-width="2"/><text x="78" y="41" font-size="16">🔍</text><text class="wq" x="104" y="41" font-size="16" fill="#16213A"> </text>
      ${[0, 1, 2].map(i => `<g class="wres" opacity="0"><text x="70" y="${88 + i * 46}" font-size="14" font-weight="700" fill="#1E3FA8">${escA(D.r[i][0])}</text><text x="70" y="${106 + i * 46}" font-size="12" fill="#12805A">${escA(D.r[i][1])}</text></g>`).join("")}<text class="wcnt" x="500" y="78" text-anchor="end" font-size="12" fill="#566381"> </text></svg>`;
    const c = card(D.t, s, D.cap);
    return loop(c, async () => { const qt = q(c, ".wq"), R = qa(c, ".wres"), cn = q(c, ".wcnt"); R.forEach(r => r.setAttribute("opacity", 0)); cn.textContent = " ";
      for (let k = 0; k < D.steps.length && alive(c); k++) { const [qq, n] = D.steps[k]; qt.textContent = ""; for (const ch of qq) { if (!alive(c)) return; qt.textContent += ch; await wait(70); } cn.textContent = `približne ${n} výsledkov`; cn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); await wait(1100); }
      for (const r of R) { if (!alive(c)) return; r.setAttribute("opacity", 1); r.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 350 }); await wait(350); } await wait(2500); }); }
  function rewriteCard(D) {
    const s = `<svg viewBox="0 0 560 170" role="img" aria-label="Prepis správy"><rect x="20" y="20" width="520" height="56" rx="14" fill="#FDECEA" stroke="#C0392B"/><text x="36" y="54" font-size="15" fill="#C0392B" class="wbad">${escA(D.bad)}</text><text x="510" y="54" text-anchor="end" font-size="20">😠</text>
      <rect class="wgb" x="20" y="96" width="520" height="56" rx="14" fill="#E8F6EF" stroke="#12805A" opacity="0"/><text class="wgood2" x="36" y="130" font-size="15" fill="#0B6B47"> </text><text class="wgf" x="510" y="130" text-anchor="end" font-size="20" opacity="0">🙂</text></svg>`;
    const c = card(D.t, s, D.cap);
    return loop(c, async () => { const gb = q(c, ".wgb"), g = q(c, ".wgood2"), f = q(c, ".wgf"); gb.setAttribute("opacity", 0); f.setAttribute("opacity", 0); g.textContent = ""; await wait(1500); gb.setAttribute("opacity", 1);
      for (const ch of D.good) { if (!alive(c)) return; g.textContent += ch; await wait(45); } f.setAttribute("opacity", 1); await wait(3000); }); }
  function typeCard(D) {
    const s = `<svg viewBox="0 0 560 ${40 + D.lines.length * 30}" role="img" aria-label="${escA(D.t)}"><rect x="20" y="10" width="520" height="${20 + D.lines.length * 30}" rx="12" fill="#F5F7FA" stroke="#D6DCE6"/>${D.lines.map(([tx, b], i) => `<text class="wtl3" x="40" y="${38 + i * 30}" font-size="${b ? 17 : 14.5}" ${b ? 'font-weight="800" fill="#1E3FA8"' : 'fill="#16213A"'}> </text>`).join("")}</svg>`;
    const c = card(D.t, s, D.cap);
    return loop(c, async () => { const T = qa(c, ".wtl3"); T.forEach(t => t.textContent = " "); for (let i = 0; i < T.length; i++) { const tx = D.lines[i][0]; T[i].textContent = ""; for (const ch of tx) { if (!alive(c)) return; T[i].textContent += ch; await wait(28); } await wait(300); } await wait(3000); }); }
  function coolCard() {
    const s = `<svg viewBox="0 0 560 210" role="img" aria-label="Chladenie procesora"><rect x="200" y="120" width="160" height="60" rx="8" fill="#566381"/><rect class="wcpu" x="230" y="100" width="100" height="30" rx="5" fill="#9AA7C4"/><text x="280" y="120" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">CPU</text>
      <g class="wfan" opacity="0"><circle cx="280" cy="55" r="38" fill="#E9EDF3" stroke="#566381" stroke-width="3"/><g class="wbl2">${[0, 90, 180, 270].map(a => `<ellipse cx="280" cy="36" rx="8" ry="18" fill="#2F5BEA" transform="rotate(${a} 280 55)"/>`).join("")}</g><circle cx="280" cy="55" r="7" fill="#16213A"/></g>
      ${[0, 1, 2, 3].map(i => `<text class="wheat" x="${215 + i * 40}" y="95" font-size="18" opacity="0">♨️</text>`).join("")}<text class="wtc" x="440" y="120" font-size="22" font-weight="800" fill="#12805A">40 °C</text><text class="wcl3" x="280" y="204" text-anchor="middle" font-size="14" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Teplo a chladenie: ventilátor odvádza teplo", s, "Pri práci sa procesor zahrieva. Chladič s ventilátorom teplo odvádza, inak by sa počítač spomalil alebo vypol.");
    const bl = q(c, ".wbl2"); bl.style.transformBox = "view-box"; bl.style.transformOrigin = "280px 55px";
    return loop(c, async () => { const cpu = q(c, ".wcpu"), H = qa(c, ".wheat"), tc = q(c, ".wtc"), fan = q(c, ".wfan"), L = q(c, ".wcl3"); fan.setAttribute("opacity", 0); bl.getAnimations().forEach(a => a.cancel());
      L.textContent = "procesor pracuje a zahrieva sa"; for (let t = 40; t <= 90 && alive(c); t += 5) { tc.textContent = t + " °C"; tc.setAttribute("fill", t > 75 ? "#C0392B" : t > 60 ? "#B07400" : "#12805A"); cpu.setAttribute("fill", t > 75 ? "#E53935" : t > 60 ? "#F2A516" : "#9AA7C4"); H.forEach((h, i) => h.setAttribute("opacity", t > 55 + i * 8 ? 1 : 0)); await wait(220); }
      L.textContent = "chladič s ventilátorom teplo odvedie"; fan.setAttribute("opacity", 1); bl.animate([{ transform: "rotate(0)" }, { transform: "rotate(360deg)" }], { duration: 400, iterations: Infinity, easing: "linear" });
      for (let t = 90; t >= 45 && alive(c); t -= 5) { tc.textContent = t + " °C"; tc.setAttribute("fill", t > 75 ? "#C0392B" : t > 60 ? "#B07400" : "#12805A"); cpu.setAttribute("fill", t > 75 ? "#E53935" : t > 60 ? "#F2A516" : "#9AA7C4"); H.forEach((h, i) => h.setAttribute("opacity", t > 55 + i * 8 ? 1 : 0)); await wait(260); } await wait(1800); }); }
  function coresCard() {
    const s = `<svg viewBox="0 0 560 220" role="img" aria-label="Jadrá procesora"><text x="20" y="30" font-size="14" font-weight="700" fill="#16213A">1 jadro</text><text x="125" y="77" font-size="13" fill="#566381">robí úlohy jednu po druhej</text><rect x="20" y="40" width="90" height="60" rx="8" fill="#16213A"/><text x="65" y="77" text-anchor="middle" font-size="22">🧠</text><g class="wq1"></g>
      <text x="20" y="130" font-size="14" font-weight="700" fill="#16213A">4 jadrá</text><text x="125" y="180" font-size="13" fill="#566381">každé jadro robí inú úlohu naraz</text>${[0, 1, 2, 3].map(i => `<rect x="${20 + (i % 2) * 46}" y="${140 + Math.floor(i / 2) * 36}" width="42" height="32" rx="6" fill="#2F5BEA"/><text x="${41 + (i % 2) * 46}" y="${162 + Math.floor(i / 2) * 36}" text-anchor="middle" font-size="15">🧠</text>`).join("")}<g class="wq4"></g></svg>`;
    const c = card("Viac jadier = viac úloh naraz", s, "Každé jadro procesora môže pracovať na inej úlohe. Štvorjadrový procesor tak zvládne viac programov naraz rýchlejšie.");
    return loop(c, async () => { const g1 = q(c, ".wq1"), g4 = q(c, ".wq4"); g1.innerHTML = ""; g4.innerHTML = ""; const I = ["🎵", "🌐", "📝", "🎮"]; const ps = [];
      I.forEach((ic, i) => { const a = mk("text", { "font-size": 22 }, ic); g1.appendChild(a); ps.push(anim(a, [{ transform: `translate(${540 - i * 28}px,78px)` }, { transform: `translate(${540 - i * 28}px,78px)`, offset: i * .22 }, { transform: "translate(55px,78px)", opacity: 1, offset: Math.min(.99, i * .22 + .2) }, { transform: "translate(55px,78px)", opacity: 0 }], { duration: 4800 }));
        const b = mk("text", { "font-size": 18 }, ic); g4.appendChild(b); const tx = 31 + (i % 2) * 46, ty = 163 + Math.floor(i / 2) * 36; ps.push(anim(b, [{ transform: `translate(520px,${ty}px)` }, { transform: `translate(${tx}px,${ty}px)`, opacity: 1, offset: .25 }, { transform: `translate(${tx}px,${ty}px)`, opacity: 0 }], { duration: 2600 })); });
      await Promise.all(ps); await wait(800); }); }
  function printCard() {
    const s = `<svg viewBox="0 0 560 220" role="img" aria-label="Tlačiareň"><rect x="190" y="70" width="180" height="70" rx="10" fill="#566381"/><rect x="210" y="60" width="140" height="14" rx="3" fill="#3A475E"/><circle cx="345" cy="100" r="5" fill="#2FE07A"/>
      <g class="wpage"><rect x="220" y="130" width="120" height="0" fill="#fff" stroke="#D6DCE6" class="wpp"/>${[0, 1, 2, 3, 4].map(i => `<rect class="wpl" x="232" y="${144 + i * 12}" width="${90 - (i % 3) * 18}" height="6" rx="3" fill="${i === 0 ? "#2F5BEA" : "#9AA7C4"}" opacity="0"/>`).join("")}</g><rect x="180" y="125" width="200" height="12" rx="4" fill="#3A475E"/></svg>`;
    const c = card("Tlačiareň tlačí stranu riadok po riadku", s, "Atramentová tlačiareň strieka drobné kvapky atramentu, laserová nanáša práškový toner. Strana vychádza postupne, riadok za riadkom.");
    return loop(c, async () => { const pp = q(c, ".wpp"), L = qa(c, ".wpl"); pp.setAttribute("height", 0); L.forEach(l => l.setAttribute("opacity", 0));
      for (let h = 0; h <= 80 && alive(c); h += 4) { pp.setAttribute("height", h); L.forEach((l, i) => { if (h > 16 + i * 12) l.setAttribute("opacity", 1); }); await wait(90); } await wait(2200); }); }
  function queueCard() {
    const D = [["📄", "referat.docx"], ["🖼️", "fotka.jpg"], ["📊", "tabulka.xlsx"]];
    const s = `<svg viewBox="0 0 560 190" role="img" aria-label="Front tlače"><text x="20" y="24" font-size="13" font-weight="700" fill="#566381">front tlače</text>${D.map(([ic, n], i) => `<g class="wqd"><rect x="20" y="${34 + i * 44}" width="250" height="38" rx="8" fill="#EEF3FF" stroke="#2F5BEA"/><text x="34" y="${59 + i * 44}" font-size="18">${ic}</text><text x="62" y="${58 + i * 44}" font-size="13.5" fill="#16213A">${n}</text><text class="wqs" x="258" y="${58 + i * 44}" text-anchor="end" font-size="12" fill="#566381">čaká</text></g>`).join("")}
      <text x="440" y="110" text-anchor="middle" font-size="60">🖨️</text><g class="wout2"></g></svg>`;
    const c = card("Front tlače: dokumenty čakajú v rade", s, "Keď pošleš na tlač viac dokumentov, zaradia sa do frontu a tlačia sa po jednom. Dokument vo fronte sa dá pozastaviť alebo zrušiť.");
    return loop(c, async () => { const G = qa(c, ".wqd"), o = q(c, ".wout2"); G.forEach(g => { g.getAnimations().forEach(a => a.cancel()); g.querySelector(".wqs").textContent = "čaká"; g.setAttribute("opacity", 1); }); o.innerHTML = ""; await wait(900);
      for (let i = 0; i < G.length && alive(c); i++) { G[i].querySelector(".wqs").textContent = "tlačí sa…"; G[i].querySelector("rect").setAttribute("fill", "#FFF4CC"); await wait(1200); await anim(G[i], [{ transform: "none", opacity: 1 }, { transform: "translateX(380px)", opacity: 0 }], { duration: 600 }); const p = mk("text", { x: 470 + i * 6, y: 175 - i * 4, "font-size": 22 }, D[i][0]); o.appendChild(p); p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
        for (let j = i + 1; j < G.length; j++) G[j].animate([{ transform: "none" }, { transform: "translateY(-44px)" }], { duration: 400, fill: "forwards", composite: "add" }); await wait(450); }
      await wait(1800); G.forEach(g => { g.querySelector("rect").setAttribute("fill", "#EEF3FF"); }); }); }
  function feedCard() {
    const P = [["⚽", "#2F5BEA"], ["🐱", "#B07400"], ["⚽", "#2F5BEA"], ["🎮", "#7A3FC2"], ["⚽", "#2F5BEA"], ["⚽", "#2F5BEA"], ["⚽", "#2F5BEA"], ["⚽", "#2F5BEA"]];
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Algoritmus sociálnej siete"><defs><clipPath id="wfeed"><rect x="200" y="20" width="160" height="190" rx="10"/></clipPath></defs><rect x="190" y="10" width="180" height="210" rx="22" fill="#16213A"/><rect x="200" y="20" width="160" height="190" rx="10" fill="#F5F7FA"/>
      <g clip-path="url(#wfeed)"><g class="wfd">${P.map(([ic, col], i) => `<g><rect x="210" y="${28 + i * 60}" width="140" height="52" rx="8" fill="#fff" stroke="${col}"/><text x="230" y="${62 + i * 60}" font-size="22">${ic}</text><rect x="260" y="${42 + i * 60}" width="76" height="7" rx="3" fill="#D6DCE6"/><rect x="260" y="${56 + i * 60}" width="56" height="7" rx="3" fill="#D6DCE6"/></g>`).join("")}</g></g>
      <text class="wlk" x="390" y="80" font-size="22" opacity="0">❤️</text><text class="wfl3" x="470" y="120" text-anchor="middle" font-size="13" font-weight="700" fill="#C0392B"> </text><text class="wclk" x="100" y="120" text-anchor="middle" font-size="28">⏰</text><text class="wtm" x="100" y="150" text-anchor="middle" font-size="14" font-weight="700" fill="#16213A">0 min</text></svg>`;
    const c = card("Algoritmus ti ukazuje viac toho, čo sa ti páčilo", s, "Sociálna sieť sleduje, čo lajkuješ a pozeráš, a ponúka viac podobného. Nekonečné posúvanie ťa pritom drží pri obrazovke dlhšie, než chceš.");
    return loop(c, async () => { const f = q(c, ".wfd"), lk = q(c, ".wlk"), L = q(c, ".wfl3"), tm = q(c, ".wtm"); f.getAnimations().forEach(a => a.cancel()); L.textContent = " "; tm.textContent = "0 min"; await wait(700);
      lk.setAttribute("opacity", 1); await anim(lk, [{ transform: "scale(.5)" }, { transform: "scale(1.4)" }, { transform: "scale(1)" }], { duration: 500, fill: "none" }); L.textContent = "páčil sa ti futbal…"; await wait(900);
      L.textContent = "…tak ti ukáže ďalší a ďalší"; lk.setAttribute("opacity", 0); const an = f.animate([{ transform: "translateY(0)" }, { transform: "translateY(-300px)" }], { duration: 5000, fill: "forwards", easing: "linear" }); for (let m = 5; m <= 50 && alive(c); m += 5) { tm.textContent = m + " min"; await wait(500); } await an.finished.catch(() => {}); await wait(1500); }); }
  const T4 = {
    "prima-1-2-internet": { sluzby: () => flowCard({ t: "Internet: sieť sietí s mnohými službami", cap: "Internet spája počítače celého sveta. Cez neho používame služby ako web, e-mail, chat, videohovory či prenos súborov.", n: { i: [280, 110, "🌐", "internet"], w: [80, 40, "📰", "web"], e: [480, 40, "✉️", "e-mail"], ch: [80, 180, "💬", "chat"], v: [480, 180, "📹", "video"], f: [280, 200, "📁", "súbory"] }, l: [["w", "i"], ["e", "i"], ["ch", "i"], ["v", "i"], ["f", "i"]], h: 260,
      seq: [{ m: [["w", "i", "📦"], ["e", "i", "📦"], ["ch", "i", "📦"]], lab: "služby posielajú dáta cez internet" }, { m: [["i", "v", "📦"], ["i", "f", "📦"]], lab: "a internet ich doručí ďalej" }] }) },
    "prima-1-3-prehliadace": { co: () => flowCard({ t: "Prehliadač si stránku vypýta a zobrazí", cap: "Keď zadáš adresu, prehliadač pošle požiadavku na server. Server vráti stránku a prehliadač ju vykreslí.", n: { b: [80, 90, "🧭", "prehliadač"], s: [480, 90, "🖥️", "webový server"] }, l: [["b", "s"]], h: 170,
      seq: [{ m: [["b", "s", "❓"]], lab: "pošli mi stránku, prosím" }, { m: [["s", "b", "📄"]], lab: "server pošle stránku" }, { hi: ["b"], lab: "prehliadač ju zobrazí ✓", after: 900 }] }) },
    "prima-2-1-email": { pisanie: () => stepsCard({ t: "Ako napísať slušný e-mail", cap: "Dobrý e-mail má jasný predmet, oslovenie, krátky text a pozdrav s podpisom.", items: [["👤", "Komu: adresa"], ["📌", "Predmet: o čom"], ["👋", "Oslovenie"], ["📝", "Krátky text"], ["✍️", "Pozdrav a podpis"], ["📨", "Odoslať"]] }) },
    "prima-2-2-ucet-email": { ucet: () => flowCard({ t: "E-mailový účet: schránka na serveri", cap: "Účet je tvoja schránka na poštovom serveri. Dostaneš sa k nej po prihlásení menom a heslom z ľubovoľného zariadenia.", n: { u: [80, 90, "🧒", "ty"], l: [280, 90, "🔐", "prihlásenie"], s: [480, 90, "📬", "tvoja schránka"] }, l: [["u", "l"], ["l", "s"]], h: 170,
      seq: [{ m: [["u", "l", "🔑"]], lab: "zadáš meno a heslo" }, { hi: ["l"], lab: "server overí, že si to ty", after: 300 }, { m: [["l", "s", "✅"]], lab: "otvorí sa tvoja schránka" }, { m: [["s", "u", "✉️"]], lab: "a môžeš čítať poštu" }] }) },
    "prima-2-3-emailovi-klienti": { web: () => flowCard({ t: "Webmail aj klient čítajú tú istú schránku", cap: "Do schránky sa dostaneš cez prehliadač (webmail) alebo cez aplikáciu (poštový klient). Obe sa pripájajú k tomu istému serveru.", n: { s: [280, 50, "📬", "poštový server"], w: [100, 160, "🧭", "webmail v prehliadači"], a: [460, 160, "📱", "aplikácia (klient)"] }, l: [["s", "w"], ["s", "a"]], h: 230,
      seq: [{ m: [["s", "w", "✉️"], ["s", "a", "✉️"]], lab: "tie isté správy na oboch miestach" }, { m: [["a", "s", "📤"]], lab: "odpoveď z aplikácie…" }, { m: [["s", "w", "📤"]], lab: "…uvidíš aj vo webmaile" }] }) },
    "prima-2-4-diskusne-fora": { forum: () => treeCard({ t: "Fórum: témy a vlákna odpovedí", cap: "Fórum sa delí na témy. V každej téme vzniká vlákno: príspevok a odpovede naň, ktoré si ľudia čítajú aj neskôr.", sep: " → ", px: 360, nodes: [[0, "🗂️", "Fórum: Domáce zvieratá"], [1, "📌", "Téma: Ako kŕmiť morča?"], [2, "💬", "Janka: Čo mu dávate?"], [3, "↩️", "Peter: Seno a zeleninu."], [3, "↩️", "Eva: A dosť vody!"], [1, "📌", "Téma: Psíky v meste"]], path: [] }) },
    "prima-2-5-interaktivna-komunikacia": { chat: () => flowCard({ t: "Skupinový chat: jedna správa pre všetkých", cap: "V skupine dostanú tvoju správu všetci členovia naraz. Preto zváž, čo do skupiny napíšeš.", n: { me: [80, 110, "🧒", "ty"], g: [280, 110, "👥", "skupina"], a: [480, 40, "👧", ""], b: [500, 110, "👦", ""], d: [480, 180, "🧑", ""] }, l: [["me", "g"], ["g", "a"], ["g", "b"], ["g", "d"]], h: 230,
      seq: [{ m: [["me", "g", "💬"]], lab: "pošleš správu do skupiny" }, { m: [["g", "a", "💬"], ["g", "b", "💬"], ["g", "d", "💬"]], lab: "dostanú ju všetci" }, { m: [["b", "g", "👍"]], lab: "niekto odpovie" }, { m: [["g", "me", "👍"], ["g", "a", "👍"], ["g", "d", "👍"]], lab: "a vidia to opäť všetci" }] }) },
    "prima-3-1-vyhladavace": { hladaj: () => searchCard({ t: "Vyhľadávač: napíšeš slová, dostaneš odkazy", cap: "Vyhľadávač ukáže zoznam stránok, ktoré obsahujú tvoje slová. Najprv si prečítaj názov a adresu stránky, potom klikni.", steps: [["svišť vrchový", "120 000"]], r: [["Svišť vrchový – Wikipédia", "sk.wikipedia.org › svišť"], ["Svište v Tatrách | TANAP", "tanap.sk › zvieratá"], ["Ako žije svišť? Pre deti", "zvieratka-pre-deti.sk"]] }) },
    "prima-3-2-klucove-slova": { vyzvy: () => searchCard({ t: "Presnejšie slová = menej a lepších výsledkov", cap: "Keď pridáš ďalšie kľúčové slová, výsledkov ubudne, ale budú presnejšie zodpovedať tomu, čo hľadáš.", steps: [["zvieratá", "95 000 000"], ["zvieratá Tatry", "410 000"], ["svišť Tatry potrava", "6 200"]], r: [["Čím sa živí svišť?", "priroda.sk › svište"], ["Potrava svišťa vrchového", "tanap.sk › fauna"], ["Svišť – zaujímavosti", "zivotzvierat.sk"]] }) },
    "prima-3-3-informacie-k-teme": { badanie: () => stepsCard({ t: "Overenie stránky: komu môžem veriť?", cap: "Pri každej stránke si over autora, dátum, zdroje a porovnaj informáciu s ďalšou stránkou.", items: [["👤", "Kto to napísal?"], ["📅", "Kedy?"], ["📚", "Uvádza zdroje?"], ["🔁", "Píše to aj iná stránka?"], ["✅", "Dôveryhodné"]] }) },
    "prima-4-1-netiketa": { prepis: () => rewriteCard({ t: "Rovnaká myšlienka, iný tón", cap: "Veľké písmená a nadávky pôsobia ako krik. Ten istý názor sa dá napísať slušne a druhý ho skôr pochopí.", bad: "TVOJ OBRÁZOK JE ÚPLNE HROZNÝ!!!", good: "Farby sú pekné, len by som skúsil väčšie písmo." }) },
    "prima-4-2-porusenia-netikety": { pripady: () => flowCard({ t: "Nevhodný komentár: nahlás ho", cap: "Keď uvidíš urážlivý komentár, neodpovedaj rovnako. Nahlás ho, moderátor ho posúdi a skryje.", n: { k: [80, 90, "💬", "urážlivý komentár"], r: [230, 90, "🚩", "nahlásiť"], m: [380, 90, "🛡️", "moderátor"], x: [500, 90, "🙈", "skryté"] }, l: [["k", "r"], ["r", "m"], ["m", "x"]], h: 170,
      seq: [{ m: [["k", "r", "🚩"]], lab: "klikneš na Nahlásiť" }, { m: [["r", "m", "📨"]], lab: "moderátor dostane hlásenie" }, { m: [["m", "x", "🗑️"]], lab: "komentár zmizne ✓" }] }) },
    "prima-5-1-skolsky-portal": { edupage: () => flowCard({ t: "Školský portál po prihlásení", cap: "Po prihlásení ťa portál pustí k tvojim informáciám: rozvrh, známky, úlohy a správy od učiteľov.", n: { z: [70, 110, "🧒", "žiak"], p: [260, 110, "🏫", "portál"], r: [460, 30, "🗓️", "rozvrh"], zn: [500, 110, "📈", "známky"], s: [460, 190, "✉️", "správy"] }, l: [["z", "p"], ["p", "r"], ["p", "zn"], ["p", "s"]], h: 250,
      seq: [{ m: [["z", "p", "🔑"]], lab: "prihlásiš sa svojím menom a heslom" }, { m: [["p", "r", "👀"], ["p", "zn", "👀"], ["p", "s", "👀"]], lab: "otvoria sa tvoje informácie" }] }) },
    "prima-5-2-vzdelavacie-stranky": { slovniky: () => typeCard({ t: "Slovník a encyklopédia vysvetlia neznáme slovo", cap: "Neznáme slovo si vyhľadaj v online slovníku alebo encyklopédii. Dostaneš vysvetlenie aj súvisiace pojmy.", lines: [["fotosyntéza", true], ["dej, pri ktorom rastliny pomocou svetla", false], ["vyrábajú zo vody a oxidu uhličitého cukor", false], ["a uvoľňujú kyslík", false]] }) },
    "prima-5-3-online-hry": { zdravie: () => stepsCard({ t: "Zdravý deň: hra má svoje miesto, ale nie celý deň", cap: "Hranie je v poriadku, keď máš splnené povinnosti, dosť pohybu a spánku. Dohodni si čas na hru.", items: [["🏫", "škola"], ["📚", "úlohy"], ["⚽", "pohyb vonku"], ["🎮", "hra s mierou"], ["😴", "dosť spánku"]] }) },
    "prima-5-4-stranky-pre-deti": { znaky: () => stepsCard({ t: "Je stránka vhodná pre deti? Over 5 znakov", cap: "Vhodná stránka má známeho autora, primeraný obsah, málo reklám, nepýta osobné údaje a má zámok v adrese.", items: [["👤", "známy autor"], ["🧸", "obsah pre môj vek"], ["📢", "málo reklám"], ["🙅", "nepýta osobné údaje"], ["🔒", "zámok v adrese"]] }) },
    "prima-5-5-bezpecne-na-internete": { heslo: pwdCard },
    "prima-6-1-pojmy-konstrukcie": { schema: () => flowCard({ t: "Program putuje: disk → RAM → procesor", cap: "Program je uložený na disku. Pri spustení sa načíta do rýchlej pamäte RAM a procesor z nej berie inštrukcie.", n: { s: [80, 90, "💽", "disk"], r: [280, 90, "📏", "RAM"], c: [480, 90, "🧠", "procesor"] }, l: [["s", "r"], ["r", "c"]], h: 170,
      seq: [{ m: [["s", "r", "📄"]], lab: "program sa načíta do RAM", ms: 1600 }, { m: [["r", "c", "🔢"]], lab: "procesor číta inštrukcie…" }, { m: [["c", "r", "✅"]], lab: "…a výsledky zapisuje späť" }] }) },
    "prima-6-2-modularna-architektura": { princip: () => flowCard({ t: "Počítač ako stavebnica", cap: "Počítač sa skladá z modulov, ktoré sa zasúvajú do základnej dosky. Pokazený alebo slabý modul sa dá vymeniť.", n: { d: [280, 110, "🟩", "základná doska"], c: [80, 40, "🧠", "procesor"], r: [480, 40, "📏", "RAM"], g: [80, 180, "🎮", "grafika"], s: [480, 180, "💽", "disk"] }, l: [["c", "d"], ["r", "d"], ["g", "d"], ["s", "d"]], h: 250,
      seq: [{ m: [["c", "d", "🧠"]], lab: "procesor do pätice" }, { m: [["r", "d", "📏"]], lab: "pamäť do slotu" }, { m: [["g", "d", "🎮"]], lab: "grafická karta do slotu" }, { m: [["s", "d", "💽"]], lab: "disk cez kábel" }, { hi: ["d"], lab: "počítač je zložený ✓", after: 800 }] }) },
    "prima-6-3-moduly-pocitaca": { chladenie: coolCard },
    "prima-6-4-doska-procesor-ram": { porovnaj: coresCard },
    "prima-6-5-disk-graficka-karta": { parametre: hddCard },
    "prima-7-1-pripojenie-periferii": { ovladace: () => flowCard({ t: "Ovládač: prekladač medzi zariadením a systémom", cap: "Ovládač je program, ktorý operačnému systému vysvetlí, ako so zariadením komunikovať. Bez neho zariadenie nefunguje správne.", n: { o: [80, 90, "🖥️", "Windows"], d: [280, 90, "🧩", "ovládač"], z: [480, 90, "🖨️", "tlačiareň"] }, l: [["o", "d"], ["d", "z"]], h: 170,
      seq: [{ m: [["o", "d", "📄"]], lab: "Windows: vytlač tento dokument" }, { hi: ["d"], lab: "ovládač to preloží do reči tlačiarne", after: 300 }, { m: [["d", "z", "🔣"]], lab: "tlačiareň rozumie a tlačí ✓" }] }) },
    "prima-7-2-typy-periferii": { tlaciarne: printCard },
    "prima-7-3-vyber-zariadeni": { hladanie: () => stepsCard({ t: "Ako vybrať zariadenie rozumne", cap: "Najprv si ujasni, na čo zariadenie potrebuješ, potom porovnaj parametre a ceny a nakupuj v overenom obchode.", items: [["🎯", "Na čo ho potrebujem?"], ["📋", "porovnaj parametre"], ["⭐", "prečítaj recenzie"], ["🏪", "over obchod"], ["🛒", "nakúp"]] }) },
    "prima-7-4-pripojenie-tlaciarne": { front: queueCard },
    "prima-8-1-skodlivy-softver": { sirenie: virCard },
    "prima-8-2-ochrana-pocitaca": { dvafaktor: () => flowCard({ t: "Dvojfaktorové overenie: heslo + kód z mobilu", cap: "Aj keď niekto zistí tvoje heslo, bez kódu z tvojho mobilu sa neprihlási. Preto je účet oveľa bezpečnejší.", n: { u: [70, 90, "🧒", "ty"], s: [280, 90, "🔐", "služba"], m: [490, 90, "📱", "tvoj mobil"] }, l: [["u", "s"], ["s", "m"]], h: 170,
      seq: [{ m: [["u", "s", "🔑"]], lab: "1. zadáš heslo" }, { m: [["s", "m", "🔢"]], lab: "2. služba pošle kód do mobilu" }, { m: [["m", "u", "🔢"]], lab: "prepíšeš kód…", ms: 900 }, { m: [["u", "s", "🔢"]], lab: "…a až potom ťa pustí ✓" }] }) },
    "prima-8-3-autorske-prava": { pojmy: () => stepsCard({ t: "Autorské právo vzniká samo", cap: "Dielo je chránené hneď, ako ho autor vytvorí. Kto ho chce použiť, potrebuje súhlas alebo licenciu a uvedie autora.", items: [["🎨", "autor vytvorí dielo"], ["©", "dielo je hneď chránené"], ["🙋", "chceš ho použiť"], ["📜", "súhlas alebo licencia"], ["✍️", "uvedieš autora"]] }) },
    "prima-8-4-socialne-siete": { cas: feedCard },
    "prima-8-5-bezpecna-komunikacia": { fotky: () => flowCard({ t: "Raz poslaná fotka sa ťažko vráti", cap: "Fotku, ktorú pošleš, si môže ktokoľvek uložiť a poslať ďalej. Preto posielaj len to, čo by mohli vidieť všetci, a fotky iných len s ich súhlasom.", n: { me: [70, 110, "🧒", "ty"], a: [230, 110, "👧", "kamarátka"], b: [390, 40, "👦", ""], c2: [390, 180, "🧑", ""], d: [520, 40, "👩", ""], e: [520, 180, "👨", ""] }, l: [["me", "a"], ["a", "b"], ["a", "c2"], ["b", "d"], ["c2", "e"]], h: 250,
      seq: [{ m: [["me", "a", "📸"]], lab: "pošleš fotku kamarátke" }, { m: [["a", "b", "📸"], ["a", "c2", "📸"]], lab: "ona ju pošle ďalej…" }, { m: [["b", "d", "📸"], ["c2", "e", "📸"]], lab: "…a už ju nevrátiš" }] }) }
  };
  Object.assign(THEMES, T4);
  /* ===== Sekunda: špeciálne animácie ===== */
  const SCENE = (id) => `<defs><linearGradient id="wsky${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5DA9E9"/><stop offset="1" stop-color="#BFE3FF"/></linearGradient></defs><rect width="300" height="200" fill="url(#wsky${id})"/><circle cx="235" cy="50" r="24" fill="#FFC93C"/><path d="M0 140 Q70 95 140 135 T300 120 V200 H0Z" fill="#3FA34D"/><path d="M0 165 Q90 135 180 165 T300 160 V200 H0Z" fill="#2E7D32"/><rect x="70" y="118" width="40" height="34" fill="#C0392B"/><path d="M64 120 L90 98 L116 120Z" fill="#7B241C"/><rect x="84" y="134" width="12" height="18" fill="#5D4037"/><circle cx="190" cy="140" r="16" fill="#1B5E20"/><rect x="187" y="150" width="6" height="16" fill="#5D4037"/>`;
  function photoCard() {
    const s = `<div style="display:flex;gap:18px;justify-content:center;align-items:flex-start;flex-wrap:wrap"><div style="text-align:center"><svg viewBox="0 0 300 200" style="width:230px;filter:brightness(.6) contrast(.75) saturate(.6)">${SCENE("a")}</svg><div style="font-size:13px;color:#566381;font-weight:700">pôvodná fotka</div></div>
      <div style="text-align:center"><svg class="wph" viewBox="0 0 300 200" style="width:230px;filter:brightness(.6) contrast(.75) saturate(.6)">${SCENE("b")}</svg><div class="wphl" style="font-size:13px;color:#1E3FA8;font-weight:700">úprava</div></div>
      <div style="min-width:200px;font-size:13px">${["Jas", "Kontrast", "Sýtosť", "Teplota"].map((n, i) => `<div style="margin:8px 0"><b>${n}</b><div style="height:8px;background:#E9EDF3;border-radius:4px;position:relative;margin-top:4px"><i class="wsl" style="position:absolute;left:0;top:0;bottom:0;width:30%;border-radius:4px;background:#2F5BEA;transition:width .9s"></i></div></div>`).join("")}</div></div>`;
    const c = card("Jas, kontrast, sýtosť a teplota farieb", s, "Jas fotku zosvetlí, kontrast zvýrazní rozdiel medzi svetlým a tmavým, sýtosť zosilní farby a teplota posunie farby do žltej alebo modrej.");
    return loop(c, async () => { const ph = q(c, ".wph"), L = q(c, ".wphl"), S2 = qa(c, ".wsl"); const v = { b: .6, c: .75, s: .6, w: 0 }; const ap = () => { ph.style.filter = `brightness(${v.b}) contrast(${v.c}) saturate(${v.s}) sepia(${v.w})`; };
      S2.forEach(x => x.style.width = "30%"); ap(); await wait(900);
      const steps = [["b", 1.05, 0, "1. zvýšime jas"], ["c", 1.15, 1, "2. pridáme kontrast"], ["s", 1.35, 2, "3. zosilníme sýtosť"], ["w", .18, 3, "4. trochu teplejšie farby"]];
      for (const [k, to, i, lab] of steps) { if (!alive(c)) return; L.textContent = lab; S2[i].style.width = "70%"; const from = v[k], t0 = performance.now(); while (alive(c)) { const e = Math.min(1, (performance.now() - t0) / 900); v[k] = from + (to - from) * e; ap(); if (e >= 1) break; await wait(30); } await wait(700); }
      L.textContent = "hotovo ✓"; await wait(2600); Object.assign(v, { b: .6, c: .75, s: .6, w: 0 }); }); }
  function cropCard() {
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Orezanie fotky"><g transform="translate(130,10) scale(1)"><svg width="300" height="200" viewBox="0 0 300 200">${SCENE("c")}</svg>
      <path class="wcm" fill="#000" fill-opacity=".55" fill-rule="evenodd" d="M0 0H300V200H0Z"/><rect class="wcr" fill="none" stroke="#fff" stroke-width="2.5"/><g class="wth" stroke="#fff" stroke-width="1" opacity=".8"></g></g><text class="wcl" x="280" y="225" text-anchor="middle" font-size="14" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Orezanie: vyhoď rušivé okraje", s, "Orezaním odstrániš nepotrebné časti fotky. Pomocná mriežka tretín ti pomôže umiestniť hlavný objekt mimo stredu.");
    return loop(c, async () => { const m = q(c, ".wcm"), r = q(c, ".wcr"), th = q(c, ".wth"), L = q(c, ".wcl"); const set = (x, y, w, h) => { m.setAttribute("d", `M0 0H300V200H0Z M${x} ${y}H${x + w}V${y + h}H${x}Z`); r.setAttribute("x", x); r.setAttribute("y", y); r.setAttribute("width", w); r.setAttribute("height", h); th.innerHTML = [1, 2].map(k => `<line x1="${x + w * k / 3}" y1="${y}" x2="${x + w * k / 3}" y2="${y + h}"/><line x1="${x}" y1="${y + h * k / 3}" x2="${x + w}" y2="${y + h * k / 3}"/>`).join(""); };
      set(0, 0, 300, 200); L.textContent = "celá fotka"; await wait(1200); L.textContent = "posúvame okraje výrezu…"; const A = [0, 0, 300, 200], B = [40, 60, 180, 120], t0 = performance.now();
      while (alive(c)) { const e = Math.min(1, (performance.now() - t0) / 1800), k = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; set(...A.map((a, i) => a + (B[i] - a) * k)); if (e >= 1) break; await wait(30); }
      L.textContent = "domček je na línii tretín ✓"; await wait(2800); }); }
  function resizeCard() {
    const s = `<svg viewBox="0 0 560 240" role="img" aria-label="Zmenšenie fotky"><g class="wrz"><svg x="20" y="20" width="300" height="200" viewBox="0 0 300 200" preserveAspectRatio="none">${SCENE("d")}</svg><rect class="wrzf" x="20" y="20" width="300" height="200" fill="none" stroke="#16213A" stroke-width="2"/></g>
      <text x="350" y="60" font-size="13" fill="#566381">rozmery</text><text class="wrd" x="350" y="84" font-size="20" font-weight="800" fill="#16213A">4000 × 3000 px</text><text x="350" y="124" font-size="13" fill="#566381">veľkosť súboru</text><text class="wrk" x="350" y="148" font-size="20" font-weight="800" fill="#C0392B">6,2 MB</text><text class="wrl" x="350" y="190" font-size="13.5" font-weight="700" fill="#12805A"> </text></svg>`;
    const c = card("Fotka na web: menšie rozmery, menší súbor", s, "Na webe netreba 4000 pixelov. Po zmenšení rozmerov a uložení s rozumnou kvalitou má fotka len zlomok pôvodnej veľkosti a stránka sa načíta rýchlo.");
    return loop(c, async () => { const sv = q(c, ".wrz svg"), f = q(c, ".wrzf"), d = q(c, ".wrd"), k = q(c, ".wrk"), L = q(c, ".wrl"); const set = e => { const W = 300 - 210 * e, H = 200 - 140 * e; [sv, f].forEach(x => { x.setAttribute("width", W); x.setAttribute("height", H); }); d.textContent = `${Math.round((4000 - 2800 * e) / 10) * 10} × ${Math.round((3000 - 2100 * e) / 10) * 10} px`; const kb = 6200 * Math.pow(1 - e, 2.2) + 350 * e; k.textContent = kb > 1000 ? (kb / 1000).toFixed(1).replace(".", ",") + " MB" : Math.round(kb) + " kB"; k.setAttribute("fill", kb > 1500 ? "#C0392B" : kb > 600 ? "#B07400" : "#12805A"); };
      set(0); L.textContent = " "; await wait(1300); const t0 = performance.now(); while (alive(c)) { const e = Math.min(1, (performance.now() - t0) / 2600); set(e); if (e >= 1) break; await wait(40); } L.textContent = "načíta sa na webe za okamih ✓"; await wait(3000); }); }
  function cmykCard() {
    const C = (cls, x, y, col) => `<circle class="${cls}" cx="${x}" cy="${y}" r="48" fill="${col}"/>`;
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="RGB a CMYK"><rect x="20" y="20" width="250" height="180" rx="12" fill="#111"/><g style="mix-blend-mode:normal;isolation:isolate">${["#FF0000", "#00FF00", "#0000FF"].map((c2, i) => `<circle class="wrg" cx="145" cy="105" r="48" fill="${c2}" style="mix-blend-mode:screen"/>`).join("")}</g><text x="145" y="222" text-anchor="middle" font-size="14" font-weight="700" fill="#16213A">RGB – svetlo (obrazovka)</text>
      <rect x="290" y="20" width="250" height="180" rx="12" fill="#fff" stroke="#D6DCE6"/><g style="isolation:isolate">${["#00FFFF", "#FF00FF", "#FFFF00"].map(c2 => `<circle class="wcy" cx="415" cy="105" r="48" fill="${c2}" style="mix-blend-mode:multiply"/>`).join("")}</g><text x="415" y="222" text-anchor="middle" font-size="14" font-weight="700" fill="#16213A">CMYK – atrament (tlač)</text></svg>`;
    const c = card("RGB sčítava svetlo, CMYK skladá atramenty", s, "Obrazovka svieti červeným, zeleným a modrým svetlom, spolu dajú bielu. Tlačiareň mieša azúrovú, purpurovú a žltú, spolu dajú takmer čiernu, preto sa pridáva aj čierna (K).");
    const P = [[0, -30], [26, 15], [-26, 15]];
    return loop(c, async () => { const R = qa(c, ".wrg"), Y = qa(c, ".wcy"); const all = [...R, ...Y]; all.forEach(x => x.getAnimations().forEach(a => a.cancel()));
      await Promise.all(all.map((x, i) => { const [dx, dy] = P[i % 3]; return x.animate([{ transform: `translate(${dx * 2.6}px,${dy * 2.6}px)` }, { transform: `translate(${dx * 2.6}px,${dy * 2.6}px)`, offset: .25 }, { transform: `translate(${dx}px,${dy}px)` }], { duration: 2400, easing: "ease-in-out", fill: "forwards" }).finished.catch(() => {}); })); await wait(3200); }); }
  function wrapCard() {
    const M = [["V rovine s textom", 0], ["Štvorec", 1], ["Pred textom", 2]];
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Obtekanie textu"><rect x="120" y="10" width="320" height="210" rx="6" fill="#fff" stroke="#D6DCE6"/><g class="wtx"></g><g class="wim"><rect width="96" height="74" rx="6" fill="#BFE3FF" stroke="#2F5BEA" stroke-width="2"/><text x="48" y="48" text-anchor="middle" font-size="28">🏔️</text></g><text class="wml" x="20" y="120" font-size="14" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Obtekanie: ako text obteká obrázok", s, "Pri obtekaní Štvorec sa text rozostúpi okolo obrázka. V rovine s textom sa obrázok správa ako veľké písmeno v riadku a Pred textom ho prekrýva.");
    const lines = (mode, ix, iy) => { let h = ""; for (let i = 0; i < 12; i++) { const y = 28 + i * 16; let segs = [[136, 424]]; if (mode === 1 && y > iy - 8 && y < iy + 82) segs = [[136, ix - 8], [ix + 104, 424]]; if (mode === 0 && i >= 3 && i < 8) segs = i === 7 ? [[240, 424]] : []; segs.forEach(([a, b]) => { if (b - a > 20) h += `<rect x="${a}" y="${y - 5}" width="${b - a - (i % 4 === 3 ? 60 : 0)}" height="6" rx="3" fill="#9AA7C4"/>`; }); } return h; };
    return loop(c, async () => { const tx = q(c, ".wtx"), im = q(c, ".wim"), L = q(c, ".wml");
      for (const [nm, mode] of M) { if (!alive(c)) return; L.textContent = nm; const ix = mode === 0 ? 136 : 190, iy = mode === 0 ? 70 : 60; tx.innerHTML = lines(mode, ix, iy); im.setAttribute("transform", `translate(${ix},${iy})`); im.style.opacity = mode === 2 ? .9 : 1; tx.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 500 });
        if (mode === 1) { for (let x = 190; x <= 300 && alive(c); x += 4) { tx.innerHTML = lines(1, x, iy); im.setAttribute("transform", `translate(${x},${iy})`); await wait(40); } }
        await wait(2200); } }); }
  function fmtCard() {
    const s = `<div style="max-width:520px;margin:0 auto;background:#fff;border:1px solid #D6DCE6;border-radius:10px;padding:14px 18px;min-height:150px"><div class="wf1" style="transition:all .6s;font-size:15px">Môj výlet do Tatier</div><div class="wf2" style="transition:all .6s;font-size:14px;line-height:1.3;margin-top:8px;color:#16213A">V lete sme s rodinou vyšli na Rysy. Cesta trvala celý deň, ale výhľad stál za to.</div></div><div class="wfl" style="text-align:center;font-weight:700;color:#1E3FA8;margin-top:8px;min-height:20px"></div>`;
    const c = card("Formátovanie písma a odseku krok za krokom", s, "Písmo meníš pre označený text (typ, veľkosť, tučné, farba). Odsek nastavuje zarovnanie, odsadenie a riadkovanie celého odseku.");
    return loop(c, async () => { const a = q(c, ".wf1"), b = q(c, ".wf2"), L = q(c, ".wfl"); a.style.cssText = "transition:all .6s;font-size:15px"; b.style.cssText = "transition:all .6s;font-size:14px;line-height:1.3;margin-top:8px;color:#16213A"; L.textContent = ""; await wait(1000);
      const st = [[a, "fontSize", "24px", "nadpis: väčšie písmo"], [a, "fontWeight", "800", "tučné"], [a, "color", "#1E3FA8", "farba písma"], [a, "textAlign", "center", "zarovnanie na stred"], [b, "textAlign", "justify", "odsek: zarovnanie do bloku"], [b, "lineHeight", "1.8", "riadkovanie 1,5"], [b, "textIndent", "28px", "odsadenie prvého riadka"]];
      for (const [el, p, v, l] of st) { if (!alive(c)) return; L.textContent = l; el.style[p] = v; await wait(1200); } await wait(2400); }); }
  function pagesCard() {
    const s = `<svg viewBox="0 0 560 220" role="img" aria-label="Hlavička a päta">${[0, 1, 2].map(i => `<g transform="translate(${60 + i * 160},14)"><rect width="120" height="170" rx="4" fill="#fff" stroke="#9AA7C4"/><g class="whd" opacity="0"><rect x="8" y="8" width="104" height="22" rx="3" fill="#EEF3FF"/><text x="14" y="23" font-size="12">🏫</text><rect x="32" y="13" width="60" height="5" rx="2" fill="#2F5BEA"/><rect x="32" y="21" width="40" height="4" rx="2" fill="#9AA7C4"/></g>${[0, 1, 2, 3, 4, 5].map(k => `<rect x="12" y="${44 + k * 15}" width="${96 - (k % 3) * 14}" height="5" rx="2" fill="#D6DCE6"/>`).join("")}<g class="wft" opacity="0"><line x1="8" y1="146" x2="112" y2="146" stroke="#9AA7C4"/><text x="60" y="160" text-anchor="middle" font-size="9" fill="#566381">tel. · e-mail · strana ${i + 1}</text></g></g>`).join("")}<text class="wpl" x="280" y="210" text-anchor="middle" font-size="14" font-weight="700" fill="#1E3FA8"> </text></svg>`;
    const c = card("Hlavička a päta sa zopakujú na každej strane", s, "To, čo vložíš do hlavičky a päty, Word automaticky zobrazí na všetkých stranách. Preto sa do nich dáva logo, adresa či číslo strany.");
    return loop(c, async () => { const H = qa(c, ".whd"), F = qa(c, ".wft"), L = q(c, ".wpl"); [...H, ...F].forEach(x => x.setAttribute("opacity", 0)); L.textContent = " "; await wait(900);
      L.textContent = "hlavičku vytvoríš raz…"; H[0].setAttribute("opacity", 1); H[0].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500 }); await wait(1100); L.textContent = "…a je na každej strane"; for (const h of H.slice(1)) { h.setAttribute("opacity", 1); h.animate([{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], { duration: 450 }); await wait(400); }
      await wait(600); L.textContent = "rovnako päta s číslom strany"; for (const f of F) { f.setAttribute("opacity", 1); f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450 }); await wait(400); } await wait(2600); }); }
  function mindCard(D) {
    const N = D.b.length, cx = 280, cy = 125; let s = `<svg viewBox="0 0 560 250" role="img" aria-label="${escA(D.t)}">`;
    const col = ["#2F5BEA", "#C0392B", "#12805A", "#B07400", "#7A3FC2", "#0E8A8A"];
    D.b.forEach(([nm, sub], i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N, x = cx + Math.cos(a) * 150, y = cy + Math.sin(a) * 82, k = col[i % 6];
      s += `<g class="wmb"><path d="M${cx} ${cy} Q${(cx + x) / 2} ${cy} ${x} ${y}" fill="none" stroke="${k}" stroke-width="5" stroke-linecap="round" class="wmp"/><g class="wmn"><rect x="${x - 46}" y="${y - 13}" width="92" height="26" rx="13" fill="#fff" stroke="${k}" stroke-width="2"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${k}">${escA(nm)}</text></g>`;
      const sd = Math.cos(a) > -0.01 ? 1 : -1; (sub || []).forEach((t, j) => { const x0 = x + sd * 46, ax = x0 + sd * 34, ay = y + (j - (sub.length - 1) / 2) * 22; s += `<g class="wms" opacity="0"><path d="M${x0} ${y} C${x0 + sd * 18} ${y} ${ax - sd * 18} ${ay} ${ax} ${ay}" fill="none" stroke="${k}" stroke-width="1.5"/><text x="${ax + sd * 4}" y="${ay + 4}" text-anchor="${sd > 0 ? "start" : "end"}" font-size="11.5" fill="#16213A">${escA(t)}</text></g>`; }); s += `</g>`; });
    s += `<g><ellipse cx="${cx}" cy="${cy}" rx="62" ry="24" fill="#16213A"/><text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${escA(D.c)}</text></g></svg>`;
    const c = card(D.t, s, D.cap);
    return loop(c, async () => { const B = qa(c, ".wmb"); B.forEach(b => { b.querySelector(".wmn").style.opacity = 0; b.querySelectorAll(".wms").forEach(x => x.setAttribute("opacity", 0)); const p = b.querySelector(".wmp"), L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; }); await wait(700);
      for (const b of B) { if (!alive(c)) return; const p = b.querySelector(".wmp"), L = p.getTotalLength(); await p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 600, fill: "forwards" }).finished.catch(() => {}); p.style.strokeDashoffset = 0; const n = b.querySelector(".wmn"); n.style.opacity = 1; n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); }
      await wait(500); for (const b of B) for (const x of b.querySelectorAll(".wms")) { if (!alive(c)) return; x.setAttribute("opacity", 1); x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); await wait(220); } await wait(3000); B.forEach(b => b.querySelector(".wmp").getAnimations().forEach(a => a.cancel())); }); }
  const T5 = {
    "sekunda-1-2-informacia-subor": { bity: bitsCard },
    "sekunda-1-3-priecinky": { strom: () => treeCard({ t: "Stromová štruktúra priečinkov", cap: "Priečinky sa vnárajú do seba ako konáre stromu. Cesta k súboru vznikne, keď prejdeš od disku cez priečinky až k súboru.", sep: "\\", px: 255, nodes: [[0, "💽", "D:"], [1, "📁", "Škola"], [2, "📁", "Informatika"], [3, "📄", "referat.docx"], [2, "📁", "Dejepis"], [1, "📁", "Fotky"], [2, "📁", "Výlet"]], path: [0, 1, 2, 3] }) },
    "sekunda-1-4-operacny-system": { ulohy: () => flowCard({ t: "Operačný systém: sprostredkovateľ medzi programom a hardvérom", cap: "Programy nepracujú s hardvérom priamo. Požiadajú operačný systém a ten zariadi, aby procesor, pamäť, disk či tlačiareň urobili, čo treba.", n: { a: [80, 90, "📝", "program"], o: [280, 90, "🖥️", "operačný systém"], h: [480, 90, "🔩", "hardvér"] }, l: [["a", "o"], ["o", "h"]], h: 170,
      seq: [{ m: [["a", "o", "💾"]], lab: "program: ulož tento súbor" }, { hi: ["o"], lab: "OS nájde miesto na disku", after: 300 }, { m: [["o", "h", "📦"]], lab: "a zapíše údaje na disk" }, { m: [["h", "a", "✅"]], lab: "uložené ✓" }] }) },
    "sekunda-1-5-nastavenie-windows": { kde: () => stepsCard({ t: "Cesta k nastaveniu vo Windows", cap: "Väčšinu vecí zmeníš v aplikácii Nastavenia. Vyber kategóriu, potom položku a zmenu urob vpravo.", items: [["🪟", "Štart"], ["⚙️", "Nastavenia"], ["🗂️", "kategória"], ["📋", "položka"], ["🎚️", "zmena"]] }) },
    "sekunda-1-6-prostredie-os": { porov: () => flowCard({ t: "Rôzne zariadenia, rôzne operačné systémy", cap: "Na počítačoch býva najčastejšie Windows, macOS alebo Linux, na mobiloch Android alebo iOS.", n: { pc: [90, 60, "💻", "Windows"], mac: [280, 40, "🍏", "macOS"], li: [470, 60, "🐧", "Linux"], an: [170, 190, "🤖", "Android"], io: [390, 190, "📱", "iOS"], o: [280, 120, "⚙️", "OS"] }, l: [["o", "pc"], ["o", "mac"], ["o", "li"], ["o", "an"], ["o", "io"]], h: 250,
      seq: [{ m: [["o", "pc", "🖥️"], ["o", "mac", "🖥️"], ["o", "li", "🖥️"]], lab: "počítače" }, { m: [["o", "an", "📲"], ["o", "io", "📲"]], lab: "mobily a tablety" }] }) },
    "sekunda-1-7-kancelarske-baliky": { formaty: () => flowCard({ t: "Formáty: dokument putuje medzi programami", cap: "Word ukladá .docx, LibreOffice .odt. Oba vedia otvoriť aj formát toho druhého. Formát PDF je na čítanie a tlač, vyzerá všade rovnako.", n: { w: [90, 70, "📘", "Word (.docx)"], l: [470, 70, "📗", "LibreOffice (.odt)"], p: [280, 190, "📕", "PDF"] }, l: [["w", "l"], ["w", "p"], ["l", "p"]], h: 250,
      seq: [{ m: [["w", "l", "📄"]], lab: "otvoríš ho aj v inom programe" }, { m: [["l", "w", "📄"]], lab: "aj naopak" }, { m: [["w", "p", "🖨️"], ["l", "p", "🖨️"]], lab: "na tlač a odoslanie: export do PDF" }] }) },
    "sekunda-1-8-aplikacny-softver": { vyber: () => flowCard({ t: "Každý typ súboru otvorí iný program", cap: "Systém podľa prípony súboru vie, ktorý program ho otvorí: dokument editor, fotku prehliadač obrázkov, hudbu prehrávač.", n: { f1: [90, 40, "📄", ".pdf"], f2: [90, 120, "🖼️", ".jpg"], f3: [90, 200, "🎵", ".mp3"], p1: [470, 40, "📕", "prehliadač PDF"], p2: [470, 120, "🎨", "grafický program"], p3: [470, 200, "🎧", "prehrávač"] }, l: [["f1", "p1"], ["f2", "p2"], ["f3", "p3"]], h: 250,
      seq: [{ m: [["f1", "p1", "📄"]], lab: "PDF → prehliadač PDF" }, { m: [["f2", "p2", "🖼️"]], lab: "fotka → grafický program" }, { m: [["f3", "p3", "🎵"]], lab: "hudba → prehrávač" }] }) },
    "sekunda-2-1-prostredie-word": { pas: () => stepsCard({ t: "Pás s nástrojmi: karta → skupina → tlačidlo", cap: "Tlačidlá sú rozdelené na karty (Domov, Vložiť…) a v nich do skupín (Písmo, Odsek…). Hľadaj najprv kartu, potom skupinu.", items: [["🗂️", "karta"], ["📦", "skupina"], ["🔘", "tlačidlo"], ["✨", "zmena v texte"]] }) },
    "sekunda-2-2-praca-s-dokumentom": { teoria: () => flowCard({ t: "Neuložený dokument je len v pamäti", cap: "Kým dokument neuložíš, je len v operačnej pamäti a pri výpadku sa môže stratiť. Uložením sa zapíše na disk alebo do cloudu.", n: { r: [100, 90, "📏", "RAM (píšeš)"], s: [280, 90, "💾", "Uložiť"], d: [470, 90, "💽", "disk / OneDrive"] }, l: [["r", "s"], ["s", "d"]], h: 170,
      seq: [{ hi: ["r"], lab: "text je zatiaľ len v pamäti", after: 900 }, { m: [["r", "s", "📄"]], lab: "Ctrl + S" }, { m: [["s", "d", "📄"]], lab: "dokument je bezpečne na disku ✓" }] }) },
    "sekunda-2-3-formatovanie": { pismo: fmtCard },
    "sekunda-2-4-objekty-schranka": { obtekanie: wrapCard },
    "sekunda-3-1-logo-skoly-skicar": { raster: vecCard },
    "sekunda-3-2-logo-firmy": { proces: () => stepsCard({ t: "Ako pracuje grafik na logu", cap: "Logo nevznikne naraz. Grafik zistí, čo zákazník chce, kreslí skice, vyberie najlepšiu a dolaďuje ju podľa pripomienok.", items: [["🗣️", "zadanie"], ["✏️", "skice"], ["💻", "návrh"], ["🔁", "pripomienky"], ["🏁", "finálne logo"]] }) },
    "sekunda-3-3-logo-tlac-web": { farby: cmykCard },
    "sekunda-3-4-hlavickovy-papier": { word: pagesCard },
    "sekunda-4-1-instalacia-programu": { hladanie: () => stepsCard({ t: "Bezpečné stiahnutie programu", cap: "Program sťahuj len z oficiálnej stránky alebo obchodu s aplikáciami a pri inštalácii čítaj, čo odklikávaš.", items: [["🔎", "nájdi oficiálnu stránku"], ["🔒", "over adresu"], ["⬇️", "stiahni"], ["👀", "čítaj okná inštalácie"], ["☑️", "odškrtni pribalené"]] }) },
    "sekunda-4-2-uprava-fotografii": { pojmy: photoCard, orezanie: cropCard },
    "sekunda-4-3-fotky-na-web": { velkost: resizeCard },
    "sekunda-4-4-archivacia-fotografii": { nazvy: () => treeCard({ t: "Fotky v priečinkoch podľa roku a udalosti", cap: "Keď priečinok začína dátumom (rok-mesiac), fotky sa samy zoradia podľa času a ľahko ich nájdeš.", sep: "\\", px: 290, nodes: [[0, "📁", "Fotky"], [1, "📁", "2025"], [1, "📁", "2026"], [2, "📁", "2026-02 Lyžovačka"], [2, "📁", "2026-06 Tatry"], [3, "🖼️", "rysy.jpg"]], path: [0, 2, 4] }) },
    "sekunda-5-1-zasady-prezentacie": { zasady: slideFixCard },
    "sekunda-5-2-prezentovanie": { priprava: () => stepsCard({ t: "Stavba prezentácie: úvod, jadro, záver", cap: "Dobrá prezentácia má úvod, ktorý zaujme, jadro s hlavnými myšlienkami a záver, ktorý zhrnie to najdôležitejšie.", items: [["👋", "úvod: zaujmi"], ["1️⃣", "myšlienka 1"], ["2️⃣", "myšlienka 2"], ["3️⃣", "myšlienka 3"], ["🏁", "záver: zhrň"], ["❓", "otázky"]] }) },
    "sekunda-6-1-myslienkove-mapy": { princip: () => mindCard({ t: "Myšlienková mapa rastie od stredu", cap: "V strede je hlavná téma, z nej vychádzajú hrubé vetvy s podtémami a z nich tenšie vetvy s podrobnosťami. Na každej vetve je len kľúčové slovo.", c: "Leto", b: [["Šport", ["plávanie", "bicykel"]], ["Cesty", ["more", "hory"]], ["Jedlo", ["zmrzlina", "melón"]], ["Počasie", ["slnko", "búrky"]]] }) },
    "sekunda-6-2-programy-mapy": { online: () => flowCard({ t: "Online editor: mapa sa ukladá do cloudu", cap: "Online editor beží v prehliadači a mapu ukladá na server. Otvoríš ju odkiaľkoľvek a môžeš na nej pracovať aj so spolužiakmi.", n: { c: [280, 60, "☁️", "server"], a: [90, 180, "💻", "ty v škole"], b: [470, 180, "🏠", "doma / spolužiak"] }, l: [["c", "a"], ["c", "b"]], h: 240,
      seq: [{ m: [["a", "c", "🧠"]], lab: "uložíš mapu" }, { m: [["c", "b", "🧠"]], lab: "a otvoríš ju inde" }] }) },
    "sekunda-6-3-tvorba-mapy": { editor: () => mindCard({ t: "V editore pridávaš vetvy jednu za druhou", cap: "Najprv vytvor hlavné vetvy okolo stredu, potom do nich dopĺňaj podrobnosti. Farby vetiev pomáhajú mapu rýchlo čítať.", c: "Škola", b: [["Predmety", ["matematika", "jazyky"]], ["Ľudia", ["spolužiaci", "učitelia"]], ["Akcie", ["výlety", "súťaže"]]] }) },
    "sekunda-7-1-edukacne-programy": { ucenie: () => stepsCard({ t: "Ako sa učiť s aplikáciou", cap: "Aplikácia ti dá okamžitú spätnú väzbu. Chyby si zopakuj a k učivu sa vráť o pár dní, tak si ho zapamätáš najlepšie.", items: [["📖", "nauč sa"], ["❓", "otestuj sa"], ["✅", "spätná väzba"], ["🔁", "zopakuj chyby"], ["📅", "vráť sa o pár dní"]] }) },
    "sekunda-7-2-informacny-system-skoly": { system: () => flowCard({ t: "Informačný systém školy: zápis raz, vidia to všetci oprávnení", cap: "Učiteľ zapíše známku alebo dochádzku raz do systému. Žiak aj rodič ju hneď uvidia, každý však len svoje údaje.", n: { u: [80, 110, "🧑‍🏫", "učiteľ"], s: [280, 110, "🗄️", "systém školy"], z: [480, 50, "🧒", "žiak"], r: [480, 170, "👪", "rodič"] }, l: [["u", "s"], ["s", "z"], ["s", "r"]], h: 230,
      seq: [{ m: [["u", "s", "📝"]], lab: "učiteľ zapíše" }, { m: [["s", "z", "🔔"], ["s", "r", "🔔"]], lab: "žiak aj rodič dostanú upozornenie" }] }) },
    "sekunda-8-1-elektronicka-kancelaria": { cloud: cloudFlow, epodpis: () => flowCard({ t: "Podanie na úrad cez e-schránku", cap: "S občianskym preukazom s čipom sa prihlásiš na slovensko.sk, dokument podpíšeš elektronicky a úrad odpoveď pošle do tvojej e-schránky.", n: { o: [80, 90, "🪪", "eID + PIN"], p: [280, 90, "✍️", "e-podpis"], u: [480, 90, "🏛️", "úrad"] }, l: [["o", "p"], ["p", "u"]], h: 170,
      seq: [{ m: [["o", "p", "🔐"]], lab: "prihlásiš sa a podpíšeš" }, { m: [["p", "u", "📨"]], lab: "podanie odíde na úrad" }, { m: [["u", "o", "📬"]], lab: "odpoveď príde do e-schránky" }] }) },
    "sekunda-8-2-sport-umenie-projekt": { sport: () => flowCard({ t: "Športové hodinky: senzory → mobil → aplikácia", cap: "Hodinky merajú tep, kroky a polohu cez GPS. Údaje pošlú do mobilu a aplikácia z nich spraví grafy a štatistiky tréningu.", n: { h: [80, 90, "⌚", "hodinky"], m: [280, 90, "📱", "mobil"], a: [480, 90, "📊", "aplikácia"] }, l: [["h", "m"], ["m", "a"]], h: 170,
      seq: [{ hi: ["h"], lab: "merajú tep, kroky, polohu", after: 700 }, { m: [["h", "m", "📶"]], lab: "cez Bluetooth do mobilu" }, { m: [["m", "a", "📈"]], lab: "aplikácia ukáže grafy ✓" }] }) },
    "sekunda-8-3-film-hudba-projekt": { odporucania: feedCard }
  };
  Object.assign(THEMES, T5);
  /* ===== Kvarta: mini Python s korytnačkou – kód sa vykonáva riadok po riadku ===== */
  const pyFmt = (v, inner) => v === true ? "True" : v === false ? "False" : v === null || v === undefined ? "None" : Array.isArray(v) ? (v.__tup ? "(" : "[") + v.map(x => pyFmt(x, 1)).join(", ") + (v.__tup ? ")" : "]") : typeof v === "object" ? "{" + Object.entries(v).map(([k, x]) => `'${k}': ${pyFmt(x, 1)}`).join(", ") + "}" : typeof v === "string" ? (inner ? `'${v}'` : v) : String(v);
  function pyRun(src, seed) {
    const L = src.split("\n"), ops = [], V = {}, F = {}; let tx = 0, ty = 0, h = 0, pen = true, col = "#16213A", w = 2, guard = 0;
    const rnd = (seed || [3, 7, 2, 9, 5, 1, 8, 4, 6]).slice(); let ri = 0;
    const ind = s => s.match(/^ */)[0].length;
    const BI = { randint: (a, b) => a + (rnd[(ri++) % rnd.length] % (b - a + 1)), __len: x => x.length !== undefined ? x.length : Object.keys(x).length, __type: x => `<class '${typeof x === "string" ? "str" : typeof x === "boolean" ? "bool" : Array.isArray(x) ? "list" : typeof x === "object" ? "dict" : Number.isInteger(x) && !(x && x.__f) ? "int" : "float"}'>`, __int: x => Math.trunc(Number(x)), __float: x => Number(x), __str: x => pyFmt(x), __sum: x => x.reduce((a, b) => a + b, 0), __max: (...a) => Math.max(...(a.length === 1 ? a[0] : a)), __min: (...a) => Math.min(...(a.length === 1 ? a[0] : a)), __round: (x, n) => +x.toFixed(n || 0), __tup: (...a) => { a.__tup = true; return a; } };
    const tr = e => e.replace(/("[^"]*"|'[^']*')|([\w\]\)]+)\[-(\d+)\]/g, (m, q2, x, n) => q2 ? q2 : `${x}.at(-${n})`).replace(/("[^"]*"|'[^']*')|([\w.\]\)]+)\s*\/\/\s*([\w.(]+)/g, (m, q2, x, y) => q2 ? q2 : `Math.floor(${x}/${y})`).replace(/("[^"]*"|'[^']*')|\b(len|type|int|float|str|sum|max|min|round)\(/g, (m, q2, f) => q2 ? q2 : `__${f}(`).replace(/("[^"]*"|'[^']*')|\.append\(/g, (m, q2) => q2 ? q2 : ".push(").replace(/("[^"]*"|'[^']*')|\b(and|or|not|True|False|None)\b/g, (m, q2, k) => q2 ? q2 : { and: "&&", or: "||", not: "!", True: "true", False: "false", None: "null" }[k]).replace(/("[^"]*"|'[^']*')|\*\*/g, (m, q2) => q2 ? q2 : "**");
    const ev = (e, sc) => { const env = Object.assign({}, BI, UF, sc); const ks = Object.keys(env); return Function(...ks, `return (${tr(e)});`)(...ks.map(k => env[k])); };
    const snap = sc => { const o = {}; for (const k in sc) o[k] = Array.isArray(sc[k]) ? sc[k].slice() : sc[k] && typeof sc[k] === "object" ? Object.assign({}, sc[k]) : sc[k]; return o; };
    const UF = {}; class Ret { constructor(v) { this.v = v; } }
    function block(i0, base, sc) { let i = i0; while (i < L.length) { const raw = L[i]; if (!raw.trim() || raw.trim().startsWith("#") || /^from |^import /.test(raw.trim())) { i++; continue; } if (ind(raw) < base) return i; i = stmt(i, sc); } return i; }
    function end(i, base) { let j = i + 1; while (j < L.length && (!L[j].trim() || ind(L[j]) > base)) j++; return j; }
    function callUser(fn, args, ln) { const f = F[fn], loc = {}; f.ps.forEach((p, k) => loc[p] = args[k]); ops.push({ ln, k: "call", v: snap(loc) }); try { block(f.at, f.b, loc); } catch (r) { if (r instanceof Ret) return r.v; throw r; } return null; }
    function stmt(i, sc) { if (++guard > 4000) throw new Error("dlho"); const raw = L[i], b = ind(raw), s = raw.trim(), ln = i + 1; let m;
      if ((m = /^def (\w+)\((.*)\):$/.exec(s))) { F[m[1]] = { ps: m[2].split(",").map(x => x.trim()).filter(Boolean), at: i + 1, b: ind(L[i + 1]) }; UF[m[1]] = (...a) => callUser(m[1], a, ln); ops.push({ ln, k: "def" }); return end(i, b); }
      if ((m = /^return\s*(.*)$/.exec(s))) { const v = m[1] ? ev(m[1], sc) : null; ops.push({ ln, k: "ret", v: snap(sc), r: v }); throw new Ret(v); }
      if ((m = /^for (\w+) in range\((.*)\):$/.exec(s))) { const a = ev("[" + m[2] + "]", sc); let [st, en, kk] = a.length === 1 ? [0, a[0], 1] : [a[0], a[1], a[2] || 1]; const nb = ind(L[i + 1]); for (let v = st; kk > 0 ? v < en : v > en; v += kk) { sc[m[1]] = v; ops.push({ ln, k: "for", v: snap(sc) }); block(i + 1, nb, sc); } return end(i, b); }
      if ((m = /^for (\w+) in (.+):$/.exec(s))) { let it = ev(m[2], sc); if (typeof it === "string") it = it.split(""); else if (!Array.isArray(it)) it = Object.keys(it); const nb = ind(L[i + 1]); for (const v of it.slice()) { sc[m[1]] = v; ops.push({ ln, k: "for", v: snap(sc) }); block(i + 1, nb, sc); } return end(i, b); }
      if ((m = /^while (.*):$/.exec(s))) { const nb = ind(L[i + 1]); while (true) { const c = !!ev(m[1], sc); ops.push({ ln, k: "if", c, v: snap(sc) }); if (!c) break; block(i + 1, nb, sc); } return end(i, b); }
      if ((m = /^if (.*):$/.exec(s))) { let j = i, done = false; let cond = m[1];
        while (true) { const bb = ind(L[j]); const c = cond === null ? true : !!ev(cond, sc); if (cond !== null) ops.push({ ln: j + 1, k: "if", c, v: snap(sc) }); else ops.push({ ln: j + 1, k: "else" }); const e1 = end(j, bb); if (c && !done) { block(j + 1, ind(L[j + 1]), sc); done = true; }
          j = e1; if (done) { while (j < L.length && ind(L[j]) === b && /^(elif .*|else):$/.test(L[j].trim())) j = end(j, b); return j; }
          if (j < L.length && ind(L[j]) === b) { const t = L[j].trim(); let mm; if ((mm = /^elif (.*):$/.exec(t))) { cond = mm[1]; continue; } if (t === "else:") { cond = null; continue; } } return j; } }
      if ((m = /^(\w+)\[(.+)\]\s*=\s*(.+)$/.exec(s))) { sc[m[1]][ev(m[2], sc)] = ev(m[3], sc); ops.push({ ln, k: "set", n: m[1], v: snap(sc) }); return i + 1; }
      if ((m = /^(\w+)\s*,\s*(\w+)\s*=\s*(.+)\s*,\s*(.+)$/.exec(s))) { const x = ev(m[3], sc), y = ev(m[4], sc); sc[m[1]] = x; sc[m[2]] = y; ops.push({ ln, k: "set", v: snap(sc) }); return i + 1; }
      if ((m = /^(\w+)\s*([+\-*]?=)\s*(.+)$/.exec(s)) && !/^(fd|lt|rt|bk)$/.test(m[1])) { const val = ev(m[3], sc); sc[m[1]] = m[2] === "=" ? val : m[2] === "+=" ? sc[m[1]] + val : m[2] === "-=" ? sc[m[1]] - val : sc[m[1]] * val; ops.push({ ln, k: "set", n: m[1], v: snap(sc) }); return i + 1; }
      if ((m = /^(\w+)\.(\w+)\((.*)\)$/.exec(s))) { ev(s, sc); ops.push({ ln, k: "set", v: snap(sc) }); return i + 1; }
      if ((m = /^(\w+)\((.*)\)$/.exec(s))) { const fn = m[1];
        if (F[fn]) { const args = m[2].trim() ? ev("[" + m[2] + "]", sc) : []; callUser(fn, args, ln); return i + 1; }
        if (fn === "print") { const args = m[2].trim() ? ev("[" + m[2] + "]", sc) : []; ops.push({ ln, k: "print", out: args.map(x => pyFmt(x)).join(" "), v: snap(sc) }); return i + 1; }
        const args = m[2].trim() ? ev("[" + m[2] + "]", sc) : []; const o = { ln, k: fn, v: snap(sc) };
        if (fn === "fd" || fn === "bk") { const d = fn === "fd" ? args[0] : -args[0], nx = tx + d * Math.cos(h * Math.PI / 180), ny = ty + d * Math.sin(h * Math.PI / 180); Object.assign(o, { x1: tx, y1: ty, x2: nx, y2: ny, pen, col, w }); tx = nx; ty = ny; }
        else if (fn === "lt") h += args[0]; else if (fn === "rt") h -= args[0]; else if (fn === "pu" || fn === "penup") pen = false; else if (fn === "pd" || fn === "pendown") pen = true;
        else if (fn === "pencolor" || fn === "color") col = args[0]; else if (fn === "pensize") w = args[0];
        else if (fn === "goto") { Object.assign(o, { x1: tx, y1: ty, x2: args[0], y2: args[1], pen, col, w }); tx = args[0]; ty = args[1]; } else if (fn === "dot") Object.assign(o, { x: tx, y: ty, r: (args[0] || 6) / 2, col: args[1] || col });
        o.h = h; o.tx = tx; o.ty = ty; ops.push(o); return i + 1; }
      ops.push({ ln, k: "?" }); return i + 1; }
    block(0, 0, V); return ops; }
  function codeCard(D) {
    const ops = pyRun(D.code, D.seed), lines = D.code.split("\n");
    let x0 = 0, x1 = 0, y0 = 0, y1 = 0; ops.forEach(o => { [[o.x1, o.y1], [o.x2, o.y2], [o.x, o.y], [o.tx, o.ty]].forEach(([a, b]) => { if (a === undefined) return; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }); });
    const pad = 18, VW = Math.max(60, x1 - x0) + pad * 2, VH = Math.max(60, y1 - y0) + pad * 2, vb = `${x0 - pad} ${-y1 - pad} ${VW} ${VH}`;
    const lh = 20, codeH = lines.length * lh + 16, showV = D.vars !== false && ops.some(o => o.k === "set" || o.k === "for" || o.k === "call");
    const s = `<div class="wcc" style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;align-items:flex-start">
      <div style="position:relative;background:#F8FAFC;border:1px solid #D6DCE6;border-radius:10px;padding:8px 0;min-width:230px;font:13.5px/20px Consolas,monospace;color:#16213A">
        <div class="wchl" style="position:absolute;left:0;right:0;height:20px;background:rgba(255,213,79,.45);border-left:3px solid #F2A516;top:8px;transition:top .18s;opacity:0"></div>
        ${lines.map((l, i) => `<div style="position:relative;padding:0 12px;white-space:pre"><span style="color:#9AA7C4;display:inline-block;width:22px">${i + 1}</span>${hl2(l) || " "}</div>`).join("")}</div>
      <div style="display:flex;flex-direction:column;gap:8px;align-items:center">
        ${D.draw === false ? "" : `<svg class="wct" viewBox="${vb}" style="width:240px;height:${Math.min(220, Math.max(120, 240 * VH / VW))}px;background:#fff;border:1px solid #D6DCE6;border-radius:10px"><g class="wcl"></g><g class="wch"><path d="M0 -6 L12 0 L0 6 L3 0Z" fill="#12805A"/></g></svg>`}
        ${showV ? `<div class="wcv" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;min-height:52px"></div>` : ""}
        ${D.out ? `<div style="width:240px;background:#F5F7FA;border:1px solid #D6DCE6;border-radius:8px;padding:6px 10px;font:13px Consolas,monospace;min-height:40px"><div style="font:11px sans-serif;color:#566381">Shell</div><div class="wco" style="white-space:pre-wrap"></div></div>` : ""}
        <div class="wcm2" style="font-size:13px;font-weight:700;color:#1E3FA8;min-height:18px;text-align:center"></div></div></div>`;
    const c = card(D.t, s, D.cap);
    const sc = Math.max(VW / 240, VH / 220);
    return loop(c, async () => { const hlb = q(c, ".wchl"), g = q(c, ".wcl"), hd = q(c, ".wch"), vv = q(c, ".wcv"), out = q(c, ".wco"), msg = q(c, ".wcm2"); if (g) g.innerHTML = ""; if (out) out.textContent = ""; if (vv) vv.innerHTML = ""; if (msg) msg.textContent = ""; let hx = 0, hy = 0, ha = 0; const setH = () => hd && hd.setAttribute("transform", `translate(${hx},${-hy}) rotate(${-ha}) scale(${sc})`); setH(); hlb.style.top = "8px"; hlb.style.opacity = 1; await wait(600);
      const boxes = {};
      for (const o of ops) { if (!alive(c)) return; hlb.style.top = (8 + (o.ln - 1) * lh) + "px";
        if (vv && o.v) Object.entries(o.v).forEach(([k, val]) => { if (D.hide && D.hide.includes(k)) return; let b = boxes[k]; if (!b) { b = document.createElement("div"); b.style.cssText = "border:2px solid #2F5BEA;border-radius:8px;padding:2px 10px 4px;text-align:center;background:#EEF3FF;min-width:46px"; b.innerHTML = `<div style="font:11px Consolas,monospace;color:#566381">${k}</div><b style="font:700 16px Consolas,monospace;color:#16213A"></b>`; vv.appendChild(b); boxes[k] = b; } const t = b.querySelector("b"), nv = pyFmt(val, 1); if (t.textContent !== nv) { t.textContent = nv; b.animate([{ background: "#FFE082" }, { background: "#EEF3FF" }], { duration: 600 }); } });
        if (o.k === "if" || o.k === "else") { msg.textContent = o.k === "else" ? "podmienka neplatí → else" : o.c ? "podmienka platí ✓" : "podmienka neplatí ✗"; } else if (o.k === "for") msg.textContent = D.msgFor ? D.msgFor(o.v) : ""; else if (o.k === "call") msg.textContent = "volanie funkcie"; else if (o.k === "ret") msg.textContent = "return " + pyFmt(o.r, 1); else if (o.k !== "set") msg.textContent = D.keepMsg ? msg.textContent : "";
        if (o.out !== undefined && out) out.textContent += o.out + "\n";
        if ((o.k === "fd" || o.k === "bk" || o.k === "goto") && g) { const ln = mk("line", { x1: o.x1, y1: -o.y1, x2: o.x1, y2: -o.y1, stroke: o.col, "stroke-width": o.w * sc * .9, "stroke-linecap": "round" }); if (!o.pen) { ln.setAttribute("stroke-dasharray", `${3 * sc} ${4 * sc}`); ln.setAttribute("stroke", "#C5CCD8"); ln.setAttribute("stroke-width", sc); } g.appendChild(ln); const d = Math.max(160, Math.min(600, Math.hypot(o.x2 - o.x1, o.y2 - o.y1) * 6 / (D.fast || 1))), t0 = performance.now();
          while (alive(c)) { const e = Math.min(1, (performance.now() - t0) / d), px = o.x1 + (o.x2 - o.x1) * e, py = o.y1 + (o.y2 - o.y1) * e; ln.setAttribute("x2", px); ln.setAttribute("y2", -py); hx = px; hy = py; setH(); if (e >= 1) break; await wait(16); } }
        else if ((o.k === "lt" || o.k === "rt") && hd) { const a0 = ha, a1 = o.h, t0 = performance.now(), d = 260 / (D.fast || 1); while (alive(c)) { const e = Math.min(1, (performance.now() - t0) / d); ha = a0 + (a1 - a0) * e; setH(); if (e >= 1) break; await wait(16); } }
        else if (o.k === "dot" && g) { const d2 = mk("circle", { cx: o.x, cy: -o.y, r: o.r, fill: o.col }); g.appendChild(d2); d2.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 }); await wait(200 / (D.fast || 1)); }
        else await wait((o.k === "set" || o.k === "for" || o.k === "if" || o.k === "call" ? 650 : 300) / (D.fast || 1)); }
      hlb.style.opacity = 0; if (msg && D.done) msg.textContent = D.done; await wait(3200); }); }
  function robotCard() {
    const W = 6, H = 4, cs = 44, path = "PPRPPPPLP".split("");
    const s = `<svg viewBox="0 0 560 210" role="img" aria-label="Robot na mriežke"><g transform="translate(20,14)">${Array.from({ length: W * H }, (_, i) => `<rect x="${(i % W) * cs}" y="${Math.floor(i / W) * cs}" width="${cs}" height="${cs}" fill="${(i + Math.floor(i / W)) % 2 ? "#F5F7FA" : "#fff"}" stroke="#D6DCE6"/>`).join("")}<text x="${4 * cs + 22}" y="${0 * cs + 30}" text-anchor="middle" font-size="24">🔋</text><g class="wrb"><text text-anchor="middle" font-size="26" y="9">🤖</text></g></g>
      <g transform="translate(310,20)"><text font-size="13" font-weight="700" fill="#566381">algoritmus</text>${path.map((p, i) => `<g class="wrs"><rect x="${(i % 4) * 56}" y="${12 + Math.floor(i / 4) * 50}" width="50" height="40" rx="8" fill="#EEF3FF" stroke="#2F5BEA"/><text x="${(i % 4) * 56 + 25}" y="${38 + Math.floor(i / 4) * 50}" text-anchor="middle" font-size="18">${p === "P" ? "⬆️" : p === "L" ? "↰" : "↱"}</text></g>`).join("")}<text class="wrm" x="0" y="178" font-size="13.5" font-weight="700" fill="#1E3FA8"> </text></g></svg>`;
    const c = card("Algoritmus: presný postup krok za krokom", s, "Robot vykoná presne to, čo je v algoritme, v správnom poradí: ⬆️ krok dopredu, ↰ otočenie doľava, ↱ otočenie doprava.");
    return loop(c, async () => { const r = q(c, ".wrb"), S2 = qa(c, ".wrs"), M = q(c, ".wrm"); let x = 0, y = 3, d = 0; const DX = [[0, -1], [1, 0], [0, 1], [-1, 0]]; const put = () => r.setAttribute("transform", `translate(${x * cs + 22},${y * cs + 22}) rotate(${d * 90})`); put(); S2.forEach(z => z.querySelector("rect").setAttribute("fill", "#EEF3FF")); M.textContent = " "; await wait(900);
      for (let i = 0; i < path.length && alive(c); i++) { S2.forEach((z, k) => z.querySelector("rect").setAttribute("fill", k === i ? "#FFE082" : k < i ? "#E8F6EF" : "#EEF3FF")); const p = path[i]; if (p === "P") { const fx = x, fy = y; x += DX[d][0]; y += DX[d][1]; await anim(r, [{ transform: `translate(${fx * cs + 22}px,${fy * cs + 22}px) rotate(${d * 90}deg)` }, { transform: `translate(${x * cs + 22}px,${y * cs + 22}px) rotate(${d * 90}deg)` }], { duration: 500, fill: "none" }); } else { const a0 = d; d = (d + (p === "L" ? 3 : 1)) % 4; await anim(r, [{ transform: `translate(${x * cs + 22}px,${y * cs + 22}px) rotate(${a0 * 90}deg)` }, { transform: `translate(${x * cs + 22}px,${y * cs + 22}px) rotate(${a0 * 90 + (p === "L" ? -90 : 90)}deg)` }], { duration: 400, fill: "none" }); } put(); await wait(250); }
      M.textContent = "robot je pri batérii ✓"; await wait(2800); }); }
  function flowchartCard() {
    const s = `<svg viewBox="0 0 560 330" role="img" aria-label="Vývojový diagram"><defs><marker id="wfa" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill="#566381"/></marker></defs>
      <g class="wfs" data-i="0"><rect x="210" y="10" width="140" height="36" rx="18" fill="#E8F6EF" stroke="#12805A" stroke-width="2"/><text x="280" y="33" text-anchor="middle" font-size="14" font-weight="700">Začiatok</text></g>
      <g class="wfs" data-i="1"><path d="M215 66 H360 L345 102 H200Z" fill="#FFF4CC" stroke="#B07400" stroke-width="2"/><text x="280" y="89" text-anchor="middle" font-size="13.5">vstup: teplota</text></g>
      <g class="wfs" data-i="2"><path d="M280 122 L360 158 L280 194 L200 158Z" fill="#EEF3FF" stroke="#2F5BEA" stroke-width="2"/><text x="280" y="163" text-anchor="middle" font-size="13.5">teplota &lt; 10?</text></g>
      <g class="wfs" data-i="3"><rect x="40" y="210" width="150" height="36" fill="#fff" stroke="#16213A" stroke-width="2"/><text x="115" y="233" text-anchor="middle" font-size="13.5">obleč si bundu</text></g>
      <g class="wfs" data-i="4"><rect x="370" y="210" width="150" height="36" fill="#fff" stroke="#16213A" stroke-width="2"/><text x="445" y="233" text-anchor="middle" font-size="13.5">obleč si mikinu</text></g>
      <g class="wfs" data-i="5"><rect x="210" y="280" width="140" height="36" rx="18" fill="#FDECEA" stroke="#C0392B" stroke-width="2"/><text x="280" y="303" text-anchor="middle" font-size="14" font-weight="700">Koniec</text></g>
      <g stroke="#566381" stroke-width="2" fill="none" marker-end="url(#wfa)"><path d="M280 46 V64"/><path d="M280 102 V120"/><path d="M200 158 H115 V208"/><path d="M360 158 H445 V208"/><path d="M115 246 V298 H208"/><path d="M445 246 V298 H352"/></g><text x="150" y="150" font-size="13" font-weight="700" fill="#12805A">áno</text><text x="385" y="150" font-size="13" font-weight="700" fill="#C0392B">nie</text>
      <circle class="wtok" r="9" fill="#F2A516" stroke="#fff" stroke-width="2"/><text class="wtv" x="470" y="89" font-size="14" font-weight="800" fill="#B07400"> </text></svg>`;
    const c = card("Vývojový diagram: token putuje po šípkach", s, "Ovál je začiatok a koniec, rovnobežník vstup alebo výstup, obdĺžnik príkaz a kosoštvorec rozhodovanie s dvoma cestami: áno a nie.");
    const P = { a: [[280, 28]], b: [[280, 84]], c: [[280, 158]], yes: [[200, 158], [115, 158], [115, 228]], no: [[360, 158], [445, 158], [445, 228]], ey: [[115, 298], [210, 298]], en: [[445, 298], [350, 298]] };
    return loop(c, async () => { const t = q(c, ".wtok"), tv = q(c, ".wtv"), G = qa(c, ".wfs"); const lit = i => G.forEach((g, k) => g.style.opacity = k === i ? 1 : .55); const mv = async pts => { for (const [x, y] of pts) { if (!alive(c)) return; const cx = +t.getAttribute("cx") || 280, cy = +t.getAttribute("cy") || 28; await anim(t, [{ transform: `translate(${cx - x}px,${cy - y}px)` }, { transform: "none" }], { duration: 450, fill: "none" }).then(() => {}); t.setAttribute("cx", x); t.setAttribute("cy", y); } };
      for (const temp of [4, 18]) { if (!alive(c)) return; t.setAttribute("cx", 280); t.setAttribute("cy", 28); tv.textContent = " "; lit(0); await wait(700); await mv(P.b); lit(1); tv.textContent = temp + " °C"; await wait(800); await mv(P.c); lit(2); await wait(800); const yes = temp < 10; await mv(yes ? P.yes : P.no); lit(yes ? 3 : 4); await wait(900); await mv(yes ? P.ey : P.en); lit(5); await wait(1400); } G.forEach(g => g.style.opacity = 1); }); }
  function diceCard() {
    const s = `<svg viewBox="0 0 560 200" role="img" aria-label="Náhodné čísla"><text x="20" y="30" font-family="Consolas,monospace" font-size="16" fill="#16213A">k = <tspan fill="#2F5BEA">randint</tspan>(1, 6)</text>
      <g class="wdc" transform="translate(70,60)"><rect width="90" height="90" rx="16" fill="#fff" stroke="#16213A" stroke-width="3"/><g class="wdp"></g></g><text class="wdv" x="200" y="115" font-family="Consolas,monospace" font-size="22" font-weight="800" fill="#16213A">k = ?</text>
      <g transform="translate(330,40)"><text font-size="13" font-weight="700" fill="#566381">koľkokrát padlo</text>${[1, 2, 3, 4, 5, 6].map(n => `<rect class="whb" x="${(n - 1) * 32}" y="140" width="24" height="0" rx="3" fill="#2F5BEA"/><text x="${(n - 1) * 32 + 12}" y="158" text-anchor="middle" font-size="13" font-weight="700">${n}</text>`).join("")}</g></svg>`;
    const c = card("randint: každé číslo z rozsahu môže padnúť", s, "randint(1, 6) vráti náhodné celé číslo od 1 do 6 vrátane oboch krajných. Pri mnohých hodoch padajú všetky čísla približne rovnako často.");
    const PIP = { 1: [[45, 45]], 2: [[25, 25], [65, 65]], 3: [[25, 25], [45, 45], [65, 65]], 4: [[25, 25], [65, 25], [25, 65], [65, 65]], 5: [[25, 25], [65, 25], [45, 45], [25, 65], [65, 65]], 6: [[25, 22], [65, 22], [25, 45], [65, 45], [25, 68], [65, 68]] };
    return loop(c, async () => { const p = q(c, ".wdp"), v = q(c, ".wdv"), B = qa(c, ".whb"), dc = q(c, ".wdc"), cnt = [0, 0, 0, 0, 0, 0]; B.forEach(b => { b.setAttribute("height", 0); b.setAttribute("y", 140); });
      const show = n => { p.innerHTML = PIP[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#16213A"/>`).join(""); };
      for (let r = 0; r < 18 && alive(c); r++) { const n = 1 + Math.floor(Math.random() * 6), slow = r < 4; if (slow) { for (let k = 0; k < 6; k++) { show(1 + Math.floor(Math.random() * 6)); await wait(60); } dc.animate([{ transform: "translate(70px,60px) rotate(-12deg)" }, { transform: "translate(70px,60px)" }], { duration: 300 }); }
        show(n); v.textContent = "k = " + n; cnt[n - 1]++; const b = B[n - 1], hh = Math.min(120, cnt[n - 1] * 14); b.setAttribute("height", hh); b.setAttribute("y", 140 - hh); await wait(slow ? 900 : 220); } await wait(2600); }); }
  const T6 = {
    "kvarta-1-2-algoritmus": { okolo: robotCard },
    "kvarta-1-3-zapis-algoritmov": { znacky: flowchartCard },
    "kvarta-2-1-instalacia-python": { kalk: () => codeCard({ t: "Shell ako kalkulačka: výsledok hneď vypíše", cap: "Python počíta podľa pravidiel matematiky: najprv násobí a delí, potom sčítava. Delenie / dáva desatinné číslo, // celočíselný podiel.", draw: false, out: true, vars: false, code: "print(12 + 30)\nprint(6 * 7)\nprint(2 + 3 * 4)\nprint(17 // 5)" }) },
    "kvarta-2-2-korytnacka-pohyb": { korytnacka: () => codeCard({ t: "Korytnačka kreslí tam, kam ide", cap: "fd posunie korytnačku dopredu o daný počet bodov, lt ju otočí doľava o daný počet stupňov. Za korytnačkou zostáva čiara.", vars: false, code: "from turtle import *\nfd(80)\nlt(90)\nfd(50)\nlt(90)\nfd(30)" }) },
    "kvarta-2-3-programovaci-rezim": { program: () => codeCard({ t: "Program: príkazy sa vykonajú jeden za druhým", cap: "V programovacom režime napíšeš celý program do súboru a spustíš ho klávesom F5. Príkazy sa vykonávajú zhora nadol.", vars: false, code: "from turtle import *\nfd(40)\nlt(90)\nfd(40)\nrt(90)\nfd(40)\nlt(90)\nfd(40)" }) },
    "kvarta-2-4-pero-farba-hrubka": { pero: () => codeCard({ t: "Pero hore: korytnačka ide, ale nekreslí", cap: "Po pu() sa korytnačka presúva bez čiary, po pd() znova kreslí. pencolor a pensize menia farbu a hrúbku pera.", vars: false, code: "from turtle import *\npensize(4)\nfd(50)\npu()\nfd(30)\npd()\npencolor('red')\nfd(50)" }) },
    "kvarta-2-5-premenne": { skatulka: () => codeCard({ t: "Premenná je škatuľka s menom a hodnotou", cap: "Príkaz s = 70 vloží do škatuľky s číslo 70. Keď do nej priradíš novú hodnotu, stará zmizne. Príkazy používajú, čo je v škatuľke práve teraz.", code: "from turtle import *\ns = 70\nfd(s)\nlt(90)\ns = 30\nfd(s)" }) },
    "kvarta-2-6-ulohy-premenne": { opak: () => codeCard({ t: "Dve premenné: šírka a výška obdĺžnika", cap: "Keď zmeníš hodnotu premennej na začiatku programu, zmení sa celý obrázok a nemusíš prepisovať čísla v každom príkaze.", code: "from turtle import *\nsirka = 90\nvyska = 40\nfd(sirka)\nlt(90)\nfd(vyska)\nlt(90)\nfd(sirka)\nlt(90)\nfd(vyska)" }) },
    "kvarta-2-7-vypocty-premenne": { zvysenie: () => codeCard({ t: "d = d + 15: nová hodnota zo starej", cap: "Python najprv vypočíta pravú stranu so starou hodnotou d a výsledok uloží späť do d. Premenná tak rastie.", code: "from turtle import *\nd = 20\nfd(d)\nlt(90)\nd = d + 15\nfd(d)\nlt(90)\nd = d + 15\nfd(d)\nlt(90)\nd = d + 15\nfd(d)" }) },
    "kvarta-2-10-cyklus-for": { opakovanie: () => codeCard({ t: "Cyklus for: telo sa zopakuje", cap: "Príkazy odsadené pod for sa vykonajú toľkokrát, koľko udáva range. Namiesto šiestich riadkov stačia tri.", code: "from turtle import *\nfor i in range(3):\n    fd(80)\n    lt(120)", msgFor: v => `${v.i + 1}. opakovanie` }) },
    "kvarta-2-11-for-range": { range: () => codeCard({ t: "range(od, do, krok): ktoré čísla prejde premenná", cap: "range(2, 12, 3) začne na 2, pripočítava 3 a skončí pred 12. Hodnota do sa už nevypíše.", draw: false, out: true, code: "for i in range(2, 12, 3):\n    print(i)", msgFor: v => `i = ${v.i}` }) },
    "kvarta-2-14-vnorene-cykly": { princip: () => codeCard({ t: "Vnorený cyklus: rad štvorčekov", cap: "Vnútorný cyklus nakreslí jeden štvorček, vonkajší ho zopakuje a medzi štvorčekmi korytnačku posunie. Spolu sa telo vykoná 3 × 4-krát.", fast: 2.2, code: "from turtle import *\nfor r in range(3):\n    for i in range(4):\n        fd(25)\n        lt(90)\n    pu()\n    fd(35)\n    pd()" }) },
    "kvarta-2-17-funkcie": { definicia: () => codeCard({ t: "Funkcia: naučíš korytnačku nový príkaz", cap: "def zapíše postup pod meno. Nič sa nenakreslí, kým funkciu nezavoláš. Potom ju môžeš volať, koľkokrát chceš.", fast: 1.6, code: "from turtle import *\ndef trojuholnik():\n    fd(40)\n    lt(120)\n    fd(40)\n    lt(120)\n    fd(40)\n    lt(120)\n\ntrojuholnik()\npu()\nfd(60)\npd()\ntrojuholnik()", hide: [] }) },
    "kvarta-2-20-cyklus-vo-funkcii": { princip: () => codeCard({ t: "Cyklus vo funkcii: počet strán ako parameter", cap: "Funkcia s cyklom nakreslí mnohouholník s ľubovoľným počtom strán. Uhol otočenia vypočíta ako 360 / n.", fast: 2, code: "from turtle import *\ndef obrazec(n):\n    for i in range(n):\n        fd(35)\n        lt(360 / n)\n\nobrazec(3)\npu()\nfd(60)\npd()\nobrazec(6)" }) },
    "kvarta-2-22-funkcie-s-parametrami": { viac: () => codeCard({ t: "Viac parametrov: obdĺžnik podľa zadaných rozmerov", cap: "Hodnoty v zátvorke sa priradia parametrom v rovnakom poradí: prvá do a, druhá do b.", fast: 1.6, code: "from turtle import *\ndef obdlznik(a, b):\n    for i in range(2):\n        fd(a)\n        lt(90)\n        fd(b)\n        lt(90)\n\nobdlznik(70, 30)\nobdlznik(30, 60)" }) },
    "kvarta-2-24-suradnice-nahodnost": { suradnice: () => codeCard({ t: "goto(x, y): korytnačka ide priamo do bodu", cap: "Stred plochy má súradnice (0, 0). x rastie doprava, y nahor. goto presunie korytnačku rovno do zadaného bodu.", vars: false, code: "from turtle import *\npu()\ngoto(-60, -40)\npd()\ngoto(60, -40)\ngoto(0, 50)\ngoto(-60, -40)" }) },
    "kvarta-2-25-nahodne-cisla": { randint: diceCard },
    "kvarta-2-27-podmienka-if": { if: () => codeCard({ t: "if – else: program sa rozhoduje", cap: "Ak podmienka platí, vykoná sa vetva pod if, inak vetva pod else. i % 2 == 0 platí pre párne čísla.", fast: 1.4, code: "from turtle import *\npensize(5)\nfor i in range(6):\n    if i % 2 == 0:\n        pencolor('red')\n    else:\n        pencolor('blue')\n    fd(25)" }) }
  };
  Object.assign(THEMES, T6);
  /* ===== 3. ročník: plátno tkinter, indexy, štatistika ===== */
  function tkCard(D) {
    const W = D.w || 400, H = D.h || 240; let s = `<div class="wcc" style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;align-items:flex-start">
      <div style="position:relative;background:#F8FAFC;border:1px solid #D6DCE6;border-radius:10px;padding:8px 0;font:13px/20px Consolas,monospace;min-width:250px"><div class="wchl" style="position:absolute;left:0;right:0;height:20px;background:rgba(255,213,79,.45);border-left:3px solid #F2A516;top:8px;transition:top .18s;opacity:0"></div>${D.code.map((l, i) => `<div style="position:relative;padding:0 12px;white-space:pre"><span style="color:#9AA7C4;display:inline-block;width:22px">${i + 1}</span>${hl2(l[0]) || " "}</div>`).join("")}</div>
      <svg viewBox="-30 -24 ${W + 40} ${H + 34}" style="width:min(100%,${W + 40}px);background:#fff;border:1px solid #D6DCE6;border-radius:10px">${[0, 1, 2, 3, 4].map(k => `<text x="${k * W / 4}" y="-8" text-anchor="middle" font-size="10" fill="#9AA7C4">${k * W / 4}</text><line x1="${k * W / 4}" y1="0" x2="${k * W / 4}" y2="${H}" stroke="#EEF1F6"/>`).join("")}${[0, 1, 2, 3].map(k => `<text x="-6" y="${k * H / 3 + 4}" text-anchor="end" font-size="10" fill="#9AA7C4">${Math.round(k * H / 3)}</text><line x1="0" y1="${k * H / 3}" x2="${W}" y2="${k * H / 3}" stroke="#EEF1F6"/>`).join("")}<rect width="${W}" height="${H}" fill="none" stroke="#9AA7C4"/><text x="${W - 4}" y="-8" text-anchor="end" font-size="10" font-weight="700" fill="#566381">x →</text><text x="-24" y="${H - 4}" font-size="10" font-weight="700" fill="#566381">y↓</text><g class="wtg"></g><g class="wtp"></g></svg></div><div class="wcm2" style="font-size:13px;font-weight:700;color:#1E3FA8;min-height:18px;text-align:center;margin-top:4px"></div>`;
    const c = card(D.t, s, D.cap);
    return loop(c, async () => { const hlb = q(c, ".wchl"), g = q(c, ".wtg"), pp = q(c, ".wtp"), msg = q(c, ".wcm2"); g.innerHTML = ""; pp.innerHTML = ""; msg.textContent = ""; hlb.style.opacity = 1; await wait(600);
      for (let i = 0; i < D.code.length && alive(c); i++) { const [, sh, lab] = D.code[i]; hlb.style.top = (8 + i * 20) + "px"; msg.textContent = lab || ""; if (!sh) { await wait(700); continue; }
        const [t, a] = sh; pp.innerHTML = ""; const pts = t === "text" ? [[a[0], a[1]]] : [[a[0], a[1]], [a[2], a[3]]].concat(t === "line" && a.length > 4 ? [] : []);
        if (t === "line") { const P = []; for (let k = 0; k < a.length; k += 2) P.push([a[k], a[k + 1]]); const pl = mk("polyline", { points: P.map(p => p.join(",")).join(" "), fill: "none", stroke: sh[2] || "#16213A", "stroke-width": sh[3] || 3, "stroke-linecap": "round", "stroke-linejoin": "round" }); g.appendChild(pl); P.forEach(p => pp.insertAdjacentHTML("beforeend", `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#E53935"/><text x="${p[0] + 6}" y="${p[1] - 6}" font-size="11" font-weight="700" fill="#E53935">(${p[0]}, ${p[1]})</text>`)); const Lh = pl.getTotalLength(); pl.style.strokeDasharray = Lh; await pl.animate([{ strokeDashoffset: Lh }, { strokeDashoffset: 0 }], { duration: 900, fill: "forwards" }).finished.catch(() => {}); }
        else if (t === "rect" || t === "oval") { const [x1, y1, x2, y2] = a; pp.insertAdjacentHTML("beforeend", `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="none" stroke="#E53935" stroke-dasharray="5 4"/><circle cx="${x1}" cy="${y1}" r="4" fill="#E53935"/><circle cx="${x2}" cy="${y2}" r="4" fill="#E53935"/><text x="${x1 + 5}" y="${y1 - 6}" font-size="11" font-weight="700" fill="#E53935">(${x1}, ${y1})</text><text x="${x2 - 5}" y="${y2 + 15}" text-anchor="end" font-size="11" font-weight="700" fill="#E53935">(${x2}, ${y2})</text>`); await wait(500);
          const el = t === "rect" ? mk("rect", { x: x1, y: y1, width: x2 - x1, height: y2 - y1, fill: sh[2] || "#2F5BEA", stroke: "#16213A", "stroke-width": 2 }) : mk("ellipse", { cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, rx: (x2 - x1) / 2, ry: (y2 - y1) / 2, fill: sh[2] || "#F2A516", stroke: "#16213A", "stroke-width": 2 }); g.appendChild(el); el.style.transformBox = "fill-box"; el.style.transformOrigin = "center"; await anim(el, [{ transform: "scale(0)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 600, fill: "none" }); }
        else if (t === "pt") { pp.insertAdjacentHTML("beforeend", `<line x1="${a[0]}" y1="0" x2="${a[0]}" y2="${a[1]}" stroke="#E53935" stroke-dasharray="4 4"/><line x1="0" y1="${a[1]}" x2="${a[0]}" y2="${a[1]}" stroke="#E53935" stroke-dasharray="4 4"/>`); g.insertAdjacentHTML("beforeend", `<circle cx="${a[0]}" cy="${a[1]}" r="6" fill="#E53935"/><text x="${a[0] + 9}" y="${a[1] - 8}" font-size="12" font-weight="800" fill="#E53935">(${a[0]}, ${a[1]})</text>`); }
        await wait(D.pause || 900); }
      hlb.style.opacity = 0; pp.innerHTML = ""; msg.textContent = D.done || ""; await wait(3000); }); }
  function idxCard(D) {
    const it = D.items, n = it.length, cw = Math.min(56, 480 / n), x0 = (560 - n * cw) / 2;
    const s = `<svg viewBox="0 0 560 200" role="img" aria-label="${escA(D.t)}"><text x="20" y="28" font-family="Consolas,monospace" font-size="15" fill="#16213A">${escA(D.name)} = ${escA(D.lit)}</text>${it.map((ch, i) => `<g class="wix"><rect x="${x0 + i * cw}" y="60" width="${cw - 4}" height="${cw - 4}" rx="8" fill="#EEF3FF" stroke="#2F5BEA" stroke-width="2"/><text x="${x0 + i * cw + (cw - 4) / 2}" y="${60 + cw / 2 + 4}" text-anchor="middle" font-size="18" font-weight="800" font-family="Consolas,monospace">${escA(ch)}</text><text x="${x0 + i * cw + (cw - 4) / 2}" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#1E3FA8">${i}</text><text x="${x0 + i * cw + (cw - 4) / 2}" y="${60 + cw + 12}" text-anchor="middle" font-size="12" font-weight="700" fill="#C0392B">${i - n}</text></g>`).join("")}<text class="wie" x="280" y="180" text-anchor="middle" font-family="Consolas,monospace" font-size="17" font-weight="800" fill="#16213A"> </text></svg>`;
    const c = card(D.t, s, D.cap);
    return loop(c, async () => { const G = qa(c, ".wix"), E = q(c, ".wie"); const paint = sel => G.forEach((g, i) => { const r = g.querySelector("rect"), on = sel.includes(i); r.setAttribute("fill", on ? "#FFE082" : "#EEF3FF"); r.setAttribute("stroke", on ? "#B07400" : "#2F5BEA"); });
      for (const [expr, sel, res] of D.steps) { if (!alive(c)) return; E.textContent = expr; paint([]); await wait(700); for (const i of sel) { paint(sel.slice(0, sel.indexOf(i) + 1)); G[i].animate([{ transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "none" }], { duration: 300 }); await wait(260); } E.textContent = expr + "  →  " + res; await wait(1900); } paint([]); E.textContent = " "; await wait(800); }); }
  function halfCard() {
    const N = 32, T = 23, cw = 15, x0 = 40;
    const s = `<svg viewBox="0 0 560 190" role="img" aria-label="Delenie intervalu">${Array.from({ length: N }, (_, i) => `<rect class="whc" x="${x0 + i * cw}" y="60" width="${cw - 2}" height="34" rx="3" fill="#EEF3FF"/><text x="${x0 + i * cw + 6.5}" y="81" text-anchor="middle" font-size="8.5" fill="#566381">${i + 1}</text>`).join("")}<text class="whq" x="280" y="34" text-anchor="middle" font-size="15" font-weight="700" fill="#16213A"> </text><text class="whk" x="280" y="135" text-anchor="middle" font-size="15" font-weight="800" fill="#1E3FA8"> </text><text x="280" y="165" text-anchor="middle" font-size="12.5" fill="#566381">myslím si číslo od 1 do 32</text></svg>`;
    const c = card("Stratégia „rozdeľ na polovicu“", s, "Pri hádaní čísla sa oplatí pýtať na stred zvyšného intervalu. Každá odpoveď vyškrtne polovicu možností, preto stačí len pár otázok.");
    return loop(c, async () => { const R = qa(c, ".whc"), Q = q(c, ".whq"), K = q(c, ".whk"); R.forEach(r => r.setAttribute("fill", "#EEF3FF")); let lo = 1, hi = N, k = 0; Q.textContent = " "; K.textContent = " "; await wait(900);
      while (lo < hi && alive(c)) { const mid = Math.floor((lo + hi) / 2); k++; Q.textContent = `${k}. otázka: je to viac ako ${mid}?  ${T > mid ? "áno" : "nie"}`; R[mid - 1].setAttribute("fill", "#FFE082"); await wait(1100); if (T > mid) lo = mid + 1; else hi = mid; R.forEach((r, i) => r.setAttribute("fill", i + 1 < lo || i + 1 > hi ? "#E9EDF3" : "#EEF3FF")); K.textContent = `zostáva ${hi - lo + 1} možností`; await wait(900); }
      R[lo - 1].setAttribute("fill", "#12805A"); K.textContent = `je to ${lo} ✓ po ${k} otázkach`; await wait(3000); }); }
  function meanCard() {
    const V = [12, 15, 14, 16, 13, 15, 14], X = 60, bw = 40, x0 = 150, base = 200, sc = 2.6;
    const s = `<svg viewBox="0 0 560 240" role="img" aria-label="Priemer a medián"><line x1="40" y1="${base}" x2="540" y2="${base}" stroke="#9AA7C4"/>${V.map((v, i) => `<g class="wmv"><rect x="${x0 + i * 48}" y="${base - v * sc}" width="${bw}" height="${v * sc}" rx="4" fill="#2F5BEA"/><text x="${x0 + i * 48 + bw / 2}" y="${base - v * sc - 6}" text-anchor="middle" font-size="12" font-weight="700">${v}</text></g>`).join("")}<g class="wmx" opacity="0"><rect x="${x0 + 7 * 48}" y="${base - X * sc}" width="${bw}" height="${X * sc}" rx="4" fill="#C0392B"/><text x="${x0 + 7 * 48 + bw / 2}" y="${base - X * sc - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#C0392B">${X}</text></g>
      <g class="wmm"><line x1="40" x2="540" stroke="#F2A516" stroke-width="3" stroke-dasharray="8 5"/><text x="40" font-size="13" font-weight="800" fill="#B07400" class="wmmt"></text></g><g class="wmd"><line x1="40" x2="540" stroke="#12805A" stroke-width="3"/><text x="44" font-size="13" font-weight="800" fill="#12805A" class="wmdt"></text></g><text class="wml" x="280" y="230" text-anchor="middle" font-size="13" font-weight="700" fill="#16213A"> </text></svg>`;
    const c = card("Priemer verzus medián: čo urobí jedna extrémna hodnota", s, "Priemer sa po pridaní jednej veľmi veľkej hodnoty výrazne zvýši. Medián (prostredná hodnota po zoradení) sa takmer nezmení, preto lepšie vystihuje typickú hodnotu.");
    const set = (g, v, lab) => { const y = base - v * sc; g.querySelector("line").setAttribute("y1", y); g.querySelector("line").setAttribute("y2", y); const t = g.querySelector("text"); t.setAttribute("y", g.classList.contains("wmd") ? y + 16 : y - 6); t.textContent = lab; };
    return loop(c, async () => { const mx = q(c, ".wmx"), mm = q(c, ".wmm"), md = q(c, ".wmd"), L = q(c, ".wml"); mx.setAttribute("opacity", 0); const a1 = V.reduce((a, b) => a + b) / V.length, s1 = V.slice().sort((a, b) => a - b), m1 = s1[3];
      set(mm, a1, `priemer ${a1.toFixed(1).replace(".", ",")}`); set(md, m1, `medián ${m1}`); L.textContent = "7 bežných hodnôt: priemer aj medián sú blízko"; await wait(2600);
      mx.setAttribute("opacity", 1); mx.animate([{ transform: "translateY(-40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 500 }); L.textContent = "pridáme jednu extrémnu hodnotu…"; await wait(1000);
      const all = V.concat([X]), a2 = all.reduce((a, b) => a + b) / all.length, s2 = all.slice().sort((a, b) => a - b), m2 = (s2[3] + s2[4]) / 2, t0 = performance.now();
      while (alive(c)) { const e = Math.min(1, (performance.now() - t0) / 1200); set(mm, a1 + (a2 - a1) * e, `priemer ${(a1 + (a2 - a1) * e).toFixed(1).replace(".", ",")}`); set(md, m1 + (m2 - m1) * e, `medián ${String(+(m1 + (m2 - m1) * e).toFixed(1)).replace(".", ",")}`); if (e >= 1) break; await wait(30); }
      L.textContent = "priemer vyskočil, medián ostal takmer rovnaký"; await wait(3400); }); }
  function histCard() {
    const V = [52, 67, 71, 45, 88, 63, 74, 59, 91, 66, 78, 70, 55, 83, 69, 62, 75, 48, 72, 80], B = [[40, 50], [50, 60], [60, 70], [70, 80], [80, 90], [90, 100]];
    const s = `<svg viewBox="0 0 560 250" role="img" aria-label="Histogram"><line x1="60" y1="210" x2="540" y2="210" stroke="#9AA7C4"/>${B.map(([a, b], i) => `<text x="${100 + i * 76}" y="228" text-anchor="middle" font-size="11.5" fill="#566381">${a}–${b}</text><rect class="whb" x="${70 + i * 76}" y="210" width="60" height="0" fill="#2F5BEA" rx="3"/><text class="whn" x="${100 + i * 76}" y="204" text-anchor="middle" font-size="12" font-weight="800"> </text>`).join("")}<text class="whv" x="300" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#16213A"> </text><text x="300" y="246" text-anchor="middle" font-size="11.5" fill="#566381">body z testu (triedy)</text></svg>`;
    const c = card("Histogram: hodnoty padajú do tried", s, "Histogram rozdelí hodnoty do tried (intervalov) a výška stĺpca ukazuje, koľko hodnôt do triedy patrí. Hneď vidno, kde je hodnôt najviac.");
    return loop(c, async () => { const R = qa(c, ".whb"), N = qa(c, ".whn"), T = q(c, ".whv"), cnt = B.map(() => 0); R.forEach(r => { r.setAttribute("height", 0); r.setAttribute("y", 210); }); N.forEach(n => n.textContent = " ");
      for (let i = 0; i < V.length && alive(c); i++) { const v = V[i], k = B.findIndex(([a, b]) => v >= a && v < b); T.textContent = v; const t = mk("text", { "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "#C0392B" }, v); q(c, "svg").appendChild(t); await anim(t, [{ transform: "translate(300px,60px)" }, { transform: `translate(${100 + k * 76}px,${200 - cnt[k] * 22}px)` }], { duration: i < 4 ? 650 : 280, fill: "none" }); t.remove(); cnt[k]++; R[k].setAttribute("height", cnt[k] * 22); R[k].setAttribute("y", 210 - cnt[k] * 22); N[k].setAttribute("y", 204 - cnt[k] * 22); N[k].textContent = cnt[k]; }
      T.textContent = " "; await wait(3200); }); }
  const T7 = {
    "3rocnik-1-2-riesenie-problemu": { pojmy: () => stepsCard({ t: "Riešenie problému krok za krokom", cap: "Najprv pochopíme, čo je dané a čo hľadáme, potom navrhneme postup, vykonáme ho a výsledok skontrolujeme.", items: [["❓", "pochop problém"], ["📥", "čo je dané"], ["🧭", "navrhni postup"], ["⚙️", "vykonaj"], ["✅", "skontroluj"]] }) },
    "3rocnik-1-3-strategie": { strategie: halfCard },
    "3rocnik-1-4-zapis-algoritmov": { graficke: flowchartCard },
    "3rocnik-2-6-python-grafika": { suradnice: () => tkCard({ t: "Súradnice na plátne: y rastie nadol", cap: "Bod (0, 0) je v ľavom hornom rohu plátna. x rastie doprava, y rastie smerom nadol, nie nahor ako v matematike.", code: [["# bod (x, y)", null], ["# (300, 60)", ["pt", [300, 60]], "vpravo hore"], ["# (100, 180)", ["pt", [100, 180]], "vľavo dole: y je väčšie"]] }) },
    "3rocnik-2-7-suradnice-ciary": { lomena: () => tkCard({ t: "Lomená čiara: body sa spájajú postupne", cap: "create_line spojí za sebou všetky zadané body. Každý bod zapíšeš dvojicou x, y.", code: [["c.create_line(40, 200, 120, 60,", ["line", [40, 200, 120, 60, 200, 200, 280, 60, 360, 200], "#2F5BEA", 4], "5 bodov → 4 úsečky"], ["      200, 200, 280, 60,", null], ["      360, 200, width=4)", null]] }) },
    "3rocnik-2-8-obdlzniky-elipsy": { elipsa: () => tkCard({ t: "Obdĺžnik a elipsa sú zadané rovnakými dvoma rohmi", cap: "create_rectangle aj create_oval dostanú ľavý horný a pravý dolný roh. Elipsa sa vpíše do pomyselného obdĺžnika.", code: [["c.create_rectangle(40, 40, 180, 140,", ["rect", [40, 40, 180, 140], "#7FB3FF"], "obdĺžnik od (40, 40) po (180, 140)"], ["                   fill='lightblue')", null], ["c.create_oval(220, 60, 360, 200,", ["oval", [220, 60, 360, 200], "#FFD166"], "elipsa vpísaná do obdĺžnika"], ["              fill='gold')", null]] }) },
    "3rocnik-2-10-premenne-nahoda": { vyrazy: () => tkCard({ t: "Kruh zo stredu a polomeru", cap: "Ak poznáme stred (x, y) a polomer r, rohy pomyselného štvorca vypočítame ako x − r, y − r a x + r, y + r.", code: [["x, y, r = 200, 120, 70", null, "stred (200, 120), polomer 70"], ["c.create_oval(x - r, y - r,", ["oval", [130, 50, 270, 190], "#7FD8A8"], "(130, 50) a (270, 190)"], ["              x + r, y + r)", null]] }) },
    "3rocnik-2-11-python-uvod": { shell: () => codeCard({ t: "Shell: príkaz napíšeš a hneď vidíš výsledok", cap: "V Shelli sa každý príkaz vykoná hneď po stlačení Enter. Na celý program použi nový súbor a spusti ho klávesom F5.", draw: false, out: true, vars: false, code: "print('Ahoj, svet')\nprint(3 * 7)\nprint('Python', 3)" }) },
    "3rocnik-2-12-cisla-operacie": { operacie: () => codeCard({ t: "Priorita operácií v Pythone", cap: "Najprv sa počíta umocnenie **, potom násobenie a delenie (*, /, //, %), nakoniec sčítanie a odčítanie. Zátvorky poradie menia.", draw: false, out: true, vars: false, code: "print(2 + 3 * 4)\nprint((2 + 3) * 4)\nprint(2 ** 3 * 2)\nprint(17 % 5)" }) },
    "3rocnik-2-13-premenne-vymena": { vymena: () => codeCard({ t: "Výmena obsahu dvoch premenných cez pomocnú", cap: "Keby sme hneď napísali a = b, pôvodná hodnota a by sa stratila. Preto si ju najprv odložíme do pomocnej premennej p.", draw: false, out: true, code: "a = 5\nb = 8\np = a\na = b\nb = p\nprint(a, b)" }) },
    "3rocnik-2-14-typy-premennych": { typy: () => codeCard({ t: "Každá hodnota má svoj typ", cap: "Celé číslo je int, desatinné float, text str a logická hodnota bool. Funkcia type() prezradí typ hodnoty.", draw: false, out: true, vars: false, code: "print(type(42))\nprint(type(3.14))\nprint(type('ahoj'))\nprint(type(5 > 2))" }) },
    "3rocnik-2-15-retazce": { indexy: () => idxCard({ t: "Indexy a rezy reťazca", cap: "Znaky reťazca sú číslované od 0, odzadu od −1. Rez s[od:do] vyberie znaky od indexu od po index do, ten sa už nezahrnie.", name: "s", lit: "'Python'", items: "Python".split(""), steps: [["s[0]", [0], "'P'"], ["s[-1]", [5], "'n'"], ["s[1:4]", [1, 2, 3], "'yth'"]] }) },
    "3rocnik-2-16-pole": { prechadzanie: () => codeCard({ t: "Prechádzanie zoznamu: súčet prvkov", cap: "Cyklus for postupne priradí premennej x každý prvok zoznamu. K súčtu s pripočítame vždy aktuálny prvok.", draw: false, out: true, code: "z = [4, 7, 2, 6]\ns = 0\nfor x in z:\n    s = s + x\nprint(s)" }) },
    "3rocnik-2-17-cykly": { while: () => codeCard({ t: "while: opakuj, kým platí podmienka", cap: "Podmienka sa skontroluje pred každým opakovaním. Keď prestane platiť, cyklus skončí a program pokračuje ďalej.", draw: false, out: true, code: "n = 1\nwhile n < 20:\n    n = n * 2\nprint(n)" }) },
    "3rocnik-2-18-indexovanie": { rezy: () => idxCard({ t: "Rez zoznamu: z[od:do:krok]", cap: "Rez vytvorí nový zoznam z vybraných prvkov. Krok 2 berie každý druhý prvok, záporný krok ide odzadu.", name: "z", lit: "[10, 20, 30, 40, 50, 60]", items: ["10", "20", "30", "40", "50", "60"], steps: [["z[1:4]", [1, 2, 3], "[20, 30, 40]"], ["z[::2]", [0, 2, 4], "[10, 30, 50]"], ["z[::-1]", [5, 4, 3, 2, 1, 0], "[60, 50, …, 10]"]] }) },
    "3rocnik-2-19-podmienky": { if: () => codeCard({ t: "if – elif – else: prvá platná vetva vyhráva", cap: "Podmienky sa kontrolujú zhora nadol. Vykoná sa len prvá vetva, ktorej podmienka platí, ostatné sa preskočia.", draw: false, out: true, code: "teplota = 17\nif teplota >= 25:\n    print('leto')\nelif teplota >= 15:\n    print('príjemne')\nelse:\n    print('zima')" }) },
    "3rocnik-2-20-for-range": { range: () => codeCard({ t: "range so záporným krokom", cap: "range(10, 0, -3) začne na 10, odčítava 3 a skončí skôr, než by dosiahol 0.", draw: false, out: true, code: "for i in range(10, 0, -3):\n    print(i)" }) },
    "3rocnik-2-21-while-vnorene": { vnorene: () => codeCard({ t: "Vnorené cykly: malá násobilka", cap: "Pri každom kroku vonkajšieho cyklu prebehne celý vnútorný cyklus. Spolu sa telo vykoná 3 × 3-krát.", draw: false, out: true, fast: 1.5, code: "for r in range(1, 4):\n    for s in range(1, 4):\n        print(r, '*', s, '=', r * s)" }) },
    "3rocnik-2-22-funkcie": { return: () => codeCard({ t: "return: funkcia vráti výsledok", cap: "Funkcia vypočíta hodnotu a príkazom return ju vráti tam, odkiaľ bola zavolaná. Výsledok môžeme uložiť do premennej.", draw: false, out: true, code: "def obvod(a, b):\n    return 2 * (a + b)\n\no = obvod(3, 5)\nprint(o)" }) },
    "3rocnik-2-23-ntice-slovniky": { slovniky: () => codeCard({ t: "Slovník: kľúč → hodnota", cap: "Slovník ukladá dvojice kľúč a hodnota. Hodnotu nájdeme podľa kľúča a novú dvojicu pridáme priradením.", draw: false, out: true, code: "ceny = {'chlieb': 2, 'mlieko': 1}\nceny['syr'] = 3\nfor k in ceny:\n    print(k, ceny[k])" }) },
    "3rocnik-2-24-subory": { citanie: () => flowCard({ t: "Práca so súborom: otvor, čítaj, zatvor", cap: "Funkcia open súbor otvorí, cyklom čítame riadok po riadku a nakoniec ho zatvoríme (with to urobí samo).", n: { f: [80, 90, "📄", "body.txt"], p: [280, 90, "🐍", "program"], o: [480, 90, "🖥️", "výstup"] }, l: [["f", "p"], ["p", "o"]], h: 170,
      seq: [{ hi: ["f"], lab: "open('body.txt')", after: 600 }, { m: [["f", "p", "1️⃣"]], lab: "prvý riadok" }, { m: [["f", "p", "2️⃣"]], lab: "druhý riadok…" }, { m: [["p", "o", "📊"]], lab: "spracované, súbor zatvorený ✓" }] }) },
    "3rocnik-3-1-ikt-statistika": { priemer: meanCard },
    "3rocnik-3-2-excel-statistika": { countif: () => partsCard({ t: "COUNTIF: koľko buniek spĺňa podmienku", cap: "COUNTIF prejde zadanú oblasť a spočíta len bunky, ktoré spĺňajú podmienku v úvodzovkách.", parts: [["=COUNTIF(", "funkcia", "#7A3FC2"], ["B2:B25", "oblasť", "#2F5BEA"], [";", "", "#9AA7C4"], ["\">=50\"", "podmienka", "#C0392B"], [")", "", "#7A3FC2"]], fs: 18 }) },
    "3rocnik-3-3-analyza-dat": { histogram: histCard },
    "3rocnik-4-1-licencie-aktualizacie": { verzie: () => partsCard({ t: "Číslo verzie: hlavná, vedľajšia, oprava", cap: "Zmena prvého čísla je upgrade s veľkými novinkami, druhé číslo pribúda pri menších vylepšeniach a tretie pri opravách chýb (update).", parts: [["2", "hlavná", "#C0392B"], [".", "", "#9AA7C4"], ["4", "vedľajšia", "#2F5BEA"], [".", "", "#9AA7C4"], ["17", "oprava", "#12805A"]], fs: 26, stagger: true, h: 160 }) }
  };
  Object.assign(THEMES, T7);
  /* ===== 4. ročník: Python k1–k9 (aj interaktívna učebnica) ===== */
  const K4 = {
    k1: () => codeCard({ t: "Premenné, priradenie a paralelné priradenie", cap: "Priradenie uloží hodnotu do premennej. Pri paralelnom priradení a, b = b, a sa najprv vyhodnotí celá pravá strana, preto sa hodnoty vymenia bez pomocnej premennej.", draw: false, out: true, code: "meno = 'Eva'\nvek = 17\nvek += 1\nprint(meno, vek)\na, b = 3, 8\na, b = b, a\nprint(a, b)" }),
    k2: () => codeCard({ t: "Opakovaný výpočet: súčet čísel 1 až 5", cap: "Premennú s na začiatku vynulujeme a v každom prechode cyklu k nej pripočítame aktuálne i. Po cykle obsahuje celý súčet.", draw: false, out: true, code: "s = 0\nfor i in range(1, 6):\n    s += i\nprint(s)" }),
    k3: () => codeCard({ t: "while: počet cifier čísla", cap: "Kým je číslo kladné, odsekneme mu poslednú cifru celočíselným delením 10 a pripočítame 1 k počítadlu.", draw: false, out: true, code: "n = 4096\np = 0\nwhile n > 0:\n    n = n // 10\n    p += 1\nprint(p)" }),
    k4: diceCard,
    k5: () => codeCard({ t: "Zoznam: zmena prvku a pridanie na koniec", cap: "Prvky zoznamu sú očíslované od 0. Priradením z[0] = … prvok zmeníme, metóda append pridá nový prvok na koniec.", draw: false, out: true, code: "z = [3, 8, 1, 6]\nz[0] = 10\nz.append(5)\nprint(z, len(z))" }),
    k6: () => codeCard({ t: "Metódy zoznamov: append, sort, pop", cap: "Metódy menia samotný zoznam: sort ho zoradí, pop odoberie posledný prvok a vráti ho.", draw: false, out: true, code: "z = [5, 2, 8]\nz.append(1)\nz.sort()\nprint(z)\nx = z.pop()\nprint(x, z)" }),
    k7: () => codeCard({ t: "Funkcia s návratovou hodnotou", cap: "Pri volaní sa hodnoty argumentov priradia parametrom a a b. Príkaz return ukončí funkciu a vráti výsledok tam, odkiaľ bola volaná.", draw: false, out: true, code: "def vacsie(a, b):\n    if a > b:\n        return a\n    else:\n        return b\n\nprint(vacsie(7, 12))" }),
    k8: () => codeCard({ t: "Slovník ako počítadlo výskytov", cap: "Pre každé písmeno skontrolujeme, či už je kľúčom v slovníku. Ak áno, zvýšime počet, inak ho pridáme s hodnotou 1.", draw: false, out: true, fast: 1.4, code: "p = {}\nfor ch in 'kokos':\n    if ch in p:\n        p[ch] = p[ch] + 1\n    else:\n        p[ch] = 1\nprint(p)" }),
    k9: () => flowCard({ t: "Textový súbor: otvor, čítaj po riadkoch, zatvor", cap: "open otvorí súbor, cyklus for prechádza riadky jeden po druhom a with súbor na konci sám zatvorí. Pri zápise použijeme režim 'w' alebo 'a'.", n: { f: [80, 90, "📄", "data.txt"], p: [280, 90, "🐍", "program"], o: [480, 90, "📝", "vysledok.txt"] }, l: [["f", "p"], ["p", "o"]], h: 170,
      seq: [{ hi: ["f"], lab: "with open('data.txt') as f:", after: 600 }, { m: [["f", "p", "1️⃣"]], lab: "prvý riadok" }, { m: [["f", "p", "2️⃣"]], lab: "druhý riadok…" }, { m: [["p", "o", "✍️"]], lab: "zápis výsledku, súbory sa zatvoria ✓" }] })
  };
  THEMES["4rocnik-python-ucebnica"] = K4;
  ["k1-jazyk-python", "k2-opakovane-vypocty", "k3-podmienky-while", "k4-moduly", "k5-zoznamy", "k6-metody-zoznamov", "k7-funkcie", "k8-slovniky", "k9-textove-subory"].forEach(n => { const k = n.split("-")[0]; THEMES["4rocnik-python-" + n] = { [k]: K4[k] }; });
  /* ===== DOPLNENÉ TEMATICKÉ KARTY (v1.8): 1. ročník, Kvarta, Tercia, Sekunda, 2. a 3. ročník ===== */
  const tween = (ms, fn) => new Promise(res => { const t0 = performance.now(); const st = () => { const e = Math.min(1, (performance.now() - t0) / ms), k = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; try { fn(k); } catch (er) {} if (e < 1 && document.contains(document.body)) requestAnimationFrame(st); else res(); }; requestAnimationFrame(st); });
  const pop = el => { if (!el) return; el.style.transformBox = "fill-box"; el.style.transformOrigin = "center"; el.animate([{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }], { duration: 420 }); };
  const op = (el, v) => { if (el) { el.style.transition = "opacity .35s"; el.style.opacity = v; } };
  const fly = (c, txt, x1, y1, x2, y2, ms, fs) => { const t = mk("text", { "text-anchor": "middle", "font-size": fs || 20, "font-weight": 800 }, txt); q(c, "svg").appendChild(t); return anim(t, [{ transform: `translate(${x1}px,${y1}px)`, opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .88 }, { transform: `translate(${x2}px,${y2}px)`, opacity: 0 }], { duration: ms || 900, easing: "ease-in-out" }).then(() => t.remove()); };
  const SK = n => String(n).replace(".", ",");
  /* 1. ročník 3.2 DPI: ten istý palec s rôznym počtom bodov */
  function dpiCard() {
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Body na palec"><rect x="180" y="12" width="180" height="180" rx="4" fill="#fff" stroke="#9AA7C4" stroke-width="2"/><g class="wdg" transform="translate(180,12)"></g>
      <line x1="180" y1="205" x2="360" y2="205" stroke="#16213A" stroke-width="2"/><line x1="180" y1="199" x2="180" y2="211" stroke="#16213A" stroke-width="2"/><line x1="360" y1="199" x2="360" y2="211" stroke="#16213A" stroke-width="2"/><text x="270" y="225" text-anchor="middle" font-size="13" font-weight="700" fill="#566381">1 palec = 2,54 cm</text>
      <text class="wdn" x="90" y="95" text-anchor="middle" font-size="34" font-weight="800" fill="#1E3FA8">6</text><text x="90" y="120" text-anchor="middle" font-size="13" font-weight="700" fill="#566381">bodov na palec</text>
      <text class="wdq" x="460" y="105" text-anchor="middle" font-size="15" font-weight="800" fill="#C0392B"> </text></svg>`;
    const c = card("DPI: koľko bodov sa zmestí do jedného palca", s, "Veľkosť palca sa nemení, mení sa počet bodov v ňom. Pri malom DPI sú body veľké a obraz je kockatý, pri veľkom DPI je jemný a ostrý.");
    const heart = (x, y) => { const X = (x - .5) * 2.6, Y = (.54 - y) * 2.4; return Math.pow(X * X + Y * Y - 1, 3) - X * X * Y * Y * Y <= 0; };
    return loop(c, async () => { for (const [n, lab, col] of [[6, "kockaté", "#C0392B"], [12, "stále hrubé", "#B07400"], [30, "takmer hladké", "#2F5BEA"], [60, "ostré ✓", "#12805A"]]) { if (!alive(c)) return;
        const g = q(c, ".wdg"), h = 180 / n; let o = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (heart((x + .5) / n, (y + .5) / n)) o += `<rect x="${(x * h + .3).toFixed(2)}" y="${(y * h + .3).toFixed(2)}" width="${(h - (n < 20 ? 1.2 : .2)).toFixed(2)}" height="${(h - (n < 20 ? 1.2 : .2)).toFixed(2)}" fill="#E0457B"/>`;
        g.innerHTML = o; g.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 350 }); const N = q(c, ".wdn"), Q = q(c, ".wdq"); N.textContent = n; pop(N); Q.textContent = lab; Q.setAttribute("fill", col); await wait(1700); } await wait(900); }); }
  /* 1. ročník 3.4 logo: jednoduché logo zostane čitateľné aj ako ikonka */
  function logoCard() {
    const ear = (x, y, r) => Array.from({ length: 5 }, (_, i) => `<ellipse cx="${x + (i % 2 ? 5 : -5)}" cy="${y - i * 9}" rx="4.5" ry="7" fill="#C98A1B" transform="rotate(${i % 2 ? 25 : -25} ${x + (i % 2 ? 5 : -5)} ${y - i * 9})"/>`).join("") + `<line x1="${x}" y1="${y + 8}" x2="${x}" y2="${y - 40}" stroke="#8B5A12" stroke-width="1.5"/>`;
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Logo vo veľkej a malej veľkosti">
      <g class="wlg1"><circle cx="150" cy="95" r="70" fill="#C0392B"/><text x="150" y="117" text-anchor="middle" font-size="62" font-weight="900" fill="#fff" font-family="Arial,sans-serif">PK</text></g>
      <g class="wlg2"><rect x="340" y="25" width="140" height="140" rx="10" fill="#FFF8E7" stroke="#8B5A12" stroke-width="1.5"/>${ear(375, 105)}${ear(395, 100)}${ear(415, 105)}<circle cx="450" cy="55" r="12" fill="#F2C14E"/><text x="410" y="133" text-anchor="middle" font-size="10" font-style="italic" fill="#8B5A12" font-family="Georgia,serif">Pekáreň Klások s.r.o.</text><text x="410" y="148" text-anchor="middle" font-size="7.5" fill="#8B5A12" font-family="Georgia,serif">tradícia od roku 1998 · Rimavská Sobota</text></g>
      <text class="wls" x="280" y="200" text-anchor="middle" font-size="15" font-weight="800" fill="#1E3FA8">veľkosť 160 px</text><text class="wlv1" x="150" y="222" text-anchor="middle" font-size="14" font-weight="800" fill="#12805A" opacity="0">stále čitateľné ✓</text><text class="wlv2" x="410" y="222" text-anchor="middle" font-size="14" font-weight="800" fill="#C0392B" opacity="0">detaily zaniknú ✗</text></svg>`;
    const c = card("Logo musí fungovať veľké aj ako malá ikonka", s, "Jednoduché logo (iniciály vo farebnom tvare) spoznáš aj v rohu prehliadača. Drobné detaily a tenké písmo sa pri zmenšení zlejú do fľaku.");
    return loop(c, async () => { const A = q(c, ".wlg1"), B = q(c, ".wlg2"), S2 = q(c, ".wls"), V1 = q(c, ".wlv1"), V2 = q(c, ".wlv2"); [A, B].forEach(g => { g.style.transformBox = "fill-box"; g.style.transformOrigin = "center"; g.style.transform = "scale(1)"; }); op(V1, 0); op(V2, 0); S2.textContent = "veľkosť 160 px"; await wait(1600);
      await tween(1800, k => { const sc = 1 - .8 * k; A.style.transform = B.style.transform = `scale(${sc})`; S2.textContent = `veľkosť ${Math.round(160 * sc)} px`; }); if (!alive(c)) return; op(V1, 1); await wait(500); op(V2, 1); await wait(3000);
      await tween(900, k => { const sc = .2 + .8 * k; A.style.transform = B.style.transform = `scale(${sc})`; S2.textContent = `veľkosť ${Math.round(160 * sc)} px`; }); }); }
  /* 1. ročník 4.2 zvukový editor: výber, strih, stlmenie */
  function editCard() {
    const N = 84, X0 = 30, dx = 6, Y = 100; const A0 = Array.from({ length: N }, (_, i) => { let a = 18 + 26 * Math.abs(Math.sin(i * .37)) * (0.55 + .45 * Math.sin(i * .11 + 1)); if (i >= 34 && i < 44) a = 68 - Math.abs(i - 38.5) * 4; return a; });
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Úprava zvuku v editore"><rect x="20" y="22" width="524" height="156" rx="8" fill="#0F172A"/><line x1="24" y1="${Y}" x2="540" y2="${Y}" stroke="#334155"/>
      <rect class="wsel" x="0" y="26" width="0" height="148" fill="#60A5FA" opacity="0" rx="3"/><g class="wbars"></g><text class="wkas" x="${X0 + 38.5 * dx}" y="44" text-anchor="middle" font-size="18" opacity="0">🤧</text>
      <text x="540" y="196" text-anchor="end" font-size="12" fill="#566381">čas →</text><text class="wel" x="280" y="218" text-anchor="middle" font-size="15" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Zvukový editor: označ, vystrihni, uprav", s, "Vodorovne je čas, zvislo amplitúda (hlasitosť). Rušivý zvuk označíš a vystrihneš, koniec nahrávky plynulo stlmíš efektom zoslabenie (fade out).");
    const draw = (arr, xs) => { q(c, ".wbars").innerHTML = arr.map((a, i) => a == null ? "" : `<line x1="${xs[i].toFixed(1)}" y1="${(Y - a).toFixed(1)}" x2="${xs[i].toFixed(1)}" y2="${(Y + a).toFixed(1)}" stroke="#34D399" stroke-width="3.4" stroke-linecap="round"/>`).join(""); };
    return loop(c, async () => { const sel = q(c, ".wsel"), L = q(c, ".wel"), K = q(c, ".wkas"); let A = A0.slice(), xs = A.map((_, i) => X0 + i * dx); op(sel, 0); sel.setAttribute("width", 0); op(K, 0);
      draw(A.map(() => 0), xs); L.textContent = "1. nahrávka s rušivým kýchnutím"; await tween(900, k => draw(A.map(a => a * k), xs)); op(K, 1); await wait(1400); if (!alive(c)) return;
      L.textContent = "2. označíš výber myšou"; sel.setAttribute("x", X0 + 33 * dx); op(sel, .35); await tween(700, k => sel.setAttribute("width", 11 * dx * k)); await wait(1000); if (!alive(c)) return;
      L.textContent = "3. strih: výber zmizne, zvyšok sa prisunie"; op(K, 0); A = A.map((a, i) => i >= 33 && i < 44 ? null : a); draw(A, xs); await tween(300, k => sel.setAttribute("width", 11 * dx * (1 - k))); op(sel, 0);
      const xs0 = xs.slice(); await tween(800, k => { xs = xs0.map((x, i) => i >= 44 ? x - 11 * dx * k : x); draw(A, xs); }); await wait(900); if (!alive(c)) return;
      L.textContent = "4. zoslabenie: koniec plynulo stíchne"; const A1 = A.slice(), last = A.length - 1; await tween(1300, k => draw(A1.map((a, i) => a == null ? null : i > last - 24 ? a * (1 - k * (i - (last - 24)) / 24) : a), xs)); await wait(2800); }); }
  /* 1. ročník 5.2 časová os strihového programu */
  function timelineCard2() {
    const X0 = 70, PX = 38, cl = [["🏫", 0, 3, "#2F5BEA"], ["👩‍🏫", 3, 6.5, "#7A3FC2"], ["🎨", 6.5, 9.5, "#12805A"], ["🎉", 9.5, 12, "#B07400"]];
    const s = `<svg viewBox="0 0 560 240" role="img" aria-label="Časová os"><rect x="190" y="6" width="180" height="92" rx="8" fill="#0B1020"/><text class="wpv" x="280" y="62" text-anchor="middle" font-size="40"> </text><text class="wpt" x="280" y="88" text-anchor="middle" font-size="12" font-weight="800" fill="#FFD43B"> </text>
      ${["V1", "T", "A1"].map((t, i) => `<text x="${X0 - 10}" y="${[134, 162, 190][i]}" text-anchor="end" font-size="12" font-weight="800" fill="#566381">${t}</text><rect x="${X0}" y="${[116, 148, 174][i]}" width="${12 * PX}" height="${[28, 22, 24][i]}" rx="4" fill="#F1F4F9"/>`).join("")}
      ${Array.from({ length: 13 }, (_, k) => `<text x="${X0 + k * PX}" y="110" text-anchor="middle" font-size="9.5" fill="#9AA7C4">${k}s</text>`).join("")}
      <g class="wclips"></g><line class="wph" x1="${X0}" y1="103" x2="${X0}" y2="202" stroke="#E53935" stroke-width="2.5"/><text class="wtl2" x="280" y="226" text-anchor="middle" font-size="14.5" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Časová os: zábery, titulky a zvuk v stopách", s, "Zábery ležia na časovej osi zľava doprava v stope videa, titulky a hudba majú vlastné stopy. Červená čiara (prehrávacia hlava) ukazuje, čo práve vidíš v náhľade.");
    return loop(c, async () => { const G = q(c, ".wclips"), PH = q(c, ".wph"), PV = q(c, ".wpv"), PT = q(c, ".wpt"), L = q(c, ".wtl2"); G.innerHTML = ""; PV.textContent = " "; PT.textContent = " "; PH.setAttribute("x1", X0); PH.setAttribute("x2", X0); await wait(500);
      L.textContent = "1. pridáš zábery do stopy videa"; for (const [e, a, b, col] of cl) { if (!alive(c)) return; const g = mk("g"); g.innerHTML = `<rect x="${X0 + a * PX + 1}" y="117" width="${(b - a) * PX - 2}" height="26" rx="4" fill="${col}"/><text x="${X0 + (a + b) / 2 * PX}" y="136" text-anchor="middle" font-size="16">${e}</text>`; G.appendChild(g); await anim(g, [{ transform: "translateY(-60px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 450 }); await wait(200); }
      L.textContent = "2. titulok a hudba do vlastných stôp"; const t = mk("g"); t.innerHTML = `<rect x="${X0 + .5 * PX}" y="149" width="${3 * PX}" height="20" rx="4" fill="#F2A516"/><text x="${X0 + 2 * PX}" y="163" text-anchor="middle" font-size="10" font-weight="800" fill="#16213A">Deň otvorených dverí</text>`; G.appendChild(t); t.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
      const m = mk("g"); m.innerHTML = `<rect x="${X0 + 1}" y="175" width="${12 * PX - 2}" height="22" rx="4" fill="#99F6E4"/>${Array.from({ length: 60 }, (_, k) => `<line x1="${X0 + 6 + k * 7.6}" x2="${X0 + 6 + k * 7.6}" y1="${186 - 5 * Math.abs(Math.sin(k * .7))}" y2="${186 + 5 * Math.abs(Math.sin(k * .7))}" stroke="#0E8A8A" stroke-width="2"/>`).join("")}<text x="${X0 + 6 * PX}" y="191" text-anchor="middle" font-size="11" font-weight="800" fill="#0B4F4F">♪ hudba</text>`; G.appendChild(m); m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); await wait(1300); if (!alive(c)) return;
      L.textContent = "3. prehrávanie: náhľad ukazuje miesto pod hlavou"; await tween(6000, k => { const sec = 12 * k, x = X0 + sec * PX; PH.setAttribute("x1", x); PH.setAttribute("x2", x); const cc = cl.find(([, a, b]) => sec >= a && sec < b) || cl[3]; if (PV.textContent !== cc[0]) PV.textContent = cc[0]; PT.textContent = sec >= .5 && sec < 3.5 ? "Deň otvorených dverí" : " "; }); await wait(2200); }); }
  /* 1. ročník 6.1 štýly nadpisov plnia navigačnú tablu */
  function navCard() {
    const H = [[0, "Úvod"], [0, "Vznik internetu"], [1, "Sieť ARPANET"], [1, "World Wide Web"], [0, "Záver"]], Y = [40, 82, 112, 154, 196];
    let page = `<rect x="20" y="10" width="300" height="214" rx="6" fill="#fff" stroke="#D6DCE6" stroke-width="2"/>`; Y.forEach((y, i) => { page += `<g class="wnh" data-i="${i}"><text x="36" y="${y}" font-size="${H[i][0] ? 13 : 14.5}" fill="#16213A">${H[i][1]}</text><rect class="wns" x="232" y="${y - 13}" width="76" height="17" rx="8" fill="#9AA7C4" opacity="0"/><text class="wnt" x="270" y="${y - .5}" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff" opacity="0">${H[i][0] ? "Nadpis 2" : "Nadpis 1"}</text></g>`; for (let k = 1; k <= (i === 4 ? 1 : 2); k++) page += `<rect x="36" y="${y + k * 10 - 2}" width="${250 - k * 30}" height="5" rx="2.5" fill="#E2E7EF"/>`; });
    const s = `<svg viewBox="0 0 560 240" role="img" aria-label="Štýly nadpisov a navigačná tabla">${page}<rect x="340" y="10" width="200" height="214" rx="6" fill="#F5F7FA" stroke="#D6DCE6" stroke-width="2"/><text x="352" y="32" font-size="12.5" font-weight="800" fill="#566381">Navigačná tabla</text><text class="wne" x="440" y="120" text-anchor="middle" font-size="12" fill="#9AA7C4">(prázdna)</text><g class="wnav"></g></svg>`;
    const c = card("Štýl Nadpis = kapitola v navigačnej table", s, "Iba zväčšený tučný text Word za nadpis nepovažuje. Keď odseku priradíš štýl Nadpis 1 alebo Nadpis 2, objaví sa v navigačnej table a dostane číslo kapitoly.");
    return loop(c, async () => { const NV = q(c, ".wnav"), E = q(c, ".wne"); NV.innerHTML = ""; op(E, 1); qa(c, ".wnh").forEach(g => { op(g.querySelector(".wns"), 0); op(g.querySelector(".wnt"), 0); g.querySelector("text").setAttribute("font-weight", 400); }); await wait(1300);
      let n1 = 0, n2 = 0; for (let i = 0; i < H.length && alive(c); i++) { const g = qa(c, ".wnh")[i], lvl = H[i][0]; const sc = g.querySelector(".wns"); sc.setAttribute("fill", lvl ? "#7A3FC2" : "#2F5BEA"); op(sc, 1); op(g.querySelector(".wnt"), 1); g.querySelector("text").setAttribute("font-weight", 800); pop(sc); await wait(450); op(E, 0);
        if (lvl) n2++; else { n1++; n2 = 0; } const num = lvl ? `${n1}.${n2}` : `${n1}`; await fly(c, "📑", 160, Y[i], 360 + lvl * 16, 52 + i * 26, 650, 16);
        const t = mk("text", { x: 356 + lvl * 18, y: 56 + i * 26, "font-size": lvl ? 12.5 : 13.5, "font-weight": lvl ? 600 : 800, fill: "#16213A" }, `${num}  ${H[i][1]}`); NV.appendChild(t); t.animate([{ opacity: 0, transform: "translateX(-8px)" }, { opacity: 1, transform: "none" }], { duration: 300 }); await wait(500); }
      await wait(600); const tg = NV.children[3], hg = qa(c, ".wnh")[3]; if (tg && alive(c)) { tg.setAttribute("fill", "#C0392B"); hg.querySelector("text").setAttribute("fill", "#C0392B"); pop(tg); await wait(1600); tg.setAttribute("fill", "#16213A"); hg.querySelector("text").setAttribute("fill", "#16213A"); } await wait(1800); }); }
  /* 1. ročník 6.2 poznámky pod čiarou sa prečíslujú samy */
  function footCard() {
    const LN = 8, s = `<svg viewBox="0 0 560 250" role="img" aria-label="Poznámky pod čiarou"><rect x="120" y="8" width="320" height="236" rx="6" fill="#fff" stroke="#D6DCE6" stroke-width="2"/>${Array.from({ length: LN }, (_, i) => `<rect x="140" y="${26 + i * 16}" width="${i === LN - 1 ? 180 : 280}" height="6" rx="3" fill="#E2E7EF"/>`).join("")}
      <line x1="140" y1="168" x2="230" y2="168" stroke="#566381" stroke-width="1.5"/><g class="wfm"></g><g class="wfn"></g></svg><div class="wfl2" style="text-align:center;font-weight:800;color:#1E3FA8;min-height:20px"></div>`;
    const c = card("Poznámky pod čiarou: Word ich čísluje sám", s, "V texte je malé horné číslo, pod čiarou na tej istej strane je text poznámky. Keď vložíš novú poznámku pred staršie, všetky sa samy prečíslujú.");
    const spots = { a: [300, 1, "zdroj: Encyklopédia Beliana, 2021"], b: [210, 5, "pojem: algoritmus = presný postup"], n: [190, 0, "vysvetlenie: TCP/IP sú pravidlá siete"] };
    const render = (keys, hi) => { const ord = keys.slice().sort((p, r) => spots[p][1] - spots[r][1] || spots[p][0] - spots[r][0]);
      q(c, ".wfm").innerHTML = ord.map((k, i) => { const x = spots[k][0], y = 26 + spots[k][1] * 16, cl = k === hi ? "#C0392B" : "#2F5BEA"; return `<rect x="${x - 44}" y="${y}" width="40" height="6" rx="3" fill="${cl}" opacity=".55"/><rect x="${x - 3}" y="${y - 8}" width="14" height="15" fill="#fff"/><text x="${x - 1}" y="${y + 3}" font-size="11" font-weight="800" fill="${cl}">${i + 1}</text>`; }).join("");
      q(c, ".wfn").innerHTML = ord.map((k, i) => `<text x="140" y="${190 + i * 17}" font-size="11.5" fill="${k === hi ? "#C0392B" : "#16213A"}"><tspan font-weight="800">${i + 1}</tspan>  ${spots[k][2]}</text>`).join(""); };
    return loop(c, async () => { const L = q(c, ".wfl2"); render([]); L.textContent = " "; await wait(900);
      L.textContent = "vložíš poznámku 1 (zdroj)"; render(["a"], "a"); await wait(1700); if (!alive(c)) return;
      L.textContent = "ďalšia poznámka nižšie dostane číslo 2"; render(["a", "b"], "b"); await wait(1900); if (!alive(c)) return;
      L.textContent = "nová poznámka na začiatku textu…"; await wait(900); render(["a", "b", "n"], "n"); qa(c, ".wfm text, .wfn text").forEach(pop); L.textContent = "…dostane 1 a ostatné sa prečíslujú na 2 a 3 ✓"; await wait(3400); }); }
  /* 1. ročník 6.3 zalomenie textu okolo obrázka */
  function wrapCard2() {
    const LN = 12, X = 150, W = 260, IX = 160, IY = 70, IW = 92, IH = 66;
    const img = cls => `<g class="${cls}"><rect x="${IX}" y="${IY}" width="${IW}" height="${IH}" rx="4" fill="#BEE3F8" stroke="#2F5BEA" stroke-width="2"/><path d="M${IX + 6} ${IY + IH - 6} L${IX + 34} ${IY + 22} L${IX + 52} ${IY + 44} L${IX + 66} ${IY + 30} L${IX + IW - 6} ${IY + IH - 6}Z" fill="#12805A"/><circle cx="${IX + IW - 18}" cy="${IY + 16}" r="7" fill="#F2C14E"/></g>`;
    const s = `<svg viewBox="0 0 560 240" role="img" aria-label="Zalomenie textu"><rect x="${X - 10}" y="8" width="${W + 20}" height="210" rx="6" fill="#fff" stroke="#D6DCE6" stroke-width="2"/>${img("wib")}${Array.from({ length: LN }, (_, i) => `<rect class="wln" x="${X}" y="${22 + i * 16}" width="${W}" height="6" rx="3" fill="#B8C2D3"/>`).join("")}${img("wif")}<text class="wwm" x="280" y="234" text-anchor="middle" font-size="15" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Zalomenie textu: ako sa text správa k obrázku", s, "V súlade s textom stojí obrázok v riadku ako veľké písmeno. Pri štvorcovom zalomení text obrázok obteká. Za textom je obrázok v pozadí, pred textom ho zakryje.");
    const lay = mode => qa(c, ".wln").map((r, i) => { const y = 22 + i * 16, hit = y + 6 > IY - 4 && y < IY + IH + 4; if (mode === "inline") return hit ? (y > IY + IH - 14 ? [IX + IW + 6, X + W - IX - IW - 6] : [X, 0]) : [X, W]; if (mode === "square") return hit ? [IX + IW + 10, X + W - IX - IW - 10] : [X, W]; return [X, W]; });
    return loop(c, async () => { const M = q(c, ".wwm"), B = q(c, ".wib"), F = q(c, ".wif"), R = qa(c, ".wln"); let cur = R.map(() => [X, W]);
      for (const [mode, lab] of [["inline", "V súlade s textom"], ["square", "Štvorcové"], ["behind", "Za textom"], ["front", "Pred textom"]]) { if (!alive(c)) return; M.textContent = lab; op(B, mode === "front" ? 0 : mode === "behind" ? .45 : 1); op(F, mode === "front" ? 1 : 0);
        const to = lay(mode), from = cur.map(v => v.slice()); await tween(650, k => R.forEach((r, i) => { r.setAttribute("x", (from[i][0] + (to[i][0] - from[i][0]) * k).toFixed(1)); r.setAttribute("width", Math.max(0, from[i][1] + (to[i][1] - from[i][1]) * k).toFixed(1)); })); cur = to; await wait(1900); } }); }
  /* 1. ročník 6.4 automatický obsah a aktualizácia čísel strán */
  function tocCard() {
    const P = [["Úvod", 2], ["Výsledky", 3], ["Záver", 4]];
    const s = `<svg viewBox="0 0 560 212" role="img" aria-label="Automatický obsah"><g class="wpg"></g><rect x="388" y="14" width="160" height="150" rx="6" fill="#fff" stroke="#2F5BEA" stroke-width="2"/><text x="400" y="38" font-size="14" font-weight="800" fill="#1E3FA8">Obsah</text><g class="wtc"></g>
      <g class="wbt" opacity="0"><rect x="398" y="176" width="140" height="26" rx="13" fill="#12805A"/><text x="468" y="194" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">🔄 Aktualizovať obsah</text></g><text class="wtl3" x="200" y="190" text-anchor="middle" font-size="14" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Obsah sa poskladá z nadpisov a vie sa aktualizovať", s, "Word do obsahu vloží každý odsek so štýlom nadpisu aj s číslom strany. Po zmene dokumentu klikneš na Aktualizovať obsah a čísla strán sa opravia.");
    const pg = (x, t, n, extra) => `<g class="wp1" ${extra || ""} style="transform:translateX(${x}px)"><rect x="0" y="30" width="84" height="116" rx="4" fill="#fff" stroke="#9AA7C4" stroke-width="1.5"/>${t ? `<text x="8" y="50" font-size="11" font-weight="800" fill="#16213A">${t}</text>` : ""}${[0, 1, 2, 3, 4].map(k => `<rect x="8" y="${(t ? 60 : 44) + k * 12}" width="${68 - (k % 2) * 14}" height="4" rx="2" fill="#E2E7EF"/>`).join("")}<text class="wpn" x="42" y="140" text-anchor="middle" font-size="10" fill="#566381">${n}</text></g>`;
    const toc = (nums, n) => q(c, ".wtc").innerHTML = P.slice(0, n).map(([t], i) => `<text x="400" y="${66 + i * 24}" font-size="12" fill="#16213A">${i + 1} ${t}</text><text x="536" y="${66 + i * 24}" text-anchor="end" font-size="12" font-weight="800" fill="#16213A" class="wtn">${nums[i]}</text><line x1="${412 + t.length * 6.5}" y1="${64 + i * 24}" x2="${522}" y2="${64 + i * 24}" stroke="#9AA7C4" stroke-dasharray="1 3"/>`).join("");
    return loop(c, async () => { const G = q(c, ".wpg"), L = q(c, ".wtl3"), BT = q(c, ".wbt"); G.innerHTML = P.map(([t, n], i) => pg(8 + i * 94, t, n)).join(""); q(c, ".wtc").innerHTML = ""; op(BT, 0); L.textContent = "Referencie → Obsah → Automatický obsah"; await wait(1000);
      for (let i = 0; i < P.length && alive(c); i++) { await fly(c, P[i][0], 50 + i * 94, 50, 440, 66 + i * 24, 700, 12); toc(["2", "3", "4"], i + 1); }
      await wait(1200); if (!alive(c)) return; L.textContent = "pridáš stranu s obrázkom za Úvod…"; const pages = qa(c, ".wp1"); await tween(700, k => { pages[1].style.transform = `translateX(${102 + 94 * k}px)`; pages[2].style.transform = `translateX(${196 + 94 * k}px)`; });
      pages[1].querySelector(".wpn").textContent = 4; pages[2].querySelector(".wpn").textContent = 5; G.insertAdjacentHTML("beforeend", `<g class="wp1" opacity="0" style="transform:translateX(102px)"><rect x="0" y="30" width="84" height="116" rx="4" fill="#fff" stroke="#12805A" stroke-width="2"/><text x="42" y="98" text-anchor="middle" font-size="30">🖼️</text><text x="42" y="140" text-anchor="middle" font-size="10" fill="#566381">3</text></g>`); const np = G.lastElementChild; await anim(np, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 }); np.style.opacity = 1;
      L.textContent = "…v obsahu ostali staré čísla strán"; qa(c, ".wtn").slice(1).forEach(t => { t.setAttribute("fill", "#C0392B"); pop(t); }); await wait(1800); if (!alive(c)) return;
      op(BT, 1); pop(BT); L.textContent = "Aktualizovať obsah ✓"; await wait(700); toc(["2", "4", "5"], 3); qa(c, ".wtn").slice(1).forEach(t => { t.setAttribute("fill", "#12805A"); pop(t); }); await wait(3000); }); }
  /* spoločná mriežka tabuľky (Excel) */
  const gridSvg = (o) => { const { x0, y0, cw, rh, cols, rows, hw = 26 } = o; let s = `<rect x="${x0}" y="${y0}" width="${hw + cols.length * cw}" height="${rh * (rows + 1)}" fill="#fff" stroke="#C5CCD8"/>`;
    cols.forEach((L, i) => s += `<rect class="wgch" data-i="${i}" x="${x0 + hw + i * cw}" y="${y0}" width="${cw}" height="${rh}" fill="#EEF1F6" stroke="#C5CCD8"/><text x="${x0 + hw + i * cw + cw / 2}" y="${y0 + rh - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#566381">${L}</text>`);
    for (let r = 1; r <= rows; r++) { s += `<rect class="wgrh" data-i="${r}" x="${x0}" y="${y0 + r * rh}" width="${hw}" height="${rh}" fill="#EEF1F6" stroke="#C5CCD8"/><text x="${x0 + hw / 2}" y="${y0 + r * rh + rh - 6}" text-anchor="middle" font-size="12" font-weight="700" fill="#566381">${r}</text>`; cols.forEach((_, i) => s += `<rect class="wgc" data-c="${i}" data-r="${r}" x="${x0 + hw + i * cw}" y="${y0 + r * rh}" width="${cw}" height="${rh}" fill="#fff" stroke="#E2E7EF"/>`); }
    return s; };
  const cellXY = (o, ci, r) => [o.x0 + (o.hw || 26) + ci * o.cw, o.y0 + r * o.rh];
  /* 1. ročník 7.1 adresa bunky: stĺpec + riadok */
  function addrCard() {
    const o = { x0: 120, y0: 46, cw: 56, rh: 24, cols: ["A", "B", "C", "D", "E", "F"], rows: 6 };
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Adresa bunky"><rect x="120" y="10" width="70" height="26" rx="3" fill="#fff" stroke="#9AA7C4"/><text class="wnb" x="155" y="28" text-anchor="middle" font-size="14" font-weight="800" font-family="Consolas,monospace" fill="#16213A">A1</text><text x="198" y="28" font-size="12" fill="#9AA7C4">◀ pole názvov</text>${gridSvg(o)}<rect class="wact" x="0" y="0" width="${o.cw}" height="${o.rh}" fill="none" stroke="#12805A" stroke-width="3" opacity="0"/><text class="wal" x="300" y="224" text-anchor="middle" font-size="14.5" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Adresa bunky: písmeno stĺpca + číslo riadka", s, "Bunka leží tam, kde sa stretne stĺpec s riadkom. Najprv píšeš písmeno stĺpca, potom číslo riadka. Aktívnu bunku vidíš v poli názvov.");
    const clr = () => { qa(c, ".wgc").forEach(r => r.setAttribute("fill", "#fff")); qa(c, ".wgch,.wgrh").forEach(r => r.setAttribute("fill", "#EEF1F6")); };
    return loop(c, async () => { const A = q(c, ".wact"), N = q(c, ".wnb"), L = q(c, ".wal"); for (const [ci, r] of [[2, 3], [4, 5], [0, 1], [5, 2]]) { if (!alive(c)) return; clr(); op(A, 0); const ad = o.cols[ci] + r; L.textContent = " ";
        qa(c, `.wgc[data-c="${ci}"]`).forEach(x => x.setAttribute("fill", "#E8EEFF")); q(c, `.wgch[data-i="${ci}"]`).setAttribute("fill", "#B9CBFF"); L.textContent = `stĺpec ${o.cols[ci]}`; await wait(800);
        qa(c, `.wgc[data-r="${r}"]`).forEach(x => x.setAttribute("fill", x.dataset.c == ci ? "#FFE08A" : "#FFF4CC")); q(c, `.wgrh[data-i="${r}"]`).setAttribute("fill", "#FFE08A"); L.textContent = `stĺpec ${o.cols[ci]} + riadok ${r}`; await wait(800);
        const [x, y] = cellXY(o, ci, r); A.setAttribute("x", x); A.setAttribute("y", y); op(A, 1); N.textContent = ad; pop(N); L.textContent = `bunka ${ad}`; await wait(1500); }
      clr(); const [x1, y1] = cellXY(o, 1, 2); A.setAttribute("x", x1); A.setAttribute("y", y1); A.setAttribute("width", 3 * o.cw); A.setAttribute("height", 3 * o.rh); qa(c, ".wgc").forEach(x => { if (+x.dataset.c >= 1 && +x.dataset.c <= 3 && +x.dataset.r >= 2 && +x.dataset.r <= 4) x.setAttribute("fill", "#E8F6EF"); }); N.textContent = "B2:D4"; L.textContent = "oblasť B2:D4 (ľavý horný : pravý dolný roh)"; await wait(2600); A.setAttribute("width", o.cw); A.setAttribute("height", o.rh); }); }
  /* 1. ročník 7.2 odkaz na bunku v inom hárku */
  function sheetRefCard() {
    const sheet = (x, name, head, rows, act) => `<g transform="translate(${x},34)"><rect width="${head.length * 76.7}" height="${24 * (rows.length + 1)}" fill="#fff" stroke="#C5CCD8"/>${head.map((h, i) => `<rect x="${i * 76.7}" width="76.7" height="24" fill="#EEF1F6" stroke="#C5CCD8"/><text x="${i * 76.7 + 38}" y="16" text-anchor="middle" font-size="11.5" font-weight="800" fill="#566381">${h}</text>`).join("")}${rows.map((r, j) => r.map((v, i) => `<rect x="${i * 76.7}" y="${24 + j * 24}" width="76.7" height="24" fill="#fff" stroke="#E2E7EF"/><text class="wv${name}${j}${i}" x="${i * 76.7 + 38}" y="${40 + j * 24}" text-anchor="middle" font-size="13" fill="#16213A">${v}</text>`).join("")).join("")}
      <rect y="${24 * (rows.length + 1) + 4}" width="96" height="22" rx="3" fill="${act ? "#12805A" : "#EEF1F6"}"/><text x="48" y="${24 * (rows.length + 1) + 19}" text-anchor="middle" font-size="12" font-weight="800" fill="${act ? "#fff" : "#566381"}">${name}</text></g>`;
    const s = `<svg viewBox="0 0 560 180" role="img" aria-label="Odkaz na iný hárok">${sheet(20, "Cenník", ["A tovar", "B cena €"], [["rožok", "0,20"], ["chlieb", "1,80"]])}${sheet(310, "Predaj", ["A tovar", "B kusy", "C tržba €"], [["rožok", "35", ""], ["chlieb", "6", ""]], true)}
      <rect x="20" y="4" width="520" height="24" rx="3" fill="#fff" stroke="#9AA7C4"/><text x="30" y="21" font-size="12" font-style="italic" fill="#9AA7C4">fx</text><text class="wfx" x="54" y="21" font-size="14" font-weight="800" font-family="Consolas,monospace" fill="#16213A"> </text>
      <rect class="wsel1" x="96.7" y="58" width="76.7" height="24" fill="none" stroke="#2F5BEA" stroke-width="3" stroke-dasharray="5 3" opacity="0"/><rect class="wsel2" x="463.4" y="58" width="76.7" height="24" fill="none" stroke="#12805A" stroke-width="3" opacity="0"/><text class="wsl" x="280" y="168" text-anchor="middle" font-size="14.5" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Odkaz na bunku v inom hárku", s, "Zápis Cenník!B2 znamená: hárok Cenník, bunka B2. Vzorec si odtiaľ zoberie hodnotu a keď ju v Cenníku zmeníš, výsledok sa sám prepočíta.");
    return loop(c, async () => { const F = q(c, ".wfx"), S1 = q(c, ".wsel1"), S2 = q(c, ".wsel2"), L = q(c, ".wsl"), P = q(c, ".wvCenník01"), R = q(c, ".wvPredaj02"); P.textContent = "0,20"; P.setAttribute("fill", "#16213A"); R.textContent = ""; F.textContent = " "; op(S1, 0); op(S2, 1); L.textContent = "tržba za rožky do bunky C2 v hárku Predaj"; await wait(1300);
      const f = "=Cenník!B2*B2"; for (let i = 1; i <= f.length && alive(c); i++) { F.textContent = f.slice(0, i); if (i === 8) { op(S1, 1); L.textContent = "Cenník! = iný hárok, B2 = bunka v ňom"; } await wait(i < 9 ? 140 : 110); } await wait(900);
      await fly(c, "0,20", 135, 75, 500, 75, 900, 13); R.textContent = "7,00"; pop(R); L.textContent = "0,20 € × 35 ks = 7,00 €"; await wait(1800); if (!alive(c)) return;
      L.textContent = "zdražie: v Cenníku zmeníš cenu…"; P.textContent = "0,25"; P.setAttribute("fill", "#C0392B"); pop(P); await wait(1100); await fly(c, "0,25", 135, 75, 500, 75, 800, 13); R.textContent = "8,75"; R.setAttribute("fill", "#12805A"); pop(R); L.textContent = "…a tržba sa prepočíta sama ✓"; await wait(2600); R.setAttribute("fill", "#16213A"); }); }
  /* 1. ročník 7.3 graf je prepojený s tabuľkou */
  function chartLinkCard() {
    const D = [["jan", 12], ["feb", 18], ["mar", 9], ["apr", 15]], bx = 290, base = 190, sc = 6;
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Graf z tabuľky"><g transform="translate(30,40)"><rect width="190" height="120" fill="#fff" stroke="#C5CCD8"/><rect width="190" height="24" fill="#EEF1F6"/><text x="47" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">mesiac</text><text x="142" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">predaj</text>${D.map(([m, v], i) => `<line x1="0" x2="190" y1="${24 + i * 24}" y2="${24 + i * 24}" stroke="#E2E7EF"/><text x="47" y="${40 + i * 24}" text-anchor="middle" font-size="13">${m}</text><text class="wcv" x="142" y="${40 + i * 24}" text-anchor="middle" font-size="13" font-weight="700">${v}</text>`).join("")}<line x1="95" y1="0" x2="95" y2="120" stroke="#E2E7EF"/><rect class="wcs" x="-2" y="-2" width="194" height="124" fill="none" stroke="#12805A" stroke-width="3" stroke-dasharray="6 4" opacity="0"/></g>
      <line x1="${bx - 10}" y1="${base}" x2="540" y2="${base}" stroke="#9AA7C4"/><text class="wct2" x="410" y="26" text-anchor="middle" font-size="14" font-weight="800" fill="#16213A" opacity="0">Predaj po mesiacoch</text>${D.map(([m], i) => `<rect class="wcb" x="${bx + i * 62}" y="${base}" width="42" height="0" rx="3" fill="#2F5BEA"/><text x="${bx + 21 + i * 62}" y="${base + 16}" text-anchor="middle" font-size="12" fill="#566381">${m}</text><text class="wcn" x="${bx + 21 + i * 62}" y="${base - 6}" text-anchor="middle" font-size="12" font-weight="800"> </text>`).join("")}<text class="wcl" x="280" y="224" text-anchor="middle" font-size="14.5" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Graf z tabuľky: zmeníš číslo a stĺpec sa prekreslí", s, "Pri tvorbe grafu označíš popisky aj hodnoty a vyberieš typ grafu. Graf zostane s tabuľkou prepojený: keď opravíš číslo, zmení sa aj graf.");
    const setBar = (i, v) => { const b = qa(c, ".wcb")[i], n = qa(c, ".wcn")[i]; b.setAttribute("height", v * sc); b.setAttribute("y", base - v * sc); n.setAttribute("y", base - v * sc - 6); n.textContent = Math.round(v); };
    return loop(c, async () => { const V = qa(c, ".wcv"), S2 = q(c, ".wcs"), T = q(c, ".wct2"), L = q(c, ".wcl"); D.forEach(([, v], i) => { V[i].textContent = v; V[i].setAttribute("fill", "#16213A"); const b = qa(c, ".wcb")[i]; b.setAttribute("height", 0); b.setAttribute("y", base); qa(c, ".wcn")[i].textContent = " "; }); op(S2, 0); op(T, 0); L.textContent = "1. označ údaje aj s popiskami"; await wait(700); op(S2, 1); await wait(1100); if (!alive(c)) return;
      L.textContent = "2. Vložiť → Graf → stĺpcový"; for (let i = 0; i < D.length && alive(c); i++) await tween(450, k => setBar(i, D[i][1] * k)); op(T, 1); await wait(1400); if (!alive(c)) return;
      L.textContent = "3. opravíš marec: 9 → 20"; V[2].textContent = "20"; V[2].setAttribute("fill", "#C0392B"); pop(V[2]); await wait(700); await tween(800, k => setBar(2, 9 + 11 * k)); qa(c, ".wcb")[2].setAttribute("fill", "#12805A"); L.textContent = "graf sa prekreslil sám ✓"; await wait(2800); qa(c, ".wcb")[2].setAttribute("fill", "#2F5BEA"); }); }
  /* 1. ročník 7.4 podmienené formátovanie */
  function condCard() {
    const D = [["Adam", 72], ["Bea", 45], ["Cyril", 88], ["Dana", 31], ["Ema", 56], ["Filip", 49]];
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Podmienené formátovanie"><g transform="translate(40,20)"><rect width="200" height="${24 * 7}" fill="#fff" stroke="#C5CCD8"/><rect width="200" height="24" fill="#EEF1F6"/><text x="55" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">meno</text><text x="150" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">body</text>${D.map(([m, v], i) => `<rect class="wcfc" x="100" y="${24 + i * 24}" width="100" height="24" fill="#fff" stroke="#E2E7EF"/><line x1="0" x2="100" y1="${48 + i * 24}" y2="${48 + i * 24}" stroke="#E2E7EF"/><text x="55" y="${40 + i * 24}" text-anchor="middle" font-size="13">${m}</text><text class="wcft" x="150" y="${40 + i * 24}" text-anchor="middle" font-size="13" font-weight="700">${v}</text>`).join("")}</g>
      <g transform="translate(290,30)"><rect width="250" height="96" rx="10" fill="#F5F7FA" stroke="#D6DCE6"/><text x="14" y="24" font-size="12.5" font-weight="800" fill="#566381">Pravidlo</text><rect x="14" y="36" width="22" height="18" rx="3" fill="#C6EFCE" stroke="#12805A"/><text x="44" y="50" font-size="13" fill="#16213A">hodnota ≥ 50 → zelená</text><rect x="14" y="64" width="22" height="18" rx="3" fill="#FFC7CE" stroke="#C0392B"/><text x="44" y="78" font-size="13" fill="#16213A">hodnota &lt; 50 → červená</text></g><text class="wcfl" x="415" y="170" text-anchor="middle" font-size="14.5" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Podmienené formátovanie: farba podľa hodnoty", s, "Pravidlo sa vyhodnotí pre každú bunku zvlášť. Keď sa hodnota zmení, Excel bunku hneď prefarbí. Nemusíš nič farbiť ručne.");
    const paint = (i, v) => { const r = qa(c, ".wcfc")[i], t = qa(c, ".wcft")[i]; r.setAttribute("fill", v >= 50 ? "#C6EFCE" : "#FFC7CE"); t.setAttribute("fill", v >= 50 ? "#0B6623" : "#9C0006"); };
    return loop(c, async () => { const L = q(c, ".wcfl"); qa(c, ".wcfc").forEach(r => r.setAttribute("fill", "#fff")); qa(c, ".wcft").forEach((t, i) => { t.textContent = D[i][1]; t.setAttribute("fill", "#16213A"); }); L.textContent = "Domov → Podmienené formátovanie"; await wait(1200);
      for (let i = 0; i < D.length && alive(c); i++) { paint(i, D[i][1]); pop(qa(c, ".wcfc")[i]); L.textContent = `${D[i][1]} ${D[i][1] >= 50 ? "≥ 50 → zelená" : "< 50 → červená"}`; await wait(650); } await wait(1100); if (!alive(c)) return;
      L.textContent = "Bea si opravila test: 45 → 63"; const t = qa(c, ".wcft")[1]; t.textContent = "63"; pop(t); await wait(700); paint(1, 63); pop(qa(c, ".wcfc")[1]); L.textContent = "bunka sa prefarbila sama ✓"; await wait(2800); }); }
  /* 1. ročník 8.1 hromadná korešpondencia */
  function mergeCard2() {
    const R = [["Anna", "72"], ["Peter", "55"], ["Eva", "81"]];
    const s = `<svg viewBox="0 0 560 252" role="img" aria-label="Hromadná korešpondencia"><rect x="20" y="10" width="250" height="120" rx="6" fill="#fff" stroke="#2F5BEA" stroke-width="2"/><text x="32" y="30" font-size="11" font-weight="800" fill="#2F5BEA">hlavný dokument</text>
      <text x="32" y="56" font-size="13.5" fill="#16213A">Milá/milý <tspan class="wf1" font-weight="800" fill="#C0392B">«Meno»</tspan>,</text><text x="32" y="80" font-size="13.5" fill="#16213A">v školskom kole si získal(a)</text><text x="32" y="102" font-size="13.5" fill="#16213A"><tspan class="wf2" font-weight="800" fill="#C0392B">«Body»</tspan> bodov. Gratulujeme!</text>
      <g transform="translate(20,146)"><rect width="250" height="${24 * 4}" fill="#fff" stroke="#C5CCD8"/><rect width="250" height="24" fill="#EEF1F6"/><text x="62" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">Meno</text><text x="187" y="16" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">Body</text>${R.map(([m, b], i) => `<rect class="wmr" y="${24 + i * 24}" width="250" height="24" fill="#fff"/><text x="62" y="${40 + i * 24}" text-anchor="middle" font-size="13">${m}</text><text x="187" y="${40 + i * 24}" text-anchor="middle" font-size="13">${b}</text>`).join("")}<line x1="125" y1="0" x2="125" y2="96" stroke="#E2E7EF"/></g>
      <g class="wlt"></g><text class="wml2" x="420" y="236" text-anchor="middle" font-size="14" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Hromadná korešpondencia: jedna šablóna, veľa listov", s, "Hlavný dokument má text pre všetkých rovnaký a na miestach polí «Meno» a «Body» si Word doplní údaje z jedného riadka tabuľky. Pre každý riadok vznikne samostatný list.");
    return loop(c, async () => { const F1 = q(c, ".wf1"), F2 = q(c, ".wf2"), LT = q(c, ".wlt"), L = q(c, ".wml2"); LT.innerHTML = ""; F1.textContent = "«Meno»"; F2.textContent = "«Body»"; [F1, F2].forEach(f => f.setAttribute("fill", "#C0392B")); qa(c, ".wmr").forEach(r => r.setAttribute("fill", "#fff")); L.textContent = "zdroj údajov: tabuľka adresátov"; await wait(1400);
      for (let i = 0; i < R.length && alive(c); i++) { qa(c, ".wmr").forEach((r, k) => r.setAttribute("fill", k === i ? "#FFF4CC" : "#fff")); L.textContent = `${i + 1}. riadok → ${i + 1}. list`; await wait(500); F1.textContent = R[i][0]; F2.textContent = R[i][1]; [F1, F2].forEach(f => { f.setAttribute("fill", "#12805A"); }); await wait(900);
        const g = mk("g"); g.innerHTML = `<rect x="0" y="0" width="150" height="86" rx="5" fill="#fff" stroke="#12805A" stroke-width="1.5"/><text x="10" y="22" font-size="11.5" fill="#16213A">Milá/milý <tspan font-weight="800">${R[i][0]}</tspan>,</text><rect x="10" y="32" width="120" height="4" rx="2" fill="#E2E7EF"/><text x="10" y="56" font-size="11.5" fill="#16213A"><tspan font-weight="800">${R[i][1]}</tspan> bodov…</text><text x="132" y="78" text-anchor="end" font-size="16">✉️</text>`; LT.appendChild(g);
        await anim(g, [{ transform: "translate(60px,20px) scale(.6)", opacity: 0 }, { transform: `translate(${330 + i * 22}px,${20 + i * 40}px)`, opacity: 1 }], { duration: 700, easing: "ease-out" }); F1.textContent = "«Meno»"; F2.textContent = "«Body»"; [F1, F2].forEach(f => f.setAttribute("fill", "#C0392B")); await wait(300); }
      qa(c, ".wmr").forEach(r => r.setAttribute("fill", "#fff")); L.textContent = "3 riadky = 3 osobné listy ✓"; await wait(2800); }); }
  /* 1. ročník 9.2 antivírus: signatúry a heuristika */
  function avCard() {
    const s = `<svg viewBox="0 0 560 240" role="img" aria-label="Antivírus kontroluje súbory" style="overflow:visible"><line x1="20" y1="90" x2="540" y2="90" stroke="#D6DCE6" stroke-width="16" stroke-linecap="round"/>
      <rect x="225" y="38" width="110" height="104" rx="12" fill="#1E3FA8" opacity=".9"/><text x="280" y="70" text-anchor="middle" font-size="22">🛡️</text><text x="280" y="92" text-anchor="middle" font-size="12" font-weight="800" fill="#fff">antivírus</text><rect class="wscan" x="231" y="100" width="98" height="4" rx="2" fill="#7CFFB2" opacity=".0"/>
      <rect x="215" y="172" width="130" height="62" rx="10" fill="#FDECEA" stroke="#C0392B" stroke-width="2"/><text x="280" y="189" text-anchor="middle" font-size="12" font-weight="800" fill="#C0392B">🔒 karanténa</text><g class="wq"></g><text x="500" y="62" text-anchor="middle" font-size="12" font-weight="800" fill="#12805A">čisté ✓</text>
      <text class="wav" x="280" y="20" text-anchor="middle" font-size="14" font-weight="800" fill="#1E3FA8"> </text><g class="wtk2"></g></svg>`;
    const c = card("Antivírus: signatúry aj podozrivé správanie", s, "Známy malvér antivírus spozná podľa signatúry (odtlačku). Nový malvér odhalí heuristika podľa podozrivého správania, napríklad keď program začne šifrovať tvoje súbory. Nebezpečné súbory presunie do karantény.");
    const items = [["📄", "úloha.docx: nič podozrivé", 0], ["🦠", "signatúra sa zhoduje so známym vírusom", 1], ["🖼️", "foto.jpg: nič podozrivé", 0], ["⚙️", "heuristika: program šifruje všetky súbory!", 1], ["🎵", "pieseň.mp3: nič podozrivé", 0]];
    return loop(c, async () => { const T = q(c, ".wtk2"), Q = q(c, ".wq"), L = q(c, ".wav"), SC = q(c, ".wscan"); Q.innerHTML = ""; T.innerHTML = ""; let nq = 0;
      for (const [e, lab, bad] of items) { if (!alive(c)) return; const t = mk("text", { "text-anchor": "middle", "font-size": 26 }, e); T.appendChild(t); L.textContent = " "; L.setAttribute("fill", "#1E3FA8");
        await anim(t, [{ transform: "translate(40px,99px)" }, { transform: "translate(280px,128px) scale(.8)" }], { duration: 900, easing: "ease-in-out" }); op(SC, 1); await tween(600, k => SC.setAttribute("y", 44 + 92 * Math.abs(Math.sin(k * Math.PI)))); op(SC, 0);
        L.textContent = lab; L.setAttribute("fill", bad ? "#C0392B" : "#12805A");
        if (bad) { await anim(t, [{ transform: "translate(280px,128px) scale(.8)" }, { transform: `translate(${248 + nq * 32}px,226px) scale(.75)` }], { duration: 700 }); nq++; }
        else await anim(t, [{ transform: "translate(280px,128px) scale(.8)" }, { transform: `translate(500px,99px)`, opacity: 0 }], { duration: 800 }); await wait(700); }
      L.textContent = "2 hrozby zachytené, čisté súbory prešli ✓"; L.setAttribute("fill", "#1E3FA8"); await wait(2600); }); }
  /* 1. ročník 9.3 druhy licencií */
  function licCard() {
    const C = ["zadarmo", "zdrojový kód", "smieš upraviť a šíriť"], R = [["💳", "komerčný", ["✗", "✗", "✗"]], ["⏳", "shareware", ["na skúšku", "✗", "✗"]], ["🆓", "freeware", ["✓", "✗", "✗"]], ["🔓", "open source", ["✓", "✓", "✓"]]];
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Druhy licencií">${C.map((h, i) => `<text x="${250 + i * 110}" y="26" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">${h}</text>`).join("")}
      ${R.map(([e, n, v], j) => `<g class="wlr" opacity="0"><rect x="16" y="${38 + j * 46}" width="528" height="40" rx="10" fill="${j % 2 ? "#F5F7FA" : "#fff"}" stroke="#E2E7EF"/><text x="40" y="${65 + j * 46}" text-anchor="middle" font-size="20">${e}</text><text x="62" y="${64 + j * 46}" font-size="14" font-weight="800" fill="#16213A">${n}</text>${v.map((x, i) => `<text class="wlc" x="${250 + i * 110}" y="${65 + j * 46}" text-anchor="middle" font-size="${x.length > 2 ? 12.5 : 18}" font-weight="800" fill="${x === "✓" ? "#12805A" : x === "✗" ? "#C0392B" : "#B07400"}" opacity="0">${x}</text>`).join("")}</g>`).join("")}</svg>`;
    const c = card("Licencia určuje, čo s programom smieš", s, "Komerčný program si kúpiš, shareware vyskúšaš a potom zaplatíš, freeware je zadarmo, ale kód neuvidíš. Open source je zadarmo aj so zdrojovým kódom, ktorý smieš upravovať a šíriť podľa licencie.");
    return loop(c, async () => { const G = qa(c, ".wlr"); G.forEach(g => { op(g, 0); g.querySelectorAll(".wlc").forEach(x => op(x, 0)); }); await wait(500);
      for (const g of G) { if (!alive(c)) return; op(g, 1); await wait(350); for (const x of g.querySelectorAll(".wlc")) { op(x, 1); pop(x); await wait(330); } await wait(350); } await wait(3200); }); }
  /* Tercia 5.1 ovládač výplne: relatívne adresy sa posúvajú */
  function fillCard() {
    const o = { x0: 40, y0: 24, cw: 94, rh: 28, cols: ["A", "B", "C", "D"], rows: 5 }, D = [["", "ks", "cena €", "spolu €"], ["zošit", 3, 0.8], ["pero", 2, 1.5], ["guma", 4, 0.5], ["fixka", 5, 1.2]];
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Kopírovanie vzorca">${gridSvg(o)}${D.map((r, j) => r.map((v, i) => `<text class="wfv${j}${i}" x="${o.x0 + 26 + i * o.cw + o.cw / 2}" y="${o.y0 + (j + 1) * o.rh + 19}" text-anchor="middle" font-size="13" font-weight="${j ? 400 : 800}" fill="${j ? "#16213A" : "#566381"}">${typeof v === "number" ? SK(v) : v}</text>`).join("")).join("")}
      ${[2, 3, 4, 5].map(r => `<text class="wfv${r - 1}3" x="${o.x0 + 26 + 3 * o.cw + o.cw / 2}" y="${o.y0 + r * o.rh + 19}" text-anchor="middle" font-size="13" font-weight="800"> </text>`).join("")}
      <rect class="wrb1" width="${o.cw}" height="${o.rh}" fill="#2F5BEA" opacity="0"/><rect class="wrb2" width="${o.cw}" height="${o.rh}" fill="#C0392B" opacity="0"/><rect class="wfsel" x="${o.x0 + 26 + 3 * o.cw}" y="${o.y0 + 2 * o.rh}" width="${o.cw}" height="${o.rh}" fill="none" stroke="#12805A" stroke-width="3"/><rect class="wfh" width="8" height="8" fill="#12805A" stroke="#fff"/>
      <rect x="360" y="196" width="180" height="26" rx="3" fill="#fff" stroke="#9AA7C4"/><text x="368" y="214" font-size="12" font-style="italic" fill="#9AA7C4">fx</text><text class="wffx" x="390" y="214" font-size="14" font-weight="800" font-family="Consolas,monospace"> </text><text class="wffl" x="190" y="214" text-anchor="middle" font-size="14" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Ovládač výplne: vzorec sa skopíruje a adresy sa posunú", s, "Keď vzorec =B2*C2 potiahneš ovládačom výplne nadol, Excel v každom riadku posunie adresy o riadok: =B3*C3, =B4*C4… Takým adresám hovoríme relatívne.");
    const col = (ci, r) => [o.x0 + 26 + ci * o.cw, o.y0 + r * o.rh];
    const show = async (r) => { const fx = q(c, ".wffx"), b1 = q(c, ".wrb1"), b2 = q(c, ".wrb2"), f = `=B${r}*C${r}`; fx.innerHTML = `=<tspan fill="#2F5BEA">B${r}</tspan>*<tspan fill="#C0392B">C${r}</tspan>`; const [x1, y1] = col(1, r), [x2, y2] = col(2, r); b1.setAttribute("x", x1); b1.setAttribute("y", y1); b2.setAttribute("x", x2); b2.setAttribute("y", y2); op(b1, .18); op(b2, .18);
      const t = q(c, `.wfv${r - 1}3`); t.textContent = f; t.setAttribute("fill", "#566381"); t.setAttribute("font-size", 11.5); await wait(750); const v = D[r - 1][1] * D[r - 1][2]; t.textContent = SK(v.toFixed(2)); t.setAttribute("fill", "#16213A"); t.setAttribute("font-size", 13); pop(t); await wait(450); };
    return loop(c, async () => { const S2 = q(c, ".wfsel"), H = q(c, ".wfh"), L = q(c, ".wffl"); [2, 3, 4, 5].forEach(r => q(c, `.wfv${r - 1}3`).textContent = " "); const [hx, hy] = col(3, 2); S2.setAttribute("height", o.rh); H.setAttribute("x", hx + o.cw - 4); H.setAttribute("y", hy + o.rh - 4); L.textContent = "vzorec v D2"; await show(2); await wait(500); if (!alive(c)) return;
      L.textContent = "ťaháš ovládač výplne nadol…"; await tween(1300, k => { const h = o.rh * (1 + 3 * k); S2.setAttribute("height", h); H.setAttribute("y", hy + h - 4); }); for (const r of [3, 4, 5]) { if (!alive(c)) return; L.textContent = `riadok ${r}: adresy sa posunuli`; await show(r); }
      op(q(c, ".wrb1"), 0); op(q(c, ".wrb2"), 0); L.textContent = "hotovo bez písania ✓"; await wait(2600); }); }
  /* Tercia 5.2 funkcie nad tou istou oblasťou */
  function funcCard() {
    const V = [7, 12, "chýba", 5, 9, 12], X = 70, Y0 = 40, RH = 26;
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Funkcie SUM, AVERAGE, MIN, MAX, COUNT"><text x="${X + 15}" y="${Y0 - 10}" text-anchor="middle" font-size="12" font-weight="800" fill="#566381"> </text>${V.map((v, i) => `<rect x="${X - 30}" y="${Y0 + i * RH}" width="30" height="${RH}" fill="#EEF1F6" stroke="#C5CCD8"/><text x="${X - 15}" y="${Y0 + i * RH + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="#566381">${i + 2}</text><rect class="wfc2" x="${X}" y="${Y0 + i * RH}" width="90" height="${RH}" fill="#fff" stroke="#E2E7EF"/><text class="wft2" x="${X + 45}" y="${Y0 + i * RH + 18}" text-anchor="middle" font-size="13.5" font-weight="700" fill="${typeof v === "number" ? "#16213A" : "#9AA7C4"}">${v}</text>`).join("")}
      <rect class="wants" x="${X - 2}" y="${Y0 - 2}" width="94" height="${V.length * RH + 4}" fill="none" stroke="#12805A" stroke-width="2.5" stroke-dasharray="6 4"/><text x="${X + 45}" y="${Y0 + V.length * RH + 20}" text-anchor="middle" font-size="12.5" font-weight="800" font-family="Consolas,monospace" fill="#12805A">B2:B7</text>
      <rect x="230" y="40" width="300" height="44" rx="10" fill="#fff" stroke="#9AA7C4"/><text class="wff" x="380" y="69" text-anchor="middle" font-size="19" font-weight="800" font-family="Consolas,monospace" fill="#16213A"> </text>
      <text class="wfr" x="380" y="135" text-anchor="middle" font-size="36" font-weight="900" fill="#1E3FA8"> </text><text class="wfq" x="380" y="170" text-anchor="middle" font-size="14" font-weight="700" fill="#566381"> </text></svg>`;
    const c = card("Jedna oblasť, päť otázok: SUM, AVERAGE, MAX, MIN, COUNT", s, "Každá funkcia prejde tú istú oblasť buniek, ale odpovie na inú otázku. Bunky s textom a prázdne bunky funkcie vynechajú, COUNT počíta iba bunky s číslom.");
    const nums = V.map((v, i) => [v, i]).filter(([v]) => typeof v === "number");
    const F = [["SUM", "koľko spolu?", nums.map(x => x[1]), 45], ["AVERAGE", "koľko v priemere?", nums.map(x => x[1]), 9], ["MAX", "najviac?", [1, 5], 12], ["MIN", "najmenej?", [3], 5], ["COUNT", "v koľkých bunkách je číslo?", nums.map(x => x[1]), 5]];
    return loop(c, async () => { const C2 = qa(c, ".wfc2"), FF = q(c, ".wff"), FR = q(c, ".wfr"), FQ = q(c, ".wfq"); for (const [fn, qq, idx, res] of F) { if (!alive(c)) return; C2.forEach(r => r.setAttribute("fill", "#fff")); FF.innerHTML = `=<tspan fill="#7A3FC2">${fn}</tspan>(<tspan fill="#12805A">B2:B7</tspan>)`; FQ.textContent = qq; FR.textContent = " "; await wait(700);
        for (const i of (fn === "MAX" || fn === "MIN" ? nums.map(x => x[1]) : idx)) { C2[i].setAttribute("fill", "#FFF4CC"); await wait(170); } if (fn === "MAX" || fn === "MIN") { C2.forEach(r => r.setAttribute("fill", "#fff")); idx.forEach(i => { C2[i].setAttribute("fill", "#C6EFCE"); pop(C2[i]); }); } if (fn === "COUNT") C2[2].setAttribute("fill", "#F5F7FA");
        FR.textContent = res; pop(FR); await wait(1800); } }); }
  /* Tercia 5.3 typ grafu podľa toho, čo chceš ukázať */
  function chartTypeCard() {
    const D = [["po", 8], ["ut", 12], ["st", 6], ["št", 14]], cols = ["#2F5BEA", "#C0392B", "#12805A", "#B07400"], base = 180;
    const tot = D.reduce((a, b) => a + b[1], 0); let a0 = -Math.PI / 2, pie = "";
    D.forEach(([n, v], i) => { const a1 = a0 + v / tot * 2 * Math.PI, cx = 280, cy = 108, r = 72, la = a1 - a0 > Math.PI ? 1 : 0, am = (a0 + a1) / 2; pie += `<path d="M${cx} ${cy} L${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)} A${r} ${r} 0 ${la} 1 ${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)}Z" fill="${cols[i]}" stroke="#fff" stroke-width="2"/><text x="${(cx + (r + 18) * Math.cos(am)).toFixed(1)}" y="${(cy + (r + 18) * Math.sin(am) + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800">${n}</text>`; a0 = a1; });
    const pts = D.map(([, v], i) => [190 + i * 60 + 20, base - v * 9]);
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Typy grafov"><g class="wgb">${D.map(([n, v], i) => `<rect class="wgbar" x="${190 + i * 60}" y="${base - v * 9}" width="40" height="${v * 9}" rx="3" fill="${cols[0]}"/><text x="${210 + i * 60}" y="${base + 16}" text-anchor="middle" font-size="12">${n}</text>`).join("")}<line x1="176" y1="${base}" x2="430" y2="${base}" stroke="#9AA7C4"/></g>
      <g class="wgl" opacity="0"><polyline class="wgpl" points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="${cols[1]}" stroke-width="4" stroke-linejoin="round"/>${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5" fill="${cols[1]}"/><text x="${x}" y="${base + 16}" text-anchor="middle" font-size="12">${D[i][0]}</text>`).join("")}<line x1="176" y1="${base}" x2="430" y2="${base}" stroke="#9AA7C4"/></g>
      <g class="wgp" opacity="0">${pie}</g><text class="wgt" x="280" y="218" text-anchor="middle" font-size="15" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Ten istý údaj, iný graf: vyber podľa otázky", s, "Stĺpcový graf porovnáva kategórie, čiarový ukazuje vývoj v čase a koláčový podiely z celku. Nevhodný typ grafu robí aj správne čísla zmätočnými.");
    return loop(c, async () => { const B = q(c, ".wgb"), Ln = q(c, ".wgl"), P = q(c, ".wgp"), T = q(c, ".wgt"), PL = q(c, ".wgpl");
      op(Ln, 0); op(P, 0); op(B, 1); T.textContent = "📊 stĺpcový: porovnanie – ktorý deň najviac?"; qa(c, ".wgbar").forEach((b, i) => b.animate([{ transform: "scaleY(0)", transformOrigin: `0 ${base}px` }, { transform: "none", transformOrigin: `0 ${base}px` }], { duration: 600, delay: i * 120 })); await wait(2800); if (!alive(c)) return;
      op(B, 0); op(Ln, 1); T.textContent = "📈 čiarový: vývoj v čase – rastie, či klesá?"; const L0 = PL.getTotalLength(); PL.style.strokeDasharray = L0; await anim(PL, [{ strokeDashoffset: L0 }, { strokeDashoffset: 0 }], { duration: 1200 }); await wait(1800); if (!alive(c)) return;
      op(Ln, 0); op(P, 1); T.textContent = "🥧 koláčový: podiel z celku – aká časť týždňa?"; P.style.transformBox = "fill-box"; P.style.transformOrigin = "center"; P.animate([{ transform: "rotate(-90deg) scale(.4)" }, { transform: "none" }], { duration: 700 }); await wait(2800); }); }
  /* Tercia 7.4 kód stránky a čo z neho vidí prehliadač */
  function pageBuildCard() {
    const P = [["<h1>Môj pes Bady</h1>", "h1"], ["<p>Bady je beagle…</p>", "p"], ["<h2>Čo rád robí</h2>", "h2"], ["<ul><li>…</li></ul>", "ul"], ["<img src=\"bady.jpg\">", "img"], ["<footer>Zdroje…</footer>", "f"]];
    const s = `<svg viewBox="0 0 560 250" role="img" aria-label="Kód a stránka"><rect x="12" y="10" width="250" height="230" rx="8" fill="#0F172A"/>${P.map(([t], i) => `<text class="wpc" x="24" y="${38 + i * 32}" font-size="12.5" font-family="Consolas,monospace" fill="#7DD3FC" opacity="0">${escA(t)}</text>`).join("")}
      <rect x="290" y="10" width="258" height="230" rx="8" fill="#fff" stroke="#D6DCE6" stroke-width="2"/><rect x="290" y="10" width="258" height="22" rx="8" fill="#EEF1F6"/><circle cx="304" cy="21" r="4" fill="#FF5F57"/><circle cx="316" cy="21" r="4" fill="#FEBC2E"/><circle cx="328" cy="21" r="4" fill="#28C840"/>
      <g class="wpb" opacity="0"><text x="304" y="58" font-size="19" font-weight="900" fill="#16213A">Môj pes Bady</text></g><g class="wpb" opacity="0"><rect x="304" y="68" width="220" height="5" rx="2.5" fill="#C5CCD8"/><rect x="304" y="78" width="180" height="5" rx="2.5" fill="#C5CCD8"/></g>
      <g class="wpb" opacity="0"><text x="304" y="106" font-size="14" font-weight="800" fill="#16213A">Čo rád robí</text></g><g class="wpb" opacity="0">${[0, 1, 2].map(k => `<circle cx="310" cy="${120 + k * 12}" r="2.5" fill="#16213A"/><rect x="318" y="${118 + k * 12}" width="${110 - k * 20}" height="4" rx="2" fill="#C5CCD8"/>`).join("")}</g>
      <g class="wpb" opacity="0"><rect x="304" y="152" width="96" height="56" rx="4" fill="#FDE7C4"/><text x="352" y="188" text-anchor="middle" font-size="26">🐶</text></g><g class="wpb" opacity="0"><line x1="304" y1="218" x2="534" y2="218" stroke="#E2E7EF"/><text x="304" y="232" font-size="10" fill="#566381">Zdroje: …</text></g></svg>`;
    const c = card("Z kódu stránky na to, čo vidí návštevník", s, "Každá značka HTML vytvorí v prehliadači svoju časť: h1 hlavný nadpis, p odsek, h2 podnadpis, ul zoznam, img obrázok a päta zdroje. Stránku staviaš zhora nadol.");
    return loop(c, async () => { const C2 = qa(c, ".wpc"), B = qa(c, ".wpb"); C2.forEach(x => { op(x, 0); x.setAttribute("fill", "#7DD3FC"); }); B.forEach(x => op(x, 0)); await wait(600);
      for (let i = 0; i < P.length && alive(c); i++) { op(C2[i], 1); C2[i].setAttribute("fill", "#FFD43B"); await wait(500); op(B[i], 1); B[i].animate([{ transform: "translateX(-14px)" }, { transform: "none" }], { duration: 350 }); await wait(600); C2[i].setAttribute("fill", "#7DD3FC"); } await wait(2800); }); }
  /* Sekunda 5.3 osnova sa mení na snímky */
  function deckCard() {
    const S = [["Titulná", "🏷️", "#2F5BEA"], ["Obsah", "📋", "#7A3FC2"], ["Jadro 1", "🌋", "#C0392B"], ["Jadro 2", "🗻", "#B07400"], ["Jadro 3", "🌊", "#0E8A8A"], ["Zhrnutie", "⭐", "#12805A"], ["Zdroje", "📚", "#566381"]];
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Osnova a snímky"><rect x="14" y="10" width="150" height="206" rx="8" fill="#FFF8E7" stroke="#E7C77B"/><text x="26" y="32" font-size="13" font-weight="800" fill="#8B5A12">Osnova: Sopky</text>${S.map(([n], i) => `<text class="wos" x="30" y="${58 + i * 22}" font-size="12.5" fill="#16213A">${i + 1}. ${n}</text>`).join("")}
      <g class="wsl3"></g><text class="wsl4" x="360" y="222" text-anchor="middle" font-size="14" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Z osnovy na snímky: jeden bod = jedna snímka", s, "Každý bod osnovy sa stane jednou snímkou. Titulná snímka a obsah sú na začiatku, potom 3 až 5 snímok jadra, zhrnutie a nakoniec zdroje.");
    return loop(c, async () => { const G = q(c, ".wsl3"), L = q(c, ".wsl4"), O = qa(c, ".wos"); G.innerHTML = ""; O.forEach(o => o.setAttribute("font-weight", 400)); L.textContent = " "; await wait(700);
      for (let i = 0; i < S.length && alive(c); i++) { const [n, e, col] = S[i], x = 186 + (i % 4) * 92, y = 22 + Math.floor(i / 4) * 92; O[i].setAttribute("font-weight", 800); L.textContent = `${i + 1}. snímka: ${n}`;
        const g = mk("g"); g.innerHTML = `<rect x="${x}" y="${y}" width="84" height="62" rx="5" fill="#fff" stroke="${col}" stroke-width="2"/><rect x="${x}" y="${y}" width="84" height="15" rx="5" fill="${col}"/><text x="${x + 42}" y="${y + 11}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">${n}</text><text x="${x + 42}" y="${y + 48}" text-anchor="middle" font-size="22">${e}</text>`; G.appendChild(g);
        await anim(g, [{ transform: `translate(${90 - x}px,${52 + i * 22 - y}px) scale(.3)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 520, easing: "ease-out" }); O[i].setAttribute("font-weight", 400); await wait(250); }
      L.textContent = "7 snímok: v rozsahu 6 až 10 ✓"; await wait(3000); }); }
  /* 2. ročník 3.3 zásady: preplnená snímka → snímka podľa 6 × 6 */
  function slideFixCard2() {
    const B = ["SSD nemá pohyblivé časti", "je rýchlejší ako HDD", "znesie otrasy", "HDD je lacnejší na GB"];
    const s = `<svg viewBox="0 0 560 230" role="img" aria-label="Pravidlo 6 x 6"><rect x="14" y="20" width="236" height="160" rx="6" fill="#fff" stroke="#C0392B" stroke-width="2"/><text x="26" y="38" font-size="10" font-weight="800" fill="#16213A">Pevné disky a SSD disky a ich porovnanie</text>${Array.from({ length: 13 }, (_, i) => `<rect class="wcr" x="26" y="${46 + i * 9.5}" width="${200 - (i * 37) % 60}" height="3.4" rx="1.7" fill="#9AA7C4"/>`).join("")}<text x="132" y="200" text-anchor="middle" font-size="12.5" font-weight="800" fill="#C0392B">✗ 13 riadkov, písmo 11 b</text>
      <path d="M262 100 L298 100" stroke="#9AA7C4" stroke-width="3"/><path d="M292 93 L302 100 L292 107" fill="#9AA7C4"/>
      <rect x="310" y="20" width="236" height="160" rx="6" fill="#fff" stroke="#12805A" stroke-width="2"/><rect x="310" y="20" width="236" height="34" rx="6" fill="#E8F6EF"/><text class="wgt3" x="324" y="44" font-size="17" font-weight="900" fill="#16213A" opacity="0">SSD verzus HDD</text>${B.map((b, i) => `<text class="wgb3" x="326" y="${80 + i * 27}" font-size="14" fill="#16213A" opacity="0">• ${b}</text>`).join("")}<text class="wgl3" x="428" y="200" text-anchor="middle" font-size="12.5" font-weight="800" fill="#12805A" opacity="0">✓ 4 body, max. 6 slov, písmo ≥ 24 b</text>
      <text class="wgm" x="280" y="222" text-anchor="middle" font-size="14" font-weight="800" fill="#1E3FA8"> </text></svg>`;
    const c = card("Pravidlo 6 × 6: snímka dopĺňa tvoj prejav", s, "Na snímke je najviac 6 riadkov a v riadku najviac 6 slov, písmo má aspoň 24 bodov. Celé vety hovoríš ty, publikum má počúvať teba, nie čítať.");
    return loop(c, async () => { const R = qa(c, ".wcr"), T = q(c, ".wgt3"), G = qa(c, ".wgb3"), L3 = q(c, ".wgl3"), M = q(c, ".wgm"); R.forEach(r => { op(r, 1); r.setAttribute("fill", "#9AA7C4"); }); op(T, 0); G.forEach(g => op(g, 0)); op(L3, 0); M.textContent = "preplnená snímka: publikum číta a nepočúva"; await wait(2000);
      M.textContent = "vyberieš len kľúčové myšlienky"; for (const k of [0, 3, 6, 10]) { R[k].setAttribute("fill", "#F2A516"); pop(R[k]); await wait(300); } await wait(500); R.forEach((r, i) => { if (![0, 3, 6, 10].includes(i)) op(r, .15); });
      op(T, 1); await wait(400); for (let i = 0; i < 4 && alive(c); i++) { await fly(c, "•", 120, 50 + [0, 3, 6, 10][i] * 9.5, 330, 76 + i * 27, 500, 18); op(G[i], 1); await wait(250); } op(L3, 1); M.textContent = "zvyšok povieš vlastnými slovami ✓"; await wait(3200); }); }
  /* 3. ročník 2.9 anchor: ktorý bod textu leží v (x, y) */
  function anchorCard() {
    const PX = 300, PY = 120, W = 128, H = 44, A = { center: [0, 0], n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0], nw: [1, 1], se: [-1, -1], ne: [-1, 1], sw: [1, -1] };
    let grid = ""; for (let x = 0; x <= 400; x += 50) grid += `<line x1="${x + 100}" y1="20" x2="${x + 100}" y2="220" stroke="#EEF1F6"/>`; for (let y = 20; y <= 220; y += 50) grid += `<line x1="100" y1="${y}" x2="500" y2="${y}" stroke="#EEF1F6"/>`;
    const s = `<svg viewBox="0 0 560 250" role="img" aria-label="Ukotvenie textu"><rect x="100" y="20" width="400" height="200" fill="#fff" stroke="#9AA7C4"/>${grid}
      <g class="wab"><rect x="0" y="0" width="${W}" height="${H}" fill="#EEF3FF" stroke="#2F5BEA" stroke-dasharray="5 4"/><text x="${W / 2}" y="${H / 2 + 10}" text-anchor="middle" font-size="28" font-weight="900" fill="#1E3FA8">Ahoj</text></g>
      <line x1="${PX - 10}" y1="${PY}" x2="${PX + 10}" y2="${PY}" stroke="#E53935" stroke-width="2"/><line x1="${PX}" y1="${PY - 10}" x2="${PX}" y2="${PY + 10}" stroke="#E53935" stroke-width="2"/><circle cx="${PX}" cy="${PY}" r="5" fill="#E53935"/><text x="${PX + 8}" y="${PY + 22}" font-size="11" font-weight="800" fill="#E53935">(200, 100)</text>
      <g transform="translate(46,120)"><circle r="34" fill="#F5F7FA" stroke="#D6DCE6"/><text y="-20" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">n</text><text y="29" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">s</text><text x="-24" y="4" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">w</text><text x="24" y="4" text-anchor="middle" font-size="12" font-weight="800" fill="#566381">e</text><circle class="wcmp" r="5" fill="#E53935"/></g>
      <text class="wacode" x="280" y="242" text-anchor="middle" font-size="13.5" font-weight="700" font-family="Consolas,monospace" fill="#16213A"> </text></svg>`;
    const c = card("anchor: ktorý bod textu leží v bode (x, y)", s, "Červený bod je (x, y) z príkazu create_text. Pri anchor='center' je v strede textu, pri 'n' hore v strede, pri 'nw' v ľavom hornom rohu. Svetové strany: n sever, s juh, w západ, e východ.");
    const pos = k => { const [ax, ay] = A[k]; return [PX - W / 2 + ax * W / 2, PY - H / 2 + ay * H / 2]; };
    return loop(c, async () => { const G = q(c, ".wab"), K = q(c, ".wcode") || q(c, ".wacode"), CM = q(c, ".wcmp"); let [cx, cy] = pos("center"); G.setAttribute("transform", `translate(${cx},${cy})`);
      for (const k of ["center", "n", "s", "w", "e", "nw", "se"]) { if (!alive(c)) return; K.textContent = `create_text(200, 100, text='Ahoj', anchor='${k}')`; const [nx, ny] = pos(k), fx = cx, fy = cy; const [ax, ay] = A[k]; CM.setAttribute("cx", -ax * 11); CM.setAttribute("cy", -ay * 11); pop(CM);
        await tween(650, e => G.setAttribute("transform", `translate(${fx + (nx - fx) * e},${fy + (ny - fy) * e})`)); cx = nx; cy = ny; await wait(1500); } await wait(800); }); }
  /* 1. ročník 2.4 archivácia: pravidlo 3-2-1 */
  const backupCard = () => flowCard({ t: "Pravidlo 3-2-1: fotky prežijú aj pokazený počítač", cap: "3 kópie (originál a 2 zálohy), na 2 rôznych médiách a 1 kópia mimo domu, napríklad v cloude. Keď sa jedno zariadenie pokazí, fotky máš stále v zálohe.", n: { f: [70, 110, "📱", "mobil"], p: [240, 110, "💻", "počítač"], d: [440, 50, "💽", "externý disk"], c: [440, 170, "☁️", "cloud"] }, l: [["f", "p"], ["p", "d"], ["p", "c"]], h: 250,
    seq: [{ m: [["f", "p", "🖼️"]], lab: "1. kópia: originál v počítači" }, { m: [["p", "d", "🖼️"]], lab: "2. kópia: externý disk (iné médium)" }, { m: [["p", "c", "🖼️"]], lab: "3. kópia: cloud (mimo domu)" }, { hi: ["p"], lab: "počítač sa pokazil 💥", after: 700 }, { m: [["d", "p", "🖼️"]], lab: "fotky obnovíš zo zálohy ✓" }] });
  const T8 = {
    "1rocnik-2-4-sprava-obrazkov": { archivacia: backupCard },
    "1rocnik-3-2-dpi": { pojmy: dpiCard },
    "1rocnik-3-4-banner-logo": { logo: logoCard },
    "1rocnik-4-2-spracovanie-zvuku": { editor: editCard },
    "1rocnik-5-2-spracovanie-videa": { postup: timelineCard2 },
    "1rocnik-6-1-clenenie-dokumentu": { styly: navCard },
    "1rocnik-6-2-poznamky-komentare": { poznamky: footCard },
    "1rocnik-6-3-vkladanie-objektov": { zalomenie: wrapCard2 },
    "1rocnik-6-4-generovanie-obsahu": { obsah: tocCard },
    "1rocnik-7-1-prostredie-excelu": { adresa: addrCard },
    "1rocnik-7-2-odkazy-na-bunky": { harok: sheetRefCard },
    "1rocnik-7-3-funkcie-a-graf": { graf: chartLinkCard },
    "1rocnik-7-4-podmienene-formatovanie": { podmienene: condCard },
    "1rocnik-8-1-hromadna-korespondencia": { princip: mergeCard2 },
    "1rocnik-9-2-ochrana-ikt": { ochrana: avCard },
    "1rocnik-9-3-licencie-softveru": { typy: licCard },
    "kvarta-2-8-terc-snehuliak": { terc: () => codeCard({ t: "Premenná sa mení počas kreslenia", cap: "Príkaz a = a - 15 zmenší hodnotu v škatuľke a. Ďalšia gulička je preto menšia. Korytnačka sa posunie o priemer, preto sa guličky nedotýkajú.", code: "from turtle import *\na = 60\ndot(a, 'orange')\npu()\nfd(a)\na = a - 15\ndot(a, 'gold')\nfd(a)\na = a - 15\ndot(a, 'yellowgreen')\nfd(a)\na = a - 15\ndot(a, 'teal')" }) },
    "kvarta-2-9-pracovny-list-premenne": { ciary: () => codeCard({ t: "Jedna premenná určí veľkosť celého obrázka", cap: "Všetky dĺžky sú násobky alebo časti premennej a. Keď na začiatku zmeníš a, zväčší sa alebo zmenší celý obrázok naraz.", code: "from turtle import *\na = 20\nfd(4 * a)\nlt(90)\nfd(2 * a)\nlt(90)\nfd(a)\nlt(90)\nfd(a / 2)" }) },
    "kvarta-2-12-pracovny-list": { list1: () => codeCard({ t: "Rozlož obrázok: čo sa opakuje a koľkokrát", cap: "Cik-cak je jeden zúbok (hore a dole) zopakovaný 4-krát. Telo cyklu je zúbok, range(4) určuje počet zúbkov.", fast: 1.6, code: "from turtle import *\nlt(60)\nfor i in range(4):\n    fd(30)\n    rt(120)\n    fd(30)\n    lt(120)", msgFor: v => `${v.i + 1}. zúbok` }) },
    "kvarta-2-13-pracovny-list": { list1: () => codeCard({ t: "Vzor v rade: kresli, zdvihni pero, posuň sa", cap: "Prerušovaná čiara je čiarka a medzera zopakovaná v cykle. Medzeru urobíš zdvihnutým perom pu() a pred ďalšou čiarkou pero položíš pd().", fast: 1.8, code: "from turtle import *\npensize(4)\nfor i in range(6):\n    fd(16)\n    pu()\n    fd(10)\n    pd()", msgFor: v => `${v.i + 1}. čiarka` }) },
    "kvarta-2-15-pracovny-list": { list1: () => codeCard({ t: "Vnútorný cyklus kreslí obrazec, vonkajší ho otáča", cap: "Vnútorný cyklus nakreslí trojuholník, vonkajší ho zopakuje 4-krát a medzi trojuholníkmi otočí korytnačku o 90°. Vznikne veterník.", fast: 2.4, code: "from turtle import *\nfor k in range(4):\n    for i in range(3):\n        fd(45)\n        lt(120)\n    lt(90)" }) },
    "kvarta-2-16-pracovny-list": { list1: () => codeCard({ t: "Mriežka: riadok štvorcov a presun na ďalší riadok", cap: "Najvnútornejší cyklus kreslí štvorec, stredný cyklus z nich spraví riadok a vonkajší cyklus presunie korytnačku na začiatok ďalšieho riadka.", fast: 3.4, code: "from turtle import *\nfor r in range(2):\n    for s in range(3):\n        for i in range(4):\n            fd(22)\n            lt(90)\n        fd(22)\n    pu()\n    bk(66)\n    lt(90)\n    fd(22)\n    rt(90)\n    pd()" }) },
    "kvarta-2-18-pracovny-list": { list1: () => codeCard({ t: "Funkcia s parametrom: jeden predpis, rôzne veľkosti", cap: "Funkcia trojuholnik(d) kreslí trojuholník so stranou d. Pri každom volaní dostane d inú hodnotu, preto vznikajú trojuholníky rôznej veľkosti.", fast: 2.2, code: "from turtle import *\ndef trojuholnik(d):\n    for i in range(3):\n        fd(d)\n        lt(120)\n\ntrojuholnik(30)\ntrojuholnik(55)\ntrojuholnik(80)" }) },
    "kvarta-2-19-pracovny-list": { list1: () => codeCard({ t: "Funkcia môže volať inú funkciu", cap: "Funkcia vlajka(d) nakreslí žrď a potom zavolá funkciu stvorec(d). Väčší obrázok tak poskladáš z menších hotových funkcií.", fast: 2, code: "from turtle import *\ndef stvorec(d):\n    for i in range(4):\n        fd(d)\n        rt(90)\n\ndef vlajka(d):\n    lt(90)\n    fd(2 * d)\n    rt(90)\n    stvorec(d)\n\nvlajka(35)" }) },
    "kvarta-2-21-pracovny-list": { list1: () => codeCard({ t: "Počet opakovaní ako parameter funkcie", cap: "Funkcia schody(n) má v tele cyklus a parameter n určuje, koľko schodov nakreslí. To isté volanie s iným číslom dá iný počet schodov.", fast: 2.2, code: "from turtle import *\ndef schody(n):\n    for i in range(n):\n        lt(90)\n        fd(15)\n        rt(90)\n        fd(15)\n\nschody(3)\npu()\nfd(25)\npd()\nschody(5)" }) },
    "kvarta-2-23-pracovny-list": { list1: () => codeCard({ t: "Dva parametre: počet latiek a ich výška", cap: "Funkcia plot(n, v) dostane dva argumenty v tom istom poradí ako parametre: n je počet latiek, v ich výška. Rôzne argumenty dajú rôzne ploty.", fast: 2.2, code: "from turtle import *\ndef plot(n, v):\n    for i in range(n):\n        lt(90)\n        fd(v)\n        bk(v)\n        rt(90)\n        fd(12)\n\nplot(4, 30)\nplot(3, 55)" }) },
    "kvarta-2-26-pracovny-list": { list1: () => codeCard({ t: "Náhodné súradnice v zvolenom rozsahu", cap: "randint(-80, 80) dá náhodné x v celej šírke, randint(0, 60) náhodné y iba v hornej časti. Pri každom spustení budú bodky inde, ale vždy v tomto pásme.", fast: 1.6, seed: [130, 47, 22, 58, 91, 12, 145, 33, 64, 5, 118, 40], code: "from turtle import *\nfrom random import *\npu()\nfor i in range(6):\n    x = randint(-80, 80)\n    y = randint(0, 60)\n    goto(x, y)\n    dot(14, 'orange')" }) },
    "kvarta-2-28-pracovny-list": { list1: () => codeCard({ t: "if – elif – else: tri farby podľa zvyšku", cap: "i % 3 dáva zvyšok po delení tromi: 0, 1, 2, 0, 1, 2… Podľa neho program vyberie jednu z troch vetiev a gulička dostane inú farbu.", fast: 1.5, code: "from turtle import *\npu()\nfor i in range(9):\n    if i % 3 == 0:\n        f = 'red'\n    elif i % 3 == 1:\n        f = 'gold'\n    else:\n        f = 'blue'\n    dot(16, f)\n    fd(20)" }) },
    "kvarta-2-29-pracovny-list": { list1: () => codeCard({ t: "Skupiny po dvoch: podmienka i % 4 < 2", cap: "Zvyšok i % 4 ide 0, 1, 2, 3, 0, 1… Podmienka i % 4 < 2 platí pre prvé dve čiary zo štvorice, preto sa farby striedajú po dvojiciach.", fast: 1.5, code: "from turtle import *\npensize(6)\nfor i in range(8):\n    if i % 4 < 2:\n        pencolor('blue')\n    else:\n        pencolor('orange')\n    fd(18)" }) },
    "tercia-5-1-tabulkovy-kalkulator": { kopirovanie: fillCard },
    "tercia-5-2-tabulka-merania": { oblast: funcCard },
    "tercia-5-3-grafy": { typy: chartTypeCard },
    "tercia-5-4-projekt-tabulka-graf": { plan: () => stepsCard({ t: "Projekt krok za krokom: od otázky k záveru", cap: "Najprv si položíš otázku, nájdeš skutočné údaje, zapíšeš ich do tabuľky, vypočítaš, čo ťa zaujíma, nakreslíš graf a z výsledkov napíšeš záver.", items: [["❓", "otázka a plán"], ["🌐", "údaje zo SHMÚ"], ["📋", "tabuľka"], ["🧮", "MAX, MIN, priemer"], ["📈", "čiarový graf"], ["✅", "záver"]] }) },
    "tercia-7-4-projekt-vlastna-stranka": { plan: pageBuildCard },
    "sekunda-5-3-projekt-prezentacia": { tema: deckCard },
    "sekunda-6-4-vlastna-mapa": { struktura: () => mindCard({ t: "Stavba mapy: stred, hlavné vetvy, podrobnosti", cap: "V strede je téma, hlavné vetvy ju rozdelia na časti a tenšie vetvy pridajú podrobnosti. Každá vetva má svoju farbu a na nej len kľúčové slová.", c: "Sily", b: [["Druhy", ["trenie", "gravitácia"]], ["Jednotka", ["newton"]], ["Meranie", ["silomer"]], ["Účinky", ["pohyb", "tvar"]]] }) },
    "2rocnik-3-3-projekt-prezentacia": { zasady: slideFixCard2 },
    "3rocnik-2-9-text": { anchor: anchorCard }
  };
  Object.assign(THEMES, T8);
  function themeInsert() { const T = THEMES[LESSON]; if (!T) return; const f = T[STEPS[S.cur].id]; if (!f || main.querySelector(".wfx-card")) return;
    const th = main.querySelector(".theory"); if (!th) return; try { th.insertAdjacentElement("afterend", f()); } catch (e) {} }

  /* ===== STATICKÉ STRÁNKY (teória 4. ročník): postupné zobrazovanie, živé obrázky a kartičky podľa nadpisov ===== */
  const archCard = () => flowCard({ t: "Von Neumannova architektúra: program a dáta v jednej pamäti", cap: "Program aj dáta sú uložené v operačnej pamäti. Procesor z nej postupne číta inštrukcie, vykonáva ich a výsledky zapisuje späť.", n: { s: [80, 90, "💽", "disk"], r: [280, 90, "📏", "RAM"], c: [480, 90, "🧠", "procesor"] }, l: [["s", "r"], ["r", "c"]], h: 170,
    seq: [{ m: [["s", "r", "📄"]], lab: "program sa načíta do pamäte", ms: 1600 }, { m: [["r", "c", "🔢"]], lab: "procesor číta inštrukcie a dáta…" }, { m: [["c", "r", "✅"]], lab: "…a výsledky zapisuje späť" }] });
  const osCard = () => flowCard({ t: "Operačný systém medzi programom a hardvérom", cap: "Aplikácie nepristupujú k hardvéru priamo. Požiadajú operačný systém, ktorý spravuje procesor, pamäť, súbory aj zariadenia.", n: { a: [80, 90, "📝", "aplikácia"], o: [280, 90, "🖥️", "operačný systém"], h: [480, 90, "🔩", "hardvér"] }, l: [["a", "o"], ["o", "h"]], h: 170,
    seq: [{ m: [["a", "o", "💾"]], lab: "systémové volanie: ulož súbor" }, { hi: ["o"], lab: "OS pridelí miesto na disku", after: 300 }, { m: [["o", "h", "📦"]], lab: "ovládač zapíše údaje" }, { m: [["h", "a", "✅"]], lab: "hotovo ✓" }] });
  const mailCard = () => flowCard({ t: "Cesta e-mailu cez poštové servery", cap: "Klient odošle správu cez SMTP na svoj server, ten ju doručí na server príjemcu. Príjemca si ju vyzdvihne protokolom IMAP alebo POP3.", n: { a: [70, 90, "🧑‍💻", "odosielateľ"], s1: [220, 90, "🖥️", "server A"], s2: [370, 90, "🖥️", "server B"], b: [500, 90, "📥", "príjemca"] }, l: [["a", "s1"], ["s1", "s2"], ["s2", "b"]], h: 170,
    seq: [{ m: [["a", "s1", "✉️"]], lab: "SMTP" }, { m: [["s1", "s2", "✉️"]], lab: "SMTP medzi servermi" }, { m: [["s2", "b", "✉️"]], lab: "IMAP / POP3 ✓" }] });
  const mergeCard = () => flowCard({ t: "Hromadná korešpondencia: šablóna + zoznam = veľa listov", cap: "Hlavný dokument obsahuje polia (napr. «Meno»). Word ich vyplní údajmi z každého riadka zdroja a vytvorí samostatný list pre každého adresáta.", n: { d: [90, 50, "📄", "hlavný dokument"], z: [90, 170, "📋", "zoznam adresátov"], m: [290, 110, "⚙️", "zlúčenie"], l: [490, 110, "🗂️", "hotové listy"] }, l: [["d", "m"], ["z", "m"], ["m", "l"]], h: 230,
    seq: [{ m: [["d", "m", "«»"], ["z", "m", "👤"]], lab: "šablóna s poľami + riadok zoznamu" }, { m: [["m", "l", "✉️"]], lab: "list pre Annu" }, { m: [["z", "m", "👤"]], lab: "ďalší riadok…" }, { m: [["m", "l", "✉️"]], lab: "list pre Petra ✓" }] });
  const fsCard = () => treeCard({ t: "Súborový systém: stromová štruktúra", cap: "Súbory sú uložené v adresároch, ktoré tvoria strom. Absolútna cesta začína koreňom a vymenúva všetky adresáre až po súbor.", sep: "\\", px: 280, nodes: [[0, "💽", "C:"], [1, "📁", "Users"], [2, "📁", "ziak"], [3, "📁", "Dokumenty"], [4, "📄", "maturita.docx"], [1, "📁", "Windows"]], path: [0, 1, 2, 3, 4] });
  const STATIC_MAP = [
    [/ihličkov|tlačiar/i, () => printCard()], [/spracovanie zvuku|digitalizáci.*zvuk|vzorkovan/i, () => waveCard()], [/bitmapov|rastrov/i, () => pixCard()], [/vektorov/i, () => vecCard()],
    [/kompresi/i, () => jpgCard()], [/číseln.*sústav|dvojkov/i, () => bitsCard()], [/kódovanie znak|unicode|ascii/i, () => uniCard()], [/farebn.*model|\bRGB\b/i, () => rgbCard()],
    [/pevn.*disk|vonkajšie pamäte|\bHDD\b/i, () => hddCard()], [/škodliv|malvér|vírus|typy infiltráci/i, () => virCard()], [/počítačov.*siet|topológ|druhy sietí/i, () => rangeCard()], [/\bTCP|protokol/i, () => tcpCard()],
    [/\bURL\b|^internet a web|^čo je internet|world wide web/i, () => urlCard()], [/heslo|hesl[áa]/i, () => pwdCard()], [/kybernetick|zabezpečenie počítača|počítačová bezpečnosť|kriminalit/i, () => layersCard()], [/architektúr|von neumann/i, archCard],
    [/princíp.*operačn|operačn.*systém/i, osCard], [/súborov.*systém/i, fsCard], [/elektronick.*pošt|store-and-forward|odložená komunikácia/i, mailCard], [/vzorec pre|^čo je tabuľkový procesor/i, () => partsCard({ t: "Vzorec v tabuľkovom procesore", cap: "Vzorec začína znakom =. Za ním je názov funkcie a v zátvorke oblasť buniek, s ktorými funkcia počíta.", parts: [["=", "začiatok", "#7A3FC2"], ["PRIEMER", "funkcia", "#C0392B"], ["(", "", "#9AA7C4"], ["B2:B8", "oblasť", "#2F5BEA"], [")", "", "#9AA7C4"]], fs: 20 })], [/hromadn.*korešpond/i, mergeCard], [/bezdrôtov|wi-?fi|bluetooth/i, () => mediaCard()],
    [/^multimédi|digitalizácia videa/i, () => filmCard()], [/^algoritmy$|^čo je algoritmus|^algoritmus, jeho|vývojov.*diagram/i, flowchartCard], [/štatisti|meran.*dát|prezentáci.*dát/i, meanCard], [/histogram/i, histCard], [/cloud/i, () => cloudFlow()]];
  function staticInit() {
    const used = new Set(); let n = 0;
    $$("h2, h3", main).forEach(h => { if (n >= 6 || h.closest(".wfx-card,.toc,nav")) return; const t = h.textContent.trim(); const hit = STATIC_MAP.find(([re, f]) => re.test(t) && !used.has(re)); if (!hit) return;
      const F = Node.DOCUMENT_POSITION_FOLLOWING, after = x => h.compareDocumentPosition(x) & F; const nextH = $$("h2, h3", main).find(x => x !== h && after(x) && !h.contains(x));
      const ref = $$("p", main).find(p => after(p) && !h.contains(p) && !p.closest(".wfx-card,figure,table,li,.pics") && (!nextH || (p.compareDocumentPosition(nextH) & F)));
      let el = null; try { el = hit[1](); } catch (e) {} if (!el) return; el.style.clear = "both"; used.add(hit[0]); n++;
      if (ref) ref.insertAdjacentElement("afterend", el); else { let b = h; while (b.parentNode !== main && getComputedStyle(b.parentNode).display.includes("flex")) b = b.parentNode; b.insertAdjacentElement("afterend", el); } });
    if (!RM) { const els = $$(":scope > *, :scope > section > *, :scope > article > *, :scope > div > *", main).filter(el => !/^(SECTION|ARTICLE|SCRIPT|STYLE|NAV)$/.test(el.tagName) && !(el.tagName === "DIV" && el.parentNode === main && el.children.length > 3) && el.getBoundingClientRect().height < innerHeight * 1.5);
      els.forEach(el => { el.classList.add("wrv"); pend.push(el); }); pend.sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top); requestAnimationFrame(() => requestAnimationFrame(reveal)); setTimeout(() => { pend.forEach(el => el.classList.add("wshow")); }, 30000); }
    try { chartsScan(null, true); themeScan(); } catch (e) {} }
  /* ===== PROJEKTOROVÝ REŽIM: väčšie písmo a kartičky pre premietanie (tlačidlo 📽 alebo Alt+P) ===== */
  (function projector() {
    const KEY = "animProjector", on = () => document.body.classList.contains("wproj");
    const set = v => { document.body.classList.toggle("wproj", v); LS(KEY, v ? "1" : "0"); btn.classList.toggle("on", v); btn.title = v ? "Vypnúť projektorový režim (Alt+P)" : "Projektorový režim (Alt+P)"; dispatchEvent(new Event("resize")); };
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "wprojb"; btn.innerHTML = "📽"; btn.setAttribute("aria-label", "Projektorový režim");
    btn.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); set(!on()); });
    document.body.appendChild(btn);
    document.addEventListener("keydown", e => { if (e.altKey && (e.key === "p" || e.key === "P" || e.code === "KeyP")) { e.preventDefault(); set(!on()); } else if (e.key === "Escape" && on() && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) set(false); });
    set(LS(KEY) === "1");
  })();

  if (STATIC) { staticInit(); return; }

  /* --- obal okolo pôvodných funkcií (logika ostáva rovnaká) --- */
  const _render = render;
  render = function (toTop) {
    const snap = snapshot(), stepChanged = S.cur !== lastCur;
    _render(toTop);
    try {
      themeInsert(); enhanceEditors(); enhanceTargets(); decorate();
      if (stepChanged || toTop) { lastCur = S.cur; GEO.clear(); entry(); LAST = null; chartsScan(null, true); }
      else { flip(snap); justNow(); chartsScan(null, false); }
      afterRun(); afterSub(); resultFx(); revealFx(); drawScan(); themeScan();
    } catch (er) { console.warn("anim", er); }
  };
  if (typeof runIde === "function") { const _runIde = runIde; runIde = function (k) { justRan = k; return _runIde(k); }; }
  if (typeof chSubmit === "function") { const _chSubmit = chSubmit; chSubmit = function (t, base) { try { const st = chState(t, base), s = chSub(t, st.sel); justSub = { t, sel: st.sel, at: s ? s.at : null }; } catch (er) {} return _chSubmit(t, base); }; }

  /* --- skúšačka ukotvenia: text sa plynulo presunie --- */
  let axOld = null;
  document.addEventListener("input", e => { if (!/^ax[asft]$/.test(e.target.id || "")) return; const t = document.querySelector("#axbox svg text"); axOld = t ? t.getBoundingClientRect() : null;
    setTimeout(() => { const box = document.getElementById("axbox"); if (!box) return; const pc = box.querySelector(".pcode"); if (pc && !RM) pc.classList.add("flash");
      const t2 = box.querySelector("svg text"), svg = box.querySelector("svg"); if (!t2 || !axOld || RM || !t2.animate) return;
      const n = t2.getBoundingClientRect(), vb = svg.viewBox.baseVal, sc = vb && vb.width ? svg.getBoundingClientRect().width / vb.width : 1;
      const dx = ((axOld.left + axOld.width / 2) - (n.left + n.width / 2)) / sc, dy = ((axOld.top + axOld.height / 2) - (n.top + n.height / 2)) / sc;
      t2.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" }); }, 0); }, true);
  document.addEventListener("change", e => { const s = e.target; if (!s.matches || !s.matches(".tool select[data-sel], .mtt select")) return;
    s.classList.toggle("wpicked", !!s.value); const r = s.closest(".wrow"); if (r && !RM) { r.classList.remove("jn"); void r.offsetWidth; r.classList.add("jn"); } }, true);

  /* --- ťahanie kartičiek myšou aj prstom (kliknutie funguje ako doteraz) --- */
  let PD = null, ghost = null, overEl = null, suppress = false;
  const canDrag = src => { if (src.disabled || !main.contains(src)) return false; const d = src.dataset;
    if (d.pick) return !S.testLocked && !S.t[d.pick.split("|")[0]] && !(typeof RO === "function" && RO());
    return STEPS[S.cur].id === "test" && S.testLocked && !S.t.test; };
  const targetAt = (x, y, P) => { P = P || PD; const el = document.elementFromPoint(x, y); if (!el || !P) return null;
    if (P.attr === "pick") { const b = el.closest("[data-bucket]"); return b && b.dataset.bucket.split("|")[0] === P.val.split("|")[0] ? b : null; }
    if (P.attr === "tpk") { const b = el.closest("[data-tg]"); return b && b.dataset.tg.split("|")[0] === P.val.split("|")[0] ? b : null; }
    if (P.attr === "tord") { const sec = el.closest(".tq"), sq = sec && sec.querySelector(".seq"); return sq && sec.querySelector(`[data-tord="${P.val}"]`) ? sq : null; }
    return null; };
  document.addEventListener("pointerdown", e => { if (e.button !== 0 && e.pointerType === "mouse") return; const src = e.target.closest && e.target.closest("[data-pick],[data-tpk],[data-tord]"); if (!src || !canDrag(src)) return;
    const attr = src.dataset.pick !== undefined ? "pick" : src.dataset.tpk !== undefined ? "tpk" : "tord"; PD = { attr, val: src.dataset[attr], x: e.clientX, y: e.clientY, drag: false, src }; }, true);
  document.addEventListener("pointermove", e => { if (!PD) return;
    if (!PD.drag) { if (Math.hypot(e.clientX - PD.x, e.clientY - PD.y) < 7) return; PD.drag = true; const r = PD.src.getBoundingClientRect();
      ghost = PD.src.cloneNode(true); ghost.classList.add("wghost"); ghost.classList.remove("jn"); ghost.style.width = r.width + "px"; ghost.style.left = r.left + "px"; ghost.style.top = r.top + "px"; PD.ox = e.clientX - r.left; PD.oy = e.clientY - r.top; document.body.appendChild(ghost); document.body.classList.add("wdrag");
      if (PD.attr !== "tord" && !PD.src.classList.contains("sel")) { LAST = null; PD.src.click(); } else if (PD.attr === "tord") PD.src.classList.add("wsrc"); }
    e.preventDefault(); if (e.clientY > innerHeight - 70) scrollBy(0, 14); else if (e.clientY < 150) scrollBy(0, -14); ghost.style.left = (e.clientX - PD.ox) + "px"; ghost.style.top = (e.clientY - PD.oy) + "px";
    const t = targetAt(e.clientX, e.clientY); if (t !== overEl) { if (overEl) overEl.classList.remove("dover"); overEl = t; if (t) t.classList.add("dover"); } }, { capture: true, passive: false });
  function endDrag(e, cancel) { if (!PD) return; const p = PD; PD = null; if (!p.drag) return;
    const t = !cancel && e ? targetAt(e.clientX, e.clientY, p) : null; if (overEl) overEl.classList.remove("dover"); overEl = null; document.body.classList.remove("wdrag");
    const gr = ghost ? ghost.getBoundingClientRect() : null; if (ghost) ghost.remove(); ghost = null;
    if (t) { const k = p.val.split("|"); dropRect = gr ? { k: k[0] + "|" + k[1], r: gr } : null;
      if (p.attr === "tord") { const s = main.querySelector(`[data-tord="${p.val}"]`); if (s) s.click(); } else { LAST = { a: t.dataset.bucket !== undefined ? "bucket" : "tg", v: t.dataset.bucket !== undefined ? t.dataset.bucket : t.dataset.tg, cur: S.cur }; t.click(); } }
    else { $$(".wsrc", main).forEach(x => x.classList.remove("wsrc")); }
    suppress = true; setTimeout(() => { suppress = false; }, 0); }
  document.addEventListener("pointerup", e => endDrag(e, false), true);
  document.addEventListener("pointercancel", e => endDrag(e, true), true);
  document.addEventListener("click", e => { if (suppress && e.isTrusted) { e.stopPropagation(); e.preventDefault(); suppress = false; } }, true);

  render(true);
})();

/* ===== VÝSLEDOK HODINY: pri „Začať odznova“ upozorní, že platí prvý pokus (pravidlo z ucitel.html a student.html, od 1. 1. 2027) ===== */
(() => {
  const main = document.getElementById("main"); if (!main || window.__PRVY_ON) return; window.__PRVY_ON = true;
  const PLATI = () => Date.now() >= new Date(2027, 0, 1).getTime();
  const uprav = () => { if (!PLATI()) return;
    main.querySelectorAll("[data-rreset]").forEach(b => { const p = b.previousElementSibling; if (!p || p.tagName !== "P" || p.dataset.prvy || !/ešte raz/.test(p.textContent)) return; p.dataset.prvy = "1";
      p.innerHTML = "Chceš si hodinu prejsť ešte raz na precvičenie? Začneš od Štartu s novými úlohami. <b>Známka ostáva z prvého pokusu</b>, nový výsledok ju už nezmení."; });
    main.querySelectorAll("[data-ryes]").forEach(b => { const d = b.closest(".confirm"), p = d && d.previousElementSibling; if (!p || p.tagName !== "P" || p.dataset.prvy) return; p.dataset.prvy = "1"; p.insertAdjacentHTML("beforeend", " Známka ostáva z prvého pokusu."); }); };
  new MutationObserver(uprav).observe(main, { childList: true, subtree: true }); uprav();
})();
