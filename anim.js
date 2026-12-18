/* ===== ANIMÁCIE A VZHĽAD – spoločný súbor pre všetky hodiny (gymrs.eu/anim.js) =====
   Iba vzhľad: body, ukladanie, PIN a vyhodnocovanie ostávajú bez zmeny.
   Hodina ho načíta riadkom <script src="anim.js"></script> pred </body>; bez neho funguje ako predtým.
   Nastavenia pre konkrétnu hodinu (nepovinné): window.ANIM_CFG = { bucketIcons: { idUlohy: { idKosa: "🎨" } }, hideSortPic: ["idUlohy"] } */
(() => {
  if (window.__ANIM_ON || typeof render !== "function" || typeof S === "undefined" || typeof STEPS === "undefined") return;
  window.__ANIM_ON = true; window.ANIM_VER = "1.4";
  const CFG = window.ANIM_CFG || {};
  const RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const escA = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const main = document.getElementById("main"); if (!main) return;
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
  let moT = 0; new MutationObserver(() => { if (moT) return; moT = requestAnimationFrame(() => { moT = 0; chartsScan(null, false); try { themeScan(); } catch (e) {} }); }).observe(main, { childList: true, subtree: true });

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
    if (STEPS[S.cur].id !== "vysledok" || !S.t || !S.t.test) return;
    const box = main.querySelector(".result"); if (!box) return;
    const nEl = box.querySelector(".big .n"), gEl = box.querySelector(".grade"), total = nEl ? parseInt(nEl.textContent, 10) || 0 : 0;
    const of = box.querySelector(".big .of"), m = of && /z\s*(\d+)/.exec(of.textContent), max = m ? +m[1] : 0, pct = max ? Math.round(total / max * 100) : 0;
    const g = gEl ? parseInt(gEl.querySelector("b").textContent, 10) : 0; if (gEl) gEl.classList.add("wg" + g);
    const big = box.querySelector(".big"); if (big && !box.querySelector(".wpbar")) big.insertAdjacentHTML("afterend", `<div class="wpbar"><i></i></div>`);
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
  new MutationObserver(xlAsk).observe(main, { childList: true, subtree: true });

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
  function themeReveal(el, d) { try { rowsIn(el, d); $$("svg", el).forEach(svg => { if (svg.closest(".hq,.tqfig,.twin,.tkwin,.wghost,.rx,.qxl")) return; stepsGlow(svg, d); }); } catch (e) {} }
  function themeScan() { $$("svg", main).forEach(svg => { if (svg.closest(".hq,.tqfig,.twin,.tkwin,.wghost,.rx,.qxl,.scr,.tgt,#axbox")) return; try { arrowsAlive(svg); linksAlive(svg); } catch (e) {} }); }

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
  const THEMES = { "1rocnik-1-4-binarna-hexa": { binarna: bitsCard }, "1rocnik-2-2-kodovanie-farieb": { rgb: rgbCard }, "1rocnik-4-1-digitalizacia-zvuku": { vzorkovanie: waveCard } };
  function themeInsert() { const T = THEMES[LESSON]; if (!T) return; const f = T[STEPS[S.cur].id]; if (!f || main.querySelector(".wfx-card")) return;
    const th = main.querySelector(".theory"); if (!th) return; try { th.insertAdjacentElement("afterend", f()); } catch (e) {} }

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
