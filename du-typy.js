/* ===== du-typy.js 1.0 – nové typy úloh, maskot, odznaky a konfety pre DÚ (gymrs.eu) =====
   Typy: popis (popisky k číslam na obrázku), pary (spoj dvojice), gap (doplň do medzery),
         chyby (nájdi chybné), postup (zoraď kroky), najdi (klikni v obrázku na všetko, čo…).
   Použitie v DÚ: v TASKS  id: DUT.pary({ id, max, ... })  a po riadku  let S = …  zavolať
   DUT.install({ mascot: MASCOT, reveal: "now" | "end", done: id => !!S.t[id] }).
   Závisí od funkcií stránky: S, ord, esc, checkBar, save, render, STEPS, STEP_TASKS, TASKS, maxOf. */
(function () {
  "use strict";
  const W = window, DUT = W.DUT = { v: "1.0" };
  const g = n => { try { return eval(n); } catch (e) { return undefined; } }; /* globálne let/const stránky */
  const st = () => g("S"), E = s => g("esc")(s), ORD = (k, a) => g("ord")(k, a), CB = (T, r, h, l) => g("checkBar")(T, r, h, l);
  const RER = () => { g("save")(); g("render")(false); };
  const done = T => !!(st().t || {})[T.id];
  const D = T => { const S = st(); const d = S.d[T.id] = S.d[T.id] || {}; if (d._k !== T.kind) { Object.keys(d).forEach(k => delete d[k]); d._k = T.kind; } return d; };
  const DR = T => { const d = (st().d || {})[T.id]; return d && d._k === T.kind ? d : {}; };
  const sel = T => (st().sel || {})[T.id];
  let FRESH = null; const fr = (t, k) => FRESH && FRESH[0] === t && FRESH[1] === k ? " fresh" : "";
  const rv = ok => ok ? " ok" : " bad";
  const perOf = (T, n) => T.per || Math.max(1, Math.round(n / T.max));
  const PL = { "odpoveď": ["každú správnu odpoveď", "odpovede"], "popis": ["každý správny popis", "popisy"], "dvojicu": ["každú správnu dvojicu", "dvojice"], "políčko": ["každé správne políčko", "políčka"] };
  const perTx = (p, what, n, max) => { const w = PL[what || "odpoveď"] || PL["odpoveď"]; if (max === 1 && n && p >= n) return "Za úplne správne riešenie 1 ⭐."; return p === 1 ? `Za ${w[0]} 1 ⭐.` : `Za každé ${p} správne ${w[1]} 1 ⭐.`; };
  const mk = (kind, T, html, score, ready) => Object.assign(T, { type: "dut", kind, html: () => html(T), score: () => Math.max(0, Math.min(T.max, score(T, DR(T)))), ready: () => ready(T, DR(T)) });
  const pic = (T) => { const vw = T.vw || 600, vh = T.vh || 300;
    const objs = (T.objs || []).map(o => `<text x="${o.x}" y="${o.y}" font-size="${o.s || 40}" text-anchor="middle" dominant-baseline="central">${o.e}</text>${o.t ? `<text x="${o.x}" y="${o.y + (o.s || 40) * .75}" font-size="13" text-anchor="middle" fill="#475569" font-family="inherit">${o.t}</text>` : ""}`).join("");
    return `<svg viewBox="0 0 ${vw} ${vh}" role="img" aria-label="${E(T.alt || "Obrázok")}">${T.bg || `<rect x="0" y="0" width="${vw}" height="${vh}" rx="14" fill="#F3F7FD" stroke="#D5DEEB"/>`}${objs}</svg>`; };

  /* ---------- 1) POPIS: popisky k číslam na obrázku ---------- */
  DUT.popis = T => mk("popis", T, T => { const dn = done(T), d = DR(T), s = sel(T), used = T.pins.map(p => d[p.id]).filter(Boolean), vw = T.vw || 600, vh = T.vh || 300;
    const lab = k => `<button class="dchip${s === k && !dn ? " sel" : ""}${fr(T.id, k)}" data-dg="${T.id}|${k}" ${dn ? "disabled" : ""}>${T.labels[k]}</button>`;
    const nums = ORD(T.id + ":n", T.pins.map(p => p.id)), num = id => nums.indexOf(id) + 1, pins = nums.map(id => T.pins.find(p => p.id === id));
    const pool = ORD(T.id + ":l", Object.keys(T.labels)).filter(k => !used.includes(k)), per = perOf(T, T.pins.length);
    return `<p class="ins">${T.ins ? T.ins + " " : ""}<b>Potiahni</b> popis k správnemu číslu (na číslo v obrázku alebo do riadka vpravo). Ide to aj klikaním: klikni na popis a potom na číslo.${Object.keys(T.labels).length > T.pins.length ? " Niektoré popisy sú navyše." : ""} ${perTx(per, "popis", T.pins.length, T.max)}</p>
      <div class="ppg"><div class="ppic cv">${T.svg || pic(T)}${T.pins.map(p => { const v = d[p.id]; return `<button class="ppin${v ? " has" : ""}${dn && v ? rv(v === p.a) : ""}" style="left:${(p.x / vw * 100).toFixed(2)}%;top:${(p.y / vh * 100).toFixed(2)}%" data-dt="${T.id}|${p.id}" ${dn ? "disabled" : ""} aria-label="Číslo ${num(p.id)}">${num(p.id)}</button>`; }).join("")}</div>
      <div class="pslots">${pins.map(p => { const v = d[p.id]; return `<div class="pslot${dn ? rv(v === p.a) : ""}" data-dt="${T.id}|${p.id}"><span class="qn">${num(p.id)}</span>${v ? lab(v) : `<span class="pdrop">sem pretiahni popis</span>`}${dn && v !== p.a ? `<small class="pfix">správne: <b>${T.labels[p.a]}</b></small>` : ""}</div>`; }).join("")}
        <div class="ppool" data-dt="${T.id}|pool">${pool.length ? pool.map(lab).join("") : `<span class="muted" style="font-size:14px">Všetky popisy sú použité.</span>`}</div></div></div>${dn && T.why ? `<p class="why">${T.why}</p>` : ""}` +
      CB(T, T.pins.every(p => d[p.id]), `Priraď popis ku všetkým ${T.pins.length} číslam.`); },
    (T, d) => Math.floor(T.pins.filter(p => d[p.id] === p.a).length / perOf(T, T.pins.length)), (T, d) => T.pins.every(p => d[p.id]));

  /* ---------- 2) PARY: spoj dvojice čiarou ---------- */
  const PCOL = ["#2F5BEA", "#D9480F", "#7048E8", "#0B7285", "#C2255C", "#5C940D", "#E67700", "#1864AB"];
  DUT.pary = T => mk("pary", T, T => { const dn = done(T), d = DR(T), s = sel(T), L = ORD(T.id + ":l", T.left.map(x => x.id)).map(id => T.left.find(x => x.id === id)), R = ORD(T.id + ":r", T.right.map(x => x.id)).map(id => T.right.find(x => x.id === id));
    const ok = T.left.filter(x => d[x.id] === x.a).length, per = perOf(T, T.left.length);
    return `<p class="ins">${T.ins ? T.ins + " " : ""}<b>Potiahni</b> čiaru od pojmu vľavo k správnemu vysvetleniu vpravo, alebo klikni na pojem a potom na vysvetlenie. Spojenie zmeníš novým spojením.${T.right.length > T.left.length ? " Jedno vysvetlenie je navyše." : ""} ${perTx(per, "dvojicu", T.left.length, T.max)}</p>
      <div class="pary${T.wide ? " wide" : ""}" id="pary-${T.id}" data-pary="${T.id}"><svg class="plines" aria-hidden="true"></svg>
        <div class="pcol">${L.map(x => `<button class="pl${s === x.id && !dn ? " sel" : ""}${d[x.id] ? " has" : ""}${dn ? rv(d[x.id] === x.a) : ""}" data-dg="${T.id}|${x.id}" ${dn ? "disabled" : ""}><span>${x.t}</span><i class="dot"></i></button>`).join("")}</div>
        <div class="pcol">${R.map((x, i) => `<button class="pr${Object.values(d).includes(x.id) ? " has" : ""}" data-dt="${T.id}|${x.id}" ${dn ? "disabled" : ""}><i class="dot"></i><span><b class="pk">${"ABCDEFGH"[i]}</b> ${x.t}</span></button>`).join("")}</div></div>
      ${dn ? `<p class="why ${ok === T.left.length ? "good" : "miss"}">Správne spojených: <b>${ok} z ${T.left.length}</b>.${ok < T.left.length ? " Správne: " + T.left.filter(x => d[x.id] !== x.a).map(x => `${x.t} → <b>${T.right.find(r => r.id === x.a).t}</b>`).join(" · ") : ""}${T.why ? " " + T.why : ""}</p>` : ""}` +
      CB(T, T.left.every(x => d[x.id]), (n => n === 2 ? "Spoj oba pojmy." : n < 5 ? `Spoj všetky ${n} pojmy.` : `Spoj všetkých ${n} pojmov.`)(T.left.length)); },
    (T, d) => Math.floor(T.left.filter(x => d[x.id] === x.a).length / perOf(T, T.left.length)), (T, d) => T.left.every(x => d[x.id]));

  /* ---------- 3) GAP: doplň dieliky do medzier ---------- */
  DUT.gap = T => mk("gap", T, T => { const dn = done(T), d = DR(T), s = sel(T), B = T.parts.filter(p => typeof p === "object"), used = B.map(b => d[b.b]).filter(Boolean);
    const blank = b => { const v = d[b.b]; return `<span class="gap${v ? " has" : ""}${dn ? rv(v === b.a) : ""}${s && !dn ? " wait" : ""}" data-dt="${T.id}|${b.b}">${v ? `<button class="gch${fr(T.id, v)}${T.mono ? " mono" : ""}" data-dg="${T.id}|${E(v)}" ${dn ? "disabled" : ""}>${E(v)}</button>` : "&nbsp;?&nbsp;"}</span>`; };
    const ok = B.filter(b => d[b.b] === b.a).length, per = perOf(T, B.length);
    return `<p class="ins">${T.ins ? T.ins + " " : ""}<b>Potiahni</b> dieliky do prázdnych políčok (alebo klikni na dielik a potom na políčko).${T.chips.length > B.length ? " Niektoré dieliky sú navyše." : ""} ${T.max === 1 ? "Za úplne správne doplnenie 1 ⭐." : perTx(per, "políčko", B.length, T.max)}</p>
      <div class="gapg${T.pre ? "" : " one"}">${T.pre ? `<div class="cv">${T.pre}</div>` : ""}<div><div class="gform${T.mono ? " mono" : ""}">${T.parts.map(p => typeof p === "object" ? blank(p) : `<span class="gtx">${p}</span>`).join("")}</div>
        <div class="gpool" data-dt="${T.id}|pool">${ORD(T.id + ":c", T.chips).filter(c => !used.includes(c)).map(c => `<button class="gch${s === c && !dn ? " sel" : ""}${T.mono ? " mono" : ""}" data-dg="${T.id}|${E(c)}" ${dn ? "disabled" : ""}>${E(c)}</button>`).join("")}</div></div></div>
      ${dn ? `<p class="why ${ok === B.length ? "good" : "miss"}">${T.why || "Správne: " + B.map(b => `<b>${E(b.a)}</b>`).join(", ")}</p>` : ""}` +
      CB(T, B.every(b => d[b.b]), B.length > 1 ? "Doplň všetky políčka." : "Doplň políčko."); },
    (T, d) => { const B = T.parts.filter(p => typeof p === "object"), ok = B.filter(b => d[b.b] === b.a).length; return T.max === 1 ? (ok === B.length ? 1 : 0) : Math.floor(ok / perOf(T, B.length)); },
    (T, d) => T.parts.filter(p => typeof p === "object").every(b => d[b.b]));

  /* ---------- 4) CHYBY: klikni na všetko chybné ---------- */
  const chScore = (T, d) => { const bad = T.items.filter(x => x.bad), n = bad.filter(x => d[x.id]).length - T.items.filter(x => !x.bad && d[x.id]).length; return Math.floor(Math.max(0, n) / perOf(T, bad.length)); };
  DUT.chyby = T => mk("chyby", T, T => { const dn = done(T), d = DR(T), L = ORD(T.id + ":c", T.items.map(x => x.id)).map(id => T.items.find(x => x.id === id)), nb = T.items.filter(x => x.bad).length;
    return `<p class="ins">${T.ins ? T.ins + " " : ""}<b>Klikni na každ${T.what ? "ú" : "ú"} ${T.what || "chybnú položku"}</b> (opätovným kliknutím označenie zrušíš). Chybných je ${nb >= 5 ? nb : nb === 1 ? "1" : nb}. Za správne odhalené až ${T.max} ⭐, za označenú správnu položku sa bod odpočíta.</p>
      <div class="chyg">${L.map(x => { const m = !!d[x.id]; let c = "chy" + (m ? " mk" : "") + fr(T.id, x.id); if (dn) c += x.bad ? (m ? " ok" : " miss") : (m ? " bad" : "");
        return `<button class="${c}" data-chy="${T.id}|${x.id}" ${dn ? "disabled" : ""}>${x.ctx ? `<span class="cctx">${x.ctx}</span>` : ""}${x.e ? `<span class="ce">${x.e}</span>` : ""}<span class="cf${T.mono ? " mono" : ""}">${x.t}</span>${m ? `<span class="stamp">${T.stamp || "🔍 chyba?"}</span>` : ""}${dn && x.bad && x.why ? `<span class="cwhy">${x.why}</span>` : ""}</button>`; }).join("")}</div>${dn && T.why ? `<p class="why">${T.why}</p>` : ""}` +
      CB(T, Object.keys(d).some(k => k !== "_k" && d[k]), "Klikni aspoň na jednu položku."); }, chScore, (T, d) => Object.keys(d).some(k => k !== "_k" && d[k]));

  /* ---------- 5) NAJDI: v obrázku klikni na všetko, čo… ---------- */
  DUT.najdi = T => mk("najdi", T, T => { const dn = done(T), d = DR(T), vw = T.vw || 600, vh = T.vh || 300, nb = T.items.filter(x => x.bad).length;
    return `<p class="ins">${T.ins ? T.ins + " " : ""}<b>Klikni v obrázku</b> na ${T.what || "každú správnu vec"} (opätovným kliknutím označenie zrušíš). Hľadaných je ${nb}. Za správne nájdené až ${T.max} ⭐, za zlé kliknutie sa bod odpočíta.</p>
      <div class="ppic cv najdi">${T.svg || pic(T)}${T.items.map(x => { const m = !!d[x.id]; let c = "nhit" + (m ? " mk" : "") + fr(T.id, x.id); if (dn) c += x.bad ? (m ? " ok" : " miss") : (m ? " bad" : "");
        return `<button class="${c}" style="left:${(x.x / vw * 100).toFixed(2)}%;top:${(x.y / vh * 100).toFixed(2)}%;width:${((x.w || 70) / vw * 100).toFixed(2)}%;height:${((x.h || 70) / vh * 100).toFixed(2)}%" data-chy="${T.id}|${x.id}" ${dn ? "disabled" : ""} aria-label="${E(x.n || "miesto")}">${m ? "<span>🔍</span>" : ""}</button>`; }).join("")}</div>
      ${dn ? `<p class="why">${T.why || ""} ${T.items.filter(x => x.bad).map(x => `✔ ${x.n || ""}`).join(" · ")}</p>` : ""}` +
      CB(T, Object.keys(d).some(k => k !== "_k" && d[k]), "Klikni aspoň na jedno miesto v obrázku."); }, chScore, (T, d) => Object.keys(d).some(k => k !== "_k" && d[k]));

  /* ---------- 6) POSTUP: zoraď kroky ---------- */
  DUT.postup = T => mk("postup", T, T => { const dn = done(T), d = DR(T), n = T.steps.length; const o = d.o || ORD(T.id + ":o", T.steps.map(x => x.id)), right = T.steps.filter((x, i) => o[i] === x.id).length;
    return `<p class="ins">${T.ins ? T.ins + " " : ""}Zoraď kroky od prvého po posledný: <b>potiahni</b> krok na správne miesto alebo použi šípky ▲ ▼. Keď je poradie hotové, klikni na <b>Toto je moje poradie</b>. Za úplne správne poradie ${T.max} ⭐${T.max > 1 ? ", za čiastočne správne menej" : ""}.</p>
      <ol class="post">${o.map((id, i) => { const x = T.steps.find(p => p.id === id); return `<li class="pst${dn ? rv(T.steps[i].id === id) : ""}${fr(T.id, id)}" data-dt="${T.id}|${id}"><span class="qn">${i + 1}</span><button class="pgrip" data-dg="${T.id}|${id}" ${dn ? "disabled" : ""} aria-label="Potiahni">⠿</button><span class="pt">${x.e ? x.e + " " : ""}${x.t}</span><span class="parr"><button data-pmv="${T.id}|${id}|-1" ${dn || !i ? "disabled" : ""} aria-label="Vyššie">▲</button><button data-pmv="${T.id}|${id}|1" ${dn || i === n - 1 ? "disabled" : ""} aria-label="Nižšie">▼</button></span></li>`; }).join("")}</ol>
      ${dn ? `<p class="why ${right === n ? "good" : "miss"}">${right === n ? "Poradie je správne." : "Správne poradie: " + T.steps.map((x, i) => `${i + 1}. ${x.t}`).join(" → ")}${T.why ? " " + T.why : ""}</p>` : `<div class="row" style="margin-top:8px"><button class="ghost${d.tc ? " on" : ""}" data-pok="${T.id}">${d.tc ? "✔ Poradie je uložené" : "✔ Toto je moje poradie"}</button></div>`}` +
      CB(T, !!d.tc, "Zoraď kroky a potvrď tlačidlom Toto je moje poradie."); },
    (T, d) => { if (!d.o || !d.tc) return 0; const n = T.steps.length, r = T.steps.filter((x, i) => d.o[i] === x.id).length; return r === n ? T.max : Math.min(T.max - 1, Math.floor(r * T.max / n)); }, (T, d) => !!d.tc);

  /* ---------- AUTO: z pôvodnej úlohy A/B/C/D urobí spoj dvojice alebo nájdi nesprávne ---------- */
  const plain = o => typeof o === "string" || typeof o === "number";
  DUT.auto = (M, kind) => { const qs = (M.qs || []).filter(q => q && Array.isArray(q.opts) && q.opts.every(plain) && typeof q.a === "number");
    if (!qs.length || qs.length !== (M.qs || []).length || M.pics) return M;
    const max = M.max || qs.length, why = qs.map(q => q.why).filter(Boolean).join(" ");
    if ((kind === "pary" || qs.length > 1) && qs.length >= 2) {
      const left = qs.map(q => ({ id: "q" + q.id, t: q.q, a: "r" + q.id })), right = qs.map(q => ({ id: "r" + q.id, t: String(q.opts[q.a]) }));
      qs.forEach((q, i) => { if (right.length < qs.length + 2) { const w = q.opts.findIndex((o, j) => j !== q.a && !right.some(r => r.t === String(o))); if (w >= 0) right.push({ id: "x" + i, t: String(q.opts[w]) }); } });
      return DUT.pary({ id: M.id, max, per: Math.max(1, Math.round(qs.length / max)), wide: 1, ins: "Spoj každú otázku so správnou odpoveďou.", left, right, why }); }
    const q = qs[0], nb = q.opts.length - 1;
    return DUT.chyby({ id: M.id, max, per: Math.max(1, Math.round(nb / max)), what: "nesprávnu odpoveď", stamp: "❌ nesprávne?", ins: q.q, items: q.opts.map((o, i) => ({ id: "o" + i, t: String(o), bad: i !== q.a ? 1 : 0 })), why }); };

  /* ---------- priradenie, klikanie ---------- */
  const TK = id => (g("TASKS") || {})[id];
  function setDnd(id, item, tg) { const T = TK(id); if (!T || done(T) || st().finished) return; const d = D(T);
    if (T.kind === "popis") { T.pins.forEach(p => { if (d[p.id] === item) delete d[p.id]; }); if (tg !== "pool") d[tg] = item; }
    else if (T.kind === "pary") { if (tg === "pool") delete d[item]; else { T.left.forEach(x => { if (d[x.id] === tg) delete d[x.id]; }); d[item] = tg; } }
    else if (T.kind === "gap") { T.parts.forEach(p => { if (typeof p === "object" && d[p.b] === item) delete d[p.b]; }); if (tg !== "pool") d[tg] = item; }
    else if (T.kind === "postup") { if (!d.o) d.o = ORD(T.id + ":o", T.steps.map(x => x.id)).slice(); const a = d.o.indexOf(item), b = d.o.indexOf(tg); if (a < 0 || b < 0 || a === b) return; d.o.splice(a, 1); d.o.splice(b, 0, item); }
    st().sel[id] = null; FRESH = [id, item]; BEE.say(tg === "pool" ? "Vrátené späť. 🔙" : ["Šup tam! 👍", "Uložené. 💾", "Pekne ťaháš!", "Mám to. ✍️"][Math.floor(Math.random() * 4)]); RER(); }
  const unesc = s => { const t = document.createElement("textarea"); t.innerHTML = s; return t.value; };
  document.addEventListener("click", e => {
    if (DG.just) { DG.just = false; e.stopPropagation(); e.preventDefault(); return; }
    const mv = e.target.closest("[data-pmv]"); if (mv) { const [id, k, dir] = mv.dataset.pmv.split("|"), T = TK(id); if (!T || done(T)) return; e.stopPropagation(); const d = D(T); if (!d.o) d.o = ORD(T.id + ":o", T.steps.map(x => x.id)).slice(); const a = d.o.indexOf(k), b = a + +dir; if (b < 0 || b >= d.o.length) return; d.o.splice(a, 1); d.o.splice(b, 0, k); FRESH = [id, k]; return RER(); }
    const pk = e.target.closest("[data-pok]"); if (pk) { const T = TK(pk.dataset.pok); if (!T || done(T)) return; e.stopPropagation(); const d = D(T); if (!d.o) d.o = ORD(T.id + ":o", T.steps.map(x => x.id)).slice(); d.tc = 1; BEE.say("Poradie je uložené. 📋"); return RER(); }
    const gg = e.target.closest("[data-dg]"), tgt = e.target.closest("[data-dt]");
    if (gg && !gg.disabled) { const i = gg.dataset.dg.indexOf("|"), id = gg.dataset.dg.slice(0, i), k = unesc(gg.dataset.dg.slice(i + 1)), T = TK(id); if (!T || !T.kind || done(T) || T.kind === "postup") return; e.stopPropagation();
      if (T.kind === "pary" || !tgt || tgt.dataset.dt.endsWith("|pool")) { st().sel[id] = st().sel[id] === k ? null : k; RER(); return; } }
    if (tgt) { const [id, k] = tgt.dataset.dt.split("|"), T = TK(id); if (!T || !T.kind || done(T) || T.kind === "postup") return; e.stopPropagation(); const s = st().sel[id];
      if (s) return setDnd(id, s, k); const d = DR(T); if ((T.kind === "popis" || T.kind === "gap") && d[k]) { st().sel[id] = d[k]; RER(); } return; }
    const ch = e.target.closest("[data-chy]"); if (ch) { const [id, k] = ch.dataset.chy.split("|"), T = TK(id); if (!T || done(T)) return; e.stopPropagation(); const d = D(T); d[k] = !d[k]; FRESH = [id, k]; BEE.say(d[k] ? "Označené. 🔍" : "Označenie zrušené."); return RER(); }
  }, true);
  /* ťahanie myšou aj prstom */
  const DG = { on: null, just: false };
  document.addEventListener("pointerdown", e => { const gg = e.target.closest("[data-dg]"); if (!gg || gg.disabled) return; const id = gg.dataset.dg.split("|")[0], T = TK(id); if (!T || !T.kind || done(T) || st().finished) return;
    DG.on = { el: gg, x: e.clientX, y: e.clientY, moved: false, src: gg.dataset.dg, id, T }; });
  document.addEventListener("pointermove", e => { const Q = DG.on; if (!Q) return; if (!Q.moved && Math.hypot(e.clientX - Q.x, e.clientY - Q.y) < 7) return; e.preventDefault();
    if (!Q.moved) { Q.moved = true; document.body.classList.add("dgging");
      if (Q.T.kind === "pary") { Q.box = document.getElementById("pary-" + Q.id); const r = Q.el.getBoundingClientRect(), b = Q.box.getBoundingClientRect(); Q.p0 = [r.right - b.left - 6, r.top + r.height / 2 - b.top]; Q.col = PCOL[Q.T.left.findIndex(x => x.id === Q.src.split("|")[1]) % PCOL.length]; }
      else { Q.gh = Q.el.cloneNode(true); Q.gh.classList.add("dghost"); const r = Q.el.getBoundingClientRect(); Q.gh.style.width = r.width + "px"; Q.ox = e.clientX - r.left; Q.oy = e.clientY - r.top; document.body.appendChild(Q.gh); Q.el.classList.add("dgsrc"); } }
    if (Q.gh) { Q.gh.style.left = (e.clientX - Q.ox) + "px"; Q.gh.style.top = (e.clientY - Q.oy) + "px"; }
    if (Q.box) { const b = Q.box.getBoundingClientRect(), sv = Q.box.querySelector(".plines"); let l = sv.querySelector(".plive"); if (!l) { l = document.createElementNS("http://www.w3.org/2000/svg", "path"); l.setAttribute("class", "plive"); sv.appendChild(l); }
      const x2 = e.clientX - b.left, y2 = e.clientY - b.top; l.setAttribute("d", `M${Q.p0[0]} ${Q.p0[1]} C${Q.p0[0] + 60} ${Q.p0[1]} ${x2 - 60} ${y2} ${x2} ${y2}`); l.setAttribute("stroke", Q.col); }
    document.querySelectorAll(".dtover").forEach(x => x.classList.remove("dtover")); const u = dtAt(e, Q); if (u) u.classList.add("dtover"); }, { passive: false });
  function dtAt(e, Q) { if (Q.gh) Q.gh.style.display = "none"; const el = document.elementFromPoint(e.clientX, e.clientY); if (Q.gh) Q.gh.style.display = ""; const t = el && el.closest ? el.closest("[data-dt]") : null; return t && t.dataset.dt.split("|")[0] === Q.id ? t : null; }
  const dgEnd = e => { const Q = DG.on; if (!Q) return; DG.on = null; document.body.classList.remove("dgging"); document.querySelectorAll(".dtover").forEach(x => x.classList.remove("dtover"));
    if (Q.gh) Q.gh.remove(); Q.el.classList.remove("dgsrc"); if (!Q.moved) return; DG.just = true; setTimeout(() => { DG.just = false; }, 60);
    const tg = e.type === "pointerup" ? dtAt(e, Q) : null; if (tg) setDnd(Q.id, unesc(Q.src.slice(Q.src.indexOf("|") + 1)), tg.dataset.dt.split("|")[1]); else drawPary(); };
  document.addEventListener("pointerup", dgEnd); document.addEventListener("pointercancel", dgEnd);
  function drawPary() { document.querySelectorAll("[data-pary]").forEach(box => { const T = TK(box.dataset.pary); if (!T) return; const sv = box.querySelector(".plines"), b = box.getBoundingClientRect(); sv.setAttribute("width", b.width); sv.setAttribute("height", b.height);
    const d = DR(T), dn = done(T); let h = "";
    T.left.forEach((x, i) => { const r = d[x.id]; if (!r) return; const a = box.querySelector(`[data-dg="${T.id}|${x.id}"]`), c = box.querySelector(`[data-dt="${T.id}|${r}"]`); if (!a || !c) return;
      const ra = a.getBoundingClientRect(), rc = c.getBoundingClientRect(), x1 = ra.right - b.left - 6, y1 = ra.top + ra.height / 2 - b.top, x2 = rc.left - b.left + 6, y2 = rc.top + rc.height / 2 - b.top;
      h += `<path class="pline${FRESH && FRESH[0] === T.id && FRESH[1] === x.id ? " drawn" : ""}" d="M${x1} ${y1} C${x1 + 60} ${y1} ${x2 - 60} ${y2} ${x2} ${y2}" stroke="${dn ? (r === x.a ? "#12805A" : "#C0392B") : PCOL[i % PCOL.length]}"/>`; });
    sv.innerHTML = h; }); }
  W.addEventListener("resize", () => drawPary());

  /* ---------- maskot, odznaky, konfety ---------- */
  const BEE = DUT.bee = { tm: null, mascot: null,
    say(txt, mood, ms) { if (!this.mascot || (W.matchMedia("(max-width:520px)").matches && !mood)) return; let b = document.getElementById("beebox"); if (!b) { b = document.createElement("div"); b.id = "beebox"; b.setAttribute("aria-live", "polite"); document.body.appendChild(b); }
      b.innerHTML = `<div class="bb">${txt}</div><div class="bv ${mood || "hop"}">${this.mascot(mood === "joy" ? "wow" : mood === "sad" ? "sad" : mood === "wow" ? "wow" : "")}</div>`; b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
      clearTimeout(this.tm); this.tm = setTimeout(() => b.classList.remove("show"), ms || 2200); } };
  DUT.confetti = function (n) { if (W.matchMedia("(prefers-reduced-motion: reduce)").matches) return; const c = document.createElement("canvas"); c.className = "confetti"; document.body.appendChild(c); const x = c.getContext("2d");
    const Wd = c.width = innerWidth, H = c.height = innerHeight, cols = ["#FFC93C", "#2F5BEA", "#12805A", "#E8590C", "#C2255C", "#7048E8"];
    const P = Array.from({ length: n || 140 }, () => ({ x: Wd / 2 + (Math.random() - .5) * Wd * .3, y: H * .35, vx: (Math.random() - .5) * 13, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 4, a: Math.random() * 6, va: (Math.random() - .5) * .3, c: cols[Math.floor(Math.random() * cols.length)], s: Math.random() < .3 }));
    const t0 = performance.now(); (function f(t) { const k = (t - t0) / 1000; x.clearRect(0, 0, Wd, H); P.forEach(p => { p.vy += .32; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - k / 3.2); x.fillStyle = p.c; if (p.s) { x.beginPath(); x.arc(0, 0, p.r / 2, 0, 7); x.fill(); } else x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); });
      if (k < 3.2) requestAnimationFrame(f); else c.remove(); })(t0); };

  DUT.install = function (o) { o = o || {}; BEE.mascot = o.mascot || null; const REV = o.reveal || "now";
    const S = st(), TASKS = g("TASKS"), STEPS = g("STEPS"), STEP_TASKS = g("STEP_TASKS"), maxOf = g("maxOf");
    const isDone = o.done || (id => !!st().t[id]);
    /* staré odpovede z pôvodných (vymenených) úloh: rozpracovaná DÚ ich zahodí */
    if (S && !S.finished) { let ch = false; Object.values(TASKS).forEach(T => { if (T.kind) { const d = S.d[T.id]; if (d && d._k !== T.kind) { delete S.d[T.id]; delete S.t[T.id]; ch = true; } } });
      Object.keys(S.t || {}).forEach(k => { if (!TASKS[k]) { delete S.t[k]; ch = true; } }); if (ch) g("save")(); }
    const MIS = STEPS.slice(1, -1).filter(s => STEP_TASKS[s.id] && STEP_TASKS[s.id].length);
    const mDone = s => STEP_TASKS[s.id].every(isDone);
    const shelf = fin => `<div class="bshelf">${MIS.map(s => { let cl, sub; if (fin) { const ts = STEP_TASKS[s.id], a = ts.reduce((x, t) => x + (st().t[t] ? st().t[t].score : 0), 0), mx = ts.reduce((x, t) => x + maxOf(TASKS[t]), 0), p = mx ? a / mx : 0;
        cl = p >= .9 ? "gold" : p >= .6 ? "silver" : p >= .3 ? "bronze" : "lock"; sub = p >= .9 ? "zlatý" : p >= .6 ? "strieborný" : p >= .3 ? "bronzový" : "nezískaný"; }
      else { cl = (st().bdg || {})[s.id] ? "got" : "lock"; sub = cl === "got" ? "získaný" : "zatiaľ nie"; }
      return `<div class="bdg ${cl}"><div class="bm">${s.ic || "🏅"}</div><b>${s.title || s.nm || ""}</b><small>${sub}</small></div>`; }).join("")}</div>`;
    let PREV = null, CONF = false;
    const R0 = g("render"); W.eval("render = function (sc) { DUT._r0(sc); try { DUT._after(); } catch (e) { console.warn(e); } }"); DUT._r0 = R0;
    if (REV === "now" && typeof g("check") === "function") { DUT._c0 = g("check"); W.eval("check = function (id) { DUT._c0(id); try { DUT._checked(id); } catch (e) { console.warn(e); } }"); }
    DUT._checked = id => { const r = st().t[id]; if (!r) return; FRESH = null;
      if (r.score === r.max) BEE.say(["Výborne! ⭐", "Super, všetko správne! 🎉", "Bravó! 🌟"][Math.floor(Math.random() * 3)], "joy"); else if (r.score > 0) BEE.say(`Dobre! ${r.score} z ${r.max} ⭐. Pozri si vysvetlenie.`, "wow", 2800); else BEE.say("Nevadí, prečítaj si vysvetlenie. 💡", "sad", 2800); };
    DUT._after = () => { drawPary(); FRESH = null; const S = st(); const id = STEPS[S.cur] && STEPS[S.cur].id, main = document.getElementById("main");
      const top = document.querySelector("#top .pts"); if (top && !S.finished && !document.querySelector("#top .bpill")) top.insertAdjacentHTML("afterend", `<div class="bpill" title="Odznaky za dokončené misie">🏅 ${Object.keys(S.bdg || {}).length}/${MIS.length}</div>`);
      if (S.finished) { if (main) main.classList.add("revealed"); if (id === "vysledok" && main) { const bn = main.querySelector(".bign"); if (bn && !main.querySelector(".bshelf")) bn.insertAdjacentHTML("afterend", `<h3 style="margin:18px 0 6px">🏅 Tvoje odznaky</h3>` + shelf(true));
          if (!CONF) { CONF = true; setTimeout(() => DUT.confetti(180), 250); const gr = g("gradeOf")(g("total")(), g("MAX")); BEE.say(gr <= 2 ? "Výborný výsledok! 🎉" : "Hotovo! Pozri si vysvetlenia v misiách.", gr <= 2 ? "joy" : "wow", 4200); } } PREV = null; return; }
      if (id === "start" && main && S.started && !main.querySelector(".bshelf")) { const h = main.querySelector(".hero, .start, .result"); if (h) h.insertAdjacentHTML("afterend", `<h3 style="margin:14px 0 6px">🏅 Odznaky za misie</h3>` + shelf(false)); }
      if (REV === "now" && main) main.classList.add("revealed");
      const now = {}; Object.keys(TASKS).forEach(k => now[k] = isDone(k));
      if (PREV && S.started) { const nw = MIS.filter(s => mDone(s) && !(S.bdg || {})[s.id]);
        if (nw.length) { S.bdg = S.bdg || {}; nw.forEach(s => S.bdg[s.id] = 1); g("save")(); BEE.say(`🏅 Nový odznak: <b>${nw[0].title || ""}</b> ${nw[0].ic || ""}`, "joy", 3200); DUT.confetti(70); const p = document.querySelector("#top .bpill"); if (p) { p.textContent = "🏅 " + Object.keys(S.bdg).length + "/" + MIS.length; p.classList.add("bump"); } }
        else if (REV === "end") { const k = Object.keys(now).find(k => now[k] && !PREV[k]); if (k) { const s = MIS.find(s => STEP_TASKS[s.id].includes(k)); const left = s ? STEP_TASKS[s.id].filter(x => !now[x]).length : 0; BEE.say(left ? `Úloha vyplnená ✔ V misii ešte ${left === 1 ? "1 úloha" : left + " úlohy"}.` : "Úloha vyplnená ✔", "wow"); } } }
      PREV = now; };
    if (S && S.started && !S.finished) setTimeout(() => BEE.say(`Ahoj${S.name ? ", " + E(S.name.trim().split(" ")[0]) : ""}! Za každú dokončenú misiu dostaneš odznak. 🏅`, "wow", 3600), 900);
  };
})();
