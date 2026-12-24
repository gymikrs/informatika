/* ===== DURINA – spoločný súbor praktických úloh (gymrs.eu/durina.js), v1.9 =====
   Stavebnica úloh, ich animácie, orientačné odpočítavanie a opravy PIN-u a posuvníkov.
   Hodina ho načíta riadkom <script src="durina.js"></script> PRED svojím skriptom, úlohy definuje cez ptDef a DURINA.…
   a tesne pred výpočtom bodov (const MAX) zavolá DURINA.install({ min: 30 }).
   Stavebnica: plug (zapoj kábel do zásuvky), fault (nájdi chybu a oprav), list (vyber zo zoznamu sietí),
   screens (klikaj v zariadení), call (poraď zákazníkovi),
   range (posuň do vzdialenosti a vyber), network (poskladaj celok zo zariadení), connect (prepoj zákazníkovi zariadenia),
   fill (naplň úložisko), page (nastav stranu a okraje). Na obrázky k fault: files (okno so zoznamom súborov alebo nastavení), tree (strom priečinkov),
   sheet (tabuľka s bunkami), track (časová os zvuku alebo videa). pic (vlastný živý obrázok k nastavovaniu hodnôt).
   OPAKOVANIE (od v1.5): ak má hodina otázky v súbore opakovanie-<trieda>.js, durina.js jej sama pridá 1. zastávku
   „Opakovanie z minulej hodiny“ (od v1.9 sa známka zapíše do prehľadu učiteľa a žiaka, do váženého priemeru sa nepočíta). Súbor hodiny sa nemení. Zoznam tried je v OPAK_TRIEDY na konci. */
