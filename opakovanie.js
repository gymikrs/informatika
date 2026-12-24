/* ===== OPAKOVANIE z minulej hodiny – 1. zastávka (gymrs.eu/opakovanie.js), v1.4 =====
   Pre hodiny, ktoré nenačítavajú durina.js (Prima). Vzor: Tercia 6.2.
   V hodine: pred hlavným skriptom <script src="opakovanie.js"> a <script src="opakovanie-prima.js">, pred „const MAX“ riadok OPAK.install().
   Otázky A, B, C, D sú v opakovanie-<trieda>.js. Žiak hneď vidí body, známku a správne odpovede. Od v1.4 sa známka zapíše do prehľadu učiteľa a žiaka (priemer z opakovaní), do váženého priemeru sa nepočíta.
   Keď sa tento súbor alebo otázky nenačítajú, hodina funguje ako predtým. */
window.OPAK = (() => {
  const FA = "Rubik,Segoe UI,Arial,sans-serif", INK = "#16213A", BL = "#2F5BEA", MU = "#566381", LN = "#9AA7C4";
  const esc = s => String(s).replace(/&(?!\w+;)/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /* ---------- kreslenie obrázkov k otázkam (plocha 640 × 150) ---------- */
  const TX = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || "middle"}" font-size="${o.fs || 15}" font-weight="${o.b === 0 ? 400 : 600}" fill="${o.c || INK}"${o.m ? ' font-family="JetBrains Mono,Consolas,monospace"' : ""}>${esc(s)}</text>`;
  const EM = (x, y, e, s = 40) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}">${e}</text>`;
  const RC = (x, y, w, h, f, st, r = 12, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${st ? ` stroke="${st}" stroke-width="${sw}"` : ""}/>`;
  /* karty vedľa seba: K([["💻","notebook"],["?"],["🔊","reproduktor"]], "-") – druhý údaj spojí karty čiarou */
  const K = (list, spoj) => { const n = list.length, w = Math.min(170, (600 - (n - 1) * 24) / n), gap = n > 1 ? Math.min(70, (600 - n * w) / (n - 1)) : 0, x0 = (640 - n * w - (n - 1) * gap) / 2;
    return list.map(([e, t], i) => { const x = x0 + i * (w + gap), c = x + w / 2, q = e === "?";
      return (spoj && i ? `<path d="M${x - gap + 5} 75 H${x - 5}" stroke="${LN}" stroke-width="5" stroke-dasharray="3 9" stroke-linecap="round"/>` : "") + RC(x, 20, w, 110, q ? "#E6ECFB" : "#fff", q ? BL : LN, 14) + (q ? TX(c, 91, "?", { fs: 46, c: BL }) : EM(c, t ? 78 : 92, e, 42) + (t ? TX(c, 114, t, { fs: t.length > 17 ? 12.5 : 14.5 }) : "")); }).join(""); };
  /* okno prehliadača s textom v adresnom riadku a emoji na stránke */
  const W = (adr, e = "🌐", t = "") => RC(90, 12, 460, 126, "#fff", LN, 12) + `<path d="M90 24 a12 12 0 0 1 12 -12 H538 a12 12 0 0 1 12 12 V54 H90z" fill="#DCE4F7"/>` + ["#F06A5A", "#E0A526", "#2FC39A"].map((c, i) => `<circle cx="${110 + i * 17}" cy="33" r="5" fill="${c}"/>`).join("") + RC(166, 20, 366, 26, "#fff", LN, 13, 1.5) + TX(180, 38, adr, { a: "start", fs: 14, b: 0, m: 1 }) + (t ? EM(170, 114, e, 44) + TX(214, 104, t, { a: "start", fs: 16 }) : EM(320, 116, e, 48));
  /* veľký text (adresa, skratka, správa) a emoji vedľa neho */
  const T = (t, e = "", m) => RC(60, 32, 520, 86, "#fff", LN, 16) + (e ? EM(110, 91, e, 42) : "") + TX(e ? 350 : 320, 83, t, { fs: t.length > 34 ? 17 : t.length > 24 ? 20 : 25, m, c: BL });
  const svg = (inner, al) => `<svg viewBox="0 0 640 150" role="img" aria-label="${esc(al)}" font-family="${FA}">${inner}</svg>`.replace(/#([0-9a-f]{6})\b/gi, (m, h) => `rgb(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4), 16)})`).replace(/"#fff"/gi, '"rgb(255,255,255)"');

  const CSS = `.opq .tqfig{max-width:620px}.opq .opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}@media (max-width:640px){.opq .opts{grid-template-columns:1fr}}