const DURINA = (() => {
  const INK = "#16213A", BL = "#2F5BEA", MET = "#C9CDD6", MS = "#7D8596";
  const TX = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.fs || 13}" ${o.a ? `text-anchor="${o.a}"` : ""} fill="${o.c || INK}" font-weight="${o.b ? 700 : 400}"${o.mono ? ` font-family="Consolas,monospace"` : ""}>${s}</text>`;
  const EM = (x, y, e, fs) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${fs || 26}">${e}</text>`;
  const RC = (x, y, w, h, f, s, r, sw) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r == null ? 8 : r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${sw || 2}"` : ""}/>`;
  const wire = (d, c, w) => `<path d="${d}" fill="none" stroke="${c || "#3A3355"}" stroke-width="${w || 5}" stroke-linecap="round"/>`;
  const dots = (p, c) => `<circle r="4" fill="${c || "#F0B429"}"><animateMotion dur="2s" repeatCount="indefinite" path="${p}"/></circle>`;
  const bob = (inner, d) => `<g>${inner}<animateTransform attributeName="transform" type="translate" values="0 0;0 ${-(d || 4)};0 0" dur="1.6s" repeatCount="indefinite"/></g>`;
  const blink = t => t.replace(/<\/text>$/, `<animate attributeName="opacity" values="1;1;.15;1" dur="1.5s" repeatCount="indefinite"/></text>`);
  const wave = (x, y, c, r1) => [0, 1, 2].map(q => `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="${c || BL}" stroke-width="2.5" opacity="0"><animate attributeName="r" values="20;${r1 || 60}" dur="2.4s" begin="${q * .8}s" repeatCount="indefinite"/><animate attributeName="opacity" values=".7;0" dur="2.4s" begin="${q * .8}s" repeatCount="indefinite"/></circle>`).join("");
  const G = (k, x, y, inner) => `<g data-k="${k}" data-x="${Math.round(x)}" data-y="${Math.round(y)}">${inner}</g>`;   /* nová skupina vyskočí, presunutá sa posunie */
  const sbars = (x, y, n, c) => [0, 1, 2, 3].map(i => RC(x + i * 9, y - 7 - i * 5, 7, 7 + i * 5, i < n ? (c || BL) : "#D6DCE6", null, 1)).join("");
  /* farby ako rgb(): anim.js inak berie obrázky ako grafy */
  const rgb = s => s.replace(/(fill|stroke)="#([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})([0-9A-Fa-f]{2})"/g, (_, a, x, y, z) => `${a}="rgb(${parseInt(x, 16)},${parseInt(y, 16)},${parseInt(z, 16)})"`);
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}" font-family="Rubik,Segoe UI,Arial,sans-serif">${RC(0, 0, w, h, "#F5F7FA", null, 12)}${body}</svg>`;
  const wrap = (inner, id, i, cl) => `<div class="nwsc ${cl || ""}" data-nid="${id}" data-ni="${i}">${rgb(inner)}</div>`;
  const spot = (id, i, k, val, [x, y, w, h], on, lab) => `<rect class="hz ${on ? "hsel" : ""}" data-nw="${id}|${i}|${k}|${val}" x="${x}" y="${y}" width="${w}" height="${h}" rx="9" tabindex="0" role="button" aria-label="${lab}" aria-pressed="${!!on}"/>`;
  const ring = (k, x, y, c) => `<circle data-ring="${k}" cx="${x}" cy="${y}" r="26" fill="none" stroke="${c || "#F0B429"}" stroke-width="5" opacity="0"/>`;
  /* tvary konektorov a zásuviek */
  const shape = (k, x, y, port) => { const f = port ? "#0E1526" : MET, s = port ? "#AEB7C8" : MS, a = `fill="${f}" stroke="${s}" stroke-width="2"`;
    return ({ hdmi: `<path d="M${x - 24} ${y - 9} h48 v9 l-7 9 h-34 l-7 -9z" ${a}/><rect x="${x - 15}" y="${y - 4}" width="30" height="4" fill="${s}"/>`,
      rj: `<path d="M${x - 17} ${y - 15} h34 v22 h-8 v8 h-18 v-8 h-8z" ${a}/>${[0, 1, 2, 3, 4, 5].map(i => `<line x1="${x - 11 + i * 4.4}" y1="${y - 13}" x2="${x - 11 + i * 4.4}" y2="${y - 6}" stroke="#C9A227" stroke-width="2"/>`).join("")}`,
      jack: port ? `<circle cx="${x}" cy="${y}" r="13" fill="#3CA36B" stroke="${s}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="5" fill="#0E1526"/>` : `<rect x="${x - 22}" y="${y - 8}" width="18" height="16" rx="3" fill="#3A3355"/><path d="M${x - 4} ${y - 4} h22 l5 4 l-5 4 h-22z" ${a}/>`,
      usba: `<rect x="${x - 21}" y="${y - 9}" width="42" height="18" rx="2" ${a}/><rect x="${x - 15}" y="${y - 5}" width="30" height="6" fill="${port ? "#4C7DF0" : "#fff"}"/>`,
      usbc: `<rect x="${x - 15}" y="${y - 7}" width="30" height="14" rx="7" ${a}/><rect x="${x - 8}" y="${y - 2}" width="16" height="4" rx="2" fill="${port ? s : "#fff"}"/>`,
      pwr: `<path d="M${x - 20} ${y - 15} h40 v20 l-9 10 h-22 l-9 -10z" ${a}/>${[[-9, -2], [0, -8], [9, -2]].map(([dx, dy]) => `<rect x="${x + dx - 2}" y="${y + dy}" width="4" height="9" fill="${port ? s : INK}"/>`).join("")}`,
      dc: port ? `<circle cx="${x}" cy="${y}" r="12" ${a}/><circle cx="${x}" cy="${y}" r="3.5" fill="${s}"/>` : `<rect x="${x - 22}" y="${y - 7}" width="24" height="14" rx="4" fill="#3A3355"/><rect x="${x + 2}" y="${y - 4}" width="18" height="8" rx="2" ${a}/>`,
      wifi: `<circle cx="${x}" cy="${y + 9}" r="3.5" fill="${port ? "#8EC5F2" : BL}"/>${[8, 15].map(r => `<path d="M${x - r} ${y + 9 - r * .8} Q${x} ${y + 3 - r * 1.35} ${x + r} ${y + 9 - r * .8}" fill="none" stroke="${port ? "#8EC5F2" : BL}" stroke-width="3" stroke-linecap="round"/>`).join("")}` })[k]; };
  const V = (id, i) => ptS(id).v[i], LK = (id, i) => ptZL(id, i);

  /* --- ZAPOJ: c = { dev: [[emoji, názov]…], ports: { k: { x, y, s, l } }, cables: { k: [názov, tvar, farba] }, box: "nápis na zariadení" }; zákazka i patrí zariadeniu i --- */
  function plug(id, c, zaks) { const PK = Object.keys(c.ports), PN = k => c.ports[k].l || c.ports[k].n, step = 312 / c.dev.length, DY = j => 8 + step * j, W = c.w || [400, 308];
    const scene = i => () => { const st = ptS(id), v = st.v[i], L = LK(id, i), ks = Object.keys(c.cables);
      const body = `${RC(W[0], 24, W[1], 270, "#34425F", INK, 12, 3)}${TX(W[0] + W[1] / 2, 318, c.box, { a: "middle", fs: 14, b: 1 })}
        ${PK.map(k => { const p = c.ports[k]; return RC(p.x - 40, p.y - 40, 80, 92, p.f || "#46557A", null, 9) + shape(p.s, p.x, p.y + (p.l ? 0 : 6), 1) + (p.l ? TX(p.x, p.y + 43, p.l, { a: "middle", fs: 11.5, b: 1, c: "#fff" }) : ""); }).join("")}
        ${c.dev.map(([e, n], j) => { const y = DY(j); return G("d" + j, 0, 0, RC(10, y, 156, 46, j === i ? "#D5DFFB" : "#fff", j === i ? BL : "#C9D1DF", 9, j === i ? 3 : 1.5) + (j === i && !L ? bob(EM(34, y + 31, e, 22), 5) : EM(34, y + 31, e, 22)) + TX(56, y + 29, n, { fs: 13, b: j === i })); }).join("")}
        ${st.v.map((w, j) => { const y = DY(j) + 23, cb = c.cables[w.c]; if (!cb) return ""; const p = c.ports[w.p], air = cb[1] === "wifi", g = p ? (p.y < 150 ? 146 : 268) + j * 3.6 : 0;
          const d = !p ? `M166 ${y} C200 ${y} 210 ${y + 4} 250 ${y + 4}` : `M166 ${y} C${W[0] - 110} ${y} ${W[0] - 110} ${g} ${W[0] - 6} ${g} H${p.x - 8} Q${p.x} ${g} ${p.x} ${g - 8} V${p.y + 14}`;
          return `<path data-ln="${j}:${w.c}:${w.p}" d="${d}" fill="none" stroke="${cb[2]}" stroke-width="${j === i ? 7 : 4}" ${air ? 'stroke-dasharray="2 13"' : ""} stroke-linecap="round" opacity="${j === i ? 1 : .6}"/>${p ? dots(d) : G("plug" + j + w.c, 0, 0, bob(shape(cb[1], 276, y + 4), 3))}`; }).join("")}
        ${PK.map(k => spot(id, i, "p", k, [c.ports[k].x - 40, c.ports[k].y - 40, 80, 92], v.p === k, c.ports[k].l || "zásuvka " + (PK.indexOf(k) + 1))).join("")}${c.ports[v.p] ? ring(v.p, c.ports[v.p].x, c.ports[v.p].y) : ""}`;
      return `<p class="nwl">1. ${c.pick || "Vyber kábel"}</p><div class="nwk">${PTO(id + ":kab", ks).map(j => { const k = ks[j]; return `<button class="${v.c === k ? "on" : ""}" data-nw="${id}|${i}|c|${k}" ${L ? "disabled" : ""}><svg viewBox="0 0 60 36" aria-hidden="true">${rgb(shape(c.cables[k][1], 30, 18))}</svg>${c.cables[k][0]}</button>`; }).join("")}</div>
        <p class="nwl">2. ${c.drop || "Klikni na zásuvku (alebo do nej kábel potiahni myšou)"}</p>${wrap(svg(720, 330, body, c.box), id, i, "nwplug" + (v.c !== -1 && v.p === -1 && !L ? " nwarm" : ""))}`; };
    plug.y = plug.y || {}; plug.y[id] = j => DY(j) + 23;
    return zaks.map((z, i) => Object.assign({ f: [{ k: "c", l: "Kábel", t: "pick" }, { k: "p", l: "Zásuvka", t: "pick" }], a: {}, scene: scene(i), ok: v => v.c === z.c && [].concat(z.p).includes(v.p),
      sol: `<b>${c.cables[z.c][0]}</b> → <b>${z.pl || PN([].concat(z.p)[0])}</b>`, you: v => `${c.cables[v.c] ? c.cables[v.c][0] : "nič"} → ${c.ports[v.p] ? PN(v.p) : "nič"}` }, { ic: z.ic, t: z.t })); }

  /* --- NÁJDI CHYBU: { ic, t, h?, draw, spots: { k: [x, y, w, h, názov] }, m: správne miesto, o: [správna oprava, …] } --- */
  function fault(id, zaks, lb) { lb = lb || ["Klikni na miesto, kde je chyba", "Vyber opravu", "chyba", "oprava", "Obrázok s chybou"]; return zaks.map((z, i) => ({ ic: z.ic, t: z.t, f: [{ k: "m", l: "Miesto", t: "pick" }, { k: "r", l: "2. " + lb[1], t: "opt", o: z.o }], a: { m: z.m, r: z.o[0] },
    sol: `${lb[2]}: <b>${z.spots[z.m][4]}</b>, ${lb[3]}: <b>${z.o[0]}</b>`, you: v => `${v.m === -1 ? "nič" : z.spots[v.m][4]}, ${v.r >= 0 ? z.o[v.r] : "nič"}`,
    scene: () => { const v = V(id, i), s = z.spots[v.m]; return `<p class="nwl">1. ${lb[0]}</p>${wrap(svg(720, z.h || 285, G("sc" + i, 0, 0, z.draw()) + Object.entries(z.spots).map(([k, q]) => spot(id, i, "m", k, q, v.m === k, q[4])).join("") + (s ? G("w" + v.m, 0, 0, `<g pointer-events="none"><circle cx="${s[0] + s[2] - 4}" cy="${s[1] + 6}" r="17" fill="#FFFFFF" stroke="${BL}" stroke-width="2.5"/>${EM(s[0] + s[2] - 4, s[1] + 13, "🔧", 19)}</g>`) + ring(v.m, s[0] + s[2] / 2, s[1] + s[3] / 2, BL) : ""), lb[4]), id, i)}`; } })); }

  const bars = n => `<span class="nwbars" aria-label="signál ${n} zo 4">${[0, 1, 2, 3].map(i => `<i class="${i < n ? "f" : ""}" style="height:${5 + i * 3.5}px"></i>`).join("")}</span>`;
  const device = (kind, title, body, key) => `<div class="nwph ${kind || ""}"><div class="nwin"><div class="nwbar"><span>10:15</span><span>🔋 78 %</span></div><div data-scr="${key}"><div class="nwtit">${title}</div><div class="nwbody">${body}</div></div></div></div>`;
  /* --- VYBER SIEŤ: { ic, t, note?, nets: [[názov, zámok?, signál]…], a: index správnej, why } --- */
  function list(id, zaks) { return zaks.map((z, i) => ({ ic: z.ic, t: z.t, f: [{ k: "n", l: "Sieť", t: "pick" }], a: {}, ok: v => +v.n === z.a && v.n !== -1, sol: `<b>${z.nets[z.a][0]}</b>${z.nets[z.a][1] ? " 🔒" : ""} – ${z.why}`, you: v => v.n === -1 ? "nič" : z.nets[+v.n][0] + (z.nets[+v.n][1] ? " 🔒" : " (otvorená)"),
    scene: () => { const v = V(id, i), rv = REVEAL(); return wrap(`<div class="nwdev">${z.note ? `<div class="nwnote">${z.note}</div>` : ""}${device("", "📶 Wi-Fi siete v dosahu", PTO(`${id}:n${i}`, z.nets).map(j => { const [n, l, s] = z.nets[j]; return `<button class="nwrow ${v.n === String(j) ? "on" : ""} ${rv && j === z.a ? "best" : ""}" data-nw="${id}|${i}|n|${j}" ${LK(id, i) ? "disabled" : ""}>${bars(s)}<b class="asc">${n}</b><small>${l ? "🔒 s heslom" : "otvorená"}</small></button>`; }).join(""), "s" + i)}</div>`, id, i); } })); }

  /* --- KLIKAJ V ZARIADENÍ: { ic, t, note?, kind: ""|"tab"|"win", scr: { home: { t, app?, it: [[ikona, text, ďalšia obrazovka, značka?]…] } … }, a: [značky v poradí], sol }
         obrazovka "end" = koniec; stav je zoznam kliknutí, preto sa dá vrátiť o krok späť --- */
  function screens(id, zaks) { const walk = (z, s) => { let at = "home"; const tk = [], lb = []; (s === -1 || !s ? "" : s).split(".").filter(x => x !== "").forEach(x => { const it = z.scr[at] && z.scr[at].it[+x]; if (!it) return; at = it[2]; lb.push(it[1]); if (it[3]) tk.push(it[3]); }); return { at, tk, lb }; };
    return zaks.map((z, i) => ({ scr: z.scr, tg: z.a, ic: z.ic, t: z.t, f: [{ k: "s", l: "Postup", t: "pick" }], a: {}, ready: v => walk(z, v.s).at === "end", ok: v => { const w = walk(z, v.s); return w.at === "end" && w.tk.join() === z.a.join(); }, sol: z.sol, you: v => walk(z, v.s).lb.join(" › ") || "nič",
      scene: () => { const v = V(id, i), s = v.s === -1 ? "" : v.s, w = walk(z, s), sc = z.scr[w.at], L = LK(id, i), dis = L ? "disabled" : "", nx = x => `data-nw="${id}|${i}|s|${s === "" ? "" : s + "."}${x}"`;
        const body = w.at === "end" ? `<div style="text-align:center;padding:34px 8px"><div style="font-size:44px">🏁</div><p style="margin:8px 0 0"><b>Nastavenie je dokončené.</b><br>Ak si si istý, odovzdaj zákazku.</p></div>`
          : sc.app ? `<div class="nwapps">${sc.it.map((q, j) => `<button class="nwapp" ${nx(j)} ${dis}><i>${q[0]}</i>${q[1]}</button>`).join("")}</div>`
          : (sc.p ? `<p style="margin:2px 0 6px;font-size:14px">${sc.p}</p>` : "") + sc.it.map((q, j) => `<button class="nwrow" ${nx(j)} ${dis}><span>${q[0]}</span><b class="asc">${q[1]}</b>${q[4] ? `<small>${q[4]}</small>` : ""}</button>`).join("");
        return wrap(`<div class="nwdev">${z.note ? `<div class="nwnote">${z.note}</div>` : ""}<div>${device(z.kind, w.at === "end" ? "✔ Hotovo" : sc.t, body, "k" + s)}<div class="nwctl"><button class="ghost" data-nw="${id}|${i}|s|${s.split(".").slice(0, -1).join(".") || "@"}" ${L || s === "" ? "disabled" : ""}>← Späť</button><button class="ghost" data-nw="${id}|${i}|s|@" ${L || s === "" ? "disabled" : ""}>↺ Od začiatku</button></div></div></div>`, id, i); } })); }

  /* --- PORAĎ ZÁKAZNÍKOVI: lv = [[emoji, úroveň]…], adv = [rada…]; zákazka { ic, t, l: index úrovne, r: index rady } --- */
  const wr = (s, n) => { const L = []; let l = ""; s.split(" ").forEach(w => { if ((l + " " + w).trim().length > n) { L.push(l); l = w; } else l = (l + " " + w).trim(); }); L.push(l); return L; };
  function call(id, lv, adv, zaks, q1) { return zaks.map((z, i) => ({ ic: z.ic, t: z.t, f: [{ k: "l", l: "1. " + (q1 || "Kde je problém?"), t: "opt", o: lv.map(x => x[1]) }, { k: "r", l: "2. Čo mu poradíš?", t: "opt", o: adv }], a: { l: z.l, r: z.r },
    scene: () => { const v = V(id, i), T = v.r >= 0 ? wr(adv[v.r], 30) : null, cw = 700 / lv.length;
      return wrap(svg(720, 262, `${G("cu" + i, 0, 0, `<circle cx="70" cy="70" r="46" fill="#FFF3CF" stroke="#E0A526" stroke-width="3"/>${bob(EM(70, 88, z.ic, 50), 3)}`)}${EM(152, 82, "📞", 30)}${EM(576, 82, "📞", 30)}<path d="M176 72 H552" stroke="#9AA7C4" stroke-width="3" stroke-dasharray="4 9" stroke-linecap="round"/>${T ? "" : dots("M176 72 H552")}
        <circle cx="650" cy="70" r="46" fill="#D5DFFB" stroke="${BL}" stroke-width="3"/>${EM(650, 88, "🧑‍🔧", 50)}
        ${T ? G("ad" + v.r, 0, 0, RC(214, 72 - 14 - T.length * 10, 300, 24 + T.length * 20, "#fff", BL, 14) + T.map((t, q) => TX(364, 72 - T.length * 10 + 13 + q * 20, t, { a: "middle", fs: 14.5, b: 1 })).join("")) : ""}
        ${lv.map(([e, n], j) => { const x = 10 + j * cw, on = v.l === j; return (j ? `<path d="M${x - 5} 196 h10" stroke="#9AA7C4" stroke-width="3"/>` : "") + G("lv" + j + (on ? "on" : ""), 0, 0, RC(x + 5, 146, cw - 10, 98, on ? "#D5DFFB" : "#fff", on ? BL : "#C9D1DF", 12, on ? 4 : 1.5) + EM(x + cw / 2, 192, e, 32) + TX(x + cw / 2, 226, n, { a: "middle", fs: 13, b: on })); }).join("")}`, "Telefonát so zákazníkom"), id, i); } })); }

  /* --- POSUŇ A VYBER: { ic, t, bg: svg pozadia, a/b: [emoji, názov], max, u, d: správna vzdialenosť, o: možnosti, s: správna možnosť } alebo len posun { …, only: { l, v0, min, ok: d => …, sol } } --- */
  function range(id, zaks) { return zaks.map((z, i) => { const fd = { k: "d", l: z.only ? z.only.l : "1. Nastav vzdialenosť zo zadania", t: "num", min: z.only ? z.only.min : 0, max: z.max, st: [5, 1], v0: z.only ? z.only.v0 : 0, u: z.u };
    const scene = () => { const v = V(id, i), x0 = 120, x = x0 + 70 + (v.d / z.max) * 440, m = (x0 + x) / 2, te = v.s >= 0 ? z.o[v.s] : "", P = `M${x0} 92 Q${m} 50 ${x} 92`;
      return wrap(svg(720, 256, `${z.bg}${wave(x0, 112, BL, 66)}${te ? `<path data-ln="${te}" d="${P}" fill="none" stroke="${BL}" stroke-width="4" stroke-linecap="round"/>${[0, .7, 1.4].map(q => `<circle r="5" fill="#F0B429"><animateMotion dur="2.1s" begin="-${q}s" repeatCount="indefinite" path="${P}"/></circle>`).join("")}${G("te" + te, m, 0, RC(m - 58, 54, 116, 25, "#FFF3CF", "#E0A526", 12.5, 1.5) + TX(m, 71, te, { a: "middle", b: 1 }))}` : ""}
        ${G("a", x0, 0, EM(x0, 126, z.a[0], 40))}${G("b", x, 0, bob(EM(x, 126, z.b[0], 40), 3))}<path d="M${x0} 214 H${x}" stroke="${BL}" stroke-width="3"/><path d="M${x0} 207 v14 M${x} 207 v14" stroke="${BL}" stroke-width="3"/>
        ${TX(x0, 243, z.a[1], { a: "middle", fs: 12.5, b: 1 })}${G("bl", x, 0, TX(x, 243, z.b[1], { a: "middle", fs: 12.5, b: 1 }))}${G("pill", m, 0, RC(m - 32, 203, 64, 22, BL, null, 11) + TX(m, 219, v.d + " " + z.u, { a: "middle", b: 1, c: "#fff" }))}`, "Vzdialenosť dvoch zariadení"), id, i); };
    return z.only ? { ic: z.ic, t: z.t, live: 1, scene, f: [fd], a: {}, ok: v => z.only.ok(v.d), sol: z.only.sol } : { ic: z.ic, t: z.t, live: 1, scene, f: [fd, { k: "s", l: "2. " + (z.l2 || "Vyber spojenie"), t: "opt", o: z.o }], a: { d: z.d, s: z.s } }; }); }

  /* --- POSKLADAJ CELOK: ty = typy; zákazka { ic, t, o: ["📱 mobil", …], n: koľko prvých je správnych, ty: správny typ } --- */
  function network(id, ty, zaks, w) { w = Object.assign({ c: "sieť ?", h: "Pridaj do siete zariadenia tlačidlami nižšie.", l1: "Pridaj do siete všetko potrebné", l2: "Aký typ siete si postavil?" }, w); const CR = ty.some(x => x.length > 6) ? 48 : 36;
    return zaks.map((z, i) => ({ ic: z.ic, t: z.t, f: [{ k: "d", l: "1. " + w.l1, t: "multi", o: z.o }, { k: "t", l: "2. " + w.l2, t: "opt", o: ty }], a: { d: Array.from({ length: z.n }, (_, j) => j), t: z.ty },
      scene: () => { const v = V(id, i), n = v.d.length, cx = 360, cy = 130; let L = "", N = ""; v.d.forEach((j, q) => { const an = -Math.PI / 2 + q * 2 * Math.PI / n + (n === 2 ? Math.PI / 2 : 0), x = cx + 250 * Math.cos(an), y = cy + 84 * Math.sin(an), p = z.o[j].split(" "), P = `M${x.toFixed(0)} ${y.toFixed(0)} L${cx} ${cy}`;
          L += `<path d="${P}" stroke="#9AA7C4" stroke-width="3" stroke-dasharray="7 5"/>${dots(P, BL)}`; N += G("n" + j, x, y, RC(+(x - 80).toFixed(0), +(y - 32).toFixed(0), 160, 64, "#fff", BL, 11) + EM(x, y + 1, p[0], 26) + TX(x, y + 22, p.slice(1).join(" "), { a: "middle", fs: 12, b: 1 })); });
        return wrap(svg(720, 262, `${n ? "" : TX(cx, cy + 62, w.h, { a: "middle", fs: 14, c: "#566381" })}${L}${N}${G("t" + v.t, 0, 0, `<circle cx="${cx}" cy="${cy}" r="${CR}" fill="#D5DFFB" stroke="${BL}" stroke-width="3"><animate attributeName="r" values="${CR};${CR + 3};${CR}" dur="1.8s" repeatCount="indefinite"/></circle>${TX(cx, cy + 6, v.t >= 0 ? ty[v.t] : w.c, { a: "middle", fs: v.t >= 0 ? (CR > 36 ? 13.5 : 17) : 14, b: 1 })}`)}`, "Zostavený celok"), id, i); } })); }

  /* --- PREPOJ ZÁKAZNÍKOVI: c = { ty: ["káblom", "bezdrôtovo"], sp: [spojenia], za: { názov: emoji } }; zákazka { ic, src: [emoji, názov], t, ty, sp, za } --- */
  function connect(id, c, zaks) { c = Object.assign({ l: ["Typ prepojenia", "Kábel alebo technológia", "Prepojíš s čím?"], q: "prepojíš s čím?", al: "Prepojenie u zákazníka" }, c); const ZA = Object.keys(c.za), P = "M170 96 C280 96 430 96 550 96", card = (x, e, t) => RC(x, 40, 150, 112, "#fff", "#9AA7C4", 14) + EM(x + 75, 102, e, 44) + TX(x + 75, 138, t, { a: "middle", fs: 13.5, b: 1 });
    return zaks.map((z, i) => ({ ic: z.ic, t: z.t, f: [{ k: "ty", l: "1. " + c.l[0], t: "opt", o: c.ty }, { k: "sp", l: "2. " + c.l[1], t: "opt", o: c.sp }, { k: "za", l: "3. " + c.l[2], t: "opt", o: ZA }], a: { ty: z.ty, sp: z.sp, za: z.za },
      scene: () => { const v = V(id, i), ty = c.ty[v.ty], sp = c.sp[v.sp], za = ZA[v.za], cab = v.ty === 0;
        return wrap(svg(720, 190, `${ty ? `<path data-ln="${ty}" d="${P}" fill="none" stroke="${BL}" stroke-width="${cab ? 7 : 4}" ${cab ? "" : 'stroke-dasharray="3 12" stroke-linecap="round"'}/>${dots(P)}` : bob(TX(360, 102, "?", { a: "middle", fs: 30, b: 1, c: "#9AA7C4" }), 6)}${G("src", 0, 0, card(20, z.src[0], z.src[1]))}${G("za" + za, 0, 0, card(550, za ? c.za[za] : "❔", za || c.q))}${sp ? G("sp" + sp, 0, 0, RC(255, 46, 210, 28, "#D5DFFB", null, 14) + TX(360, 65, sp, { a: "middle", fs: 13.5, b: 1 })) : ""}`, c.al), id, i); } })); }

  /* --- NAPLŇ ÚLOŽISKO: { ic, t, box: [emoji, názov, voľné miesto], it: [emoji, názov, veľkosť], max, a: správny počet, l?: nadpis } --- */
  function fill(id, zaks) { return zaks.map((z, i) => ({ ic: z.ic, t: z.t, live: 1, f: [{ k: "n", l: z.l || "Nastav počet", t: "num", min: 0, max: z.max, st: z.max > 40 ? [10, 1] : [5, 1], v0: 0 }], a: { n: z.a },
    scene: () => { const n = V(id, i).n, c = n ? Math.max(1, Math.round(n / z.max * 27)) : 0;
      return wrap(svg(720, 250, `${RC(20, 22, 208, 206, "#fff", "#9AA7C4", 14)}${EM(124, 104, z.it[0], 54)}${TX(124, 150, z.it[1], { a: "middle", fs: 15, b: 1 })}${RC(64, 168, 120, 32, "#FFF3CF", "#E0A526", 16)}${TX(124, 189, z.it[2], { a: "middle", fs: 15, b: 1 })}
        ${n ? dots("M236 125 H316") + `<path data-ln="p" d="M236 125 H316" stroke="${BL}" stroke-width="4" stroke-dasharray="3 12" stroke-linecap="round"/>` : bob(TX(276, 134, "?", { a: "middle", fs: 28, b: 1, c: "#9AA7C4" }), 5)}
        ${RC(324, 22, 376, 206, "#D5DFFB", BL, 14)}${EM(354, 58, z.box[0], 26)}${TX(376, 55, z.box[1] + " · " + z.box[2], { fs: 15, b: 1 })}${RC(340, 72, 344, 108, "#fff", null, 9)}
        ${Array.from({ length: c }, (_, q) => EM(362 + (q % 9) * 37.5, 101 + Math.floor(q / 9) * 33, z.it[0], 24)).join("")}${G("n", 512, 206, TX(512, 210, `${n} × ${z.it[2]}`, { a: "middle", fs: 19, b: 1 }))}`, "Ukladanie na " + z.box[1]), id, i); } })); }

  /* --- NASTAV STRANU A4: { ic, t, o: 0 na výšku | 1 na šírku, l: ľavý okraj, r: pravý okraj (cm) } --- */
  const CM = x => String(x).replace(".", ",") + " cm";
  function page(id, zaks) { return zaks.map((z, i) => ({ ic: z.ic, t: z.t, live: 1, a: { o: z.o, l: z.l, r: z.r },
    f: [{ k: "o", l: "1. Orientácia strany", t: "opt", o: ["na výšku", "na šírku"] }, { k: "l", l: "2. Ľavý okraj", t: "num", min: 0.5, max: 6, step: 0.5, st: [1, 0.5], v0: 1, u: "cm" }, { k: "r", l: "3. Pravý okraj", t: "num", min: 0.5, max: 6, step: 0.5, st: [1, 0.5], v0: 1, u: "cm" }],
    sol: `<b>${z.o ? "na šírku" : "na výšku"}</b>, ľavý okraj <b>${CM(z.l)}</b>, pravý okraj <b>${CM(z.r)}</b>`,
    scene: () => { const v = V(id, i), K = 8.6, W = (v.o === 1 ? 29.7 : 21) * K, H = (v.o === 1 ? 21 : 29.7) * K, x = 360 - W / 2, y = 14 + (256 - H) / 2, a = x + v.l * K, b = x + W - v.r * K, n = Math.floor((H - 52) / 13);
      return wrap(svg(720, 284, `${G("pg" + v.o, 0, 0, RC(x + 4, y + 5, W, H, "#C9D1DF", null, 3) + RC(x, y, W, H, "#fff", "#9AA7C4", 3, 1.5))}<rect x="${x}" y="${y}" width="${v.l * K}" height="${H}" fill="#D5DFFB" opacity=".75"/><rect x="${b}" y="${y}" width="${v.r * K}" height="${H}" fill="#FFF3CF" opacity=".9"/>
        ${RC(a + (b - a) * .2, y + 20, (b - a) * .6, 8, "#16213A", null, 3)}${Array.from({ length: n }, (_, q) => RC(a, y + 40 + q * 13, (b - a) * (q % 5 === 4 ? .55 : 1), 4, "#7D8596", null, 2)).join("")}<path d="M${a} ${y} V${y + H} M${b} ${y} V${y + H}" stroke="${BL}" stroke-width="1.6" stroke-dasharray="5 4"/>
        ${TX(x - 14, 134, "ľavý okraj", { a: "end", fs: 13.5, c: "#566381" })}${TX(x - 14, 156, CM(v.l), { a: "end", fs: 18, b: 1, c: BL })}${TX(x + W + 14, 134, "pravý okraj", { fs: 13.5, c: "#566381" })}${TX(x + W + 14, 156, CM(v.r), { fs: 18, b: 1, c: "#8A5A00" })}${TX(40, 32, "A4 " + (v.o === 1 ? "na šírku: 29,7 × 21 cm" : v.o === 0 ? "na výšku: 21 × 29,7 cm" : ""), { fs: 13.5, b: 1 })}`, "Strana a jej okraje"), id, i); } })); }

  /* --- OBRÁZKY K fault: files("nadpis okna", [[emoji, názov, údaj vpravo?]…]) a tree([[úroveň, emoji, názov, klikateľné?]…]) → { h, draw, spots } (miesta a, b, c…) --- */
  const KY = "abcdefghij";
  function files(title, rows, mono) { return { h: 58 + rows.length * 48, spots: Object.fromEntries(rows.map((w, q) => [KY[q], [30, 50 + q * 48, 660, 42, w[3] || w[1]]])),
    draw: () => `${RC(16, 8, 688, 42 + rows.length * 48, "#fff", "#9AA7C4", 12, 2)}${RC(16, 8, 688, 34, "#E9EDF3", null, 12)}${TX(34, 30, title, { fs: 14, b: 1 })}${TX(686, 30, "—  ▢  ✕", { a: "end", fs: 13, c: "#566381" })}${rows.map((w, q) => `${RC(30, 50 + q * 48, 660, 42, "#F8FAFD", "#D6DCE6", 9, 1.5)}${EM(56, 79 + q * 48, w[0], 22)}${TX(84, 77 + q * 48, w[1], { fs: 16.5, b: 1, mono })}${w[2] ? TX(640, 77 + q * 48, w[2], { a: "end", fs: 14.5, c: "#3A4A6B" }) : ""}`).join("")}` }; }
  function tree(rows) { const Y = q => 12 + q * 38, X = q => 24 + rows[q][0] * 74, sp = {}; let n = 0; rows.forEach((w, q) => { if (w[3]) sp[KY[n++]] = [X(q), Y(q), 240, 32, w[2]]; });
    return { h: 20 + rows.length * 38, spots: sp, draw: () => rows.map((w, q) => { let p = q - 1; while (p >= 0 && rows[p][0] >= w[0]) p--; return p < 0 ? "" : `<path d="M${X(p) + 20} ${Y(p) + 32} V${Y(q) + 16} H${X(q)}" fill="none" stroke="#9AA7C4" stroke-width="2.5"/>`; }).join("") + rows.map((w, q) => { const d = w[1] === "📁"; return `${RC(X(q), Y(q), 240, 32, d ? "#FFF3CF" : "#fff", d ? "#E0A526" : "#9AA7C4", 8)}${EM(X(q) + 20, Y(q) + 23, w[1], 18)}${TX(X(q) + 38, Y(q) + 21, w[2], { fs: 14.5, b: 1 })}`; }).join("") }; }

  /* tabuľka: rows = [[text…]…] od riadka 1, spots majú kľúč podľa adresy bunky (B2); o: { note: text nad tabuľkou } */
  function sheet(rows, o) { o = o || {}; const n = Math.max(...rows.map(w => w.length)), W = 650 / n, X = c => 52 + c * W, Y = q => 62 + q * 36, sp = {}, AD = (q, c) => "ABCDEFGH"[c] + (q + 1);
    rows.forEach((w, q) => w.forEach((t, c) => { if (t !== "") sp[AD(q, c)] = [X(c) + 1, Y(q) + 1, W - 2, 34, "bunka " + AD(q, c)]; }));
    return { h: 74 + rows.length * 36, spots: sp, draw: () => `${TX(18, 24, o.note || "📗 Hárok1 · zobrazené sú zápisy v bunkách", { fs: 13.5, b: 1, c: "#1E6B41" })}${RC(18, 34, 34, 28, "#E9EDF3", "#C9D1DF", 0, 1)}${Array.from({ length: n }, (_, c) => RC(X(c), 34, W, 28, "#E9EDF3", "#C9D1DF", 0, 1) + TX(X(c) + W / 2, 53, "ABCDEFGH"[c], { a: "middle", fs: 13.5, b: 1, c: "#3A4A6B" })).join("")}${rows.map((w, q) => `${RC(18, Y(q), 34, 36, "#E9EDF3", "#C9D1DF", 0, 1)}${TX(35, Y(q) + 23, q + 1, { a: "middle", fs: 13.5, b: 1, c: "#3A4A6B" })}${Array.from({ length: n }, (_, c) => { const t = w[c] == null ? "" : String(w[c]), num = /^-?\d+(,\d+)?( [€%])?$/.test(t); return RC(X(c), Y(q), W, 36, q ? "#fff" : "#EAF4EE", "#C9D1DF", 0, 1) + (t ? TX(num ? X(c) + W - 10 : X(c) + 10, Y(q) + 24, t, { a: num ? "end" : "", fs: 15.5, b: !q, mono: t[0] === "=" }) : ""); }).join("")}`).join("")}` }; }
  /* časová os: { n: dĺžka v sekundách, rows: [{ l: názov stopy, s: [{ k: kľúč, x: začiatok, w: dĺžka, c: farba, t: text, a: výška vlny 0–1, n: názov pre čítačku }…] }…] } */
  function track(o) { const X = v => 112 + v * 590 / o.n, H = 74, Y = q => 40 + q * (H + 8), sp = {};
    o.rows.forEach((w, q) => w.s.forEach(g => { if (g.k) sp[g.k] = [X(g.x) + 1, Y(q) + 1, g.w * 590 / o.n - 2, H - 2, g.n || g.t]; }));
    const wav = (x, y, w, a, c) => Array.from({ length: Math.floor((w - 6) / 5) }, (_, i) => { const h = Math.max(2, a * 46 * (.3 + .7 * Math.abs(Math.sin((x + i) * 1.7) * Math.cos(i * .6 + x)))); return RC((x + 4 + i * 5).toFixed(1), (y + 28 - h / 2).toFixed(1), 3, h.toFixed(1), c, null, 1); }).join("");
    return { h: 52 + o.rows.length * (H + 8), spots: sp, draw: () => `${Array.from({ length: 7 }, (_, i) => { const v = o.n * i / 6; return TX(X(v), 20, Math.round(v) + " s", { a: i === 6 ? "end" : "middle", fs: 12, c: "#566381" }) + `<path d="M${X(v)} 26 V34" stroke="#9AA7C4" stroke-width="2"/>`; }).join("")}${o.rows.map((w, q) => `${RC(8, Y(q), 98, H, "#34425F", null, 8)}${TX(57, Y(q) + 34, w.l, { a: "middle", fs: 13.5, b: 1, c: "#fff" })}${w.v ? TX(57, Y(q) + 56, w.v, { a: "middle", fs: 13, c: "#FFE9A8" }) : ""}${RC(112, Y(q), 590, H, "#E3E8F0", null, 6)}${w.s.map(g => { const x = X(g.x), W = g.w * 590 / o.n; return RC(x, Y(q), W, H, g.a == null ? g.c : "#fff", g.a == null ? "#fff" : g.c, 6, 2) + (g.a == null ? TX(x + W / 2, Y(q) + 44, g.t, { a: "middle", fs: 14, b: 1, c: g.d ? "#16213A" : "#fff" }) : wav(x, Y(q), W, g.a, g.c) + (g.t ? TX(x + W / 2, Y(q) + 67, g.t, { a: "middle", fs: 12, b: 1 }) : "")); }).join("")}`).join("")}` }; }
  /* vlastný obrázok, ktorý sa mení podľa nastavených hodnôt: zákazka navyše { h, al: popis, draw: v => svg } */
  function pic(id, zaks) { return zaks.map((z, i) => Object.assign({ live: 1 }, z, { scene: () => wrap(svg(720, z.h || 220, z.draw(V(id, i)), z.al || "Obrázok k zákazke"), id, i) })); }

  /* ================= OPAKOVANIE z minulej hodiny (1. zastávka) =================
     Otázky A, B, C, D sú v súbore opakovanie-<trieda>.js: OPAKOVANIE["6.2"] = { z: "6.1", nazov, qs: [{ id, q, pic: svg, al, o: [správna, nesprávna ×3], why }] }
     Každá otázka = 1 bod. Žiak hneď po vyhodnotení vidí body, známku a správne odpovede. Učiteľovi sa nič neodosiela a nikde sa to nezapočítava. */
  /* obrázky k otázkam opakovania (640 × 150): K = karty vedľa seba, W = okno prehliadača, T = veľký text */
  const OPO = (() => {
    const INK = "#16213A", BL = "#2F5BEA", MU = "#566381", LN = "#9AA7C4";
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
    return { K, W, T }; })();
  let OPK = null;
  const op = () => { if (!S.op) { S.op = { a: {}, n: OPK.qs.length }; save(); } return S.op; };
  const opHotovo = () => !!(S.op && (S.op.done || S.op.skip));
  const opZn = (b, n) => { const p = Math.round(b / n * 100); return p >= 90 ? 1 : p >= 75 ? 2 : p >= 50 ? 3 : p >= 30 ? 4 : 5; };
  /* známka z opakovania ide tým istým formulárom ako výsledok hodiny, pod názvom „OPAKOVANIE 6.2 (z hodiny 6.1 …)“; do váženého priemeru sa nepočíta a platí prvý pokus */
  let opIde = 0, opChyba = 0;
  const opStav = () => { const Q = S.op || {}; return Q.send ? (opChyba ? "⚠️ Známku sa nepodarilo odoslať (asi nie je internet). Pokračuj ďalej, odošle sa sama neskôr." : "⏳ Známka sa zapisuje do prehľadu…") : Q.sent ? "✅ Známka je zapísaná v tvojom prehľade (gymrs.eu/student)." : ""; };
  const opUkaz = () => { const e = document.getElementById("opsend"); if (e) e.textContent = opStav(); };
  function opPosli(k, O) { const Q = S.op; if (!Q || !Q.send || !Q.done || opIde || typeof RESULTS_FORM === "undefined") return; const E = RESULTS_FORM.entries, N = O.qs.length, p = new URLSearchParams();
    p.set(E.meno, S.name.trim()); p.set(E.trieda, S.cls.trim()); p.set(E.hodina, `OPAKOVANIE ${k} (z hodiny ${O.z} ${O.nazov})`); p.set(E.body, `${Q.body}/${N} (${Math.round(Q.body / N * 100)} %)`); p.set(E.detail, String(opZn(Q.body, N)));
    opIde = 1; fetch(RESULTS_FORM.post, { method: "POST", mode: "no-cors", body: p }).then(() => { opIde = opChyba = 0; if (S.op && S.op.send) { delete S.op.send; S.op.sent = 1; save(); } opUkaz(); }).catch(() => { opIde = 0; opChyba = 1; opUkaz(); }); }
  function opView() { const O = OPK, P = op(), N = O.qs.length;
    if (P.skip) return head() + `<p>Túto hodinu si začal ešte pred zmenou opakovania. Nemusíš ho robiť, pokračuj ďalej.</p>` + nextBar();
    const done = !!P.done, n = O.qs.filter(q => P.a[q.id] === undefined).length;
    const top = done ? `<div class="opres"><span class="n">${P.body} / ${N}</span><div class="tx"><b>Opakovanie máš hotové.</b><br>Pozri si pri otázkach správne odpovede a vysvetlenie.${P.send || P.sent ? `<br><span id="opsend" role="status">${opStav()}</span>` : ""}</div><div class="grade"><b>${opZn(P.body, N)}</b><span>známka</span></div></div>`
      : `<p>Odpovedz na <b>${N} otázok</b> z minulej hodiny <b>${O.z} ${O.nazov}</b>. Pri každej je správna jedna odpoveď. Potom hneď uvidíš body, známku a správne odpovede s vysvetlením. Známka sa zapíše do tvojho prehľadu a <b>vidí ju aj učiteľ</b>. Do váženého priemeru sa nepočíta. Platí <b>prvý pokus</b>.</p>`;
    const qs = ord("opak:qo", O.qs.map(q => q.id)).map(id => O.qs.find(q => q.id === id)).filter(Boolean).map((q, i) => { const a = P.a[q.id], ok = a === 0;
      return `<section class="tq opq"><div class="qh"><span class="qn">${i + 1}</span><span>${q.q}</span><span class="pt">${done ? (ok ? "✅ 1 / 1" : "❌ 0 / 1") : "1 bod"}</span></div>${q.pic ? `<figure class="tqfig ${done ? "done" : ""}">${rgb(svg(640, q.h || 150, typeof q.pic === "function" ? q.pic() : q.pic, q.al || "Obrázok k otázke"))}</figure>` : ""}<div class="opts">${ord("opak:" + q.id, q.o.map((_, k) => k)).map(k => `<button class="opt ${a === k ? "sel" : ""} ${done ? (k === 0 ? "ok" : a === k ? "bad" : "") : ""}" data-op="mc|${q.id}|${k}" aria-pressed="${a === k}" ${done ? "disabled" : ""}>${q.o[k]}</button>`).join("")}</div>${done ? `<div class="opfix ${ok ? "good" : "miss"}"><p><b>${ok ? "Správne:" : a !== undefined ? "Správna odpoveď:" : "Neodpovedal si. Správna odpoveď:"}</b> ${q.o[0]}</p><p>${q.why}</p></div>` : ""}</section>`; }).join("");
    const bar = done ? "" : `<div class="checkbar" id="opbar">${P.conf ? `<div><p style="margin:0"><b>Naozaj vyhodnotiť?</b> Odpovede sa už nebudú dať zmeniť.${n ? ` Nezodpovedané otázky (${n}) budú za 0 bodov.` : ""}</p><div class="confirm"><button class="primary" data-op="yes">Áno, vyhodnotiť</button><button class="ghost" data-op="no">Späť</button></div></div>`
      : `<button class="primary" data-op="ask">Vyhodnotiť opakovanie</button><span class="hint">${n ? `Zodpovedané: ${N - n} z ${N}. Ďalšie zastávky sa otvoria po vyhodnotení.` : "Všetko máš zodpovedané."}</span>`}</div>`;
    return head() + top + `<h3>Úloha: ${N} otázok z hodiny ${O.z}</h3><div>${qs}${bar}</div>` + (done ? nextBar() : ""); }
  function opInstall() { const m = /(?:^|\/)[a-z0-9]+-(\d+)-(\d+)-[^/]*$/.exec(location.pathname), k = m ? `${+m[1]}.${+m[2]}` : (/^\d+\.\d+/.exec(LESSON) || [""])[0], B = (window.OPAKOVANIE || {})[k]; OPK = B ? Object.assign({ k }, B) : null; const chce = OPK ? 1 : 0;
    /* uložené hodiny: poradie zastávok sa posunulo o jednu; kto hodinu začal pred pridaním opakovania, robiť ho nemusí */
    { const f = load; load = function () { const s = f(); if (!s) return s; let r = {}; try { r = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {} const mal = r.opx || 0; if (s.cur > 0) s.cur = Math.max(0, s.cur + chce - mal); if (chce && !mal && s.started && !s.op) s.op = { a: {}, skip: 1 }; s.opx = chce;
      /* uložené opakovanie s iným počtom otázok (predtým 10): hotové sa berie ako splnené, rozrobené začne odznova */
      if (OPK && s.op && !s.op.skip && s.op.n !== OPK.qs.length) { s.op = s.op.done ? { a: {}, skip: 1 } : { a: {}, n: OPK.qs.length }; if (s.ord) Object.keys(s.ord).forEach(x => { if (x.indexOf("opak:") === 0) delete s.ord[x]; }); }
      return s; }; }
    if (!OPK) return;
    { const f = fresh; fresh = function () { const s = f(); s.opx = 1; return s; }; }
    STEPS.splice(1, 0, { id: "opak", title: "Opakovanie", min: OPK.min || 5 });
    PST_LINES.opak = `Skôr ako začneme nové učivo, zopakuj si minulú hodinu <b>${OPK.z}</b>. Ukáž, čo si pamätáš!`; PST_SUB.opak = `Čo si pamätáš z hodiny ${OPK.z} ${OPK.nazov}?`; PST_ICONS.opak = "🔁";
    PST_COLS.push(...PST_COLS); PST_COLS.unshift("linear-gradient(120deg,#3B4FA8,#7F93E8)");   /* ostatné zastávky si nechajú svoju farbu */
    { const st = document.createElement("style"); st.textContent = "@media (min-width:821px){#top .stn{flex:1 1 0;min-width:0}}"; document.head.appendChild(st); }   /* zastávka navyše sa zmestí do lišty */
    VIEWS.opak = opView;
    { const f = stepDone; stepDone = function (i) { return STEPS[i].id === "opak" ? opHotovo() : f(i); }; }
    { const f = renderTop; renderTop = function () { f(); if (opHotovo()) return; document.querySelectorAll("#top .stn").forEach(b => { if (+b.dataset.go > 1) { b.disabled = true; b.title = "Otvorí sa po vyhodnotení opakovania."; } }); }; }
    { const f = go; go = function (i) { return f(S.started && !opHotovo() && i > 1 ? 1 : i); }; }
    { const f = pstBlocks; pstBlocks = function (root) { f(root); const id = STEPS[S.cur].id;
      if (id === "start") { root.querySelectorAll(".pform p").forEach(x => { if (/prvej zastávke/.test(x.textContent)) x.innerHTML = x.innerHTML.replace("prvej zastávke", "druhej zastávke"); });   /* tip: učivo je teraz o zastávku ďalej */
        const l = root.querySelector(".mlist"); if (l) l.insertAdjacentHTML("beforebegin", `<p class="opnote">🔁 Na začiatku je <b>opakovanie z hodiny ${OPK.z}</b>: ${OPK.qs.length} otázok, asi ${OPK.min || 5} minút. Známka sa zapíše do tvojho prehľadu, do váženého priemeru sa nepočíta. Čas hodiny sa začne odpočítavať až po ňom.</p>`); } }; }
    addEventListener("online", () => opPosli(OPK.k, OPK));
    { const f = renderTop; renderTop = function () { f(); opPosli(OPK.k, OPK); }; }
    const zmen = f => { const P = op(); if (P.done || P.skip || S.testLocked) return; f(P); save(); render(false); };
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-op]"); if (!b || b.disabled) return; e.stopImmediatePropagation(); const [t, id, x] = b.dataset.op.split("|");
      if (t === "yes") { zmen(P => { P.done = true; P.send = 1; delete P.conf; P.body = OPK.qs.filter(q => P.a[q.id] === 0).length; }); window.scrollTo(0, 0); return; }
      zmen(P => { if (t === "ask") P.conf = 1; else { delete P.conf; if (t === "mc") P.a[id] = +x; } }); }, true); }

  /* ================= správanie ================= */
  function install(o) { o = o || {}; const MIN = o.min || 30; opInstall(MIN);
    const RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, SEEDK = "pt_seed:" + location.pathname, mn = document.getElementById("main");
    const cfg = (id, i) => PTD[id] && PTD[id].zak ? PTD[id].zak[i] : null;
    /* jadro úloh: scéna nad poľami, vlastné „odovzdateľné“, popis odpovede, pruh postupu */
    { const f = ptFilled; ptFilled = function (id, i) { const z = cfg(id, i), D = PTD[id]; if (!z || D.type !== "cfg") return f(id, i); const v = ptS(id).v[i]; if (z.ready) return z.ready(v); return f(id, i) && z.f.every(q => q.t !== "pick" || v[q.k] !== -1); }; }
    { const f = ptYou; ptYou = function (id, i) { const z = cfg(id, i); return z && z.you && ptS(id).sub[i] ? z.you(ptS(id).v[i]) : f(id, i); }; }
    { const f = ptSol; ptSol = function (id, i) { return f(id, i).replace(/(^| · )\d\. /g, "$1").replace(/\?: /g, ": "); }; }
    /* desatinná čiarka v číselných poliach */
    { const f = ptField; ptField = function () { return f.apply(this, arguments).replace(/(<b class="ptv">\d+)\.(\d)/, "$1,$2").replace(/(>[−+]\d+)\.(\d+<\/button>)/g, "$1,$2"); }; }
    { const f = ptHTML; ptHTML = function (id) { const h = f(id), D = PTD[id]; if (D.type !== "cfg") return h; const z = D.zak[ptS(id).z]; return z.scene ? h.replace('<div class="ptfields">', () => z.scene() + '<div class="ptfields">') : h; }; }
    { const f = ptTabs; ptTabs = function (id) { const h = f(id); if (S.testLocked) return h; const N = PTD[id].zak.length, n = ptS(id).sub.filter(Boolean).length; return h + `<div class="wprog nwprog ${n === N ? "full" : ""}" data-nwp="${id}"><div class="wbar"><i style="width:${100 * n / N}%"></i></div><span>${n === N ? "✓ " : ""}Odovzdané ${n} / ${N}</span></div>`; }; }
    /* uložené hodiny spred zmeny úloh: body za zrušené úlohy sa nepočítajú, odoslaný výsledok sa neposiela znova */
    { const f = load; load = function () { const s = f(); if (!s) return s; const gone = Object.keys(s.t || {}).filter(k => !TASKS[k]); if (!gone.length) return s; gone.forEach(k => delete s.t[k]); if (s.sentKey) s.sentKey = [s.name.trim(), s.cls.trim(), Object.values(s.t).reduce((a, x) => a + x.score, 0), s.finished].join("|"); return s; }; }
    /* PIN: s hodinou sa uloží aj semienko náhodných čísel, na inom počítači ostanú rovnaké */
    { const f = clData; clData = function () { const d = JSON.parse(f()); d.pseed = PTSEED; return JSON.stringify(d); }; }
    { const f = clApply; clApply = function (r, m) { try { const d = JSON.parse(r.data); if (d && d.pseed) localStorage.setItem(SEEDK, String(d.pseed)); } catch (e) {} return f(r, m); }; }
    /* posuvník sa pri ťahaní neprekresľuje */
    document.addEventListener("input", e => { const d = e.target.dataset || {}; if (!d.ptr || S.testLocked) return; e.stopImmediatePropagation(); const [id, i, k] = d.ptr.split("|"), st = ptS(id); if (ptZL(id, +i)) return; st.v[+i][k] = +e.target.value; st.tc = 1; st.tz[+i] = 1; save();
      const b = e.target.closest(".ptf"), q = PTD[id].zak[+i].f.find(x => x.k === k), vb = b && b.querySelector(".ptv"); if (vb) vb.textContent = e.target.value.replace(".", ",") + (q.u ? " " + q.u : ""); const sb = mn.querySelector(`[data-pts="${id}|${i}"]`); if (sb && sb.disabled && ptFilled(id, +i)) { sb.disabled = false; const h = sb.nextElementSibling; if (h && h.classList.contains("hint")) h.remove(); }
      const z = cfg(id, +i), sc = z.live && mn.querySelector(`.nwsc[data-nid="${id}"]`); if (sc) { intro.add(id); sc.outerHTML = z.scene(); } }, true);   /* zariadenie sa hýbe hneď počas ťahania */

    /* orientačné odpočítavanie: nič nezamyká, neukladá na server ani neboduje */
    let TM = null; const TK = KEY + ":tmr"; try { TM = JSON.parse(sessionStorage.getItem(TK)); } catch (e) {}
    const who = () => S.name.trim() + "|" + S.cls, tset = v => { TM = v; try { if (v) sessionStorage.setItem(TK, JSON.stringify(v)); else sessionStorage.removeItem(TK); } catch (e) {} };
    const caka = () => OPK && !opHotovo() && !(TM && TM.w === who()), left = () => TM && TM.w === who() ? Math.max(0, MIN * 60 - Math.floor((Date.now() - TM.t) / 1000)) : MIN * 60, tt = s => "⏳ " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"), tc = s => "tmr" + (s <= 0 ? " end" : s <= 300 ? " low" : ""), tn = s => caka() ? "začne po opakovaní" : s <= 0 ? "pokojne dokonči" : "orientačný čas";
    { const f = renderTop; renderTop = function () { f(); if (SHOWPTS()) return; const n = document.querySelector("#top .line"), s = left(); if (n) n.insertAdjacentHTML("beforeend", `<div class="${tc(s)}" id="tmr" role="timer" aria-live="off" title="Čas je iba orientačný, po jeho skončení môžeš pokračovať."><b>${tt(s)}</b><span>${tn(s)}</span></div>`); }; }
    setInterval(() => { const el = document.getElementById("tmr"); if (!el) return; const s = left(); el.className = tc(s); el.firstChild.textContent = tt(s); el.lastChild.textContent = tn(s); }, 1000);
    { const f = go; go = function (i) { if (i > 0 && !(OPK && !opHotovo()) && S.started && !clGate() && !(TM && TM.w === who())) tset({ w: who(), t: Date.now() }); return f(i); }; }

    /* ----- animácie (neprezrádzajú, či je odpoveď správna) ----- */
    const subs = {}, intro = new Set(); let last = null, curStop = -1;
    const an = (el, kf, q) => { if (!RM && el && el.animate) return el.animate(kf, Object.assign({ duration: 450, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }, q)); };
    const pop = (el, d) => { if (!el) return; if (el.ownerSVGElement) { el.style.transformBox = "fill-box"; el.style.transformOrigin = "center"; } an(el, [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1.12)", opacity: 1, offset: .65 }, { transform: "scale(1)", opacity: 1 }], { duration: 480, delay: d || 0 }); };
    const slide = (el, dx) => an(el, [{ transform: `translateX(${dx || 40}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 340 });
    const draw = (p, d) => { if (RM) return; let L = 0; try { L = p.getTotalLength(); } catch (e) {} if (!L) return; if (p.getAttribute("stroke-dasharray")) return an(p, [{ opacity: 0 }, { opacity: 1 }], { duration: 600, delay: d || 0 });
      p.style.strokeDasharray = L; const a = an(p, [{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 750, delay: d || 0, easing: "ease-in-out" }); if (a) a.onfinish = () => { p.style.strokeDasharray = ""; }; };
    const rng = (r, d) => { r.style.transformBox = "fill-box"; r.style.transformOrigin = "center"; an(r, [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(.6)", opacity: 1, offset: .1 }, { transform: "scale(2)", opacity: 0 }], { duration: 650, delay: d || 0 }); };
    const all = (b, s) => [...b.querySelectorAll(s)];
    const snap = () => { const r = {}; all(mn, ".nwsc").forEach(b => { r[b.dataset.nid] = { i: b.dataset.ni, k: new Map(all(b, "[data-k]").map(g => [g.dataset.k, [+g.dataset.x, +g.dataset.y]])), l: new Set(all(b, "[data-ln]").map(p => p.dataset.ln)), r: new Set(all(b, "[data-ring]").map(p => p.dataset.ring)), s: (b.querySelector("[data-scr]") || { dataset: {} }).dataset.scr }; }); return r; };
    const play = b => { all(b, "[data-k]").forEach((g, q) => pop(g, 60 + q * 70)); all(b, "[data-ln]").forEach(p => draw(p, 350)); all(b, ".nwrow,.nwapp").forEach((x, q) => an(x, [{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 320, delay: 80 + q * 60 })); };
    function diff(old) { all(mn, ".nwsc").forEach(b => { const q = old[b.dataset.nid]; if (!q) return;
        if (q.i !== b.dataset.ni) { intro.add(b.dataset.nid); b.style.opacity = ""; slide(b); slide(b.closest(".task") && b.closest(".task").querySelector(".ptz")); return play(b); }
        let nl = false; all(b, "[data-ln]").forEach(p => { if (!q.l.has(p.dataset.ln)) { nl = true; draw(p); } });
        all(b, "[data-k]").forEach(g => { const w = q.k.get(g.dataset.k); if (!w) return pop(g); const dx = w[0] - +g.dataset.x, dy = w[1] - +g.dataset.y; if (Math.abs(dx) + Math.abs(dy) > 1) an(g, [{ transform: `translate(${dx}px,${dy}px)` }, { transform: "translate(0,0)" }], { duration: 480 }); });
        all(b, "[data-ring]").forEach(r => { if (!q.r.has(r.dataset.ring)) rng(r, nl ? 620 : 0); });
        const sc = b.querySelector("[data-scr]"); if (sc && q.s !== sc.dataset.scr) slide(sc, sc.dataset.scr.length < (q.s || "").length ? -60 : 60); }); }
    function stamp(id) { const D = PTD[id], st = ptS(id), n = st.sub.filter(Boolean).length, w = subs[id], N = D.zak.length; subs[id] = n; if (w === undefined || w === n) return; an(mn.querySelector(`[data-nwp="${id}"] i`), [{ width: 100 * w / N + "%" }, { width: 100 * n / N + "%" }], { duration: 650 }); if (n < w) return;
      const tab = mn.querySelector(`[data-ptz="${id}|${st.z}"]`); an(tab, [{ transform: "scale(.85)" }, { transform: "scale(1.12)", offset: .55 }, { transform: "none" }], { duration: 500 }); const blk = tab && (tab.closest(".ublock") || tab.closest(".task")); if (!blk || RM) return;
      const d = document.createElement("div"); d.className = "wstamp"; d.innerHTML = `ODOVZDANÉ<small>${(D.lab || "Zákazka").toLowerCase()} ${st.z + 1}</small>`; blk.appendChild(d); blk.classList.add("stamped"); setTimeout(() => { d.remove(); blk.classList.remove("stamped"); }, 2400); }
    { const f = ptRefresh; ptRefresh = function (id) { const old = snap(), l = last; last = null; f(id); if (id && PTD[id] && PTD[id].type !== "mark") stamp(id); diff(old); if (!l) return;
        const el = all(mn, `[${l[0]}]`).find(x => x.getAttribute(l[0]) === l[1]); if (!el || el.tagName !== "BUTTON" || l[0] === "data-pts") return; an(el, [{ transform: "scale(.9)" }, { transform: "scale(1.08)", offset: .55 }, { transform: "none" }], { duration: 380 });
        if (l[0] === "data-ptp") { const t = el.closest(".ptbuild").querySelectorAll(".ptout span"); pop(t[t.length - 1]); } if (l[0] === "data-ptn") { const v = el.closest(".ptf").querySelector(".ptv"); if (v) { v.style.display = "inline-block"; pop(v); } } }; }
    document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-ryes]")) tset(null); const b = e.target.closest && e.target.closest("#main button,#main [data-nw]"), a = b && [...b.attributes].find(x => /^data-(pt|nw)/.test(x.name)); last = a ? [a.name, a.value] : null; }, true);
    /* scéna sa poskladá, keď k nej žiak príde */
    const io = !RM && "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(x => { if (!x.isIntersecting) return; io.unobserve(x.target); if (intro.has(x.target.dataset.nid)) return; intro.add(x.target.dataset.nid); x.target.style.opacity = ""; play(x.target); }), { threshold: .3 }) : null;
    new MutationObserver(() => { if (S.cur !== curStop) { curStop = S.cur; intro.clear(); } Object.keys(PTD).forEach(id => { if (subs[id] === undefined && PTD[id].type !== "mark") subs[id] = ptS(id).sub.filter(Boolean).length; }); if (io) all(mn, ".nwsc").forEach(b => { if (intro.has(b.dataset.nid)) return; b.style.opacity = "0"; io.observe(b); }); }).observe(mn, { childList: true });

    /* ----- klik, klávesnica a ťahanie v scénach ----- */
    function set(el, extra) { if (S.testLocked) return; const [id, i, k, v0] = el.dataset.nw.split("|"), val = v0 === "@" ? -1 : v0, st = ptS(id); if (ptZL(id, +i)) return; const v = st.v[+i]; v[k] = !extra && v[k] === val ? -1 : val; if (extra) v.c = extra; st.tz[+i] = 1; ptTouch(id); ptRefresh(id); }
    document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-nw]"); if (!b || b.disabled) return; e.stopImmediatePropagation(); set(b); }, true);
    let dg = null; const stop = () => { if (dg && dg.g) { dg.g.remove(); dg.p.remove(); } document.body.classList.remove("nwdrag"); dg = null; };
    document.addEventListener("pointerdown", e => { const b = e.target.closest && e.target.closest(".nwk button"); if (!b || b.disabled || S.testLocked || e.pointerType === "touch" || e.button) return; e.preventDefault(); dg = { b, x: e.clientX, y: e.clientY }; });
    document.addEventListener("pointermove", e => { if (!dg) return; const [id, i] = dg.b.dataset.nw.split("|"); if (!dg.g) { if (Math.hypot(e.clientX - dg.x, e.clientY - dg.y) < 6) return; const sv = mn.querySelector(`.nwsc[data-nid="${id}"] svg`); if (!sv) return stop();
        dg.g = document.createElement("div"); dg.g.className = "nwghost"; dg.g.innerHTML = dg.b.innerHTML; document.body.appendChild(dg.g); dg.sv = sv; dg.p = document.createElementNS("http://www.w3.org/2000/svg", "path"); Object.entries({ fill: "none", stroke: "rgb(47,91,234)", "stroke-width": 6, "stroke-linecap": "round", "stroke-dasharray": "10 8", "pointer-events": "none" }).forEach(([k, v]) => dg.p.setAttribute(k, v)); sv.appendChild(dg.p); document.body.classList.add("nwdrag"); }
      dg.g.style.left = e.clientX + 12 + "px"; dg.g.style.top = e.clientY + 10 + "px"; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(dg.sv.getScreenCTM().inverse()), y = plug.y[id](+i); dg.p.setAttribute("d", `M166 ${y} C260 ${y} ${q.x - 80} ${q.y} ${q.x} ${q.y}`); });
    document.addEventListener("pointerup", e => { if (!dg) return; const w = dg; stop(); if (!w.g) return; const [id, , , c] = w.b.dataset.nw.split("|"), t = document.elementFromPoint(e.clientX, e.clientY), h = t && t.closest(`.hz[data-nw^="${id}|"]`); const kill = x => { x.stopImmediatePropagation(); x.preventDefault(); }; window.addEventListener("click", kill, { capture: true, once: true }); setTimeout(() => window.removeEventListener("click", kill, true), 50); if (h) { last = null; set(h, c); } });
    document.addEventListener("pointercancel", stop); }
  return { ver: "1.9", install, fill, page, files, tree, sheet, track, pic, plug, fault, list, screens, call, range, network, connect, H: { K: OPO.K, W: OPO.W, T: OPO.T, TX, EM, RC, wire, dots, bob, blink, wave, shape, sbars, G } };
})();
/* triedy, ktoré už majú otázky na opakovanie (súbor opakovanie-<trieda>.js) */
const OPAK_TRIEDY = ["sekunda", "tercia", "1rocnik", "2rocnik"];
{ const m = /(?:^|\/)(prima|sekunda|tercia|kvarta|[1-4]rocnik)-\d+-\d+-[^/]*$/.exec(location.pathname); if (m && OPAK_TRIEDY.includes(m[1]) && document.readyState === "loading") document.write('<script src="opakovanie-' + m[1] + '.js"><\/script>'); }