.opfix{margin:10px 0 0;padding:10px 14px;border-radius:10px;font-size:15.5px;line-height:1.5}.opfix.good{background:var(--okSoft)}.opfix.miss{background:var(--badSoft)}.opfix p{margin:0}.opfix p+p{margin-top:4px}
.opres{display:flex;align-items:center;gap:18px;flex-wrap:wrap;background:var(--surface);border:2px solid var(--acc);border-radius:16px;padding:14px 20px;margin:0 0 18px}.opres .n{font-size:38px;font-weight:700;line-height:1;color:var(--acc)}.opres .tx{flex:1;min-width:220px;font-size:16px;line-height:1.5}
.opnote{background:var(--accSoft);border-left:5px solid var(--acc);border-radius:0 12px 12px 0;padding:11px 15px;margin:14px 0 0;font-size:16px;line-height:1.5}
@media (min-width:821px){#top .stn{flex:1 1 0;min-width:0}}`;

  /* známka z opakovania ide tým istým formulárom ako výsledok hodiny, pod názvom „OPAKOVANIE 6.2 (z hodiny 6.1 …)“; do váženého priemeru sa nepočíta a platí prvý pokus */
  let opIde = 0, opChyba = 0;
  const opStav = () => { const Q = S.op || {}; return Q.send ? (opChyba ? "⚠️ Známku sa nepodarilo odoslať (asi nie je internet). Pokračuj ďalej, odošle sa sama neskôr." : "⏳ Známka sa zapisuje do prehľadu…") : Q.sent ? "✅ Známka je zapísaná v tvojom prehľade (gymrs.eu/student)." : ""; };
  const opUkaz = () => { const e = document.getElementById("opsend"); if (e) e.textContent = opStav(); };
  function opPosli(k, O) { const Q = S.op; if (!Q || !Q.send || !Q.done || opIde || typeof RESULTS_FORM === "undefined") return; const E = RESULTS_FORM.entries, N = O.qs.length, p = new URLSearchParams();
    p.set(E.meno, S.name.trim()); p.set(E.trieda, S.cls.trim()); p.set(E.hodina, `OPAKOVANIE ${k} (z hodiny ${O.z} ${O.nazov})`); p.set(E.body, `${Q.body}/${N} (${Math.round(Q.body / N * 100)} %)`); p.set(E.detail, String(znam(Q.body, N)));
    opIde = 1; fetch(RESULTS_FORM.post, { method: "POST", mode: "no-cors", body: p }).then(() => { opIde = opChyba = 0; if (S.op && S.op.send) { delete S.op.send; S.op.sent = 1; save(); } opUkaz(); }).catch(() => { opIde = 0; opChyba = 1; opUkaz(); }); }
  const znam = (b, n) => { const p = Math.round(b / n * 100); return p >= 90 ? 1 : p >= 75 ? 2 : p >= 50 ? 3 : p >= 30 ? 4 : 5; };

  function install() {
    const k = (/^\d+\.\d+/.exec(LESSON) || [""])[0], O = (window.OPAKOVANIE || {})[k]; if (!O) return;
    const N = O.qs.length, MIN = O.min || 5, st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    const op = () => { if (!S.op) { S.op = { a: {}, n: N }; save(); } return S.op; }, hotovo = () => !!(S.op && (S.op.done || S.op.skip));
    const zn = b => znam(b, N);
    /* uložené hodiny: poradie zastávok sa posunulo o jednu; kto hodinu začal pred pridaním opakovania, robiť ho nemusí */
    { const f = fresh; fresh = function () { const s = f(); s.opx = 1; return s; }; }
    { const f = load; load = function () { const s = f(); if (!s) return s; let r = {}; try { r = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} if (!r.opx) { if (s.cur > 0) s.cur++; if (s.started && !s.op) s.op = { a: {}, skip: 1 }; } s.opx = 1;
      /* uložené opakovanie s iným počtom otázok (predtým 10): hotové sa berie ako splnené, rozrobené začne odznova */
      if (s.op && !s.op.skip && s.op.n !== N) { s.op = s.op.done ? { a: {}, skip: 1 } : { a: {}, n: N }; if (s.ord) Object.keys(s.ord).forEach(x => { if (x.indexOf("opak:") === 0) delete s.ord[x]; }); }
      return s; }; }
    STEPS.splice(1, 0, { id: "opak", title: "Opakovanie", min: MIN });
    PST_COLS.push(...PST_COLS); PST_COLS.unshift("linear-gradient(120deg,#3B4FA8,#7F93E8)");   /* ostatné zastávky si nechajú svoju farbu */
    PST_LINES.opak = `Skôr ako začneme nové učivo, zopakuj si minulú hodinu <b>${O.z}</b>. Ukáž, čo si pamätáš!`; PST_SUB.opak = `Čo si pamätáš z hodiny ${O.z} ${O.nazov}?`; PST_ICONS.opak = "🔁";
    VIEWS.opak = function () { const P = op();
      if (P.skip) return head() + `<p>Túto hodinu si začal ešte pred zmenou opakovania. Nemusíš ho robiť, pokračuj ďalej.</p>` + nextBar();
      const done = !!P.done, n = O.qs.filter(q => P.a[q.id] === undefined).length;
      const top = done ? `<div class="opres"><span class="n">${P.body} / ${N}</span><div class="tx"><b>Opakovanie máš hotové.</b><br>Pozri si pri otázkach správne odpovede a vysvetlenie.${P.send || P.sent ? `<br><span id="opsend" role="status">${opStav()}</span>` : ""}</div><div class="grade"><b>${zn(P.body)}</b><span>známka</span></div></div>`
        : `<p>Odpovedz na <b>${N} otázok</b> z minulej hodiny <b>${O.z} ${O.nazov}</b>. Pri každej je správna jedna odpoveď. Potom hneď uvidíš body, známku a správne odpovede s vysvetlením. Známka sa zapíše do tvojho prehľadu a <b>vidí ju aj učiteľ</b>. Do váženého priemeru sa nepočíta. Platí <b>prvý pokus</b>.</p>`;
      const qs = ord("opak:qo", O.qs.map(q => q.id)).map(id => O.qs.find(q => q.id === id)).filter(Boolean).map((q, i) => { const a = P.a[q.id], ok = a === 0;
        return `<section class="tq opq"><div class="qh"><span class="qn">${i + 1}</span><span>${q.q}</span><span class="pt">${done ? (ok ? "✅ 1 / 1" : "❌ 0 / 1") : "1 bod"}</span></div>${q.pic ? `<figure class="tqfig ${done ? "done" : ""}">${svg(q.pic, "Obrázok k otázke")}</figure>` : ""}<div class="opts">${ord("opak:" + q.id, q.o.map((_, j) => j)).map(j => `<button class="opt ${a === j ? "sel" : ""} ${done ? (j === 0 ? "ok" : a === j ? "bad" : "") : ""}" data-op="mc|${q.id}|${j}" aria-pressed="${a === j}" ${done ? "disabled" : ""}>${q.o[j]}</button>`).join("")}</div>${done ? `<div class="opfix ${ok ? "good" : "miss"}"><p><b>${ok ? "Správne:" : a !== undefined ? "Správna odpoveď:" : "Neodpovedal si. Správna odpoveď:"}</b> ${q.o[0]}</p><p>${q.why}</p></div>` : ""}</section>`; }).join("");
      const bar = done ? "" : `<div class="checkbar" id="opbar">${P.conf ? `<div><p style="margin:0"><b>Naozaj vyhodnotiť?</b> Odpovede sa už nebudú dať zmeniť.${n ? ` Nezodpovedané otázky (${n}) budú za 0 bodov.` : ""}</p><div class="confirm"><button class="primary" data-op="yes">Áno, vyhodnotiť</button><button class="ghost" data-op="no">Späť</button></div></div>`
        : `<button class="primary" data-op="ask">Vyhodnotiť opakovanie</button><span class="hint">${n ? `Zodpovedané: ${N - n} z ${N}. Ďalšie zastávky sa otvoria po vyhodnotení.` : "Všetko máš zodpovedané."}</span>`}</div>`;
      return head() + top + `<h3>Úloha: ${N} otázok z hodiny ${O.z}</h3><div>${qs}${bar}</div>` + (done ? nextBar() : ""); };
    { const f = stepDone; stepDone = function (i) { return STEPS[i].id === "opak" ? hotovo() : f(i); }; }
    { const f = renderTop; renderTop = function () { f(); opPosli(k, O); if (hotovo()) return; document.querySelectorAll("#top .stn").forEach(b => { if (+b.dataset.go > 1) { b.disabled = true; b.title = "Otvorí sa po vyhodnotení opakovania."; } }); }; }
    { const f = go; go = function (i) { return f(S.started && !hotovo() && i > 1 ? 1 : i); }; }
    { const f = pstBlocks; pstBlocks = function (root) { f(root); if (STEPS[S.cur].id !== "start") return;
      root.querySelectorAll(".pform p").forEach(x => { if (/prvej zastávke/.test(x.textContent)) x.innerHTML = x.innerHTML.replace("prvej zastávke", "druhej zastávke"); });   /* tip: učivo je teraz o zastávku ďalej */
      const l = root.querySelector(".mlist"); if (l) l.insertAdjacentHTML("beforebegin", `<p class="opnote">🔁 Na začiatku je <b>opakovanie z hodiny ${O.z}</b>: ${N} otázok, asi ${MIN} minút. Známka sa zapíše do tvojho prehľadu, do váženého priemeru sa nepočíta.</p>`); }; }
    addEventListener("online", () => opPosli(k, O));
    const zmen = f => { const P = op(); if (P.done || P.skip || S.testLocked) return; f(P); save(); render(false); };
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-op]"); if (!b || b.disabled) return; e.stopImmediatePropagation(); const [t, id, x] = b.dataset.op.split("|");
      if (t === "yes") { zmen(P => { P.done = true; P.send = 1; delete P.conf; P.body = O.qs.filter(q => P.a[q.id] === 0).length; }); window.scrollTo(0, 0); return; }
      zmen(P => { if (t === "ask") P.conf = 1; else { delete P.conf; if (t === "mc") P.a[id] = +x; } }); }, true);
  }
  return { ver: "1.4", install, K, W, T };
})();
