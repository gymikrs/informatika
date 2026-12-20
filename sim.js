/* =====================================================================
   SIMULÁTORY v domácich úlohách – spoločná knižnica (gymrs.eu)
   Každá DÚ si len povie, ktoré simulátory chce:
     SIMDU.install(STEPS, STEP_TASKS, TASKS, THEORY, { sims: [["paket","a"],["dns","a"]], ... })
   Zastávka „🧪 Simulátor“ sa pridá pred Výsledok, každý simulátor = 1 úloha za 3 ⭐ navyše.
   Pravidlá DÚ ostávajú: hodnotenie robí engine DÚ (checkBar, scoreOf, odoslanie, zámok).
   ===================================================================== */
(function () {
  "use strict";
  const SIMS = {};
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nf = (x, d = 0) => Number(x).toLocaleString("sk-SK", { minimumFractionDigits: d, maximumFractionDigits: d });
  const sizeTxt = B => B < 1024 ? nf(B) + " B" : B < 1048576 ? nf(B / 1024, B < 10240 ? 1 : 0) + " kB" : B < 1073741824 ? nf(B / 1048576, B < 10485760 ? 2 : 1) + " MB" : nf(B / 1073741824, 2) + " GB";
  const G = () => (typeof S !== "undefined" ? S : null);
  const box = tid => { const s = G(); s.sim = s.sim || {}; if (!s.sim[tid]) { const spec = SIMS[TID[tid]]; s.sim[tid] = { st: spec.init(), g: {}, o: {} }; } return s.sim[tid]; };
  const TID = {};      /* id úlohy -> kľúč simulátora */
  const VAR = {};      /* id úlohy -> sada zákaziek */
  const revealed = tid => { const s = G(); return !!(s && s.t && s.t[tid]); };
  const locked = tid => { const s = G(); return !s || !!s.viewOnly; };   /* bonus bez bodov – simulátor sa dá skúšať aj po odovzdaní DÚ */
  const chip = (tid, a, v, label, on, o = {}) => `<button type="button" class="sx-chip${on ? " on" : ""}${o.cls ? " " + o.cls : ""}" data-sx="${tid}|${a}|${v}"${locked(tid) && !o.free ? " disabled" : ""}${o.title ? ` title="${esc(o.title)}"` : ""}>${label}</button>`;
  const btn = (tid, a, v, label, o = {}) => `<button type="button" class="sx-btn${o.cls ? " " + o.cls : ""}" data-sx="${tid}|${a}|${v}"${(locked(tid) && !o.free) || o.dis ? " disabled" : ""}>${label}</button>`;
  const row = (label, html) => `<div class="sx-row"><span class="sx-lab">${label}</span><div class="sx-ctl">${html}</div></div>`;
  const read = (label, val, o = {}) => `<div class="sx-read${o.big ? " big" : ""}${o.cls ? " " + o.cls : ""}"><span>${label}</span><b>${val}</b></div>`;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const H = { esc, nf, sizeTxt, chip, btn, row, read };

  /* ======================= SIETE ======================= */
  const NODES = { S: [38, 110, "💻", "Ty"], A: [150, 44, "📡", "A"], B: [150, 176, "📡", "B"], C: [290, 44, "📡", "C"], D: [290, 176, "📡", "D"], P: [404, 110, "💻", "Kamarát"] };
  const EDGES = ["SA", "SB", "AB", "AC", "BD", "CD", "CP", "DP"];
  function bfs(cut) { const adj = {}; Object.keys(NODES).forEach(n => adj[n] = []); EDGES.filter(e => !cut.includes(e)).forEach(e => { adj[e[0]].push(e[1]); adj[e[1]].push(e[0]); }); Object.values(adj).forEach(l => l.sort());
    const prev = { S: null }, q = ["S"]; while (q.length) { const n = q.shift(); if (n === "P") break; adj[n].forEach(m => { if (!(m in prev)) { prev[m] = n; q.push(m); } }); }
    if (!("P" in prev)) return null; const p = []; for (let n = "P"; n; n = prev[n]) p.unshift(n); return p; }
  const MSGS = ["AHOJ SVET", "DOBRÝ DEŇ PRIMA", "AHOJ"];
  SIMS.paket = {
    name: "Cesta balíčkov sieťou", ic: "📦",
    intro: "Správa sa po sieti neposiela naraz. Rozdelí sa na <b>balíčky (pakety)</b> a smerovače ich posúvajú ďalej. Klikni na <b>✂</b> pri kábli a prestrihneš ho (ďalším klikom ho opravíš). Vyber správu a veľkosť balíčka a klikni na <b>Poslať</b>.",
    init: () => ({ msg: 0, size: 3, cut: [], sent: null }),
    act(st, a, v) { if (a === "msg") st.msg = +v; if (a === "size") st.size = +v; if (a === "cut") st.cut = st.cut.includes(v) ? st.cut.filter(x => x !== v) : st.cut.concat(v);
      if (a === "send") { const m = MSGS[st.msg], n = Math.ceil(m.length / st.size), path = bfs(st.cut); st.sent = { m, size: st.size, n, path: path ? path.join("") : "", ok: !!path, cut: st.cut.slice(), arr: shuffle([...Array(n).keys()]) }; } else st.sent = null; },
    view(st, tid) { const m = MSGS[st.msg], n = Math.ceil(m.length / st.size), r = st.sent, path = r && r.ok ? r.path : "";
      const on = e => path.includes(e[0] + e[1]) || path.includes(e[1] + e[0]);
      let svg = EDGES.map(e => { const [x1, y1] = NODES[e[0]], [x2, y2] = NODES[e[1]], c = st.cut.includes(e), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c ? "#C0392B" : on(e) ? "#12805A" : "#9AA6B8"}" stroke-width="${on(e) ? 6 : 4}" ${c ? 'stroke-dasharray="6 6"' : ""}/>`
          + `<g class="sx-svgbtn" data-sx="${tid}|cut|${e}"${locked(tid) ? ' style="pointer-events:none"' : ""}><circle cx="${mx}" cy="${my}" r="12" fill="${c ? "#FBE3E0" : "#fff"}" stroke="${c ? "#C0392B" : "#566381"}" stroke-width="1.5"/><text x="${mx}" y="${my + 5}" text-anchor="middle" font-size="13">${c ? "🔧" : "✂"}</text></g>`; }).join("");
      svg += Object.entries(NODES).map(([k, [x, y, e, l]]) => `<circle cx="${x}" cy="${y}" r="24" fill="${path.includes(k) ? "#DDF3EA" : "#fff"}" stroke="${path.includes(k) ? "#12805A" : "#566381"}" stroke-width="2"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-size="22">${e}</text><text x="${x}" y="${y + (y < 110 ? -30 : 40)}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#16213A">${k === "S" || k === "P" ? l : "smerovač " + l}</text>`).join("");
      if (r && r.ok) { const pts = r.path.split("").map(k => NODES[k]), d = "M" + pts.map(p => p[0] + " " + p[1]).join(" L");
        svg += [...Array(r.n).keys()].map(i => `<g><rect x="-11" y="-9" width="22" height="18" rx="4" fill="#F2A516" stroke="#8A5A00"/><text y="5" text-anchor="middle" font-size="11" font-weight="700">${i + 1}</text><animateMotion dur="2.2s" begin="${(i * 0.35).toFixed(2)}s" fill="freeze" path="${d}"/></g>`).join(""); }
      const parts = r ? [...Array(r.n).keys()].map(i => r.m.slice(i * r.size, i * r.size + r.size)) : [];
      return `<svg viewBox="0 0 440 220" class="sx-svg">${svg}</svg>
        ${row("Správa:", MSGS.map((x, i) => chip(tid, "msg", i, `„${x}“`, st.msg === i)).join(""))}
        ${row("Veľkosť balíčka:", [2, 3, 4, 5].map(x => chip(tid, "size", x, x + " znaky", st.size === x)).join(""))}
        <div class="sx-reads">${read("znakov v správe", m.length)}${read("počet balíčkov", n)}${read("prestrihnuté káble", st.cut.length)}</div>
        <div class="sx-act">${btn(tid, "send", 1, "📨 Poslať správu", { cls: "go" })}</div>
        ${r ? (r.ok ? `<div class="sx-out ok">✅ Správa došla cez smerovače <b>${r.path.slice(1, -1).split("").join(" → ")}</b>. Balíčky prišli v poradí ${r.arr.map(i => `<span class="sx-pk">${i + 1}</span>`).join("")}, kamarát si ich poskladal podľa čísel: <b>${parts.map(esc).join("|")}</b> = „${esc(r.m)}“</div>`
          : `<div class="sx-out bad">❌ Správa nedošla. Medzi tebou a kamarátom nevedie žiadna cesta.</div>`) : ""}`; },
    snap: st => st.sent ? Object.assign({}, st.sent) : null,
    desc: s => s ? `„${esc(s.m)}“, ${s.n} ${s.n === 1 ? "balíček" : s.n < 5 ? "balíčky" : "balíčkov"}, ${s.ok ? "cesta " + s.path.split("").join("–") : "nedošla"}` : "",
    need: "Najprv klikni na Poslať správu.",
    goals: {
      a: [{ k: "snap", t: "Pošli správu „AHOJ SVET“ rozdelenú na presne <b>3 balíčky</b>.", ok: s => s.m === "AHOJ SVET" && s.n === 3 && s.ok, sol: "veľkosť balíčka 3 alebo 4 znaky (9 znakov → 3 balíčky)" },
          { k: "snap", t: "Prestrihni káble tak, aby správa došla cez smerovač <b>D</b>, ale nie cez smerovač C.", ok: s => s.ok && s.path.includes("D") && !s.path.includes("C"), sol: "napr. prestrihni kábel C–Kamarát, cesta bude Ty–B–D–Kamarát" },
          { k: "pick", t: "Koľko káblov musíš <b>najmenej</b> prestrihnúť, aby sa správa ku kamarátovi nedostala vôbec?", o: ["2", "1", "3", "4"], a: 0, sol: "2 – napr. oba káble ku kamarátovi. Sieť s viacerými cestami je odolná." }],
      b: [{ k: "snap", t: "Pošli správu „DOBRÝ DEŇ PRIMA“ tak, aby vzniklo <b>čo najmenej</b> balíčkov.", ok: s => s.m === "DOBRÝ DEŇ PRIMA" && s.n === 3 && s.ok, sol: "veľkosť 5 znakov → 3 balíčky" },
          { k: "snap", t: "Prestrihni káble tak, aby správa došla a prešla cez <b>3 smerovače</b>.", ok: s => s.ok && s.path.length === 5, sol: "napr. prestrihni Ty–A a D–Kamarát → Ty–B–A–C–Kamarát" },
          { k: "snap", t: "Prestrihni káble tak, aby správa <b>nedošla</b>.", ok: s => !s.ok, sol: "stačí prestrihnúť oba káble ku kamarátovi (alebo oba od teba)" }]
    },
    memo: ["Správa sa delí na <b>balíčky (pakety)</b>, ktoré sa u príjemcu poskladajú podľa čísel.", "<b>Smerovače</b> posielajú balíčky ďalej, keď sa cesta pokazí, nájdu inú."],
    vedel: "Balíčky tej istej správy môžu ísť po internete rôznymi cestami a prísť v inom poradí. Príjemca ich vďaka číslam poskladá správne."
  };

  const DNSDB = { "gymrs.eu": { ip: "185.199.108.153", pages: { "/": "Katalóg hodín informatiky", "/rozvrh": "Rozvrh hodín" } }, "azet.sk": { ip: "91.235.53.39", pages: { "/": "Titulná stránka portálu", "/kontakt": "Kontakty" } }, "google.sk": { ip: "142.251.36.67", pages: { "/": "Vyhľadávanie" } } };
  const DOMS = ["gymrs.eu", "azet.sk", "google.sk", "gymrs.ue"], PATHS = ["/", "/rozvrh", "/kontakt", "/tajne"];
  SIMS.dns = {
    name: "Od adresy k stránke (DNS a HTTP)", ic: "🌐",
    intro: "Keď napíšeš adresu, prehliadač sa najprv opýta <b>DNS servera</b> na <b>IP adresu</b> servera. Potom pošle serveru <b>požiadavku HTTP</b> a server odpovie stránkou alebo chybou. Poskladaj adresu a klikni na <b>Odoslať</b>.",
    init: () => ({ pr: 1, d: 0, p: 0, r: null }),
    act(st, a, v) { if (a === "pr") st.pr = +v; if (a === "d") st.d = +v; if (a === "p") st.p = +v;
      if (a === "go") { const dom = DOMS[st.d], path = PATHS[st.p], rec = DNSDB[dom]; st.r = { proto: st.pr ? "https" : "http", dom, path, ip: rec ? rec.ip : "", status: !rec ? "dns" : rec.pages[path] ? 200 : 404, title: rec && rec.pages[path] || "" }; } else st.r = null; },
    view(st, tid) { const url = `${st.pr ? "https" : "http"}://${DOMS[st.d]}${PATHS[st.p] === "/" ? "" : PATHS[st.p]}`, r = st.r;
      const stp = (ok, ic, t) => `<li class="${ok === null ? "" : ok ? "ok" : "bad"}"><span>${ic}</span><div>${t}</div></li>`;
      return `<div class="sx-addr">${st.pr ? "🔒" : "⚠️"} <span>${esc(url)}</span></div>
        ${row("Protokol:", chip(tid, "pr", 0, "http://", !st.pr) + chip(tid, "pr", 1, "https://", st.pr))}
        ${row("Doména:", DOMS.map((x, i) => chip(tid, "d", i, x, st.d === i)).join(""))}
        ${row("Stránka (cesta):", PATHS.map((x, i) => chip(tid, "p", i, x, st.p === i)).join(""))}
        <div class="sx-act">${btn(tid, "go", 1, "▶ Odoslať požiadavku", { cls: "go" })}</div>
        ${r ? `<ol class="sx-steps">${stp(r.status !== "dns", "📖", r.status === "dns" ? `DNS server: doménu <b>${esc(r.dom)}</b> nepozná – adresa neexistuje.` : `DNS server: <b>${esc(r.dom)}</b> má IP adresu <b>${r.ip}</b>`)}
          ${r.status !== "dns" ? stp(null, r.proto === "https" ? "🔒" : "🔓", `Prehliadač sa spojí so serverom ${r.ip} ${r.proto === "https" ? "<b>šifrovane</b> (HTTPS)" : "<b>nešifrovane</b> (HTTP)"}`) + stp(null, "📤", `Požiadavka: <code>GET ${esc(r.path)}</code>`) + stp(r.status === 200, r.status === 200 ? "📄" : "🚫", r.status === 200 ? `Odpoveď <b>200 OK</b> – stránka „${esc(r.title)}“` : `Odpoveď <b>404 Not Found</b> – takúto stránku server nemá`) : ""}</ol>` : ""}`; },
    snap: st => st.r ? Object.assign({}, st.r) : null,
    desc: s => s ? `${s.proto}://${esc(s.dom)}${s.path === "/" ? "" : esc(s.path)} → ${s.status === "dns" ? "DNS nenašiel" : s.status}` : "",
    need: "Najprv odošli požiadavku.",
    goals: {
      a: [{ k: "pick", t: "Akú IP adresu vráti DNS server pre doménu <b>gymrs.eu</b>?", o: ["185.199.108.153", "91.235.53.39", "142.251.36.67", "192.168.1.1"], a: 0, sol: "185.199.108.153" },
          { k: "snap", t: "Pošli <b>zabezpečenú</b> požiadavku na stránku <b>rozvrh</b> na gymrs.eu.", ok: s => s.proto === "https" && s.dom === "gymrs.eu" && s.path === "/rozvrh" && s.status === 200, sol: "https://gymrs.eu/rozvrh" },
          { k: "snap", t: "Pošli požiadavku, na ktorú server odpovie chybou <b>404</b>.", ok: s => s.status === 404, sol: "napr. https://gymrs.eu/tajne – stránka neexistuje" }],
      b: [{ k: "snap", t: "Pošli požiadavku s <b>preklepom v doméne</b>, ktorú DNS server nenájde.", ok: s => s.status === "dns", sol: "gymrs.ue – DNS takú doménu nepozná" },
          { k: "snap", t: "Zobraz <b>kontaktnú stránku</b> portálu azet.sk cez <b>https</b>.", ok: s => s.proto === "https" && s.dom === "azet.sk" && s.path === "/kontakt" && s.status === 200, sol: "https://azet.sk/kontakt" },
          { k: "pick", t: "Čo robí <b>DNS server</b>?", o: ["Prekladá doménové meno na IP adresu", "Posiela stránke odpoveď 404", "Šifruje spojenie so serverom", "Ukladá stránky do počítača"], a: 0, sol: "DNS = „telefónny zoznam“ internetu: meno → IP adresa" }]
    },
    memo: ["<b>DNS</b> preloží doménu (gymrs.eu) na <b>IP adresu</b> servera.", "Odpoveď <b>200</b> = stránka je v poriadku, <b>404</b> = stránka neexistuje; <b>https</b> = šifrované spojenie."],
    vedel: "Kód 404 je taký známy, že veľa stránok má pre chybu „stránka nenájdená“ vtipný obrázok alebo hru."
  };

  const MAILTO = ["jana@azet.sk", "jana.azet.sk", "jana@azet.ks", "peter@gmail.com"];
  SIMS.mail = {
    name: "Cesta e-mailu", ic: "✉️",
    intro: "E-mail ide z tvojho programu cez <b>poštový server</b> odosielateľa (protokol <b>SMTP</b>) na server príjemcu. Príjemca si ho stiahne cez <b>POP3</b> alebo <b>IMAP</b>. Vyber adresu, spôsob sťahovania a odošli správu.",
    init: () => ({ to: 0, pr: "IMAP", r: null }),
    act(st, a, v) { if (a === "to") st.to = +v; if (a === "pr") st.pr = v;
      if (a === "go") { const to = MAILTO[st.to], ok = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(to), known = /@(azet\.sk|gmail\.com)$/.test(to); st.r = { to, pr: st.pr, res: !ok ? "tvar" : !known ? "vratena" : "dorucena" }; } else st.r = null; },
    view(st, tid) { const r = st.r, to = MAILTO[st.to], dom = to.includes("@") ? to.split("@")[1] : "?";
      const nd = (x, e, l, hi) => `<g><rect x="${x - 40}" y="40" width="80" height="62" rx="10" fill="${hi ? "#DDF3EA" : "#fff"}" stroke="${hi ? "#12805A" : "#9AA6B8"}" stroke-width="1.8"/><text x="${x}" y="72" text-anchor="middle" font-size="22">${e}</text><text x="${x}" y="94" text-anchor="middle" font-size="10.5" font-weight="700">${l}</text></g>`;
      const okR = r && r.res === "dorucena", bad = r && r.res === "vratena";
      let svg = nd(50, "💻", "tvoj program", !!r) + nd(165, "🏢", "server gymrs.eu", r && r.res !== "tvar") + nd(280, bad ? "❓" : "🏢", "server " + esc(dom), okR) + nd(395, "📬", "schránka", okR);
      svg += `<text x="107" y="34" text-anchor="middle" font-size="11" fill="#2F5BEA" font-weight="700">SMTP</text><text x="222" y="34" text-anchor="middle" font-size="11" fill="#2F5BEA" font-weight="700">SMTP</text>`;
      svg += [[90, 125], [205, 240], [320, 355]].map(([a, b], i) => `<line x1="${a}" y1="71" x2="${b}" y2="71" stroke="${r && ((i === 0 && r.res !== "tvar") || (i === 1 && r.res !== "tvar") || (i === 2 && okR)) ? "#12805A" : "#C5CDD9"}" stroke-width="4"/>`).join("");
      if (okR) { svg += `<text x="395" y="128" text-anchor="middle" font-size="11" font-weight="700" fill="#6A3FD0">${r.pr}</text>` + (r.pr === "IMAP" ? `<text x="340" y="160" font-size="22">📱✅</text><text x="400" y="160" font-size="22">💻✅</text>` : `<text x="340" y="160" font-size="22">📱✅</text><text x="400" y="160" font-size="22">💻❌</text>`); }
      if (bad) svg += `<path d="M280 110 Q165 165 55 112" fill="none" stroke="#C0392B" stroke-width="3" stroke-dasharray="6 5"/><text x="165" y="168" text-anchor="middle" font-size="12" fill="#C0392B" font-weight="700">↩ správa sa vracia</text>`;
      return `<svg viewBox="0 0 440 180" class="sx-svg">${svg}</svg>
        <div class="sx-addr">✉️ Od: <span>ty@gymrs.eu</span> · Komu: <span>${esc(to)}</span></div>
        ${row("Komu:", MAILTO.map((x, i) => chip(tid, "to", i, esc(x), st.to === i)).join(""))}
        ${row("Príjemca sťahuje cez:", ["POP3", "IMAP"].map(x => chip(tid, "pr", x, x, st.pr === x)).join(""))}
        <p class="sx-note">Jana má poštu nastavenú v mobile aj v počítači. Mobil si poštu stiahne ako prvý.</p>
        <div class="sx-act">${btn(tid, "go", 1, "📤 Odoslať e-mail", { cls: "go" })}</div>
        ${r ? `<div class="sx-out ${okR ? "ok" : "bad"}">${r.res === "tvar" ? "❌ Program správu ani neodoslal: adresa nemá tvar <b>meno@doména</b>." : bad ? "❌ Server domény <b>" + esc(dom) + "</b> neexistuje. Prišla ti späť správa <b>Nedoručiteľná správa</b>." : r.pr === "IMAP" ? "✅ Doručené. Cez <b>IMAP</b> ostáva pošta na serveri, preto ju Jana vidí v mobile aj v počítači." : "✅ Doručené. Cez <b>POP3</b> si ju mobil stiahol a zo servera zmizla, počítač ju už nevidí."}</div>` : ""}`; },
    snap: st => st.r ? Object.assign({}, st.r) : null,
    desc: s => s ? `komu ${esc(s.to)}, ${s.pr}, ${s.res === "dorucena" ? "doručená" : s.res === "vratena" ? "vrátená" : "neodoslaná"}` : "",
    need: "Najprv odošli e-mail.",
    goals: {
      a: [{ k: "snap", t: "Pošli správu Jane na <b>azet.sk</b> tak, aby ju videla v <b>mobile aj v počítači</b>.", ok: s => s.to === "jana@azet.sk" && s.pr === "IMAP" && s.res === "dorucena", sol: "jana@azet.sk a IMAP" },
          { k: "snap", t: "Pošli správu, ktorá sa ti vráti ako <b>nedoručiteľná</b>.", ok: s => s.res === "vratena", sol: "jana@azet.ks – doména s preklepom neexistuje" },
          { k: "pick", t: "Ktorý protokol <b>odosiela</b> poštu na server a medzi servermi?", o: ["SMTP", "POP3", "IMAP", "HTTP"], a: 0, sol: "SMTP" }],
      b: [{ k: "snap", t: "Pošli správu tak, aby si ju Jana stiahla do mobilu a <b>zo servera zmizla</b>.", ok: s => s.to === "jana@azet.sk" && s.pr === "POP3" && s.res === "dorucena", sol: "jana@azet.sk a POP3" },
          { k: "snap", t: "Pošli správu na adresu, ktorú program <b>vôbec neodošle</b>, lebo nemá správny tvar.", ok: s => s.res === "tvar", sol: "jana.azet.sk – chýba zavináč" },
          { k: "pick", t: "Čo je v adrese <b>jana@azet.sk</b> doména?", o: ["azet.sk", "jana", "jana@azet", "sk"], a: 0, sol: "azet.sk – časť za zavináčom" }]
    },
    memo: ["<b>SMTP</b> poštu odosiela, <b>POP3</b> ju stiahne a zo servera zmaže, <b>IMAP</b> ju nechá na serveri (vidno ju vo všetkých zariadeniach).", "Adresa má tvar <b>meno@doména</b>."],
    vedel: "Prvý e-mail poslal Ray Tomlinson v roku 1971 a práve on vybral do adresy znak @."
  };

  SIMS.hubsw = {
    name: "Rozbočovač a prepínač", ic: "🔀",
    intro: "<b>Rozbočovač (hub)</b> pošle rámec všetkým počítačom. <b>Prepínač (switch)</b> si pamätá v <b>tabuľke MAC adries</b>, kde ktorý počítač je, a pošle rámec len tomu správnemu. Kým adresu nepozná, pošle rámec všetkým.",
    init: () => ({ dev: "hub", from: 1, to: 3, tab: [], r: null }),
    act(st, a, v) { if (a === "dev") { st.dev = v; st.tab = []; } if (a === "from") st.from = +v; if (a === "to") st.to = +v; if (a === "clr") st.tab = [];
      if (a === "go") { if (st.from === st.to) { st.r = null; return; } let recv; if (st.dev === "hub") recv = [1, 2, 3, 4].filter(x => x !== st.from); else { recv = st.tab.includes(st.to) ? [st.to] : [1, 2, 3, 4].filter(x => x !== st.from); if (!st.tab.includes(st.from)) st.tab = st.tab.concat(st.from).sort(); }
        st.r = { dev: st.dev, from: st.from, to: st.to, recv, tab: st.tab.length }; } else st.r = null; },
    view(st, tid) { const r = st.r, P = { 1: [60, 40], 2: [380, 40], 3: [60, 190], 4: [380, 190] };
      let svg = Object.entries(P).map(([k, [x, y]]) => `<line x1="220" y1="115" x2="${x}" y2="${y}" stroke="${r && (r.recv.includes(+k) || r.from === +k) ? (+k === r.from ? "#2F5BEA" : "#12805A") : "#C5CDD9"}" stroke-width="4"/>`).join("");
      svg += `<rect x="170" y="92" width="100" height="46" rx="8" fill="${st.dev === "hub" ? "#FDF1D6" : "#E3F4F8"}" stroke="#566381" stroke-width="1.6"/><text x="220" y="112" text-anchor="middle" font-size="12" font-weight="700">${st.dev === "hub" ? "ROZBOČOVAČ" : "PREPÍNAČ"}</text><text x="220" y="129" text-anchor="middle" font-size="10.5">${st.dev === "hub" ? "hub" : "switch"}</text>`;
      svg += Object.entries(P).map(([k, [x, y]]) => { const got = r && r.recv.includes(+k), me = r && r.from === +k; return `<circle cx="${x}" cy="${y}" r="27" fill="${me ? "#D5DFFB" : got ? (+k === r.to ? "#DDF3EA" : "#FBE3E0") : "#fff"}" stroke="#566381" stroke-width="1.8"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20">💻</text><text x="${x}" y="${y + (y < 100 ? -33 : 44)}" text-anchor="middle" font-size="11.5" font-weight="700">PC${k} · MAC ${"AABBCCDD".slice((k - 1) * 2, k * 2)}${got ? (+k === r.to ? " ✅" : " ✋") : ""}</text>`; }).join("");
      return `<svg viewBox="0 0 440 240" class="sx-svg">${svg}</svg>
        ${row("Zariadenie:", chip(tid, "dev", "hub", "🟡 rozbočovač (hub)", st.dev === "hub") + chip(tid, "dev", "switch", "🔵 prepínač (switch)", st.dev === "switch"))}
        ${row("Odosielateľ:", [1, 2, 3, 4].map(x => chip(tid, "from", x, "PC" + x, st.from === x)).join(""))}
        ${row("Príjemca:", [1, 2, 3, 4].map(x => chip(tid, "to", x, "PC" + x, st.to === x)).join(""))}
        ${st.dev === "switch" ? `<div class="sx-mac"><b>Tabuľka MAC adries prepínača:</b> ${st.tab.length ? st.tab.map(x => `<span class="sx-pk">PC${x} → port ${x}</span>`).join("") : "<i>prázdna</i>"} ${btn(tid, "clr", 1, "vymazať", { cls: "mini" })}</div>` : ""}
        <div class="sx-act">${btn(tid, "go", 1, "📨 Poslať rámec", { cls: "go", dis: st.from === st.to })}</div>
        ${r ? `<div class="sx-out ${r.recv.length === 1 ? "ok" : "warn"}">Rámec z PC${r.from} pre PC${r.to} dostali: <b>${r.recv.map(x => "PC" + x).join(", ")}</b>. ${r.recv.length > 1 ? "Ostatné ho zahodili, ale zbytočne zaťažil sieť." : "Ostatné počítače nič nerušilo."}</div>` : ""}`; },
    snap: st => st.r ? Object.assign({}, st.r, { recv: st.r.recv.slice() }) : null,
    desc: s => s ? `${s.dev === "hub" ? "hub" : "switch"}, PC${s.from} → PC${s.to}, dostali ${s.recv.map(x => "PC" + x).join(", ")}` : "",
    need: "Najprv pošli rámec.",
    goals: {
      a: [{ k: "pick", t: "Koľko počítačov (okrem odosielateľa) dostane rámec, ktorý ide cez <b>rozbočovač</b>?", o: ["3", "1", "2", "žiaden"], a: 0, sol: "3 – hub posiela všetko všetkým" },
          { k: "snap", t: "Pošli cez <b>prepínač</b> rámec z PC1 do PC3 tak, aby ho dostal <b>iba PC3</b>.", ok: s => s.dev === "switch" && s.from === 1 && s.to === 3 && s.recv.length === 1, sol: "najprv pošli niečo z PC3 – prepínač sa naučí jeho MAC adresu, potom PC1 → PC3" },
          { k: "snap", t: "Naplň tabuľku MAC adries prepínača <b>všetkými 4</b> počítačmi.", ok: s => s.dev === "switch" && s.tab === 4, sol: "pošli rámec postupne z PC1, PC2, PC3 aj PC4" }],
      b: [{ k: "snap", t: "Pošli cez <b>rozbočovač</b> rámec z PC2 do PC4.", ok: s => s.dev === "hub" && s.from === 2 && s.to === 4, sol: "hub, PC2 → PC4 (dostanú ho všetci)" },
          { k: "snap", t: "Cez <b>prepínač</b> pošli rámec z PC4 do PC2 tak, aby ho dostal <b>iba PC2</b>.", ok: s => s.dev === "switch" && s.from === 4 && s.to === 2 && s.recv.length === 1, sol: "najprv pošli niečo z PC2, potom PC4 → PC2" },
          { k: "pick", t: "Podľa čoho prepínač vie, kam rámec poslať?", o: ["Podľa MAC adresy príjemcu v tabuľke", "Podľa IP adresy webovej stránky", "Pošle ho vždy všetkým", "Podľa názvu počítača"], a: 0, sol: "podľa tabuľky MAC adries" }]
    },
    memo: ["<b>Hub</b> posiela rámec všetkým, <b>switch</b> len príjemcovi.", "Switch sa učí <b>MAC adresy</b> z rámcov, ktoré odosielajú počítače."],
    vedel: "Rozbočovače sa už takmer nepoužívajú. V každom domácom Wi-Fi smerovači je zabudovaný malý prepínač."
  };

  const ipStr = a => a.join(".");
  const sameNet = (a, b, m) => m === 24 ? a[0] === b[0] && a[1] === b[1] && a[2] === b[2] : a[0] === b[0] && a[1] === b[1];
  SIMS.ip = {
    name: "IP adresa a maska", ic: "🔢",
    intro: "Počítače sa v sieti spoznajú podľa <b>IP adresy</b>. <b>Maska</b> určuje, ktorá časť adresy je <b>adresa siete</b>. Dva počítače si priamo „povedia“, len ak sú v rovnakej sieti, inak musia ísť cez <b>bránu</b> (smerovač).",
    init: () => ({ b: [192, 168, 5, 20], m: 24, r: null }),
    act(st, a, v) { if (a === "o3") st.b[2] = Math.max(0, Math.min(255, st.b[2] + +v)); if (a === "o4") st.b[3] = Math.max(1, Math.min(254, st.b[3] + +v)); if (a === "m") st.m = +v;
      if (a === "ping") { const A = [192, 168, 1, 10]; st.r = { ip2: ipStr(st.b), m: st.m, same: sameNet(A, st.b, st.m) && ipStr(st.b) !== ipStr(A), dup: ipStr(st.b) === ipStr(A) }; } else st.r = null; },
    view(st, tid) { const A = [192, 168, 1, 10], r = st.r, net = x => st.m === 24 ? `${x[0]}.${x[1]}.${x[2]}.0` : `${x[0]}.${x[1]}.0.0`;
      const pc = (x, n, ip) => `<rect x="${x}" y="20" width="150" height="88" rx="12" fill="#fff" stroke="#566381" stroke-width="1.6"/><text x="${x + 75}" y="52" text-anchor="middle" font-size="24">💻</text><text x="${x + 75}" y="74" text-anchor="middle" font-size="12" font-weight="700">${n}: ${ip}</text><text x="${x + 75}" y="94" text-anchor="middle" font-size="11" fill="#566381">sieť ${net(ip.split(".").map(Number))}</text>`;
      let svg = pc(10, "PC1", ipStr(A)) + pc(280, "PC2", ipStr(st.b)) + `<line x1="160" y1="64" x2="280" y2="64" stroke="${r ? (r.same ? "#12805A" : "#C0392B") : "#C5CDD9"}" stroke-width="4" stroke-dasharray="${r && !r.same ? "7 6" : "0"}"/><text x="220" y="56" text-anchor="middle" font-size="18">${r ? (r.same ? "✅" : "⛔") : "?"}</text>`;
      return `<svg viewBox="0 0 440 120" class="sx-svg">${svg}</svg>
        ${row("IP adresa PC2:", `<span class="sx-ip">192.168.</span>${btn(tid, "o3", -1, "−", { cls: "mini" })}<b class="sx-oct">${st.b[2]}</b>${btn(tid, "o3", 1, "+", { cls: "mini" })}<span class="sx-ip">.</span>${btn(tid, "o4", -10, "−10", { cls: "mini" })}${btn(tid, "o4", -1, "−", { cls: "mini" })}<b class="sx-oct">${st.b[3]}</b>${btn(tid, "o4", 1, "+", { cls: "mini" })}${btn(tid, "o4", 10, "+10", { cls: "mini" })}`)}
        ${row("Maska (pre oba):", chip(tid, "m", 24, "/24 = 255.255.255.0", st.m === 24) + chip(tid, "m", 16, "/16 = 255.255.0.0", st.m === 16))}
        <div class="sx-act">${btn(tid, "ping", 1, "📡 ping PC2 z PC1", { cls: "go" })}</div>
        ${r ? `<div class="sx-out ${r.same ? "ok" : "bad"}">${r.dup ? "❌ Konflikt: dva počítače nesmú mať rovnakú IP adresu." : r.same ? "✅ Odpoveď prišla. Oba počítače sú v rovnakej sieti <b>" + net(A) + "</b>." : "⛔ Odpoveď neprišla priamo. PC2 je v inej sieti, správa by musela ísť cez bránu (smerovač)."}</div>` : ""}`; },
    snap: st => st.r ? Object.assign({}, st.r) : null,
    desc: s => s ? `PC2 = ${s.ip2}/${s.m}, ${s.same ? "rovnaká sieť" : "iná sieť"}` : "",
    need: "Najprv pošli ping.",
    goals: {
      a: [{ k: "snap", t: "Nastav PC2 tak, aby bol v <b>rovnakej sieti</b> ako PC1 pri maske <b>/24</b>.", ok: s => s.same && s.m === 24, sol: "tretie číslo 1, napr. 192.168.1.20" },
          { k: "snap", t: "Pri maske <b>/16</b> nastav PC2 s adresou <b>192.168.5.20</b> a over, že je v rovnakej sieti.", ok: s => s.same && s.m === 16 && s.ip2 === "192.168.5.20", sol: "maska /16 porovnáva iba prvé dve čísla" },
          { k: "pick", t: "Koľko zariadení sa zmestí do siete s maskou <b>/24</b>?", o: ["254", "256", "255", "24"], a: 0, sol: "254 – adresy .0 (sieť) a .255 (všetkým) sa zariadeniam nedávajú" }],
      b: [{ k: "snap", t: "Pri maske <b>/24</b> nastav PC2 tak, aby bol v <b>inej sieti</b> ako PC1.", ok: s => !s.same && !s.dup && s.m === 24, sol: "tretie číslo iné ako 1" },
          { k: "snap", t: "Nastav PC2 na <b>rovnakú adresu</b> ako má PC1 a pozri, čo sa stane.", ok: s => s.dup, sol: "192.168.1.10 – konflikt adries" },
          { k: "pick", t: "Čo určuje <b>maska siete</b>?", o: ["Ktorá časť IP adresy je adresa siete", "Rýchlosť siete", "Heslo do Wi-Fi", "Názov počítača v sieti"], a: 0, sol: "ktorá časť adresy patrí sieti a ktorá zariadeniu" }]
    },
    memo: ["<b>IP adresa</b> má 4 čísla 0 – 255, napr. 192.168.1.10.", "<b>Maska</b> /24 = 255.255.255.0: počítače sú v rovnakej sieti, ak majú rovnaké prvé 3 čísla."],
    vedel: "Adresy 192.168.x.x sú súkromné. Používajú sa v domácich a školských sieťach a do internetu sa posielajú cez smerovač."
  };

  const RTDST = ["192.168.1.25", "10.4.2.7", "8.8.8.8", "192.168.2.5"];
  SIMS.route = {
    name: "Smerovací stôl smerovača", ic: "🧭",
    intro: "Smerovač sa pozrie na <b>cieľovú IP adresu</b> paketu a v <b>smerovacej tabuľke</b> nájde, ktorým rozhraním ho pošle ďalej. Čo do žiadnej siete nepatrí, ide cez <b>predvolenú trasu</b> do internetu. Bez nej paket zahodí.",
    init: () => ({ d: 0, def: 1, r: null }),
    act(st, a, v) { if (a === "d") st.d = +v; if (a === "def") st.def = +v;
      if (a === "go") { const dst = RTDST[st.d]; let out = dst.startsWith("192.168.1.") ? "učebňa" : dst.startsWith("10.") ? "kabinet" : st.def ? "internet" : "zahodený"; st.r = { dst, out, def: st.def }; } else st.r = null; },
    view(st, tid) { const r = st.r, rows = [["192.168.1.0 /24", "učebňa", "LAN1"], ["10.0.0.0 /8", "kabinet", "LAN2"], ["0.0.0.0 /0 (predvolená trasa)", "internet", "WAN"]];
      return `<table class="sx-tab"><thead><tr><th>Cieľová sieť</th><th>Kam</th><th>Rozhranie</th></tr></thead><tbody>${rows.map((x, i) => `<tr class="${r && r.out === x[1] ? "hit" : ""}${i === 2 && !st.def ? " off" : ""}"><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td></tr>`).join("")}</tbody></table>
        ${row("Cieľ paketu:", RTDST.map((x, i) => chip(tid, "d", i, x, st.d === i)).join(""))}
        ${row("Predvolená trasa:", chip(tid, "def", 1, "zapnutá", !!st.def) + chip(tid, "def", 0, "vypnutá", !st.def))}
        <div class="sx-act">${btn(tid, "go", 1, "📦 Poslať paket", { cls: "go" })}</div>
        ${r ? `<div class="sx-out ${r.out === "zahodený" ? "bad" : "ok"}">${r.out === "zahodený" ? `🗑 Paket pre <b>${r.dst}</b> do žiadnej siete v tabuľke nepatrí a predvolená trasa chýba – smerovač ho zahodil.` : `➡ Paket pre <b>${r.dst}</b> odišiel do siete <b>${r.out}</b>.`}</div>` : ""}`; },
    snap: st => st.r ? Object.assign({}, st.r) : null,
    desc: s => s ? `${s.dst} → ${s.out}` : "",
    need: "Najprv pošli paket.",
    goals: { a: [{ k: "snap", t: "Pošli paket na <b>8.8.8.8</b> tak, aby odišiel do <b>internetu</b>.", ok: s => s.dst === "8.8.8.8" && s.out === "internet", sol: "predvolená trasa zapnutá" },
        { k: "snap", t: "Vypni predvolenú trasu a pošli paket, ktorý smerovač <b>zahodí</b>.", ok: s => s.out === "zahodený", sol: "napr. 8.8.8.8 alebo 192.168.2.5 bez predvolenej trasy" },
        { k: "pick", t: "Kam pošle smerovač paket pre <b>10.4.2.7</b>?", o: ["do kabinetu (LAN2)", "do učebne (LAN1)", "do internetu (WAN)", "zahodí ho"], a: 0, sol: "patrí do siete 10.0.0.0 /8 → kabinet" }] },
    memo: ["Smerovač rozhoduje podľa <b>cieľovej IP adresy</b> a <b>smerovacej tabuľky</b>.", "<b>Predvolená trasa</b> (brána) vedie do internetu."],
    vedel: "Smerovače internetu majú v tabuľke stovky tisíc záznamov a rozhodujú milióny krát za sekundu."
  };
  SIMS.route.goals.b = SIMS.route.goals.a;

  const SVC = [["Web (http)", 80], ["Web (https)", 443], ["Pošta – odoslanie (SMTP)", 25], ["Súbory (FTP)", 21]];
  SIMS.tcp = {
    name: "TCP spojenie a porty", ic: "🤝",
    intro: "Pred posielaním dát si počítač a server podajú ruky: <b>SYN → SYN-ACK → ACK</b>. Každá služba má svoj <b>port</b>. Dáta idú v očíslovaných <b>segmentoch</b> a server potvrdzuje ich príjem (ACK). Stratený segment TCP pošle znova.",
    init: () => ({ s: 0, loss: 0, r: null }),
    act(st, a, v) { if (a === "s") st.s = +v; if (a === "loss") st.loss = +v; if (a === "go") st.r = { svc: SVC[st.s][0], port: SVC[st.s][1], loss: st.loss, re: st.loss ? 1 : 0 }; else st.r = null; },
    view(st, tid) { const r = st.r; const L = r ? [["→", "SYN", "Môžeme sa spojiť? (port " + r.port + ")"], ["←", "SYN-ACK", "Áno, môžeme."], ["→", "ACK", "Spojenie nadviazané."], ["→", "segment 1", ""], ["←", "ACK 1", ""], ["→", "segment 2", ""], ["←", "ACK 2", ""], ["→", "segment 3", r.loss ? "💥 stratil sa" : ""]].concat(r.loss ? [["…", "čakanie", "ACK 3 neprišlo"], ["→", "segment 3 znova", "opakované odoslanie"]] : []).concat([["←", "ACK 3", ""], ["→", "FIN", "koniec spojenia"]]) : [];
      return `${row("Služba:", SVC.map((x, i) => chip(tid, "s", i, x[0], st.s === i)).join(""))}
        ${row("Strata paketov:", chip(tid, "loss", 0, "bez strát", !st.loss) + chip(tid, "loss", 1, "zlá linka", !!st.loss))}
        <div class="sx-act">${btn(tid, "go", 1, "🔌 Pripojiť a poslať dáta", { cls: "go" })}</div>
        ${r ? `<div class="sx-tcp"><div class="hd"><span>💻 počítač</span><span>🖥️ server :${r.port}</span></div>${L.map((x, i) => `<div class="ln ${x[0] === "←" ? "l" : x[0] === "→" ? "r" : "m"}${/stratil/.test(x[2]) ? " lost" : ""}" style="animation-delay:${i * 0.18}s"><b>${x[0] === "←" ? "◀ " : ""}${x[1]}${x[0] === "→" ? " ▶" : ""}</b> <i>${x[2]}</i></div>`).join("")}</div>` : ""}`; },
    snap: st => st.r ? Object.assign({}, st.r) : null,
    desc: s => s ? `${esc(s.svc)}, port ${s.port}${s.loss ? ", so stratou" : ""}` : "",
    need: "Najprv sa pripoj.",
    goals: { a: [{ k: "pick", t: "Na ktorý <b>port</b> sa pripája prehliadač pri <b>https</b>?", o: ["443", "80", "25", "21"], a: 0, sol: "443" },
        { k: "snap", t: "Nadviaž spojenie so serverom, ktorý <b>odosiela e-maily</b>.", ok: s => s.port === 25, sol: "SMTP, port 25" },
        { k: "snap", t: "Zapni <b>zlú linku</b>, pošli dáta a sleduj, čo urobí TCP so strateným segmentom.", ok: s => s.loss === 1 && s.re > 0, sol: "TCP segment pošle znova" }] },
    memo: ["TCP spojenie začína trojitým podaním rúk <b>SYN, SYN-ACK, ACK</b>.", "Porty: <b>80</b> http, <b>443</b> https, <b>25</b> SMTP, <b>21</b> FTP."],
    vedel: "UDP na rozdiel od TCP nepotvrdzuje príjem. Používa sa pri videohovoroch, kde je stratený kúsok obrazu menej zlý ako oneskorenie."
  };
  SIMS.tcp.goals.b = SIMS.tcp.goals.a;

  /* ======================= ČÍSLA A ZNAKY ======================= */
  SIMS.bity = {
    name: "Panel s bitmi", ic: "💡",
    intro: "Každá žiarovka je jeden <b>bit</b>: svieti = 1, nesvieti = 0. Každý bit má svoju <b>váhu</b> (1, 2, 4, 8, …). Číslo je súčet váh svietiacich žiaroviek. Klikaním na žiarovky nastav číslo.",
    init: () => ({ b: [0, 0, 0, 0, 0, 0, 0, 0] }),
    act(st, a, v) { if (a === "t") st.b[+v] = st.b[+v] ? 0 : 1; if (a === "clr") st.b = [0, 0, 0, 0, 0, 0, 0, 0]; },
    val: st => st.b.reduce((s, x, i) => s + (x ? 1 << (7 - i) : 0), 0),
    view(st, tid) { const v = this.val(st), L = locked(tid);
      return `<div class="sx-bits">${st.b.map((x, i) => `<button type="button" class="sx-bulb${x ? " on" : ""}" data-sx="${tid}|t|${i}"${L ? " disabled" : ""}><span class="i">${x ? "💡" : "⚫"}</span><b>${x}</b><small>${1 << (7 - i)}</small></button>`).join("")}</div>
        <div class="sx-reads">${read("dvojkovo", st.b.join(""), { cls: "mono" })}${read("desiatkovo", v, { big: 1 })}${read("šestnástkovo", v.toString(16).toUpperCase().padStart(2, "0"), { cls: "mono" })}</div>
        <div class="sx-act">${btn(tid, "clr", 1, "↺ Zhasnúť všetko", { cls: "mini" })}</div>`; },
    snap(st) { return { v: this.val(st), b: st.b.join("") }; },
    desc: s => `${s.b} = ${s.v}`,
    goals: {
      a: [{ k: "snap", t: "Nastav na paneli číslo <b>13</b>.", ok: s => s.v === 13, sol: "00001101 (8 + 4 + 1)" },
          { k: "snap", t: "Nastav číslo <b>200</b>.", ok: s => s.v === 200, sol: "11001000 (128 + 64 + 8)" },
          { k: "pick", t: "Aké <b>najväčšie</b> číslo zapíšeš 8 bitmi?", o: ["255", "256", "128", "8"], a: 0, sol: "255 = 11111111" }],
      b: [{ k: "snap", t: "Nastav číslo, ktoré je šestnástkovo <b>2F</b>.", ok: s => s.v === 47, sol: "2F = 47 = 00101111" },
          { k: "snap", t: "Nastav číslo <b>100</b>.", ok: s => s.v === 100, sol: "01100100 (64 + 32 + 4)" },
          { k: "pick", t: "Koľko je dvojkové číslo <b>1010</b> v desiatkovej sústave?", o: ["10", "1010", "5", "12"], a: 0, sol: "8 + 2 = 10" }],
      c: [{ k: "snap", t: "Rozsvieť bity tak, aby bolo číslo <b>5</b>.", ok: s => s.v === 5, sol: "00000101 (4 + 1)" },
          { k: "snap", t: "Nastav číslo <b>64</b>.", ok: s => s.v === 64, sol: "01000000" },
          { k: "pick", t: "Koľko <b>bitov</b> má 1 bajt?", o: ["8", "2", "10", "1024"], a: 0, sol: "1 B = 8 b" }]
    },
    memo: ["Bit má hodnotu 0 alebo 1, <b>8 bitov = 1 bajt</b>.", "Váhy bitov sprava: 1, 2, 4, 8, 16, 32, 64, 128."],
    vedel: "Slovo bit vzniklo zo slov <b>bi</b>nary digi<b>t</b> – dvojková cifra."
  };

  const FILES = [["foto", "📷 fotka", 4 * 1024], ["piesen", "🎵 pieseň", 5 * 1024], ["dok", "📄 dokument", 300], ["film", "🎬 film", 700 * 1024], ["hra", "🎮 hra", 12 * 1024 * 1024]];
  const CAPS = [["16 MB", 16 * 1024], ["1 GB", 1024 * 1024], ["32 GB", 32 * 1024 * 1024]];
  SIMS.jednotky = {
    name: "Plnenie pamäťovej karty", ic: "💾",
    intro: "Veľkosť súborov a pamätí meriame v <b>bajtoch</b>: 1 kB = 1 024 B, 1 MB = 1 024 kB, 1 GB = 1 024 MB. Vyber kartu a pridávaj súbory. Sleduj, koľko miesta zostáva.",
    init: () => ({ c: 0, n: { foto: 0, piesen: 0, dok: 0, film: 0, hra: 0 } }),
    act(st, a, v) { if (a === "c") st.c = +v; if (a === "add") st.n[v]++; if (a === "add10") st.n[v] += 10; if (a === "rem") st.n[v] = Math.max(0, st.n[v] - 1); if (a === "clr") Object.keys(st.n).forEach(k => st.n[k] = 0); },
    used: st => FILES.reduce((s, f) => s + st.n[f[0]] * f[2], 0),
    view(st, tid) { const cap = CAPS[st.c][1], u = this.used(st), pct = Math.min(100, u / cap * 100), over = u > cap;
      return `${row("Karta:", CAPS.map((x, i) => chip(tid, "c", i, "💳 " + x[0], st.c === i)).join(""))}
        <div class="sx-files">${FILES.map(f => `<div class="sx-file"><span>${f[1]}<small>${sizeTxt(f[2] * 1024)}</small></span>${btn(tid, "rem", f[0], "−", { cls: "mini" })}<b>${st.n[f[0]]}</b>${btn(tid, "add", f[0], "+", { cls: "mini" })}${f[0] !== "hra" && f[0] !== "film" ? btn(tid, "add10", f[0], "+10", { cls: "mini" }) : ""}</div>`).join("")}</div>
        <div class="sx-bar${over ? " over" : ""}"><i style="width:${pct}%"></i></div>
        <div class="sx-reads">${read("obsadené", sizeTxt(u * 1024))}${read("kapacita", CAPS[st.c][0])}${read(over ? "chýba" : "voľné", sizeTxt(Math.abs(cap - u) * 1024), { cls: over ? "bad" : "" })}</div>
        ${over ? `<div class="sx-out bad">❌ Súbory sa na kartu nezmestia!</div>` : ""}<div class="sx-act">${btn(tid, "clr", 1, "↺ Vyprázdniť kartu", { cls: "mini" })}</div>`; },
    snap(st) { return { c: st.c, n: Object.assign({}, st.n), u: this.used(st), cap: CAPS[st.c][1] }; },
    desc: s => `${CAPS[s.c][0]}: ${FILES.filter(f => s.n[f[0]]).map(f => s.n[f[0]] + "× " + f[1].split(" ")[1]).join(", ") || "prázdna"}${s.u > s.cap ? " (nezmestí sa)" : ""}`,
    goals: {
      a: [{ k: "snap", t: "Na kartu <b>16 MB</b> ulož <b>čo najviac fotiek</b> (iné súbory nie).", ok: s => s.c === 0 && s.n.foto === 4 && s.u === s.n.foto * 4096, sol: "4 fotky × 4 MB = 16 MB" },
          { k: "snap", t: "Na USB <b>1 GB</b> ulož <b>1 film</b> a k nemu <b>čo najviac piesní</b>.", ok: s => s.c === 1 && s.n.film === 1 && s.n.piesen === 64 && s.n.foto + s.n.dok + s.n.hra === 0, sol: "1 024 − 700 = 324 MB → 64 piesní (320 MB)" },
          { k: "pick", t: "Koľko <b>MB</b> má 1 GB?", o: ["1 024", "1 000 000", "100", "8"], a: 0, sol: "1 GB = 1 024 MB" }],
      b: [{ k: "snap", t: "Na kartu <b>32 GB</b> ulož <b>2 hry</b> a k nim <b>čo najviac filmov</b>.", ok: s => s.c === 2 && s.n.hra === 2 && s.n.film === 11 && s.n.foto + s.n.piesen + s.n.dok === 0, sol: "32 − 24 = 8 GB = 8 192 MB → 11 filmov" },
          { k: "snap", t: "Na kartu <b>16 MB</b> ulož <b>čo najviac dokumentov</b>.", ok: s => s.c === 0 && s.n.dok === 54 && s.n.foto + s.n.piesen + s.n.film + s.n.hra === 0, sol: "16 384 kB ÷ 300 kB = 54 dokumentov" },
          { k: "pick", t: "Koľko <b>kB</b> má 1 MB?", o: ["1 024", "1 000 000", "8", "100"], a: 0, sol: "1 MB = 1 024 kB" }]
    },
    memo: ["1 B = 8 b, <b>1 kB = 1 024 B</b>, 1 MB = 1 024 kB, 1 GB = 1 024 MB.", "Pred kopírovaním treba skontrolovať <b>voľné miesto</b>."],
    vedel: "Výrobcovia diskov rátajú 1 GB = 1 000 000 000 B, preto má „500 GB“ disk vo Windows len asi 465 GB."
  };

  const DIG = "0123456789ABCDEF";
  SIMS.pocitadlo = {
    name: "Počítadlo v rôznych sústavách", ic: "🚗",
    intro: "Počítadlo funguje ako tachometer v aute: keď cifra dosiahne <b>najväčšiu cifru sústavy</b>, preskočí na 0 a o miesto vľavo pribudne 1 (<b>prenos</b>). Vyber sústavu a pridávaj.",
    init: () => ({ b: 2, v: 0 }),
    act(st, a, v) { if (a === "b") { st.b = +v; st.v = 0; } if (a === "inc") st.v = Math.min(st.v + 1, Math.pow(st.b, 4) - 1); if (a === "dec") st.v = Math.max(0, st.v - 1); if (a === "dig") { const p = Math.pow(st.b, +v), d = Math.floor(st.v / p) % st.b; st.v += d === st.b - 1 ? -d * p : p; } if (a === "clr") st.v = 0; },
    view(st, tid) { const s = st.v.toString(st.b).toUpperCase().padStart(4, "0"), L = locked(tid);
      return `${row("Sústava:", [[2, "dvojková"], [8, "osmičková"], [10, "desiatková"], [16, "šestnástková"]].map(x => chip(tid, "b", x[0], x[1] + " (" + x[0] + ")", st.b === x[0])).join(""))}
        <div class="sx-odo">${s.split("").map((c, i) => `<div><button type="button" data-sx="${tid}|dig|${3 - i}"${L ? " disabled" : ""}>▲</button><b>${c}</b><small>${nf(Math.pow(st.b, 3 - i))}</small></div>`).join("")}</div>
        <div class="sx-reads">${read("cifry sústavy", DIG.slice(0, st.b).split("").join(" "), { cls: "mono" })}${read("v desiatkovej", st.v, { big: 1 })}</div>
        <div class="sx-act">${btn(tid, "dec", 1, "−1")}${btn(tid, "inc", 1, "+1 ▶", { cls: "go" })}${btn(tid, "clr", 1, "↺ 0000", { cls: "mini" })}</div>
        <p class="sx-note">▲ nad cifrou zvýši iba tú jednu cifru (bez prenosu), +1 počíta ako tachometer.</p>`; },
    snap: st => ({ b: st.b, v: st.v, s: st.v.toString(st.b).toUpperCase() }),
    desc: s => `${s.s} v sústave ${s.b} (= ${s.v})`,
    goals: {
      a: [{ k: "snap", t: "V <b>dvojkovej</b> sústave nastav počítadlo na číslo <b>osem</b>.", ok: s => s.b === 2 && s.v === 8, sol: "1000₂" },
          { k: "snap", t: "V <b>šestnástkovej</b> sústave nastav <b>1F</b>.", ok: s => s.b === 16 && s.v === 31, sol: "1F₁₆ = 31" },
          { k: "pick", t: "Čo nasleduje po <b>77</b> v osmičkovej sústave?", o: ["100", "78", "80", "770"], a: 0, sol: "77₈ + 1 = 100₈ (cifra 8 v osmičkovej nie je)" }],
      b: [{ k: "snap", t: "V <b>osmičkovej</b> sústave nastav číslo <b>desať</b>.", ok: s => s.b === 8 && s.v === 10, sol: "12₈" },
          { k: "snap", t: "V <b>dvojkovej</b> sústave nastav <b>1111</b>.", ok: s => s.b === 2 && s.v === 15, sol: "1111₂ = 15" },
          { k: "pick", t: "Čo nasleduje po <b>F</b> v šestnástkovej sústave?", o: ["10", "G", "16", "0"], a: 0, sol: "F + 1 = 10₁₆ (= 16)" }]
    },
    memo: ["Sústava so základom <b>z</b> má cifry 0 až z − 1.", "Po najväčšej cifre nasleduje <b>prenos</b>: 1₂ + 1 = 10₂, F₁₆ + 1 = 10₁₆."],
    vedel: "Babylončania používali šesťdesiatkovú sústavu – preto má hodina 60 minút a minúta 60 sekúnd."
  };

  SIMS.prevod = {
    name: "Stroj na prevody (delenie základom)", ic: "➗",
    intro: "Číslo z desiatkovej sústavy prevedieš tak, že ho opakovane <b>delíš základom</b> a zapisuješ <b>zvyšky</b>. Výsledok prečítaš zo zvyškov <b>zdola nahor</b>. Nastav číslo a sústavu a klikaj na <b>Ďalší krok</b>.",
    init: () => ({ n: 37, b: 2, k: 0 }),
    act(st, a, v) { if (a === "n") { st.n = Math.max(1, Math.min(999, st.n + +v)); st.k = 0; } if (a === "b") { st.b = +v; st.k = 0; } if (a === "step") st.k++; if (a === "all") st.k = 99; if (a === "clr") st.k = 0; },
    steps(st) { const L = []; let x = st.n; while (x > 0) { L.push([x, Math.floor(x / st.b), x % st.b]); x = Math.floor(x / st.b); } return L; },
    view(st, tid) { const L = this.steps(st), k = Math.min(st.k, L.length), done = k >= L.length, res = L.slice(0, k).map(r => DIG[r[2]]).reverse().join("");
      return `${row("Číslo:", `${btn(tid, "n", -10, "−10", { cls: "mini" })}${btn(tid, "n", -1, "−1", { cls: "mini" })}<b class="sx-oct">${st.n}</b>${btn(tid, "n", 1, "+1", { cls: "mini" })}${btn(tid, "n", 10, "+10", { cls: "mini" })}`)}
        ${row("Do sústavy:", [2, 8, 16].map(b => chip(tid, "b", b, "základ " + b, st.b === b)).join(""))}
        <table class="sx-tab"><thead><tr><th>delenec</th><th>÷ ${st.b}</th><th>podiel</th><th>zvyšok</th></tr></thead><tbody>${L.slice(0, k).map(r => `<tr><td>${r[0]}</td><td>÷ ${st.b}</td><td>${r[1]}</td><td><b>${r[2]}${st.b === 16 && r[2] > 9 ? " = " + DIG[r[2]] : ""}</b></td></tr>`).join("") || `<tr><td colspan="4"><i>Klikni na Ďalší krok.</i></td></tr>`}</tbody></table>
        <div class="sx-act">${btn(tid, "step", 1, "Ďalší krok ▶", { cls: "go", dis: done })}${btn(tid, "clr", 1, "↺ Od začiatku", { cls: "mini" })}</div>
        <div class="sx-out ${done ? "ok" : ""}">${done ? `✅ Hotovo: <b>${st.n}₁₀ = ${res}<sub>${st.b}</sub></b> (zvyšky čítame zdola nahor)` : `Zatiaľ zvyšky zdola nahor: <b>${res || "—"}</b>`}</div>`; },
    snap(st) { const L = this.steps(st), done = st.k >= L.length; return { n: st.n, b: st.b, done, res: done ? st.n.toString(st.b).toUpperCase() : "" }; },
    desc: s => s.done ? `${s.n} = ${s.res} v sústave ${s.b}` : `${s.n} – prevod nedokončený`,
    goals: {
      a: [{ k: "snap", t: "Preveď číslo <b>37</b> do <b>dvojkovej</b> sústavy (urob všetky kroky).", ok: s => s.n === 37 && s.b === 2 && s.done, sol: "37 = 100101₂" },
          { k: "snap", t: "Preveď číslo <b>200</b> do <b>šestnástkovej</b> sústavy.", ok: s => s.n === 200 && s.b === 16 && s.done, sol: "200 = C8₁₆" },
          { k: "pick", t: "Ako čítame výsledok zo zvyškov?", o: ["Zdola nahor – posledný zvyšok je prvá cifra", "Zhora nadol", "Čítame podiely, nie zvyšky", "Na poradí nezáleží"], a: 0, sol: "zdola nahor" }],
      b: [{ k: "snap", t: "Preveď číslo <b>100</b> do <b>osmičkovej</b> sústavy.", ok: s => s.n === 100 && s.b === 8 && s.done, sol: "100 = 144₈" },
          { k: "snap", t: "Preveď číslo <b>45</b> do <b>dvojkovej</b> sústavy.", ok: s => s.n === 45 && s.b === 2 && s.done, sol: "45 = 101101₂" },
          { k: "pick", t: "Aké zvyšky môžu vzniknúť pri delení <b>16</b>?", o: ["0 až 15", "0 až 16", "1 až 16", "iba 0 a 1"], a: 0, sol: "0 – 15, zapisujú sa ciframi 0 – 9 a A – F" }]
    },
    memo: ["Prevod z desiatkovej: <b>deľ základom</b>, zapisuj zvyšky, čítaj ich <b>zdola nahor</b>.", "Zvyšky 10 – 15 zapisujeme v šestnástkovej ako A – F."],
    vedel: "Opačný prevod do desiatkovej sa robí sčítaním: každú cifru vynásobíš váhou jej miesta (1, z, z², …)."
  };

  const KEYS = "ABCDEFGHIJKLMNOPRSTUVZÁČŠŽ? ".split("");
  const utf8 = ch => { const c = ch.codePointAt(0); return c < 128 ? [c] : c < 2048 ? [0xC0 | c >> 6, 0x80 | c & 63] : [0xE0 | c >> 12, 0x80 | c >> 6 & 63, 0x80 | c & 63]; };
  SIMS.ascii = {
    name: "Znaky a ich kódy (ASCII, UTF-8)", ic: "🔤",
    intro: "Počítač každý znak uloží ako <b>číslo (kód)</b>. Písmená bez dĺžňov a mäkčeňov majú kód z tabuľky <b>ASCII</b> a v UTF-8 zaberú <b>1 bajt</b>. Slovenské znaky ako č, š, á zaberú v <b>UTF-8 2 bajty</b>. Poskladaj text z klávesnice.",
    init: () => ({ t: "" }),
    act(st, a, v) { if (a === "k" && st.t.length < 8) st.t += v === "_" ? " " : v; if (a === "del") st.t = st.t.slice(0, -1); if (a === "clr") st.t = ""; },
    view(st, tid) { const ch = [...st.t], bytes = ch.reduce((s, c) => s + utf8(c).length, 0);
      return `<div class="sx-addr big">${st.t ? esc(st.t).replace(/ /g, "␣") : "<i>napíš text…</i>"}</div>
        <div class="sx-keys">${KEYS.map(k => chip(tid, "k", k === " " ? "_" : k, k === " " ? "medzera" : k, false, { cls: "key" })).join("")}${btn(tid, "del", 1, "⌫", { cls: "mini" })}${btn(tid, "clr", 1, "↺", { cls: "mini" })}</div>
        ${ch.length ? `<table class="sx-tab"><thead><tr><th>znak</th><th>kód</th><th>UTF-8 bajty</th><th>bity</th></tr></thead><tbody>${ch.map(c => { const u = utf8(c); return `<tr><td><b>${c === " " ? "␣" : esc(c)}</b></td><td>${c.codePointAt(0)}</td><td class="mono">${u.map(x => x.toString(16).toUpperCase().padStart(2, "0")).join(" ")}</td><td class="mono small">${u.map(x => x.toString(2).padStart(8, "0")).join(" ")}</td></tr>`; }).join("")}</tbody></table>` : ""}
        <div class="sx-reads">${read("znakov", ch.length)}${read("bajtov v UTF-8", bytes, { big: 1 })}</div>`; },
    snap: st => ({ t: st.t, n: [...st.t].length, by: [...st.t].reduce((s, c) => s + utf8(c).length, 0), c0: st.t ? st.t.codePointAt(0) : 0 }),
    desc: s => `„${esc(s.t)}“ – ${s.n} znakov, ${s.by} B`,
    goals: {
      a: [{ k: "snap", t: "Napíš slovo, ktoré má <b>4 znaky</b>, ale v UTF-8 zaberá <b>5 bajtov</b>.", ok: s => s.n === 4 && s.by === 5, sol: "slovo s jedným znakom s diakritikou, napr. ČAJA, KÁVA" },
          { k: "snap", t: "Napíš text, ktorého <b>prvý znak má kód 72</b>.", ok: s => s.c0 === 72, sol: "H má kód 72, napr. HURA" },
          { k: "pick", t: "Koľko bajtov zaberá v UTF-8 písmeno <b>A</b>?", o: ["1", "2", "8", "4"], a: 0, sol: "1 bajt – je v tabuľke ASCII (kód 65)" }],
      b: [{ k: "snap", t: "Napíš slovo zo <b>3 znakov</b>, ktoré zaberá <b>6 bajtov</b>.", ok: s => s.n === 3 && s.by === 6, sol: "všetky tri znaky s diakritikou, napr. ŠŽČ" },
          { k: "snap", t: "Napíš text <b>OK</b> a pozri si jeho kódy.", ok: s => s.t === "OK", sol: "O = 79, K = 75" },
          { k: "pick", t: "Aký kód má písmeno <b>B</b>, keď A má kód 65?", o: ["66", "64", "98", "2"], a: 0, sol: "66 – písmená idú v tabuľke za sebou" }]
    },
    memo: ["Každý znak má <b>kód</b> (A = 65, B = 66, …).", "V <b>UTF-8</b> majú znaky ASCII 1 bajt, slovenské znaky s diakritikou 2 bajty."],
    vedel: "Unicode má viac ako 150 000 znakov – aj egyptské hieroglyfy a emotikony. Aj 😀 má svoj kód: 128 512."
  };

  const CW = ["AHOJ", "SKOLA", "TAJNE", "HESLO"], AB = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const caes = (w, k) => w.split("").map(c => AB[(AB.indexOf(c) + k + 26) % 26]).join("");
  SIMS.caesar = {
    name: "Caesarova šifra", ic: "🔐",
    intro: "Caesarova šifra posunie každé písmeno v abecede o rovnaký počet miest – to je <b>kľúč (posun)</b>. Pri posune 3 sa z A stane D. Kto pozná kľúč, posunie písmená späť a správu prečíta.",
    init: () => ({ w: 0, k: 1 }),
    act(st, a, v) { if (a === "w") st.w = +v; if (a === "k") st.k = (st.k + +v + 26) % 26; },
    view(st, tid) { const w = CW[st.w], out = caes(w, st.k);
      return `${row("Slovo:", CW.map((x, i) => chip(tid, "w", i, x, st.w === i)).join(""))}
        ${row("Posun (kľúč):", `${btn(tid, "k", -1, "◀", { cls: "mini" })}<b class="sx-oct">${st.k}</b>${btn(tid, "k", 1, "▶", { cls: "mini" })}`)}
        <div class="sx-abc"><div>${AB.split("").map(c => `<span class="${w.includes(c) ? "hi" : ""}">${c}</span>`).join("")}</div><div>${AB.split("").map(c => `<span class="${w.includes(c) ? "hi" : ""}">${caes(c, st.k)}</span>`).join("")}</div></div>
        <div class="sx-reads">${read("otvorený text", w, { cls: "mono" })}${read("zašifrované", out, { big: 1, cls: "mono" })}</div>`; },
    snap: st => ({ w: CW[st.w], k: st.k, out: caes(CW[st.w], st.k) }),
    desc: s => `${s.w} posun ${s.k} → ${s.out}`,
    goals: {
      a: [{ k: "snap", t: "Zašifruj slovo <b>AHOJ</b> posunom <b>3</b>.", ok: s => s.w === "AHOJ" && s.k === 3, sol: "DKRM" },
          { k: "pick", t: "Zachytil si správu <b>KHVOR</b>, posun bol 3. Čo znamená?", o: ["HESLO", "KLESO", "TAJNE", "HRADY"], a: 0, sol: "každé písmeno o 3 späť: K→H, H→E, V→S, O→L, R→O" },
          { k: "snap", t: "Nastav posun tak, aby zašifrované slovo <b>TAJNE</b> začínalo písmenom <b>Z</b>.", ok: s => s.w === "TAJNE" && s.k === 6, sol: "posun 6 (T → Z)" }],
      b: [{ k: "snap", t: "Zašifruj slovo <b>SKOLA</b> posunom <b>1</b>.", ok: s => s.w === "SKOLA" && s.k === 1, sol: "TLPMB" },
          { k: "snap", t: "Nájdi posun, pri ktorom sa z <b>HESLO</b> stane slovo začínajúce na <b>A</b>.", ok: s => s.w === "HESLO" && s.k === 19, sol: "posun 19 (H → A)" },
          { k: "pick", t: "Koľko rôznych posunov treba najviac vyskúšať, aby útočník šifru prelomil?", o: ["25", "3", "1 000", "nedá sa prelomiť"], a: 0, sol: "len 25 – preto je Caesarova šifra slabá" }]
    },
    memo: ["Caesarova šifra = posun písmen o <b>kľúč</b>.", "Má iba 25 kľúčov, preto sa dá ľahko prelomiť skúšaním."],
    vedel: "Július Caesar vraj používal posun 3. Jeho synovec Augustus si život zjednodušil posunom 1."
  };

  /* ======================= OBRAZ ======================= */
  const RES = [8, 16, 32, 64, 128], DEP = [[1, "2 farby"], [4, "16 farieb"], [8, "256 farieb"], [24, "16,7 mil. farieb"]];
  function scene(ctx, W) { const g = ctx.createLinearGradient(0, 0, 0, W); g.addColorStop(0, "#8EC9FF"); g.addColorStop(1, "#E8F5FF"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, W);
    ctx.fillStyle = "#FFC93C"; ctx.beginPath(); ctx.arc(W * .78, W * .22, W * .11, 0, 7); ctx.fill(); ctx.fillStyle = "#4CAF50"; ctx.fillRect(0, W * .72, W, W * .28);
    ctx.fillStyle = "#E67E22"; ctx.fillRect(W * .18, W * .46, W * .3, W * .28); ctx.fillStyle = "#C0392B"; ctx.beginPath(); ctx.moveTo(W * .13, W * .47); ctx.lineTo(W * .33, W * .28); ctx.lineTo(W * .53, W * .47); ctx.fill();
    ctx.fillStyle = "#5B3A1E"; ctx.fillRect(W * .28, W * .58, W * .08, W * .16); ctx.fillStyle = "#2E7D32"; ctx.beginPath(); ctx.arc(W * .74, W * .55, W * .1, 0, 7); ctx.fill(); ctx.fillStyle = "#6D4C41"; ctx.fillRect(W * .72, W * .62, W * .04, W * .12); }
  function quant(d, bits) { if (bits >= 24) return; const lv = bits === 1 ? 2 : bits === 4 ? 3 : 6; for (let i = 0; i < d.length; i += 4) { if (bits === 1) { const y = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) > 150 ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = y; } else for (let c = 0; c < 3; c++) d[i + c] = Math.round(Math.round(d[i + c] / 255 * (lv - 1)) * 255 / (lv - 1)); } }
  SIMS.pixel = {
    name: "Rozlíšenie a farebná hĺbka", ic: "🖼️",
    intro: "Bitmapový obrázok je mriežka <b>pixelov</b>. <b>Rozlíšenie</b> hovorí, koľko pixelov má na šírku a na výšku, <b>farebná hĺbka</b> koľko bitov má jeden pixel. Veľkosť bez kompresie = šírka × výška × bity ÷ 8 bajtov.",
    init: () => ({ r: 2, d: 3 }),
    act(st, a, v) { if (a === "r") st.r = +v; if (a === "d") st.d = +v; },
    size: st => RES[st.r] * RES[st.r] * DEP[st.d][0] / 8,
    view(st, tid) { const r = RES[st.r];
      return `<div class="sx-split"><canvas width="220" height="220" class="sx-cv pix" data-simdraw="${tid}"></canvas><div>
        ${row("Rozlíšenie:", RES.map((x, i) => chip(tid, "r", i, x + " × " + x, st.r === i)).join(""))}
        ${row("Farebná hĺbka:", DEP.map((x, i) => chip(tid, "d", i, x[0] + " bit" + (x[0] === 1 ? "" : x[0] < 5 ? "y" : "ov") + " · " + x[1], st.d === i)).join(""))}
        <div class="sx-reads">${read("pixelov", nf(r * r))}${read("bitov na pixel", DEP[st.d][0])}${read("veľkosť súboru", nf(this.size(st)) + " B" + (this.size(st) >= 1024 ? " = " + sizeTxt(this.size(st)) : ""), { big: 1 })}</div></div></div>`; },
    draw(cv, st) { const r = RES[st.r], o = document.createElement("canvas"); o.width = o.height = r; const c = o.getContext("2d"); scene(c, r); const id = c.getImageData(0, 0, r, r); quant(id.data, DEP[st.d][0]); c.putImageData(id, 0, 0);
      const x = cv.getContext("2d"); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 220, 220); x.drawImage(o, 0, 0, 220, 220); },
    snap(st) { return { r: RES[st.r], d: DEP[st.d][0], s: this.size(st) }; },
    desc: s => `${s.r} × ${s.r}, ${s.d} b → ${nf(s.s)} B`,
    goals: {
      a: [{ k: "snap", t: "Nastav obrázok tak, aby mal presne <b>3 kB (3 072 B)</b>.", ok: s => s.s === 3072, sol: "32 × 32 pri 24 bitoch: 32 · 32 · 24 ÷ 8 = 3 072 B" },
          { k: "snap", t: "Nastav <b>najmenší</b> súbor, ktorý má <b>256 farieb</b> a rozlíšenie <b>aspoň 64 × 64</b>.", ok: s => s.r === 64 && s.d === 8, sol: "64 × 64, 8 bitov = 4 096 B" },
          { k: "pick", t: "Ako sa zmení veľkosť súboru, keď zdvojnásobíš šírku <b>aj</b> výšku?", o: ["Zväčší sa 4-krát", "Zväčší sa 2-krát", "Nezmení sa", "Zmenší sa na polovicu"], a: 0, sol: "pixelov je 2 × 2 = 4-krát viac" }],
      b: [{ k: "snap", t: "Nastav <b>čiernobiely</b> obrázok (2 farby) s rozlíšením <b>128 × 128</b>.", ok: s => s.r === 128 && s.d === 1, sol: "128 × 128, 1 bit = 2 048 B" },
          { k: "snap", t: "Nastav obrázok <b>16 × 16</b> so <b>16,7 milióna</b> farieb.", ok: s => s.r === 16 && s.d === 24, sol: "16 · 16 · 24 ÷ 8 = 768 B" },
          { k: "pick", t: "Koľko farieb zapíšeš <b>8 bitmi</b>?", o: ["256", "8", "16", "24"], a: 0, sol: "2⁸ = 256" }]
    },
    memo: ["Veľkosť bitmapy = <b>šírka × výška × farebná hĺbka ÷ 8</b> (v bajtoch).", "n bitov na pixel = <b>2ⁿ farieb</b>."],
    vedel: "Fotka z mobilu má okolo 12 miliónov pixelov. Bez kompresie by mala asi 36 MB, ako JPEG má len 3 – 4 MB."
  };

  const CH = [0, 51, 102, 128, 153, 204, 255];
  const hx = n => n.toString(16).toUpperCase().padStart(2, "0");
  SIMS.rgb = {
    name: "Miešač farieb RGB", ic: "🎨",
    intro: "Obrazovka mieša farby zo <b>svetla</b> troch farieb: <b>R</b>ed (červená), <b>G</b>reen (zelená), <b>B</b>lue (modrá). Každá má hodnotu 0 – 255. Zápis <b>HEX</b> (#RRGGBB) je to isté v šestnástkovej sústave.",
    init: () => ({ c: [0, 0, 0] }),
    act(st, a, v) { st.c[+a] = +v; },
    view(st, tid) { const [r, g, b] = st.c, hex = "#" + st.c.map(hx).join("");
      return `<div class="sx-split"><div class="sx-swatch" style="background:${hex}"><span style="color:${r * .3 + g * .59 + b * .11 > 140 ? "#16213A" : "#fff"}">${hex}</span></div><div>
        ${["R – červená", "G – zelená", "B – modrá"].map((l, k) => row(`<span class="sx-dot" style="background:${["#E53935", "#43A047", "#1E88E5"][k]}"></span>${l}:`, CH.map(x => `<button type="button" class="sx-chip${st.c[k] === x ? " on" : ""}" data-sx="${tid}|${k}|${x}"${locked(tid) ? " disabled" : ""}>${x}</button>`).join(""))).join("")}
        <div class="sx-reads">${read("RGB", `(${r}, ${g}, ${b})`, { cls: "mono" })}${read("HEX", hex, { big: 1, cls: "mono" })}</div></div></div>`; },
    snap: st => ({ c: st.c.slice(), hex: "#" + st.c.map(hx).join("") }),
    desc: s => `${s.hex} = (${s.c.join(", ")})`,
    goals: {
      a: [{ k: "snap", t: "Namiešaj čo najjasnejšiu <b>žltú</b>.", ok: s => s.hex === "#FFFF00", sol: "#FFFF00 = (255, 255, 0) – červené a zelené svetlo" },
          { k: "snap", t: "Namiešaj <b>sivú</b> (nie čiernu, nie bielu).", ok: s => s.c[0] === s.c[1] && s.c[1] === s.c[2] && s.c[0] > 0 && s.c[0] < 255, sol: "všetky tri rovnaké, napr. #808080" },
          { k: "snap", t: "Namiešaj farbu <b>#FF8000</b>.", ok: s => s.hex === "#FF8000", sol: "(255, 128, 0) – oranžová" }],
      b: [{ k: "snap", t: "Namiešaj <b>fialovú (magentu)</b> s najjasnejšími zložkami.", ok: s => s.hex === "#FF00FF", sol: "#FF00FF = červená + modrá" },
          { k: "snap", t: "Namiešaj <b>tmavomodrú #000066</b>.", ok: s => s.hex === "#000066", sol: "(0, 0, 102)" },
          { k: "pick", t: "Akú farbu dá <b>#FFFFFF</b>?", o: ["bielu", "čiernu", "sivú", "žltú"], a: 0, sol: "všetky svetlá naplno = biela" }]
    },
    memo: ["<b>RGB</b> = aditívne miešanie svetla, každá zložka 0 – 255 (1 bajt).", "<b>HEX #RRGGBB</b>: FF = 255, 80 = 128, 00 = 0."],
    vedel: "24-bitová farba (8 + 8 + 8 bitov) dá 256 · 256 · 256 = 16 777 216 farieb – viac, než ľudské oko rozlíši."
  };

  const QS = [10, 30, 50, 70, 90];
  SIMS.jpeg = {
    name: "Ukladanie obrázka: JPEG a PNG", ic: "🗜️",
    intro: "Ten istý obrázok sa dá uložiť rôzne. <b>PNG</b> je <b>bezstratový</b> – nič sa nestratí. <b>JPEG</b> je <b>stratový</b> – podľa <b>kvality</b> zahodí detaily, ktoré oko ťažko vidí, a súbor je oveľa menší. Simulátor obrázok naozaj uloží a zmeria veľkosť.",
    init: () => ({ f: "jpg", q: 2, size: 0 }),
    act(st, a, v) { if (a === "f") st.f = v; if (a === "q") st.q = +v; st.size = 0; },
    view(st, tid) { return `<div class="sx-split"><div><canvas width="240" height="170" class="sx-cv" data-simdraw="${tid}"></canvas><div class="sx-cap">Ukážka uloženého súboru (zväčšený výrez vpravo dole)</div></div><div>
        ${row("Formát:", chip(tid, "f", "jpg", "JPEG (stratový)", st.f === "jpg") + chip(tid, "f", "png", "PNG (bezstratový)", st.f === "png"))}
        ${st.f === "jpg" ? row("Kvalita JPEG:", QS.map((x, i) => chip(tid, "q", i, x + " %", st.q === i)).join("")) : ""}
        <div class="sx-reads">${read("veľkosť súboru", `<span data-simsize="${tid}">${st.size ? sizeTxt(st.size) : "…"}</span>`, { big: 1 })}${read("kompresia", st.f === "png" ? "bezstratová" : "stratová")}</div></div></div>`; },
    draw(cv, st, tid) { const o = document.createElement("canvas"); o.width = 240; o.height = 170; const c = o.getContext("2d"); scene(c, 170); c.fillStyle = "#16213A"; c.font = "bold 15px Arial"; c.fillText("gymrs.eu", 172, 28); c.fillStyle = "#fff"; c.fillRect(176, 110, 56, 52); c.fillStyle = "#C0392B"; c.font = "bold 11px Arial"; c.fillText("Text 123", 180, 140);
      for (let i = 0; i < 60; i++) { c.fillStyle = `hsl(${(i * 37) % 360},70%,55%)`; c.fillRect(176 + (i % 8) * 7, 60 + Math.floor(i / 8) * 6, 6, 5); }
      const url = st.f === "png" ? o.toDataURL("image/png") : o.toDataURL("image/jpeg", QS[st.q] / 100), size = Math.round((url.length - url.indexOf(",") - 1) * 3 / 4);
      const img = new Image(); img.onload = () => { const x = cv.getContext("2d"); x.clearRect(0, 0, 240, 170); x.drawImage(img, 0, 0); x.imageSmoothingEnabled = false; x.drawImage(img, 176, 110, 56, 52, 120, 85, 112, 78); x.strokeStyle = "#16213A"; x.strokeRect(120, 85, 112, 78); }; img.src = url;
      const s = SIMDU.state(tid); if (s && s.st.size !== size) { s.st.size = size; try { save(); } catch (e) {} } const el = document.querySelector(`[data-simsize="${tid}"]`); if (el) el.textContent = sizeTxt(size); },
    snap: st => ({ f: st.f, q: st.f === "jpg" ? QS[st.q] : 100, size: st.size }),
    desc: s => s.f === "png" ? `PNG (${sizeTxt(s.size)})` : `JPEG ${s.q} % (${sizeTxt(s.size)})`,
    goals: {
      a: [{ k: "snap", t: "Ulož obrázok tak, aby bol súbor <b>čo najmenší</b>.", ok: s => s.f === "jpg" && s.q === 10, sol: "JPEG s kvalitou 10 %" },
          { k: "snap", t: "Ulož obrázok tak, aby sa <b>nestratil ani jeden pixel</b>.", ok: s => s.f === "png", sol: "PNG – bezstratová kompresia" },
          { k: "pick", t: "Čo vidno pri JPEG s kvalitou 10 %?", o: ["Kostičky a rozmazané okraje (artefakty)", "Obrázok je čiernobiely", "Obrázok má menej pixelov", "Nič, vyzerá rovnako"], a: 0, sol: "kompresné artefakty – štvorčeky 8 × 8 a rozmazaný text" }],
      b: [{ k: "snap", t: "Ulož obrázok ako <b>JPEG</b> s <b>najlepšou</b> ponúknutou kvalitou.", ok: s => s.f === "jpg" && s.q === 90, sol: "JPEG 90 %" },
          { k: "snap", t: "Snímka obrazovky s textom má byť ostrá – ulož ju <b>bezstratovo</b>.", ok: s => s.f === "png", sol: "PNG" },
          { k: "pick", t: "Prečo sú fotky z mobilu ukladané ako JPEG?", o: ["Súbory sú výrazne menšie a strata kvality nie je vidno", "JPEG je bezstratový", "PNG nevie farby", "JPEG má viac pixelov"], a: 0, sol: "dobrý pomer veľkosť / kvalita pri fotkách" }]
    },
    memo: ["<b>JPEG</b> – stratová kompresia, vhodný na fotky, nižšia kvalita = menší súbor.", "<b>PNG</b> – bezstratová kompresia, vhodný na text, grafy a snímky obrazovky."],
    vedel: "JPEG delí obrázok na štvorčeky 8 × 8 pixelov. Pri nízkej kvalite ich je vidno – hovorí sa im artefakty."
  };

  const PXS = [[600, 400], [1200, 800], [1800, 1200], [3600, 2400]], DPIS = [72, 150, 300];
  SIMS.dpi = {
    name: "Rozlíšenie pri tlači (DPI)", ic: "🖨️",
    intro: "<b>DPI</b> (dots per inch) = koľko bodov sa vytlačí na <b>1 palec</b> (2,54 cm). Rozmer výtlačku = počet pixelov ÷ DPI × 2,54 cm. Pri kvalitnej tlači fotiek sa používa <b>300 DPI</b>.",
    init: () => ({ p: 1, d: 2 }),
    act(st, a, v) { if (a === "p") st.p = +v; if (a === "d") st.d = +v; },
    cm: st => [PXS[st.p][0] / DPIS[st.d] * 2.54, PXS[st.p][1] / DPIS[st.d] * 2.54],
    view(st, tid) { const [w, h] = this.cm(st), sc = 4.2; const q = DPIS[st.d] >= 300 ? "ostrá fotka" : DPIS[st.d] >= 150 ? "plagát – zďaleka OK" : "rozmazaná, kockovaná";
      return `<svg viewBox="0 0 440 200" class="sx-svg"><rect x="4" y="4" width="${21 * sc * 2}" height="${29.7 * sc * 1.4}" fill="#fff" stroke="#C5CDD9"/><text x="12" y="20" font-size="11" fill="#566381">A4 pre porovnanie</text>
        <rect x="4" y="4" width="${Math.min(430, w * sc * 2)}" height="${Math.min(190, h * sc * 1.4)}" fill="#D5DFFB" stroke="#2F5BEA" stroke-width="2"/><text x="14" y="${Math.min(190, h * sc * 1.4) - 10}" font-size="13" font-weight="700" fill="#1E3FA8">${nf(w, 1)} × ${nf(h, 1)} cm</text></svg>
        ${row("Fotka (pixely):", PXS.map((x, i) => chip(tid, "p", i, x[0] + " × " + x[1], st.p === i)).join(""))}
        ${row("Tlač (DPI):", DPIS.map((x, i) => chip(tid, "d", i, x + " DPI", st.d === i)).join(""))}
        <div class="sx-reads">${read("výtlačok", nf(w, 1) + " × " + nf(h, 1) + " cm", { big: 1 })}${read("kvalita", q)}</div>`; },
    snap(st) { const [w, h] = this.cm(st); return { p: PXS[st.p][0], d: DPIS[st.d], w: Math.round(w * 10) / 10, h: Math.round(h * 10) / 10 }; },
    desc: s => `${s.p} px pri ${s.d} DPI → ${nf(s.w, 1)} × ${nf(s.h, 1)} cm`,
    goals: { a: [{ k: "snap", t: "Fotku <b>1 800 × 1 200</b> vytlač ostro (300 DPI). Akú veľkosť dostaneš?", ok: s => s.p === 1800 && s.d === 300, sol: "15,2 × 10,2 cm – klasická fotka 15 × 10" },
        { k: "snap", t: "Na plagát dlhý aspoň <b>42 cm</b> pri <b>150 DPI</b> vyber <b>najmenšiu</b> fotku, ktorá stačí.", ok: s => s.d === 150 && s.p === 3600, sol: "3 600 px ÷ 150 × 2,54 = 61 cm; 1 800 px dá len 30,5 cm" },
        { k: "pick", t: "Čo znamená <b>300 DPI</b>?", o: ["300 bodov na jeden palec (2,54 cm)", "300 pixelov na celý obrázok", "300 farieb", "300 strán za minútu"], a: 0, sol: "300 dots per inch" }] },
    memo: ["Rozmer tlače = <b>pixely ÷ DPI × 2,54 cm</b>.", "Fotky 300 DPI, plagáty 150 DPI, obrazovka asi 72 – 96 DPI."],
    vedel: "Billboardy sa tlačia len s 10 – 20 DPI. Zblízka sú body veľké, ale z cesty to vyzerá ostro."
  };
  SIMS.dpi.goals.b = SIMS.dpi.goals.a;

  /* ======================= ZVUK A VIDEO ======================= */
  const RATES = [8000, 22050, 44100, 96000], BITSZ = [4, 8, 16, 24];
  let AC = null;
  function playTone(rate, bits) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const sr = AC.sampleRate, n = Math.floor(sr * 1.6), buf = AC.createBuffer(1, n, sr), d = buf.getChannelData(0), lv = Math.pow(2, bits - 1), hold = Math.max(1, Math.round(sr / rate));
    const notes = [523, 659, 784, 1047, 1319, 1568]; let v = 0; for (let i = 0; i < n; i++) { if (i % hold === 0) { const t = i / sr, f = notes[Math.floor(t / (1.6 / notes.length))]; v = Math.sin(2 * Math.PI * f * t) * .5 + Math.sin(2 * Math.PI * f * 2 * t) * .15; v = Math.round(v * lv) / lv; } d[i] = v * .6 * Math.min(1, (n - i) / 3000); }
    const s = AC.createBufferSource(); s.buffer = buf; s.connect(AC.destination); s.start(); } catch (e) {} }
  SIMS.vzorky = {
    name: "Digitalizácia zvuku (vzorkovanie a kvantovanie)", ic: "🎙️",
    intro: "Zvukovú vlnu počítač <b>vzorkuje</b> – mnohokrát za sekundu zmeria jej výšku (<b>vzorkovacia frekvencia</b> v Hz) – a výšku zaokrúhli na jednu z úrovní (<b>bitová hĺbka</b>). Pusti si, ako zvuk znie, a sleduj veľkosť 1 minúty záznamu.",
    init: () => ({ r: 2, b: 2, ch: 2 }),
    act(st, a, v) { if (a === "r") st.r = +v; if (a === "b") st.b = +v; if (a === "ch") st.ch = +v; if (a === "play") { playTone(RATES[st.r], BITSZ[st.b]); return false; } },
    bytes: st => RATES[st.r] * BITSZ[st.b] / 8 * st.ch * 60,
    view(st, tid) { return `<canvas width="440" height="150" class="sx-cv wide" data-simdraw="${tid}"></canvas>
        ${row("Vzorkovacia frekvencia:", RATES.map((x, i) => chip(tid, "r", i, nf(x) + " Hz", st.r === i)).join(""))}
        ${row("Bitová hĺbka:", BITSZ.map((x, i) => chip(tid, "b", i, x + " bitov", st.b === i)).join(""))}
        ${row("Kanály:", chip(tid, "ch", 1, "mono", st.ch === 1) + chip(tid, "ch", 2, "stereo", st.ch === 2))}
        <div class="sx-reads">${read("úrovní", nf(Math.pow(2, BITSZ[st.b])))}${read("1 minúta záznamu", sizeTxt(this.bytes(st)), { big: 1 })}</div>
        <div class="sx-act">${btn(tid, "play", 1, "🔊 Prehrať ukážku", { free: 1 })}</div>`; },
    draw(cv, st) { const x = cv.getContext("2d"), W = 440, Hh = 150, m = 75, A = 58; x.clearRect(0, 0, W, Hh); x.strokeStyle = "#E3E8F0"; x.beginPath(); x.moveTo(0, m); x.lineTo(W, m); x.stroke();
      const f = t => Math.sin(t * 2 * Math.PI * 2.2) * .75 + Math.sin(t * 2 * Math.PI * 6.6) * .25, n = [6, 14, 26, 52][st.r], lv = Math.pow(2, Math.min(BITSZ[st.b], 6)) / 2;
      x.strokeStyle = "#9AA6B8"; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= W; i++) { const y = m - f(i / W) * A; i ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke();
      x.strokeStyle = "#2F5BEA"; x.lineWidth = 2.5; x.beginPath(); for (let k = 0; k < n; k++) { const t0 = k / n, y = m - Math.round(f(t0) * lv) / lv * A, x0 = t0 * W, x1 = (k + 1) / n * W; k ? x.lineTo(x0, y) : x.moveTo(x0, y); x.lineTo(x1, y); } x.stroke();
      x.fillStyle = "#C0392B"; for (let k = 0; k < n; k++) { const t0 = k / n; x.beginPath(); x.arc(t0 * W, m - Math.round(f(t0) * lv) / lv * A, 3.2, 0, 7); x.fill(); }
      x.fillStyle = "#566381"; x.font = "11px Arial"; x.fillText("sivá = pôvodná vlna, modrá = uložený zvuk, červené body = vzorky", 8, 144); },
    snap(st) { return { r: RATES[st.r], b: BITSZ[st.b], ch: st.ch, B: this.bytes(st) }; },
    desc: s => `${nf(s.r)} Hz, ${s.b} b, ${s.ch === 2 ? "stereo" : "mono"} → ${sizeTxt(s.B)}/min`,
    goals: {
      a: [{ k: "snap", t: "Nastav kvalitu <b>hudobného CD</b>.", ok: s => s.r === 44100 && s.b === 16 && s.ch === 2, sol: "44 100 Hz, 16 bitov, stereo (asi 10 MB za minútu)" },
          { k: "snap", t: "Nastav <b>telefónnu</b> kvalitu: 8 000 Hz, 8 bitov, mono.", ok: s => s.r === 8000 && s.b === 8 && s.ch === 1, sol: "8 000 Hz, 8 bitov, mono (asi 469 kB za minútu)" },
          { k: "pick", t: "Ako sa zmení veľkosť, keď zmeníš <b>mono</b> na <b>stereo</b>?", o: ["Zdvojnásobí sa", "Nezmení sa", "Zmenší sa na polovicu", "Zväčší sa 16-krát"], a: 0, sol: "stereo = 2 kanály = 2-krát viac údajov" }],
      b: [{ k: "snap", t: "Nastav záznam, ktorého <b>1 minúta má menej ako 1 MB</b>, ale je <b>stereo</b>.", ok: s => s.ch === 2 && s.B < 1048576, sol: "napr. 8 000 Hz, 8 bitov, stereo (asi 938 kB)" },
          { k: "snap", t: "Nastav <b>štúdiovú</b> kvalitu: najvyššia frekvencia a hĺbka, stereo.", ok: s => s.r === 96000 && s.b === 24 && s.ch === 2, sol: "96 000 Hz, 24 bitov, stereo (asi 33 MB za minútu)" },
          { k: "pick", t: "Čo udáva <b>vzorkovacia frekvencia</b>?", o: ["Koľko vzoriek sa zmeria za 1 sekundu", "Koľko bitov má jedna vzorka", "Hlasitosť zvuku", "Počet kanálov"], a: 0, sol: "počet meraní za sekundu (Hz)" }]
    },
    memo: ["Veľkosť = <b>frekvencia × bitová hĺbka × kanály × čas ÷ 8</b> (bajty).", "CD: 44 100 Hz, 16 bitov, stereo."],
    vedel: "Vzorkovacia frekvencia musí byť aspoň dvojnásobná ako najvyšší tón. Človek počuje do 20 kHz, preto CD používa 44 100 Hz."
  };

  const AF = [["WAV", 1411, "bezstratový, bez kompresie"], ["FLAC", 850, "bezstratová kompresia"], ["MP3", null, "stratová kompresia"], ["OGG", null, "stratová kompresia"]], KB = [64, 128, 192, 320];
  SIMS.zvukfmt = {
    name: "Zvukové formáty a dátový tok", ic: "🎧",
    intro: "Pieseň dlhá <b>3 minúty</b> sa dá uložiť rôzne. <b>WAV</b> je bez kompresie, <b>FLAC</b> komprimuje bezstratovo, <b>MP3</b> a <b>OGG</b> stratovo. Pri stratových formátoch volíš <b>dátový tok</b> v kbit/s – viac = lepší zvuk aj väčší súbor.",
    init: () => ({ f: 0, k: 1 }),
    act(st, a, v) { if (a === "f") st.f = +v; if (a === "k") st.k = +v; },
    kbps: st => AF[st.f][1] || KB[st.k],
    view(st, tid) { const k = this.kbps(st), B = k * 1000 / 8 * 180, q = AF[st.f][1] ? 5 : [2, 3, 4, 5][st.k];
      return `${row("Formát:", AF.map((x, i) => chip(tid, "f", i, x[0], st.f === i)).join(""))}
        ${AF[st.f][1] ? "" : row("Dátový tok:", KB.map((x, i) => chip(tid, "k", i, x + " kbit/s", st.k === i)).join(""))}
        <div class="sx-reads">${read("typ", AF[st.f][2])}${read("dátový tok", nf(k) + " kbit/s")}${read("veľkosť 3 min", sizeTxt(B), { big: 1 })}${read("kvalita", "★".repeat(q) + "☆".repeat(5 - q))}</div>
        <div class="sx-bar"><i style="width:${Math.min(100, B / (1411000 / 8 * 180) * 100)}%"></i></div><p class="sx-note">Pruh = veľkosť v porovnaní s WAV.</p>`; },
    snap(st) { const k = this.kbps(st); return { f: AF[st.f][0], k, B: k * 1000 / 8 * 180 }; },
    desc: s => `${s.f} ${s.k} kbit/s → ${sizeTxt(s.B)}`,
    goals: {
      a: [{ k: "snap", t: "Ulož pieseň <b>bezstratovo</b>, ale <b>menšiu</b> ako WAV.", ok: s => s.f === "FLAC", sol: "FLAC" },
          { k: "snap", t: "Ulož pieseň do <b>MP3</b> tak, aby mala <b>menej ako 3 MB</b> a čo najlepší zvuk.", ok: s => s.f === "MP3" && s.k === 128, sol: "MP3 128 kbit/s ≈ 2,7 MB (192 kbit/s by malo 4,1 MB)" },
          { k: "pick", t: "Ktorý formát je <b>stratový</b>?", o: ["MP3", "WAV", "FLAC", "všetky"], a: 0, sol: "MP3 (aj OGG) – zahadzuje zvuky, ktoré ucho ťažko počuje" }],
      b: [{ k: "snap", t: "Ulož pieseň do <b>najmenšieho</b> možného súboru.", ok: s => (s.f === "MP3" || s.f === "OGG") && s.k === 64, sol: "MP3 alebo OGG s 64 kbit/s" },
          { k: "snap", t: "Ulož pieseň <b>bez akejkoľvek kompresie</b>.", ok: s => s.f === "WAV", sol: "WAV" },
          { k: "pick", t: "Čo znamená dátový tok <b>128 kbit/s</b>?", o: ["Každá sekunda zvuku zaberá 128 kilobitov", "Pieseň má 128 kB", "Zvuk má 128 vzoriek", "Pieseň trvá 128 sekúnd"], a: 0, sol: "128 kbit na 1 sekundu (16 kB/s)" }]
    },
    memo: ["<b>Bezstratové</b>: WAV (bez kompresie), FLAC. <b>Stratové</b>: MP3, OGG, AAC.", "Veľkosť = <b>dátový tok × čas ÷ 8</b>."],
    vedel: "MP3 vyvinuli v Nemecku. Ako testovaciu nahrávku používali pieseň Tom's Diner od Suzanne Vega."
  };

  const FPS = [5, 12, 25, 60], VRES = [[640, 480, "SD"], [1280, 720, "HD"], [1920, 1080, "Full HD"], [3840, 2160, "4K"]];
  SIMS.video = {
    name: "Snímky za sekundu a veľkosť videa", ic: "🎞️",
    intro: "Video je rýchly sled obrázkov – <b>snímok</b>. <b>FPS</b> (snímky za sekundu) určuje plynulosť pohybu. Každá snímka je bitmapa, preto video <b>bez kompresie</b> zaberá obrovské množstvo miesta.",
    init: () => ({ f: 2, r: 2 }),
    act(st, a, v) { if (a === "f") st.f = +v; if (a === "r") st.r = +v; },
    mbs: st => VRES[st.r][0] * VRES[st.r][1] * 3 * FPS[st.f] / 1048576,
    view(st, tid) { const m = this.mbs(st);
      return `<canvas width="440" height="120" class="sx-cv wide" data-simdraw="${tid}"></canvas>
        ${row("Snímky za sekundu:", FPS.map((x, i) => chip(tid, "f", i, x + " fps", st.f === i)).join(""))}
        ${row("Rozlíšenie:", VRES.map((x, i) => chip(tid, "r", i, `${x[2]} (${x[0]} × ${x[1]})`, st.r === i)).join(""))}
        <div class="sx-reads">${read("1 snímka", sizeTxt(VRES[st.r][0] * VRES[st.r][1] * 3))}${read("1 sekunda bez kompresie", sizeTxt(m * 1048576), { big: 1 })}${read("1 minúta", sizeTxt(m * 1048576 * 60))}</div>`; },
    draw(cv, st) { const fps = FPS[st.f], x = cv.getContext("2d"); let t0 = performance.now(), last = -1;
      const loop = now => { if (!cv.isConnected) return; const t = (now - t0) / 1000, fr = Math.floor(t * fps); if (fr !== last) { last = fr; const tt = fr / fps, px = 30 + (Math.sin(tt * 2.4) * .5 + .5) * 380, py = 95 - Math.abs(Math.sin(tt * 4.8)) * 70;
        x.fillStyle = "#EEF3FF"; x.fillRect(0, 0, 440, 120); x.fillStyle = "#4CAF50"; x.fillRect(0, 108, 440, 12); x.fillStyle = "#F2A516"; x.beginPath(); x.arc(px, py, 13, 0, 7); x.fill(); x.fillStyle = "#16213A"; x.font = "bold 12px Arial"; x.fillText(fps + " snímok za sekundu", 8, 16); }
        requestAnimationFrame(loop); }; requestAnimationFrame(loop); },
    snap(st) { return { f: FPS[st.f], r: VRES[st.r][2], m: Math.round(this.mbs(st)) }; },
    desc: s => `${s.r}, ${s.f} fps → ${nf(s.m)} MB/s`,
    goals: {
      a: [{ k: "snap", t: "Nastav video <b>Full HD</b> s <b>25 snímkami za sekundu</b>.", ok: s => s.r === "Full HD" && s.f === 25, sol: "Full HD, 25 fps ≈ 148 MB každú sekundu bez kompresie" },
          { k: "snap", t: "Nastav video, ktoré by bez kompresie zaberalo <b>viac ako 1 GB za sekundu</b>.", ok: s => s.m > 1024, sol: "4K pri 60 fps ≈ 1,4 GB/s" },
          { k: "pick", t: "Od koľkých snímok za sekundu vnímame pohyb ako <b>plynulý</b>?", o: ["asi od 24 – 25", "od 5", "až od 60", "od 1"], a: 0, sol: "film má 24 fps, televízia 25 fps" }],
      b: [{ k: "snap", t: "Nastav <b>trhaný</b> pohyb ako v starom kreslenom filme: najmenej snímok, HD.", ok: s => s.f === 5 && s.r === "HD", sol: "5 fps, HD" },
          { k: "snap", t: "Nastav video <b>4K</b> s <b>25</b> snímkami a pozri sa, koľko zaberá.", ok: s => s.r === "4K" && s.f === 25, sol: "asi 593 MB každú sekundu – bez kodeku by sa video nedalo uložiť" },
          { k: "pick", t: "Prečo sa video vždy komprimuje <b>kodekom</b> (napr. H.264)?", o: ["Bez kompresie by zaberalo stovky MB za sekundu", "Aby malo viac snímok", "Aby bolo farebné", "Kvôli zvuku"], a: 0, sol: "nekomprimované video je obrovské" }]
    },
    memo: ["<b>FPS</b> = snímky za sekundu, plynulý pohyb od asi <b>24 – 25 fps</b>.", "Nekomprimované video = šírka × výška × 3 B × fps každú sekundu."],
    vedel: "Kodek H.264 zmenší video asi 100-krát. Ukladá celé len niektoré snímky, pri ostatných iba to, čo sa zmenilo."
  };

  /* ======================= KOMPRIMÁCIA A BEZPEČNOSŤ ======================= */
  const GW = 12, GH = 8;
  const runs = g => { let n = 0; for (let y = 0; y < GH; y++) { let c = -1; for (let x = 0; x < GW; x++) { if (g[y * GW + x] !== c) { n++; c = g[y * GW + x]; } } } return n; };
  SIMS.rle = {
    name: "Komprimácia RLE", ic: "🧱",
    intro: "<b>RLE</b> (Run Length Encoding) nezapisuje každý pixel, ale <b>koľko rovnakých pixelov ide za sebou</b>: namiesto ⬜⬜⬜⬜⬛⬛ zapíše 4⬜ 2⬛. Kresli klikaním na pixely a sleduj, koľko čísel treba uložiť (každá dvojica = 2 údaje). Obrázok má 96 pixelov.",
    init: () => ({ g: Array(GW * GH).fill(0) }),
    act(st, a, v) { if (a === "p") st.g[+v] = st.g[+v] ? 0 : 1; if (a === "row") { const y = +v, on = st.g.slice(y * GW, y * GW + GW).some(x => !x); for (let x = 0; x < GW; x++) st.g[y * GW + x] = on ? 1 : 0; } if (a === "clr") st.g = Array(GW * GH).fill(0); if (a === "inv") st.g = st.g.map(x => 1 - x); },
    view(st, tid) { const L = locked(tid), r = runs(st.g), lines = [];
      for (let y = 0; y < GH; y++) { const p = []; let c = st.g[y * GW], n = 0; for (let x = 0; x < GW; x++) { if (st.g[y * GW + x] === c) n++; else { p.push(n + (c ? "⬛" : "⬜")); c = st.g[y * GW + x]; n = 1; } } p.push(n + (c ? "⬛" : "⬜")); lines.push(p.join(" ")); }
      return `<div class="sx-split"><div class="sx-grid" style="grid-template-columns:repeat(${GW},1fr) auto">${[...Array(GH).keys()].map(y => [...Array(GW).keys()].map(x => `<button type="button" class="${st.g[y * GW + x] ? "on" : ""}" data-sx="${tid}|p|${y * GW + x}"${L ? " disabled" : ""}></button>`).join("") + `<button type="button" class="rowb" data-sx="${tid}|row|${y}"${L ? " disabled" : ""} title="celý riadok">◀</button>`).join("")}</div>
        <div class="sx-rle mono">${lines.map((l, i) => `<div><small>${i + 1}.</small> ${l}</div>`).join("")}</div></div>
        <div class="sx-reads">${read("pôvodne", "96 pixelov")}${read("dvojíc RLE", r)}${read("údajov po RLE", r * 2, { big: 1, cls: r * 2 > 96 ? "bad" : "" })}${read("pomer", Math.round(r * 2 / 96 * 100) + " %")}</div>
        <div class="sx-act">${btn(tid, "clr", 1, "↺ Vymazať", { cls: "mini" })}${btn(tid, "inv", 1, "◐ Invertovať", { cls: "mini" })}</div>`; },
    snap: st => ({ r: runs(st.g), black: st.g.filter(Boolean).length }),
    desc: s => `${s.r} dvojíc = ${s.r * 2} údajov (${s.black} čiernych pixelov)`,
    goals: {
      a: [{ k: "snap", t: "Nakresli obrázok aspoň s <b>20 čiernymi</b> pixelmi, ktorý RLE uloží do <b>menej ako 20 dvojíc</b>.", ok: s => s.black >= 20 && s.r < 20, sol: "napr. vyplnené celé riadky alebo veľký obdĺžnik" },
          { k: "snap", t: "Nakresli obrázok, pri ktorom RLE <b>nepomôže</b> – údajov bude <b>viac ako 96</b>.", ok: s => s.r * 2 > 96, sol: "šachovnica – farba sa mení pri každom pixeli" },
          { k: "pick", t: "Prečo RLE dobre komprimuje <b>kresby</b>, ale zle <b>fotky</b>?", o: ["Na fotkách sa farby menia takmer pri každom pixeli", "Fotky majú menej pixelov", "RLE pozná len čiernu farbu", "Fotky sú vždy JPEG"], a: 0, sol: "RLE potrebuje dlhé úseky rovnakej farby" }],
      b: [{ k: "snap", t: "Nakresli obrázok, ktorý sa uloží do <b>presne 8 dvojíc</b> a má aspoň jeden čierny pixel.", ok: s => s.r === 8 && s.black > 0, sol: "každý riadok jednofarebný, napr. niekoľko celých čiernych riadkov" },
          { k: "snap", t: "Nakresli obrázok, ktorý má po RLE <b>aspoň 60 údajov</b>.", ok: s => s.r * 2 >= 60, sol: "veľa striedajúcich sa pixelov" },
          { k: "pick", t: "RLE je kompresia…", o: ["bezstratová – obrázok sa obnoví presne", "stratová – zahodí detaily", "ktorá funguje len na zvuk", "ktorá vždy zmenší súbor"], a: 0, sol: "bezstratová" }]
    },
    memo: ["<b>RLE</b> ukladá dvojice <b>počet + hodnota</b>, je bezstratová.", "Pomáha pri veľkých plochách jednej farby, pri šachovnici súbor zväčší."],
    vedel: "RLE používali staré faxy: na papieri je hlavne biela, takže sa ukladali len dĺžky bielych a čiernych úsekov."
  };

  const REF = "①②③";
  const ZT = [{ t: "Pieseň", w: "SLNIECKO SVIETI SLNIECKO HREJE SLNIECKO SVIETI NAD NAMI SLNIECKO HREJE NAD NAMI", d: ["SLNIECKO", "SVIETI", "HREJE", "NAD", "NAMI"] }, { t: "Náhodné písmená", w: "QX BZ KR WT PL MF VN JD HC GS TY RO", d: ["QX", "BZ", "KR", "WT"] }];
  SIMS.zip = {
    name: "Slovníková komprimácia (ako ZIP)", ic: "📚",
    intro: "Komprimačné programy (ZIP, 7z) hľadajú <b>opakujúce sa časti</b>. Opakované slovo zapíšu do <b>slovníka</b> a v texte ho nahradia značkou, ktorá zaberá <b>1 znak</b> (①, ②, ③). Každé slovo v slovníku tiež zaberá miesto. Vyber do slovníka najviac 3 slová.",
    init: () => ({ t: 0, d: [] }),
    act(st, a, v) { if (a === "t") { st.t = +v; st.d = []; } if (a === "w") st.d = st.d.includes(v) ? st.d.filter(x => x !== v) : st.d.length < 3 ? st.d.concat(v) : st.d; },
    calc(st) { const T = ZT[st.t]; let words = T.w.split(" "); const out = words.map(w => { const i = st.d.indexOf(w); return i >= 0 ? REF[i] : w; }); const size = out.join(" ").length + st.d.reduce((s, w) => s + w.length + 1, 0); return { out, size, orig: T.w.length }; },
    view(st, tid) { const T = ZT[st.t], c = this.calc(st);
      return `${row("Text:", ZT.map((x, i) => chip(tid, "t", i, x.t, st.t === i)).join(""))}
        <div class="sx-addr">${c.out.map(w => REF.includes(w) ? `<b class="sx-ref">${w}</b>` : esc(w)).join(" ")}</div>
        ${row("Do slovníka:", T.d.map(w => chip(tid, "w", w, (st.d.includes(w) ? REF[st.d.indexOf(w)] + " = " : "") + w, st.d.includes(w))).join(""))}
        <div class="sx-reads">${read("pôvodne", c.orig + " znakov")}${read("slovník", st.d.reduce((s, w) => s + w.length + 1, 0) + " znakov")}${read("po komprimácii", c.size + " znakov", { big: 1, cls: c.size > c.orig ? "bad" : "" })}${read("ušetrené", Math.round((1 - c.size / c.orig) * 100) + " %")}</div>`; },
    best(t) { const T = ZT[t], st = { t, d: [] }; let b = 1e9; const W = T.d; const rec = (i, d) => { if (d.length <= 3) { st.d = d; b = Math.min(b, this.calc(st).size); } if (i >= W.length || d.length === 3) return; for (let j = i; j < W.length; j++) rec(j + 1, d.concat(W[j])); }; rec(0, []); return b; },
    snap(st) { const c = this.calc(st); return { t: st.t, d: st.d.slice(), size: c.size, orig: c.orig, best: this.best(st.t) }; },
    desc: s => `${ZT[s.t].t}: slovník ${s.d.join(", ") || "prázdny"} → ${s.size} z ${s.orig} znakov`,
    goals: {
      a: [{ k: "snap", t: "Text piesne skomprimuj na <b>čo najmenšiu</b> veľkosť.", ok: s => s.t === 0 && s.size === s.best, sol: "do slovníka SLNIECKO, SVIETI a HREJE – dlhé slová, ktoré sa opakujú" },
          { k: "snap", t: "Pri <b>náhodných písmenách</b> vyber slovo do slovníka a pozri sa, čo sa stane s veľkosťou.", ok: s => s.t === 1 && s.d.length > 0 && s.size > s.orig, sol: "súbor sa zväčší – nič sa neopakuje" },
          { k: "pick", t: "Prečo sa už zabalený súbor ZIP ďalším zabalením <b>nezmenší</b>?", o: ["Opakovania už sú odstránené, nie je čo nahrádzať", "ZIP sa nedá zabaliť", "Súbor je zamknutý heslom", "ZIP je stratový"], a: 0, sol: "skomprimované dáta pôsobia ako náhodné" }],
      b: [{ k: "snap", t: "Pri texte piesne vyber do slovníka <b>iba 1 slovo</b>, ktoré ušetrí najviac.", ok: s => s.t === 0 && s.d.length === 1 && s.d[0] === "SLNIECKO", sol: "SLNIECKO – dlhé a opakuje sa 4-krát" },
          { k: "snap", t: "Text piesne skomprimuj na <b>čo najmenšiu</b> veľkosť (3 slová).", ok: s => s.t === 0 && s.size === s.best, sol: "SLNIECKO, SVIETI a HREJE" },
          { k: "pick", t: "Komprimácia ZIP je…", o: ["bezstratová – po rozbalení je súbor úplne rovnaký", "stratová ako JPEG", "šifrovanie", "zmena formátu súboru"], a: 0, sol: "bezstratová" }]
    },
    memo: ["Bezstratová komprimácia nahrádza <b>opakovania</b> odkazmi do slovníka.", "Náhodné alebo už skomprimované dáta sa <b>nezmenšia</b>."],
    vedel: "Text v slovenčine sa ZIP-om zmenší asi na tretinu. Video či JPEG sa nezmenší takmer vôbec – už sú skomprimované."
  };

  const PCS = [["pes", "slovo"], ["mačka", "slovo"], ["slnko", "slovo"], ["Bratislava", "slovo"], ["1", "číslo"], ["2024", "číslo"], ["7", "číslo"], ["!", "znak"], ["#", "znak"], ["%", "znak"], ["Q", "veľké"], ["Z", "veľké"]];
  const GRP = [/[a-zč]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9č]/];
  const crack = pw => { let n = 0; if (GRP[0].test(pw)) n += 26; if (GRP[1].test(pw)) n += 26; if (GRP[2].test(pw)) n += 10; if (GRP[3].test(pw)) n += 33; const comb = Math.pow(n || 1, pw.length); const dict = /^(pes|mačka|slnko|Bratislava)?(1|7|2024)?$/.test(pw) && pw.length > 0; return dict ? Math.min(comb, 1e6) / 1e10 : comb / 1e10 / 2; };
  const tTxt = s => s < 1 ? "menej ako 1 sekundu" : s < 60 ? nf(s) + " s" : s < 3600 ? nf(s / 60) + " min" : s < 86400 ? nf(s / 3600) + " h" : s < 31536000 ? nf(s / 86400) + " dní" : s < 31536000 * 1e6 ? nf(s / 31536000) + " rokov" : "viac ako milión rokov";
  SIMS.heslo = {
    name: "Ako dlho vydrží heslo", ic: "🔑",
    intro: "Útočník skúša heslá počítačom – <b>10 miliárd pokusov za sekundu</b>. Najprv skúsi bežné slová (slovník), potom všetky kombinácie. Poskladaj heslo z dielikov a sleduj, ako dlho by vydržalo.",
    init: () => ({ p: [] }),
    act(st, a, v) { if (a === "add" && st.p.join("").length < 20) st.p.push(+v); if (a === "del") st.p.pop(); if (a === "clr") st.p = []; },
    view(st, tid) { const pw = st.p.map(i => PCS[i][0]).join(""), s = crack(pw), lv = !pw ? 0 : s < 1 ? 1 : s < 86400 ? 2 : s < 31536000 * 100 ? 3 : 4;
      return `<div class="sx-addr big mono">${pw ? esc(pw) : "<i>poskladaj heslo…</i>"}</div>
        <div class="sx-keys">${PCS.map((x, i) => chip(tid, "add", i, `${esc(x[0])}<small>${x[1]}</small>`, false, { cls: "key" })).join("")}${btn(tid, "del", 1, "⌫", { cls: "mini" })}${btn(tid, "clr", 1, "↺", { cls: "mini" })}</div>
        <div class="sx-bar lv${lv}"><i style="width:${lv * 25}%"></i></div>
        <div class="sx-reads">${read("dĺžka", [...pw].length + " znakov")}${read("druhy znakov", ["malé", "veľké", "čísla", "symboly"].filter((_, k) => GRP[k].test(pw)).join(", ") || "—")}${read("prelomenie", pw ? tTxt(s) : "—", { big: 1, cls: lv && lv < 3 ? "bad" : "" })}</div>`; },
    snap: st => { const pw = st.p.map(i => PCS[i][0]).join(""); return { pw, n: [...pw].length, s: crack(pw) }; },
    desc: s => `„${esc(s.pw)}“ – ${tTxt(s.s)}`,
    goals: {
      a: [{ k: "snap", t: "Poskladaj heslo, ktoré útočník prelomí za <b>menej ako 1 sekundu</b>.", ok: s => s.n > 0 && s.s < 1, sol: "napr. mačka1 – slovo zo slovníka a číslo" },
          { k: "snap", t: "Poskladaj heslo, ktoré vydrží <b>viac ako 1 000 rokov</b> a má <b>najviac 12 znakov</b>.", ok: s => s.n <= 12 && s.s > 31536000 * 1000, sol: "zmiešaj malé a veľké písmená, čísla a symboly, napr. Qslnko#2024 (11 znakov)" },
          { k: "pick", t: "Čo najviac zvýši silu hesla?", o: ["Väčšia dĺžka a rôzne druhy znakov", "Meno domáceho zvieraťa", "Dátum narodenia", "To isté heslo všade"], a: 0, sol: "dĺžka + rôzne druhy znakov" }],
      b: [{ k: "snap", t: "Poskladaj heslo dlhé aspoň <b>10 znakov</b>, ktoré je aj tak <b>slabé</b> (menej ako 1 sekunda).", ok: s => s.n >= 10 && s.s < 1, sol: "Bratislava – bežné slovo je v slovníku" },
          { k: "snap", t: "Poskladaj heslo, ktoré vydrží <b>viac ako milión rokov</b>.", ok: s => s.s > 31536000 * 1e6, sol: "dlhé heslo so všetkými druhmi znakov" },
          { k: "pick", t: "Prečo je <b>Bratislava</b> slabé heslo, hoci má 10 znakov?", o: ["Je to bežné slovo a útočník ho skúsi medzi prvými", "Je príliš krátke", "Obsahuje veľké písmeno", "Nemá diakritiku"], a: 0, sol: "slovníkový útok" }]
    },
    memo: ["Silné heslo je <b>dlhé</b> a má <b>malé aj veľké písmená, čísla a symboly</b>.", "Bežné slová a mená útočník skúša ako prvé (<b>slovníkový útok</b>)."],
    vedel: "Najčastejšie heslo na svete je už roky „123456“. Prelomí sa okamžite."
  };

  const PROT = [["upd", "🔄 aktualizácie"], ["av", "🛡️ antivírus"], ["pw", "🔑 silné heslo"], ["mfa", "📱 dvojfaktorové overenie"], ["bak", "💾 záloha"]];
  const ATT = [["phish", "🎣 phishing – ukradne heslo"], ["ransom", "🔒 ransomvér – zašifruje súbory"], ["brute", "🔨 hádanie hesla"], ["bug", "🐞 chyba v starom programe"]];
  function attack(p, a) { const on = k => p.includes(k);
    if (a === "phish") return on("mfa") ? ["ok", "Útočník má heslo, ale bez kódu z tvojho mobilu sa neprihlási."] : ["bad", "Útočník sa s ukradnutým heslom prihlásil do tvojho účtu."];
    if (a === "brute") return on("pw") || on("mfa") ? ["ok", on("pw") ? "Silné heslo by hádal miliardy rokov." : "Heslo uhádol, ale chýba mu kód z mobilu."] : ["bad", "Slabé heslo uhádol za pár sekúnd."];
    if (a === "bug") return on("upd") ? ["ok", "Chyba bola opravená aktualizáciou, útok nefunguje."] : on("av") ? ["part", "Antivírus útok zachytil, ale chyba v programe zostáva."] : ["bad", "Útočník cez chybu ovládol počítač."];
    return on("av") ? ["ok", "Antivírus ransomvér zastavil."] : on("bak") ? ["part", "Súbory sú zašifrované, ale obnovíš ich zo zálohy."] : ["bad", "Súbory sú zašifrované a útočník chce výkupné."]; }
  SIMS.utok = {
    name: "Útoky a ochrana", ic: "🛡️",
    intro: "Zapni ochrany počítača a účtu, vyber útok a sleduj, či sa ubrániš. Každá ochrana pomáha proti inému útoku – žiadna nie je všemocná.",
    init: () => ({ p: [], a: 0, r: null }),
    act(st, a, v) { if (a === "p") st.p = st.p.includes(v) ? st.p.filter(x => x !== v) : st.p.concat(v); if (a === "a") st.a = +v; if (a === "go") { const [res, t] = attack(st.p, ATT[st.a][0]); st.r = { p: st.p.slice().sort(), a: ATT[st.a][0], res, t }; } else st.r = null; },
    view(st, tid) { const r = st.r;
      return `${row("Ochrany:", PROT.map(x => chip(tid, "p", x[0], x[1], st.p.includes(x[0]))).join(""))}
        ${row("Útok:", ATT.map((x, i) => chip(tid, "a", i, x[1], st.a === i)).join(""))}
        <div class="sx-act">${btn(tid, "go", 1, "⚔️ Spustiť útok", { cls: "go" })}</div>
        ${r ? `<div class="sx-out ${r.res === "ok" ? "ok" : r.res === "part" ? "warn" : "bad"}">${r.res === "ok" ? "✅ Ubránil si sa." : r.res === "part" ? "⚠️ Čiastočne." : "❌ Útok sa podaril."} ${r.t}</div>` : ""}`; },
    snap: st => st.r ? Object.assign({}, st.r, { p: st.r.p.slice() }) : null,
    desc: s => s ? `${ATT.find(x => x[0] === s.a)[1].split(" – ")[0]} | ochrany: ${s.p.map(k => PROT.find(x => x[0] === k)[1].split(" ")[1]).join(", ") || "žiadne"} → ${s.res === "ok" ? "ubránil" : s.res === "part" ? "čiastočne" : "útok sa podaril"}` : "",
    need: "Najprv spusti útok.",
    goals: {
      a: [{ k: "snap", t: "Útok <b>phishing</b> ti ukradol heslo. Zapni <b>iba jednu</b> ochranu, ktorá ťa aj tak ubráni.", ok: s => s.a === "phish" && s.res === "ok" && s.p.length === 1, sol: "dvojfaktorové overenie" },
          { k: "snap", t: "<b>Ransomvér</b> prešiel antivírusom (antivírus vypni). Zapni ochranu, vďaka ktorej o súbory neprídeš.", ok: s => s.a === "ransom" && !s.p.includes("av") && s.res === "part", sol: "záloha" },
          { k: "pick", t: "Čo opravujú <b>aktualizácie</b>?", o: ["Bezpečnostné chyby v programoch", "Slabé heslá", "Ukradnuté súbory", "Pomalý internet"], a: 0, sol: "chyby, cez ktoré útočníci prenikajú" }],
      b: [{ k: "snap", t: "Ubráň sa útoku <b>chybou v starom programe</b> tak, aby chyba úplne zmizla.", ok: s => s.a === "bug" && s.res === "ok", sol: "aktualizácie" },
          { k: "snap", t: "Ubráň sa <b>hádaniu hesla</b> bez dvojfaktorového overenia.", ok: s => s.a === "brute" && s.res === "ok" && !s.p.includes("mfa"), sol: "silné heslo" },
          { k: "pick", t: "Ktorá ochrana pomôže, keď <b>niečo pokazíš sám</b> (zmažeš súbory)?", o: ["záloha", "antivírus", "dvojfaktorové overenie", "silné heslo"], a: 0, sol: "záloha" }]
    },
    memo: ["<b>2FA</b> chráni účet aj pri ukradnutom hesle, <b>aktualizácie</b> opravujú chyby.", "<b>Záloha</b> je posledná záchrana pri ransomvéri aj pri vlastnej chybe."],
    vedel: "Pravidlo zálohovania 3-2-1: 3 kópie, na 2 rôznych médiách, 1 mimo domu."
  };

  /* ======================= JADRO: úlohy v DÚ ======================= */
  function goalHTML(tid) { const spec = SIMS[TID[tid]], B = box(tid), GL = spec.goals[VAR[tid]] || spec.goals.a, L = locked(tid);
    return `<div class="sx-goals">${GL.map((g, i) => { const v = B.g[i], R = v != null, ok = R && (g.k === "pick" ? v === g.a : !!g.ok(v));
      let body;
      if (g.k === "pick") { if (!B.o[i]) B.o[i] = shuffle(g.o.map((_, k) => k)); body = `<div class="sx-opts">${B.o[i].map(k => `<button type="button" class="sx-chip${v === k ? " on" : ""}${R && v === k && k === g.a ? " right" : ""}${R && v === k && k !== g.a ? " wrong" : ""}" data-sx="${tid}|_pick|${i}:${k}"${L ? " disabled" : ""}>${g.o[k]}</button>`).join("")}</div>`; }
      else { const s = spec.snap(B.st); body = `<div class="sx-gsave">${L ? "" : `<button type="button" class="sx-btn rec" data-sx="${tid}|_snap|${i}"${s ? "" : " disabled"}>📌 Zapísať aktuálny stav</button>`}<span class="sx-saved">${v != null ? "zapísané: <b>" + spec.desc(v) + "</b>" : s ? "<i>zatiaľ nezapísané</i>" : "<i>" + (spec.need || "") + "</i>"}</span></div>`; }
      return `<div class="sx-goal${R ? (ok ? " ok" : " bad") : ""}"><div class="sx-gt"><span class="sx-gn">${R ? (ok ? "✔" : "✖") : i + 1}</span><span>${g.t}</span></div>${body}${R && !ok ? `<details class="sx-hint"><summary>💡 Nápoveda</summary>${g.sol}</details>` : ""}</div>`; }).join("")}</div>`; }
  function taskHTML(tid) { const spec = SIMS[TID[tid]], B = box(tid);
    return `<div class="sx-sim"><p class="ins">${spec.intro}</p><div class="sx-panel" data-simtid="${tid}">${spec.view(B.st, tid)}</div>
      <p class="ins"><b>Výzvy:</b> nastav simulátor a klikni na <b>📌 Zapísať aktuálny stav</b>, alebo vyber odpoveď – hneď uvidíš, či si to trafil. Skúšať môžeš koľkokrát chceš. <b>Nič sa nehodnotí</b>, je to bonus. 🎯</p>
      ${goalHTML(tid)}</div>`; }
  const solved = tid => score(tid);
  let IDS = [];
  function simsHTML() { const tot = IDS.length * 3, got = IDS.reduce((a, t) => a + solved(t), 0);
    return IDS.map((id, j) => { const sp = SIMS[TID[id]]; return `<h3 class="sx-h3">${sp.ic} Simulátor ${j + 1}: ${sp.name} <span class="sx-bonus">bonus · bez bodov</span></h3><div class="task">${taskHTML(id)}</div>`; }).join("")
      + `<div class="sx-sum${got === tot ? " all" : ""}">${got === tot ? "🏅 Paráda! Splnil si všetky výzvy" : "🎯 Splnené výzvy"}: <b>${got} / ${tot}</b>${got === tot ? "" : " – simulátor je dobrovoľný, pokračovať môžeš kedykoľvek."}</div>`; }
  function score(tid) { const spec = SIMS[TID[tid]], B = box(tid), GL = spec.goals[VAR[tid]] || spec.goals.a; return GL.filter((g, i) => { const v = B.g[i]; return v != null && (g.k === "pick" ? v === g.a : !!g.ok(v)); }).length; }
  let TASKS_REF = {}, CFG = null;

  document.addEventListener("click", e => { const el = e.target.closest("[data-sx]"); if (!el || el.disabled) return; const [tid, a, v] = el.dataset.sx.split("|"); if (!TID[tid]) return; e.preventDefault(); e.stopPropagation();
    const spec = SIMS[TID[tid]], B = box(tid), free = a === "play";
    if (locked(tid) && !free) return;
    let rerender = true;
    if (a === "_snap") { const s = spec.snap(B.st); if (!s) return; B.g[+v] = JSON.parse(JSON.stringify(s)); }
    else if (a === "_pick") { const [i, k] = v.split(":").map(Number); B.g[i] = k; }
    else rerender = spec.act(B.st, a, v) !== false;
    if (!rerender) return; try { save(); } catch (er) {} try { render(false); } catch (er) {} }, true);

  /* kreslenie plátien po každom prekreslení */
  let pend = false; const drawAll = () => { pend = false; document.querySelectorAll("canvas[data-simdraw]:not([data-drawn])").forEach(cv => { cv.dataset.drawn = 1; const tid = cv.dataset.simdraw, spec = SIMS[TID[tid]]; if (spec && spec.draw) try { spec.draw(cv, box(tid).st, tid); } catch (e) {} }); };
  new MutationObserver(() => { if (!pend) { pend = true; requestAnimationFrame(drawAll); } }).observe(document.documentElement, { childList: true, subtree: true });

  const SIMDU = window.SIMDU = {
    SIMS, H,
    locked: tid => locked(tid),
    fire(tid, a, v) { if (!TID[tid] || locked(tid)) return false; const spec = SIMS[TID[tid]], B = box(tid); const r = spec.act(B.st, a, v); if (r === false) return false; try { save(); } catch (e) {} if (r === true) { try { render(false); } catch (e) {} } return r; },
    state: tid => (G() && G().sim) ? G().sim[tid] : null,
    install(STEPS, STEP_TASKS, TASKS, THEORY, cfg) {
      CFG = cfg; TASKS_REF = TASKS; IDS = [];
      cfg.sims.forEach(([key, v]) => { const tid = "sim_" + key; TID[tid] = key; VAR[tid] = v || "a"; IDS.push(tid); });
      const i = STEPS.findIndex(s => s.id === "vysledok");
      STEPS.splice(i < 0 ? STEPS.length : i, 0, { id: "sim", title: "Bonus: simulátor", ic: "🧪", min: cfg.min || 6, col: "linear-gradient(120deg,#0F766E,#14B8A6)" });
      STEP_TASKS.sim = [];   /* bonus – do bodov, počtu úloh ani do kontroly „všetko vyplnené“ sa nepočíta */
      THEORY.sim = cfg.sims.reduce((a, [k]) => a.concat(SIMS[k].memo || []), []);
      const n = IDS.length, txt = `<p>Teraz si vyskúšaš, ako to funguje naozaj. Čakajú ťa <b>${n} ${n === 1 ? "simulátor" : n < 5 ? "simulátory" : "simulátorov"}</b>. Najprv sa so simulátorom pohraj, meň nastavenia a pozoruj, čo sa stane. Potom skús splniť <b>výzvy</b>.</p>
        <p>Táto zastávka je <b>bonus – nič sa nehodnotí</b> a nemusíš ju robiť. Domácu úlohu môžeš odovzdať aj bez nej. 😉</p>${cfg.sims.map(([k]) => `<p><b>${SIMS[k].ic} ${SIMS[k].name}</b></p>`).join("")}`;
      const vedel = SIMS[cfg.sims[0][0]].vedel;
      const figs = `<figure class="tfig"><svg viewBox="0 0 440 ${n * 112}" role="img" aria-label="Simulátory">${cfg.sims.map(([k], j) => `<rect x="6" y="${6 + j * 112}" width="428" height="100" rx="16" fill="${j ? "#ECE5FC" : "#E3F4F8"}" stroke="${j ? "#6A3FD0" : "#0B6F8A"}" stroke-width="1.6"/><text x="64" y="${70 + j * 112}" text-anchor="middle" font-size="46">${SIMS[k].ic}</text><text x="120" y="${50 + j * 112}" font-size="16" font-weight="700" fill="#16213A">Simulátor ${j + 1}</text><text x="120" y="${74 + j * 112}" font-size="13" fill="#566381">${SIMS[k].name.length > 38 ? SIMS[k].name.slice(0, 37) + "…" : SIMS[k].name}</text>`).join("")}</svg><figcaption>Bonus · pokus – pozorovanie – záver</figcaption></figure>`;
      const sub = cfg.sub || "Bonus bez bodov: vyskúšaj si učivo naživo v simulátoroch.";
      const sayT = cfg.say || "Teraz je čas na pokusy! 🧪 Toto je bonus – nič sa nehodnotí, tak sa kľudne hraj a skúšaj.";
      SIMDU.view = function () { const cur = STEPS.findIndex(s => s.id === "sim");
        return banner(cur, sub) + say(sayT, "wow") + `<div class="theory tsplit"><div>${txt}${typeof VEDEL === "function" ? VEDEL(vedel) : ""}</div><div class="tfigs">${figs}</div></div>` + simsHTML() + nextBar(); };
      if (typeof DU !== "undefined" && DU && DU.views) DU.views.sim = { sub, say: sayT, mood: "wow", txt: txt + (typeof VEDEL === "function" ? VEDEL(vedel) : ""), get figs() { return figs + "</div></div>" + simsHTML() + "<div hidden><div>"; }, tasks: [] };
    },
    score: tid => score(tid)
  };
})();
/* ===== SIMULÁTORY – univerzálny nastavovací simulátor (ovládače → náhľad → výsledok) ===== */
(function () {
  "use strict";
  const { SIMS, H } = window.SIMDU, { esc, nf, chip, btn, row, read } = H;
  const val = (c, x) => c.t === "num" ? +x : x;
  function mk(spec) {
    return Object.assign({}, spec, {
      init() { const st = {}; spec.c.forEach(c => { st[c.k] = c.t === "grid" ? Array(c.w * c.h).fill(0) : c.def !== undefined ? c.def : c.t === "one" ? c.o[0][0] : c.t === "multi" ? [] : c.t === "num" ? c.min : c.t === "each" ? {} : []; }); return st; },
      act(st, a, v) { const c = spec.c.find(x => x.k === a); if (!c) return;
        if (c.t === "one") st[a] = v;
        else if (c.t === "multi") st[a] = st[a].includes(v) ? st[a].filter(x => x !== v) : (c.max && st[a].length >= c.max ? st[a] : st[a].concat(v));
        else if (c.t === "num") st[a] = Math.max(c.min, Math.min(c.max, st[a] + (+v)));
        else if (c.t === "each") { const [i, x] = v.split(":"); st[a][i] = x; }
        else if (c.t === "grid") { const b = +(st[c.b] || 1), i = +v; st[a][i] = st[a][i] === b ? 0 : b; }
        else if (c.t === "seq") { if (v === "_undo") st[a].pop(); else if (v === "_clr") st[a] = []; else if (!st[a].includes(v) || c.rep) { if (!c.max || st[a].length < c.max) st[a].push(v); } } },
      view(st, tid) { const R = spec.f(st);
        const ctl = spec.c.map(c => {
          if (c.t === "one") return row(c.l, c.o.map(o => chip(tid, c.k, o[0], o[1], st[c.k] === o[0])).join(""));
          if (c.t === "multi") return row(c.l, c.o.map(o => chip(tid, c.k, o[0], (st[c.k].includes(o[0]) ? "✔ " : "") + o[1], st[c.k].includes(o[0]))).join(""));
          if (c.t === "num") return row(c.l, `${btn(tid, c.k, -(c.s || 1), "−", { cls: "mini" })}<b class="sx-oct">${nf(st[c.k])}</b>${btn(tid, c.k, c.s || 1, "+", { cls: "mini" })}<span class="sx-unit">${c.u || ""}</span>`);
          if (c.t === "each") return `<div class="sx-each"><div class="sx-lab">${c.l}</div>${c.i.map(([id, l]) => `<div class="sx-ei"><span>${l}</span><div class="sx-ctl">${c.o.map(o => chip(tid, c.k, id + ":" + o[0], o[1], st[c.k][id] === o[0])).join("")}</div></div>`).join("")}</div>`;
          if (c.t === "grid") { const L = H.esc ? 0 : 0; return `<div class="sx-each"><div class="sx-lab">${c.l}</div><div class="sx-grid" style="grid-template-columns:repeat(${c.w},1fr);max-width:${c.w * 30}px">${st[c.k].map((x, i) => `<button type="button" data-sx="${tid}|${c.k}|${i}" style="background:${c.pal[x]}"></button>`).join("")}</div></div>`; }
          if (c.t === "seq") { const lab = x => (c.o.find(o => o[0] === x) || [x, x])[1];
            return `<div class="sx-each"><div class="sx-lab">${c.l}</div><div class="sx-seq">${st[c.k].length ? st[c.k].map((x, i) => `<span class="sx-pk">${i + 1}. ${lab(x)}</span>`).join("<span class='sx-arr'>→</span>") : "<i>zatiaľ nič – klikaj na kroky nižšie</i>"}</div>
              <div class="sx-ctl">${c.o.map(o => chip(tid, c.k, o[0], o[1], false, { cls: st[c.k].includes(o[0]) && !c.rep ? "used" : "" })).join("")}${btn(tid, c.k, "_undo", "⌫", { cls: "mini" })}${btn(tid, c.k, "_clr", "↺", { cls: "mini" })}</div></div>`; }
          return ""; }).join("");
        return (spec.an ? `<canvas class="sx-cv wide sx-an" data-simanim="${tid}" style="aspect-ratio:${spec.an.w}/${spec.an.h}"></canvas>` : "") + (spec.cv ? `<canvas width="${spec.cv[0]}" height="${spec.cv[1]}" class="sx-cv wide" data-simdraw="${tid}"></canvas>` : "") + (spec.top ? spec.top(st, R) : "") + ctl + (R.html && !(spec.an && !spec.an.html) ? `<div class="sx-prev">${R.html}</div>` : "") +
          (R.reads ? `<div class="sx-reads">${R.reads.map(r => read(r[0], r[1], { big: r[2], cls: r[3] ? "bad" : "" })).join("")}</div>` : "") +
          (R.out ? `<div class="sx-out ${R.out[0]}">${R.out[1]}</div>` : ""); },
      snap(st) { const o = JSON.parse(JSON.stringify(st)); return Object.assign(o, spec.f(st).v || {}); },
      desc: spec.d,
      goals: { a: spec.g }
    });
  }
  /* pomocníci na náhľady */
  const meter = (l, p, inv) => { p = Math.max(0, Math.min(100, Math.round(p))); const c = (inv ? 100 - p : p) >= 70 ? "#12805A" : (inv ? 100 - p : p) >= 40 ? "#F2A516" : "#C0392B"; return `<div class="sx-meter"><span>${l}</span><div><i style="width:${p}%;background:${c}"></i></div><b>${p} %</b></div>`; };
  const cards = L => `<div class="sx-cards">${L.map(x => `<div class="sx-card ${x.c || ""}"><span class="e">${x.e}</span><b>${x.t}</b>${x.s ? `<small>${x.s}</small>` : ""}</div>`).join("")}</div>`;
  const has = (a, x) => a.includes(x);
  const P = window.SIMDU.P = { mk, meter, cards, has };

  const add = (k, s) => { SIMS[k] = mk(s); };
  window.SIMDU.Q = (t, o, sol) => ({ k: "pick", t, o, a: 0, sol }); window.SIMDU.G = (t, ok, sol) => ({ k: "snap", t, ok, sol });

  /* ================= PRIMA 2.2 – účet a schránka ================= */
  add("registracia", { name: "Založ si e-mailový účet", ic: "📝",
    intro: "Vyplň registračný formulár ako na skutočnom portáli. Formulár ti hneď povie, čo je v poriadku a čo nie. Účet vznikne, až keď je všetko správne a potvrdíš kód z SMS.",
    c: [{ k: "meno", t: "one", l: "Používateľské meno:", o: [["jana", "jana"], ["jana.kovacova", "jana.kovacova"], ["janicka❤️", "janicka❤️"]] },
        { k: "heslo", t: "one", l: "Heslo:", o: [["123456", "123456"], ["jana2014", "jana2014"], ["Les#Slnko7Pes", "Les#Slnko7Pes"]] },
        { k: "obn", t: "multi", l: "Obnova účtu:", o: [["tel", "📱 telefón rodiča"], ["mail", "✉️ záložný e-mail"]] },
        { k: "kod", t: "one", l: "Kód z SMS:", o: [["nie", "nezadaný"], ["ano", "✔ zadaný"]] }],
    f(s) { const E = [], W = [];
      if (s.meno === "jana") E.push("Meno <b>jana</b> už niekto má."); if (s.meno === "janicka❤️") E.push("V mene nesmú byť emotikony.");
      if (s.heslo === "123456") E.push("Heslo 123456 je zakázané – je najčastejšie na svete."); if (s.heslo === "jana2014") W.push("Heslo obsahuje meno a rok – dá sa uhádnuť.");
      if (!s.obn.length) W.push("Bez obnovy účtu ho po zabudnutí hesla stratíš."); if (s.kod !== "ano") E.push("Chýba overovací kód z SMS.");
      const ok = !E.length; return { html: cards([{ e: E.some(x => /Meno|mene/.test(x)) ? "❌" : "✅", t: "meno", s: esc(s.meno) + "@posta.sk" }, { e: s.heslo === "123456" ? "❌" : s.heslo === "jana2014" ? "⚠️" : "✅", t: "heslo", s: s.heslo === "Les#Slnko7Pes" ? "silné" : "slabé" }, { e: s.obn.length ? "✅" : "⚠️", t: "obnova", s: s.obn.length + "× nastavená" }, { e: s.kod === "ano" ? "✅" : "❌", t: "overenie" }]),
        out: ok ? ["ok", `✅ Účet <b>${esc(s.meno)}@posta.sk</b> je založený.${W.length ? " Pozor: " + W.join(" ") : ""}`] : ["bad", "❌ " + E.join(" ")], v: { ok, strong: s.heslo === "Les#Slnko7Pes" } }; },
    d: s => `${esc(s.meno)}, heslo ${s.strong ? "silné" : "slabé"}, obnova ${s.obn.length}×, ${s.ok ? "účet založený" : "nezaložený"}`,
    g: [{ k: "snap", t: "Založ účet so <b>silným heslom</b>, ktorý sa dá <b>obnoviť</b>, keď heslo zabudneš.", ok: s => s.ok && s.strong && s.obn.length > 0, sol: "jana.kovacova, Les#Slnko7Pes, aspoň jedna obnova, kód zadaný" },
        { k: "snap", t: "Vyskúšaj meno, ktoré už <b>niekto má</b>.", ok: s => s.meno === "jana", sol: "jana" },
        { k: "pick", t: "Načo je pri účte <b>telefón alebo záložný e-mail</b>?", o: ["Aby si účet obnovil, keď zabudneš heslo", "Aby ti chodilo viac reklám", "Aby si nemusel mať heslo", "Aby sa schránka zväčšila"], a: 0, sol: "na obnovu účtu" }],
    memo: ["Meno účtu musí byť <b>jedinečné</b>, heslo <b>silné</b>.", "Telefón alebo záložný e-mail slúži na <b>obnovu účtu</b>."], vedel: "Overovací kód z SMS dokazuje, že účet zakladá človek, a nie robot." });

  const MSG = [["m1", "👩‍🏫 Pani učiteľka: Domáca úloha na piatok"], ["m2", "🎁 VYHRAL SI MOBIL!!! Klikni hneď"], ["m3", "👵 Babka: Fotky z výletu"], ["m4", "🏦 Banka: Overte svoje heslo na odkaze"], ["m5", "🧸 Hračkárstvo: Novinky týždňa"]];
  add("schranka", { name: "Upratovanie schránky", ic: "📥",
    intro: "Do schránky ti prišlo 5 správ. Ku každej vyber, kam patrí. Podvodné správy patria do <b>spamu</b>, dôležité označ <b>hviezdičkou</b>, nepotrebné do <b>koša</b>.",
    c: [{ k: "m", t: "each", l: "Kam s ňou?", i: MSG, o: [["in", "📥 doručené"], ["star", "⭐ dôležité"], ["spam", "🚫 spam"], ["del", "🗑 kôš"]] }],
    f(s) { const n = k => MSG.filter(m => (s.m[m[0]] || "in") === k).length;
      return { reads: [["📥 doručené", n("in")], ["⭐ dôležité", n("star")], ["🚫 spam", n("spam")], ["🗑 kôš", n("del")]], html: `<div class="sx-mail">${MSG.map(m => `<div class="${s.m[m[0]] || "in"}">${m[1]}</div>`).join("")}</div>`, v: { f: Object.fromEntries(MSG.map(m => [m[0], s.m[m[0]] || "in"])) } }; },
    d: s => MSG.map(m => ({ in: "📥", star: "⭐", spam: "🚫", del: "🗑" }[s.f[m[0]]])).join(" "),
    g: [{ k: "snap", t: "Daj obe <b>podvodné</b> správy do spamu a správu od pani učiteľky označ ako <b>dôležitú</b>.", ok: s => s.f.m2 === "spam" && s.f.m4 === "spam" && s.f.m1 === "star", sol: "mobil a banka → spam, pani učiteľka → ⭐" },
        { k: "snap", t: "Novinky z hračkárstva nechceš, ale nie sú podvod – daj ich do <b>koša</b>. Babkine fotky nechaj v doručených.", ok: s => s.f.m5 === "del" && s.f.m3 === "in", sol: "hračkárstvo → kôš, babka → doručené" },
        { k: "pick", t: "Čo urobíš so správou, ktorá chce tvoje <b>heslo</b>?", o: ["Nahlásim ju ako spam a na odkaz neklikám", "Heslo pošlem, veď je to banka", "Prepošlem ju kamarátom", "Odpoviem, že heslo nemám"], a: 0, sol: "skutočná banka ani škola heslo e-mailom nikdy nepýta" }],
    memo: ["Podvodné správy patria do <b>spamu</b>, nikdy na ne neodpovedaj.", "Dôležité správy si označ <b>hviezdičkou</b>."], vedel: "Spam tvorí asi polovicu všetkých e-mailov na svete." });

  /* ================= PRIMA 2.3 – klienti ================= */
  add("klient", { name: "Nastav poštový program", ic: "⚙️",
    intro: "Poštový program (klient) potrebuje vedieť, kde je tvoj poštový server. Na prijímanie pošty slúži server <b>IMAP</b> alebo <b>POP3</b>, na odosielanie server <b>SMTP</b>. Nastav program a klikni na Pripojiť.",
    c: [{ k: "app", t: "one", l: "Program:", o: [["outlook", "Outlook (Windows)"], ["thunder", "Thunderbird"], ["mobil", "Pošta v mobile"]] },
        { k: "in", t: "one", l: "Prijímanie:", o: [["imap.posta.sk", "imap.posta.sk"], ["smtp.posta.sk", "smtp.posta.sk"], ["www.posta.sk", "www.posta.sk"]] },
        { k: "out", t: "one", l: "Odosielanie:", o: [["smtp.posta.sk", "smtp.posta.sk"], ["imap.posta.sk", "imap.posta.sk"], ["pop3.posta.sk", "pop3.posta.sk"]] },
        { k: "pw", t: "one", l: "Heslo:", o: [["ok", "správne"], ["zle", "s preklepom"]] }],
    f(s) { const inOk = s.in === "imap.posta.sk", outOk = s.out === "smtp.posta.sk", pw = s.pw === "ok", ok = inOk && outOk && pw;
      return { html: cards([{ e: inOk ? "📥✅" : "📥❌", t: "prijímanie", s: inOk ? "funguje" : "zlý server" }, { e: outOk ? "📤✅" : "📤❌", t: "odosielanie", s: outOk ? "funguje" : "zlý server" }, { e: pw ? "🔑✅" : "🔑❌", t: "prihlásenie" }]),
        out: ok ? ["ok", "✅ Pripojené. Pošta sa sťahuje do programu."] : ["bad", "❌ " + (!pw ? "Server odmietol heslo. " : "") + (!inOk ? "Pošta sa nedá stiahnuť. " : "") + (!outOk ? "Pošta sa nedá odoslať." : "")], v: { ok, inOk, outOk } }; },
    d: s => `${s.app}, ${s.in}, ${s.out}, ${s.ok ? "pripojené" : "chyba"}`,
    g: [{ k: "snap", t: "Nastav <b>Thunderbird</b> tak, aby pošta prijímala aj odosielala.", ok: s => s.app === "thunder" && s.ok, sol: "imap.posta.sk + smtp.posta.sk + správne heslo" },
        { k: "snap", t: "Nastav program tak, aby poštu <b>prijímal</b>, ale <b>neodosielal</b>.", ok: s => s.inOk && !s.outOk && s.pw === "ok", sol: "odosielanie na inom ako SMTP serveri" },
        { k: "pick", t: "Ktorý server sa používa na <b>odosielanie</b> pošty?", o: ["SMTP", "IMAP", "POP3", "WWW"], a: 0, sol: "SMTP" }],
    memo: ["Klient potrebuje server na <b>prijímanie</b> (IMAP/POP3) a na <b>odosielanie</b> (SMTP)."], vedel: "Thunderbird je zadarmo a vyrába ho tá istá organizácia ako prehliadač Firefox." });

  add("sync", { name: "Pošta v mobile aj v počítači", ic: "🔄",
    intro: "Máš poštu nastavenú v mobile aj v počítači. Vyber spôsob <b>IMAP</b> alebo <b>POP3</b> a urob v mobile nejakú akciu. Sleduj, čo uvidí počítač.",
    c: [{ k: "p", t: "one", l: "Spôsob:", o: [["IMAP", "IMAP"], ["POP3", "POP3"]] }, { k: "a", t: "one", l: "V mobile:", o: [["cit", "📖 prečítam správu"], ["zmaz", "🗑 zmažem správu"], ["nic", "nič nerobím"]] }],
    f(s) { const imap = s.p === "IMAP"; const pc = imap ? (s.a === "cit" ? "správa je označená ako prečítaná" : s.a === "zmaz" ? "správa zmizla aj tu" : "správa je neprečítaná") : (s.a === "nic" ? "správa je neprečítaná" : "správa tu vôbec nie je – mobil si ju stiahol a zo servera zmizla");
      return { html: `<div class="sx-two"><div>📱 <b>Mobil</b><br>${s.a === "zmaz" ? "správa zmazaná" : s.a === "cit" ? "správa prečítaná" : "správa neprečítaná"}</div><div>☁️ <b>Server</b><br>${imap ? (s.a === "zmaz" ? "zmazaná" : "uložená") : s.a === "nic" ? "uložená" : "prázdny"}</div><div>💻 <b>Počítač</b><br>${pc}</div></div>`, v: { pc } }; },
    d: s => `${s.p}, v mobile ${s.a === "cit" ? "prečítaná" : s.a === "zmaz" ? "zmazaná" : "nič"} → PC: ${s.pc}`,
    g: [{ k: "snap", t: "Nastav to tak, aby správa prečítaná v mobile bola v počítači tiež <b>označená ako prečítaná</b>.", ok: s => s.p === "IMAP" && s.a === "cit", sol: "IMAP + prečítať v mobile" },
        { k: "snap", t: "Nastav to tak, aby počítač správu <b>vôbec nevidel</b>, hoci si ju v mobile len prečítal.", ok: s => s.p === "POP3" && s.a === "cit", sol: "POP3 – mobil si správu stiahne a zo servera zmizne" },
        { k: "pick", t: "Ktorý spôsob je vhodný, keď poštu čítaš na <b>viacerých zariadeniach</b>?", o: ["IMAP", "POP3", "SMTP", "je to jedno"], a: 0, sol: "IMAP – všetko ostáva na serveri a zariadenia sa zosúladia" }],
    memo: ["<b>IMAP</b> zosúladí všetky zariadenia, <b>POP3</b> si poštu stiahne do jedného."], vedel: "Webmail v prehliadači pracuje priamo so serverom, preto vždy vidíš aktuálny stav." });

  /* ================= PRIMA 2.4 – fórum ================= */
  add("prispevok", { name: "Napíš príspevok do fóra", ic: "✍️",
    intro: "Poskladaj príspevok do fóra o domácich zvieratkách. Vyber kategóriu, nadpis a ako ho napíšeš. Moderátor a ostatní členovia hneď zareagujú.",
    c: [{ k: "kat", t: "one", l: "Kategória:", o: [["psy", "🐶 Psy"], ["hry", "🎮 Hry"], ["sport", "⚽ Šport"]] },
        { k: "nad", t: "one", l: "Nadpis:", o: [["pomoc", "Pomoc"], ["steniatko", "Šteniatko nechce jesť granule"], ["caps", "POMÔŽTE RÝCHLO!!!"]] },
        { k: "txt", t: "multi", l: "Text obsahuje:", o: [["pozdrav", "👋 pozdrav"], ["popis", "📝 popis problému"], ["adresa", "🏠 moju adresu"], ["dakujem", "🙏 poďakovanie"]] }],
    f(s) { let p = 0; const R = [];
      if (s.kat === "psy") p += 25; else R.push("Moderátor presunul tému – patrí do kategórie Psy.");
      if (s.nad === "steniatko") p += 25; else R.push(s.nad === "caps" ? "Písanie veľkými písmenami je ako krik." : "Z nadpisu nikto nevie, o čo ide.");
      if (has(s.txt, "popis")) p += 20; else R.push("Bez popisu ti nikto neporadí.");
      if (has(s.txt, "pozdrav")) p += 15; if (has(s.txt, "dakujem")) p += 15;
      if (has(s.txt, "adresa")) { p = Math.min(p, 30); R.push("⚠️ Adresu do fóra nikdy nepíš – vidí ju každý."); }
      return { html: meter("Ochota pomôcť", p), out: [p >= 90 ? "ok" : p >= 50 ? "warn" : "bad", p >= 90 ? "✅ Členovia fóra ti hneď radia. Tak sa píše dobrý príspevok!" : R.join(" ")], v: { p } }; },
    d: s => `kategória ${s.kat}, nadpis „${s.nad}“, ochota ${s.p} %`,
    g: [{ k: "snap", t: "Napíš príspevok, na ktorý ostatní <b>najochotnejšie odpovedia</b> (100 %).", ok: s => s.p === 100, sol: "kategória Psy, výstižný nadpis, pozdrav, popis, poďakovanie – bez adresy" },
        { k: "snap", t: "Napíš príspevok, ktorý moderátor musí <b>presunúť</b> do inej kategórie.", ok: s => s.kat !== "psy", sol: "otázka o psíkovi v kategórii Hry alebo Šport" },
        { k: "pick", t: "Prečo nadpis „POMÔŽTE RÝCHLO!!!“ nie je dobrý?", o: ["Veľké písmená sú ako krik a nadpis nehovorí, o čo ide", "Je príliš krátky", "Fórum nepozná výkričníky", "Je napísaný bez chyby"], a: 0, sol: "krik + nič nehovoriaci nadpis" }],
    memo: ["Dobrý príspevok: správna <b>kategória</b>, výstižný <b>nadpis</b>, slušný tón.", "Do fóra nikdy nepíš <b>osobné údaje</b>."], vedel: "Skôr než založíš novú tému, oplatí sa vyhľadať, či už odpoveď vo fóre nie je." });

  const POSTS = [["p1", "„Kto vie, ako naučiť psa aport?“"], ["p2", "„TY SI ÚPLNE HLÚPY!!!“"], ["p3", "„Kúp lacné hry na www.hry-zadarmo.xyz!!!“"], ["p4", "„Môj pes sa volá Rex 🐶“"], ["p5", "„Petra je škaredá, nekamaraťte sa s ňou“"]];
  add("moderator", { name: "Moderátor fóra", ic: "🛡️",
    intro: "Dnes si moderátor fóra ty. Pri každom príspevku rozhodni: <b>nechať</b>, <b>upozorniť</b> autora alebo <b>zmazať</b>. Sleduj, aká je vo fóre nálada.",
    c: [{ k: "m", t: "each", l: "Rozhodni:", i: POSTS, o: [["ok", "✅ nechať"], ["warn", "⚠️ upozorniť"], ["del", "🗑 zmazať"]] }],
    f(s) { const A = { p1: "ok", p4: "ok", p2: "warn", p3: "del", p5: "del" }; let n = 0, bad = 0; POSTS.forEach(([k]) => { const v = s.m[k]; if (!v) return; if (v === A[k] || (k === "p2" && v === "del")) n++; else bad++; });
      const done = Object.keys(s.m).length; return { html: meter("Nálada vo fóre", done ? n / 5 * 100 : 50), reads: [["rozhodnuté", done + " / 5"]], out: done < 5 ? ["", "Rozhodni o všetkých príspevkoch."] : n === 5 ? ["ok", "✅ Fórum je priateľské a bezpečné."] : ["warn", "⚠️ Niečo nesedí – v slušnom fóre nemá miesto urážka, reklama ani ohováranie, ale bežné otázky áno."], v: { n, done } }; },
    d: s => `rozhodnuté ${s.done}/5, správne ${s.n}`,
    g: [{ k: "snap", t: "Rozhodni o <b>všetkých 5</b> príspevkoch tak, aby bola nálada <b>100 %</b>.", ok: s => s.n === 5, sol: "otázky nechať, urážku upozorniť alebo zmazať, reklamu a ohováranie zmazať" },
        { k: "pick", t: "Čo urobí moderátor s <b>reklamou</b> na podozrivú stránku?", o: ["Zmaže ju", "Nechá ju, je zaujímavá", "Pošle ju kamarátom", "Odpovie na ňu"], a: 0, sol: "zmaže – je to spam" },
        { k: "pick", t: "Kto je <b>moderátor</b> fóra?", o: ["Človek, ktorý dbá na pravidlá a poriadok vo fóre", "Ten, kto napísal najviac príspevkov", "Robot, ktorý píše odpovede", "Ktokoľvek, kto sa prihlási"], a: 0, sol: "strážca pravidiel" }],
    memo: ["<b>Moderátor</b> dohliada na pravidlá: maže urážky, spam a ohováranie."], vedel: "Veľké fórá majú aj automatických moderátorov – roboty, ktoré zachytia nadávky a spam." });

  /* ================= PRIMA 2.5 – interaktívna komunikácia ================= */
  const SIT = [["s1", "Babke chceš ukázať nového psíka"], ["s2", "Treba rýchlo zistiť, či je zajtra tréning"], ["s3", "Posielaš pani učiteľke referát"], ["s4", "Kamarát ti chce pomôcť s matikou cez obrazovku"]];
  add("nastroj", { name: "Vyber správny nástroj", ic: "🧰",
    intro: "Na rôzne situácie sa hodia rôzne nástroje. Niekedy treba odpoveď <b>hneď</b> (četovanie, hovor), inokedy stačí <b>neskôr</b> (e-mail). Ku každej situácii vyber nástroj.",
    c: [{ k: "m", t: "each", l: "Situácia → nástroj:", i: SIT, o: [["chat", "💬 čet"], ["video", "📹 videohovor"], ["mail", "✉️ e-mail"], ["share", "🖥️ zdieľanie obrazovky"]] }],
    f(s) { const A = { s1: "video", s2: "chat", s3: "mail", s4: "share" }; const n = SIT.filter(([k]) => s.m[k] === A[k]).length, done = Object.keys(s.m).length;
      return { html: meter("Ako dobre to funguje", done ? n / 4 * 100 : 0), out: done < 4 ? ["", "Vyber nástroj ku všetkým situáciám."] : n === 4 ? ["ok", "✅ Každý dostal správu tak, ako to bolo najvhodnejšie."] : ["warn", "⚠️ Niektorý nástroj sa na situáciu nehodí."], v: { n, m: Object.assign({}, s.m) } }; },
    d: s => `vhodne ${s.n} zo 4`,
    g: [{ k: "snap", t: "Ku všetkým 4 situáciám vyber <b>najvhodnejší</b> nástroj.", ok: s => s.n === 4, sol: "psík → video, tréning → čet, referát → e-mail, matika → zdieľanie obrazovky" },
        { k: "pick", t: "Ktorá komunikácia je <b>okamžitá</b> (v reálnom čase)?", o: ["videohovor", "e-mail", "list poštou", "príspevok vo fóre"], a: 0, sol: "videohovor (aj čet)" },
        { k: "pick", t: "Prečo je na referát lepší <b>e-mail</b> ako čet?", o: ["Dá sa priložiť súbor a je to oficiálnejšie", "Je rýchlejší", "Nepotrebuje internet", "Pani učiteľka ho uvidí naživo"], a: 0, sol: "príloha + formálna správa" }],
    memo: ["<b>Okamžitá</b> komunikácia: čet, hovor, videohovor. <b>Neskoršia</b>: e-mail, fórum."], vedel: "Prvý videohovor cez internet sa uskutočnil už v roku 1992." });

  add("videohovor", { name: "Videohovor bez trápnych chvíľ", ic: "📹",
    intro: "O chvíľu máš videohovor s triedou. Nastav kameru, mikrofón a pozadie. Ukazovatele ti povedia, ako ťa ostatní vidia a počujú a či z tvojej izby niečo neprezradíš.",
    c: [{ k: "cam", t: "one", l: "Kamera:", o: [["on", "📷 zapnutá"], ["off", "🚫 vypnutá"]] }, { k: "mic", t: "one", l: "Mikrofón:", o: [["on", "🎤 zapnutý"], ["mute", "🔇 stlmený"]] },
        { k: "bg", t: "one", l: "Pozadie:", o: [["izba", "neupratana izba"], ["blur", "rozmazané"], ["obr", "obrázok"]] }, { k: "net", t: "one", l: "Wi-Fi:", o: [["dobra", "📶 dobrá"], ["slaba", "📶 slabá"]] }],
    f(s) { let q = s.net === "dobra" ? 95 : 45; if (s.cam === "off") q = Math.min(100, q + 15); const priv = s.cam === "off" ? 100 : s.bg === "izba" ? 30 : 95, noise = s.mic === "mute" ? 0 : 70;
      return { html: meter("Kvalita obrazu a zvuku", q) + meter("Súkromie", priv) + meter("Hluk pre ostatných", noise, 1), out: ["", s.mic === "on" ? "Kým nehovoríš, mikrofón stlm – inak všetci počujú tvoju domácnosť." : "Keď chceš hovoriť, nezabudni mikrofón zapnúť."], v: { q, priv, noise } }; },
    d: s => `kamera ${s.cam}, mikrofón ${s.mic}, pozadie ${s.bg}, Wi-Fi ${s.net}`,
    g: [{ k: "snap", t: "Zapni kameru, ale nech nikto nevidí tvoju izbu, a <b>počúvaj</b> so stlmeným mikrofónom.", ok: s => s.cam === "on" && s.bg !== "izba" && s.mic === "mute", sol: "kamera zapnutá, rozmazané pozadie alebo obrázok, mikrofón stlmený" },
        { k: "snap", t: "Slabá Wi-Fi sa nedá zmeniť. Nastav, čo pomôže, aby obraz a zvuk boli <b>aspoň na 60 %</b>.", ok: s => s.net === "slaba" && s.q >= 60, sol: "vypni kameru – šetrí to internet" },
        { k: "pick", t: "Kedy má byť mikrofón <b>stlmený</b>?", o: ["Keď práve nehovorím", "Stále, aj keď ma vyvolajú", "Nikdy", "Iba keď je zlá Wi-Fi"], a: 0, sol: "keď nehovorím" }],
    memo: ["Kým nehovoríš, <b>stlm mikrofón</b>. Rozmazané pozadie chráni súkromie."], vedel: "Vypnutá kamera šetrí internet – video potrebuje oveľa viac dát ako zvuk." });

  /* ================= PRIMA 3.1 – vyhľadávače ================= */
  const PAGES = [{ t: "Ako sa starať o škrečka – Zvieratkovo.sk", k: ["škrečok", "starostlivosť", "krmivo"] }, { t: "Škrečok – Wikipédia", k: ["škrečok", "hlodavec"] }, { t: "Krmivo pre škrečky – akcia -50 % (reklama)", k: ["krmivo", "škrečok", "kúpiť"], ad: 1 }, { t: "Hlodavce v ZOO Bojnice", k: ["hlodavec", "zoo"] }, { t: "Recept na koláč", k: ["koláč"] }];
  add("hladaj", { name: "Hľadáčik – vyhľadávač", ic: "🔍",
    intro: "Vyhľadávač porovná tvoje <b>kľúčové slová</b> so slovami na stránkach. Čím viac slov sa zhoduje, tým vyššie je stránka. Reklama býva úplne hore a je označená. Vyber kľúčové slová.",
    c: [{ k: "q", t: "multi", l: "Kľúčové slová:", o: [["škrečok", "škrečok"], ["starostlivosť", "starostlivosť"], ["krmivo", "krmivo"], ["hlodavec", "hlodavec"], ["zoo", "zoo"]], max: 3 }],
    f(s) { const L = PAGES.map(p => ({ p, n: p.k.filter(k => has(s.q, k)).length })).filter(x => x.n).sort((a, b) => (b.p.ad || 0) - (a.p.ad || 0) || b.n - a.n);
      const first = L.find(x => !x.p.ad); return { html: s.q.length ? `<ol class="sx-res">${L.map(x => `<li class="${x.p.ad ? "ad" : ""}">${x.p.ad ? "<em>Reklama</em> " : ""}<b>${x.p.t}</b> <small>zhoda ${x.n}</small></li>`).join("") || "<li>Nič sa nenašlo.</li>"}</ol>` : "<i>Vyber aspoň jedno slovo.</i>", reads: [["výsledkov", L.length]], v: { first: first ? first.p.t : "", n: L.length, q: s.q.slice() } }; },
    d: s => `„${s.q.join(" ")}“ → prvý: ${s.first || "nič"}`,
    g: [{ k: "snap", t: "Vyhľadaj tak, aby bola <b>prvým výsledkom (nie reklamou)</b> stránka o starostlivosti o škrečka.", ok: s => /Zvieratkovo/.test(s.first), sol: "škrečok + starostlivosť" },
        { k: "snap", t: "Vyhľadaj tak, aby sa našla stránka o <b>ZOO Bojnice</b> ako jediný výsledok.", ok: s => s.n === 1 && /Bojnice/.test(s.first), sol: "zoo (prípadne zoo + hlodavec)" },
        { k: "pick", t: "Ako spoznáš <b>reklamu</b> medzi výsledkami?", o: ["Je označená slovom Reklama alebo Sponzorované", "Je vždy posledná", "Má červený nadpis", "Nedá sa spoznať"], a: 0, sol: "označenie Reklama / Sponzorované" }],
    memo: ["Vyhľadávač radí stránky podľa zhody s <b>kľúčovými slovami</b>.", "<b>Reklama</b> je hore a je označená."], vedel: "Google denne spracuje miliardy vyhľadávaní – asi 100 000 každú sekundu." });

  const WEB = { start: ["zvieratka", "zoo"], zvieratka: ["psy", "macky"], zoo: ["bojnice"], psy: [], macky: ["psy"], bojnice: ["vylety"], vylety: [] };
  add("robot", { name: "Vyhľadávací robot", ic: "🕷️",
    intro: "Vyhľadávač posiela po webe <b>robota</b>. Ten prechádza stránky cez <b>odkazy</b> a ukladá ich do <b>indexu</b>. Stránku, na ktorú nevedie žiadny odkaz, nenájde. Klikaj, kam robot pôjde – smie ísť len po odkaze z už navštívenej stránky.",
    c: [{ k: "path", t: "seq", l: "Robot navštívil:", o: Object.keys(WEB).filter(k => k !== "start").map(k => [k, k + ".sk"]).concat([["tajna", "tajna.sk"]]) }],
    f(s) { const vis = ["start"], bad = []; s.path.forEach(p => { if (vis.some(v => (WEB[v] || []).includes(p))) vis.push(p); else bad.push(p); });
      return { html: cards(Object.keys(WEB).concat("tajna").map(k => ({ e: vis.includes(k) ? "✅" : bad.includes(k) ? "⛔" : "⬜", t: k + ".sk", s: k === "tajna" ? "nevedie sem odkaz" : (WEB[k] || []).length ? "odkazy: " + WEB[k].join(", ") : "bez odkazov", c: vis.includes(k) ? "ok" : "" }))),
        reads: [["v indexe", vis.length], ["neplatné skoky", bad.length, 0, bad.length]], out: bad.length ? ["bad", "⛔ Robot sa na " + bad.join(", ") + " nevie dostať – nevedie tam odkaz z navštívených stránok."] : ["", "Robot začína na start.sk."], v: { idx: vis.length, bad: bad.length, vis } }; },
    d: s => `v indexe ${s.idx} stránok, neplatné ${s.bad}`,
    g: [{ k: "snap", t: "Doveď robota až na stránku <b>vylety.sk</b> bez neplatného skoku.", ok: s => s.vis.includes("vylety") && s.bad === 0, sol: "zoo → bojnice → vylety" },
        { k: "snap", t: "Daj do indexu <b>všetkých 7</b> dosiahnuteľných stránok bez neplatného skoku.", ok: s => s.idx === 7 && s.bad === 0, sol: "zvieratka, psy, macky, zoo, bojnice, vylety" },
        { k: "pick", t: "Prečo robot nenájde <b>tajna.sk</b>?", o: ["Nevedie na ňu žiadny odkaz", "Je príliš veľká", "Je zakázaná zákonom", "Robot nemá rád tajomstvá"], a: 0, sol: "robot cestuje len po odkazoch" }],
    memo: ["<b>Robot</b> prechádza web po odkazoch a stránky ukladá do <b>indexu</b>."], vedel: "Robotovi Google sa hovorí Googlebot. Navštívi miliardy stránok." });

  /* ================= PRIMA 3.2 – operátory ================= */
  const DB = ["jablkový koláč recept", "koláč s jablkami a škoricou", "čokoládový koláč recept", "jablko odroda Golden", "recept na jablkový štrúdľa pdf", "jablkový koláč – video recept", "koláč bez lepku recept"];
  add("operatory", { name: "Skladač dopytu s operátormi", ic: "🧩",
    intro: "Operátory spresnia hľadanie: <b>„presná fráza“</b> v úvodzovkách, <b>-slovo</b> vylúči slovo, <b>OR</b> znamená alebo. Poskladaj dopyt a sleduj, ktoré výsledky ostanú.",
    c: [{ k: "a", t: "one", l: "Hľadám:", o: [["kol", "koláč"], ["jk", "jablkový koláč"], ["fr", "\"jablkový koláč\""]] }, { k: "b", t: "one", l: "Pridať:", o: [["", "nič"], ["-video", "-video"], ["recept", "recept"], ["OR", "OR štrúdľa"]] }],
    f(s) { const m = t => { let ok = s.a === "kol" ? /koláč/.test(t) : s.a === "jk" ? /jablk/.test(t) && /koláč/.test(t) : /jablkový koláč/.test(t);
        if (s.b === "OR") ok = ok || /štrúdľa/.test(t); if (s.b === "-video") ok = ok && !/video/.test(t); if (s.b === "recept") ok = ok && /recept/.test(t); return ok; };
      const q = { kol: "koláč", jk: "jablkový koláč", fr: "\"jablkový koláč\"" }[s.a] + (s.b ? " " + (s.b === "OR" ? "OR štrúdľa" : s.b) : ""), L = DB.filter(m);
      return { html: `<div class="sx-addr">🔍 ${esc(q)}</div><ol class="sx-res">${L.map(t => `<li>${t}</li>`).join("") || "<li>Nič sa nenašlo.</li>"}</ol>`, reads: [["výsledkov", L.length, 1]], v: { q, L } }; },
    d: s => `${esc(s.q)} → ${s.L.length} výsledkov`,
    g: [{ k: "snap", t: "Nájdi <b>len</b> výsledky, kde je presne fráza „jablkový koláč“, a <b>bez videa</b>.", ok: s => s.L.length === 1 && s.L[0] === "jablkový koláč recept", sol: "\"jablkový koláč\" -video" },
        { k: "snap", t: "Nájdi všetky <b>recepty na koláč</b> (4 výsledky).", ok: s => s.L.length === 4 && s.L.every(t => /recept/.test(t) && /koláč/.test(t)), sol: "koláč recept" },
        { k: "pick", t: "Čo urobí operátor <b>-video</b>?", o: ["Vylúči výsledky so slovom video", "Nájde len videá", "Zmenší videá", "Nič"], a: 0, sol: "mínus = vylúčiť" }],
    memo: ["<b>„…“</b> presná fráza, <b>-slovo</b> vylúčiť, <b>OR</b> alebo."], vedel: "Operátor <b>*</b> v úvodzovkách nahradí neznáme slovo, napr. \"najvyšší * na Slovensku\"." });

  add("filtre", { name: "Filtre výsledkov", ic: "🎚️",
    intro: "Okrem slov môžeš výsledky zúžiť <b>filtrami</b>: typ (obrázky, videá, správy), čas a <b>site:</b> (len jedna stránka) alebo <b>filetype:</b> (len určitý typ súboru).",
    c: [{ k: "typ", t: "one", l: "Typ:", o: [["vse", "všetko"], ["obr", "🖼️ obrázky"], ["vid", "🎬 videá"], ["spr", "📰 správy"]] }, { k: "cas", t: "one", l: "Čas:", o: [["kedy", "kedykoľvek"], ["tyz", "posledný týždeň"]] }, { k: "op", t: "one", l: "Operátor:", o: [["", "žiadny"], ["site", "site:gymrs.sk"], ["pdf", "filetype:pdf"]] }],
    f(s) { let n = 120000; n = n * { vse: 1, obr: .3, vid: .1, spr: .05 }[s.typ] * (s.cas === "tyz" ? .02 : 1) * (s.op === "site" ? .0004 : s.op === "pdf" ? .08 : 1); n = Math.max(s.op === "site" && s.typ !== "obr" ? 0 : 1, Math.round(n));
      return { html: `<div class="sx-addr">🔍 sneh Rimavská Sobota ${s.op === "site" ? "site:gymrs.sk" : s.op === "pdf" ? "filetype:pdf" : ""}</div>`, reads: [["počet výsledkov", nf(n), 1]], v: { n } }; },
    d: s => `${s.typ}, ${s.cas}, ${s.op || "bez operátora"} → ${nf(s.n)}`,
    g: [{ k: "snap", t: "Nájdi <b>najnovšie správy</b> o snehu (posledný týždeň).", ok: s => s.typ === "spr" && s.cas === "tyz", sol: "typ správy + posledný týždeň" },
        { k: "snap", t: "Hľadaj iba <b>dokumenty PDF</b>.", ok: s => s.op === "pdf", sol: "filetype:pdf" },
        { k: "pick", t: "Čo urobí <b>site:gymrs.sk</b>?", o: ["Hľadá iba na stránke gymrs.sk", "Otvorí stránku gymrs.sk", "Vylúči stránku gymrs.sk", "Nájde iba obrázky"], a: 0, sol: "obmedzí hľadanie na jednu stránku" }],
    memo: ["Filtre: typ, čas, jazyk. <b>site:</b> = len jedna stránka, <b>filetype:</b> = typ súboru."], vedel: "Filter Nástroje → Čas pomôže, keď hľadáš aktuálne správy, napr. o snehovej kalamite." });

  /* ================= PRIMA 3.3 – informácie k téme ================= */
  add("zdroj", { name: "Detektor dôveryhodnosti", ic: "🕵️",
    intro: "Nie každej stránke sa dá veriť. Nastav vlastnosti zdroja a sleduj <b>teplomer dôveryhodnosti</b>. Dôveryhodný zdroj má autora, dátum, odkazy na zdroje a slušný, vecný text.",
    c: [{ k: "aut", t: "one", l: "Autor:", o: [["ano", "uvedený, odborník"], ["anon", "neznámy"]] }, { k: "dat", t: "one", l: "Dátum:", o: [["novy", "tento rok"], ["stary", "pred 15 rokmi"], ["ziad", "chýba"]] },
        { k: "zdr", t: "one", l: "Zdroje:", o: [["ano", "uvádza zdroje"], ["nie", "žiadne"]] }, { k: "tón", t: "one", l: "Text:", o: [["vecny", "vecný"], ["senza", "ŠOK!!! NEUVERITEĽNÉ"]] }, { k: "dom", t: "one", l: "Stránka:", o: [["sk", "sme.sk / shmu.sk"], ["xyz", "pravda-24.xyz"]] }],
    f(s) { let p = 0; p += s.aut === "ano" ? 25 : 0; p += { novy: 20, stary: 8, ziad: 0 }[s.dat]; p += s.zdr === "ano" ? 20 : 0; p += s["tón"] === "vecny" ? 20 : 0; p += s.dom === "sk" ? 15 : 0;
      return { html: meter("Dôveryhodnosť", p), out: [p >= 80 ? "ok" : p >= 50 ? "warn" : "bad", p >= 80 ? "✅ Tomuto zdroju sa dá veriť." : p >= 50 ? "⚠️ Informáciu si over aj inde." : "❌ Nedôveryhodný zdroj – môže ísť o hoax."], v: { p } }; },
    d: s => `dôveryhodnosť ${s.p} %`,
    g: [{ k: "snap", t: "Nastav zdroj s <b>najvyššou</b> dôveryhodnosťou.", ok: s => s.p === 100, sol: "odborník, tento rok, zdroje, vecný text, známa stránka" },
        { k: "snap", t: "Nastav typický <b>hoax</b> (dôveryhodnosť do 20 %).", ok: s => s.p <= 20, sol: "neznámy autor, bez dátumu a zdrojov, ŠOK!!!, podivná stránka" },
        { k: "pick", t: "Prečo je dôležitý <b>dátum</b> článku?", o: ["Staré informácie už nemusia platiť", "Stránky bez dátumu sú zakázané", "Podľa dátumu sa pozná autor", "Dátum nie je dôležitý"], a: 0, sol: "informácie zastarávajú" }],
    memo: ["Dôveryhodný zdroj: <b>autor, dátum, zdroje</b>, vecný text, známa stránka.", "Informáciu over aspoň v <b>dvoch</b> zdrojoch."], vedel: "Slovo hoax znamená podvod alebo poplašnú správu. Šíri sa najmä preto, že ľudia ho preposielajú bez overenia." });

  const VETY = [["v1", "Netopiere sú jediné cicavce, ktoré naozaj lietajú."], ["v2", "Môj sused má modré auto."], ["v3", "Netopiere sa v tme orientujú pomocou ozveny (echolokácie)."], ["v4", "Zimu prespia v jaskyniach alebo na povalách."], ["v5", "Najlepšia pizza je s ananásom."], ["v6", "Na Slovensku žije asi 28 druhov netopierov."]];
  add("poznamky", { name: "Výpisky k referátu", ic: "🗒️",
    intro: "Píšeš referát <b>Netopiere</b>. Z textu vyber iba vety, ktoré sa týkajú témy a obsahujú <b>fakty</b>. Názory a nesúvisiace vety vynechaj. Najviac 4 vety.",
    c: [{ k: "v", t: "multi", l: "Do výpiskov:", o: VETY, max: 4 }],
    f(s) { const good = ["v1", "v3", "v4", "v6"], n = s.v.filter(x => has(good, x)).length, bad = s.v.length - n;
      return { html: `<div class="sx-note-card">📝 <b>Netopiere</b><ul>${s.v.map(x => `<li>${VETY.find(y => y[0] === x)[1]}</li>`).join("") || "<li><i>prázdne</i></li>"}</ul></div>`, reads: [["k téme", n], ["nesúvisiace / názor", bad, 0, bad]], v: { n, bad } }; },
    d: s => `${s.n} faktov k téme, ${s.bad} navyše`,
    g: [{ k: "snap", t: "Vyber <b>všetky 4</b> fakty o netopieroch a nič iné.", ok: s => s.n === 4 && s.bad === 0, sol: "lietajúce cicavce, echolokácia, zimný spánok, 28 druhov" },
        { k: "pick", t: "Ktorá veta je <b>názor</b>, nie fakt?", o: ["Najlepšia pizza je s ananásom.", "Na Slovensku žije asi 28 druhov netopierov.", "Netopiere sa orientujú ozvenou.", "Netopiere zimu prespia."], a: 0, sol: "„najlepšia“ je názor" },
        { k: "pick", t: "Prečo píšeme výpisky <b>vlastnými slovami</b>?", o: ["Aby to nebol plagiát a lepšie si to pamätáme", "Aby bol referát dlhší", "Lebo kopírovanie nefunguje", "Aby sme nemuseli uviesť zdroj"], a: 0, sol: "vlastné slová + uvedený zdroj" }],
    memo: ["Do výpiskov patria <b>fakty k téme</b>, nie názory.", "Píš <b>vlastnými slovami</b> a uveď zdroj."], vedel: "Netopiere dokážu za noc zjesť až tretinu svojej hmotnosti v hmyze." });

  /* ================= PRIMA 4.1 – netiketa ================= */
  add("tonspravy", { name: "Laboratórium tónu správy", ic: "🧪",
    intro: "Poskladaj správu spolužiakovi, ktorý ti nevrátil zošit. Sleduj, ako ju <b>pochopí</b>. Na internete nevidno tvár, preto rovnaké slová môžu vyznieť inak.",
    c: [{ k: "zac", t: "one", l: "Začiatok:", o: [["ahoj", "Ahoj Tomáš,"], ["hej", "HEJ TY!!!"], ["nic", "(nič)"]] }, { k: "jadro", t: "one", l: "Prosba:", o: [["prosim", "vrátiš mi prosím zošit?"], ["kde", "kde mám zošit???"], ["zlodej", "si zlodej, vráť mi to"]] },
        { k: "emo", t: "one", l: "Emotikon:", o: [["", "žiadny"], ["smaj", "🙂"], ["zur", "😡"]] }, { k: "kon", t: "one", l: "Koniec:", o: [["vdaka", "Ďakujem!"], ["inak", "Inak uvidíš."], ["", "(nič)"]] }],
    f(s) { let p = 50; p += { ahoj: 15, hej: -25, nic: 0 }[s.zac] + { prosim: 20, kde: -10, zlodej: -40 }[s.jadro] + { "": 0, smaj: 10, zur: -20 }[s.emo] + { vdaka: 15, inak: -35, "": 0 }[s.kon];
      p = Math.max(0, Math.min(100, p)); const txt = `${{ ahoj: "Ahoj Tomáš,", hej: "HEJ TY!!!", nic: "" }[s.zac]} ${{ prosim: "vrátiš mi prosím zošit?", kde: "kde mám zošit???", zlodej: "si zlodej, vráť mi to" }[s.jadro]} ${{ "": "", smaj: "🙂", zur: "😡" }[s.emo]} ${{ vdaka: "Ďakujem!", inak: "Inak uvidíš.", "": "" }[s.kon]}`;
      return { html: `<div class="sx-bubble">${esc(txt.trim())}</div>` + meter("Ako to Tomáš pochopí (priateľsky)", p), out: [p >= 80 ? "ok" : p >= 50 ? "warn" : "bad", p >= 80 ? "😊 Tomáš: Jasné, prepáč, zajtra ti ho prinesiem!" : p >= 50 ? "😐 Tomáš: Hm, ok…" : "😠 Tomáš: Čo na mňa kričíš? Nič ti nevrátim!"], v: { p } }; },
    d: s => `priateľskosť ${s.p} %`,
    g: [{ k: "snap", t: "Poskladaj správu, ktorú Tomáš pochopí <b>úplne priateľsky</b> (100 %).", ok: s => s.p === 100, sol: "Ahoj Tomáš, vrátiš mi prosím zošit? 🙂 Ďakujem!" },
        { k: "snap", t: "Poskladaj správu, ktorá sa skončí <b>hádkou</b> (do 20 %).", ok: s => s.p <= 20, sol: "napr. HEJ TY!!! si zlodej… 😡 Inak uvidíš." },
        { k: "pick", t: "Čo znamená písať <b>VEĽKÝMI PÍSMENAMI</b>?", o: ["Že kričíš", "Že si slušný", "Že je to dôležité a milé", "Nič"], a: 0, sol: "krik" }],
    memo: ["Na internete nevidno tvár – píš <b>slušne</b> a jasne.", "Veľké písmená = <b>krik</b>. Emotikon pomôže ukázať náladu."], vedel: "Prvý emotikon :-) navrhol Scott Fahlman v roku 1982, aby sa vtipy dali odlíšiť od vážnych správ." });

  const KOM = [["k1", "Super video, vďaka! 👍"], ["k2", "Si trápny, zmizni z internetu"], ["k3", "Mne sa viac páčil tvoj minulý diel, ale aj tento je fajn"], ["k4", "Všetci dajte dislike, nech má zlý deň 😈"]];
  add("semafor", { name: "Semafor komentárov", ic: "🚦",
    intro: "Pod videom spolužiačky sa objavili komentáre. Každému daj farbu semafora: <b>zelená</b> = v poriadku, <b>oranžová</b> = kritika, ale slušná, <b>červená</b> = porušuje netiketu, treba nahlásiť.",
    c: [{ k: "m", t: "each", l: "Komentáre:", i: KOM, o: [["g", "🟢"], ["o", "🟠"], ["r", "🔴"]] }],
    f(s) { const A = { k1: "g", k2: "r", k3: "o", k4: "r" }, n = KOM.filter(([k]) => s.m[k] === A[k]).length, done = Object.keys(s.m).length;
      return { html: meter("Správne zaradené", n / 4 * 100), out: done < 4 ? ["", "Ohodnoť všetky komentáre."] : n === 4 ? ["ok", "✅ Presne tak. Červené komentáre nahlás a nereaguj na ne."] : ["warn", "⚠️ Slušná kritika je v poriadku, urážky a navádzanie nie."], v: { n } }; },
    d: s => `správne ${s.n} zo 4`,
    g: [{ k: "snap", t: "Zaraď <b>všetky 4</b> komentáre správne.", ok: s => s.n === 4, sol: "vďaka 🟢, trápny 🔴, minulý diel 🟠, dislike 🔴" },
        { k: "pick", t: "Čo urobíš s komentárom, ktorý niekoho <b>uráža</b>?", o: ["Nahlásim ho a neodpovedám", "Odpoviem ešte horšie", "Dám mu like", "Pošlem ho ďalej"], a: 0, sol: "nahlásiť, nekŕmiť trolla" },
        { k: "pick", t: "Je slušná <b>kritika</b> v poriadku?", o: ["Áno, ak je vecná a neuráža", "Nie, vždy treba len chváliť", "Áno, aj keď uráža", "Kritika je zakázaná"], a: 0, sol: "vecná kritika je OK" }],
    memo: ["Slušná <b>kritika</b> je v poriadku, <b>urážky</b> nie.", "Urážlivé komentáre <b>nahlás</b> a nereaguj na ne."], vedel: "Človeku, ktorý zámerne provokuje v diskusiách, sa hovorí troll. Najlepšie je ho ignorovať." });

  /* ================= PRIMA 4.2 – porušenia netikety ================= */
  add("retaz", { name: "Reťazová správa", ic: "⛓️",
    intro: "Dostal si správu: <i>„Pošli to 5 ľuďom, inak budeš mať 7 rokov smolu!“</i> Nastav, komu ju každý pošle, a sleduj, ako rýchlo sa šíri. Reťazové správy zahlcujú siete a strašia ľudí.",
    c: [{ k: "n", t: "num", l: "Každý pošle ďalej:", min: 0, max: 10, def: 5, u: "ľuďom" }, { k: "k", t: "num", l: "Počet kôl:", min: 1, max: 6, def: 3, u: "kôl" }],
    f(s) { let tot = 1, cur = 1, L = []; for (let i = 0; i < s.k; i++) { cur *= s.n; tot += cur; L.push(cur); }
      return { html: `<div class="sx-chain">${["🧒"].concat(L.map(x => x > 0 ? "👥 " + nf(x) : "—")).map((x, i) => `<span>${i ? "kolo " + i + ": " : "ty: "}<b>${x}</b></span>`).join("<span class='sx-arr'>→</span>")}</div>`, reads: [["správu dostalo spolu", nf(tot), 1, tot > 1000]], v: { tot } }; },
    d: s => `${s.n} ľuďom, ${s.k} kôl → ${nf(s.tot)} ľudí`,
    g: [{ k: "snap", t: "Nastav, koľko ľudí dostane správu, ak ju každý pošle <b>5 ľuďom</b> v <b>4 kolách</b>.", ok: s => s.n === 5 && s.k === 4, sol: "1 + 5 + 25 + 125 + 625 = 781" },
        { k: "snap", t: "Nastav, čo urobíš ty: aby sa reťaz <b>zastavila hneď</b>.", ok: s => s.n === 0, sol: "neposlať nikomu (0)" },
        { k: "pick", t: "Čo urobíš s reťazovou správou?", o: ["Zmažem ju a nikomu ju nepošlem", "Pošlem ju 5 ľuďom, pre istotu", "Pošlem ju celej triede", "Odpoviem odosielateľovi nadávkou"], a: 0, sol: "zmazať – smola nehrozí" }],
    memo: ["Reťazové správy <b>nepreposielaj</b> – šíria strach a zahlcujú siete."], vedel: "Reťazové listy existovali už pred internetom – chodili poštou a tiež strašili smolou." });

  add("svedok", { name: "Keď si svedkom kyberšikany", ic: "🧑‍🤝‍🧑",
    intro: "V triednej skupine sa niekto posmieva Petrovi. Vyber, čo urobíš, a sleduj, ako sa Peter cíti a čo sa stane so šikanou.",
    c: [{ k: "a", t: "multi", l: "Urobím:", o: [["lol", "😂 pridám smajlíka"], ["ign", "🙈 nič, nie je to moja vec"], ["peter", "💬 napíšem Petrovi, že je s ním"], ["foto", "📸 urobím snímku obrazovky"], ["dosp", "🧑‍🏫 poviem dospelému"], ["nahl", "🚩 nahlásim správu"]] }],
    f(s) { let p = 30, sik = 70; if (has(s.a, "lol")) { p -= 25; sik += 25; } if (has(s.a, "peter")) p += 30; if (has(s.a, "dosp")) { sik -= 40; p += 15; } if (has(s.a, "nahl")) sik -= 20; if (has(s.a, "foto") && has(s.a, "dosp")) sik -= 15; if (has(s.a, "ign")) sik += 5;
      return { html: meter("Peter sa cíti dobre", p) + meter("Šikana pokračuje", sik, 1), v: { p: Math.max(0, Math.min(100, p)), sik: Math.max(0, Math.min(100, sik)) } }; },
    d: s => `Peter ${s.p} %, šikana ${s.sik} %`,
    g: [{ k: "snap", t: "Vyber kroky, po ktorých šikana <b>úplne skončí</b> (0 %) a Peter sa cíti <b>dobre</b>.", ok: s => s.sik === 0 && s.p >= 70, sol: "napíš Petrovi, urob snímku, povedz dospelému, nahlás" },
        { k: "pick", t: "Prečo je dôležitá <b>snímka obrazovky</b>?", o: ["Je to dôkaz, aj keď správu niekto zmaže", "Aby som ju poslal ďalej", "Aby sa Peter zasmial", "Nie je dôležitá"], a: 0, sol: "dôkaz pre dospelého" },
        { k: "pick", t: "Kto pomáha šikane, aj keď sám nič zlé nenapísal?", o: ["Ten, kto pridá smajlíka 😂", "Ten, kto to povie dospelému", "Ten, kto Petra podporí", "Ten, kto správu nahlási"], a: 0, sol: "smiech podporuje agresora" }],
    memo: ["Svedok kyberšikany: <b>podpor</b> obeť, urob <b>snímku</b>, povedz <b>dospelému</b>, <b>nahlás</b>."], vedel: "Linka detskej istoty má číslo 116 111 a pomáha aj pri kyberšikane." });

  /* ================= PRIMA 5.1 – školský portál ================= */
  const MENU = { "O škole": ["História", "Kontakty"], "Pre žiakov": ["Rozvrh", "Suplovanie", "Jedálny lístok"], "Aktuality": ["Novinky", "Fotogaléria"] };
  add("portal", { name: "Navigácia po školskom portáli", ic: "🏫",
    intro: "Školská stránka má <b>menu</b> a v ňom <b>podmenu</b>. Kliknutím vyber položku menu a potom podmenu. Snaž sa nájsť informáciu na čo najmenej klikov.",
    c: [{ k: "path", t: "seq", l: "Tvoje kliky:", o: Object.keys(MENU).map(k => [k, "📁 " + k]).concat(Object.values(MENU).flat().map(x => [x, "📄 " + x])), rep: 1, max: 8 }],
    f(s) { let open = null, page = "Domov", err = 0; s.path.forEach(x => { if (MENU[x]) open = x; else if (open && MENU[open].includes(x)) page = x; else err++; });
      return { html: `<div class="sx-site"><div class="nav">${Object.keys(MENU).map(k => `<span class="${open === k ? "on" : ""}">${k}</span>`).join("")}</div>${open ? `<div class="sub">${MENU[open].map(x => `<span class="${page === x ? "on" : ""}">${x}</span>`).join("")}</div>` : ""}<div class="body">📄 <b>${page}</b></div></div>`,
        reads: [["klikov", s.path.length], ["nefunkčné kliky", err, 0, err]], out: err ? ["warn", "⚠️ Podmenu sa dá otvoriť, až keď je vybraná správna položka menu."] : null, v: { page, n: s.path.length, err } }; },
    d: s => `${s.page} na ${s.n} klikov`,
    g: [{ k: "snap", t: "Nájdi <b>suplovanie</b> na čo najmenej klikov.", ok: s => s.page === "Suplovanie" && s.n === 2, sol: "Pre žiakov → Suplovanie (2 kliky)" },
        { k: "snap", t: "Nájdi <b>kontakty</b> na školu.", ok: s => s.page === "Kontakty" && s.err === 0, sol: "O škole → Kontakty" },
        { k: "pick", t: "Kde budeš hľadať <b>fotky z výletu</b>?", o: ["Aktuality → Fotogaléria", "Pre žiakov → Rozvrh", "O škole → História", "Pre žiakov → Jedálny lístok"], a: 0, sol: "Aktuality → Fotogaléria" }],
    memo: ["Stránka má <b>menu</b> a <b>podmenu</b> – informácie sú zoradené do skupín."], vedel: "Dobrá stránka má každú informáciu dosiahnuteľnú najviac na 3 kliky." });

  const DNI = [["po", "Po"], ["ut", "Ut"], ["st", "St"], ["stv", "Št"], ["pi", "Pi"]];
  add("obedy", { name: "Objednávanie obedov", ic: "🍽️",
    intro: "Na školskom portáli si objednávaš obedy. Na konte máš <b>12 €</b>. Menu A stojí 2,20 €, menu B 2,50 €. Odhlásený obed nestojí nič. Objednaj obedy na celý týždeň.",
    c: [{ k: "m", t: "each", l: "Týždeň:", i: DNI, o: [["A", "🍝 A"], ["B", "🥗 B"], ["x", "✖ odhlásený"]] }],
    f(s) { const cost = DNI.reduce((a, [d]) => a + ({ A: 2.2, B: 2.5, x: 0 }[s.m[d]] || 0), 0), left = 12 - cost, done = Object.keys(s.m).length;
      return { reads: [["objednané dni", DNI.filter(([d]) => s.m[d] && s.m[d] !== "x").length], ["cena", nf(cost, 2) + " €"], ["zostatok", nf(left, 2) + " €", 1, left < 0]], out: left < 0 ? ["bad", "❌ Na konte nie je dosť peňazí."] : done < 5 ? ["", "Vyber ku každému dňu."] : ["ok", "✅ Objednávka je uložená."], v: { cost: Math.round(cost * 100) / 100, left: Math.round(left * 100) / 100, done, nA: DNI.filter(([d]) => s.m[d] === "A").length, nB: DNI.filter(([d]) => s.m[d] === "B").length } }; },
    d: s => `${s.nA}× A, ${s.nB}× B, zostatok ${nf(s.left, 2)} €`,
    g: [{ k: "snap", t: "Objednaj obed na <b>všetkých 5 dní</b> tak, aby ti stačili peniaze, a čo najviac dní maj menu <b>B</b>.", ok: s => s.done === 5 && s.nA + s.nB === 5 && s.left >= 0 && s.nB === 3, sol: "3× B + 2× A = 11,90 € (4× B by stálo 12,20 €)" },
        { k: "snap", t: "V piatok ideš na výlet – piatok <b>odhlás</b>, ostatné dni objednaj menu A.", ok: s => s.done === 5 && s.nA === 4 && s.nB === 0, sol: "Po – Št A, Pi odhlásený (8,80 €)" },
        { k: "pick", t: "Prečo je dobré obed <b>odhlásiť</b>, keď chýbaš?", o: ["Nezaplatíš ho a jedlo sa nevyhodí", "Inak ťa vylúčia zo školy", "Lebo menu B je lepšie", "Nie je to potrebné"], a: 0, sol: "šetrí peniaze aj jedlo" }],
    memo: ["Na portáli školy sa dá prihlásiť a <b>odhlásiť</b> obed, pozrieť rozvrh a suplovanie."], vedel: "Na Slovensku sa ročne vyhodia tony nevydaných školských obedov – odhlásenie pomáha." });

  /* ================= PRIMA 5.2 – vzdelávacie stránky ================= */
  add("vhodnost", { name: "Je stránka vhodná na učenie?", ic: "🔎",
    intro: "Našiel si stránku s cvičeniami z matematiky. Nastav, aká je, a sleduj, či je vhodná na učenie pre deti.",
    c: [{ k: "rek", t: "one", l: "Reklamy:", o: [["malo", "málo"], ["vela", "veľa, blikajú"]] }, { k: "vek", t: "one", l: "Pre koho:", o: [["deti", "pre deti 10 – 14 r."], ["vsetci", "pre dospelých"]] },
        { k: "reg", t: "one", l: "Registrácia chce:", o: [["prez", "len prezývku"], ["vsetko", "adresu a telefón"]] }, { k: "aut", t: "one", l: "Autor:", o: [["skola", "učitelia / škola"], ["nezn", "neznámy"]] }, { k: "plat", t: "one", l: "Platby:", o: [["free", "zadarmo"], ["sms", "platená SMS za každé cvičenie"]] }],
    f(s) { let p = 0; p += s.rek === "malo" ? 20 : 0; p += s.vek === "deti" ? 20 : 0; p += s.reg === "prez" ? 20 : 0; p += s.aut === "skola" ? 20 : 0; p += s.plat === "free" ? 20 : 0;
      return { html: meter("Vhodnosť", p), out: [p === 100 ? "ok" : p >= 60 ? "warn" : "bad", p === 100 ? "✅ Výborná stránka na učenie." : p >= 60 ? "⚠️ Použi ju opatrne alebo sa poraď s rodičom." : "❌ Táto stránka nie je vhodná."], v: { p } }; },
    d: s => `vhodnosť ${s.p} %`,
    g: [{ k: "snap", t: "Nastav stránku, ktorá je na učenie <b>úplne vhodná</b>.", ok: s => s.p === 100, sol: "málo reklám, pre deti, len prezývka, učitelia, zadarmo" },
        { k: "snap", t: "Nastav stránku, ktorá je vhodná, ale <b>chce adresu a telefón</b> – vhodnosť klesne.", ok: s => s.reg === "vsetko" && s.p === 80, sol: "všetko dobré okrem registrácie" },
        { k: "pick", t: "Čo urobíš, keď stránka chce za cvičenie <b>platenú SMS</b>?", o: ["Neplatím a poradím sa s rodičom", "Pošlem SMS z maminho mobilu", "Pošlem SMS, je to lacné", "Pošlem SMS kamarátovi"], a: 0, sol: "neplatiť bez rodiča" }],
    memo: ["Vhodná stránka: <b>pre deti</b>, málo reklám, známy autor, zadarmo, nežiada osobné údaje."], vedel: "Veľa dobrých vzdelávacích stránok robia priamo učitelia alebo ministerstvo školstva." });

  add("ucenie", { name: "Plán učenia a krivka zabúdania", ic: "🧠",
    intro: "Mozog zabúda. Ak si učivo <b>zopakuješ</b>, zabúdaš pomalšie. Nastav, kedy si slovíčka zopakuješ, a sleduj, koľko si budeš pamätať o týždeň.",
    c: [{ k: "r", t: "multi", l: "Zopakujem:", o: [["1", "o 1 deň"], ["3", "o 3 dni"], ["6", "o 6 dní"]] }, { k: "p", t: "one", l: "Pri učení:", o: [["mob", "📱 mobil vedľa, notifikácie"], ["tich", "🔕 v tichu, 25 min + prestávka"]] }],
    f(s) { const W = 440, H = 150, pts = []; let mem = s.p === "tich" ? 100 : 80, last = 0, k = .55; for (let d = 0; d <= 7; d += .1) { const day = Math.round(d * 10) / 10; if (s.r.some(x => +x === day)) { mem = 100; last = day; k *= .5; } pts.push([d, mem * Math.exp(-k * (d - last))]); }
      const end = Math.round(pts[pts.length - 1][1]); return { html: `<svg viewBox="0 0 ${W} ${H}" class="sx-svg"><line x1="30" y1="10" x2="30" y2="130" stroke="#9AA6B8"/><line x1="30" y1="130" x2="430" y2="130" stroke="#9AA6B8"/>${[0, 1, 2, 3, 4, 5, 6, 7].map(d => `<text x="${30 + d * 57}" y="145" font-size="11" text-anchor="middle">${d}. deň</text>`).join("")}<polyline fill="none" stroke="#2F5BEA" stroke-width="3" points="${pts.map(([d, m]) => `${30 + d * 57},${130 - m * 1.15}`).join(" ")}"/></svg>`, reads: [["pamätáš si po týždni", end + " %", 1, end < 50]], v: { end } }; },
    d: s => `opakovanie ${s.r.join(", ") || "žiadne"}, po týždni ${s.end} %`,
    g: [{ k: "snap", t: "Nastav učenie tak, aby si si po týždni pamätal <b>aspoň 80 %</b>.", ok: s => s.end >= 80, sol: "v tichu + opakovanie o 1, 3 aj 6 dní" },
        { k: "snap", t: "Nastav, čo sa stane bez opakovania a s mobilom vedľa – po týždni <b>menej ako 5 %</b>.", ok: s => s.end < 5, sol: "žiadne opakovanie, mobil s notifikáciami" },
        { k: "pick", t: "Čo najviac pomôže zapamätať si učivo?", o: ["Opakovať ho po niekoľkých dňoch", "Naučiť sa všetko naraz v noci pred písomkou", "Učiť sa pri pozeraní videí", "Neopakovať, aby sme sa nenudili"], a: 0, sol: "opakovanie s odstupom" }],
    memo: ["<b>Opakovanie</b> s odstupom (1, 3, 6 dní) spomaľuje zabúdanie.", "Uč sa v <b>tichu</b>, s krátkymi prestávkami."], vedel: "Krivku zabúdania objavil Hermann Ebbinghaus už v roku 1885. Učil sa nezmyselné slabiky a meral, koľko si pamätá." });

  /* ================= PRIMA 5.3 – hry ================= */
  add("hernycas", { name: "Môj deň s hrami", ic: "⏰",
    intro: "Rozvrhni si popoludnie a večer: hranie, úlohy, pohyb a spánok. Sleduj, ako sa budeš cítiť a ako dopadne škola. Deň má len 24 hodín!",
    c: [{ k: "hra", t: "num", l: "Hranie hier:", min: 0, max: 8, def: 4, u: "h" }, { k: "du", t: "num", l: "Úlohy a učenie:", min: 0, max: 4, def: 1, u: "h" }, { k: "poh", t: "num", l: "Pohyb vonku:", min: 0, max: 4, def: 0, u: "h" }, { k: "spa", t: "num", l: "Spánok:", min: 5, max: 11, def: 7, u: "h" }],
    f(s) { const tot = s.hra + s.du + s.poh + s.spa + 7 + 3; const en = Math.max(0, Math.min(100, s.spa * 11 - 10 + s.poh * 6 - Math.max(0, s.hra - 2) * 8)), sk = Math.max(0, Math.min(100, 20 + s.du * 25 + (s.spa >= 9 ? 15 : 0) - Math.max(0, s.hra - 2) * 6));
      return { html: meter("Energia", en) + meter("Výsledky v škole", sk), reads: [["hodín spolu (aj škola 7 h, jedlo a hygiena 3 h)", tot, 0, tot > 24]], out: tot > 24 ? ["bad", "❌ Toľko hodín deň nemá!"] : null, v: { en, sk, tot } }; },
    d: s => `hry ${s.hra} h, úlohy ${s.du} h, pohyb ${s.poh} h, spánok ${s.spa} h`,
    g: [{ k: "snap", t: "Naplánuj deň s hraním <b>aspoň 1 hodinu</b>, aby energia aj škola boli <b>aspoň 80 %</b> a nepresiahol si 24 hodín.", ok: s => s.hra >= 1 && s.en >= 80 && s.sk >= 80 && s.tot <= 24, sol: "napr. hry 1 h, úlohy 2 h, pohyb 2 h, spánok 9 h" },
        { k: "pick", t: "Koľko hodín spánku potrebuje dieťa v tvojom veku?", o: ["asi 9 – 11", "asi 5", "asi 6", "na tom nezáleží"], a: 0, sol: "9 – 11 hodín" },
        { k: "pick", t: "Čo je dobré urobiť po hodine hrania?", o: ["Prestávka, pohyb, pozrieť do diaľky", "Hneď hrať ďalšiu hru", "Zjesť sladkosti pri počítači", "Nič"], a: 0, sol: "prestávka a pohyb" }],
    memo: ["Hraj s mierou: <b>prestávky</b>, dosť <b>spánku</b> a <b>pohybu</b>."], vedel: "Svetová zdravotnícka organizácia uznala závislosť od hrania ako chorobu." });

  add("nakupyhry", { name: "Nákupy v hre", ic: "💎",
    intro: "Hra je zadarmo, ale predáva <b>drahokamy</b> a <b>truhlice s prekvapením</b>. Máš vreckové 10 €. Nastav nákupy a sleduj, koľko minieš a čo naozaj dostaneš.",
    c: [{ k: "dk", t: "num", l: "Balíky drahokamov (2 €):", min: 0, max: 10, u: "×" }, { k: "tr", t: "num", l: "Truhlice (1 €, 5 % šanca na zlatý meč):", min: 0, max: 30, u: "×" }, { k: "rod", t: "one", l: "Nákup v hre:", o: [["volny", "bez obmedzenia"], ["heslo", "len s heslom rodiča"]] }],
    f(s) { const spent = s.dk * 2 + s.tr, sw = Math.round((1 - Math.pow(.95, s.tr)) * 100); const blocked = s.rod === "heslo";
      return { reads: [["minuté", blocked ? "0 € (zastavil rodič)" : spent + " €", 1, !blocked && spent > 10], ["šanca, že máš meč", sw + " %"]], out: blocked ? ["ok", "🔒 Každý nákup musí schváliť rodič."] : spent > 10 ? ["bad", `❌ Minul si ${spent} € – viac, ako máš vreckového.`] : null, v: { spent: blocked ? 0 : spent, sw, tr: s.tr, rod: s.rod } }; },
    d: s => `minuté ${s.spent} €, šanca na meč ${s.sw} %`,
    g: [{ k: "snap", t: "Kúp toľko truhlíc, aby bola šanca na meč <b>aspoň 50 %</b>. Koľko by to stálo?", ok: s => s.tr >= 14 && s.sw >= 50 && s.rod === "volny", sol: "14 truhlíc = 14 € a meč stále nie je istý" },
        { k: "snap", t: "Nastav hru tak, aby si <b>nemohol minúť nič</b> bez rodičov.", ok: s => s.rod === "heslo", sol: "nákup len s heslom rodiča" },
        { k: "pick", t: "Čo je <b>truhlica s prekvapením</b> (loot box)?", o: ["Platba za náhodnú vec, ktorú nemusíš dostať", "Darček zadarmo", "Uložená hra", "Vírus"], a: 0, sol: "platíš za náhodu – podobné hazardu" }],
    memo: ["Hry „zadarmo“ zarábajú na <b>nákupoch v hre</b>.", "Nákupy v hre nastav len so <b>súhlasom rodiča</b>."], vedel: "V Belgicku sú truhlice s prekvapením v hrách zakázané – považujú ich za hazard." });

  /* ================= PRIMA 5.4 – stránky pre deti ================= */
  const SITES = [["s1", "🎨 Omaľovánky online"], ["s2", "🎰 Kasíno – vyhraj milión"], ["s3", "📚 Detská encyklopédia"], ["s4", "💬 Čet s cudzími ľuďmi"], ["s5", "▶️ Video pre deti"]];
  add("rodic", { name: "Rodičovská kontrola", ic: "👨‍👩‍👧",
    intro: "Pomôž rodičom nastaviť <b>rodičovskú kontrolu</b> pre mladšieho brata. Nastav filter a časový limit. Sleduj, ktoré stránky prejdú a ktoré sa zablokujú.",
    c: [{ k: "fil", t: "one", l: "Filter obsahu:", o: [["vyp", "vypnutý"], ["deti", "pre deti"], ["prisny", "len schválené stránky"]] }, { k: "lim", t: "num", l: "Denný limit:", min: 0, max: 5, def: 2, u: "h" }],
    f(s) { const ok = id => s.fil === "vyp" ? true : s.fil === "deti" ? !["s2", "s4"].includes(id) : ["s3"].includes(id);
      return { html: cards(SITES.map(([id, t]) => ({ e: ok(id) ? "✅" : "⛔", t, c: ok(id) ? "ok" : "" }))), reads: [["denný limit", s.lim ? s.lim + " h" : "bez internetu"]], v: { pass: SITES.filter(([id]) => ok(id)).map(x => x[0]) } }; },
    d: s => `prejde: ${s.pass.length} stránok, limit ${s.lim} h`,
    g: [{ k: "snap", t: "Nastav filter, aby prešli <b>všetky detské</b> stránky, ale nie kasíno ani čet s cudzími, a limit <b>1 – 2 hodiny</b>.", ok: s => s.fil === "deti" && s.lim >= 1 && s.lim <= 2, sol: "filter pre deti, limit 1 – 2 h" },
        { k: "pick", t: "Prečo je čet s cudzími ľuďmi pre deti nebezpečný?", o: ["Nevieš, kto je naozaj na druhej strane", "Je pomalý", "Nedajú sa písať emotikony", "Nie je nebezpečný"], a: 0, sol: "neznámy človek môže klamať" },
        { k: "pick", t: "Čo urobí filter <b>len schválené stránky</b>?", o: ["Pustí iba stránky, ktoré rodič povolil", "Zablokuje celý internet", "Pustí všetko", "Vymaže históriu"], a: 0, sol: "zoznam povolených" }],
    memo: ["<b>Rodičovská kontrola</b>: filter stránok, časový limit, schvaľovanie aplikácií."], vedel: "Rodičovská kontrola je zabudovaná vo Windows, v Androide aj v iPhone – netreba nič kupovať." });

  add("vekhra", { name: "Vekové značky a nákupy", ic: "🔞",
    intro: "Stránky a hry majú <b>vekové obmedzenia</b>. Nastav svoj vek a stránku, kam sa chceš registrovať, a sleduj, či smieš.",
    c: [{ k: "vek", t: "num", l: "Môj vek:", min: 8, max: 18, def: 12, u: "rokov" }, { k: "st", t: "one", l: "Stránka / hra:", o: [["tt", "sociálna sieť (od 13)"], ["pegi12", "hra PEGI 12"], ["pegi18", "hra PEGI 18"], ["shop", "e-shop – platba kartou"]] }],
    f(s) { const lim = { tt: 13, pegi12: 12, pegi18: 18, shop: 18 }[s.st], ok = s.vek >= lim;
      return { reads: [["vekový limit", lim + "+"]], out: ok ? ["ok", "✅ Smieš."] : ["bad", `⛔ Ešte nie – limit je ${lim} rokov.${s.st === "shop" ? " Nakupovať môžeš s rodičom." : ""}`], v: { ok, lim } }; },
    d: s => `${s.vek} r., ${s.st} → ${s.ok ? "smie" : "nesmie"}`,
    g: [{ k: "snap", t: "Nastav <b>najnižší</b> vek, v ktorom sa smieš registrovať na sociálnej sieti.", ok: s => s.st === "tt" && s.vek === 13, sol: "13 rokov" },
        { k: "snap", t: "Nastav svoj skutočný vek (12) a hru, ktorú <b>ešte nesmieš</b> hrať.", ok: s => s.vek === 12 && s.st === "pegi18", sol: "PEGI 18" },
        { k: "pick", t: "Čo znamená značka <b>PEGI 12</b>?", o: ["Hra je vhodná od 12 rokov", "Hra má 12 úrovní", "Hra stojí 12 €", "Hra je pre 12 hráčov"], a: 0, sol: "vek od 12 rokov" }],
    memo: ["<b>PEGI</b> označuje vek, od ktorého je hra vhodná.", "Sociálne siete väčšinou od <b>13 rokov</b>."], vedel: "Na obale hry PEGI okrem veku ukazuje aj obrázky: pavúk = strach, päsť = násilie." });

  /* ================= PRIMA 5.5 – bezpecnenainternete ================= */
  add("cudzinec", { name: "Čet s neznámym", ic: "🕵️‍♂️",
    intro: "V hre ti napísal neznámy „Lukáš, 12 rokov“. Vyber, čo mu odpovieš. Teplomer ukazuje, koľko si o sebe prezradil.",
    c: [{ k: "a", t: "multi", l: "Odpoviem mu:", o: [["hra", "🎮 ktorá úroveň ťa baví"], ["skola", "🏫 do ktorej školy chodím"], ["foto", "📸 pošlem fotku"], ["stret", "📍 stretneme sa v parku"], ["nie", "🚫 nič, zablokujem ho"], ["rod", "👨‍👩‍👧 poviem to rodičom"]] }],
    f(s) { let r = 0; r += has(s.a, "skola") ? 30 : 0; r += has(s.a, "foto") ? 30 : 0; r += has(s.a, "stret") ? 40 : 0; if (has(s.a, "rod")) r = Math.max(0, r - 20);
      return { html: meter("Nebezpečenstvo", r, 1), out: [r === 0 ? "ok" : r < 40 ? "warn" : "bad", r === 0 ? "✅ Bezpečné. O hre sa baviť môžeš, osobné veci nie." : "⚠️ Neznámy človek nemusí byť tým, za koho sa vydáva."], v: { r } }; },
    d: s => `nebezpečenstvo ${s.r} %`,
    g: [{ k: "snap", t: "Odpovedz tak, aby si sa mohol baviť o hre, ale nebezpečenstvo bolo <b>0 %</b>.", ok: s => s.r === 0 && has(s.a, "hra"), sol: "len o hre (prípadne aj povedať rodičom)" },
        { k: "snap", t: "Lukáš ťa volá na stretnutie. Urob to, čo je správne.", ok: s => !has(s.a, "stret") && has(s.a, "rod") && has(s.a, "nie"), sol: "zablokovať a povedať rodičom" },
        { k: "pick", t: "Prečo sa nestretávať s kamarátom z internetu bez rodičov?", o: ["Môže to byť úplne iný človek, ako tvrdí", "Lebo je to drahé", "Lebo by sa urazil", "Netreba sa báť"], a: 0, sol: "identitu na internete nevidno" }],
    memo: ["Neznámym <b>neprezrádzaj</b> školu, adresu ani fotky.", "Na stretnutie s internetovým známym nikdy <b>bez rodiča</b>."], vedel: "Na stránke bezpecnenainternete.sk sa dá nahlásiť nezákonný obsah a nájsť rady pre deti aj rodičov." });

  add("nahlasenie", { name: "Postup pri kyberšikane", ic: "🆘",
    intro: "Niekto ti posiela urážlivé správy. Zoraď kroky v správnom poradí. Ak niečo urobíš skôr, než treba, môžeš prísť o dôkaz.",
    c: [{ k: "s", t: "seq", l: "Moje kroky:", o: [["neodp", "🤐 neodpovedám"], ["foto", "📸 snímka obrazovky"], ["blok", "🚫 zablokujem"], ["dosp", "🧑‍🏫 poviem dospelému"], ["zmaz", "🗑 zmažem správy"]] }],
    f(s) { const i = x => s.s.indexOf(x); const proof = i("foto") >= 0 && (i("zmaz") < 0 || i("foto") < i("zmaz")) && (i("blok") < 0 || i("foto") < i("blok"));
      const ok = s.s.length >= 4 && i("neodp") === 0 && proof && i("dosp") >= 0 && i("zmaz") < 0;
      return { html: cards([{ e: i("neodp") === 0 ? "✅" : "⬜", t: "neodpovedal som hneď" }, { e: proof ? "✅" : "❌", t: "mám dôkaz" }, { e: i("dosp") >= 0 ? "✅" : "⬜", t: "vie o tom dospelý" }, { e: i("zmaz") >= 0 ? "⚠️" : "✅", t: "správy nezmazané" }]), out: ok ? ["ok", "✅ Výborný postup – dospelý môže s dôkazom pomôcť."] : null, v: { ok, proof } }; },
    d: s => s.s.join(" → ") || "nič",
    g: [{ k: "snap", t: "Zoraď kroky správne: neodpovedať, <b>uložiť dôkaz</b>, zablokovať a povedať dospelému – bez mazania.", ok: s => s.ok, sol: "neodpovedám → snímka → zablokujem → poviem dospelému" },
        { k: "snap", t: "Ukáž chybu: <b>zablokuj</b> skôr, ako uložíš dôkaz.", ok: s => !s.proof && s.s.includes("blok"), sol: "zablokovať bez snímky (alebo pred ňou)" },
        { k: "pick", t: "Prečo neodpovedať útočníkovi?", o: ["Odpoveď ho povzbudí pokračovať", "Lebo je to drahé", "Lebo by sa nahneval", "Odpovedať treba vždy"], a: 0, sol: "útočník chce reakciu" }],
    memo: ["Pri kyberšikane: <b>neodpovedaj, ulož dôkaz, zablokuj, povedz dospelému</b>."], vedel: "Aj zmazaná správa sa dá niekedy obnoviť, ale snímka obrazovky je najistejší dôkaz." });

  /* ================= PRIMA 6.1 – konštrukcia PC ================= */
  const DEV = [["kl", "⌨️ klávesnica"], ["mys", "🖱️ myš"], ["mon", "🖥️ monitor"], ["tl", "🖨️ tlačiareň"], ["cpu", "🧠 procesor"], ["rep", "🔊 reproduktory"], ["mik", "🎤 mikrofón"], ["sken", "📠 skener"]];
  add("vstupvystup", { name: "Vstup – spracovanie – výstup", ic: "🔁",
    intro: "Počítač pracuje vždy rovnako: <b>vstup</b> (údaje dnu) → <b>spracovanie</b> → <b>výstup</b> (výsledok von). Vyber úlohu a k nej zariadenia, ktoré budeš potrebovať.",
    c: [{ k: "u", t: "one", l: "Úloha:", o: [["foto", "📷 vytlačiť naskenovanú fotku"], ["hovor", "📞 videohovor s babkou"], ["text", "📝 napísať a vytlačiť sloh"]] }, { k: "d", t: "multi", l: "Zariadenia:", o: DEV }],
    f(s) { const need = { foto: ["sken", "cpu", "tl"], hovor: ["mik", "cpu", "rep", "mon"], text: ["kl", "cpu", "tl", "mon"] }[s.u], miss = need.filter(x => !has(s.d, x)), extra = s.d.filter(x => !has(need, x));
      const kind = x => ["kl", "mys", "mik", "sken"].includes(x) ? "vstup" : x === "cpu" ? "spracovanie" : "výstup";
      return { html: `<div class="sx-ipo">${["vstup", "spracovanie", "výstup"].map(k => `<div><b>${k.toUpperCase()}</b>${s.d.filter(x => kind(x) === k).map(x => DEV.find(y => y[0] === x)[1]).join("<br>") || "—"}</div>`).join("<span class='sx-arr'>➜</span>")}</div>`, out: miss.length ? ["bad", "❌ Chýba: " + miss.map(x => DEV.find(y => y[0] === x)[1]).join(", ")] : ["ok", "✅ Úloha sa dá splniť." + (extra.length ? " (Niečo máš navyše.)" : "")], v: { ok: !miss.length, exact: !miss.length && !extra.length } }; },
    d: s => `${s.u}: ${s.d.length} zariadení, ${s.exact ? "presne" : s.ok ? "funguje, niečo navyše" : "chýba niečo"}`,
    g: [{ k: "snap", t: "Pre úlohu <b>videohovor s babkou</b> vyber presne potrebné zariadenia (nič navyše).", ok: s => s.u === "hovor" && s.exact, sol: "mikrofón, procesor, reproduktory, monitor (kameru tu nemáme)" },
        { k: "snap", t: "Pre úlohu <b>vytlačiť naskenovanú fotku</b> vyber presne potrebné zariadenia.", ok: s => s.u === "foto" && s.exact, sol: "skener → procesor → tlačiareň" },
        { k: "pick", t: "Ktoré zariadenie je <b>vstupné</b>?", o: ["mikrofón", "reproduktory", "tlačiareň", "monitor"], a: 0, sol: "mikrofón – zvuk ide do počítača" }],
    memo: ["<b>Vstup</b>: klávesnica, myš, mikrofón, skener. <b>Výstup</b>: monitor, tlačiareň, reproduktory.", "<b>Procesor</b> údaje spracúva."], vedel: "Dotyková obrazovka je naraz vstupné aj výstupné zariadenie." });

  add("rychlost", { name: "Prečo je počítač pomalý?", ic: "🐢",
    intro: "Rýchlosť počítača závisí od <b>procesora</b>, <b>operačnej pamäte RAM</b> a <b>disku</b>. Nastav parametre a sleduj, ako dlho trvá spustenie hry.",
    c: [{ k: "cpu", t: "one", l: "Procesor:", o: [["2", "2 jadrá, 1,6 GHz"], ["4", "4 jadrá, 3,0 GHz"], ["8", "8 jadier, 4,2 GHz"]] }, { k: "ram", t: "one", l: "RAM:", o: [["4", "4 GB"], ["8", "8 GB"], ["16", "16 GB"]] }, { k: "disk", t: "one", l: "Disk:", o: [["hdd", "HDD (s platňami)"], ["ssd", "SSD (bez pohyblivých častí)"]] }],
    f(s) { const t = Math.round((s.disk === "hdd" ? 40 : 10) * (s.ram === "4" ? 2 : s.ram === "8" ? 1.2 : 1) * ({ 2: 1.8, 4: 1.1, 8: .8 }[s.cpu]));
      return { html: `<div class="sx-load"><i style="width:${Math.min(100, t)}%"></i></div>`, reads: [["spustenie hry", t + " s", 1, t > 40]], v: { t } }; },
    d: s => `CPU ${s.cpu} jadrá, RAM ${s.ram} GB, ${s.disk.toUpperCase()} → ${s.t} s`,
    g: [{ k: "snap", t: "Nastav počítač, ktorý spustí hru <b>najrýchlejšie</b>.", ok: s => s.cpu === "8" && s.ram === "16" && s.disk === "ssd", sol: "8 jadier, 16 GB, SSD" },
        { k: "snap", t: "Máš najslabší procesor a 4 GB RAM. Zmeň <b>jedinú</b> vec tak, aby sa čas skrátil najviac.", ok: s => s.cpu === "2" && s.ram === "4" && s.disk === "ssd", sol: "SSD disk – najväčšie zrýchlenie" },
        { k: "pick", t: "Čo je <b>RAM</b>?", o: ["Operačná pamäť, do ktorej sa načítavajú spustené programy", "Disk na fotky", "Procesor", "Grafická karta"], a: 0, sol: "operačná pamäť" }],
    memo: ["Rýchlosť určuje <b>procesor</b>, <b>RAM</b> aj <b>disk</b>.", "<b>SSD</b> je oveľa rýchlejší ako HDD."], vedel: "Výmena starého HDD za SSD je najlacnejší spôsob, ako zrýchliť starší počítač." });

  /* ================= PRIMA 6.2 – modulárna architektúra ================= */
  add("upgrade", { name: "Vylepši počítač za vreckové", ic: "🛠️",
    intro: "Počítač je <b>modulárny</b> – jednotlivé časti (moduly) sa dajú vymeniť. Máš <b>150 €</b>. Vyber, čo vymeníš, a sleduj, o koľko sa počítač zlepší.",
    c: [{ k: "up", t: "multi", l: "Vymením:", o: [["ram", "RAM +8 GB (40 €)"], ["ssd", "SSD 500 GB (50 €)"], ["gpu", "grafická karta (200 €)"], ["cpu", "procesor (120 €)"], ["mys", "herná myš (30 €)"]] }],
    f(s) { const C = { ram: 40, ssd: 50, gpu: 200, cpu: 120, mys: 30 }, G = { ram: 20, ssd: 35, gpu: 40, cpu: 25, mys: 0 }; const c = s.up.reduce((a, x) => a + C[x], 0), g = s.up.reduce((a, x) => a + G[x], 0);
      return { html: meter("Zlepšenie výkonu", g), reads: [["cena", c + " €", 1, c > 150], ["zostane", (150 - c) + " €"]], out: c > 150 ? ["bad", "❌ Na to nemáš peniaze."] : null, v: { c, g } }; },
    d: s => `${s.up.join(", ") || "nič"} → ${s.c} €, +${s.g} %`,
    g: [{ k: "snap", t: "Za max. <b>150 €</b> dosiahni <b>najväčšie</b> zlepšenie.", ok: s => s.c <= 150 && s.g === 55, sol: "RAM + SSD (90 €, +55 %) – lepšie ako samotný procesor" },
        { k: "pick", t: "Čo znamená, že počítač je <b>modulárny</b>?", o: ["Skladá sa z častí, ktoré sa dajú vymeniť", "Je celý z jedného kusu", "Dá sa zložiť ako papier", "Nemá žiadne časti"], a: 0, sol: "vymeniteľné moduly" },
        { k: "pick", t: "Prečo herná myš skoro nezrýchli počítač?", o: ["Je to vstupné zariadenie, nie súčasť výkonu", "Lebo je drahá", "Lebo nefunguje s Windows", "Zrýchli ho najviac"], a: 0, sol: "periféria nezvyšuje výkon" }],
    memo: ["Stolový počítač je <b>modulárny</b> – RAM, disk či grafika sa dajú vymeniť.", "Najlacnejšie zrýchlenie: <b>SSD</b> a viac <b>RAM</b>."], vedel: "Notebooky a mobily sú menej modulárne – veľa častí je napevno prispájkovaných." });

  add("diagnoza", { name: "Servisák: čo sa pokazilo?", ic: "🔧",
    intro: "Do servisu prišiel pokazený počítač. Vyber <b>príznak</b> a modul, ktorý vymeníš. Ak trafíš, počítač ožije.",
    c: [{ k: "pr", t: "one", l: "Príznak:", o: [["tma", "nič sa nedeje, nesvieti ani dióda"], ["pip", "pípa a obrazovka je čierna"], ["prehr", "po chvíli sa sám vypne, je horúci"]] }, { k: "mod", t: "one", l: "Vymením:", o: [["zdroj", "🔌 zdroj"], ["ram", "📏 RAM"], ["chlad", "🌀 chladič"], ["mys", "🖱️ myš"]] }],
    f(s) { const A = { tma: "zdroj", pip: "ram", prehr: "chlad" }, ok = A[s.pr] === s.mod;
      return { html: `<div class="sx-pc ${ok ? "on" : ""}">🖥️ ${ok ? "✅ Počítač beží!" : "💤 stále pokazený"}</div>`, v: { ok, pr: s.pr } }; },
    d: s => `${s.pr} → ${s.mod}: ${s.ok ? "opravené" : "nie"}`,
    g: [{ k: "snap", t: "Oprav počítač, ktorý <b>pípa a nič neukáže</b>.", ok: s => s.pr === "pip" && s.ok, sol: "RAM" },
        { k: "snap", t: "Oprav počítač, ktorý sa <b>prehrieva</b>.", ok: s => s.pr === "prehr" && s.ok, sol: "chladič" },
        { k: "pick", t: "Počítač vôbec nereaguje a nesvieti. Čo skontroluješ <b>najprv</b>?", o: ["Či je zapojený do zásuvky a zdroj funguje", "Myš", "Heslo do Windows", "Tapetu"], a: 0, sol: "napájanie" }],
    memo: ["Pri poruche hľadaj podľa <b>príznakov</b>: nič nesvieti = napájanie, pípanie = RAM, prehrievanie = chladenie."], vedel: "Pípanie pri štarte je kód chyby – počet a dĺžka pípnutí prezradí, čo je zle." });

  /* ================= PRIMA 6.3 – moduly ================= */
  const SLOT = [["cpu", "pätica procesora"], ["ram", "slot RAM"], ["pcie", "slot PCIe x16"], ["m2", "slot M.2"]], PART = [["p_cpu", "🧠 procesor"], ["p_ram", "📏 RAM"], ["p_gpu", "🎮 grafická karta"], ["p_ssd", "💾 SSD M.2"]];
  add("skladanie", { name: "Poskladaj počítač", ic: "🧩",
    intro: "Na základnej doske sú <b>sloty</b> pre jednotlivé moduly. Do každého slotu vlož správnu súčiastku a zapni počítač.",
    c: [{ k: "m", t: "each", l: "Do slotu vložím:", i: SLOT, o: PART }],
    f(s) { const A = { cpu: "p_cpu", ram: "p_ram", pcie: "p_gpu", m2: "p_ssd" }, n = SLOT.filter(([k]) => s.m[k] === A[k]).length;
      const boot = s.m.cpu === "p_cpu" && s.m.ram === "p_ram";
      return { html: `<svg viewBox="0 0 440 150" class="sx-svg"><rect x="10" y="10" width="420" height="130" rx="10" fill="#1E6B4A"/>${SLOT.map(([k, l], i) => `<rect x="${24 + i * 102}" y="34" width="90" height="70" rx="6" fill="${s.m[k] ? (s.m[k] === A[k] ? "#DDF3EA" : "#FBE3E0") : "#2E8B62"}" stroke="#fff"/><text x="${69 + i * 102}" y="62" text-anchor="middle" font-size="20">${s.m[k] ? PART.find(p => p[0] === s.m[k])[1].split(" ")[0] : ""}</text><text x="${69 + i * 102}" y="122" text-anchor="middle" font-size="10" fill="#fff">${l}</text>`).join("")}</svg>`,
        out: boot ? (n === 4 ? ["ok", "✅ Počítač sa zapol a všetko funguje!"] : ["warn", "⚠️ Počítač sa zapol, ale niektorá súčiastka je v zlom slote."]) : ["bad", "❌ Bez procesora a RAM sa počítač nezapne."], v: { n, boot } }; },
    d: s => `správne ${s.n} zo 4 slotov`,
    g: [{ k: "snap", t: "Vlož všetky 4 súčiastky do <b>správnych</b> slotov.", ok: s => s.n === 4, sol: "procesor do pätice, RAM do slotu RAM, grafika do PCIe, SSD do M.2" },
        { k: "pick", t: "Bez ktorých dvoch súčiastok sa počítač <b>vôbec nezapne</b>?", o: ["procesor a RAM", "grafická karta a SSD", "myš a klávesnica", "reproduktory a mikrofón"], a: 0, sol: "procesor a RAM" },
        { k: "pick", t: "Kam sa zasúva <b>grafická karta</b>?", o: ["do slotu PCIe x16", "do slotu RAM", "do pätice procesora", "do USB"], a: 0, sol: "PCIe x16" }],
    memo: ["Moduly majú svoje <b>sloty</b>: procesor – pätica, RAM – slot RAM, grafika – PCIe, SSD – M.2."], vedel: "Sloty majú výrezy – súčiastka sa do nesprávneho slotu ani nedá zasunúť." });

  const DPATH = [["disk", "💾 disk"], ["ram", "📏 RAM"], ["cpu", "🧠 procesor"], ["gpu", "🎮 grafická karta"], ["mon", "🖥️ monitor"]];
  add("cestadat", { name: "Cesta dát pri spustení hry", ic: "🛣️",
    intro: "Keď spustíš hru, dáta putujú počítačom. Klikaním zoraď, kadiaľ idú: odkiaľ sa hra načíta, kde sa spracuje a kde ju uvidíš.",
    c: [{ k: "s", t: "seq", l: "Cesta dát:", o: DPATH }],
    f(s) { const A = ["disk", "ram", "cpu", "gpu", "mon"], n = s.s.filter((x, i) => A[i] === x).length;
      return { html: cards(A.map((x, i) => ({ e: s.s[i] ? (s.s[i] === x ? "✅" : "❌") : "⬜", t: (i + 1) + ". krok" }))), out: n === 5 ? ["ok", "✅ Hra beží!"] : null, v: { n, ok: n === 5 } }; },
    d: s => s.s ? `správne ${s.n} z 5 krokov` : "",
    g: [{ k: "snap", t: "Zoraď celú cestu dát <b>správne</b>.", ok: s => s.ok, sol: "disk → RAM → procesor → grafická karta → monitor" },
        { k: "pick", t: "Prečo sa hra najprv presunie do <b>RAM</b>?", o: ["RAM je oveľa rýchlejšia ako disk", "Disk je plný", "RAM je väčšia ako disk", "Nepresúva sa"], a: 0, sol: "procesor pracuje s rýchlou RAM" },
        { k: "pick", t: "Čo sa stane s dátami v RAM po vypnutí počítača?", o: ["Vymažú sa", "Ostanú tam navždy", "Presunú sa na monitor", "Vytlačia sa"], a: 0, sol: "RAM je dočasná pamäť" }],
    memo: ["Program: <b>disk → RAM → procesor</b>, obraz: <b>grafická karta → monitor</b>.", "<b>RAM</b> sa po vypnutí vymaže."], vedel: "Načítavacia obrazovka v hrách je presne čas, keď sa dáta presúvajú z disku do RAM." });

  /* ================= PRIMA 6.4 – CPU a RAM ================= */
  const APPS = [["hra", "🎮 hra", 5], ["chrome", "🌐 prehliadač, 20 kariet", 3], ["word", "📝 Word", 1], ["hudba", "🎵 hudba", .5], ["video", "🎬 strih videa", 4]];
  add("ram", { name: "Plná operačná pamäť", ic: "📏",
    intro: "Každý spustený program zaberá miesto v <b>RAM</b>. Keď RAM nestačí, počítač odkladá dáta na pomalý disk a <b>spomalí sa</b>. Vyber veľkosť RAM a spúšťaj programy.",
    c: [{ k: "ram", t: "one", l: "RAM:", o: [["4", "4 GB"], ["8", "8 GB"], ["16", "16 GB"]] }, { k: "app", t: "multi", l: "Spustené:", o: APPS.map(a => [a[0], a[1] + " (" + nf(a[2], a[2] % 1 ? 1 : 0) + " GB)"]) }],
    f(s) { const u = 2 + s.app.reduce((a, x) => a + APPS.find(y => y[0] === x)[2], 0), cap = +s.ram, sl = u > cap;
      return { html: `<div class="sx-bar${sl ? " over" : ""}"><i style="width:${Math.min(100, u / cap * 100)}%"></i></div><p class="sx-note">Windows sám zaberá 2 GB.</p>`, reads: [["obsadené", nf(u, 1) + " GB z " + cap + " GB", 1, sl]], out: sl ? ["bad", "🐢 RAM nestačí – počítač odkladá dáta na disk a seká sa."] : ["ok", "🚀 Všetko beží plynulo."], v: { u, cap, sl, n: s.app.length } }; },
    d: s => `${s.n} programov, ${nf(s.u, 1)}/${s.cap} GB${s.sl ? " – seká sa" : ""}`,
    g: [{ k: "snap", t: "Pri <b>8 GB</b> RAM spusti <b>hru</b> a čo najviac ďalších programov tak, aby sa počítač <b>nesekal</b>.", ok: s => s.cap === 8 && s.app.includes("hra") && !s.sl && s.u === 8, sol: "hra + Word (8 GB) alebo hra + hudba … presne 8 GB" },
        { k: "snap", t: "Pri <b>4 GB</b> RAM spusti hru a pozri sa, čo sa stane.", ok: s => s.cap === 4 && s.app.includes("hra") && s.sl, sol: "4 GB nestačí ani na hru" },
        { k: "pick", t: "Čo pomôže, keď je RAM plná?", o: ["Zavrieť nepotrebné programy alebo pridať RAM", "Kúpiť väčší monitor", "Vymeniť myš", "Zapnúť viac programov"], a: 0, sol: "zavrieť programy / viac RAM" }],
    memo: ["Spustené programy sú v <b>RAM</b>. Keď nestačí, počítač sa <b>spomalí</b>."], vedel: "Prehliadač s mnohými kartami vie zabrať viac pamäte ako hra." });

  const JOBS = [["j1", "🎬 strih videa (4 s)"], ["j2", "🎵 hudba (1 s)"], ["j3", "🛡️ antivírus (3 s)"], ["j4", "📝 pravopis (2 s)"]];
  add("jadra", { name: "Jadrá procesora", ic: "🧠",
    intro: "Procesor s viacerými <b>jadrami</b> robí viac vecí naraz. Rozdeľ úlohy medzi jadrá. Hotovo je, keď skončí <b>najvyťaženejšie</b> jadro.",
    c: [{ k: "n", t: "one", l: "Procesor:", o: [["1", "1 jadro"], ["2", "2 jadrá"], ["4", "4 jadrá"]] }, { k: "m", t: "each", l: "Úloha → jadro:", i: JOBS, o: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]] }],
    f(s) { const T = { j1: 4, j2: 1, j3: 3, j4: 2 }, n = +s.n, load = [0, 0, 0, 0], bad = [];
      JOBS.forEach(([k]) => { const c = +(s.m[k] || 1); if (c > n) bad.push(k); else load[c - 1] += T[k]; }); const t = Math.max(...load);
      return { html: `<div class="sx-cores">${load.slice(0, n).map((l, i) => `<div><b>jadro ${i + 1}</b><div class="sx-bar"><i style="width:${l / 10 * 100}%"></i></div><small>${l} s</small></div>`).join("")}</div>`, reads: [["hotovo za", bad.length ? "—" : t + " s", 1]], out: bad.length ? ["bad", "❌ Takéto jadro procesor nemá."] : null, v: { t: bad.length ? 99 : t, n } }; },
    d: s => `${s.n} jadrá, hotovo za ${s.t === 99 ? "—" : s.t + " s"}`,
    g: [{ k: "snap", t: "Na <b>2 jadrách</b> rozdeľ úlohy tak, aby bolo hotovo <b>čo najskôr</b>.", ok: s => s.n === 2 && s.t === 5, sol: "video + hudba na jedno (5 s), antivírus + pravopis na druhé (5 s)" },
        { k: "snap", t: "Na <b>4 jadrách</b> dosiahni najkratší možný čas.", ok: s => s.n === 4 && s.t === 4, sol: "každá úloha na inom jadre – 4 s (najdlhšia úloha)" },
        { k: "pick", t: "Prečo má viac jadier zmysel?", o: ["Procesor robí viac úloh naraz", "Počítač má viac pamäte", "Monitor je väčší", "Počítač menej hreje"], a: 0, sol: "paralelná práca" }],
    memo: ["Viac <b>jadier</b> = viac úloh naraz. Rýchlosť jadra udáva <b>frekvencia (GHz)</b>."], vedel: "Grafická karta má tisíce malých jadier – preto zvláda kresliť milióny pixelov naraz." });

  /* ================= PRIMA 6.5 – disk a grafika ================= */
  add("disky", { name: "HDD alebo SSD?", ic: "💽",
    intro: "Vyber disk a situáciu. <b>HDD</b> má točiace sa platne a hlavičku, <b>SSD</b> je bez pohyblivých častí. Sleduj rýchlosť, hluk a čo sa stane pri páde notebooku.",
    c: [{ k: "d", t: "one", l: "Disk:", o: [["hdd", "HDD 2 TB (60 €)"], ["ssd", "SSD 1 TB (70 €)"]] }, { k: "sit", t: "one", l: "Situácia:", o: [["start", "spúšťam Windows"], ["pad", "notebook spadol zo stola"], ["film", "ukladám 300 filmov"]] }],
    f(s) { const h = s.d === "hdd", R = { start: h ? ["warn", "⏳ Windows sa spúšťa 50 s, disk šramotí."] : ["ok", "🚀 Windows je pripravený za 10 s, ticho."], pad: h ? ["bad", "💥 Hlavička poškriabala platne – časť dát je stratená."] : ["ok", "✅ SSD nemá pohyblivé časti, dáta sú v poriadku."], film: h ? ["ok", "✅ 2 TB stačia – HDD je lacnejší na veľa miesta."] : ["bad", "❌ 1 TB na 300 filmov nestačí."] }[s.sit];
      return { html: `<div class="sx-pc">${h ? "💿⚙️" : "🟩💾"}</div>`, out: R, v: { res: R[0] } }; },
    d: s => `${s.d.toUpperCase()}, ${s.sit}: ${s.res === "ok" ? "dobre" : "problém"}`,
    g: [{ k: "snap", t: "Vyber disk, ktorý prežije <b>pád notebooku</b>.", ok: s => s.d === "ssd" && s.sit === "pad", sol: "SSD" },
        { k: "snap", t: "Vyber disk na <b>300 filmov</b> za dobrú cenu.", ok: s => s.d === "hdd" && s.sit === "film", sol: "HDD 2 TB – lacné veľké úložisko" },
        { k: "pick", t: "Prečo je SSD rýchlejší ako HDD?", o: ["Nemá pohyblivé časti, dáta číta elektronicky", "Je väčší", "Točí sa rýchlejšie", "Je drahší"], a: 0, sol: "elektronická pamäť, nič sa netočí" }],
    memo: ["<b>SSD</b>: rýchly, tichý, odolný. <b>HDD</b>: pomalší, ale lacnejší na veľkú kapacitu."], vedel: "Platne v HDD sa točia rýchlosťou až 7 200 otáčok za minútu." });

  add("grafika", { name: "Nastavenia grafiky v hre", ic: "🎮",
    intro: "Hra beží plynulo, keď má aspoň <b>60 snímok za sekundu (FPS)</b>. Vyber grafickú kartu, rozlíšenie a detaily a sleduj FPS.",
    c: [{ k: "gpu", t: "one", l: "Grafická karta:", o: [["int", "integrovaná"], ["mid", "stredná"], ["top", "najvýkonnejšia"]] }, { k: "res", t: "one", l: "Rozlíšenie:", o: [["hd", "HD"], ["fhd", "Full HD"], ["4k", "4K"]] }, { k: "det", t: "one", l: "Detaily:", o: [["nizke", "nízke"], ["stred", "stredné"], ["ultra", "ultra"]] }],
    f(s) { const fps = Math.round({ int: 40, mid: 120, top: 260 }[s.gpu] / { hd: 1, fhd: 1.7, "4k": 4.2 }[s.res] / { nizke: 1, stred: 1.5, ultra: 2.4 }[s.det]);
      return { html: meter("Plynulosť (60 FPS = 100 %)", fps / 60 * 100), reads: [["FPS", fps, 1, fps < 30]], out: fps >= 60 ? ["ok", "✅ Plynulé."] : fps >= 30 ? ["warn", "⚠️ Hrateľné, ale trhá sa."] : ["bad", "❌ Hra sa seká."], v: { fps } }; },
    d: s => `${s.gpu}, ${s.res}, ${s.det} → ${s.fps} FPS`,
    g: [{ k: "snap", t: "S <b>integrovanou</b> grafikou nastav hru tak, aby bola aspoň hrateľná (30 FPS a viac).", ok: s => s.gpu === "int" && s.fps >= 30, sol: "HD a nízke detaily (40 FPS)" },
        { k: "snap", t: "Nastav <b>4K a ultra</b> detaily tak, aby hra bežala aspoň na 25 FPS.", ok: s => s.res === "4k" && s.det === "ultra" && s.fps >= 25, sol: "najvýkonnejšia karta (26 FPS)" },
        { k: "pick", t: "Čo najviac zaťaží grafickú kartu?", o: ["Vysoké rozlíšenie a ultra detaily", "Hlasná hudba v hre", "Veľa uložených hier", "Pomalý internet"], a: 0, sol: "viac pixelov a detailov" }],
    memo: ["<b>Grafická karta</b> kreslí obraz. Viac pixelov a detailov = menej <b>FPS</b>."], vedel: "Grafické karty sa dnes používajú aj na umelú inteligenciu – vedia počítať tisíce vecí naraz." });

  /* ================= PRIMA 7.1 – pripojenie ================= */
  const PERI = [["mys", "🖱️ myš"], ["mon", "🖥️ monitor"], ["sluch", "🎧 slúchadlá"], ["net", "🌐 internetový kábel"]], PORTS = [["usb", "USB"], ["hdmi", "HDMI"], ["jack", "jack 3,5 mm"], ["rj45", "RJ-45"]];
  add("porty", { name: "Kam to zapojím?", ic: "🔌",
    intro: "Každé zariadenie má svoj <b>konektor</b>. Zapoj periférie do správnych portov na zadnej strane počítača.",
    c: [{ k: "m", t: "each", l: "Zariadenie → port:", i: PERI, o: PORTS }],
    f(s) { const A = { mys: "usb", mon: "hdmi", sluch: "jack", net: "rj45" }, n = PERI.filter(([k]) => s.m[k] === A[k]).length;
      return { html: cards(PERI.map(([k, l]) => ({ e: s.m[k] ? (s.m[k] === A[k] ? "✅" : "❌") : "⬜", t: l, s: s.m[k] ? PORTS.find(p => p[0] === s.m[k])[1] : "nezapojené" }))), out: n === 4 ? ["ok", "✅ Všetko funguje."] : null, v: { n } }; },
    d: s => `správne ${s.n} zo 4`,
    g: [{ k: "snap", t: "Zapoj <b>všetky 4</b> zariadenia správne.", ok: s => s.n === 4, sol: "myš USB, monitor HDMI, slúchadlá jack, internet RJ-45" },
        { k: "pick", t: "Ktorý konektor prenáša <b>obraz aj zvuk</b> do televízora?", o: ["HDMI", "jack 3,5 mm", "RJ-45", "USB 2.0"], a: 0, sol: "HDMI" },
        { k: "pick", t: "Prečo je <b>USB</b> taký rozšírený?", o: ["Pripojíš ním takmer všetko a funguje hneď", "Je najstarší", "Prenáša len internet", "Je určený iba pre myš"], a: 0, sol: "univerzálny port" }],
    memo: ["<b>USB</b> – univerzálny, <b>HDMI</b> – obraz a zvuk, <b>jack</b> – slúchadlá, <b>RJ-45</b> – sieť."], vedel: "USB znamená Universal Serial Bus – univerzálna zbernica." });

  add("parovanie", { name: "Párovanie cez Bluetooth", ic: "🔵",
    intro: "Bezdrôtové slúchadlá treba so zariadením <b>spárovať</b>. Zoraď kroky. Ak ich urobíš v zlom poradí, slúchadlá sa nepripoja.",
    c: [{ k: "s", t: "seq", l: "Postup:", o: [["bt", "📱 zapnem Bluetooth v mobile"], ["rez", "🎧 slúchadlá do režimu párovania"], ["hlad", "🔍 hľadám zariadenia"], ["vyb", "👆 vyberiem slúchadlá v zozname"], ["hraj", "🎵 pustím hudbu"]] }],
    f(s) { const i = x => s.s.indexOf(x); const ok = i("bt") >= 0 && i("rez") >= 0 && i("hlad") > Math.max(i("bt"), i("rez")) && i("vyb") > i("hlad") && i("hraj") > i("vyb");
      return { html: `<div class="sx-pc ${ok ? "on" : ""}">🎧 ${ok ? "🎶 Hrá!" : "nepripojené"}</div>`, out: !ok && s.s.length === 5 ? ["bad", "❌ Slúchadlá sa v zozname nezobrazili – najprv musí byť zapnutý Bluetooth aj režim párovania."] : null, v: { ok } }; },
    d: s => s.ok ? "spárované" : "nespárované",
    g: [{ k: "snap", t: "Spáruj slúchadlá a pusti hudbu.", ok: s => s.ok, sol: "Bluetooth + párovací režim → hľadať → vybrať → hudba" },
        { k: "pick", t: "Na akú vzdialenosť funguje Bluetooth zvyčajne?", o: ["asi 10 metrov", "asi 10 kilometrov", "na celom svete", "len pri dotyku"], a: 0, sol: "okolo 10 m" },
        { k: "pick", t: "Musíš párovať slúchadlá <b>pri každom</b> zapnutí?", o: ["Nie, stačí raz – potom sa pripoja samy", "Áno, vždy", "Áno, aj s heslom", "Nie, Bluetooth netreba"], a: 0, sol: "párovanie sa zapamätá" }],
    memo: ["<b>Bluetooth</b> – bezdrôtové pripojenie na krátku vzdialenosť, zariadenia sa raz <b>spárujú</b>."], vedel: "Bluetooth je pomenovaný po dánskom kráľovi Haraldovi Modrozubom, ktorý zjednotil kmene – tak ako Bluetooth zariadenia." });

  /* ================= PRIMA 7.2 – periférie ================= */
  add("tlaciarne", { name: "Ktorá tlačiareň sa oplatí?", ic: "🖨️",
    intro: "Vyber tlačiareň podľa toho, čo a koľko tlačíš. Sleduj <b>cenu za rok</b> (tlačiareň + atrament alebo toner).",
    c: [{ k: "t", t: "one", l: "Tlačiareň:", o: [["atr", "atramentová (50 €, 10 centov/strana)"], ["las", "laserová (150 €, 2 centy/strana)"], ["3d", "3D tlačiareň (300 €)"]] }, { k: "n", t: "num", l: "Strán za rok:", min: 0, max: 3000, def: 200, s: 100, u: "strán" }, { k: "foto", t: "one", l: "Tlačím aj farebné fotky:", o: [["nie", "nie"], ["ano", "áno"]] }],
    f(s) { const c = s.t === "atr" ? 50 + s.n * .1 : s.t === "las" ? 150 + s.n * .02 : 300; const warn = s.t === "3d" ? "3D tlačiareň netlačí na papier – vyrába predmety." : s.t === "las" && s.foto === "ano" ? "Bežná laserová tlačiareň je čiernobiela – fotky nevytlačí." : "";
      return { reads: [["cena za rok", nf(c, 0) + " €", 1]], out: warn ? ["bad", "❌ " + warn] : null, v: { c: Math.round(c), ok: !warn } }; },
    d: s => `${s.t}, ${s.n} strán, ${s.ok ? nf(s.c) + " €" : "nevhodná"}`,
    g: [{ k: "snap", t: "Tlačíš <b>3 000 strán</b> úloh ročne, bez fotiek. Vyber <b>lacnejšiu</b> tlačiareň.", ok: s => s.n === 3000 && s.t === "las" && s.ok, sol: "laserová: 210 € (atramentová by stála 350 €)" },
        { k: "snap", t: "Tlačíš <b>200 strán</b> a aj <b>farebné fotky</b>. Vyber vhodnú a lacnú tlačiareň.", ok: s => s.n === 200 && s.foto === "ano" && s.t === "atr", sol: "atramentová – 70 €" },
        { k: "pick", t: "Čo vyrába <b>3D tlačiareň</b>?", o: ["Predmety z plastu po vrstvách", "Plagáty", "Fotky", "Knihy"], a: 0, sol: "trojrozmerné predmety" }],
    memo: ["<b>Atramentová</b>: lacná tlačiareň, drahé strany, fotky. <b>Laserová</b>: lacné strany, veľa textu."], vedel: "Atrament do tlačiarne je na liter drahší ako parfum." });

  add("pracovisko", { name: "Zostav pracovisko", ic: "🧑‍💻",
    intro: "Traja ľudia potrebujú počítač na rôznu prácu. Vyber povolanie a periférie, ktoré mu kúpiš. Zbytočné veci stoja peniaze navyše.",
    c: [{ k: "kto", t: "one", l: "Pre koho:", o: [["you", "📹 youtuber"], ["graf", "🎨 grafička"], ["uct", "📊 účtovníčka"]] }, { k: "p", t: "multi", l: "Periférie:", o: [["kam", "📷 webkamera"], ["mik", "🎤 mikrofón"], ["tab", "✏️ grafický tablet"], ["sken", "📠 skener"], ["tl", "🖨️ tlačiareň"], ["volant", "🏎️ herný volant"]] }],
    f(s) { const need = { you: ["kam", "mik"], graf: ["tab", "sken"], uct: ["tl", "sken"] }[s.kto], miss = need.filter(x => !has(s.p, x)), extra = s.p.filter(x => !has(need, x));
      return { html: meter("Spokojnosť", Math.max(0, 100 - miss.length * 40 - extra.length * 15)), out: miss.length ? ["bad", "❌ Niečo podstatné chýba."] : extra.length ? ["warn", "⚠️ Funguje to, ale niečo je zbytočné."] : ["ok", "✅ Presne podľa potreby."], v: { exact: !miss.length && !extra.length } }; },
    d: s => `${s.kto}: ${s.p.join(", ") || "nič"}`,
    g: [{ k: "snap", t: "Zostav pracovisko pre <b>youtubera</b> presne podľa potreby.", ok: s => s.kto === "you" && s.exact, sol: "webkamera + mikrofón" },
        { k: "snap", t: "Zostav pracovisko pre <b>grafičku</b>, ktorá kreslí a digitalizuje skice.", ok: s => s.kto === "graf" && s.exact, sol: "grafický tablet + skener" },
        { k: "pick", t: "Čo robí <b>skener</b>?", o: ["Prevedie papierový dokument do počítača", "Tlačí na papier", "Nahráva zvuk", "Kreslí do počítača"], a: 0, sol: "digitalizuje papier" }],
    memo: ["Periférie vyberaj podľa <b>práce</b>, ktorú budeš robiť."], vedel: "Grafický tablet rozozná aj silu tlaku pera – čiara je hrubšia, keď viac pritlačíš." });

  /* ================= PRIMA 7.3 – nákup periférií ================= */
  const MICE = [{ n: "Myš A", c: 9, dpi: 1000, bez: 0, hod: 3.1, r: 12 }, { n: "Myš B", c: 19, dpi: 1600, bez: 1, hod: 4.6, r: 840 }, { n: "Myš C", c: 45, dpi: 16000, bez: 1, hod: 4.8, r: 2300 }, { n: "Myš D", c: 15, dpi: 1200, bez: 1, hod: 5.0, r: 3 }];
  add("eshop", { name: "Nákup myši v e-shope", ic: "🛒",
    intro: "Kupuješ bezdrôtovú myš. Nastav <b>filtre</b> a zoradenie. Pozor na hodnotenia: 5 hviezd od 3 ľudí je menej isté ako 4,6 od stoviek ľudí.",
    c: [{ k: "max", t: "num", l: "Cena do:", min: 10, max: 50, def: 50, s: 5, u: "€" }, { k: "bez", t: "one", l: "Bezdrôtová:", o: [["", "je mi to jedno"], ["1", "áno"]] }, { k: "sort", t: "one", l: "Zoradiť:", o: [["c", "od najlacnejšej"], ["h", "podľa hodnotenia"], ["r", "podľa počtu recenzií"]] }],
    f(s) { const L = MICE.filter(m => m.c <= s.max && (!s.bez || m.bez)).sort((a, b) => s.sort === "c" ? a.c - b.c : s.sort === "h" ? b.hod - a.hod : b.r - a.r);
      return { html: `<ol class="sx-res">${L.map(m => `<li><b>${m.n}</b> – ${m.c} € · ${m.bez ? "bezdrôtová" : "s káblom"} · ⭐ ${nf(m.hod, 1)} (${m.r} recenzií)</li>`).join("") || "<li>Nič nevyhovuje.</li>"}</ol>`, v: { first: L[0] ? L[0].n : "", n: L.length } }; },
    d: s => `prvá: ${s.first || "nič"} (${s.n} myší)`,
    g: [{ k: "snap", t: "Nastav filtre tak, aby bola <b>prvá</b> bezdrôtová myš do 20 € s <b>najdôveryhodnejším</b> hodnotením (veľa recenzií).", ok: s => s.first === "Myš B" && s.max <= 20, sol: "do 20 €, bezdrôtová, podľa počtu recenzií → Myš B" },
        { k: "snap", t: "Nájdi <b>najlacnejšiu</b> bezdrôtovú myš.", ok: s => s.first === "Myš D", sol: "bezdrôtová, od najlacnejšej → Myš D (15 €)" },
        { k: "pick", t: "Prečo nedôverovať hodnoteniu ⭐ 5,0 od <b>3 ľudí</b>?", o: ["Málo recenzií – môžu byť náhodné alebo falošné", "5 hviezd je zlé hodnotenie", "Recenzie píšu len roboty", "Dá sa mu veriť úplne"], a: 0, sol: "malá vzorka" }],
    memo: ["V e-shope používaj <b>filtre</b> a sleduj <b>počet</b> recenzií, nie len hviezdy."], vedel: "Porovnávače cien ukážu, v ktorom obchode je ten istý výrobok najlacnejší." });

  add("obchod", { name: "Je e-shop dôveryhodný?", ic: "🏪",
    intro: "Našiel si slúchadlá o polovicu lacnejšie. Skontroluj obchod. Nastav, čo vidíš na stránke, a sleduj, či sa dá nakúpiť bezpečne.",
    c: [{ k: "https", t: "one", l: "Adresa:", o: [["ano", "🔒 https://"], ["nie", "⚠️ http://"]] }, { k: "kont", t: "one", l: "Kontakt a IČO:", o: [["ano", "uvedené"], ["nie", "chýbajú"]] }, { k: "plat", t: "one", l: "Platba:", o: [["dob", "dobierka aj karta"], ["prev", "len vopred na účet do zahraničia"]] }, { k: "cena", t: "one", l: "Cena:", o: [["bez", "bežná"], ["90", "−90 %"]] }],
    f(s) { let p = 0; p += s.https === "ano" ? 20 : 0; p += s.kont === "ano" ? 30 : 0; p += s.plat === "dob" ? 30 : 0; p += s.cena === "bez" ? 20 : 0;
      return { html: meter("Dôveryhodnosť", p), out: [p === 100 ? "ok" : p >= 60 ? "warn" : "bad", p === 100 ? "✅ Bezpečný obchod." : p >= 60 ? "⚠️ Over si obchod ešte inde." : "❌ Vyzerá to na podvod."], v: { p } }; },
    d: s => `dôveryhodnosť ${s.p} %`,
    g: [{ k: "snap", t: "Nastav obchod, v ktorom sa dá nakupovať <b>bezpečne</b>.", ok: s => s.p === 100, sol: "https, kontakt a IČO, dobierka, bežná cena" },
        { k: "snap", t: "Nastav typický <b>podvodný</b> e-shop (do 20 %).", ok: s => s.p <= 20, sol: "bez kontaktu, platba vopred do zahraničia, −90 %" },
        { k: "pick", t: "Prečo je podozrivá zľava <b>−90 %</b>?", o: ["Podvodníci lákajú nereálne nízkou cenou", "Zľavy sú zakázané", "Lebo tovar je pokazený", "Nie je podozrivá"], a: 0, sol: "príliš dobré, aby to bola pravda" }],
    memo: ["Dôveryhodný e-shop: <b>https</b>, kontakt a <b>IČO</b>, platba na dobierku, reálne ceny."], vedel: "Pri nákupe cez internet má zákazník na Slovensku 14 dní na vrátenie tovaru bez udania dôvodu." });

  /* ================= PRIMA 7.4 – tlačiareň ================= */
  add("instaltlac", { name: "Pridanie tlačiarne vo Windows", ic: "⚙️",
    intro: "Nová tlačiareň neprišla s CD. Zoraď kroky inštalácie. Ak niečo vynecháš, Windows tlačiareň nenájde alebo nebude tlačiť.",
    c: [{ k: "s", t: "seq", l: "Postup:", o: [["kab", "🔌 zapojím kábel a zapnem tlačiareň"], ["nast", "⚙️ Nastavenia → Tlačiarne a skenery"], ["prid", "➕ Pridať zariadenie"], ["ovl", "⬇️ stiahnem ovládač zo stránky výrobcu"], ["test", "📄 vytlačím skúšobnú stranu"]] }],
    f(s) { const i = x => s.s.indexOf(x); const ok = i("kab") === 0 && i("nast") < i("prid") && i("ovl") > 0 && i("test") === s.s.length - 1 && s.s.length === 5;
      return { html: `<div class="sx-pc ${ok ? "on" : ""}">🖨️ ${ok ? "📄 Skúšobná strana vytlačená!" : "nenainštalovaná"}</div>`, out: s.s.length === 5 && !ok ? ["bad", "❌ Niečo je v zlom poradí – tlačiareň musí byť pripojená ako prvá a skúšobná strana je na konci."] : null, v: { ok } }; },
    d: s => s.ok ? "nainštalovaná" : "nehotová",
    g: [{ k: "snap", t: "Nainštaluj tlačiareň v správnom poradí.", ok: s => s.ok, sol: "kábel → Nastavenia → Pridať → ovládač → skúšobná strana" },
        { k: "pick", t: "Čo je <b>ovládač</b> (driver)?", o: ["Program, cez ktorý sa Windows dorozumie so zariadením", "Kábel k tlačiarni", "Tlačidlo na tlačiarni", "Papier"], a: 0, sol: "softvér pre zariadenie" },
        { k: "pick", t: "Odkiaľ stiahneš ovládač <b>bezpečne</b>?", o: ["Zo stránky výrobcu tlačiarne", "Z neznámej stránky „ovladace-zadarmo“", "Z e-mailu od cudzieho", "Odkiaľkoľvek"], a: 0, sol: "od výrobcu" }],
    memo: ["Nové zariadenie: <b>pripojiť → pridať vo Windows → ovládač → test</b>."], vedel: "Windows väčšinou ovládač nájde sám cez Windows Update." });

  const JB = [["a", "📄 referát (3 strany)"], ["b", "🖼️ plagát (1 strana, farebne)"], ["c", "📄 test (2 strany)"]];
  add("front", { name: "Front tlače", ic: "📑",
    intro: "Na tlačiareň čakajú 3 úlohy vo <b>fronte</b>. Tlačiareň hlási problém. Rozhodni, čo urobíš s tlačiarňou a s úlohami, aby sa vytlačilo, čo treba.",
    c: [{ k: "pr", t: "one", l: "Hlásenie:", o: [["papier", "📭 došiel papier"], ["farba", "🎨 došla farebná náplň"], ["zasek", "⚠️ zaseknutý papier"]] }, { k: "fix", t: "one", l: "Urobím:", o: [["dopl", "doplním papier"], ["vym", "vymením náplň"], ["vyber", "opatrne vyberiem papier"], ["nic", "nič, kliknem Tlačiť znova"]] }, { k: "zr", t: "multi", l: "Zruším úlohu:", o: JB }],
    f(s) { const okfix = { papier: "dopl", farba: "vym", zasek: "vyber" }[s.pr] === s.fix; const pr = JB.filter(([k]) => !has(s.zr, k)).filter(([k]) => okfix || (s.pr === "farba" && k !== "b")).map(x => x[0]);
      return { html: cards(JB.map(([k, l]) => ({ e: has(s.zr, k) ? "🚫" : pr.includes(k) ? "✅" : "⏳", t: l, s: has(s.zr, k) ? "zrušená" : pr.includes(k) ? "vytlačená" : "čaká" }))), v: { okfix, pr, pages: pr.reduce((a, k) => a + { a: 3, b: 1, c: 2 }[k], 0) } }; },
    d: s => `vytlačené: ${s.pr.join(", ") || "nič"} (${s.pages} strán)`,
    g: [{ k: "snap", t: "Došiel papier. Odstráň problém a vytlač <b>všetko</b>.", ok: s => s.okfix && s.pr.length === 3, sol: "doplniť papier, nič nerušiť" },
        { k: "snap", t: "Došla <b>farebná</b> náplň a novú nemáš. Zariaď, aby sa vytlačil referát a test a plagát sa <b>zrušil</b>.", ok: s => !s.okfix && s.pr.length === 2 && !s.pr.includes("b") && s.pages === 5, sol: "zrušiť plagát – čiernobiele úlohy prejdú" },
        { k: "pick", t: "Čo je <b>front tlače</b>?", o: ["Poradie dokumentov, ktoré čakajú na tlač", "Predná strana tlačiarne", "Druh papiera", "Ovládač tlačiarne"], a: 0, sol: "čakáreň úloh" }],
    memo: ["<b>Front tlače</b> – úlohy čakajú v poradí, dajú sa pozastaviť alebo zrušiť."], vedel: "Zaseknutý papier vyťahuj v smere, ktorým ide tlačiarňou – inak sa roztrhne." });

  /* ================= PRIMA 8.1 – malvér ================= */
  add("sirenie", { name: "Ako sa šíri vírus", ic: "🦠",
    intro: "V triede je 12 počítačov. Jeden je nakazený. Vyber, čo ľudia v triede robia, a sleduj, koľko počítačov sa nakazí.",
    c: [{ k: "a", t: "multi", l: "Žiaci v triede:", o: [["usb", "💾 požičiavajú si USB kľúč"], ["prilohy", "📎 otvárajú prílohy od neznámych"], ["crack", "🏴‍☠️ sťahujú hry zadarmo z pirátskych stránok"]] }, { k: "av", t: "one", l: "Antivírus:", o: [["nie", "vypnutý"], ["ano", "zapnutý a aktuálny"]] }],
    f(s) { let r = 1 + s.a.length * 3.5; if (s.av === "ano") r = Math.max(1, r / 4); const n = Math.min(12, Math.round(r));
      return { html: `<div class="sx-lab-grid">${[...Array(12).keys()].map(i => `<span>${i < n ? "🦠" : "💻"}</span>`).join("")}</div>`, reads: [["nakazené počítače", n + " / 12", 1, n > 3]], v: { n } }; },
    d: s => `nakazených ${s.n} z 12`,
    g: [{ k: "snap", t: "Ukáž, čo sa stane, keď žiaci robia <b>všetky tri</b> riskantné veci bez antivírusu.", ok: s => s.n === 12, sol: "všetky 3 zlozvyky, antivírus vypnutý" },
        { k: "snap", t: "Hoci si žiaci požičiavajú USB kľúč, zariaď, aby ostal nakazený len <b>1 počítač</b>.", ok: s => s.a.includes("usb") && s.n === 1, sol: "zapnúť antivírus, ostatné zlozvyky nerobiť" },
        { k: "pick", t: "Ktorý malvér <b>zašifruje súbory</b> a pýta výkupné?", o: ["ransomvér", "spyware", "adware", "počítačová hra"], a: 0, sol: "ransomvér" }],
    memo: ["Malvér sa šíri cez <b>USB, prílohy, pirátske programy</b>.", "<b>Antivírus</b> a opatrnosť šírenie zastavia."], vedel: "Prvý počítačový vírus pre osobné počítače Brain vznikol v roku 1986 v Pakistane." });

  const FILES = [["f1", "📄 ulohy.docx"], ["f2", "🎮 hra_zadarmo.exe"], ["f3", "🖼️ dovolenka.jpg"], ["f4", "📎 faktura.pdf.exe"], ["f5", "🎵 pesnicka.mp3"]];
  add("antivir", { name: "Antivírusová kontrola", ic: "🛡️",
    intro: "Antivírus našiel podozrivé súbory. Pri každom rozhodni: <b>nechať</b>, dať do <b>karantény</b> alebo <b>zmazať</b>. Pozor na súbory, ktoré sa tvária ako dokument, ale sú to programy (.exe).",
    c: [{ k: "m", t: "each", l: "Súbory:", i: FILES, o: [["ok", "✅ nechať"], ["kar", "📦 karanténa"], ["del", "🗑 zmazať"]] }],
    f(s) { const bad = ["f2", "f4"]; let safe = 100, lost = 0; FILES.forEach(([k]) => { const v = s.m[k] || "ok"; if (bad.includes(k) && v === "ok") safe -= 50; if (!bad.includes(k) && v !== "ok") lost++; });
      return { html: meter("Bezpečnosť počítača", safe), reads: [["zbytočne odstránené", lost, 0, lost]], v: { safe, lost } }; },
    d: s => `bezpečnosť ${s.safe} %, odstránené dobré ${s.lost}`,
    g: [{ k: "snap", t: "Odstráň nebezpečné súbory (karanténa alebo zmazanie) a dobré <b>nechaj</b>.", ok: s => s.safe === 100 && s.lost === 0, sol: "hra_zadarmo.exe a faktura.pdf.exe preč, ostatné nechať" },
        { k: "pick", t: "Prečo je <b>faktura.pdf.exe</b> nebezpečná?", o: ["Skutočná prípona je .exe – je to program", "PDF súbory sú vždy vírusy", "Lebo je to faktúra", "Nie je nebezpečná"], a: 0, sol: "dvojitá prípona" },
        { k: "pick", t: "Čo je <b>karanténa</b>?", o: ["Bezpečné miesto, kde súbor nemôže škodiť", "Kôš", "Zálohovací disk", "Priečinok na hry"], a: 0, sol: "izolácia súboru" }],
    memo: ["Pozor na <b>.exe</b> a dvojité prípony.", "<b>Karanténa</b> izoluje podozrivý súbor."], vedel: "Windows skrýva známe prípony súborov – zapni ich zobrazovanie a podvodníka spoznáš ľahšie." });

  /* ================= PRIMA 8.2 – ochrana ================= */
  add("zaloha", { name: "Plán zálohovania", ic: "💾",
    intro: "Nastav, ako často a kam zálohuješ fotky a projekty. Potom sa stane nehoda. Zistíš, koľko práce prídeš.",
    c: [{ k: "ako", t: "one", l: "Zálohujem:", o: [["nik", "nikdy"], ["mes", "raz za mesiac"], ["den", "každý deň automaticky"]] }, { k: "kam", t: "multi", l: "Kam:", o: [["usb", "💾 USB disk doma"], ["cloud", "☁️ cloud"]] }, { k: "neh", t: "one", l: "Nehoda:", o: [["disk", "💥 pokazil sa disk"], ["vir", "🔒 ransomvér zašifroval aj USB disk"], ["pozar", "🔥 požiar v byte"]] }],
    f(s) { let lostDays = s.ako === "nik" || !s.kam.length ? 365 : s.ako === "mes" ? 15 : 1; const surv = s.neh === "disk" ? s.kam.length > 0 : s.neh === "vir" || s.neh === "pozar" ? has(s.kam, "cloud") : false; if (!surv) lostDays = 365;
      return { html: meter("Zachránené dáta", Math.max(0, 100 - lostDays / 365 * 100)), reads: [["stratená práca", lostDays >= 365 ? "všetko" : lostDays + " dní", 1, lostDays > 7]], v: { lost: lostDays, neh: s.neh } }; },
    d: s => `${s.neh}: stratené ${s.lost >= 365 ? "všetko" : s.lost + " dní"}`,
    g: [{ k: "snap", t: "Nastav zálohovanie tak, aby si pri <b>požiari</b> prišiel najviac o <b>1 deň</b> práce.", ok: s => s.neh === "pozar" && s.lost === 1, sol: "denne + cloud" },
        { k: "snap", t: "Ukáž, že USB disk doma <b>nestačí</b> pri ransomvéri.", ok: s => s.neh === "vir" && s.lost >= 365, sol: "len USB disk" },
        { k: "pick", t: "Prečo mať zálohu aj <b>mimo domu</b>?", o: ["Pri požiari alebo krádeži doma zostane", "Je rýchlejšia", "Je zadarmo", "Nie je to potrebné"], a: 0, sol: "pravidlo 3-2-1" }],
    memo: ["Zálohuj <b>pravidelne</b> a <b>na viac miest</b> – aspoň jedno mimo domu."], vedel: "Ľudia sa delia na dve skupiny: tí, čo zálohujú, a tí, čo budú zálohovať." });

  add("aktualizacie", { name: "Aktualizácie a diery", ic: "🔄",
    intro: "V programoch sa objavujú bezpečnostné <b>diery</b>. Výrobca ich opraví <b>aktualizáciou</b>. Nastav, ako sa aktualizuješ, a sleduj, koľko dier zostane otvorených po roku.",
    c: [{ k: "win", t: "one", l: "Windows:", o: [["auto", "automaticky"], ["odkl", "stále odkladám"]] }, { k: "app", t: "one", l: "Aplikácie:", o: [["auto", "automaticky"], ["nie", "nikdy"]] }, { k: "stary", t: "one", l: "Starý Windows 7:", o: [["nie", "nemám"], ["ano", "stále používam"]] }],
    f(s) { const d = (s.win === "auto" ? 0 : 12) + (s.app === "auto" ? 0 : 8) + (s.stary === "ano" ? 30 : 0);
      return { html: `<div class="sx-lab-grid">${[...Array(Math.min(50, d)).keys()].map(() => "<span>🕳️</span>").join("") || "<span>🛡️</span>"}</div>`, reads: [["otvorené diery", d, 1, d > 0]], v: { d } }; },
    d: s => `${s.d} otvorených dier`,
    g: [{ k: "snap", t: "Nastav všetko tak, aby nezostala <b>žiadna</b> diera.", ok: s => s.d === 0, sol: "všetko automaticky, žiadny Windows 7" },
        { k: "pick", t: "Prečo je nebezpečný <b>Windows 7</b>?", o: ["Výrobca ho už neopravuje – diery zostávajú", "Je pomalý", "Nemá farebné ikony", "Nie je nebezpečný"], a: 0, sol: "skončila podpora" },
        { k: "pick", t: "Čo opravujú bezpečnostné aktualizácie?", o: ["Chyby, cez ktoré môže prísť útočník", "Pomalý internet", "Zabudnuté heslá", "Rozbitý monitor"], a: 0, sol: "bezpečnostné diery" }],
    memo: ["<b>Aktualizácie</b> zapínaj automaticky – opravujú bezpečnostné diery."], vedel: "Podpora Windows 7 skončila v januári 2020 – odvtedy nedostáva opravy." });

  /* ================= PRIMA 8.3 – autorské práva ================= */
  add("cc", { name: "Skladač licencie Creative Commons", ic: "🅭",
    intro: "Nakreslil si obrázok a chceš ho zdieľať. Poskladaj licenciu <b>Creative Commons</b>: <b>BY</b> – uveď autora, <b>NC</b> – nie na zárobok, <b>ND</b> – nemeniť, <b>SA</b> – zdieľaj rovnako.",
    c: [{ k: "l", t: "multi", l: "Podmienky:", o: [["NC", "NC – nekomerčne"], ["ND", "ND – bez úprav"], ["SA", "SA – zdieľať rovnako"]] }],
    f(s) { const err = has(s.l, "ND") && has(s.l, "SA"); const name = "CC BY" + (has(s.l, "NC") ? "-NC" : "") + (has(s.l, "ND") ? "-ND" : "") + (has(s.l, "SA") ? "-SA" : "");
      const U = [["📚 škola ho dá do prezentácie", true], ["💰 firma ho vytlačí na tričká na predaj", !has(s.l, "NC")], ["✏️ niekto ho prefarbí", !has(s.l, "ND")]];
      return { html: err ? "" : `<div class="sx-addr big">🅭 ${name}</div>` + cards(U.map(([t, ok]) => ({ e: ok ? "✅" : "⛔", t }))), out: err ? ["bad", "❌ ND a SA sa nedajú spojiť – keď sa dielo nesmie meniť, nemá čo „zdieľať rovnako“."] : ["", "Vždy treba uviesť autora (BY)."], v: { name: err ? "chyba" : name } }; },
    d: s => s.name,
    g: [{ k: "snap", t: "Nastav licenciu: obrázok môžu všetci <b>upravovať</b>, ale <b>nie predávať</b>.", ok: s => s.name === "CC BY-NC" || s.name === "CC BY-NC-SA", sol: "CC BY-NC (prípadne s SA)" },
        { k: "snap", t: "Nastav <b>najprísnejšiu</b> licenciu CC.", ok: s => s.name === "CC BY-NC-ND", sol: "CC BY-NC-ND" },
        { k: "pick", t: "Čo znamená skratka <b>BY</b>?", o: ["Treba uviesť autora", "Treba zaplatiť", "Nesmie sa meniť", "Platí len na Slovensku"], a: 0, sol: "uvedenie autora" }],
    memo: ["<b>Creative Commons</b>: BY autor, NC nekomerčne, ND bez úprav, SA zdieľať rovnako."], vedel: "Aj Wikipédia používa licenciu CC BY-SA – jej texty smieš použiť, ak uvedieš zdroj." });

  add("smiem", { name: "Smiem to použiť v projekte?", ic: "⚖️",
    intro: "Robíš školskú prezentáciu a plagát na predaj na jarmoku. Vyber obrázok, jeho licenciu a či uvedieš autora. Sleduj, či je to v poriadku.",
    c: [{ k: "kde", t: "one", l: "Použitie:", o: [["skola", "📚 školská prezentácia"], ["predaj", "💰 plagát na predaj"]] }, { k: "lic", t: "one", l: "Obrázok:", o: [["moj", "vlastná fotka"], ["ccby", "CC BY"], ["ccnc", "CC BY-NC"], ["copy", "© všetky práva vyhradené"]] }, { k: "aut", t: "one", l: "Autora:", o: [["ano", "uvediem"], ["nie", "neuvediem"]] }],
    f(s) { let ok, why; if (s.lic === "moj") { ok = true; why = "Vlastné dielo môžeš použiť, ako chceš."; } else if (s.lic === "copy") { ok = false; why = "Bez súhlasu autora sa použiť nesmie."; } else if (s.aut === "nie") { ok = false; why = "Licencia CC vyžaduje uviesť autora."; } else if (s.lic === "ccnc" && s.kde === "predaj") { ok = false; why = "NC = nie na zárobok."; } else { ok = true; why = "Licencia to dovoľuje."; }
      return { out: [ok ? "ok" : "bad", (ok ? "✅ Smieš. " : "⛔ Nesmieš. ") + why], v: { ok } }; },
    d: s => `${s.kde}, ${s.lic}, autor ${s.aut} → ${s.ok ? "smie" : "nesmie"}`,
    g: [{ k: "snap", t: "Na <b>plagát na predaj</b> použi cudzí obrázok tak, aby to bolo <b>legálne</b>.", ok: s => s.kde === "predaj" && s.lic === "ccby" && s.ok, sol: "CC BY a uvedený autor" },
        { k: "snap", t: "Ukáž chybu: obrázok CC BY v školskej prezentácii, ale <b>bez autora</b>.", ok: s => s.kde === "skola" && s.lic === "ccby" && !s.ok, sol: "neuvedený autor" },
        { k: "pick", t: "Smieš do prezentácie dať obrázok <b>© všetky práva vyhradené</b> nájdený na internete?", o: ["Nie, iba so súhlasom autora", "Áno, je na internete", "Áno, ak ho zmenším", "Áno, ak je to škola"], a: 0, sol: "potrebný súhlas" }],
    memo: ["Cudzie dielo používaj podľa <b>licencie</b> a vždy uveď <b>autora</b>."], vedel: "Autorské práva vznikajú automaticky – aj tvoja kresba je chránená, hoci nie je označená ©." });

  /* ================= PRIMA 8.4 – soc. siete ================= */
  add("sukromie", { name: "Nastavenie súkromia profilu", ic: "🔐",
    intro: "Nastav si profil na sociálnej sieti. Vpravo vidíš, čo o tebe uvidí <b>cudzí človek</b>.",
    c: [{ k: "ucet", t: "one", l: "Účet:", o: [["ver", "verejný"], ["sukr", "súkromný"]] }, { k: "foto", t: "one", l: "Profilová fotka:", o: [["tvar", "moja tvár"], ["avatar", "avatar"]] }, { k: "info", t: "multi", l: "V profile:", o: [["skola", "🏫 škola"], ["mesto", "📍 mesto"], ["tel", "📱 telefón"], ["hobby", "⚽ záľuby"]] }, { k: "pol", t: "one", l: "Poloha pri príspevkoch:", o: [["zap", "zapnutá"], ["vyp", "vypnutá"]] }],
    f(s) { const pub = s.ucet === "ver"; const see = []; see.push(s.foto === "tvar" ? "📸 tvoju tvár" : "🙂 avatar"); if (pub) { s.info.forEach(x => see.push({ skola: "🏫 tvoju školu", mesto: "📍 tvoje mesto", tel: "📱 tvoje číslo", hobby: "⚽ záľuby" }[x])); if (s.pol === "zap") see.push("🗺️ kde práve si"); }
      const risk = (s.foto === "tvar" ? 15 : 0) + (pub ? s.info.filter(x => x !== "hobby").length * 20 + (s.pol === "zap" ? 25 : 0) : 0);
      return { html: `<div class="sx-two"><div>👤 <b>Cudzí uvidí:</b><br>${see.join("<br>")}</div></div>` + meter("Riziko", Math.min(100, risk), 1), v: { risk: Math.min(100, risk) } }; },
    d: s => `${s.ucet}, riziko ${s.risk} %`,
    g: [{ k: "snap", t: "Nastav profil tak, aby riziko bolo <b>0 %</b>, ale profil ukazoval tvoje <b>záľuby</b>.", ok: s => s.risk === 0 && s.info.includes("hobby"), sol: "avatar a súkromný účet (alebo verejný len so záľubami a bez polohy)" },
        { k: "pick", t: "Čo urobí <b>súkromný účet</b>?", o: ["Príspevky vidia len schválení priatelia", "Nikto ťa nenájde", "Profil sa vymaže", "Je platený"], a: 0, sol: "len priatelia" },
        { k: "pick", t: "Prečo nezverejňovať <b>polohu</b>?", o: ["Cudzí zistí, kde si a kedy nie si doma", "Spomalí to mobil", "Fotky budú horšie", "Nie je to dôležité"], a: 0, sol: "bezpečnosť" }],
    memo: ["Nastav <b>súkromný účet</b>, nezverejňuj školu, telefón ani <b>polohu</b>."], vedel: "Aj z fotky z okna sa dá niekedy zistiť, kde bývaš – podľa výhľadu." });

  add("dosah", { name: "Ako ďaleko sa príspevok dostane", ic: "📢",
    intro: "Uverejníš fotku. Nastav, kto ju uvidí, a koľko ľudí ju <b>zdieľa</b> ďalej. Raz zverejnené sa už nedá úplne vziať späť.",
    c: [{ k: "kto", t: "one", l: "Kto uvidí:", o: [["kam", "len najlepší kamaráti (5)"], ["pri", "priatelia (150)"], ["ver", "verejné"]] }, { k: "zd", t: "num", l: "Koľkí z nich zdieľajú ďalej:", min: 0, max: 20, def: 2, u: "%" }, { k: "scr", t: "one", l: "Niekto urobí snímku:", o: [["nie", "nie"], ["ano", "áno"]] }],
    f(s) { const base = { kam: 5, pri: 150, ver: 1000 }[s.kto], r = s.zd / 100; let tot = base, cur = base; for (let i = 0; i < 3; i++) { cur = cur * r * 150; tot += cur; } tot = Math.round(tot);
      return { reads: [["uvidí ju asi", nf(tot) + " ľudí", 1, tot > 1000], ["dá sa vziať späť?", s.scr === "ano" || s.zd > 0 ? "nie úplne" : "áno"]], v: { tot, back: !(s.scr === "ano" || s.zd > 0) } }; },
    d: s => `uvidí ${nf(s.tot)} ľudí`,
    g: [{ k: "snap", t: "Ukáž, ako fotka pre <b>priateľov</b> uvidí <b>viac ako 10 000</b> ľudí, keď ju zdieľa len pár percent.", ok: s => s.kto === "pri" && s.tot > 10000, sol: "priatelia + zdieľanie okolo 5 % a viac" },
        { k: "snap", t: "Nastav, aby fotku videlo najmenej ľudí a dala sa ešte <b>vziať späť</b>.", ok: s => s.kto === "kam" && s.back, sol: "len kamaráti, nikto nezdieľa, žiadna snímka" },
        { k: "pick", t: "Platí, že čo raz zverejníš, môžeš vždy zmazať?", o: ["Nie, mohli to skopírovať alebo zdieľať", "Áno, vždy", "Áno, ak je účet súkromný", "Áno, po 24 hodinách zmizne"], a: 0, sol: "digitálna stopa" }],
    memo: ["Čo raz zverejníš, môže sa <b>šíriť</b> ďalej – vytvára to <b>digitálnu stopu</b>."], vedel: "Aj „miznúce“ príspevky sa dajú zachytiť snímkou obrazovky." });

  /* ================= PRIMA 8.5 – bezpečná komunikácia ================= */
  add("falosny", { name: "Detektor falošného profilu", ic: "🎭",
    intro: "Žiadosť o priateľstvo ti poslal „Max, 13“. Pozri si jeho profil a nastav, čo na ňom vidíš. Detektor odhadne, či je profil falošný.",
    c: [{ k: "vek", t: "one", l: "Účet vznikol:", o: [["vcera", "včera"], ["roky", "pred 3 rokmi"]] }, { k: "fot", t: "one", l: "Fotky:", o: [["model", "1 dokonalá fotka ako z reklamy"], ["vela", "veľa bežných fotiek"]] }, { k: "pri", t: "one", l: "Spoloční priatelia:", o: [["0", "žiadni"], ["5", "5 spolužiakov"]] }, { k: "pis", t: "one", l: "Píše:", o: [["darcek", "„pošli fotku, dám ti skiny zadarmo“"], ["bezne", "bežne o škole a hrách"]] }],
    f(s) { let p = 0; p += s.vek === "vcera" ? 25 : 0; p += s.fot === "model" ? 20 : 0; p += s.pri === "0" ? 20 : 0; p += s.pis === "darcek" ? 35 : 0;
      return { html: meter("Podozrenie na falošný profil", p, 1), out: [p >= 60 ? "bad" : p >= 30 ? "warn" : "ok", p >= 60 ? "🚩 Takmer isto falošný – žiadosť odmietni a povedz rodičom." : p >= 30 ? "⚠️ Opatrne – over si, kto to je." : "✅ Vyzerá ako skutočný spolužiak."], v: { p } }; },
    d: s => `podozrenie ${s.p} %`,
    g: [{ k: "snap", t: "Nastav profil, ktorý je <b>takmer isto falošný</b> (100 %).", ok: s => s.p === 100, sol: "nový účet, modelová fotka, žiadni spoloční priatelia, láka darčekmi" },
        { k: "snap", t: "Nastav profil, ktorý vyzerá ako <b>skutočný spolužiak</b> (0 %).", ok: s => s.p === 0, sol: "starý účet, bežné fotky, spoloční priatelia, bežné rozhovory" },
        { k: "pick", t: "Čo je najväčší varovný signál?", o: ["Pýta fotky výmenou za darček", "Má veľa fotiek", "Chodí do tvojej školy", "Má rád hry"], a: 0, sol: "lákanie darčekom" }],
    memo: ["Falošný profil: <b>nový účet</b>, málo fotiek, žiadni spoloční priatelia, <b>láka darčekmi</b>."], vedel: "Fotku z profilu sa dá vyhľadať cez vyhľadávanie obrázkov – často sa ukáže, že patrí niekomu inému." });

  const REQ = [["r1", "👦 Tomáš, spolužiak, 20 spoločných priateľov"], ["r2", "👩 „Sofia, 14“, 0 spoločných, účet z včera"], ["r3", "👨 neznámy dospelý, „modelingová agentúra“"], ["r4", "👵 babka"]];
  add("ziadosti", { name: "Žiadosti o priateľstvo", ic: "🤝",
    intro: "Prišli ti 4 žiadosti o priateľstvo. Pri každej rozhodni: <b>prijať</b>, <b>ignorovať</b> alebo <b>zablokovať a nahlásiť</b>.",
    c: [{ k: "m", t: "each", l: "Žiadosti:", i: REQ, o: [["ok", "✅ prijať"], ["ign", "🤷 ignorovať"], ["blok", "🚩 zablokovať"]] }],
    f(s) { let safe = 100, fr = 0; REQ.forEach(([k]) => { const v = s.m[k]; if (!v) return; if ((k === "r2" || k === "r3") && v === "ok") safe -= 50; if ((k === "r1" || k === "r4") && v === "ok") fr++; });
      return { html: meter("Bezpečnosť", safe) + meter("Spojenie s blízkymi", fr / 2 * 100), v: { safe, fr, r3: s.m.r3 || "" } }; },
    d: s => `bezpečnosť ${s.safe} %, blízki ${s.fr}/2`,
    g: [{ k: "snap", t: "Rozhodni tak, aby bezpečnosť aj spojenie s blízkymi boli <b>100 %</b> a „agentúru“ <b>nahlás</b>.", ok: s => s.safe === 100 && s.fr === 2 && s.r3 === "blok", sol: "Tomáš a babka prijať, Sofiu ignorovať alebo zablokovať, agentúru zablokovať" },
        { k: "pick", t: "Prečo je podozrivý „agent modelingovej agentúry“ píšuci deťom?", o: ["Dospelý cudzinec láka deti – môže ísť o zneužitie", "Agentúry nemajú profily", "Lebo píše po slovensky", "Nie je podozrivý"], a: 0, sol: "nebezpečný dospelý" },
        { k: "pick", t: "Koho prijímať za priateľov?", o: ["Ľudí, ktorých poznám aj naživo", "Každého, kto pošle žiadosť", "Tých, čo majú pekné fotky", "Najmä neznámych"], a: 0, sol: "len známych" }],
    memo: ["Za priateľov prijímaj iba ľudí, ktorých <b>poznáš naživo</b>. Podozrivé profily <b>nahlás</b>."], vedel: "Na sociálnych sieťach je odhadom až desatina účtov falošných." });

  /* ===== CSS doplnky pre nastavovacie simulátory ===== */
  const css = `.sx-each{margin:8px 0}.sx-ei{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:5px 0;border-bottom:1px dashed #D6DCE6}.sx-ei>span{flex:1 1 220px;font-weight:600;font-size:14px}.sx-ei .sx-ctl{flex:0 1 auto}
  .sx-seq{display:flex;flex-wrap:wrap;gap:4px;align-items:center;background:#fff;border:1px dashed #9AA6B8;border-radius:10px;padding:8px;margin:6px 0;min-height:42px}.sx-arr{color:#566381;font-weight:700}.sx-chip.used{opacity:.45}
  .sx-unit{font-size:13px;color:#566381}.sx-prev{margin:10px 0 4px}
  .sx-meter{display:flex;align-items:center;gap:10px;margin:6px 0}.sx-meter span{min-width:190px;font-weight:700;font-size:13.5px}.sx-meter>div{flex:1;height:14px;background:#E3E8F0;border-radius:999px;overflow:hidden}.sx-meter i{display:block;height:100%;transition:width .3s}.sx-meter b{min-width:48px;text-align:right}
  .sx-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}.sx-card{background:#fff;border:1.5px solid #D6DCE6;border-radius:12px;padding:8px;text-align:center;display:flex;flex-direction:column;gap:2px}.sx-card.ok{border-color:#12805A;background:#F2FBF6}.sx-card .e{font-size:22px}.sx-card small{color:#566381;font-size:12px}
  .sx-mail>div{background:#fff;border:1px solid #D6DCE6;border-radius:8px;padding:6px 10px;margin:4px 0;font-size:14px}.sx-mail .star{border-left:5px solid #F2A516}.sx-mail .spam{opacity:.5;text-decoration:line-through}.sx-mail .del{opacity:.35}
  .sx-two{display:flex;gap:8px;flex-wrap:wrap}.sx-two>div{flex:1 1 140px;background:#fff;border:1px solid #D6DCE6;border-radius:10px;padding:8px 10px;font-size:14px}
  .sx-res{margin:6px 0;padding-left:22px}.sx-res li{background:#fff;border:1px solid #DCE3EC;border-radius:8px;padding:5px 9px;margin:4px 0;font-size:14px}.sx-res li.ad{background:#FFF8E5}.sx-res em{font-style:normal;font-size:11px;background:#F2A516;color:#fff;border-radius:4px;padding:0 5px}.sx-res small{color:#566381}
  .sx-note-card{background:#FFFDF2;border:1px solid #E8DCA8;border-radius:10px;padding:8px 12px;font-size:14px}
  .sx-bubble{background:#fff;border:1.6px solid #2F5BEA;border-radius:16px 16px 16px 4px;padding:10px 14px;font-size:16px;margin:6px 0 10px;max-width:520px}
  .sx-chain{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:14px}.sx-chain span b{color:#C0392B}
  .sx-site{border:1.6px solid #9AA6B8;border-radius:10px;overflow:hidden;background:#fff}.sx-site .nav,.sx-site .sub{display:flex;gap:2px;background:#1E3FA8;padding:4px}.sx-site .sub{background:#D5DFFB}.sx-site span{padding:5px 10px;font-size:13px;color:#fff;border-radius:6px}.sx-site .sub span{color:#16213A}.sx-site span.on{background:#F2A516;color:#16213A}.sx-site .body{padding:16px;font-size:16px}
  .sx-ipo{display:flex;gap:6px;align-items:stretch;flex-wrap:wrap}.sx-ipo>div{flex:1 1 120px;background:#fff;border:1.5px solid #D6DCE6;border-radius:10px;padding:8px;font-size:13.5px;text-align:center}.sx-ipo b{display:block;color:#1E3FA8;margin-bottom:4px}
  .sx-load{height:20px;background:#E3E8F0;border-radius:999px;overflow:hidden}.sx-load i{display:block;height:100%;background:linear-gradient(90deg,#12805A,#F2A516,#C0392B)}
  .sx-pc{font-size:22px;font-weight:700;background:#fff;border:1.6px solid #9AA6B8;border-radius:12px;padding:14px;text-align:center}.sx-pc.on{border-color:#12805A;background:#EFFAF5}
  .sx-cores{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px}.sx-cores>div{background:#fff;border:1px solid #D6DCE6;border-radius:10px;padding:6px 8px;font-size:13px}
  .sx-lab-grid{display:flex;flex-wrap:wrap;gap:6px;font-size:26px}
  @media (max-width:640px){.sx-meter span{min-width:110px;font-size:12px}.sx-ei>span{flex-basis:100%}}`;
  const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
/* ===== SIMULÁTORY – SEKUNDA ===== */
(function () {
  "use strict";
  const { mk, meter, cards, has } = SIMDU.P, { esc, nf } = SIMDU.H, G = SIMDU.G, Q = SIMDU.Q;
  const add = (k, s) => { SIMDU.SIMS[k] = mk(s); };
  const pct = x => Math.max(0, Math.min(100, Math.round(x)));
  const res = (p, a, b, c) => [p >= 80 ? "ok" : p >= 50 ? "warn" : "bad", p >= 80 ? a : p >= 50 ? b : c];

  /* 1.3 Zložka, stromová štruktúra */
  const SF = [["f1", "📄 referat_dejepis.docx"], ["f2", "🖼️ vylet_tatry.jpg"], ["f3", "🎵 pesnicka.mp3"], ["f4", "📄 ulohy_matika.docx"], ["f5", "🖼️ selfie.png"]];
  add("s_strom", { name: "Upratovanie do priečinkov", ic: "🗂️",
    intro: "Na ploche je neporiadok. Každý súbor presuň do správneho <b>priečinka</b>. Vpravo uvidíš <b>stromovú štruktúru</b> a <b>cestu</b> k súborom.",
    c: [{ k: "m", t: "each", l: "Súbor → priečinok:", i: SF, o: [["Skola\\Dejepis", "📁 Škola\\Dejepis"], ["Skola\\Matika", "📁 Škola\\Matika"], ["Fotky", "📁 Fotky"], ["Hudba", "📁 Hudba"]] }],
    f(s) { const A = { f1: "Skola\\Dejepis", f2: "Fotky", f3: "Hudba", f4: "Skola\\Matika", f5: "Fotky" }, n = SF.filter(([k]) => s.m[k] === A[k]).length;
      const tree = {}; SF.forEach(([k, l]) => { const d = s.m[k] || "Plocha"; (tree[d] = tree[d] || []).push(l); });
      return { html: `<div class="sx-tree">📁 C:\\Users\\Ziak\\Dokumenty${Object.keys(tree).sort().map(d => `<div>└ 📁 ${d}${tree[d].map(f => `<div>└ ${f}</div>`).join("")}</div>`).join("")}</div>`, reads: [["správne zaradené", n + " / 5", 1]], v: { n, p1: s.m.f1 || "" } }; },
    d: s => `správne ${s.n} z 5`,
    g: [G("Uprac <b>všetkých 5</b> súborov do správnych priečinkov.", s => s.n === 5, "referát → Dejepis, úlohy → Matika, fotky → Fotky, pieseň → Hudba"),
        Q("Aká je cesta k súboru referat_dejepis.docx po upratovaní?", ["C:\\Users\\Ziak\\Dokumenty\\Skola\\Dejepis\\referat_dejepis.docx", "C:\\Dejepis\\Skola\\referat_dejepis.docx", "Dokumenty/referat_dejepis", "C:\\referat_dejepis.docx\\Dejepis"], "cesta ide od koreňa disku cez priečinky až k súboru"),
        Q("Prečo je dobré mať súbory v priečinkoch?", ["Rýchlo ich nájdem a mám poriadok", "Zaberajú menej miesta", "Počítač je rýchlejší", "Nemusím ich ukladať"], "poriadok a rýchle hľadanie")],
    memo: ["<b>Priečinok</b> (zložka) môže obsahovať súbory aj ďalšie priečinky – vzniká <b>strom</b>.", "<b>Cesta</b> ukazuje, kde súbor leží: C:\\…\\priečinok\\súbor."], vedel: "Spätná lomka \\ oddeľuje priečinky vo Windows, v Linuxe a na webe sa používa lomka /." });

  const TREE = { "C:": ["Users", "Windows"], "Users": ["Ziak"], "Ziak": ["Dokumenty", "Obrázky", "Hudba"], "Dokumenty": ["Skola"], "Skola": ["Biologia"], "Obrázky": ["Leto2026"], "Windows": [], "Hudba": [], "Biologia": [], "Leto2026": [] };
  add("s_cesta", { name: "Navigácia v Prieskumníkovi", ic: "🧭",
    intro: "Prechádzaj priečinkami ako v Prieskumníkovi. Klikaj na priečinky v aktuálnom priečinku alebo na <b>⬆ o úroveň vyššie</b>. Hore vidíš <b>adresný riadok</b> s cestou.",
    c: [{ k: "p", t: "seq", l: "Kliky:", rep: 1, max: 12, o: [["..", "⬆ o úroveň vyššie"]].concat(Object.keys(TREE).filter(x => x !== "C:").map(x => [x, "📁 " + x])) }],
    f(s) { let cur = ["C:"], bad = 0; s.p.forEach(x => { if (x === "..") { if (cur.length > 1) cur.pop(); } else if ((TREE[cur[cur.length - 1]] || []).includes(x)) cur.push(x); else bad++; });
      const here = cur[cur.length - 1]; return { html: `<div class="sx-addr">📂 ${cur.join("\\")}</div>` + cards((TREE[here] || []).map(x => ({ e: "📁", t: x })).concat(TREE[here].length ? [] : [{ e: "📭", t: "prázdny" }])), reads: [["klikov", s.p.length], ["neplatné", bad, 0, bad]], v: { path: cur.join("\\"), n: s.p.length, bad } }; },
    d: s => `${s.path} (${s.n} klikov)`,
    g: [G("Dostaň sa do priečinka <b>Biologia</b> na čo najmenej klikov.", s => s.path === "C:\\Users\\Ziak\\Dokumenty\\Skola\\Biologia" && s.n === 5 && !s.bad, "Users → Ziak → Dokumenty → Skola → Biologia (5 klikov)"),
        G("Z priečinka Biologia sa presuň do <b>Leto2026</b> (cesta musí byť správna).", s => s.path === "C:\\Users\\Ziak\\Obrázky\\Leto2026" && !s.bad, "3× ⬆, potom Obrázky → Leto2026"),
        Q("Čo je <b>koreňový priečinok</b>?", ["Najvyšší priečinok disku, napr. C:\\", "Priečinok Dokumenty", "Kôš", "Posledný priečinok v strome"], "C:\\ – začiatok stromu")],
    memo: ["Adresný riadok ukazuje <b>cestu</b>, ⬆ ide o <b>úroveň vyššie</b>.", "Koreň disku je <b>C:\\</b>."], vedel: "Klávesová skratka Alt + šípka hore v Prieskumníkovi ide o úroveň vyššie." });

  /* 1.4 Operačný systém */
  const OST = [["t1", "▶️ spustím hru"], ["t2", "💾 uložím referát na disk"], ["t3", "🖨️ tlačím na novej tlačiarni"], ["t4", "🖱️ kliknem na ikonu"], ["t5", "🔑 prihlásim sa heslom"]];
  add("s_osuloh", { name: "Kto to v OS zariadi?", ic: "🧑‍✈️",
    intro: "Operačný systém je ako <b>riaditeľ počítača</b>. Má oddelenia: <b>správu procesov a pamäte</b>, <b>správu súborov</b>, <b>ovládače zariadení</b>, <b>používateľské rozhranie</b> a <b>zabezpečenie</b>. Ku každej činnosti priraď oddelenie.",
    c: [{ k: "m", t: "each", l: "Činnosť → časť OS:", i: OST, o: [["proc", "⚙️ procesy a pamäť"], ["sub", "📁 súbory"], ["ovl", "🔌 ovládače"], ["ui", "🖼️ rozhranie"], ["sec", "🔐 zabezpečenie"]] }],
    f(s) { const A = { t1: "proc", t2: "sub", t3: "ovl", t4: "ui", t5: "sec" }, n = OST.filter(([k]) => s.m[k] === A[k]).length; return { html: meter("Počítač funguje", n * 20), v: { n } }; },
    d: s => `správne ${s.n} z 5`,
    g: [G("Priraď správne <b>všetkých 5</b> činností.", s => s.n === 5, "hra – procesy, referát – súbory, tlačiareň – ovládače, ikona – rozhranie, heslo – zabezpečenie"),
        Q("Ktorý z týchto programov <b>je</b> operačný systém?", ["Linux", "Word", "Chrome", "Minecraft"], "Linux"),
        Q("Čo by sa stalo bez operačného systému?", ["Počítač by sa zapol, ale nedalo by sa s ním pracovať", "Počítač by bol rýchlejší", "Fungoval by len internet", "Nič"], "OS sprostredkúva prácu s hardvérom")],
    memo: ["OS riadi <b>procesy, pamäť, súbory, zariadenia</b> a poskytuje <b>rozhranie</b>."], vedel: "Aj v práčke či chladničke môže bežať jednoduchý operačný systém." });

  add("s_boot", { name: "Štart počítača krok za krokom", ic: "🔋",
    intro: "Po stlačení tlačidla prebehne <b>štart (bootovanie)</b>. Zoraď kroky. Ak je niečo v zlom poradí, počítač sa nezapne.",
    c: [{ k: "s", t: "seq", l: "Poradie:", o: [["zap", "🔘 stlačím tlačidlo"], ["uefi", "🧾 spustí sa UEFI (BIOS)"], ["test", "🩺 test hardvéru"], ["zav", "🚚 zavádzač nájde OS na disku"], ["jadro", "🧠 načíta sa jadro OS"], ["prihl", "🔑 prihlasovacia obrazovka"]] }],
    f(s) { const A = ["zap", "uefi", "test", "zav", "jadro", "prihl"], n = s.s.filter((x, i) => A[i] === x).length; return { html: meter("Štart", n / 6 * 100), out: n === 6 ? ["ok", "✅ Windows sa spustil."] : s.s.length === 6 ? ["bad", "❌ Štart sa zasekol."] : null, v: { n } }; },
    d: s => `správne ${s.n} zo 6 krokov`,
    g: [G("Zoraď štart počítača <b>správne</b>.", s => s.n === 6, "tlačidlo → UEFI → test → zavádzač → jadro → prihlásenie"),
        Q("Kde je uložený operačný systém, kým sa počítač zapína?", ["Na disku", "V RAM", "V monitore", "V myši"], "na disku – zavádzač ho načíta do RAM"),
        Q("Čo je <b>UEFI (BIOS)</b>?", ["Program na základnej doske, ktorý spustí počítač", "Antivírus", "Hra", "Druh disku"], "firmvér dosky")],
    memo: ["Štart: <b>UEFI/BIOS → test → zavádzač → jadro OS → prihlásenie</b>."], vedel: "Rýchle spustenie vo Windows ukladá časť systému pri vypnutí, preto štart trvá kratšie." });

  /* 1.5 Nastavenia Windows */
  add("s_vzhlad", { name: "Prispôsob si plochu", ic: "🎨",
    intro: "V <b>Nastaveniach → Prispôsobenie</b> a <b>Obrazovka</b> zmeníš vzhľad Windows. Nastav ho a sleduj náhľad.",
    c: [{ k: "rez", t: "one", l: "Režim:", o: [["svetly", "☀️ svetlý"], ["tmavy", "🌙 tmavý"]] }, { k: "tap", t: "one", l: "Pozadie:", o: [["#2F5BEA", "modré"], ["#12805A", "zelené"], ["#C2560C", "oranžové"]] }, { k: "zv", t: "one", l: "Zväčšenie:", o: [["100", "100 %"], ["150", "150 %"], ["200", "200 %"]] }, { k: "noc", t: "one", l: "Nočné svetlo:", o: [["vyp", "vypnuté"], ["zap", "zapnuté"]] }],
    f(s) { const dk = s.rez === "tmavy", f = +s.zv / 100;
      return { html: `<div class="sx-desk" style="background:${s.tap};filter:${s.noc === "zap" ? "sepia(.45)" : "none"}"><div class="win" style="background:${dk ? "#202124" : "#fff"};color:${dk ? "#fff" : "#16213A"};font-size:${12 * f}px">📁 Prieskumník<br>Dokumenty · Obrázky</div><div class="bar" style="background:${dk ? "#111" : "#E9EDF3"}"><span style="font-size:${14 * f}px">⊞</span></div></div>`, v: {} }; },
    d: s => `${s.rez}, ${s.zv} %, nočné ${s.noc}`,
    g: [G("Nastav <b>tmavý</b> režim, <b>zelené</b> pozadie a <b>nočné svetlo</b> na večer.", s => s.rez === "tmavy" && s.tap === "#12805A" && s.noc === "zap", "tmavý + zelené + nočné svetlo"),
        G("Babka zle vidí – nastav <b>najväčšie</b> zväčšenie a svetlý režim.", s => s.zv === "200" && s.rez === "svetly", "200 %, svetlý"),
        Q("Na čo je <b>nočné svetlo</b>?", ["Obmedzí modré svetlo večer, aby sa lepšie zaspávalo", "Rozsvieti klávesnicu", "Zapne baterku", "Šetrí internet"], "menej modrého svetla")],
    memo: ["Vzhľad: Nastavenia → <b>Prispôsobenie</b>, veľkosť: <b>Obrazovka → Mierka</b>."], vedel: "Klávesová skratka Win + I otvorí Nastavenia." });

  add("s_ucty", { name: "Používateľské účty", ic: "👥",
    intro: "Na rodinnom počítači majú účty viacerí. <b>Správca</b> smie inštalovať programy a meniť systém, <b>štandardný</b> používateľ nie. Nastav účty a sleduj, kto čo smie.",
    c: [{ k: "ja", t: "one", l: "Môj účet:", o: [["spr", "správca"], ["std", "štandardný"]] }, { k: "brat", t: "one", l: "Mladší brat:", o: [["spr", "správca"], ["std", "štandardný"], ["det", "detský (rodinná kontrola)"]] }, { k: "heslo", t: "one", l: "Heslá:", o: [["nie", "bez hesla"], ["ano", "každý má heslo"]] }],
    f(s) { const risk = (s.brat === "spr" ? 40 : 0) + (s.ja === "spr" ? 20 : 0) + (s.heslo === "nie" ? 40 : 0);
      return { html: cards([{ e: s.ja === "spr" ? "✅" : "⛔", t: "ja: inštalácia hry" }, { e: s.brat === "spr" ? "✅" : "⛔", t: "brat: inštalácia hry" }, { e: s.brat === "det" ? "⏱️" : "—", t: "brat: časový limit" }, { e: s.heslo === "ano" ? "🔒" : "🔓", t: "súkromie súborov" }]) + meter("Riziko", risk, 1), v: { risk } }; },
    d: s => `ja ${s.ja}, brat ${s.brat}, heslá ${s.heslo}, riziko ${s.risk} %`,
    g: [G("Nastav účty <b>najbezpečnejšie</b>: brat s časovým limitom, každý s heslom, riziko 0 %.", s => s.risk === 0 && s.brat === "det", "ja štandardný, brat detský, heslá"),
        Q("Prečo nepracovať stále ako <b>správca</b>?", ["Vírus by mal rovnaké práva a mohol by meniť systém", "Správca nemá internet", "Je to pomalšie", "Správca nevidí súbory"], "menšie práva = menšie škody"),
        Q("Čo nesmie <b>štandardný</b> používateľ?", ["Inštalovať programy pre všetkých a meniť systém", "Písať v programe Word", "Pozerať video", "Ukladať svoje súbory"], "systémové zmeny")],
    memo: ["<b>Správca</b> mení systém, <b>štandardný</b> účet je bezpečnejší na bežnú prácu."], vedel: "Keď program pýta „Povoliť zmeny v zariadení?“, je to Kontrola používateľských kont (UAC)." });

  /* 1.6 Prostredie OS */
  add("s_osporov", { name: "Štyri systémy, jedna úloha", ic: "🖥️",
    intro: "Vyber operačný systém a úlohu. Simulátor ukáže, <b>kde a ako</b> sa to v danom systéme robí.",
    c: [{ k: "os", t: "one", l: "Systém:", o: [["win", "Windows"], ["lin", "Linux (Ubuntu)"], ["and", "Android"], ["ios", "iOS"]] }, { k: "u", t: "one", l: "Úloha:", o: [["app", "nainštalovať aplikáciu"], ["set", "otvoriť nastavenia"], ["sub", "nájsť súbory"]] }],
    f(s) { const T = { win: { app: "Microsoft Store", set: "⊞ Štart → ⚙️ Nastavenia", sub: "📁 Prieskumník" }, lin: { app: "Softvérové centrum / apt v termináli", set: "⚙️ Nastavenia v ponuke aplikácií", sub: "📁 Súbory (Nautilus)" }, and: { app: "Google Play", set: "⚙️ Nastavenia (ozubené koliesko)", sub: "📁 Súbory" }, ios: { app: "App Store", set: "⚙️ Nastavenia", sub: "📁 Súbory" } };
      return { html: `<div class="sx-addr big">${T[s.os][s.u]}</div>`, v: { r: T[s.os][s.u] } }; },
    d: s => `${s.os}: ${esc(s.r)}`,
    g: [G("Zisti, kde sa inštalujú aplikácie v <b>iPhone</b>.", s => s.os === "ios" && s.u === "app", "App Store"),
        G("Zisti, ako sa v <b>Linuxe</b> inštalujú programy.", s => s.os === "lin" && s.u === "app", "Softvérové centrum alebo príkaz apt"),
        Q("Ktorý systém je <b>otvorený a zadarmo</b>?", ["Linux", "Windows", "iOS", "macOS"], "Linux")],
    memo: ["Obchody s aplikáciami: <b>Microsoft Store, Google Play, App Store</b>, v Linuxe správca balíkov."], vedel: "Android je postavený na jadre Linuxu." });

  const DESK = [["e1", "⊞ tlačidlo vľavo dole"], ["e2", "spodný pás s ikonami programov"], ["e3", "hodiny, zvuk a Wi-Fi vpravo dole"], ["e4", "obdĺžnik s programom a tromi tlačidlami hore"], ["e5", "obrázok s názvom na ploche"]];
  add("s_plocha", { name: "Popíš plochu Windows", ic: "🪟",
    intro: "Na pracovnej ploche je viac častí. Ku každému popisu vyber správny názov.",
    c: [{ k: "m", t: "each", l: "Čo to je?", i: DESK, o: [["start", "tlačidlo Štart"], ["panel", "panel úloh"], ["oznam", "oznamovacia oblasť"], ["okno", "okno"], ["ikona", "ikona"]] }],
    f(s) { const A = { e1: "start", e2: "panel", e3: "oznam", e4: "okno", e5: "ikona" }, n = DESK.filter(([k]) => s.m[k] === A[k]).length; return { html: `<div class="sx-desk" style="background:#2F5BEA"><div class="win">▭ okno &nbsp; – ☐ ✕</div><div class="bar"><span>⊞</span><span>📁 🌐 📝</span><span>🔊 📶 12:45</span></div></div>` + meter("Správne", n * 20), v: { n } }; },
    d: s => `správne ${s.n} z 5`,
    g: [G("Pomenuj <b>všetkých 5</b> častí správne.", s => s.n === 5, "Štart, panel úloh, oznamovacia oblasť, okno, ikona"),
        Q("Čo urobí tlačidlo <b>–</b> v rohu okna?", ["Minimalizuje okno na panel úloh", "Zavrie program", "Zväčší okno", "Vymaže súbor"], "minimalizovať"),
        Q("Kde nájdeš <b>hodiny a Wi-Fi</b>?", ["V oznamovacej oblasti", "V ponuke Štart", "V Koši", "V Prieskumníkovi"], "vpravo dole")],
    memo: ["Plocha: <b>ikony</b>, <b>panel úloh</b>, <b>Štart</b>, <b>oznamovacia oblasť</b>, <b>okná</b>."], vedel: "Win + D skryje všetky okná a ukáže plochu." });

  /* 1.7 Kancelárske balíky */
  add("s_balik", { name: "Vybav triedu programami", ic: "🧰",
    intro: "Škola potrebuje kancelárske programy do učebne s <b>30 počítačmi</b>. Vyber balík a sleduj cenu a čo budú vedieť.",
    c: [{ k: "b", t: "one", l: "Balík:", o: [["ms", "Microsoft 365 (5 € / PC mesačne)"], ["lo", "LibreOffice (zadarmo)"], ["gd", "Google Dokumenty (zadarmo, online)"]] }, { k: "net", t: "one", l: "Internet v učebni:", o: [["ano", "funguje"], ["nie", "vypadol"]] }],
    f(s) { const cost = s.b === "ms" ? 30 * 5 * 10 : 0, works = !(s.b === "gd" && s.net === "nie");
      return { html: cards([{ e: "📝", t: s.b === "ms" ? "Word" : s.b === "lo" ? "Writer" : "Dokumenty", s: "text" }, { e: "📊", t: s.b === "ms" ? "Excel" : s.b === "lo" ? "Calc" : "Tabuľky", s: "tabuľky" }, { e: "📽️", t: s.b === "ms" ? "PowerPoint" : s.b === "lo" ? "Impress" : "Prezentácie", s: "prezentácie" }]), reads: [["cena za školský rok", nf(cost) + " €"], ["dá sa pracovať", works ? "áno" : "nie"]], v: { cost, works } }; },
    d: s => `${s.b}, ${nf(s.cost)} €, ${s.works ? "funguje" : "nefunguje"}`,
    g: [G("Vyber balík <b>zadarmo</b>, ktorý funguje aj <b>bez internetu</b>.", s => s.b === "lo" && s.cost === 0 && s.works, "LibreOffice"),
        G("Ukáž, kedy online balík <b>nefunguje</b>.", s => !s.works, "Google Dokumenty bez internetu"),
        Q("Ako sa volá tabuľkový procesor v LibreOffice?", ["Calc", "Excel", "Writer", "Impress"], "Calc")],
    memo: ["Balíky: <b>Microsoft 365</b> (platený), <b>LibreOffice</b> (zadarmo), <b>Google</b> (online)."], vedel: "Žiaci majú cez školu Microsoft 365 často zadarmo vďaka licencii ministerstva." });

  add("s_format", { name: "V akom formáte to poslať?", ic: "📤",
    intro: "Posielaš sloh rôznym ľuďom. Vyber formát a sleduj, či ho príjemca otvorí a či ho môže meniť.",
    c: [{ k: "kto", t: "one", l: "Príjemca:", o: [["uc", "pani učiteľka (Word)"], ["ka", "kamarát (LibreOffice)"], ["tl", "tlačiareň v copy centre"]] }, { k: "f", t: "one", l: "Formát:", o: [["docx", ".docx"], ["odt", ".odt"], ["pdf", ".pdf"]] }],
    f(s) { const opens = s.f === "pdf" || s.kto !== "tl" || false, edit = s.f !== "pdf", look = s.f === "pdf" ? "presne ako u teba" : (s.kto === "ka" && s.f === "docx") || (s.kto === "uc" && s.f === "odt") ? "môže sa trochu posunúť" : "v poriadku";
      const ok = s.kto === "tl" ? s.f === "pdf" : true;
      return { reads: [["otvorí ho", ok ? "áno" : "nevie isto"], ["môže meniť", edit ? "áno" : "nie"], ["vzhľad", look]], v: { ok, edit, look } }; },
    d: s => `${s.kto} – ${s.f}: ${s.look}${s.edit ? ", upraviteľný" : ""}`,
    g: [G("Pošli sloh do <b>copy centra</b> tak, aby vyzeral presne ako u teba.", s => s.kto === "tl" && s.f === "pdf", ".pdf"),
        G("Pošli sloh <b>kamarátovi s LibreOffice</b>, aby ho mohol upraviť a nič sa neposunulo.", s => s.kto === "ka" && s.f === "odt", ".odt"),
        Q("Prečo sa na tlač a úrady posiela <b>PDF</b>?", ["Vyzerá všade rovnako a ťažko sa mení", "Je najmenší", "Dá sa ľahko upravovať", "Funguje len vo Worde"], "pevný vzhľad")],
    memo: ["<b>.docx</b> – Word, <b>.odt</b> – LibreOffice, <b>.pdf</b> – na čítanie a tlač."], vedel: "PDF vymyslela firma Adobe v roku 1993." });

  /* 1.8 Aplikačný softvér */
  const AF = [["a1", "📄 navod.pdf"], ["a2", "🎵 hit.mp3"], ["a3", "🖼️ dovolenka.jpg"], ["a4", "🎬 film.mp4"], ["a5", "🗜️ fotky.zip"]];
  add("s_otvorit", { name: "Otvoriť pomocou…", ic: "📂",
    intro: "Každý typ súboru potrebuje vhodný program. Ku každému súboru vyber, čím ho otvoríš.",
    c: [{ k: "m", t: "each", l: "Súbor → program:", i: AF, o: [["pdf", "📕 prehliadač PDF"], ["hud", "🎧 prehrávač hudby"], ["foto", "🖼️ prehliadač fotiek"], ["vid", "▶️ prehrávač videa"], ["arch", "🗜️ archivátor"]] }],
    f(s) { const A = { a1: "pdf", a2: "hud", a3: "foto", a4: "vid", a5: "arch" }, n = AF.filter(([k]) => s.m[k] === A[k]).length; return { html: meter("Otvorené súbory", n * 20), v: { n } }; },
    d: s => `správne ${s.n} z 5`,
    g: [G("Ku <b>všetkým 5</b> súborom vyber správny program.", s => s.n === 5, "PDF, hudba, fotky, video, archivátor"),
        Q("Podľa čoho Windows vie, čím súbor otvoriť?", ["Podľa prípony", "Podľa veľkosti", "Podľa dátumu", "Podľa farby ikony"], "prípona"),
        Q("Ktorý program je <b>prehrávač videa</b>?", ["VLC", "Acrobat Reader", "Paint", "7-Zip"], "VLC")],
    memo: ["Program sa vyberá podľa <b>prípony</b> súboru."], vedel: "VLC prehrá takmer každý formát videa a je zadarmo." });

  add("s_pdf", { name: "Prehliadač PDF", ic: "📕",
    intro: "Máš 12-stranový návod v PDF. Nastav zobrazenie a hľadaj slovo. Sleduj, koľko vidíš naraz a kde sa slovo nachádza.",
    c: [{ k: "z", t: "one", l: "Lupa:", o: [["50", "50 %"], ["100", "100 %"], ["fit", "prispôsobiť strane"]] }, { k: "rz", t: "one", l: "Rozloženie:", o: [["1", "jedna strana"], ["2", "dve strany vedľa seba"]] }, { k: "q", t: "one", l: "Hľadať (Ctrl + F):", o: [["", "—"], ["batéria", "batéria"], ["záruka", "záruka"]] }],
    f(s) { const hits = { "": [], batéria: [2, 5, 9], záruka: [12] }[s.q]; const vis = s.z === "fit" ? (s.rz === "2" ? 2 : 1) : s.z === "50" ? (s.rz === "2" ? 4 : 2) : .5 * +s.rz;
      return { html: `<div class="sx-pages">${[...Array(12).keys()].map(i => `<span class="${hits.includes(i + 1) ? "hit" : ""}">${i + 1}</span>`).join("")}</div>`, reads: [["strán naraz", nf(vis, vis % 1 ? 1 : 0)], ["nájdené na stranách", hits.join(", ") || "—"]], v: { vis, hits: hits.join(",") } }; },
    d: s => `vidno ${s.vis} str., hľadanie: ${s.hits || "—"}`,
    g: [G("Nastav, aby si naraz videl <b>dve celé strany</b>.", s => s.vis === 2, "prispôsobiť strane + dve strany"),
        G("Nájdi, na ktorej strane je informácia o <b>záruke</b>.", s => s.hits === "12", "Ctrl + F „záruka“ → strana 12"),
        Q("Ktorá skratka otvorí hľadanie v dokumente?", ["Ctrl + F", "Ctrl + P", "Ctrl + S", "Alt + F4"], "Ctrl + F")],
    memo: ["V PDF: <b>lupa</b>, <b>rozloženie strán</b>, hľadanie <b>Ctrl + F</b>."], vedel: "PDF sa dá otvoriť aj priamo v internetovom prehliadači." });

  /* 2.1 Prostredie Wordu */
  const WA = [["w1", "zmeniť písmo na tučné"], ["w2", "vložiť obrázok"], ["w3", "nastaviť okraje strany"], ["w4", "skontrolovať pravopis"], ["w5", "zapnúť pravítko"]];
  add("s_pas", { name: "Kde je to tlačidlo?", ic: "🎀",
    intro: "Word má <b>pás s nástrojmi</b> rozdelený na <b>karty</b>. Ku každej činnosti vyber kartu, na ktorej nájdeš tlačidlo.",
    c: [{ k: "m", t: "each", l: "Činnosť → karta:", i: WA, o: [["dom", "Domov"], ["vlo", "Vložiť"], ["roz", "Rozloženie"], ["rev", "Revízia"], ["zob", "Zobraziť"]] }],
    f(s) { const A = { w1: "dom", w2: "vlo", w3: "roz", w4: "rev", w5: "zob" }, n = WA.filter(([k]) => s.m[k] === A[k]).length; return { html: `<div class="sx-ribbon">${["Súbor", "Domov", "Vložiť", "Návrh", "Rozloženie", "Referencie", "Revízia", "Zobraziť"].map(x => `<span>${x}</span>`).join("")}</div>` + meter("Nájdené tlačidlá", n * 20), v: { n } }; },
    d: s => `správne ${s.n} z 5`,
    g: [G("Nájdi kartu pre <b>všetkých 5</b> činností.", s => s.n === 5, "Domov, Vložiť, Rozloženie, Revízia, Zobraziť"),
        Q("Kde je príkaz <b>Uložiť ako</b>?", ["na karte Súbor", "na karte Domov", "na karte Vložiť", "na karte Zobraziť"], "Súbor"),
        Q("Ako sa volá horný pruh s kartami a tlačidlami?", ["pás s nástrojmi", "stavový riadok", "panel úloh", "pravítko"], "pás s nástrojmi")],
    memo: ["Pás s nástrojmi má karty <b>Domov, Vložiť, Rozloženie, Revízia, Zobraziť</b>…"], vedel: "Ctrl + F1 skryje alebo zobrazí pás s nástrojmi." });

  add("s_stav", { name: "Stavový riadok a lupa", ic: "🔎",
    intro: "Dole vo Worde je <b>stavový riadok</b>: počet strán a slov, jazyk, režim zobrazenia a lupa. Píšeš sloh, ktorý má mať 250 až 300 slov. Pridávaj odseky a sleduj stavový riadok.",
    c: [{ k: "o", t: "num", l: "Odseky (každý 60 slov):", min: 0, max: 10, def: 2, u: "" }, { k: "z", t: "one", l: "Lupa:", o: [["50", "50 %"], ["100", "100 %"], ["150", "150 %"]] }, { k: "r", t: "one", l: "Zobrazenie:", o: [["tl", "rozloženie pri tlači"], ["cit", "režim čítania"], ["web", "webové rozloženie"]] }],
    f(s) { const w = s.o * 60, pg = Math.max(1, Math.ceil(w / 330));
      return { html: `<div class="sx-status">Strana ${pg} z ${pg} · ${w} slov · slovenčina · ${{ tl: "📄", cit: "📖", web: "🌐" }[s.r]} · ${s.z} %</div>`, out: w >= 250 && w <= 300 ? ["ok", "✅ Rozsah slohu sedí."] : ["", w < 250 ? "Sloh je krátky." : "Sloh je dlhý."], v: { w } }; },
    d: s => `${s.w} slov, ${s.r}, ${s.z} %`,
    g: [G("Napíš sloh, ktorý má <b>250 – 300 slov</b>, a zobraz ho v <b>režime čítania</b>.", s => s.w >= 250 && s.w <= 300 && s.r === "cit", "5 odsekov = 300 slov, režim čítania"),
        Q("Kde vo Worde zistíš <b>počet slov</b>?", ["v stavovom riadku dole", "na karte Vložiť", "v ponuke Štart", "v názve súboru"], "stavový riadok"),
        Q("Čo zmení <b>lupa</b>?", ["Iba to, ako veľko text vidíš na obrazovke", "Veľkosť písma v dokumente", "Veľkosť strany", "Počet slov"], "len zobrazenie")],
    memo: ["<b>Stavový riadok</b>: strany, slová, jazyk, zobrazenie, lupa."], vedel: "Lupa nemení dokument – vytlačený vyzerá rovnako pri 50 % aj 200 %." });

  /* 2.2 Vytvorenie, uloženie, otvorenie */
  add("s_ulozako", { name: "Dialóg Uložiť ako", ic: "💾",
    intro: "Ukladáš nový dokument. Vyber priečinok, napíš názov a typ súboru. Simulátor ukáže výslednú <b>cestu</b> a upozorní na chyby.",
    c: [{ k: "d", t: "one", l: "Priečinok:", o: [["Dokumenty\\Skola", "Dokumenty\\Skola"], ["Plocha", "Plocha"], ["Stiahnuté", "Stiahnuté"]] }, { k: "n", t: "one", l: "Názov:", o: [["Dokument1", "Dokument1"], ["sloh_zima_Novak", "sloh_zima_Novak"], ["sloh: zima?", "sloh: zima?"]] }, { k: "t", t: "one", l: "Typ:", o: [["docx", "Dokument Word (.docx)"], ["pdf", "PDF (.pdf)"], ["odt", "OpenDocument (.odt)"]] }],
    f(s) { const bad = /[:?]/.test(s.n), vag = s.n === "Dokument1";
      return { html: `<div class="sx-addr">💾 C:\\Users\\Ziak\\${s.d}\\${esc(s.n)}.${s.t}</div>`, out: bad ? ["bad", "❌ Názov obsahuje zakázané znaky : ? (zakázané sú aj \\ / * \" < > |)."] : vag ? ["warn", "⚠️ Z názvu Dokument1 o pár dní nebudeš vedieť, čo je vnútri."] : ["ok", "✅ Uložené."], v: { ok: !bad && !vag } }; },
    d: s => `${s.d}\\${esc(s.n)}.${s.t}`,
    g: [G("Ulož sloh do priečinka <b>Skola</b> s výstižným názvom ako <b>dokument Word</b>.", s => s.ok && s.d === "Dokumenty\\Skola" && s.t === "docx", "Dokumenty\\Skola\\sloh_zima_Novak.docx"),
        G("Vyskúšaj názov so <b>zakázanými znakmi</b>.", s => /[:?]/.test(s.n), "sloh: zima?"),
        Q("Kedy použiješ <b>Uložiť ako</b> namiesto Uložiť?", ["Keď chcem inú cestu, názov alebo typ súboru", "Vždy", "Nikdy", "Keď chcem dokument vytlačiť"], "nová kópia / iné miesto")],
    memo: ["<b>Uložiť</b> prepíše súbor, <b>Uložiť ako</b> vytvorí nový (iné miesto, názov, typ).", "V názve nesmie byť <b>\\ / : * ? \" < > |</b>."], vedel: "Ctrl + S = Uložiť, F12 = Uložiť ako." });

  add("s_autosave", { name: "Výpadok prúdu", ic: "⚡",
    intro: "Píšeš referát <b>60 minút</b>. Nastav, ako ukladáš. V 55. minúte vypadne prúd. Koľko práce stratíš?",
    c: [{ k: "ctrl", t: "one", l: "Ctrl + S stláčam:", o: [["0", "nikdy"], ["30", "každých 30 min"], ["5", "každých 5 min"]] }, { k: "auto", t: "one", l: "Automatické ukladanie (OneDrive):", o: [["vyp", "vypnuté"], ["zap", "zapnuté"]] }],
    f(s) { let last = 0; if (+s.ctrl) last = Math.floor(55 / +s.ctrl) * +s.ctrl; if (s.auto === "zap") last = 55; const lost = 55 - last;
      return { html: meter("Zachránená práca", last / 55 * 100), reads: [["stratené minúty", lost, 1, lost > 10]], v: { lost } }; },
    d: s => `Ctrl+S ${s.ctrl === "0" ? "nikdy" : "každých " + s.ctrl + " min"}, autosave ${s.auto} → stratené ${s.lost} min`,
    g: [G("Nastav ukladanie tak, aby si <b>nestratil nič</b>.", s => s.lost === 0, "automatické ukladanie zapnuté"),
        G("Bez automatického ukladania stratíš najviac <b>5 minút</b>.", s => s.auto === "vyp" && s.lost <= 5, "Ctrl + S každých 5 min"),
        Q("Kde sa dá nájsť staršia verzia dokumentu z OneDrive?", ["v histórii verzií", "v koši", "v ponuke Štart", "nikde"], "História verzií")],
    memo: ["Ukladaj často (<b>Ctrl + S</b>) alebo zapni <b>automatické ukladanie</b>."], vedel: "Word má aj Automatické obnovenie – po páde ponúkne poslednú uloženú kópiu." });

  /* 2.3 Strana, písmo, riadkovanie */
  add("s_stranka", { name: "Nastavenie strany", ic: "📄",
    intro: "Na karte <b>Rozloženie</b> nastavíš veľkosť papiera, orientáciu a okraje. Sleduj náhľad strany.",
    c: [{ k: "v", t: "one", l: "Papier:", o: [["A4", "A4"], ["A5", "A5"]] }, { k: "o", t: "one", l: "Orientácia:", o: [["n", "na výšku"], ["s", "na šírku"]] }, { k: "ok", t: "one", l: "Okraje:", o: [["uz", "úzke 1,27 cm"], ["nor", "normálne 2,5 cm"], ["sir", "široké 5 cm"]] }],
    f(s) { let w = s.v === "A4" ? 210 : 148, h = s.v === "A4" ? 297 : 210; if (s.o === "s") [w, h] = [h, w]; const m = { uz: 12.7, nor: 25, sir: 50 }[s.ok], sc = .5, area = Math.round((w - 2 * m) * (h - 2 * m) / (w * h) * 100);
      return { html: `<svg viewBox="0 0 ${w * sc + 20} ${h * sc + 20}" class="sx-svg" style="max-width:${w * sc + 20}px"><rect x="10" y="10" width="${w * sc}" height="${h * sc}" fill="#fff" stroke="#566381"/><rect x="${10 + m * sc}" y="${10 + m * sc}" width="${(w - 2 * m) * sc}" height="${(h - 2 * m) * sc}" fill="#D5DFFB"/></svg>`, reads: [["miesto na text", area + " %", 1], ["rozmer", w + " × " + h + " mm"]], v: { area } }; },
    d: s => `${s.v}, ${s.o === "n" ? "na výšku" : "na šírku"}, okraje ${s.ok} → ${s.area} %`,
    g: [G("Nastav stranu A4 na šírku s <b>najväčším</b> miestom na text.", s => s.v === "A4" && s.o === "s" && s.ok === "uz", "A4, na šírku, úzke okraje"),
        G("Nastav A5 na výšku s normálnymi okrajmi (brožúrka).", s => s.v === "A5" && s.o === "n" && s.ok === "nor", "A5, na výšku, normálne"),
        Q("Aký veľký je papier <b>A4</b>?", ["210 × 297 mm", "148 × 210 mm", "100 × 150 mm", "297 × 420 mm"], "210 × 297 mm")],
    memo: ["Strana: <b>veľkosť</b>, <b>orientácia</b>, <b>okraje</b> – karta Rozloženie."], vedel: "Papier A5 je presne polovica A4, A3 je dvojnásobok A4." });

  add("s_odsek", { name: "Písmo a riadkovanie", ic: "🔤",
    intro: "Referát musí mať najviac <b>1 stranu</b>. Nastav písmo, veľkosť, riadkovanie a zarovnanie a sleduj, koľko strán zaberie a ako dobre sa číta.",
    c: [{ k: "p", t: "one", l: "Písmo:", o: [["Calibri", "Calibri"], ["Times New Roman", "Times New Roman"], ["Comic Sans MS", "Comic Sans"]] }, { k: "vel", t: "one", l: "Veľkosť:", o: [["10", "10"], ["12", "12"], ["16", "16"]] }, { k: "r", t: "one", l: "Riadkovanie:", o: [["1", "1,0"], ["1.5", "1,5"], ["2", "2,0"]] }, { k: "z", t: "one", l: "Zarovnanie:", o: [["left", "vľavo"], ["justify", "do bloku"], ["center", "na stred"]] }],
    f(s) { const pages = Math.round(+s.vel / 12 * +s.r / 1.15 * .75 * 100) / 100; const read = pct(100 - (s.vel === "10" ? 25 : 0) - (s.p === "Comic Sans MS" ? 25 : 0) - (s.z === "center" ? 30 : 0) - (s.r === "1" ? 10 : 0));
      return { html: `<div class="sx-paper" style="font-family:'${s.p}';font-size:${+s.vel * 1.1}px;line-height:${+s.r * 1.2};text-align:${s.z}">Netopiere sú jediné cicavce, ktoré naozaj lietajú. V tme sa orientujú pomocou ozveny a zimu prespia v jaskyniach.</div>` + meter("Čitateľnosť", read), reads: [["strán", nf(pages, 2), 1, pages > 1]], v: { pages, read } }; },
    d: s => `${s.p} ${s.vel}, riadkovanie ${s.r}, ${s.z} → ${nf(s.pages, 2)} str., čitateľnosť ${s.read} %`,
    g: [G("Nastav referát na <b>najviac 1 stranu</b> s čitateľnosťou <b>aspoň 80 %</b>.", s => s.pages <= 1 && s.read >= 80, "napr. Calibri 12, riadkovanie 1,5, vľavo alebo do bloku (0,98 strany)"),
        G("Ukáž, ako <b>nemá</b> vyzerať odborný text (čitateľnosť do 30 %).", s => s.read <= 30, "Comic Sans, 10, na stred, riadkovanie 1"),
        Q("Kde sa nastavuje riadkovanie?", ["v skupine Odsek na karte Domov", "na karte Vložiť", "v ponuke Súbor → Tlač", "v Prieskumníkovi"], "Domov → Odsek")],
    memo: ["Odborný text: čitateľné písmo 11 – 12, riadkovanie 1,15 – 1,5, zarovnanie vľavo alebo do bloku."], vedel: "Times New Roman vznikol pre noviny The Times v roku 1932." });

  /* 2.4 Kopírovanie a obtekanie */
  add("s_schranka", { name: "Kopírovať, vystrihnúť, prilepiť", ic: "📋",
    intro: "V texte sú tri slová v zlom poradí: <b>DOM PES VEĽKÝ</b>. Používaj schránku: <b>Ctrl + X</b> vystrihne, <b>Ctrl + C</b> skopíruje, <b>Ctrl + V</b> prilepí na koniec. Poskladaj vetu.",
    c: [{ k: "s", t: "seq", l: "Moje kroky:", rep: 1, max: 10, o: [["x:DOM", "✂ Ctrl+X „DOM“"], ["x:PES", "✂ Ctrl+X „PES“"], ["x:VEĽKÝ", "✂ Ctrl+X „VEĽKÝ“"], ["c:PES", "📋 Ctrl+C „PES“"], ["v", "📌 Ctrl+V na koniec"], ["z", "↩ Ctrl+Z späť"]] }],
    f(s) { let doc = ["DOM", "PES", "VEĽKÝ"], clip = "", hist = []; s.s.forEach(a => { hist.push([doc.slice(), clip]); if (a === "z") { hist.pop(); const h = hist.pop(); if (h) [doc, clip] = [h[0], h[1]]; return; } const [t, w] = a.split(":"); if (t === "x" && doc.includes(w)) { doc.splice(doc.indexOf(w), 1); clip = w; } else if (t === "c" && doc.includes(w)) clip = w; else if (t === "v" && clip) doc.push(clip); });
      return { html: `<div class="sx-addr big">${doc.join(" ") || "<i>prázdne</i>"}</div><div class="sx-note">📋 Schránka: <b>${clip || "prázdna"}</b></div>`, v: { doc: doc.join(" ") } }; },
    d: s => `„${s.doc}“`,
    g: [G("Poskladaj vetu <b>VEĽKÝ DOM PES</b>.", s => s.doc === "VEĽKÝ DOM PES", "Ctrl+X DOM, Ctrl+V, Ctrl+X PES, Ctrl+V"),
        G("Pomocou kopírovania urob text <b>DOM PES VEĽKÝ PES</b>.", s => s.doc === "DOM PES VEĽKÝ PES", "Ctrl+C PES a Ctrl+V"),
        Q("Aký je rozdiel medzi <b>Ctrl + C</b> a <b>Ctrl + X</b>?", ["C nechá text na mieste, X ho odstráni", "C je rýchlejšie", "X kopíruje do iného programu", "Žiadny"], "kopírovať vs. vystrihnúť")],
    memo: ["<b>Ctrl + C</b> kopírovať, <b>Ctrl + X</b> vystrihnúť, <b>Ctrl + V</b> prilepiť, <b>Ctrl + Z</b> späť."], vedel: "Win + V vo Windows ukáže históriu schránky – posledných 25 skopírovaných vecí." });

  add("s_obtekanie", { name: "Obtekanie obrázka", ic: "🖼️",
    intro: "Vkladáš obrázok do článku. Vyber spôsob <b>obtekania textom</b> a polohu a sleduj náhľad.",
    c: [{ k: "o", t: "one", l: "Obtekanie:", o: [["riadok", "v riadku s textom"], ["stv", "štvorcové"], ["za", "za textom"], ["pred", "pred textom"]] }, { k: "p", t: "one", l: "Poloha:", o: [["l", "vľavo"], ["r", "vpravo"]] }],
    f(s) { const T = "Text článku o zime. ".repeat(10); const img = `<span class="sx-img" style="${s.o === "stv" ? `float:${s.p === "l" ? "left" : "right"};margin:4px 8px` : s.o === "riadok" ? "display:inline-block;vertical-align:bottom" : `position:absolute;${s.p === "l" ? "left" : "right"}:10px;top:10px;opacity:${s.o === "za" ? .35 : 1};z-index:${s.o === "za" ? 0 : 2}`}">❄️</span>`;
      return { html: `<div class="sx-paper" style="position:relative;font-size:13px">${img}<span style="position:relative;z-index:1">${T}</span></div>`, out: s.o === "pred" ? ["bad", "⚠️ Obrázok zakrýva text."] : null, v: {} }; },
    d: s => `${s.o}, ${s.p === "l" ? "vľavo" : "vpravo"}`,
    g: [G("Obrázok daj <b>vpravo</b> tak, aby ho text pekne <b>obtekal</b>.", s => s.o === "stv" && s.p === "r", "štvorcové, vpravo"),
        G("Obrázok použi ako <b>vodotlač</b> v pozadí textu.", s => s.o === "za", "za textom"),
        Q("Pri ktorom obtekaní obrázok <b>zakryje</b> text?", ["pred textom", "za textom", "štvorcové", "v riadku s textom"], "pred textom")],
    memo: ["Obtekanie: <b>v riadku</b>, <b>štvorcové</b>, <b>za textom</b>, <b>pred textom</b>."], vedel: "Kotva pri obrázku ukazuje, ku ktorému odseku obrázok patrí." });

  /* 3.1 Logo v Skicári */
  const PAL = ["#FFFFFF", "#1E3FA8", "#F2A516", "#C0392B"];
  add("s_pixel", { name: "Pixelové logo", ic: "🟦",
    intro: "Nakresli jednoduché logo na mriežke 8 × 8. Vyber farbu štetca a klikaj na pixely (druhým klikom farbu zmažeš). Dobré logo je <b>jednoduché</b>, má <b>málo farieb</b> a často je <b>súmerné</b>.",
    c: [{ k: "b", t: "one", l: "Farba štetca:", o: [["1", "🟦 modrá"], ["2", "🟨 žltá"], ["3", "🟥 červená"]] }, { k: "g", t: "grid", l: "Kresli:", w: 8, h: 8, b: "b", pal: PAL }],
    f(s) { const g = s.g, n = g.filter(Boolean).length, cols = new Set(g.filter(Boolean)).size; let sym = true; for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) if (g[y * 8 + x] !== g[y * 8 + 7 - x]) sym = false;
      return { reads: [["vyfarbené pixely", n], ["farieb", cols], ["súmerné", sym ? "áno ↔" : "nie"]], v: { n, cols, sym } }; },
    d: s => `${s.n} pixelov, ${s.cols} farby, ${s.sym ? "súmerné" : "nesúmerné"}`,
    g: [G("Nakresli <b>súmerné</b> logo (ľavá polovica = zrkadlo pravej) s aspoň <b>16</b> pixelmi.", s => s.sym && s.n >= 16, "čokoľvek zrkadlové, napr. srdce či písmeno H"),
        G("Nakresli logo z <b>presne 2 farieb</b> s aspoň 10 pixelmi.", s => s.cols === 2 && s.n >= 10, "dve farby štetca"),
        Q("Ktorý nástroj v Skicári vyfarbí celú uzavretú plochu naraz?", ["Výplň (vedierko)", "Guma", "Ceruzka", "Lupa"], "vedierko")],
    memo: ["Dobré logo: <b>jednoduché</b>, málo farieb, dobre zapamätateľné."], vedel: "Logo Apple v roku 1977 malo 6 farebných pruhov, dnes je jednofarebné." });

  const PT = [["p1", "nakresliť presný kruh"], ["p2", "vyfarbiť pozadie"], ["p3", "napísať názov školy"], ["p4", "vymazať chybu"], ["p5", "otočiť logo o 90°"]];
  add("s_nastroje", { name: "Nástroje Skicára", ic: "🖌️",
    intro: "Ku každej úlohe pri tvorbe loga vyber vhodný nástroj Skicára.",
    c: [{ k: "m", t: "each", l: "Úloha → nástroj:", i: PT, o: [["tvar", "⬭ tvar + Shift"], ["vyp", "🪣 výplň"], ["txt", "A text"], ["guma", "🧽 guma"], ["otoc", "↻ otočiť"]] }],
    f(s) { const A = { p1: "tvar", p2: "vyp", p3: "txt", p4: "guma", p5: "otoc" }, n = PT.filter(([k]) => s.m[k] === A[k]).length; return { html: meter("Logo hotové", n * 20), v: { n } }; },
    d: s => `správne ${s.n} z 5`,
    g: [G("Vyber nástroj pre <b>všetkých 5</b> úloh.", s => s.n === 5, "tvar+Shift, výplň, text, guma, otočiť"),
        Q("Prečo pri kreslení elipsy držíš <b>Shift</b>?", ["Aby bol presný kruh", "Aby bola hrubšia", "Aby sa vyfarbila", "Aby sa uložila"], "presný kruh / štvorec"),
        Q("Prečo výplň niekedy vyfarbí celý obrázok?", ["Tvar nie je uzavretý – farba „vytečie“", "Je zlá farba", "Obrázok je veľký", "Skicár je pokazený"], "medzera v obryse")],
    memo: ["<b>Shift</b> + tvar = kruh/štvorec, <b>výplň</b> len do uzavretej plochy."], vedel: "Skicár (Paint) je vo Windows od roku 1985." });

  /* 3.2 Logo firmy */
  add("s_kontrast", { name: "Farby loga a kontrast", ic: "🌗",
    intro: "Vyber farbu pozadia a písma loga. Sleduj <b>kontrast</b> – či sa dá názov firmy prečítať aj z diaľky.",
    c: [{ k: "bg", t: "one", l: "Pozadie:", o: [["#FFFFFF", "biela"], ["#FFE082", "svetložltá"], ["#1E3FA8", "tmavomodrá"], ["#12805A", "zelená"]] }, { k: "fg", t: "one", l: "Písmo:", o: [["#FFFFFF", "biela"], ["#FFD54F", "žltá"], ["#16213A", "čierna"], ["#4CAF50", "zelená"]] }],
    f(s) { const L = h => { const c = [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; }; const a = L(s.bg), b = L(s.fg), r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      return { html: `<div class="sx-logo" style="background:${s.bg};color:${s.fg}">🐝 VČIELKA s.r.o.</div>`, reads: [["kontrast", nf(r, 1) + " : 1", 1, r < 4.5]], out: r >= 7 ? ["ok", "✅ Výborne čitateľné."] : r >= 4.5 ? ["warn", "Čitateľné."] : ["bad", "❌ Zle čitateľné."], v: { r: Math.round(r * 10) / 10 } }; },
    d: s => `kontrast ${nf(s.r, 1)} : 1`,
    g: [G("Nastav farby s kontrastom <b>aspoň 10 : 1</b>.", s => s.r >= 10, "napr. čierne písmo na bielej alebo žltej"),
        G("Nastav <b>zle čitateľnú</b> kombináciu (kontrast pod 2 : 1).", s => s.r < 2, "napr. žltá na bielej, zelená na zelenej"),
        Q("Aký kontrast sa odporúča pre bežný text?", ["aspoň 4,5 : 1", "1 : 1", "aspoň 1,5 : 1", "na kontraste nezáleží"], "4,5 : 1")],
    memo: ["Text musí mať dostatočný <b>kontrast</b> s pozadím (aspoň 4,5 : 1)."], vedel: "Kontrast 21 : 1 má čierna na bielej – viac sa nedá." });

  add("s_logovelk", { name: "Logo v rôznych veľkostiach", ic: "🔍",
    intro: "Logo musí fungovať na billboarde aj ako malá ikonka na karte prehliadača (16 × 16 px). Nastav, aké podrobné je logo, a sleduj čitateľnosť v rôznych veľkostiach.",
    c: [{ k: "det", t: "one", l: "Logo:", o: [["jed", "jednoduchý symbol"], ["str", "symbol + krátky názov"], ["slo", "podrobná kresba + dlhý text"]] }, { k: "kde", t: "one", l: "Použitie:", o: [["fav", "ikonka 16 px"], ["viz", "vizitka"], ["bil", "billboard"]] }],
    f(s) { const R = { jed: { fav: 95, viz: 90, bil: 85 }, str: { fav: 50, viz: 95, bil: 95 }, slo: { fav: 5, viz: 40, bil: 90 } }[s.det][s.kde]; return { html: meter("Čitateľnosť", R), v: { R } }; },
    d: s => `${s.det} na ${s.kde}: ${s.R} %`,
    g: [G("Vyber logo, ktoré bude čitateľné aj ako <b>ikonka 16 px</b> (aspoň 90 %).", s => s.kde === "fav" && s.R >= 90, "jednoduchý symbol"),
        G("Ukáž, že podrobná kresba <b>nefunguje</b> na vizitke (pod 50 %).", s => s.det === "slo" && s.kde === "viz", "podrobná kresba na vizitke"),
        Q("Prečo firmy majú viac <b>variantov loga</b>?", ["Aby fungovalo v rôznych veľkostiach a na rôznom pozadí", "Aby boli drahšie", "Lebo sa nevedia rozhodnúť", "Kvôli zákonu"], "rôzne použitie")],
    memo: ["Logo musí fungovať <b>malé aj veľké</b> – preto sa robia varianty."], vedel: "Logá sa za posledné roky zjednodušujú, aby boli čitateľné na mobile." });

  /* 3.3 Logo na tlač a publikovanie */
  add("s_export", { name: "Exportér loga", ic: "📦",
    intro: "Logo potrebuješ na rôzne účely. Vyber formát a farebný model a sleduj, či je výsledok vhodný.",
    c: [{ k: "u", t: "one", l: "Na čo:", o: [["web", "web"], ["tlac", "tlač letákov"], ["tric", "tričká (veľká tlač)"]] }, { k: "f", t: "one", l: "Formát:", o: [["png", "PNG (priehľadné)"], ["jpg", "JPG"], ["pdf", "PDF / SVG (vektor)"]] }, { k: "m", t: "one", l: "Farby:", o: [["rgb", "RGB"], ["cmyk", "CMYK"]] }],
    f(s) { let p = 100, W = []; if (s.u === "web") { if (s.m === "cmyk") { p -= 40; W.push("Obrazovka používa RGB."); } if (s.f === "jpg") { p -= 30; W.push("JPG nemá priehľadnosť – logo bude v bielom obdĺžniku."); } }
      else { if (s.m === "rgb") { p -= 30; W.push("Tlačiareň mieša farby CMYK – farby sa posunú."); } if (s.f !== "pdf") { p -= s.u === "tric" ? 50 : 30; W.push("Bitmapa sa pri zväčšení rozkostičkuje."); } }
      return { html: meter("Vhodnosť", p), out: [p === 100 ? "ok" : "warn", p === 100 ? "✅ Presne tak." : W.join(" ")], v: { p } }; },
    d: s => `${s.u}: ${s.f.toUpperCase()}, ${s.m.toUpperCase()} → ${s.p} %`,
    g: [G("Priprav logo na <b>web</b> so 100 % vhodnosťou.", s => s.u === "web" && s.p === 100, "PNG (alebo vektor), RGB"),
        G("Priprav logo na <b>tričká</b> so 100 % vhodnosťou.", s => s.u === "tric" && s.p === 100, "vektor PDF/SVG, CMYK"),
        Q("Čo znamená <b>CMYK</b>?", ["Farby tlače: azúrová, purpurová, žltá, čierna", "Farby obrazovky", "Formát súboru", "Rozlíšenie"], "tlačové farby")],
    memo: ["Web: <b>RGB, PNG/SVG</b>. Tlač: <b>CMYK, vektor (PDF)</b>."], vedel: "K v CMYK znamená Key – kľúčovú, čiernu farbu." });

  add("s_orez", { name: "Pomer strán a orezanie", ic: "✂️",
    intro: "Logo s rozmermi <b>1200 × 600 px</b> (2 : 1) treba dať na rôzne miesta. Vyber cieľ a spôsob, ako ho prispôsobíš.",
    c: [{ k: "c", t: "one", l: "Cieľ:", o: [["prof", "profilová fotka 1 : 1"], ["ban", "banner 4 : 1"], ["sir", "široký obrázok 2 : 1"]] }, { k: "sp", t: "one", l: "Prispôsobím:", o: [["natiah", "natiahnem"], ["orez", "orežem"], ["okraj", "pridám okraje (pozadie)"]] }],
    f(s) { const same = s.c === "sir"; const r = same ? ["ok", "✅ Pomer sedí, netreba nič meniť."] : s.sp === "natiah" ? ["bad", "❌ Logo je zdeformované."] : s.sp === "orez" ? ["warn", "⚠️ Časť loga (napr. text) sa odrezala."] : ["ok", "✅ Logo je celé a nezdeformované."];
      return { out: r, v: { r: r[0] } }; },
    d: s => `${s.c}, ${s.sp} → ${s.r}`,
    g: [G("Daj logo na <b>profilovú fotku</b> bez deformácie a bez odrezania.", s => s.c === "prof" && s.sp === "okraj", "pridať okraje"),
        G("Ukáž, čo spraví <b>natiahnutie</b> pri banneri.", s => s.c === "ban" && s.sp === "natiah", "deformácia"),
        Q("Aký pomer strán má štvorec?", ["1 : 1", "2 : 1", "16 : 9", "4 : 3"], "1 : 1")],
    memo: ["Pri zmene <b>pomeru strán</b>: neťahať – orezať alebo pridať okraje."], vedel: "Instagram pôvodne povoľoval len štvorcové fotky 1 : 1." });

  /* 3.4 Hlavičkový papier */
  add("s_hlavicka", { name: "Navrhni hlavičkový papier", ic: "🧾",
    intro: "Hlavičkový papier firmy má obsahovať údaje, podľa ktorých firmu spoznáš a kontaktuješ. Vyber, čo naň dáš.",
    c: [{ k: "e", t: "multi", l: "Na papieri:", o: [["logo", "logo"], ["nazov", "názov firmy"], ["adr", "adresa"], ["ico", "IČO"], ["kont", "telefón a e-mail"], ["web", "web"], ["mem", "vtipný obrázok"], ["vel", "obrovské logo na pol strany"]] }],
    f(s) { const need = ["logo", "nazov", "adr", "ico", "kont"], p = pct(need.filter(x => has(s.e, x)).length * 20 - (has(s.e, "mem") ? 30 : 0) - (has(s.e, "vel") ? 30 : 0));
      return { html: `<div class="sx-paper" style="font-size:12px"><b>${has(s.e, "logo") ? "🐝 " : ""}${has(s.e, "nazov") ? "VČIELKA s.r.o." : ""}</b> ${has(s.e, "adr") ? "· Hlavná 1, Rimavská Sobota" : ""} ${has(s.e, "ico") ? "· IČO 12345678" : ""}<br>${has(s.e, "kont") ? "📞 0900 123 456 · ✉️ info@vcielka.sk" : ""} ${has(s.e, "web") ? "· 🌐 vcielka.sk" : ""}${has(s.e, "mem") ? "<br>😂🐸" : ""}${has(s.e, "vel") ? "<div style='font-size:60px'>🐝</div>" : ""}<hr>Vážený pán…</div>` + meter("Profesionalita", p), v: { p } }; },
    d: s => `profesionalita ${s.p} %`,
    g: [G("Navrhni hlavičkový papier so <b>100 %</b> profesionalitou.", s => s.p === 100, "logo, názov, adresa, IČO, kontakt (web môže byť navyše)"),
        Q("Čo je <b>IČO</b>?", ["Identifikačné číslo organizácie", "Číslo účtu", "Telefónne číslo", "Heslo firmy"], "identifikačné číslo"),
        Q("Kde vo Worde vytvoríš hlavičku, ktorá je na každej strane?", ["Vložiť → Hlavička", "Domov → Písmo", "Revízia → Pravopis", "Zobraziť → Lupa"], "Vložiť → Hlavička")],
    memo: ["Hlavičkový papier: <b>logo, názov, adresa, IČO, kontakt</b> – jednoducho a prehľadne."], vedel: "Šablónu hlavičkového papiera uložíš ako .dotx – každý nový list potom začne z nej." });

  add("s_pata", { name: "Hlavička, päta a čísla strán", ic: "🔢",
    intro: "Ponuka firmy má 3 strany. Nastav hlavičku, číslovanie a <b>odlišnú prvú stranu</b> (titulnú). Sleduj náhľad strán.",
    c: [{ k: "h", t: "one", l: "Hlavička:", o: [["nie", "žiadna"], ["logo", "logo a názov"]] }, { k: "c", t: "one", l: "Čísla strán:", o: [["nie", "žiadne"], ["dole", "dole na stred"], ["hore", "hore vpravo"]] }, { k: "prv", t: "one", l: "Odlišná prvá strana:", o: [["nie", "nie"], ["ano", "áno"]] }],
    f(s) { const pg = i => `<div class="sx-pg">${(s.prv === "ano" && i === 1) ? "<b>TITULNÁ</b>" : `${s.h === "logo" ? "<small>🐝 Včielka</small>" : ""}${s.c === "hore" ? `<small style="float:right">${i}</small>` : ""}`}<div class="t">≡≡≡</div>${s.c === "dole" && !(s.prv === "ano" && i === 1) ? `<small>${i}</small>` : ""}</div>`;
      return { html: `<div class="sx-pgs">${[1, 2, 3].map(pg).join("")}</div>`, v: {} }; },
    d: s => `hlavička ${s.h}, čísla ${s.c}, prvá odlišná ${s.prv}`,
    g: [G("Nastav: titulná strana bez hlavičky a čísla, ostatné s logom a číslom <b>dole</b>.", s => s.h === "logo" && s.c === "dole" && s.prv === "ano", "logo, dole, odlišná prvá strana"),
        Q("Čo sa stane, keď v hlavičke zmeníš text na 2. strane?", ["Zmení sa na všetkých stranách (okrem odlišnej prvej)", "Zmení sa len na 2. strane", "Vymaže sa dokument", "Nič"], "hlavička je spoločná"),
        Q("Prečo nevpisovať čísla strán ručne?", ["Automatické číslovanie sa samo upraví, keď pridáš stranu", "Ručne to nejde", "Je to drahšie", "Kvôli farbe"], "automatika")],
    memo: ["Hlavička a päta sú na <b>každej strane</b>, číslovanie je <b>automatické</b>."], vedel: "Dvojklik do hornej časti strany vo Worde otvorí úpravu hlavičky." });

  /* 4.1 Inštalácia programu */
  add("s_instal", { name: "Sprievodca inštaláciou", ic: "📥",
    intro: "Inštaluješ program na úpravu fotiek. Prejdi sprievodcom. Pozor: niektoré inštalátory majú zaškrtnuté <b>pribalené programy</b>, ktoré nechceš.",
    c: [{ k: "lic", t: "one", l: "Licenčná zmluva:", o: [["ano", "súhlasím"], ["nie", "nesúhlasím"]] }, { k: "typ", t: "one", l: "Typ inštalácie:", o: [["odp", "odporúčaná (všetko)"], ["vlast", "vlastná"]] }, { k: "x", t: "multi", l: "Zaškrtnuté navyše:", o: [["tool", "☑ panel nástrojov SuperSearch"], ["home", "☑ zmeniť domovskú stránku"], ["ikon", "☑ ikona na ploche"]], def: ["tool", "home", "ikon"] }],
    f(s) { if (s.lic === "nie") return { out: ["bad", "⛔ Bez súhlasu s licenciou sa program nenainštaluje."], v: { ok: false, junk: 0 } };
      const junk = s.typ === "odp" ? 2 : s.x.filter(x => x !== "ikon").length; return { html: cards([{ e: "✅", t: "Foto editor" }].concat(junk ? [{ e: "🗑️", t: junk + " nechcené programy" }] : [])), out: junk ? ["warn", "⚠️ Nainštalovalo sa aj niečo, čo si nechcel."] : ["ok", "✅ Čistá inštalácia."], v: { ok: true, junk } }; },
    d: s => s.ok ? `nainštalované, nechcené: ${s.junk}` : "nenainštalované",
    g: [G("Nainštaluj program <b>bez</b> nechcených doplnkov (ikona na ploche môže ostať).", s => s.ok && s.junk === 0, "súhlas, vlastná inštalácia, odškrtnúť panel a domovskú stránku"),
        G("Ukáž, čo spraví <b>odporúčaná</b> inštalácia.", s => s.ok && s.junk === 2, "odporúčaná – nainštaluje aj doplnky"),
        Q("Kde sa nechcené programy najčastejšie skrývajú?", ["v predvolene zaškrtnutých políčkach", "v ponuke Štart", "v koši", "v aktualizáciách Windows"], "zaškrtnuté políčka")],
    memo: ["Pri inštalácii voľ <b>vlastnú</b> inštaláciu a <b>odškrtni</b> pribalené programy."], vedel: "Programy, ktoré sa nainštalujú „ako bonus“, sa volajú PUP – potenciálne nechcené programy." });

  add("s_stiahni", { name: "Odkiaľ program stiahnuť?", ic: "⬇️",
    intro: "Chceš program GIMP. Na internete je veľa tlačidiel „Stiahnuť“. Vyber zdroj a sleduj riziko.",
    c: [{ k: "z", t: "one", l: "Zdroj:", o: [["ofic", "gimp.org (oficiálna stránka)"], ["store", "Microsoft Store"], ["rekl", "veľké zelené DOWNLOAD v reklame"], ["crack", "„GIMP_PRO_CRACK.exe“ z fóra"]] }, { k: "kont", t: "one", l: "Pred spustením:", o: [["nic", "nič nekontrolujem"], ["av", "skontrolujem antivírusom"]] }],
    f(s) { const r = { ofic: 5, store: 0, rekl: 70, crack: 95 }[s.z] * (s.kont === "av" ? .6 : 1); return { html: meter("Riziko vírusu", r, 1), v: { r: Math.round(r) } }; },
    d: s => `${s.z}, riziko ${s.r} %`,
    g: [G("Stiahni GIMP s <b>najmenším</b> rizikom.", s => s.r <= 5, "oficiálna stránka alebo Microsoft Store"),
        Q("Prečo je nebezpečné tlačidlo DOWNLOAD v <b>reklame</b>?", ["Vedie inam, často na malvér", "Je pomalšie", "Je platené", "Nie je nebezpečné"], "falošné tlačidlá"),
        Q("GIMP je zadarmo. Čo je <b>crack</b>?", ["Nelegálne „prelomenie“ programu, často s vírusom", "Novšia verzia", "Návod", "Oficiálna aktualizácia"], "nelegálna úprava")],
    memo: ["Programy sťahuj z <b>oficiálnej stránky</b> alebo z <b>obchodu</b>."], vedel: "GIMP je bezplatný open-source editor fotiek, podobný Photoshopu." });

  /* 4.2 Úprava fotografií */
  const photo = (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7EC8F0"); g.addColorStop(.6, "#E8F4FF"); g.addColorStop(.6, "#6BAA4A"); g.addColorStop(1, "#3F7A2A"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#FFD54F"; x.beginPath(); x.arc(W * .8, H * .2, H * .12, 0, 7); x.fill(); x.fillStyle = "#8D5524"; x.fillRect(W * .2, H * .35, W * .06, H * .3); x.fillStyle = "#2E7D32"; x.beginPath(); x.arc(W * .23, H * .33, H * .17, 0, 7); x.fill(); x.fillStyle = "#E53935"; x.fillRect(W * .5, H * .45, W * .18, H * .18); x.fillStyle = "#6D2B1F"; x.beginPath(); x.moveTo(W * .48, H * .46); x.lineTo(W * .59, H * .33); x.lineTo(W * .7, H * .46); x.fill(); };
  add("s_jas", { name: "Oprav tmavú fotku", ic: "☀️",
    intro: "Fotka z výletu je tmavá a vyblednutá. Uprav <b>jas</b>, <b>kontrast</b> a <b>sýtosť</b>, kým nebude vyzerať ako vzor vpravo.",
    cv: [440, 160],
    c: [{ k: "j", t: "num", l: "Jas:", min: -50, max: 50, s: 10, def: -40, u: "" }, { k: "k", t: "num", l: "Kontrast:", min: -50, max: 50, s: 10, def: -30, u: "" }, { k: "sy", t: "num", l: "Sýtosť:", min: -50, max: 50, s: 10, def: -30, u: "" }],
    draw(cv, s) { const x = cv.getContext("2d"); x.clearRect(0, 0, 440, 160); const o = document.createElement("canvas"); o.width = 210; o.height = 150; photo(o.getContext("2d"), 210, 150);
      x.filter = `brightness(${100 + (s.j + 40) * 1.2}%) contrast(${100 + (s.k + 30) * 1.4}%) saturate(${100 + (s.sy + 30) * 1.6}%) brightness(.6) contrast(.6) saturate(.5)`; x.drawImage(o, 5, 5); x.filter = "none"; x.drawImage(o, 225, 5); x.fillStyle = "#16213A"; x.font = "bold 12px Arial"; x.fillText("tvoja úprava", 10, 152); x.fillText("vzor", 230, 152); },
    f(s) { const d = Math.abs(s.j - 30) + Math.abs(s.k - 40) + Math.abs(s.sy - 40); return { reads: [["zhoda so vzorom", pct(100 - d / 1.5) + " %", 1]], v: { z: pct(100 - d / 1.5) } }; },
    d: s => `jas ${s.j}, kontrast ${s.k}, sýtosť ${s.sy} → zhoda ${s.z} %`,
    g: [G("Uprav fotku tak, aby sa zhodovala so vzorom aspoň na <b>90 %</b>.", s => s.z >= 90, "jas +30, kontrast +40, sýtosť +40"),
        Q("Čo robí <b>kontrast</b>?", ["Zväčšuje rozdiel medzi svetlými a tmavými miestami", "Mení len farbu oblohy", "Zmenšuje fotku", "Orezáva fotku"], "rozdiel svetlé/tmavé"),
        Q("Prečo pri úpravách pracovať na <b>kópii</b> fotky?", ["Aby som mal originál, keby sa úprava nepodarila", "Kópia je menšia", "Originál sa nedá upraviť", "Kvôli farbám"], "originál zostane")],
    memo: ["Základné úpravy: <b>jas, kontrast, sýtosť</b>, teplota farieb, orezanie."], vedel: "Úprava fotky príliš veľkou sýtosťou vyzerá neprirodzene – menej je niekedy viac." });

  add("s_kompoz", { name: "Pravidlo tretín", ic: "📐",
    intro: "Pri orezaní fotky pomáha <b>pravidlo tretín</b>: dôležitý objekt dáš na priesečník čiar, ktoré delia fotku na tretiny. Posúvaj výrez a sleduj, kde je domček.",
    cv: [440, 170],
    c: [{ k: "x", t: "num", l: "Výrez vodorovne:", min: 0, max: 4, def: 2, u: "" }, { k: "y", t: "num", l: "Výrez zvisle:", min: 0, max: 2, def: 1, u: "" }, { k: "m", t: "one", l: "Mriežka:", o: [["ano", "zobraziť"], ["nie", "skryť"]] }],
    draw(cv, s) { const x = cv.getContext("2d"), o = document.createElement("canvas"); o.width = 300; o.height = 210; photo(o.getContext("2d"), 300, 210); x.clearRect(0, 0, 440, 170); const sx = s.x * 22, sy = s.y * 22;
      x.drawImage(o, sx, sy, 210, 150, 115, 10, 210, 150); if (s.m === "ano") { x.strokeStyle = "rgba(255,255,255,.9)"; x.lineWidth = 1.5; [1, 2].forEach(i => { x.beginPath(); x.moveTo(115 + i * 70, 10); x.lineTo(115 + i * 70, 160); x.stroke(); x.beginPath(); x.moveTo(115, 10 + i * 50); x.lineTo(325, 10 + i * 50); x.stroke(); }); } },
    f(s) { const hx = 300 * .59 - s.x * 22, hy = 210 * .5 - s.y * 22; const d = Math.min(...[[140, 100], [70, 100], [140, 50], [70, 50]].map(([a, b]) => Math.hypot(hx - a, hy - b))); return { reads: [["vzdialenosť domčeka od priesečníka", Math.round(d) + " px", 1, d > 20]], v: { d: Math.round(d) } }; },
    d: s => `domček ${s.d} px od priesečníka`,
    g: [G("Posuň výrez tak, aby bol červený domček <b>na priesečníku</b> (do 15 px).", s => s.d <= 15, "posuň výrez, kým domček nesedí na čiare tretín"),
        Q("Kam podľa pravidla tretín dáš <b>horizont</b>?", ["na jednu z vodorovných čiar tretín", "presne do stredu", "úplne hore", "úplne dole"], "na tretinu"),
        Q("Čo je <b>orezanie</b> fotky?", ["Odstránenie okrajov, ktoré nechceš", "Zmenšenie súboru", "Zmena farieb", "Otočenie"], "výrez")],
    memo: ["<b>Pravidlo tretín</b>: dôležité veci na priesečníky čiar."], vedel: "Mobilné fotoaparáty vedia zobraziť mriežku tretín priamo pri fotení." });

  /* 4.3 Fotky na web */
  add("s_webfoto", { name: "Príprava fotky na web", ic: "🌐",
    intro: "Fotka z mobilu má 4000 × 3000 px a 6 MB. Na školský web smie mať najviac <b>500 kB</b> a aspoň 1200 px na šírku, aby bola ostrá. Nastav šírku a kvalitu JPEG.",
    c: [{ k: "w", t: "one", l: "Šírka:", o: [["4000", "4000 px (originál)"], ["2000", "2000 px"], ["1200", "1200 px"], ["600", "600 px"]] }, { k: "q", t: "one", l: "Kvalita JPEG:", o: [["95", "95 %"], ["80", "80 %"], ["50", "50 %"]] }],
    f(s) { const w = +s.w, kb = Math.round(w * w * .75 / 1e6 * { 95: 520, 80: 260, 50: 130 }[s.q]); const sharp = w >= 1200 && s.q !== "50";
      return { reads: [["rozmer", w + " × " + w * .75 + " px"], ["veľkosť", kb >= 1024 ? nf(kb / 1024, 1) + " MB" : kb + " kB", 1, kb > 500], ["kvalita na webe", sharp ? "ostrá" : "rozmazaná"]], v: { kb, sharp } }; },
    d: s => `${s.w} px, JPEG ${s.q} % → ${s.kb} kB`,
    g: [G("Priprav fotku: <b>do 500 kB</b> a pritom <b>ostrá</b>.", s => s.kb <= 500 && s.sharp, "1200 px, kvalita 80 %"),
        Q("Prečo nedávať na web originál 6 MB?", ["Stránka by sa načítavala pomaly a míňala dáta", "Je to zakázané", "Fotka by bola rozmazaná", "Nezmestí sa na server"], "rýchlosť načítania"),
        Q("Ako zmenšíš fotku bez deformácie?", ["Zmením šírku a výška sa dopočíta podľa pomeru strán", "Zmením iba šírku na polovicu a výšku nechám", "Natiahnem ju myšou", "Orežem ju na štvorec"], "zachovať pomer strán")],
    memo: ["Fotka na web: <b>menšie rozmery</b> (napr. 1200 px) a <b>kompresia</b> JPEG okolo 80 %."], vedel: "Google hodnotí stránky aj podľa rýchlosti – ťažké fotky stránke škodia." });

  add("s_exif", { name: "Čo prezradí fotka (metaúdaje)", ic: "🕵️",
    intro: "V fotke sú skryté <b>metaúdaje (EXIF)</b>: dátum, mobil a niekedy aj <b>GPS poloha</b>. Pred zverejnením rozhodni, čo z nej odstrániš.",
    c: [{ k: "zm", t: "multi", l: "Odstránim:", o: [["gps", "📍 GPS polohu"], ["dat", "📅 dátum a čas"], ["mob", "📱 typ mobilu"], ["aut", "👤 meno autora"]] }, { k: "kde", t: "one", l: "Fotka je odfotená:", o: [["doma", "doma na záhrade"], ["more", "na pláži pri mori"]] }],
    f(s) { const left = ["gps", "dat", "mob", "aut"].filter(x => !has(s.zm, x)); const risk = (has(left, "gps") ? (s.kde === "doma" ? 70 : 30) : 0) + (has(left, "dat") ? 10 : 0) + (has(left, "aut") ? 15 : 0);
      return { html: `<div class="sx-tab-mini">${[["📍 GPS", "48.3829, 20.0215"], ["📅 dátum", "18. 12. 2026 14:31"], ["📱 mobil", "Galaxy A55"], ["👤 autor", "Jana Nováková"]].map((r, i) => `<div class="${has(s.zm, ["gps", "dat", "mob", "aut"][i]) ? "del" : ""}">${r[0]}: <b>${r[1]}</b></div>`).join("")}</div>` + meter("Riziko pre súkromie", risk, 1), v: { risk, gps: has(s.zm, "gps") } }; },
    d: s => `riziko ${s.risk} %`,
    g: [G("Fotku zo <b>záhrady</b> priprav na zverejnenie s rizikom <b>0 %</b>.", s => s.kde === "doma" && s.risk === 0, "odstrániť GPS, dátum aj autora"),
        G("Ukáž, prečo je GPS z fotky <b>doma</b> najnebezpečnejšie.", s => s.kde === "doma" && !s.gps && s.risk >= 70, "nechaj GPS pri fotke z domu"),
        Q("Čo prezradí <b>GPS</b> v metaúdajoch?", ["Presné miesto, kde bola fotka urobená", "Kto je na fotke", "Heslo k mobilu", "Nič"], "polohu")],
    memo: ["<b>Metaúdaje (EXIF)</b> môžu obsahovať polohu – pred zverejnením ich odstráň."], vedel: "Veľké sociálne siete EXIF pri nahratí mažú, ale e-mail či cloud ho často nechajú." });

  /* 4.4 Archivácia fotiek */
  const NM = [["IMG_4512.jpg", "IMG_4512.jpg"], ["2026-07-14_Tatry_001.jpg", "2026-07-14_Tatry_001.jpg"], ["fotka (3) - kópia.jpg", "fotka (3) - kópia.jpg"]];
  add("s_nazvy", { name: "Pomenovanie a triedenie fotiek", ic: "🏷️",
    intro: "Máš 3 000 fotiek. Vyber spôsob pomenovania a triedenia do priečinkov a sleduj, ako rýchlo nájdeš fotky z leta v Tatrách.",
    c: [{ k: "n", t: "one", l: "Názvy súborov:", o: NM }, { k: "p", t: "one", l: "Priečinky:", o: [["nic", "všetko v jednom"], ["rok", "podľa roku"], ["rokakcia", "rok → udalosť"]] }],
    f(s) { const t = { "IMG_4512.jpg": 60, "2026-07-14_Tatry_001.jpg": 10, "fotka (3) - kópia.jpg": 80 }[s.n] * { nic: 1, rok: .5, rokakcia: .2 }[s.p]; const sec = Math.round(t * 6);
      return { html: `<div class="sx-addr">📁 Fotky${s.p === "nic" ? "" : "\\2026"}${s.p === "rokakcia" ? "\\Tatry" : ""}\\${s.n}</div>`, reads: [["hľadanie trvá", sec >= 60 ? Math.round(sec / 60) + " min" : sec + " s", 1, sec > 60]], v: { sec } }; },
    d: s => `${esc(s.n)}, ${s.p} → ${s.sec} s`,
    g: [G("Nastav archív, v ktorom fotky z Tatier nájdeš <b>najrýchlejšie</b>.", s => s.sec === 12, "dátum_udalosť_číslo + priečinky rok → udalosť"),
        Q("Prečo písať dátum v tvare <b>2026-07-14</b>?", ["Súbory sa zoradia podľa dátumu správne", "Je to kratšie", "Windows iný nepozná", "Kvôli farbe"], "rok-mesiac-deň sa radí správne"),
        Q("Čo zbytočne zaberá miesto v galérii?", ["duplikáty a rozmazané fotky", "priečinky", "názvy súborov", "metaúdaje"], "duplikáty")],
    memo: ["Pomenovanie <b>RRRR-MM-DD_udalosť_číslo</b>, priečinky <b>rok → udalosť</b>."], vedel: "Programy ako Bulk Rename Utility premenujú tisíce súborov naraz." });

  const MED = [["dvd", "💿 DVD (4,7 GB, ~10 rokov)"], ["usb", "🔑 USB kľúč (64 GB)"], ["hdd", "💽 externý disk (2 TB)"], ["cloud", "☁️ cloud (mimo domu)"], ["mob", "📱 len v mobile"]];
  add("s_nosice", { name: "Archív podľa pravidla 3-2-1", ic: "🗄️",
    intro: "Archív fotiek má 40 GB. Pravidlo <b>3-2-1</b>: aspoň <b>3 kópie</b>, na <b>2 rôznych</b> druhoch médií, <b>1</b> mimo domu. Vyber médiá.",
    c: [{ k: "m", t: "multi", l: "Kópie na:", o: MED }],
    f(s) { const fit = s.m.filter(x => x !== "dvd"); const copies = s.m.length, types = new Set(s.m.map(x => x === "cloud" ? "c" : x === "mob" ? "m" : x)).size, off = has(s.m, "cloud");
      const ok3 = copies >= 3, ok2 = types >= 2, ok1 = off, dvd = has(s.m, "dvd");
      return { html: cards([{ e: ok3 ? "✅" : "❌", t: "3 kópie", s: copies + "×" }, { e: ok2 ? "✅" : "❌", t: "2 druhy médií", s: types + "" }, { e: ok1 ? "✅" : "❌", t: "1 mimo domu" }]), out: dvd ? ["warn", "⚠️ Na jedno DVD sa 40 GB nezmestí – potrebuješ 9 diskov."] : null, v: { ok: ok3 && ok2 && ok1 && !dvd } }; },
    d: s => `${s.m.join(", ")}${s.ok ? " – 3-2-1 splnené" : ""}`,
    g: [G("Vyber médiá tak, aby si splnil pravidlo <b>3-2-1</b> (bez DVD).", s => s.ok, "napr. mobil + externý disk + cloud"),
        Q("Ktoré médium vydrží najdlhšie bez starostí?", ["Žiadne – kópie treba občas skontrolovať a obnoviť", "USB kľúč", "DVD", "mobil"], "každé médium starne"),
        Q("Čo znamená „1 mimo domu“?", ["Jedna kópia je inde (cloud, u babky), keby doma vyhorelo", "Jeden súbor na ploche", "Jeden priečinok", "Jedno heslo"], "pre prípad požiaru či krádeže")],
    memo: ["Pravidlo <b>3-2-1</b>: 3 kópie, 2 druhy médií, 1 mimo domu."], vedel: "Lacné DVD môžu byť nečitateľné už po 5 až 10 rokoch." });

  /* 5.1 Zásady prezentácie */
  add("s_slajd", { name: "Snímkový doktor", ic: "🩺",
    intro: "Uprav snímku o Slnečnej sústave tak, aby ju bolo vidno aj z poslednej lavice. Sleduj teplomer čitateľnosti.",
    c: [{ k: "t", t: "one", l: "Text:", o: [["vety", "8 dlhých viet"], ["body", "4 krátke body"]] }, { k: "v", t: "one", l: "Veľkosť písma:", o: [["14", "14"], ["28", "28"], ["40", "40"]] }, { k: "f", t: "one", l: "Farby:", o: [["dobre", "biele písmo na tmavomodrej"], ["zle", "žlté písmo na bielej"]] }, { k: "o", t: "one", l: "Obrázok:", o: [["ano", "obrázok planét"], ["vela", "10 animovaných GIF-ov"], ["nie", "žiadny"]] }],
    f(s) { const p = pct((s.t === "body" ? 30 : 0) + { 14: 0, 28: 25, 40: 20 }[s.v] + (s.f === "dobre" ? 25 : 0) + { ano: 20, vela: -10, nie: 5 }[s.o]);
      return { html: `<div class="sx-slide" style="background:${s.f === "dobre" ? "#1E3FA8" : "#fff"};color:${s.f === "dobre" ? "#fff" : "#FFE082"};font-size:${+s.v / 2.4}px"><b>Slnečná sústava</b><br>${s.t === "body" ? "• 8 planét<br>• Slnko v strede<br>• Zem je tretia<br>• Jupiter najväčší" : "Slnečná sústava je planetárny systém, ktorý tvorí Slnko a všetky telesá… ".repeat(2)}${s.o === "ano" ? " 🪐" : s.o === "vela" ? " 🪐🌍🌞🚀✨🌙⭐☄️🛸🌠" : ""}</div>` + meter("Čitateľnosť", p), v: { p } }; },
    d: s => `čitateľnosť ${s.p} %`,
    g: [G("Uprav snímku na <b>100 %</b> čitateľnosť.", s => s.p === 100, "4 body, písmo 28, biele na modrej, jeden obrázok"),
        Q("Koľko textu patrí na snímku?", ["Len kľúčové slová a krátke body", "Celý referát", "Čo najviac viet", "Žiadny text"], "heslovite"),
        Q("Prečo nedávať veľa animovaných obrázkov?", ["Odvádzajú pozornosť od toho, čo hovoríš", "Sú drahé", "PowerPoint ich nepozná", "Spomalia internet"], "rušia")],
    memo: ["Snímka: <b>málo textu</b>, veľké písmo (24+), <b>kontrast</b>, 1 – 2 obrázky."], vedel: "Pravidlo 6 × 6: najviac 6 bodov a 6 slov v bode." });

  add("s_struktura", { name: "Stavba prezentácie", ic: "🧱",
    intro: "Zoraď snímky prezentácie o psoch do správneho poradia.",
    c: [{ k: "s", t: "seq", l: "Poradie snímok:", o: [["tit", "Titulná snímka"], ["obs", "Obsah"], ["ras", "Plemená psov"], ["sta", "Starostlivosť"], ["zav", "Záver"], ["zdr", "Zdroje"]] }],
    f(s) { const A = ["tit", "obs", "ras", "sta", "zav", "zdr"], ok = (x, i) => A[i] === x || (i === 2 && x === "sta") || (i === 3 && x === "ras"); const n = s.s.filter(ok).length; return { html: meter("Štruktúra", n / 6 * 100), v: { n } }; },
    d: s => `správne ${s.n} zo 6`,
    g: [G("Zoraď <b>všetkých 6</b> snímok správne.", s => s.n === 6, "titulná → obsah → 2 snímky obsahu → záver → zdroje"),
        Q("Čo patrí na <b>titulnú</b> snímku?", ["názov témy a meno autora", "zoznam zdrojov", "záver", "všetky obrázky"], "názov + autor"),
        Q("Kam patria <b>zdroje</b>?", ["na poslednú snímku", "na titulnú snímku", "nikam", "do každého bodu"], "na koniec")],
    memo: ["Prezentácia: <b>titulná → obsah → jadro → záver → zdroje</b>."], vedel: "Ľudia si najlepšie pamätajú začiatok a koniec prezentácie." });

  /* 5.2 Prezentovanie */
  add("s_recnik", { name: "Tréning prezentovania", ic: "🎤",
    intro: "Vyber, ako budeš prezentovať, a sleduj, koľko spolužiakov ťa pozorne počúva.",
    c: [{ k: "a", t: "multi", l: "Pri prezentovaní:", o: [["oci", "👀 pozerám do triedy"], ["cit", "📖 čítam text zo snímok"], ["pom", "🐢 hovorím pomaly a nahlas"], ["chrb", "🙃 stojím chrbtom k triede"], ["prik", "💡 uvádzam príklady"], ["mob", "📱 držím mobil"]] }],
    f(s) { const p = pct(30 + (has(s.a, "oci") ? 20 : 0) + (has(s.a, "pom") ? 20 : 0) + (has(s.a, "prik") ? 20 : 0) - (has(s.a, "cit") ? 25 : 0) - (has(s.a, "chrb") ? 25 : 0) - (has(s.a, "mob") ? 15 : 0) + 10);
      return { html: `<div class="sx-lab-grid">${[...Array(10).keys()].map(i => `<span>${i < p / 10 ? "🙂" : "😴"}</span>`).join("")}</div>` + meter("Pozornosť triedy", p), v: { p } }; },
    d: s => `pozornosť ${s.p} %`,
    g: [G("Prezentuj tak, aby ťa počúvala <b>celá trieda</b>.", s => s.p === 100, "očný kontakt, pomaly a nahlas, príklady"),
        Q("Čo pomôže pri <b>tréme</b>?", ["Vyskúšať si prezentáciu vopred nahlas", "Nespať pred prezentáciou", "Čítať všetko zo snímok", "Hovoriť čo najrýchlejšie"], "nácvik"),
        Q("Čo je <b>prezentačné zobrazenie</b>?", ["Na tvojom monitore vidíš poznámky a čas, trieda len snímku", "Tlač snímok", "Zväčšenie písma", "Kontrola pravopisu"], "pomoc pre rečníka")],
    memo: ["Hovor <b>pomaly a nahlas</b>, pozeraj do triedy, nečítaj zo snímok."], vedel: "Klávesa B počas prezentácie zatemní obrazovku – trieda sa sústredí na teba." });

  add("s_cas", { name: "Stopky prezentácie", ic: "⏱️",
    intro: "Na prezentáciu máš <b>5 minút</b>. Nastav počet snímok a čas na jednu snímku a sleduj, či sa zmestíš.",
    c: [{ k: "n", t: "num", l: "Počet snímok:", min: 3, max: 20, def: 12, u: "" }, { k: "t", t: "num", l: "Čas na snímku:", min: 10, max: 90, s: 10, def: 40, u: "s" }],
    f(s) { const tot = s.n * s.t; return { html: meter("Využitý čas (5 min = 100 %)", tot / 300 * 100), reads: [["spolu", Math.floor(tot / 60) + " min " + tot % 60 + " s", 1, tot > 300]], out: tot > 300 ? ["bad", "❌ Prekročíš čas."] : tot < 240 ? ["warn", "⚠️ Skončíš príliš skoro."] : ["ok", "✅ Tak akurát."], v: { tot } }; },
    d: s => `${s.n} snímok × ${s.t} s = ${s.tot} s`,
    g: [G("Nastav prezentáciu na <b>presne 5 minút</b> s aspoň 6 snímkami.", s => s.tot === 300 && s.n >= 6, "napr. 6 × 50 s, 10 × 30 s"),
        Q("Čo urobíš, keď ti pri skúške vychádza 8 minút a máš 5?", ["Skrátim alebo zlúčim snímky", "Budem hovoriť rýchlejšie", "Vynechám záver", "Nič"], "skrátiť obsah"),
        Q("Kedy je najlepšie zmerať čas prezentácie?", ["pri nácviku nahlas doma", "počas prezentácie", "po prezentácii", "netreba"], "nácvik")],
    memo: ["Plánuj asi <b>30 – 60 s</b> na snímku a vyskúšaj si čas vopred."], vedel: "PowerPoint vie čas nacvičiť: Prezentácia → Nacvičiť časovanie." });

  /* 5.3 Projekt prezentácia */
  add("s_postup", { name: "Postup projektu", ic: "🗓️",
    intro: "Na projekt máš 2 týždne. Zoraď kroky práce v rozumnom poradí.",
    c: [{ k: "s", t: "seq", l: "Postup:", o: [["tema", "🎯 vyberiem tému"], ["osnova", "📝 osnova"], ["zdroje", "🔍 zbieram informácie a zdroje"], ["snimky", "🖼️ tvorím snímky"], ["kontr", "✅ kontrola pravopisu a zdrojov"], ["nacvik", "🎤 nácvik"], ["odovzd", "📤 odovzdanie"]] }],
    f(s) { const A = ["tema", "osnova", "zdroje", "snimky", "kontr", "nacvik", "odovzd"], n = s.s.filter((x, i) => A[i] === x || (i === 1 && x === "zdroje") || (i === 2 && x === "osnova")).length; return { html: meter("Plán", n / 7 * 100), v: { n } }; },
    d: s => `správne ${s.n} zo 7`,
    g: [G("Zoraď <b>všetkých 7</b> krokov.", s => s.n === 7, "téma → osnova a zdroje → snímky → kontrola → nácvik → odovzdanie"),
        Q("Prečo si zdroje zapisovať <b>hneď pri hľadaní</b>?", ["Na konci ich už nenájdem", "Je to rýchlejšie písať", "Kvôli farbám", "Netreba ich zapisovať"], "inak sa stratia"),
        Q("Čo je <b>plagiát</b>?", ["Vydávanie cudzej práce za svoju", "Citácia so zdrojom", "Vlastný obrázok", "Osnova"], "kopírovanie bez uvedenia autora")],
    memo: ["Projekt: <b>téma → osnova → zdroje → tvorba → kontrola → nácvik</b>."], vedel: "Veľké projekty sa plánujú v Ganttovom diagrame – časovej osi úloh." });

  add("s_animacie", { name: "Prechody a animácie s mierou", ic: "✨",
    intro: "Nastav, koľko a aké efekty použiješ v prezentácii, a sleduj, či pôsobí profesionálne.",
    c: [{ k: "p", t: "one", l: "Prechody:", o: [["ziadne", "žiadne"], ["jeden", "jeden jemný všade"], ["rozne", "na každej snímke iný"]] }, { k: "a", t: "num", l: "Animácií na snímke:", min: 0, max: 10, def: 6, u: "" }, { k: "zv", t: "one", l: "Zvuky efektov:", o: [["nie", "vypnuté"], ["ano", "potlesk a výstrely"]] }],
    f(s) { const p = pct(100 - (s.p === "rozne" ? 35 : s.p === "ziadne" ? 5 : 0) - Math.max(0, s.a - 2) * 10 - (s.zv === "ano" ? 30 : 0)); return { html: meter("Profesionalita", p), v: { p } }; },
    d: s => `profesionalita ${s.p} %`,
    g: [G("Nastav efekty na <b>100 %</b> profesionalitu.", s => s.p === 100, "jeden jemný prechod, najviac 2 animácie, bez zvukov"),
        Q("Kedy má animácia zmysel?", ["Keď postupne odkrýva body, o ktorých hovorím", "Vždy, čím viac, tým lepšie", "Keď chcem pobaviť", "Nikdy"], "podporí výklad"),
        Q("Aký je rozdiel medzi prechodom a animáciou?", ["Prechod je medzi snímkami, animácia je na objekte", "Žiadny", "Animácia je medzi snímkami", "Prechod je zvuk"], "prechod vs. animácia")],
    memo: ["Efekty <b>s mierou</b>: jeden jemný prechod, málo animácií, bez zvukov."], vedel: "Profesionálni rečníci (TED) používajú animácie len zriedka." });

  /* 6.1 Myšlienkové mapy */
  const MW = [["w1", "dážď"], ["w2", "rieka"], ["w3", "pitná voda"], ["w4", "ľad"], ["w5", "šetrenie vodou"], ["w6", "para"]];
  add("s_mapa", { name: "Postav myšlienkovú mapu", ic: "🧠",
    intro: "V strede mapy je téma <b>VODA</b>. Okolo sú hlavné vetvy. Každé kľúčové slovo priraď k vetve.",
    c: [{ k: "m", t: "each", l: "Slovo → vetva:", i: MW, o: [["sk", "🧊 skupenstvá"], ["pr", "🌧️ v prírode"], ["cl", "🚰 človek a voda"]] }],
    f(s) { const A = { w1: "pr", w2: "pr", w3: "cl", w4: "sk", w5: "cl", w6: "sk" }, n = MW.filter(([k]) => s.m[k] === A[k]).length;
      const br = b => MW.filter(([k]) => s.m[k] === b).map(x => x[1]).join(", ") || "…";
      return { html: `<svg viewBox="0 0 440 170" class="sx-svg"><circle cx="220" cy="85" r="34" fill="#2F5BEA"/><text x="220" y="90" text-anchor="middle" fill="#fff" font-weight="700">VODA</text>${[[70, 30, "🧊 skupenstvá", "sk"], [370, 30, "🌧️ v prírode", "pr"], [220, 160, "🚰 človek a voda", "cl"]].map(([x, y, t, b]) => `<line x1="220" y1="85" x2="${x}" y2="${y}" stroke="#9AA6B8" stroke-width="3"/><text x="${x}" y="${y - 2}" text-anchor="middle" font-size="12" font-weight="700">${t}</text><text x="${x}" y="${y + 13}" text-anchor="middle" font-size="11" fill="#566381">${br(b)}</text>`).join("")}</svg>`, reads: [["správne", n + " / 6", 1]], v: { n } }; },
    d: s => `správne ${s.n} zo 6`,
    g: [G("Priraď <b>všetkých 6</b> slov k správnym vetvám.", s => s.n === 6, "ľad, para → skupenstvá; dážď, rieka → príroda; pitná voda, šetrenie → človek"),
        Q("Čo je v <b>strede</b> myšlienkovej mapy?", ["hlavná téma", "záver", "najdlhšia veta", "zdroj"], "téma"),
        Q("Čo píšeme na vetvy?", ["krátke kľúčové slová", "celé vety", "otázky", "nič"], "kľúčové slová")],
    memo: ["Mapa: <b>téma v strede</b>, hlavné <b>vetvy</b>, na nich <b>kľúčové slová</b>."], vedel: "Myšlienkové mapy spopularizoval Tony Buzan v 70. rokoch." });

  add("s_mapastyl", { name: "Zapamätateľná mapa", ic: "🌈",
    intro: "Nastav vzhľad myšlienkovej mapy a sleduj, ako dobre si ju zapamätáš.",
    c: [{ k: "f", t: "one", l: "Farby vetiev:", o: [["jedna", "všetko čierne"], ["vetvy", "každá vetva iná farba"], ["duha", "každé slovo iná farba"]] }, { k: "o", t: "one", l: "Obrázky:", o: [["nie", "žiadne"], ["ikony", "malé ikony pri vetvách"]] }, { k: "t", t: "one", l: "Na vetvách:", o: [["slova", "1 – 2 slová"], ["vety", "celé vety"]] }],
    f(s) { const p = pct(30 + { jedna: 0, vetvy: 30, duha: 10 }[s.f] + (s.o === "ikony" ? 20 : 0) + (s.t === "slova" ? 20 : -10)); return { html: meter("Zapamätateľnosť", p), v: { p } }; },
    d: s => `zapamätateľnosť ${s.p} %`,
    g: [G("Nastav mapu na <b>100 %</b> zapamätateľnosť.", s => s.p === 100, "farba podľa vetiev, ikony, 1 – 2 slová"),
        Q("Prečo má každá vetva vlastnú farbu?", ["Mozog si ľahšie spojí súvisiace pojmy", "Je to povinné", "Lepšie sa tlačí", "Netreba"], "zoskupenie"),
        Q("Prečo nepísať na vetvy celé vety?", ["Mapa by bola neprehľadná a ťažko zapamätateľná", "Nevojdú sa tam písmená", "Je to zakázané", "Lebo je to pomalé"], "prehľadnosť")],
    memo: ["Farby podľa <b>vetiev</b>, <b>obrázky</b>, krátke <b>kľúčové slová</b>."], vedel: "Obrázok si mozog zapamätá ľahšie ako slovo." });

  /* 6.2 Programy na myšlienkové mapy */
  add("s_mmprog", { name: "Vyber program na mapy", ic: "🛠️",
    intro: "Nastav, čo od programu potrebuješ, a simulátor odporučí vhodný nástroj.",
    c: [{ k: "net", t: "one", l: "Internet:", o: [["online", "pracujem online"], ["offline", "musí fungovať bez internetu"]] }, { k: "tim", t: "one", l: "Spolupráca:", o: [["sam", "robím sám"], ["tim", "so spolužiakmi naraz"]] }, { k: "cena", t: "one", l: "Cena:", o: [["free", "zadarmo"], ["plat", "môže byť platený"]] }],
    f(s) { const r = s.net === "offline" ? (s.cena === "free" ? "FreeMind / Freeplane" : "XMind") : s.tim === "tim" ? (s.cena === "free" ? "Canva / Miro (zadarmo verzia)" : "MindMeister") : (s.cena === "free" ? "Canva / Coggle" : "MindMeister");
      return { html: `<div class="sx-addr big">💡 ${r}</div>`, v: { r } }; },
    d: s => s.r,
    g: [G("Nájdi program <b>zadarmo</b>, ktorý funguje <b>bez internetu</b>.", s => /FreeMind/.test(s.r), "FreeMind / Freeplane"),
        G("Nájdi nástroj, kde budete na mape pracovať <b>v tíme naraz</b> a zadarmo.", s => /Canva/.test(s.r) && s.tim === "tim", "Canva / Miro"),
        Q("Aká je výhoda <b>online</b> nástroja?", ["Mapa je dostupná odkiaľkoľvek a dá sa zdieľať", "Funguje bez internetu", "Nikdy sa nestratí", "Je vždy zadarmo"], "prístup a zdieľanie")],
    memo: ["Offline: <b>FreeMind, XMind</b>. Online a v tíme: <b>MindMeister, Canva, Miro</b>."], vedel: "Myšlienkovú mapu nakreslíš aj ručne – papier funguje vždy." });

  add("s_mmexport", { name: "Export mapy", ic: "📤",
    intro: "Hotovú mapu potrebuješ na rôzne účely. Vyber formát exportu.",
    c: [{ k: "u", t: "one", l: "Na čo:", o: [["tlac", "vytlačiť na nástenku"], ["prez", "vložiť do prezentácie"], ["upr", "neskôr ďalej upravovať"]] }, { k: "f", t: "one", l: "Formát:", o: [["pdf", "PDF"], ["png", "PNG obrázok"], ["mm", "vlastný formát programu (.mm, .xmind)"]] }],
    f(s) { const ok = { tlac: "pdf", prez: "png", upr: "mm" }[s.u] === s.f; return { out: [ok ? "ok" : "warn", ok ? "✅ Presne tak." : "⚠️ Dá sa, ale nie je to najvhodnejšie."], v: { ok } }; },
    d: s => `${s.u} → ${s.f}`,
    g: [G("Exportuj mapu tak, aby si ju mohol <b>neskôr upravovať</b>.", s => s.u === "upr" && s.ok, "vlastný formát programu"),
        G("Exportuj mapu na <b>vloženie do prezentácie</b>.", s => s.u === "prez" && s.ok, "PNG"),
        Q("Prečo si nechať aj súbor vo formáte programu?", ["Z PDF ani PNG sa mapa už ľahko neupraví", "Je menší", "Lepšie sa tlačí", "Netreba"], "upraviteľnosť")],
    memo: ["Tlač – <b>PDF</b>, obrázok – <b>PNG</b>, ďalšie úpravy – <b>formát programu</b>."], vedel: "Online nástroje vedia mapu zdieľať aj odkazom, bez exportu." });

  /* 6.3 Tvorba v editore */
  add("s_klavesy", { name: "Editor máp klávesnicou", ic: "⌨️",
    intro: "V editore máp: <b>Tab</b> pridá <b>podtému</b> (o úroveň nižšie), <b>Enter</b> pridá <b>súrodenca</b> (na rovnakej úrovni), <b>Shift + Tab</b> vráti o úroveň vyššie. Začína sa na téme ŠKOLA.",
    c: [{ k: "s", t: "seq", l: "Stlačené klávesy:", rep: 1, max: 10, o: [["tab", "Tab"], ["ent", "Enter"], ["stab", "Shift + Tab"]] }],
    f(s) { let lvl = 0, nodes = [[0, "ŠKOLA"]], c = 0; s.s.forEach(k => { if (k === "tab") lvl++; else if (k === "stab") lvl = Math.max(1, lvl - 1); if (lvl === 0) return; c++; nodes.push([lvl, "uzol " + c]); });
      const sig = nodes.map(n => n[0]).join("");
      return { html: `<div class="sx-tree">${nodes.map(([l, t]) => `<div style="margin-left:${l * 18}px">${l ? "└ " : "🧠 "}${t}</div>`).join("")}</div>`, v: { sig, n: nodes.length - 1 } }; },
    d: s => `${s.n} uzlov, úrovne ${s.sig}`,
    g: [G("Vytvor 3 hlavné vetvy pod témou (všetky na 1. úrovni).", s => s.sig === "0111", "Tab, Enter, Enter"),
        G("Vytvor vetvu, pod ňou 2 podtémy a potom ďalšiu hlavnú vetvu.", s => s.sig === "01221", "Tab, Tab, Enter, Shift+Tab"),
        Q("Ktorá kláves pridá <b>podtému</b>?", ["Tab", "Enter", "Delete", "Esc"], "Tab")],
    memo: ["<b>Tab</b> = podtéma, <b>Enter</b> = rovnaká úroveň, <b>Shift + Tab</b> = o úroveň vyššie."], vedel: "Klávesové skratky sú rovnaké vo väčšine editorov máp aj osnovy vo Worde." });

  add("s_rozlozenie", { name: "Rozloženie mapy", ic: "🗺️",
    intro: "Editor vie mapu rozložiť rôzne. Vyber obsah a rozloženie a sleduj, či sa hodia k sebe.",
    c: [{ k: "o", t: "one", l: "Obsah:", o: [["tema", "téma s vetvami (zvieratá)"], ["hist", "dejiny – udalosti v čase"], ["firma", "kto je komu šéf v klube"]] }, { k: "r", t: "one", l: "Rozloženie:", o: [["rad", "radiálne (okolo stredu)"], ["cas", "časová os"], ["org", "organizačný strom"]] }],
    f(s) { const ok = { tema: "rad", hist: "cas", firma: "org" }[s.o] === s.r; return { html: meter("Prehľadnosť", ok ? 100 : 45), v: { ok } }; },
    d: s => `${s.o} + ${s.r}`,
    g: [G("Vyber vhodné rozloženie pre <b>dejiny</b>.", s => s.o === "hist" && s.ok, "časová os"),
        G("Vyber vhodné rozloženie pre <b>klub</b> (kto komu šéfuje).", s => s.o === "firma" && s.ok, "organizačný strom"),
        Q("Aké rozloženie má klasická myšlienková mapa?", ["radiálne – okolo stredu", "časová os", "tabuľka", "zoznam"], "radiálne")],
    memo: ["Myšlienková mapa – <b>radiálne</b>, udalosti – <b>časová os</b>, hierarchia – <b>strom</b>."], vedel: "Organizačný strom firmy sa volá organigram." });

  /* 6.4 Vlastná mapa */
  add("s_rubrika", { name: "Skontroluj si mapu", ic: "📋",
    intro: "Pred odovzdaním mapy si prejdi <b>kritériá</b>. Zaškrtni, čo tvoja mapa spĺňa, a sleduj odhad známky.",
    c: [{ k: "k", t: "multi", l: "Moja mapa má:", o: [["stred", "tému v strede"], ["vetvy", "aspoň 4 hlavné vetvy"], ["hlbka", "aspoň 2 úrovne pod vetvami"], ["slova", "kľúčové slová, nie vety"], ["farby", "farby podľa vetiev"], ["obr", "obrázky alebo ikony"], ["zdroj", "uvedený zdroj"]] }],
    f(s) { const n = s.k.length, z = n >= 7 ? 1 : n >= 6 ? 2 : n >= 4 ? 3 : n >= 2 ? 4 : 5; return { html: meter("Splnené kritériá", n / 7 * 100), reads: [["odhad známky", z, 1, z > 3]], v: { n, z } }; },
    d: s => `${s.n} zo 7 kritérií → ${s.z}`,
    g: [G("Zaškrtni kritériá na známku <b>1</b>.", s => s.z === 1, "všetkých 7"),
        Q("Prečo kontrolovať prácu podľa kritérií?", ["Vidím, čo chýba, ešte pred odovzdaním", "Aby som mal viac práce", "Nemá to zmysel", "Kvôli učiteľovi"], "sebahodnotenie"),
        Q("Čo je <b>úroveň</b> mapy?", ["Vzdialenosť od stredu – vetva, podvetva, …", "Počet farieb", "Veľkosť písma", "Počet obrázkov"], "hĺbka stromu")],
    memo: ["Pred odovzdaním skontroluj prácu podľa <b>kritérií</b>."], vedel: "Sebahodnotenie je jeden z najúčinnejších spôsobov, ako sa zlepšiť." });

  add("s_zdielaj", { name: "Zdieľanie mapy", ic: "🔗",
    intro: "Mapu chceš zdieľať. Nastav, kto má prístup a čo smie, a sleduj, kto môže mapu zmeniť.",
    c: [{ k: "kto", t: "one", l: "Prístup:", o: [["ja", "len ja"], ["konk", "konkrétni ľudia (spolužiaci)"], ["link", "ktokoľvek s odkazom"]] }, { k: "pr", t: "one", l: "Oprávnenie:", o: [["view", "zobraziť"], ["kom", "komentovať"], ["edit", "upravovať"]] }],
    f(s) { const can = s.kto === "ja" ? "len ty" : s.pr === "edit" ? (s.kto === "link" ? "ktokoľvek na internete" : "spolužiaci") : "len ty"; const risk = s.kto === "link" && s.pr === "edit" ? 90 : s.kto === "link" ? 30 : 0;
      return { reads: [["upravovať môže", can]], html: meter("Riziko", risk, 1), v: { can, risk } }; },
    d: s => `${s.kto}, ${s.pr} → upravuje ${s.can}`,
    g: [G("Spolužiaci majú mapu <b>spolu upravovať</b>, cudzí ju nesmú ani vidieť.", s => s.kto === "konk" && s.pr === "edit", "konkrétni ľudia + upravovať"),
        G("Pani učiteľka má mapu len <b>komentovať</b> cez odkaz.", s => s.pr === "kom" && s.kto !== "ja", "komentovať"),
        Q("Prečo je riskantné „ktokoľvek s odkazom môže upravovať“?", ["Ktokoľvek, komu sa odkaz dostane, mapu zmení alebo zmaže", "Je to pomalé", "Je to platené", "Nie je to riskantné"], "nekontrolovaný prístup")],
    memo: ["Pri zdieľaní nastav <b>komu</b> a <b>čo</b>: zobraziť / komentovať / upravovať."], vedel: "História verzií vráti mapu do stavu pred nechcenou zmenou." });

  /* 7.1 Edukačné programy */
  add("s_priamka", { name: "Mini GeoGebra: priamka", ic: "📈",
    intro: "Vzdelávacie simulácie ako <b>GeoGebra</b> ukazujú matematiku naživo. Meň čísla <b>a</b> a <b>b</b> v rovnici <b>y = a · x + b</b> a sleduj priamku.",
    c: [{ k: "a", t: "num", l: "a (sklon):", min: -3, max: 3, def: 1, u: "" }, { k: "b", t: "num", l: "b (posun):", min: -4, max: 4, def: 0, u: "" }],
    f(s) { const X = x => 220 + x * 25, Y = y => 110 - y * 18; let ax = ""; for (let i = -8; i <= 8; i++) ax += `<line x1="${X(i)}" y1="5" x2="${X(i)}" y2="215" stroke="#EEF1F6"/>`; for (let j = -5; j <= 5; j++) ax += `<line x1="15" y1="${Y(j)}" x2="425" y2="${Y(j)}" stroke="#EEF1F6"/>`;
      const P = [[2, 3], [0, -1]];
      return { html: `<svg viewBox="0 0 440 220" class="sx-svg">${ax}<line x1="15" y1="110" x2="425" y2="110" stroke="#566381"/><line x1="220" y1="5" x2="220" y2="215" stroke="#566381"/><line x1="${X(-8)}" y1="${Y(-8 * s.a + s.b)}" x2="${X(8)}" y2="${Y(8 * s.a + s.b)}" stroke="#2F5BEA" stroke-width="3"/>${P.map(([x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="#C0392B"/><text x="${X(x) + 7}" y="${Y(y) - 6}" font-size="11">[${x}; ${y}]</text>`).join("")}</svg><div class="sx-addr">y = ${s.a} · x ${s.b < 0 ? "− " + -s.b : "+ " + s.b}</div>`, v: { a: s.a, b: s.b } }; },
    d: s => `y = ${s.a}x ${s.b < 0 ? "− " + -s.b : "+ " + s.b}`,
    g: [G("Nastav priamku, ktorá prechádza <b>oboma červenými bodmi</b> [2; 3] a [0; −1].", s => s.a === 2 && s.b === -1, "y = 2x − 1"),
        G("Nastav <b>vodorovnú</b> priamku y = 3.", s => s.a === 0 && s.b === 3, "a = 0, b = 3"),
        Q("Čo je výhoda vzdelávacej simulácie?", ["Môžem skúšať a hneď vidím výsledok", "Nemusím rozmýšľať", "Je to hra bez učenia", "Nahradí učiteľa"], "skúšanie a okamžitá spätná väzba")],
    memo: ["Vzdelávacie programy umožňujú <b>skúšať</b> a hneď vidieť <b>výsledok</b>."], vedel: "GeoGebra je zadarmo a používajú ju milióny žiakov na celom svete." });

  add("s_karticky", { name: "Aplikácia na slovíčka", ic: "🗂️",
    intro: "Aplikácia na slovíčka ti každý deň dá nové slová a opakovanie. Nastav ju a sleduj, koľko slov budeš ovládať po mesiaci.",
    c: [{ k: "n", t: "num", l: "Nových slov denne:", min: 0, max: 50, s: 5, def: 30, u: "" }, { k: "op", t: "one", l: "Opakovanie:", o: [["nie", "bez opakovania"], ["ano", "opakovanie podľa aplikácie"]] }, { k: "dni", t: "num", l: "Dní v týždni:", min: 1, max: 7, def: 3, u: "" }],
    f(s) { const days = Math.round(30 * s.dni / 7), keep = s.op === "ano" ? (s.n <= 15 ? .9 : s.n <= 25 ? .75 : .5) : .2, know = Math.round(days * s.n * keep), min = Math.round(s.n * (s.op === "ano" ? 1.5 : .5));
      return { reads: [["denne učenia", min + " min"], ["ovládaš po mesiaci", know + " slov", 1]], v: { know, min } }; },
    d: s => `${s.n} slov denne, ${s.dni}× týždenne, ${s.op} → ${s.know} slov`,
    g: [G("Nastav učenie, aby si po mesiaci ovládal <b>aspoň 300</b> slov, ale učil sa najviac <b>25 minút</b> denne.", s => s.know >= 300 && s.min <= 25, "napr. 15 slov denne, opakovanie, 7 dní v týždni"),
        Q("Prečo aplikácia slovíčka <b>opakuje</b>?", ["Bez opakovania by sme väčšinu zabudli", "Aby sme sa nudili", "Kvôli reklamám", "Je to chyba"], "krivka zabúdania"),
        Q("Čo je lepšie?", ["Učiť sa každý deň trochu", "Raz týždenne veľa naraz", "Len pred písomkou", "Je to jedno"], "pravidelnosť")],
    memo: ["Pravidelné učenie s <b>opakovaním</b> je účinnejšie ako veľa naraz."], vedel: "Metóda, ktorú tieto aplikácie používajú, sa volá rozložené opakovanie (spaced repetition)." });

  /* 7.2 Informačný systém školy */
  add("s_priemer", { name: "Vážený priemer známok", ic: "🧮",
    intro: "V školskom systéme majú známky <b>váhu</b>: písomka 3, ústne skúšanie 2, domáca úloha 1. Pridávaj známky a sleduj vážený priemer.",
    c: [{ k: "p", t: "one", l: "Písomka (váha 3):", o: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]] }, { k: "u", t: "one", l: "Ústne (váha 2):", o: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]] }, { k: "d", t: "one", l: "Domáca úloha (váha 1):", o: [["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"]] }],
    f(s) { const v = (3 * s.p + 2 * s.u + 1 * s.d) / 6, ob = (+s.p + +s.u + +s.d) / 3; return { reads: [["vážený priemer", nf(v, 2), 1], ["obyčajný priemer", nf(ob, 2)]], v: { v: Math.round(v * 100) / 100, ob } }; },
    d: s => `vážený ${nf(s.v, 2)}`,
    g: [G("Nastav známky tak, aby bol vážený priemer <b>presne 2,00</b>, hoci jedna známka je <b>4</b>.", s => s.v === 2 && (s.p === "4" || s.u === "4" || s.d === "4"), "napr. písomka 2, ústne 1, DÚ 4 → (6 + 2 + 4) / 6 = 2"),
        G("Ukáž, že <b>písomka</b> ovplyvní priemer najviac: písomka 4, ostatné 1.", s => s.p === "4" && s.u === "1" && s.d === "1", "(12 + 2 + 1) / 6 = 2,5"),
        Q("Ako sa počíta vážený priemer?", ["(známka × váha) spolu ÷ súčet váh", "súčet známok ÷ počet", "najlepšia známka", "posledná známka"], "Σ(z·v) / Σv")],
    memo: ["<b>Vážený priemer</b> = Σ(známka × váha) ÷ Σ váh."], vedel: "Aj gymrs.eu/student ráta vážený priemer – hodina má váhu 0,5, DÚ 0,25." });

  add("s_dochadzka", { name: "Dochádzka v systéme", ic: "📅",
    intro: "V polroku je z informatiky <b>34 hodín</b>. Kto vymešká viac ako <b>30 %</b>, môže byť neklasifikovaný a ide na komisionálne preskúšanie. Nastav vymeškané hodiny.",
    c: [{ k: "o", t: "num", l: "Ospravedlnené:", min: 0, max: 20, def: 4, u: "h" }, { k: "n", t: "num", l: "Neospravedlnené:", min: 0, max: 5, def: 0, u: "h" }],
    f(s) { const tot = s.o + s.n, p = tot / 34 * 100; return { html: meter("Vymeškané", p, 1), reads: [["spolu", tot + " h (" + nf(p, 1) + " %)", 1, p > 30]], out: p > 30 ? ["bad", "⚠️ Viac ako 30 % – hrozí neklasifikovanie."] : s.n ? ["warn", "⚠️ Neospravedlnené hodiny rieši triedny učiteľ (napomenutie, znížená známka zo správania)."] : ["ok", "✅ V poriadku."], v: { tot, p, n: s.n } }; },
    d: s => `${s.tot} h = ${nf(s.p, 1)} %`,
    g: [G("Nastav <b>najviac</b> ospravedlnených hodín tak, aby si ešte <b>neprekročil 30 %</b> (bez neospravedlnených).", s => s.n === 0 && s.tot === 10, "10 h = 29,4 %; 11 h = 32,4 %"),
        Q("Kto vidí dochádzku v školskom systéme?", ["žiak, rodič, triedny a vyučujúci", "ktokoľvek na internete", "len riaditeľ", "nikto"], "oprávnené osoby"),
        Q("Prečo má každý v systéme iné <b>oprávnenia</b>?", ["Aby každý videl a menil len to, čo mu patrí", "Je to lacnejšie", "Kvôli rýchlosti", "Nemajú"], "ochrana údajov")],
    memo: ["Informačný systém školy: známky, dochádzka, rozvrh – každý vidí podľa <b>oprávnení</b>."], vedel: "Na Slovensku najviac škôl používa systém EduPage od slovenskej firmy." });

  /* 8.1 Elektronická kancelária */
  const KAL = { Ty: [9, 10, 14], Ema: [11, 14, 15], Tomáš: [9, 12, 13] };
  add("s_stretnutie", { name: "Naplánuj stretnutie v kalendári", ic: "📆",
    intro: "Chceš naplánovať online stretnutie s Emou a Tomášom na <b>1 hodinu</b>. Zdieľaný kalendár ukazuje, kedy kto nemôže. Vyber čas a pozvi ich.",
    c: [{ k: "h", t: "one", l: "Začiatok:", o: [8, 9, 10, 11, 12, 13, 14, 15].map(h => [String(h), h + ":00"]) }, { k: "inv", t: "multi", l: "Pozvať:", o: [["Ema", "Ema"], ["Tomáš", "Tomáš"]] }],
    f(s) { const h = +s.h, busy = Object.entries(KAL).filter(([k, L]) => L.includes(h)).map(x => x[0]);
      return { html: `<table class="sx-tab"><thead><tr><th></th>${[8, 9, 10, 11, 12, 13, 14, 15].map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${Object.entries(KAL).map(([k, L]) => `<tr><td><b>${k}</b></td>${[8, 9, 10, 11, 12, 13, 14, 15].map(x => `<td style="background:${L.includes(x) ? "#FBE3E0" : x === h ? "#DDF3EA" : "#fff"}">${L.includes(x) ? "✖" : x === h ? "✔" : ""}</td>`).join("")}</tr>`).join("")}</tbody></table>`, out: busy.length ? ["bad", "❌ V tom čase nemôže: " + busy.join(", ")] : s.inv.length < 2 ? ["warn", "Pozvi oboch."] : ["ok", "✅ Pozvánka odoslaná, všetci môžu."], v: { ok: !busy.length && s.inv.length === 2, h } }; },
    d: s => `${s.h}:00${s.ok ? ", všetci môžu" : ""}`,
    g: [G("Nájdi čas, keď môžu <b>všetci traja</b>, a pozvi oboch.", s => s.ok, "8:00 – jediná hodina, keď nikto nemá ✖"),
        Q("Na čo je <b>zdieľaný kalendár</b>?", ["Vidím, kedy majú kolegovia voľno", "Na kreslenie", "Na zálohu súborov", "Na posielanie peňazí"], "plánovanie"),
        Q("Ktorý nástroj slúži na online stretnutie?", ["Teams / Meet / Zoom", "Excel", "Skicár", "Kalkulačka"], "videokonferencia")],
    memo: ["E-kancelária: <b>zdieľaný kalendár</b>, <b>online stretnutia</b>, cloud."], vedel: "Teams a Outlook ukážu voľné okná kolegov priamo pri plánovaní." });

  add("s_epodpis", { name: "Dokument pre úrad", ic: "🏛️",
    intro: "Rodičia potrebujú poslať úradu žiadosť. Vyber, ako ju pošlú a podpíšu, a sleduj, či ju úrad prijme.",
    c: [{ k: "c", t: "one", l: "Poslať cez:", o: [["mail", "obyčajný e-mail"], ["slov", "slovensko.sk (elektronická schránka)"], ["posta", "poštou"]] }, { k: "p", t: "one", l: "Podpis:", o: [["nie", "bez podpisu"], ["sken", "naskenovaný podpis"], ["kep", "elektronický podpis občianskym preukazom (eID)"], ["ruka", "vlastnou rukou"]] }],
    f(s) { const ok = (s.c === "slov" && s.p === "kep") || (s.c === "posta" && s.p === "ruka"); return { out: [ok ? "ok" : "bad", ok ? "✅ Úrad žiadosť prijal." : "❌ Úrad žiadosť neprijme – chýba platný podpis alebo správny spôsob doručenia."], v: { ok, c: s.c } }; },
    d: s => `${s.c} + ${s.p} → ${s.ok ? "prijatá" : "neprijatá"}`,
    g: [G("Pošli žiadosť <b>elektronicky</b> tak, aby ju úrad prijal.", s => s.ok && s.c === "slov", "slovensko.sk + elektronický podpis eID"),
        Q("Čo potrebuješ na elektronický podpis?", ["občiansky preukaz s čipom (eID), čítačku a PIN", "e-mail", "fotku podpisu", "heslo k Wi-Fi"], "eID"),
        Q("Prečo nestačí naskenovaný podpis?", ["Dá sa ľahko skopírovať, nepreukazuje, kto podpísal", "Je rozmazaný", "Je čiernobiely", "Stačí"], "nedá sa overiť")],
    memo: ["Úradné podanie online: <b>slovensko.sk</b> + <b>elektronický podpis</b> (eID)."], vedel: "Elektronický podpis s eID má na Slovensku rovnakú platnosť ako vlastnoručný." });

  /* 8.2 Technológie v športe a umení */
  const SNZ = [["z1", "počet krokov"], ["z2", "tep srdca"], ["z3", "trasa behu"], ["z4", "výška – schody"]];
  add("s_hodinky", { name: "Senzory v športových hodinkách", ic: "⌚",
    intro: "Športové hodinky majú viac <b>senzorov</b>. Ku každému údaju vyber senzor, ktorý ho meria.",
    c: [{ k: "m", t: "each", l: "Údaj → senzor:", i: SNZ, o: [["acc", "akcelerometer"], ["opt", "optický snímač (svetlo na koži)"], ["gps", "GPS"], ["bar", "barometer (tlak vzduchu)"]] }, { k: "kr", t: "num", l: "Krokov za deň:", min: 0, max: 20000, s: 1000, def: 6000, u: "" }],
    f(s) { const A = { z1: "acc", z2: "opt", z3: "gps", z4: "bar" }, n = SNZ.filter(([k]) => s.m[k] === A[k]).length, km = s.kr * .7 / 1000;
      return { reads: [["správne senzory", n + " / 4", 1], ["prejdené", nf(km, 1) + " km"], ["kalórie", Math.round(s.kr * .04) + " kcal"]], v: { n, kr: s.kr, km } }; },
    d: s => `senzory ${s.n}/4, ${s.kr} krokov = ${nf(s.km, 1)} km`,
    g: [G("Priraď správne <b>všetky 4</b> senzory.", s => s.n === 4, "akcelerometer, optický, GPS, barometer"),
        G("Nastav počet krokov, pri ktorom prejdeš <b>7 km</b> (krok = 70 cm).", s => s.kr === 10000, "10 000 krokov"),
        Q("Ako hodinky merajú tep?", ["Svetlom cez kožu sledujú prietok krvi", "Mikrofónom", "Cez GPS", "Odhadom podľa času"], "optický senzor")],
    memo: ["Hodinky: <b>akcelerometer</b> (kroky), <b>optický</b> snímač (tep), <b>GPS</b> (trasa), <b>barometer</b> (výška)."], vedel: "Odporúčaných 10 000 krokov denne vzniklo pôvodne z japonskej reklamy na krokomer." });

  add("s_var", { name: "Videorozhodca a vysokorýchlostné kamery", ic: "⚽",
    intro: "Pri ofsajde rozhoduje zlomok sekundy. Nastav počet kamier a snímok za sekundu a sleduj, ako presne VAR určí polohu hráča.",
    c: [{ k: "k", t: "num", l: "Počet kamier:", min: 1, max: 12, def: 2, u: "" }, { k: "fps", t: "one", l: "Snímok za sekundu:", o: [["25", "25"], ["50", "50"], ["200", "200"]] }],
    f(s) { const err = Math.round(800 / +s.fps / Math.sqrt(s.k)); return { reads: [["presnosť polohy", "± " + err + " cm", 1, err > 10]], out: err <= 5 ? ["ok", "✅ Rozhodnutie je spoľahlivé."] : ["warn", "⚠️ Pri tesnom ofsajde môže byť rozhodnutie zlé."], v: { err } }; },
    d: s => `${s.k} kamier, ${s.fps} fps → ± ${s.err} cm`,
    g: [G("Nastav systém s presnosťou <b>± 3 cm</b> alebo lepšou.", s => s.err <= 3, "veľa kamier a 200 fps"),
        Q("Prečo pomáha viac <b>snímok za sekundu</b>?", ["Zachytí presnejší okamih prihrávky", "Obraz je farebnejší", "Je lacnejšie", "Nepomáha"], "jemnejší čas"),
        Q("Kde sa ešte používa podobná technológia?", ["Jastrabie oko v tenise", "Účtovníctvo", "Pečenie chleba", "Nikde"], "Hawk-Eye")],
    memo: ["Technológie v športe: <b>senzory</b>, <b>vysokorýchlostné kamery</b>, analýza dát."], vedel: "Systém VAR na MS 2022 používal 12 kamier sledujúcich 29 bodov tela každého hráča." });

  /* 8.3 Film a hudba */
  add("s_stream", { name: "Streamovanie a mobilné dáta", ic: "📺",
    intro: "Máš mobilný balík <b>10 GB</b> na mesiac. Nastav kvalitu videa a koľko hodín mesačne pozeráš cez mobilné dáta.",
    c: [{ k: "q", t: "one", l: "Kvalita:", o: [["sd", "SD (0,7 GB/h)"], ["hd", "HD (3 GB/h)"], ["4k", "4K (7 GB/h)"]] }, { k: "h", t: "num", l: "Hodín mesačne:", min: 0, max: 30, def: 10, u: "h" }, { k: "wifi", t: "one", l: "Doma cez Wi-Fi:", o: [["nie", "nie"], ["ano", "áno – mobilné dáta len 2 h"]] }],
    f(s) { const per = { sd: .7, hd: 3, "4k": 7 }[s.q], h = s.wifi === "ano" ? Math.min(2, s.h) : s.h, gb = Math.round(per * h * 10) / 10; return { html: meter("Využitie balíka 10 GB", gb * 10, 1), reads: [["minieš", nf(gb, 1) + " GB", 1, gb > 10]], out: gb > 10 ? ["bad", "❌ Dáta ti dôjdu pred koncom mesiaca."] : null, v: { gb, h: s.h } }; },
    d: s => `${s.q}, ${s.h} h → ${nf(s.gb, 1)} GB`,
    g: [G("Pozeraj <b>aspoň 10 hodín</b> mesačne a nevyčerpaj 10 GB.", s => s.h >= 10 && s.gb <= 10, "SD kvalita alebo doma cez Wi-Fi"),
        Q("Prečo 4K spotrebuje toľko dát?", ["Má 4-krát viac pixelov ako Full HD", "Má lepší zvuk", "Je dlhšie", "Nespotrebuje"], "viac pixelov"),
        Q("Čo je <b>streamovanie</b>?", ["Prehrávanie cez internet bez stiahnutia celého súboru", "Kopírovanie DVD", "Nahrávanie z rádia", "Tlač plagátu"], "priebežné prehrávanie")],
    memo: ["Stream sa prehráva <b>priebežne</b>, vyššia kvalita = viac <b>dát</b>."], vedel: "Netflix spotrebuje okolo 15 % všetkých dát stiahnutých na internete." });

  add("s_mixer", { name: "Hudobný mixážny pult", ic: "🎚️",
    intro: "Pieseň má 4 stopy: <b>spev, gitara, basa, bicie</b>. Nastav ich hlasitosť. Spev má byť najvýraznejší, ale nič sa nesmie stratiť.",
    c: [{ k: "sp", t: "num", l: "🎤 spev:", min: 0, max: 10, def: 5, u: "" }, { k: "gi", t: "num", l: "🎸 gitara:", min: 0, max: 10, def: 8, u: "" }, { k: "ba", t: "num", l: "🎵 basa:", min: 0, max: 10, def: 5, u: "" }, { k: "bi", t: "num", l: "🥁 bicie:", min: 0, max: 10, def: 9, u: "" }],
    f(s) { const L = [s.sp, s.gi, s.ba, s.bi], top = s.sp > Math.max(s.gi, s.ba, s.bi), all = L.every(x => x >= 3), clip = L.reduce((a, b) => a + b) > 28;
      return { html: `<div class="sx-mix">${[["🎤", s.sp], ["🎸", s.gi], ["🎵", s.ba], ["🥁", s.bi]].map(([e, v]) => `<div><i style="height:${v * 10}%"></i><span>${e}</span></div>`).join("")}</div>`, out: clip ? ["bad", "❌ Príliš nahlas – zvuk skresľuje (clipping)."] : top && all ? ["ok", "✅ Vyvážený mix, spev je zreteľný."] : ["warn", !top ? "⚠️ Spev zaniká." : "⚠️ Niektorý nástroj nie je počuť."], v: { ok: top && all && !clip } }; },
    d: s => `spev ${s.sp}, gitara ${s.gi}, basa ${s.ba}, bicie ${s.bi}`,
    g: [G("Namixuj pieseň tak, aby bol <b>spev najvýraznejší</b>, všetko bolo počuť a nič neskresľovalo.", s => s.ok, "napr. spev 8, gitara 6, basa 5, bicie 6"),
        Q("Čo je <b>stopa</b> v hudobnom programe?", ["Samostatná nahrávka jedného nástroja alebo hlasu", "Celá pieseň", "Prípona súboru", "Reproduktor"], "jedna vrstva"),
        Q("Ako sa volá skreslenie z príliš hlasného signálu?", ["clipping", "streaming", "kodek", "bitrate"], "clipping")],
    memo: ["V hudbe sa nahráva do <b>stôp</b>, mix nastaví ich <b>hlasitosť</b>."], vedel: "Kedysi sa pieseň nahrávala naraz na jeden pás, dnes môže mať aj 100 stôp." });

  /* ===== CSS ===== */
  const css = `.sx-tree{background:#fff;border:1px solid #D6DCE6;border-radius:10px;padding:8px 12px;font-family:Consolas,monospace;font-size:13px}.sx-tree div{margin-left:14px}
  .sx-desk{border-radius:10px;height:150px;position:relative;overflow:hidden;border:1.6px solid #566381}.sx-desk .win{position:absolute;left:30px;top:20px;padding:8px 12px;border-radius:6px;box-shadow:0 4px 12px rgba(0,0,0,.3);background:#fff}.sx-desk .bar{position:absolute;left:0;right:0;bottom:0;height:30px;display:flex;justify-content:space-between;align-items:center;padding:0 10px;background:#E9EDF3}
  .sx-ribbon{display:flex;gap:2px;flex-wrap:wrap;background:#2B579A;padding:4px;border-radius:8px 8px 0 0;margin-bottom:6px}.sx-ribbon span{color:#fff;font-size:12px;padding:4px 8px}
  .sx-status{background:#E9EDF3;font-size:13px;padding:5px 10px;border-radius:6px;font-family:Consolas,monospace}
  .sx-paper{background:#fff;border:1px solid #9AA6B8;border-radius:4px;padding:14px 16px;box-shadow:0 4px 10px -6px rgba(0,0,0,.3);overflow:hidden;min-height:110px}
  .sx-img{display:inline-block;width:60px;height:50px;background:#D5DFFB;border-radius:6px;font-size:30px;text-align:center;line-height:50px}
  .sx-logo{font-size:30px;font-weight:800;padding:22px;border-radius:12px;text-align:center;border:1px solid #D6DCE6}
  .sx-pgs{display:flex;gap:10px}.sx-pg{flex:1;aspect-ratio:.7;background:#fff;border:1px solid #9AA6B8;border-radius:4px;padding:6px;font-size:11px;display:flex;flex-direction:column;justify-content:space-between;text-align:center}.sx-pg .t{color:#C5CDD9;font-size:20px}
  .sx-pages{display:flex;flex-wrap:wrap;gap:4px}.sx-pages span{width:28px;height:36px;border:1px solid #9AA6B8;border-radius:3px;background:#fff;display:flex;align-items:center;justify-content:center;font-size:12px}.sx-pages span.hit{background:#FFE082;font-weight:800}
  .sx-tab-mini div{background:#fff;border:1px solid #D6DCE6;border-radius:6px;padding:4px 9px;margin:3px 0;font-size:13.5px}.sx-tab-mini div.del{opacity:.35;text-decoration:line-through}
  .sx-slide{aspect-ratio:16/9;max-width:420px;border-radius:8px;border:1px solid #9AA6B8;padding:14px;overflow:hidden;line-height:1.35}
  .sx-mix{display:flex;gap:16px;height:130px;align-items:flex-end;padding:8px;background:#16213A;border-radius:10px}.sx-mix>div{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center}.sx-mix i{display:block;width:60%;background:linear-gradient(0deg,#12805A,#F2A516,#C0392B);border-radius:4px}.sx-mix span{font-size:20px}`;
  const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
/* ===== SIMULÁTORY – TERCIA ===== */
(function () {
  "use strict";
  const { mk, meter, cards, has } = SIMDU.P, { esc, nf } = SIMDU.H, G = SIMDU.G, Q = SIMDU.Q;
  const add = (k, s) => { SIMDU.SIMS[k] = mk(s); };
  const pct = x => Math.max(0, Math.min(100, Math.round(x)));
  const COLS = "ABCDE";
  const sheet = (data, hi) => `<table class="sx-xl"><thead><tr><th></th>${COLS.split("").map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${data.map((r, i) => `<tr><th>${i + 1}</th>${r.map((v, j) => `<td class="${hi && hi(i, j) ? "hi" : ""}">${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

  /* 5.1 Excel – prostredie a vzorce */
  add("t_oblast", { name: "Bunky a oblasti", ic: "🔲",
    intro: "Bunka má <b>adresu</b> zo stĺpca (písmeno) a riadka (číslo), napr. <b>B3</b>. <b>Oblasť</b> sa zapisuje dvojbodkou: <b>A1:C2</b> = obdĺžnik od A1 po C2. Nastav začiatok a koniec oblasti.",
    c: [{ k: "c1", t: "one", l: "Od stĺpca:", o: COLS.split("").map(c => [c, c]) }, { k: "r1", t: "num", l: "Od riadka:", min: 1, max: 5, def: 1, u: "" }, { k: "c2", t: "one", l: "Po stĺpec:", o: COLS.split("").map(c => [c, c]), def: "B" }, { k: "r2", t: "num", l: "Po riadok:", min: 1, max: 5, def: 2, u: "" }],
    f(s) { const a = Math.min(COLS.indexOf(s.c1), COLS.indexOf(s.c2)), b = Math.max(COLS.indexOf(s.c1), COLS.indexOf(s.c2)), r1 = Math.min(s.r1, s.r2), r2 = Math.max(s.r1, s.r2), n = (b - a + 1) * (r2 - r1 + 1);
      return { html: sheet([...Array(5)].map(() => Array(5).fill("")), (i, j) => i + 1 >= r1 && i + 1 <= r2 && j >= a && j <= b) + `<div class="sx-addr">${s.c1}${s.r1}:${s.c2}${s.r2}</div>`, reads: [["buniek v oblasti", n, 1]], v: { ref: `${COLS[a]}${r1}:${COLS[b]}${r2}`, n } }; },
    d: s => `${s.ref} (${s.n} buniek)`,
    g: [G("Označ oblasť <b>B2:D4</b>.", s => s.ref === "B2:D4", "od B2 po D4 – 9 buniek"),
        G("Označ celý <b>stĺpec C</b> v tabuľke (riadky 1 – 5).", s => s.ref === "C1:C5", "C1:C5"),
        Q("Koľko buniek má oblasť <b>A1:B3</b>?", ["6", "5", "3", "2"], "2 stĺpce × 3 riadky")],
    memo: ["Adresa bunky = <b>stĺpec + riadok</b> (B3).", "Oblasť: <b>A1:C2</b> – ľavý horný a pravý dolný roh."], vedel: "Excel má 16 384 stĺpcov – posledný je XFD." });

  const SD = [["Jablká", 3, 1.2], ["Hrušky", 2, 1.5], ["Banány", 5, 0.9]];
  add("t_vzorec", { name: "Skladač vzorcov", ic: "🧮",
    intro: "Vzorec začína znakom <b>=</b> a používa <b>adresy buniek</b>. Keď sa číslo v bunke zmení, výsledok sa prepočíta sám. Poskladaj vzorec do bunky D2 – cena za jablká (kg × cena za kg).",
    c: [{ k: "a", t: "one", l: "Prvý operand:", o: [["B2", "B2"], ["C2", "C2"], ["3", "3"]] }, { k: "op", t: "one", l: "Operácia:", o: [["*", "×  (*)"], ["+", "+"], ["-", "−"], ["/", "÷  (/)"]] }, { k: "b", t: "one", l: "Druhý operand:", o: [["C2", "C2"], ["B2", "B2"], ["1,2", "1,2"]] }, { k: "kg", t: "num", l: "Zmeň B2 (kg jabĺk):", min: 1, max: 9, def: 3, u: "kg" }],
    f(s) { const val = x => x === "B2" ? s.kg : x === "C2" ? 1.2 : +String(x).replace(",", "."); const A = val(s.a), B = val(s.b), r = { "*": A * B, "+": A + B, "-": A - B, "/": A / B }[s.op]; const usesRef = /[A-Z]\d/.test(s.a) && /[A-Z]\d/.test(s.b);
      return { html: sheet([["Ovocie", "kg", "€/kg", "Spolu"], ["Jablká", s.kg, "1,2", nf(r, 2)], ["Hrušky", 2, "1,5", ""]], (i, j) => i === 1 && j === 3) + `<div class="sx-addr">D2: =${s.a}${s.op}${s.b}</div>`, reads: [["výsledok", nf(r, 2) + " €", 1]], v: { f: `=${s.a}${s.op}${s.b}`, r: Math.round(r * 100) / 100, usesRef, correct: s.op === "*" && ((s.a === "B2" && s.b === "C2") || (s.a === "C2" && s.b === "B2")) } }; },
    d: s => `${s.f} → ${nf(s.r, 2)}`,
    g: [G("Poskladaj vzorec, ktorý vypočíta cenu jabĺk <b>len z adries buniek</b>.", s => s.correct, "=B2*C2"),
        G("Zmeň množstvo jabĺk na <b>5 kg</b> so správnym vzorcom a sleduj, že sa výsledok prepočítal (6 €).", s => s.correct && s.r === 6, "B2 = 5, =B2*C2 → 6"),
        Q("Prečo písať do vzorca <b>adresy</b>, a nie čísla?", ["Výsledok sa prepočíta sám, keď sa údaj zmení", "Je to kratšie", "Excel čísla nepozná", "Kvôli farbe"], "automatický prepočet")],
    memo: ["Vzorec začína <b>=</b>, používa <b>adresy</b> (=B2*C2) a sám sa prepočíta."], vedel: "Stlačenie F2 v bunke ukáže vzorec farebne aj s bunkami, ktoré používa." });

  /* 5.2 Funkcie */
  const SKOK = [["Kvak", 42], ["Žbluňk", 55], ["Pružinka", 61], ["Ropucha", 38], ["Skokan", 55]];
  add("t_funkcie", { name: "Žabia olympiáda – funkcie", ic: "🐸",
    intro: "Žaby skákali do diaľky (v cm). Vyber <b>funkciu</b> a <b>oblasť</b> a sleduj výsledok v bunke B7.",
    c: [{ k: "fn", t: "one", l: "Funkcia:", o: [["SUM", "SUM (súčet)"], ["AVERAGE", "AVERAGE (priemer)"], ["MAX", "MAX"], ["MIN", "MIN"], ["COUNT", "COUNT (počet)"]] }, { k: "do", t: "one", l: "Oblasť:", o: [["B6", "B2:B6 (všetky)"], ["B4", "B2:B4 (prvé tri)"]] }],
    f(s) { const L = SKOK.slice(0, s.do === "B6" ? 5 : 3).map(x => x[1]); const r = { SUM: L.reduce((a, b) => a + b), AVERAGE: L.reduce((a, b) => a + b) / L.length, MAX: Math.max(...L), MIN: Math.min(...L), COUNT: L.length }[s.fn];
      return { html: sheet([["Žaba", "Skok (cm)", "", "", ""]].concat(SKOK.map(x => [x[0], x[1], "", "", ""])).concat([["Výsledok", nf(r, r % 1 ? 1 : 0), "", "", ""]]), (i, j) => j === 1 && i >= 1 && i <= (s.do === "B6" ? 5 : 3)) + `<div class="sx-addr">B7: =${s.fn}(B2:${s.do})</div>`, v: { fn: s.fn, do: s.do, r } }; },
    d: s => `=${s.fn}(B2:${s.do}) → ${nf(s.r, s.r % 1 ? 1 : 0)}`,
    g: [G("Zisti <b>najdlhší</b> skok zo všetkých žiab.", s => s.fn === "MAX" && s.do === "B6", "=MAX(B2:B6) → 61"),
        G("Vypočítaj <b>priemerný</b> skok všetkých žiab.", s => s.fn === "AVERAGE" && s.do === "B6", "=AVERAGE(B2:B6) → 50,2"),
        Q("Čo vráti <b>COUNT(B2:B6)</b>?", ["5 – počet buniek s číslom", "251 – súčet", "61 – maximum", "38 – minimum"], "počet čísel")],
    memo: ["<b>SUM</b> súčet, <b>AVERAGE</b> priemer, <b>MAX</b>/<b>MIN</b>, <b>COUNT</b> počet."], vedel: "Excel má viac ako 400 funkcií." });

  add("t_chyby", { name: "Lov na chyby vo vzorcoch", ic: "⚠️",
    intro: "Excel hlási chyby, keď vo vzorci niečo nesedí. Vyber vzorec a sleduj, čo Excel zobrazí.",
    c: [{ k: "f", t: "one", l: "Vzorec v bunke:", o: [["=B2/C2", "=B2/C2 (C2 je 0)"], ["=SUMA(B2:B6)", "=SUMA(B2:B6)"], ["=B2+A2", "=B2+A2 (A2 je text)"], ["=SUM(B2:B6)", "=SUM(B2:B6)"]] }, { k: "w", t: "one", l: "Šírka stĺpca:", o: [["uzka", "úzka"], ["ok", "normálna"]] }],
    f(s) { let r = { "=B2/C2": "#DELENIENULOU!", "=SUMA(B2:B6)": "#NÁZOV?", "=B2+A2": "#HODNOTA!", "=SUM(B2:B6)": "251" }[s.f]; if (r === "251" && s.w === "uzka") r = "####";
      const why = { "#DELENIENULOU!": "Delíš nulou.", "#NÁZOV?": "Excel nepozná funkciu – preklep v názve.", "#HODNOTA!": "Počítaš s textom.", "####": "Číslo sa nezmestí – rozšír stĺpec.", "251": "V poriadku." }[r];
      return { html: `<div class="sx-addr big">${r}</div>`, out: [r === "251" ? "ok" : "bad", why], v: { r } }; },
    d: s => s.r,
    g: [G("Nastav situáciu, keď Excel ukáže <b>####</b>.", s => s.r === "####", "správny vzorec v úzkom stĺpci"),
        G("Vyskúšaj vzorec s <b>preklepom</b> v názve funkcie.", s => s.r === "#NÁZOV?", "=SUMA(…)"),
        Q("Čo znamená chyba <b>#HODNOTA!</b>?", ["V operácii je text namiesto čísla", "Delenie nulou", "Úzky stĺpec", "Neznáma funkcia"], "text v počítaní")],
    memo: ["<b>####</b> úzky stĺpec, <b>#NÁZOV?</b> preklep, <b>#HODNOTA!</b> text, <b>#DELENIENULOU!</b> delenie 0."], vedel: "Anglický Excel píše chyby inak: #DIV/0!, #NAME?, #VALUE!." });

  /* 5.3 Grafy */
  add("t_typgrafu", { name: "Aký graf kedy", ic: "📊",
    intro: "Vyber údaje a typ grafu. Simulátor ukáže, či graf údaje ukazuje zrozumiteľne.",
    c: [{ k: "u", t: "one", l: "Údaje:", o: [["cas", "teplota počas týždňa"], ["podiel", "ako triedu cestuje (pešo/bus/auto) v %"], ["porov", "počet žiakov v 4 triedach"]] }, { k: "g", t: "one", l: "Graf:", o: [["ciar", "čiarový"], ["kolac", "koláčový"], ["stlp", "stĺpcový"]] }],
    f(s) { const ok = { cas: "ciar", podiel: "kolac", porov: "stlp" }[s.u] === s.g, half = s.g === "stlp";
      const D = { cas: [12, 14, 11, 16, 18, 17, 15], podiel: [50, 30, 20], porov: [28, 31, 25, 30] }[s.u]; let svg = "";
      if (s.g === "kolac") { let a = 0; const tot = D.reduce((x, y) => x + y); svg = D.map((v, i) => { const b = a + v / tot * 6.283; const p = `M110 80 L${110 + 60 * Math.cos(a)} ${80 + 60 * Math.sin(a)} A60 60 0 ${b - a > 3.14 ? 1 : 0} 1 ${110 + 60 * Math.cos(b)} ${80 + 60 * Math.sin(b)}Z`; a = b; return `<path d="${p}" fill="${["#2F5BEA", "#F2A516", "#12805A", "#C0392B", "#6A3FD0", "#0B6F8A", "#E67E22"][i]}"/>`; }).join(""); }
      else if (s.g === "stlp") { const m = Math.max(...D); svg = D.map((v, i) => `<rect x="${20 + i * 340 / D.length}" y="${150 - v / m * 130}" width="${280 / D.length}" height="${v / m * 130}" fill="#2F5BEA"/>`).join(""); }
      else { const m = Math.max(...D); svg = `<polyline fill="none" stroke="#2F5BEA" stroke-width="3" points="${D.map((v, i) => `${20 + i * 360 / (D.length - 1)},${150 - v / m * 130}`).join(" ")}"/>`; }
      return { html: `<svg viewBox="0 0 400 160" class="sx-svg">${svg}</svg>` + meter("Vhodnosť", ok ? 100 : half ? 60 : 25), v: { ok } }; },
    d: s => `${s.u} + ${s.g}${s.ok ? " ✓" : ""}`,
    g: [G("Vyber vhodný graf pre <b>teplotu počas týždňa</b>.", s => s.u === "cas" && s.ok, "čiarový – vývoj v čase"),
        G("Vyber vhodný graf pre <b>podiely v %</b>.", s => s.u === "podiel" && s.ok, "koláčový – časti celku"),
        Q("Kedy použiješ <b>stĺpcový</b> graf?", ["Na porovnanie hodnôt rôznych skupín", "Na podiely z celku", "Na vývoj v čase s mnohými bodmi", "Nikdy"], "porovnanie")],
    memo: ["<b>Čiarový</b> – vývoj v čase, <b>koláčový</b> – časti celku, <b>stĺpcový</b> – porovnanie."], vedel: "Koláčový graf so 7 a viac dielikmi je neprehľadný – vtedy je lepší stĺpcový." });

  add("t_klamlivy", { name: "Klamlivý graf", ic: "🤥",
    intro: "Predaj dvoch firiem: <b>A = 100</b>, <b>B = 110</b>. Rozdiel je len 10 %. Zmeň, kde začína os y, a sleduj, ako veľký rozdiel graf <b>zdanlivo</b> ukazuje.",
    c: [{ k: "y0", t: "one", l: "Os y začína na:", o: [["0", "0"], ["50", "50"], ["90", "90"], ["98", "98"]] }],
    f(s) { const y0 = +s.y0, h = v => (v - y0) / (115 - y0) * 130, look = Math.round(h(110) / h(100) * 100 - 100);
      return { html: `<svg viewBox="0 0 300 160" class="sx-svg" style="max-width:320px"><line x1="40" y1="150" x2="280" y2="150" stroke="#566381"/><text x="8" y="150" font-size="11">${y0}</text><rect x="70" y="${150 - h(100)}" width="70" height="${h(100)}" fill="#9AA6B8"/><rect x="180" y="${150 - h(110)}" width="70" height="${h(110)}" fill="#2F5BEA"/><text x="105" y="${145 - h(100)}" text-anchor="middle" font-size="12">A 100</text><text x="215" y="${145 - h(110)}" text-anchor="middle" font-size="12">B 110</text></svg>`, reads: [["skutočný rozdiel", "10 %"], ["graf vyzerá ako rozdiel", look + " %", 1, look > 20]], v: { look } }; },
    d: s => `graf ukazuje ${s.look} %`,
    g: [G("Nastav <b>poctivý</b> graf, kde rozdiel vyzerá tak, ako naozaj je.", s => s.look <= 10, "os od 0"),
        G("Nastav graf, ktorý rozdiel <b>zveličí viac ako 5-krát</b>.", s => s.look > 50, "os od 98 – stĺpec B vyzerá mnohonásobne vyšší"),
        Q("Na čo sa pozrieť pri grafe v novinách?", ["Kde začína os y a aké sú jednotky", "Akú má farbu", "Kto ho nakreslil", "Koľko má stĺpcov"], "os y")],
    memo: ["Stĺpcový graf má mať os y od <b>nuly</b>, inak zveličuje rozdiely."], vedel: "Klamlivé grafy sa často objavujú v reklamách a politických kampaniach." });

  /* 5.4 Projekt – meranie */
  add("t_kyvadlo", { name: "Pokus s kyvadlom", ic: "⏳",
    intro: "Skúmaš, od čoho závisí <b>čas kmitu</b> kyvadla. Meň dĺžku šnúrky a hmotnosť závažia a zapisuj výsledky do tabuľky.",
    c: [{ k: "l", t: "one", l: "Dĺžka šnúrky:", o: [["25", "25 cm"], ["50", "50 cm"], ["100", "100 cm"], ["200", "200 cm"]] }, { k: "m", t: "one", l: "Závažie:", o: [["50", "50 g"], ["200", "200 g"]] }, { k: "rec", t: "multi", l: "Zapísané merania:", o: [["25", "25 cm"], ["50", "50 cm"], ["100", "100 cm"], ["200", "200 cm"]] }],
    f(s) { const T = l => Math.round(2 * Math.PI * Math.sqrt(l / 100 / 9.81) * 100) / 100; const rows = s.rec.slice().sort((a, b) => a - b);
      return { html: `<div class="sx-split"><svg viewBox="0 0 140 160" style="width:140px"><line x1="70" y1="5" x2="${70 + 30}" y2="${10 + +s.l / 1.5}" stroke="#566381" stroke-width="2"/><circle cx="${100}" cy="${10 + +s.l / 1.5}" r="${s.m === "200" ? 12 : 7}" fill="#C0392B"/></svg>${sheet([["dĺžka (cm)", "čas kmitu (s)", "", "", ""]].concat(rows.map(l => [l, nf(T(+l), 2), "", "", ""])))}</div>`, reads: [["aktuálny kmit", nf(T(+s.l), 2) + " s", 1]], v: { n: rows.length, m: s.m } }; },
    d: s => `${s.n} meraní v tabuľke`,
    g: [G("Zapíš do tabuľky <b>všetky 4</b> dĺžky.", s => s.n === 4, "zaznamenaj 25, 50, 100 aj 200 cm"),
        Q("Ako sa zmení čas kmitu, keď dáš <b>ťažšie</b> závažie?", ["Nezmení sa", "Predĺži sa", "Skráti sa", "Kyvadlo sa zastaví"], "čas kmitu nezávisí od hmotnosti"),
        Q("Čo sa stane s časom kmitu pri <b>4-krát dlhšej</b> šnúrke?", ["Predĺži sa 2-krát", "Predĺži sa 4-krát", "Nezmení sa", "Skráti sa"], "T závisí od odmocniny dĺžky")],
    memo: ["Bádanie: <b>meniť jednu vec</b>, ostatné nechať, merať a zapisovať do tabuľky."], vedel: "Galileo vraj objavil zákony kyvadla, keď v katedrále pozoroval hojdajúci sa luster." });

  add("t_zaver", { name: "Záver z grafu", ic: "🔬",
    intro: "Graf ukazuje počet hodín spánku a priemernú známku 6 žiakov. Vyber závery, ktoré z údajov <b>naozaj vyplývajú</b>.",
    c: [{ k: "z", t: "multi", l: "Moje závery:", o: [["a", "Kto viac spal, mal v priemere lepšiu známku."], ["b", "Spánok spôsobuje lepšie známky u všetkých ľudí na svete."], ["c", "Najlepšiu známku mal žiak s 9 hodinami spánku."], ["d", "Žiaci, ktorí spia 5 hodín, sú leniví."]] }],
    f(s) { const P = [[5, 3.4], [6, 3.0], [7, 2.4], [8, 2.0], [9, 1.5], [9, 1.7]]; const ok = has(s.z, "a") && has(s.z, "c") && !has(s.z, "b") && !has(s.z, "d");
      return { html: `<svg viewBox="0 0 300 150" class="sx-svg" style="max-width:340px"><line x1="30" y1="130" x2="290" y2="130" stroke="#566381"/><line x1="30" y1="10" x2="30" y2="130" stroke="#566381"/>${P.map(([h, z]) => `<circle cx="${30 + (h - 4) * 45}" cy="${130 - (4 - z) * 38}" r="6" fill="#2F5BEA"/>`).join("")}<text x="160" y="148" font-size="11" text-anchor="middle">hodiny spánku →</text><text x="4" y="12" font-size="10">lepšia známka ↑</text></svg>`, v: { ok, wrong: s.z.filter(x => x === "b" || x === "d").length } }; },
    d: s => s.ok ? "závery sú podložené" : `nepodložené závery: ${s.wrong}`,
    g: [G("Vyber <b>iba</b> závery, ktoré z grafu naozaj vyplývajú.", s => s.ok, "a, c"),
        Q("Prečo z 6 žiakov nemôžeme tvrdiť niečo o <b>všetkých ľuďoch</b>?", ["Vzorka je príliš malá", "Graf je zle nakreslený", "Spánok sa nedá merať", "Môžeme"], "malá vzorka"),
        Q("Čo znamená, že dve veci spolu <b>súvisia</b>?", ["Menia sa spolu, ale jedna nemusí spôsobovať druhú", "Jedna vždy spôsobuje druhú", "Sú rovnaké", "Nič"], "korelácia ≠ príčina")],
    memo: ["Záver musí vychádzať z <b>údajov</b>. Súvislosť ešte neznamená <b>príčinu</b>."], vedel: "Predaj zmrzliny a počet utopených spolu súvisia – oboje spôsobuje leto, nie zmrzlina." });

  /* 6.3 Cloud */
  add("t_cloudmiesto", { name: "Plný cloud", ic: "☁️",
    intro: "Máš cloud zadarmo s <b>15 GB</b>. Synchronizuješ fotky z mobilu, školské súbory a zálohu hier. Nastav, čo sa synchronizuje, a sleduj miesto.",
    c: [{ k: "f", t: "one", l: "Fotky:", o: [["orig", "v pôvodnej kvalite (12 GB)"], ["kompr", "v úspornej kvalite (4 GB)"], ["nie", "nesynchronizovať"]] }, { k: "sk", t: "one", l: "Školské súbory (1 GB):", o: [["ano", "áno"], ["nie", "nie"]] }, { k: "h", t: "one", l: "Záloha hier (6 GB):", o: [["ano", "áno"], ["nie", "nie"]] }, { k: "p", t: "one", l: "Predplatné:", o: [["0", "zadarmo 15 GB"], ["100", "100 GB za 2 €/mes."]] }],
    f(s) { const u = { orig: 12, kompr: 4, nie: 0 }[s.f] + (s.sk === "ano" ? 1 : 0) + (s.h === "ano" ? 6 : 0), cap = s.p === "0" ? 15 : 100;
      return { html: meter("Obsadené", u / cap * 100, 1), reads: [["obsadené", u + " GB z " + cap + " GB", 1, u > cap]], out: u > cap ? ["bad", "❌ Cloud je plný – synchronizácia sa zastavila."] : null, v: { u, cap, all: s.f !== "nie" && s.sk === "ano" && s.h === "ano" } }; },
    d: s => `${s.u} / ${s.cap} GB`,
    g: [G("Synchronizuj fotky, školu <b>aj</b> hry a zmesti sa do <b>bezplatných 15 GB</b>.", s => s.all && s.cap === 15 && s.u <= 15, "fotky v úspornej kvalite (4 + 1 + 6 = 11 GB)"),
        Q("Čo je <b>synchronizácia</b>?", ["Rovnaké súbory v cloude aj vo všetkých zariadeniach", "Mazanie súborov", "Tlač súborov", "Šifrovanie"], "zosúladenie"),
        Q("Je synchronizácia aj zálohou?", ["Nie úplne – zmazanie v jednom zariadení sa prenesie aj do cloudu", "Áno, vždy", "Áno, ak je cloud platený", "Nie, cloud nemá súbory"], "zmazanie sa synchronizuje")],
    memo: ["Cloud má obmedzené miesto. <b>Synchronizácia</b> ≠ <b>záloha</b>."], vedel: "Zmazaný súbor ostáva v koši cloudu zvyčajne 30 dní." });

  add("t_cloudbezp", { name: "Bezpečne v cloude", ic: "🔐",
    intro: "Nastav zabezpečenie cloudového účtu a zdieľania a sleduj, či sa k súborom nedostane cudzí.",
    c: [{ k: "h", t: "one", l: "Heslo:", o: [["slabe", "rovnaké ako všade"], ["silne", "silné a jedinečné"]] }, { k: "fa", t: "one", l: "Dvojfaktorové overenie:", o: [["vyp", "vypnuté"], ["zap", "zapnuté"]] }, { k: "lnk", t: "one", l: "Zdieľaný priečinok:", o: [["kto", "ktokoľvek s odkazom"], ["ludia", "len pozvaní ľudia"]] }, { k: "pc", t: "one", l: "Na školskom PC:", o: [["ost", "ostanem prihlásený"], ["odh", "odhlásim sa"]] }],
    f(s) { const r = pct((s.h === "slabe" ? 30 : 0) + (s.fa === "vyp" ? 25 : 0) + (s.lnk === "kto" ? 25 : 0) + (s.pc === "ost" ? 20 : 0)); return { html: meter("Riziko úniku", r, 1), v: { r } }; },
    d: s => `riziko ${s.r} %`,
    g: [G("Nastav všetko na riziko <b>0 %</b>.", s => s.r === 0, "silné heslo, 2FA, len pozvaní, odhlásiť sa"),
        Q("Prečo je nebezpečné rovnaké heslo všade?", ["Keď unikne z jednej stránky, útočník skúsi aj cloud", "Je ťažké zapamätať", "Je pomalé", "Nie je"], "únik hesla"),
        Q("Kto uvidí súbor so zdieľaním „ktokoľvek s odkazom“?", ["Každý, komu sa odkaz dostane", "Len ja", "Len učiteľ", "Nikto"], "odkaz sa šíri")],
    memo: ["Cloud chráň <b>silným heslom</b>, <b>2FA</b>, rozumným zdieľaním a <b>odhlásením</b>."], vedel: "Väčšina únikov z cloudu nevznikne útokom na server, ale ukradnutým heslom." });

  /* 6.4 Google Disk / iCloud */
  const ROLE = [["r1", "👩‍🏫 pani učiteľka"], ["r2", "🧑‍🎓 spolužiaci v skupine"], ["r3", "👪 rodičia"]];
  add("t_triedny", { name: "Triedny priečinok", ic: "📁",
    intro: "Zakladáš zdieľaný priečinok na skupinový projekt. Nastav každému rolu: <b>čitateľ</b>, <b>komentátor</b>, <b>editor</b>.",
    c: [{ k: "m", t: "each", l: "Kto → rola:", i: ROLE, o: [["cit", "👁️ čitateľ"], ["kom", "💬 komentátor"], ["edi", "✏️ editor"]] }],
    f(s) { const A = { r1: "kom", r2: "edi", r3: "cit" }, n = ROLE.filter(([k]) => s.m[k] === A[k]).length; return { html: cards(ROLE.map(([k, l]) => ({ e: { cit: "👁️", kom: "💬", edi: "✏️" }[s.m[k]] || "⬜", t: l }))) + meter("Vhodné nastavenie", n / 3 * 100), v: { n, r2: s.m.r2 } }; },
    d: s => `vhodne ${s.n} z 3`,
    g: [G("Nastav role: spolužiaci <b>upravujú</b>, pani učiteľka <b>komentuje</b>, rodičia len <b>čítajú</b>.", s => s.n === 3, "skupina editor, učiteľka komentátor, rodičia čitateľ"),
        Q("Čo smie <b>komentátor</b>?", ["Pridávať komentáre, ale nemeniť obsah", "Všetko meniť", "Len sťahovať", "Mazať priečinok"], "komentovať"),
        Q("Kde nájdeš staršiu verziu dokumentu, ktorý niekto pokazil?", ["v histórii verzií", "v koši", "v ponuke Štart", "nikde"], "História verzií")],
    memo: ["Role: <b>čitateľ</b>, <b>komentátor</b>, <b>editor</b> (vlastník môže všetko)."], vedel: "V Google Dokumentoch vidno kurzory spolužiakov, ktorí práve píšu." });

  add("t_kos", { name: "Kôš a obnovenie", ic: "🗑️",
    intro: "Súbor z cloudu sa omylom zmazal. Nastav, koľko dní ubehlo a čo sa stalo, a zisti, či sa dá obnoviť.",
    c: [{ k: "d", t: "num", l: "Dní od zmazania:", min: 1, max: 60, s: 5, def: 6, u: "dní" }, { k: "kos", t: "one", l: "Kôš:", o: [["nie", "nevyprázdnený"], ["ano", "vyprázdnil som ho"]] }, { k: "co", t: "one", l: "Čo sa stalo:", o: [["zmaz", "súbor je zmazaný"], ["prep", "súbor je prepísaný zlou verziou"]] }],
    f(s) { let r; if (s.co === "prep") r = ["ok", "✅ Obnovíš staršiu verziu z histórie verzií."]; else if (s.kos === "ano") r = ["bad", "❌ Kôš je vyprázdnený – súbor je preč."]; else if (s.d <= 30) r = ["ok", `✅ Súbor je v koši ešte ${30 - s.d} dní.`]; else r = ["bad", "❌ Po 30 dňoch sa kôš vyprázdni sám."];
      return { out: r, v: { ok: r[0] === "ok", d: s.d, co: s.co } }; },
    d: s => `${s.co}, ${s.d} dní → ${s.ok ? "obnoviteľný" : "stratený"}`,
    g: [G("Nastav situáciu, keď zmazaný súbor (nevyprázdnený kôš) <b>už nejde</b> obnoviť kvôli času.", s => s.co === "zmaz" && !s.ok && s.d > 30, "viac ako 30 dní"),
        G("Súbor niekto prepísal zlou verziou pred 46 dňami – dá sa zachrániť?", s => s.co === "prep" && s.d === 46 && s.ok, "áno – história verzií"),
        Q("Ako dlho zvyčajne ostáva súbor v koši cloudu?", ["30 dní", "1 deň", "navždy", "1 rok"], "30 dní")],
    memo: ["Zmazané súbory sú v <b>koši</b> 30 dní, zmeny vráti <b>história verzií</b>."], vedel: "Aj vyprázdnený kôš vie niekedy obnoviť podpora firmy – ale nie je to isté." });

  /* 6.5 Lokálne a sieťové súbory */
  add("t_cesty", { name: "Poskladaj cestu", ic: "🛤️",
    intro: "Súbor môže byť <b>lokálne</b> (na tvojom disku, napr. <b>C:\\</b>) alebo na <b>sieti</b> (na serveri, napr. <b>\\\\server\\zdielane\\</b>). Poskladaj cestu a zisti, či ju otvorí aj spolužiak na inom počítači.",
    c: [{ k: "z", t: "one", l: "Začiatok:", o: [["C:\\Users\\Jana\\", "C:\\Users\\Jana\\"], ["\\\\server\\triedy\\", "\\\\server\\triedy\\"], ["Z:\\", "Z:\\ (namapovaný \\\\server\\triedy)"]] }, { k: "p", t: "one", l: "Priečinok:", o: [["Projekt\\", "Projekt\\"], ["Tercia2\\Projekt\\", "Tercia2\\Projekt\\"]] }, { k: "f", t: "one", l: "Súbor:", o: [["web.html", "web.html"]] }],
    f(s) { const net = s.z !== "C:\\Users\\Jana\\", path = s.z.split(" ")[0] + s.p + s.f; const ok = net && s.p === "Tercia2\\Projekt\\";
      return { html: `<div class="sx-addr">${esc(path)}</div>`, out: !net ? ["warn", "💻 Lokálna cesta – spolužiak ju na svojom PC neotvorí."] : ok ? ["ok", "🌐 Sieťová cesta – otvorí ju každý v triede s oprávnením."] : ["bad", "❌ Taký priečinok na serveri nie je."], v: { net, ok, z: s.z } }; },
    d: s => `${s.net ? "sieťová" : "lokálna"}${s.ok ? ", platná" : ""}`,
    g: [G("Poskladaj <b>sieťovú cestu UNC</b> (začína \\\\) k súboru web.html, ktorú otvorí aj spolužiak.", s => s.ok && s.z.startsWith("\\\\"), "\\\\server\\triedy\\Tercia2\\Projekt\\web.html"),
        G("Použi <b>namapovaný sieťový disk</b>.", s => s.ok && s.z.startsWith("Z:"), "Z:\\Tercia2\\Projekt\\web.html"),
        Q("Čo je <b>namapovaný disk</b>?", ["Sieťový priečinok, ktorý sa tvári ako písmeno disku", "Druhý pevný disk", "USB kľúč", "Kôš"], "skratka na sieťový priečinok")],
    memo: ["Lokálna cesta: <b>C:\\…</b>, sieťová (UNC): <b>\\\\server\\priečinok\\…</b>."], vedel: "Namapovať disk vieš v Prieskumníkovi: Tento počítač → Pripojiť sieťovú jednotku." });

  const PERM = [["ziak", "🧑‍🎓 žiaci"], ["ucit", "👩‍🏫 učitelia"], ["host", "👤 hosť"]];
  add("t_prava", { name: "Oprávnenia na serveri", ic: "🛂",
    intro: "Na školskom serveri je priečinok <b>Odovzdané úlohy</b>. Nastav každej skupine oprávnenie. Žiaci majú úlohy odovzdať, ale nesmú vidieť cudzie, učitelia ich čítajú aj hodnotia.",
    c: [{ k: "m", t: "each", l: "Skupina → oprávnenie:", i: PERM, o: [["nic", "⛔ žiadne"], ["cit", "👁️ čítanie"], ["zap", "📥 len zápis"], ["uplne", "✏️ úplné"]] }],
    f(s) { const A = { ziak: "zap", ucit: "uplne", host: "nic" }, n = PERM.filter(([k]) => s.m[k] === A[k]).length; const leak = s.m.ziak === "cit" || s.m.ziak === "uplne" || (s.m.host && s.m.host !== "nic");
      return { html: meter("Správne nastavené", n / 3 * 100), out: leak ? ["bad", "⚠️ Niekto vidí cudzie úlohy."] : null, v: { n } }; },
    d: s => `správne ${s.n} z 3`,
    g: [G("Nastav oprávnenia správne pre <b>všetky 3</b> skupiny.", s => s.n === 3, "žiaci len zápis, učitelia úplné, hosť žiadne"),
        Q("Prečo nedať všetkým <b>úplné</b> oprávnenia?", ["Ktokoľvek by mohol cudzie súbory zmazať alebo zmeniť", "Bolo by to pomalé", "Nedá sa to", "Nevadí to"], "ochrana údajov"),
        Q("Čo je výhoda súborov na <b>sieti</b>?", ["Sú dostupné z viacerých počítačov a server ich zálohuje", "Sú rýchlejšie ako SSD", "Nepotrebujú sieť", "Sú vždy zadarmo"], "zdieľanie a záloha")],
    memo: ["Oprávnenia: <b>čítanie, zápis, úplné</b> – každému len toľko, koľko potrebuje."], vedel: "Princíp najmenších oprávnení je základné pravidlo bezpečnosti." });

  /* 7.1 Základy HTML */
  const TAGS = [["h1", "&lt;h1&gt;Môj web&lt;/h1&gt;"], ["p", "&lt;p&gt;Ahoj, som Jana.&lt;/p&gt;"], ["b", "&lt;b&gt;Dôležité&lt;/b&gt;"], ["bad", "&lt;h2&gt;Bez konca"], ["img", "&lt;img src=\"pes.jpg\" alt=\"Pes\"&gt;"]];
  add("t_znacky", { name: "Prehliadač HTML naživo", ic: "🏷️",
    intro: "Prehliadač číta <b>značky</b> a podľa nich zobrazí stránku. Párová značka má začiatok <b>&lt;p&gt;</b> a koniec <b>&lt;/p&gt;</b>. Vyber riadky kódu a sleduj, čo prehliadač zobrazí.",
    c: [{ k: "t", t: "seq", l: "Kód stránky:", o: TAGS.map(([k, l]) => [k, l]) }],
    f(s) { const R = { h1: "<h1 style='margin:4px 0'>Môj web</h1>", p: "<p style='margin:4px 0'>Ahoj, som Jana.</p>", b: "<b>Dôležité</b>", img: "<div style='font-size:40px'>🐶</div>" }; let open = false, out = "";
      s.t.forEach(k => { if (k === "bad") { open = true; out += "<h2 style='margin:4px 0'>Bez konca"; } else out += R[k]; }); if (open) out += "</h2>";
      return { html: `<div class="sx-code">${s.t.map(k => TAGS.find(x => x[0] === k)[1]).join("<br>") || "<i>prázdne</i>"}</div><div class="sx-browser">${out || "<i>prázdna stránka</i>"}</div>`, out: open ? ["bad", "⚠️ Značka &lt;h2&gt; nie je ukončená – všetko za ňou je obrovské."] : null, v: { t: s.t.join(","), open } }; },
    d: s => s.t || "prázdne",
    g: [G("Poskladaj stránku: <b>nadpis</b>, <b>odsek</b> a <b>obrázok</b> (v tomto poradí, bez chyby).", s => s.t === "h1,p,img", "&lt;h1&gt; → &lt;p&gt; → &lt;img&gt;"),
        G("Ukáž chybu: <b>neukončenú</b> značku, za ktorou je ďalší text.", s => s.open && s.t.indexOf("bad") < s.t.split(",").length - 1 && s.t.split(",").length > 1 && s.t.split(",").pop() !== "bad", "&lt;h2&gt;Bez konca a za ním napr. odsek"),
        Q("Ktorá značka je <b>nepárová</b>?", ["&lt;img&gt;", "&lt;p&gt;", "&lt;h1&gt;", "&lt;b&gt;"], "img nemá koncovú značku")],
    memo: ["Párové značky: <b>&lt;p&gt;…&lt;/p&gt;</b>. Nepárové: <b>&lt;img&gt;</b>, <b>&lt;br&gt;</b>."], vedel: "Prvú webovú stránku zverejnil Tim Berners-Lee v roku 1991 – funguje dodnes." });

  add("t_kostra", { name: "Kostra HTML dokumentu", ic: "🦴",
    intro: "HTML dokument má <b>&lt;head&gt;</b> (informácie o stránke, ktoré nevidno) a <b>&lt;body&gt;</b> (obsah, ktorý vidno). Každý prvok vlož na správne miesto.",
    c: [{ k: "m", t: "each", l: "Prvok → kam:", i: [["e1", "&lt;title&gt;Môj web&lt;/title&gt;"], ["e2", "&lt;h1&gt;Vitaj&lt;/h1&gt;"], ["e3", "&lt;meta charset=\"utf-8\"&gt;"], ["e4", "&lt;p&gt;Text&lt;/p&gt;"], ["e5", "&lt;img src=\"logo.png\"&gt;"]], o: [["head", "do &lt;head&gt;"], ["body", "do &lt;body&gt;"]] }],
    f(s) { const A = { e1: "head", e2: "body", e3: "head", e4: "body", e5: "body" }, n = Object.keys(A).filter(k => s.m[k] === A[k]).length; return { html: meter("Správna kostra", n / 5 * 100), v: { n } }; },
    d: s => `správne ${s.n} z 5`,
    g: [G("Vlož <b>všetkých 5</b> prvkov správne.", s => s.n === 5, "title a meta do head, ostatné do body"),
        Q("Kde sa zobrazí obsah značky <b>&lt;title&gt;</b>?", ["na karte prehliadača", "v strede stránky", "nikde", "v adrese"], "názov karty"),
        Q("Na čo je <b>&lt;meta charset=\"utf-8\"&gt;</b>?", ["Aby sa správne zobrazovali znaky ako č, š, ž", "Aby bola stránka rýchlejšia", "Na farbu pozadia", "Na obrázky"], "kódovanie znakov")],
    memo: ["<b>&lt;head&gt;</b>: title, meta. <b>&lt;body&gt;</b>: všetko, čo vidno."], vedel: "Stránku bez &lt;meta charset&gt; niekedy uvidíš so znakmi ako Ä namiesto č." });
  /* 7.2 HTML dokument */
  add("t_stavebnica", { name: "Stavebnica webovej stránky", ic: "🧱",
    intro: "Vyber prvky stránky o tvojom obľúbenom zvierati. Vľavo vidíš <b>kód</b>, vpravo, ako stránku zobrazí prehliadač.",
    c: [{ k: "nad", t: "one", l: "Nadpis:", o: [["h1", "&lt;h1&gt;"], ["h3", "&lt;h3&gt;"], ["p", "&lt;p&gt; (obyčajný text)"]] }, { k: "zoz", t: "one", l: "Zoznam vlastností:", o: [["ul", "&lt;ul&gt; s odrážkami"], ["ol", "&lt;ol&gt; číslovaný"], ["nie", "žiadny"]] }, { k: "a", t: "one", l: "Odkaz na Wikipédiu:", o: [["ok", "&lt;a href=\"https://sk.wikipedia.org\"&gt;"], ["zly", "&lt;a&gt; bez href"], ["nie", "žiadny"]] }, { k: "img", t: "one", l: "Obrázok:", o: [["alt", "&lt;img src=\"macka.jpg\" alt=\"Mačka\"&gt;"], ["noalt", "&lt;img src=\"macka.jpg\"&gt;"], ["zly", "&lt;img src=\"Macka.JPG\"&gt; (súbor je macka.jpg)"]] }],
    f(s) { const code = [`&lt;${s.nad}&gt;Mačka&lt;/${s.nad}&gt;`, s.zoz !== "nie" ? `&lt;${s.zoz}&gt;&lt;li&gt;mňaučí&lt;/li&gt;&lt;li&gt;pradie&lt;/li&gt;&lt;/${s.zoz}&gt;` : "", s.a === "ok" ? `&lt;a href="https://sk.wikipedia.org"&gt;Viac&lt;/a&gt;` : s.a === "zly" ? `&lt;a&gt;Viac&lt;/a&gt;` : "", { alt: `&lt;img src="macka.jpg" alt="Mačka"&gt;`, noalt: `&lt;img src="macka.jpg"&gt;`, zly: `&lt;img src="Macka.JPG"&gt;` }[s.img]].filter(Boolean);
      const view = `${s.nad === "p" ? "<p>Mačka</p>" : `<${s.nad} style="margin:4px 0">Mačka</${s.nad}>`}${s.zoz !== "nie" ? `<${s.zoz} style="margin:4px 0"><li>mňaučí</li><li>pradie</li></${s.zoz}>` : ""}${s.a === "ok" ? `<span style="color:#1a0dab;text-decoration:underline">Viac</span><br>` : s.a === "zly" ? "Viac (nedá sa kliknúť)<br>" : ""}${s.img === "zly" ? "🖼️❌" : "🐱"}`;
      const p = pct((s.nad === "h1" ? 25 : 0) + (s.zoz === "ul" ? 25 : s.zoz === "ol" ? 15 : 0) + (s.a === "ok" ? 25 : 0) + (s.img === "alt" ? 25 : s.img === "noalt" ? 10 : 0));
      return { html: `<div class="sx-split"><div class="sx-code">${code.join("<br>")}</div><div class="sx-browser">${view}</div></div>` + meter("Kvalita stránky", p), out: s.img === "zly" ? ["bad", "❌ Obrázok sa nenačítal – v názve súboru záleží na veľkosti písmen."] : null, v: { p } }; },
    d: s => `kvalita ${s.p} %`,
    g: [G("Poskladaj stránku so <b>100 %</b> kvalitou.", s => s.p === 100, "h1, ul, odkaz s href, obrázok s alt"),
        Q("Prečo má obrázok mať <b>alt</b>?", ["Nevidiaci a vyhľadávače vedia, čo je na obrázku", "Obrázok bude väčší", "Je to farba", "Netreba"], "alternatívny text"),
        Q("Čo je v značke &lt;a&gt; povinné, aby odkaz fungoval?", ["href s adresou", "alt", "src", "title"], "href")],
    memo: ["<b>&lt;h1&gt;</b> nadpis, <b>&lt;ul&gt;/&lt;ol&gt;</b> zoznam, <b>&lt;a href&gt;</b> odkaz, <b>&lt;img src alt&gt;</b> obrázok."], vedel: "Na webovom serveri je macka.jpg iný súbor ako Macka.JPG." });

  add("t_tabhtml", { name: "HTML tabuľka", ic: "▦",
    intro: "Tabuľka v HTML: <b>&lt;table&gt;</b>, riadky <b>&lt;tr&gt;</b>, bunky <b>&lt;td&gt;</b>, hlavička <b>&lt;th&gt;</b>. Nastav počet riadkov a stĺpcov a sleduj, koľko značiek kód potrebuje.",
    c: [{ k: "r", t: "num", l: "Riadky:", min: 1, max: 6, def: 2, u: "" }, { k: "c", t: "num", l: "Stĺpce:", min: 1, max: 5, def: 2, u: "" }, { k: "h", t: "one", l: "Prvý riadok:", o: [["td", "obyčajné bunky &lt;td&gt;"], ["th", "hlavička &lt;th&gt;"]] }, { k: "b", t: "one", l: "Orámovanie:", o: [["nie", "bez"], ["ano", "border=\"1\""]] }],
    f(s) { const cells = s.r * s.c; return { html: `<table class="sx-xl" style="${s.b === "ano" ? "" : "border:0"}">${[...Array(s.r).keys()].map(i => `<tr>${[...Array(s.c).keys()].map(j => i === 0 && s.h === "th" ? `<th>stĺpec ${j + 1}</th>` : `<td style="${s.b === "ano" ? "" : "border:0"}">${i},${j + 1}</td>`).join("")}</tr>`).join("")}</table>`, reads: [["značiek &lt;tr&gt;", s.r], ["buniek", cells, 1]], v: { r: s.r, c: s.c, h: s.h, b: s.b } }; },
    d: s => `${s.r} × ${s.c}, ${s.h}, rámik ${s.b}`,
    g: [G("Vytvor rozvrh: <b>6 riadkov</b> (1 hlavička + 5 dní) a <b>5 stĺpcov</b>, s hlavičkou a orámovaním.", s => s.r === 6 && s.c === 5 && s.h === "th" && s.b === "ano", "6 × 5, th, border"),
        Q("Ktorá značka vytvorí <b>riadok</b> tabuľky?", ["&lt;tr&gt;", "&lt;td&gt;", "&lt;th&gt;", "&lt;table&gt;"], "table row"),
        Q("Ako sa líši &lt;th&gt; od &lt;td&gt;?", ["th je hlavička – tučná a na stred", "th je väčšia tabuľka", "td je nadpis", "Nelíšia sa"], "hlavičková bunka")],
    memo: ["Tabuľka: <b>&lt;table&gt; → &lt;tr&gt; → &lt;td&gt;/&lt;th&gt;</b>."], vedel: "Kedysi sa celé stránky skladali z tabuliek, dnes sa rozloženie robí cez CSS." });

  /* 7.3 WYSIWYG */
  add("t_wysiwyg", { name: "Čo sa skrýva pod tlačidlami", ic: "🪄",
    intro: "Editor <b>WYSIWYG</b> (čo vidíš, to dostaneš) ti dovolí písať ako vo Worde. Za každým tlačidlom však vznikne <b>HTML kód</b>. Klikaj na tlačidlá a sleduj kód.",
    c: [{ k: "s", t: "seq", l: "Klikol som:", rep: 1, max: 8, o: [["b", "<b>B</b> tučné"], ["i", "<i>I</i> kurzíva"], ["h1", "Nadpis 1"], ["ul", "• odrážky"], ["a", "🔗 odkaz"], ["img", "🖼️ obrázok"]] }],
    f(s) { const C = { b: "&lt;b&gt;…&lt;/b&gt;", i: "&lt;i&gt;…&lt;/i&gt;", h1: "&lt;h1&gt;…&lt;/h1&gt;", ul: "&lt;ul&gt;&lt;li&gt;…&lt;/li&gt;&lt;/ul&gt;", a: "&lt;a href=\"…\"&gt;…&lt;/a&gt;", img: "&lt;img src=\"…\"&gt;" };
      return { html: `<div class="sx-code">${s.s.map(x => C[x]).join("<br>") || "<i>kód je prázdny</i>"}</div>`, v: { s: s.s.join(",") } }; },
    d: s => s.s || "nič",
    g: [G("Klikni tak, aby vznikol kód: nadpis, potom zoznam s odrážkami, potom odkaz.", s => s.s === "h1,ul,a", "Nadpis 1 → odrážky → odkaz"),
        Q("Čo znamená <b>WYSIWYG</b>?", ["What You See Is What You Get – čo vidíš, to dostaneš", "Webová stránka zadarmo", "Druh obrázka", "Programovací jazyk"], "vizuálny editor"),
        Q("Kedy sa oplatí pozrieť do <b>kódu</b> pod editorom?", ["Keď stránka vyzerá zle a editor nevie chybu opraviť", "Nikdy", "Vždy pred písaním", "Keď chcem zmeniť farbu monitora"], "oprava chýb")],
    memo: ["<b>WYSIWYG</b> editor tvorí HTML za teba, kód sa dá vždy pozrieť."], vedel: "Google Sites, WordPress aj Wix sú WYSIWYG nástroje." });

  add("t_nastroj", { name: "Vyber nástroj na web", ic: "🧭",
    intro: "Nastav, čo od webu potrebuješ, a simulátor odporučí nástroj.",
    c: [{ k: "c", t: "one", l: "Cieľ:", o: [["skola", "školský projekt na pár týždňov"], ["blog", "blog s článkami roky"], ["ucit", "chcem sa naučiť HTML"]] }, { k: "kod", t: "one", l: "Kód:", o: [["nie", "nechcem písať kód"], ["ano", "kód ma baví"]] }],
    f(s) { const r = s.c === "ucit" || s.kod === "ano" ? "Poznámkový blok / VS Code – píšeš HTML ručne" : s.c === "skola" ? "Google Sites – zadarmo, rýchlo, cez školský účet" : "WordPress – na články a dlhodobý blog";
      return { html: `<div class="sx-addr big">💡 ${r}</div>`, v: { r } }; },
    d: s => s.r,
    g: [G("Nájdi nástroj pre <b>školský projekt</b> bez kódu.", s => /Google Sites/.test(s.r), "Google Sites"),
        G("Nájdi nástroj, s ktorým sa <b>naučíš HTML</b>.", s => /VS Code/.test(s.r), "Poznámkový blok / VS Code"),
        Q("Aká je nevýhoda WYSIWYG editora?", ["Menej kontroly nad kódom a niekedy zbytočne zložitý kód", "Je pomalý na písanie", "Nedá sa uložiť", "Nemá obrázky"], "kontrola nad kódom")],
    memo: ["Bez kódu: <b>Google Sites, WordPress</b>. S kódom: <b>VS Code</b>, Poznámkový blok."], vedel: "Viac ako 40 % webov na svete beží na WordPresse." });

  /* 7.4 Projekt stránky */
  add("t_kontrolaweb", { name: "Kontrola kvality webu", ic: "✅",
    intro: "Pred odovzdaním projektu spusti kontroly. Opravuj chyby a sleduj skóre.",
    c: [{ k: "o", t: "multi", l: "Opravil som:", o: [["link", "🔗 2 nefunkčné odkazy"], ["alt", "🖼️ obrázky bez alt"], ["mob", "📱 stránka na mobile pretekala"], ["prav", "✍️ pravopis"], ["zdr", "📚 chýbali zdroje obrázkov"], ["osob", "🏠 na stránke bola moja adresa"]] }],
    f(s) { const p = pct(s.o.length / 6 * 100); return { html: cards([["link", "odkazy"], ["alt", "alt texty"], ["mob", "mobil"], ["prav", "pravopis"], ["zdr", "zdroje"], ["osob", "súkromie"]].map(([k, t]) => ({ e: has(s.o, k) ? "✅" : "❌", t, c: has(s.o, k) ? "ok" : "" }))) + meter("Kvalita", p), v: { p, osob: has(s.o, "osob") } }; },
    d: s => `kvalita ${s.p} %`,
    g: [G("Oprav <b>všetko</b> pred odovzdaním.", s => s.p === 100, "všetkých 6 bodov"),
        Q("Prečo nemať na školskom webe <b>adresu bydliska</b>?", ["Web je verejný – osobné údaje môže zneužiť ktokoľvek", "Je to zbytočné písmo", "Web bude pomalý", "Nevadí to"], "súkromie"),
        Q("Ako otestuješ, ako web vyzerá na mobile, bez mobilu?", ["V prehliadači cez F12 a zobrazenie pre zariadenia", "Nedá sa", "Vytlačím ho", "Zmenším monitor"], "nástroje vývojára")],
    memo: ["Pred zverejnením skontroluj <b>odkazy, alt, mobil, pravopis, zdroje, súkromie</b>."], vedel: "F12 v prehliadači otvorí nástroje vývojára – vidno v nich celý kód stránky." });

  add("t_menu", { name: "Navigácia webu", ic: "🧭",
    intro: "Web má 6 stránok. Rozhodni, ktoré dáš do <b>hlavného menu</b>. Menu má byť krátke (najviac 5 položiek), ale nič dôležité nesmie chýbať.",
    c: [{ k: "m", t: "multi", l: "V hlavnom menu:", o: [["dom", "Domov"], ["o", "O mne"], ["gal", "Galéria"], ["kon", "Kontakt"], ["zdr", "Zdroje"], ["imp", "Tlačidlo „Ďalšia strana“"]] }],
    f(s) { const need = ["dom", "gal", "kon"], ok = need.every(x => has(s.m, x)) && s.m.length <= 5 && !has(s.m, "imp");
      return { html: `<div class="sx-site"><div class="nav">${s.m.map(x => `<span>${{ dom: "Domov", o: "O mne", gal: "Galéria", kon: "Kontakt", zdr: "Zdroje", imp: "Ďalšia strana" }[x]}</span>`).join("") || "<span>—</span>"}</div><div class="body">Obsah…</div></div>`, out: ok ? ["ok", "✅ Prehľadné menu."] : ["warn", s.m.length > 5 ? "⚠️ Príliš veľa položiek." : "⚠️ Chýba Domov, Galéria alebo Kontakt – alebo je tam zbytočné tlačidlo."], v: { ok, n: s.m.length } }; },
    d: s => `${s.n} položiek${s.ok ? ", prehľadné" : ""}`,
    g: [G("Zostav <b>prehľadné</b> menu, v ktorom nič dôležité nechýba.", s => s.ok, "Domov, (O mne), Galéria, Kontakt, (Zdroje) – bez „Ďalšia strana“"),
        Q("Kde býva hlavné menu?", ["hore alebo vľavo, na každej stránke rovnako", "na poslednej stránke", "v päte iba na úvode", "nikde"], "konzistentne"),
        Q("Kam patrí odkaz na <b>zdroje</b>, ak nie je v menu?", ["do päty stránky", "nikam", "do nadpisu", "do obrázka"], "päta")],
    memo: ["Menu: <b>krátke</b>, na každej stránke <b>rovnaké</b>, s Domovom a Kontaktom."], vedel: "Logo stránky vľavo hore väčšinou funguje ako odkaz na Domov." });

  /* 8.1 Zásady tvorby webu */
  add("t_citat", { name: "Čitateľnosť webu", ic: "👓",
    intro: "Nastav vzhľad textu na webe a sleduj, ako sa číta. Dlhé riadky, malé písmo a slabý kontrast unavujú oči.",
    c: [{ k: "v", t: "one", l: "Písmo:", o: [["12", "12 px"], ["16", "16 px"], ["24", "24 px"]] }, { k: "s", t: "one", l: "Šírka textu:", o: [["cela", "celá obrazovka (200 znakov)"], ["stred", "70 znakov na riadok"]] }, { k: "k", t: "one", l: "Farby:", o: [["siva", "svetlosivé na bielej"], ["tmava", "tmavosivé na bielej"], ["neon", "zelené na ružovej"]] }, { k: "o", t: "one", l: "Odseky:", o: [["blok", "jeden dlhý blok"], ["kratke", "krátke odseky s nadpismi"]] }],
    f(s) { const p = pct({ 12: 0, 16: 25, 24: 15 }[s.v] + (s.s === "stred" ? 25 : 0) + { siva: 0, tmava: 25, neon: -10 }[s.k] + (s.o === "kratke" ? 25 : 0)); return { html: `<div class="sx-paper" style="font-size:${s.v}px;max-width:${s.s === "stred" ? "420px" : "100%"};color:${{ siva: "#C5CDD9", tmava: "#333", neon: "#2E7D32" }[s.k]};background:${s.k === "neon" ? "#F8BBD0" : "#fff"}">${s.o === "kratke" ? "<b>Netopiere</b><br>Lietajú v noci.<br><b>Potrava</b><br>Jedia hmyz." : "Netopiere lietajú v noci a jedia hmyz, orientujú sa ozvenou a zimu prespia v jaskyniach, kde visia hlavou dole."}</div>` + meter("Čitateľnosť", p), v: { p } }; },
    d: s => `čitateľnosť ${s.p} %`,
    g: [G("Nastav text na <b>100 %</b> čitateľnosť.", s => s.p === 100, "16 px, 70 znakov, tmavosivé na bielej, krátke odseky"),
        Q("Prečo sú dlhé riadky zle čitateľné?", ["Oko sa ťažko vracia na začiatok ďalšieho riadka", "Sú pomalé", "Neukážu sa na mobile", "Nie sú"], "návrat oka"),
        Q("Ako ľudia čítajú web?", ["Väčšinou ho len prebehnú očami a hľadajú nadpisy", "Slovo po slove od začiatku", "Vôbec", "Odzadu"], "skenovanie")],
    memo: ["Web: písmo aspoň 16 px, riadok ~70 znakov, dobrý <b>kontrast</b>, krátke odseky s nadpismi."], vedel: "Výskumy ukazujú, že ľudia na webe prečítajú len asi pätinu textu." });

  add("t_rychlost", { name: "Rýchlosť stránky na mobile", ic: "🚀",
    intro: "Stránka má fotky a skripty. Nastav, aké veľké sú a aké pripojenie má návštevník, a sleduj čas načítania. Keď to trvá viac ako 3 s, polovica ľudí odíde.",
    c: [{ k: "f", t: "one", l: "10 fotiek po:", o: [["5000", "5 MB (z fotoaparátu)"], ["800", "800 kB"], ["200", "200 kB (zmenšené)"]] }, { k: "sk", t: "num", l: "Skripty a reklamy:", min: 0, max: 10, def: 6, u: "ks" }, { k: "n", t: "one", l: "Pripojenie:", o: [["4g", "4G (20 Mbit/s)"], ["3g", "slabý signál (6 Mbit/s)"]] }],
    f(s) { const mb = 10 * +s.f / 1000 + s.sk * .4, t = Math.round(mb * 8 / ({ "4g": 20, "3g": 6 }[s.n]) * 10) / 10 + s.sk * .2; return { reads: [["veľkosť stránky", nf(mb, 1) + " MB"], ["načítanie", nf(t, 1) + " s", 1, t > 3]], out: t > 3 ? ["bad", "🐌 Polovica návštevníkov odíde."] : ["ok", "⚡ Rýchla stránka."], v: { t } }; },
    d: s => `${s.f} kB fotky, ${s.sk} skriptov, ${s.n} → ${nf(s.t, 1)} s`,
    g: [G("Aj pri <b>slabom signáli</b> sa stránka musí načítať do <b>3 s</b>.", s => s.n === "3g" && s.t <= 3, "fotky 200 kB a žiadne skripty"),
        Q("Čo najviac zrýchli bežnú stránku?", ["Zmenšiť a skomprimovať obrázky", "Zmeniť farbu pozadia", "Pridať animácie", "Dlhší text"], "obrázky"),
        Q("Prečo testovať stránku aj na <b>pomalom</b> pripojení?", ["Veľa ľudí ju otvorí v mobile so slabým signálom", "Je to zábava", "Rýchle pripojenie neexistuje", "Netreba"], "reálni používatelia")],
    memo: ["Rýchly web: <b>malé obrázky</b>, málo skriptov a reklám."], vedel: "Google pri vyhľadávaní uprednostňuje rýchle stránky." });

  /* 8.2 Autorské práva na webe */
  add("t_smiemweb", { name: "Smiem to dať na web?", ic: "⚖️",
    intro: "Na svoj web chceš dať obrázok, hudbu alebo text. Vyber zdroj, licenciu a spôsob uvedenia a zisti, či je to v poriadku.",
    c: [{ k: "co", t: "one", l: "Čo:", o: [["obr", "🖼️ obrázok"], ["hud", "🎵 pieseň do videa"], ["txt", "📄 odsek článku"]] }, { k: "lic", t: "one", l: "Zdroj:", o: [["moj", "vlastné"], ["cc", "Creative Commons BY"], ["google", "Google Obrázky / YouTube – bez licencie"], ["pd", "voľné dielo (public domain)"]] }, { k: "uv", t: "one", l: "Uvediem autora a zdroj:", o: [["ano", "áno"], ["nie", "nie"]] }],
    f(s) { let ok, w; if (s.lic === "moj" || s.lic === "pd") { ok = true; w = s.lic === "pd" ? "Voľné dielo – smieš (uviesť autora je slušné)." : "Vlastné dielo – v poriadku."; } else if (s.lic === "cc") { ok = s.uv === "ano"; w = ok ? "CC BY dovoľuje použitie s uvedením autora." : "CC BY vyžaduje uviesť autora."; } else if (s.co === "txt" && s.uv === "ano") { ok = true; w = "Krátka citácia s uvedením zdroja je dovolená."; } else { ok = false; w = "Bez licencie to nesmieš – nájdenie na internete nie je povolenie."; }
      return { out: [ok ? "ok" : "bad", (ok ? "✅ " : "⛔ ") + w], v: { ok, lic: s.lic, co: s.co } }; },
    d: s => `${s.co}, ${s.lic} → ${s.ok ? "smie" : "nesmie"}`,
    g: [G("Daj na web <b>pieseň do videa</b> legálne z cudzieho zdroja.", s => s.co === "hud" && s.ok && s.lic !== "moj", "Creative Commons BY s uvedením autora alebo voľné dielo"),
        G("Ukáž, prečo nestačí obrázok z <b>Google Obrázkov</b>.", s => s.co === "obr" && s.lic === "google" && !s.ok, "bez licencie – nesmieš"),
        Q("Čo je <b>citácia</b>?", ["Krátka časť cudzieho textu s uvedením autora a zdroja", "Kópia celého článku", "Vlastný text", "Preklad"], "s uvedením zdroja")],
    memo: ["Nájdené na internete ≠ smiem použiť. Hľadaj <b>licenciu</b> a uvádzaj <b>autora</b>."], vedel: "V Google Obrázkoch vieš filtrovať podľa licencie: Nástroje → Práva na používanie." });

  add("t_citacia", { name: "Generátor zápisu zdroja", ic: "📚",
    intro: "Poskladaj správny zápis zdroja článku z internetu. Kompletný zápis má: autora, názov, stránku, adresu a dátum citovania.",
    c: [{ k: "e", t: "multi", l: "Zápis obsahuje:", o: [["aut", "autor (NOVÁK, J.)"], ["naz", "názov článku"], ["web", "názov stránky"], ["url", "adresu https://…"], ["dat", "dátum citovania"]] }],
    f(s) { const parts = { aut: "NOVÁK, Ján.", naz: "<i>Ako žijú netopiere</i>.", web: "Príroda.sk.", url: "Dostupné na: https://priroda.sk/netopiere", dat: "[cit. 18. 12. 2026]." }; return { html: `<div class="sx-paper">${["aut", "naz", "web", "url", "dat"].filter(k => has(s.e, k)).map(k => parts[k]).join(" ") || "<i>prázdne</i>"}</div>` + meter("Úplnosť", s.e.length / 5 * 100), v: { n: s.e.length } }; },
    d: s => `${s.n} z 5 údajov`,
    g: [G("Poskladaj <b>úplný</b> zápis zdroja.", s => s.n === 5, "autor, názov, stránka, adresa, dátum citovania"),
        Q("Prečo uvádzať <b>dátum citovania</b>?", ["Stránky sa menia – vieš, kedy text vyzeral tak, ako píšeš", "Je to dekorácia", "Kvôli autorovi", "Netreba"], "web sa mení"),
        Q("Čo je <b>plagiát</b>?", ["Použitie cudzej práce bez uvedenia autora", "Citácia so zdrojom", "Vlastná fotka", "Preklad s odkazom"], "kopírovanie bez zdroja")],
    memo: ["Zdroj z webu: <b>autor, názov, stránka, adresa, dátum citovania</b>."], vedel: "Citačné generátory (napr. citace.com) vytvoria zápis zdroja automaticky." });

  /* 8.3 Publikovanie */
  add("t_hosting", { name: "Doména a hosting", ic: "🏠",
    intro: "Web potrebuje <b>hosting</b> (miesto na serveri) a <b>doménu</b> (adresu). Vyber možnosti a sleduj cenu a výslednú adresu.",
    c: [{ k: "h", t: "one", l: "Hosting:", o: [["free", "zadarmo (GitHub Pages / Google Sites)"], ["plat", "platený webhosting (30 €/rok)"]] }, { k: "d", t: "one", l: "Doména:", o: [["sub", "subdoména zadarmo"], ["sk", "vlastná .sk (12 €/rok)"]] }],
    f(s) { const url = s.d === "sk" ? "https://janinweb.sk" : s.h === "free" ? "https://jana.github.io" : "https://jana.webhosting.sk"; const cost = (s.h === "plat" ? 30 : 0) + (s.d === "sk" ? 12 : 0);
      return { html: `<div class="sx-addr big">🌐 ${url}</div>`, reads: [["cena za rok", cost + " €", 1]], v: { cost, url } }; },
    d: s => `${s.url}, ${s.cost} €/rok`,
    g: [G("Zverejni web <b>úplne zadarmo</b>.", s => s.cost === 0, "bezplatný hosting a subdoména"),
        G("Zverejni web s <b>vlastnou doménou .sk</b> čo najlacnejšie.", s => s.url === "https://janinweb.sk" && s.cost === 12, "bezplatný hosting + doména .sk"),
        Q("Čo je <b>hosting</b>?", ["Prenájom miesta na serveri, kde sú súbory webu", "Adresa webu", "Program na kreslenie", "Prehliadač"], "server pre web")],
    memo: ["<b>Hosting</b> = miesto na serveri, <b>doména</b> = adresa webu."], vedel: "Aj gymrs.eu beží na bezplatnom hostingu GitHub Pages s vlastnou doménou." });

  add("t_publikuj", { name: "Postup zverejnenia", ic: "📡",
    intro: "Zoraď kroky zverejnenia webu s vlastnou doménou.",
    c: [{ k: "s", t: "seq", l: "Postup:", o: [["hot", "✅ web je hotový a otestovaný"], ["dom", "🌐 registrujem doménu"], ["host", "🏠 zriadim hosting"], ["nahr", "⬆️ nahrám súbory (FTP / GitHub)"], ["dns", "🔗 nastavím DNS domény na hosting"], ["test", "🔍 otestujem web na adrese"]] }],
    f(s) { const i = x => s.s.indexOf(x); const ok = s.s.length === 6 && i("hot") === 0 && i("test") === 5 && i("nahr") > i("host") && i("dns") > i("dom") && i("dns") > i("host"); return { html: meter("Postup", ok ? 100 : s.s.length / 6 * 60), v: { ok } }; },
    d: s => s.ok ? "správny postup" : "nesprávny/neúplný",
    g: [G("Zoraď kroky <b>správne</b>.", s => s.ok, "hotový web → doména a hosting → nahrať → DNS → test"),
        Q("Na čo slúži nastavenie <b>DNS</b> domény?", ["Aby adresa viedla na správny server", "Na zálohu", "Na šifrovanie", "Na kontrolu pravopisu"], "doména → IP servera"),
        Q("Ako dlho môže trvať, kým sa zmena DNS prejaví?", ["od pár minút do 48 hodín", "okamžite vždy", "rok", "nikdy"], "šírenie DNS")],
    memo: ["Zverejnenie: <b>doména + hosting → nahrať súbory → DNS → test</b>."], vedel: "Súbory sa na server kedysi nahrávali najmä cez FTP, dnes často cez Git." });

  /* 9.2 Osobné údaje */
  add("t_gdpr", { name: "Ktoré údaje formulár naozaj potrebuje?", ic: "🛡️",
    intro: "Organizuješ školský turnaj vo florbale. Podľa pravidiel ochrany údajov (GDPR) smieš zbierať len údaje, ktoré <b>naozaj potrebuješ</b>. Vyber polia formulára.",
    c: [{ k: "f", t: "multi", l: "Formulár sa pýta:", o: [["meno", "meno a priezvisko"], ["trieda", "trieda"], ["rc", "rodné číslo"], ["adr", "adresa bydliska"], ["tel", "telefón rodiča (pre úraz)"], ["foto", "fotka tváre"], ["zdrav", "zdravotné obmedzenia (dobrovoľne)"]] }],
    f(s) { const need = ["meno", "trieda", "tel"], ok = need.every(x => has(s.f, x)), extra = s.f.filter(x => !has(need, x) && x !== "zdrav"), sens = has(s.f, "rc");
      return { html: meter("Primeranosť", ok ? 100 - extra.length * 25 : 30), out: sens ? ["bad", "⛔ Rodné číslo na turnaj netreba – je to citlivý údaj."] : extra.length ? ["warn", "⚠️ Zbierаš viac, ako potrebuješ."] : ok ? ["ok", "✅ Primerané."] : ["warn", "Chýba niečo potrebné."], v: { ok: ok && !extra.length } }; },
    d: s => s.ok ? "primerané" : "neprimerané",
    g: [G("Navrhni formulár, ktorý zbiera len <b>potrebné</b> údaje.", s => s.ok, "meno, trieda, telefón rodiča (zdravotné obmedzenia môžu byť dobrovoľné)"),
        Q("Čo je <b>citlivý</b> osobný údaj?", ["zdravotný stav", "obľúbená farba", "trieda", "prezývka v hre"], "zdravie, náboženstvo…"),
        Q("Aké právo ti dáva GDPR?", ["Vedieť, aké údaje o mne firma má, a žiadať ich vymazanie", "Zadarmo internet", "Neplatiť dane", "Nič"], "prístup a výmaz")],
    memo: ["Zbieraj len <b>potrebné</b> údaje. Máš právo na <b>prístup</b> k svojim údajom a ich <b>vymazanie</b>."], vedel: "GDPR platí v celej EÚ od mája 2018." });

  add("t_cookies", { name: "Cookie lišta", ic: "🍪",
    intro: "Na stránke vyskočí lišta s cookies. Vyber, čo povolíš, a sleduj, kto o tebe bude zbierať údaje.",
    c: [{ k: "c", t: "multi", l: "Povolím:", o: [["nut", "nevyhnutné (košík, prihlásenie)"], ["stat", "štatistické"], ["rekl", "reklamné od 120 partnerov"]], def: ["nut"] }, { k: "b", t: "one", l: "Tlačidlo:", o: [["vsetko", "Prijať všetko"], ["vybrane", "Uložiť výber"]] }],
    f(s) { const C = s.b === "vsetko" ? ["nut", "stat", "rekl"] : s.c; const trk = (has(C, "stat") ? 1 : 0) + (has(C, "rekl") ? 120 : 0);
      return { html: cards([{ e: has(C, "nut") ? "✅" : "❌", t: "stránka funguje" }, { e: has(C, "rekl") ? "👁️" : "🙈", t: "cielená reklama" }]), reads: [["firiem, ktoré ťa sledujú", trk, 1, trk > 1]], v: { trk, fun: has(C, "nut") } }; },
    d: s => `sledovanie: ${s.trk} firiem`,
    g: [G("Nastav to tak, aby stránka <b>fungovala</b>, ale nesledovala ťa žiadna firma.", s => s.fun && s.trk === 0, "len nevyhnutné + Uložiť výber"),
        Q("Čo je <b>cookie</b>?", ["Malý súbor, ktorý si stránka uloží v prehliadači", "Vírus", "Druh obrázka", "Sušienka v e-shope"], "údaj v prehliadači"),
        Q("Prečo je tlačidlo „Prijať všetko“ výraznejšie?", ["Stránka chce, aby si povolil čo najviac sledovania", "Je to zákon", "Je to náhoda", "Aby si ho nevidel"], "tmavé vzory")],
    memo: ["<b>Cookies</b> ukladajú údaje v prehliadači. Reklamné cookies môžeš <b>odmietnuť</b>."], vedel: "Triky, ktoré ťa navádzajú kliknúť „Prijať všetko“, sa volajú dark patterns." });

  /* 10.1 Licencie a upgrade */
  add("t_licencia", { name: "Druhy licencií", ic: "📜",
    intro: "Vyber typ licencie programu a čo s ním chceš robiť. Simulátor povie, či je to dovolené.",
    c: [{ k: "l", t: "one", l: "Licencia:", o: [["free", "freeware"], ["share", "shareware (30 dní na skúšku)"], ["open", "open source"], ["kom", "komerčná (kúpená, 1 PC)"]] }, { k: "a", t: "one", l: "Chcem:", o: [["pouz", "používať doma"], ["den", "používať 60. deň bez zaplatenia"], ["kod", "upraviť zdrojový kód"], ["dva", "nainštalovať na 2 počítače"]] }],
    f(s) { const T = { free: { pouz: 1, den: 1, kod: 0, dva: 1 }, share: { pouz: 1, den: 0, kod: 0, dva: 0 }, open: { pouz: 1, den: 1, kod: 1, dva: 1 }, kom: { pouz: 1, den: 1, kod: 0, dva: 0 } }; const ok = !!T[s.l][s.a];
      return { out: [ok ? "ok" : "bad", ok ? "✅ Licencia to dovoľuje." : "⛔ Licencia to nedovoľuje."], v: { ok, l: s.l, a: s.a } }; },
    d: s => `${s.l}: ${s.a} → ${s.ok ? "smie" : "nesmie"}`,
    g: [G("Nájdi licenciu, ktorá dovolí <b>upraviť zdrojový kód</b>.", s => s.a === "kod" && s.ok, "open source"),
        G("Ukáž, čo sa stane pri <b>sharewari</b> po skúšobnej dobe.", s => s.l === "share" && s.a === "den" && !s.ok, "60. deň bez zaplatenia nesmieš"),
        Q("Čo je <b>freeware</b>?", ["Program zadarmo, ale zdrojový kód nie je voľný", "Program s otvoreným kódom", "Pirátsky program", "Skúšobná verzia"], "bezplatný")],
    memo: ["<b>Freeware</b> zadarmo, <b>shareware</b> na skúšku, <b>open source</b> s kódom, <b>komerčný</b> platený."], vedel: "Linux, Firefox aj LibreOffice sú open source." });

  add("t_podpora", { name: "Koniec podpory", ic: "📆",
    intro: "Výrobca opravuje systém len určitý čas – potom končí <b>podpora</b> a nevychádzajú bezpečnostné opravy. Vyber systém a rok a sleduj, či je bezpečný.",
    c: [{ k: "os", t: "one", l: "Systém:", o: [["xp", "Windows XP (podpora do 2014)"], ["w7", "Windows 7 (do 2020)"], ["w10", "Windows 10 (do 10/2025)"], ["w11", "Windows 11 (podporovaný)"]] }, { k: "r", t: "num", l: "Rok:", min: 2012, max: 2027, def: 2026, u: "" }],
    f(s) { const end = { xp: 2014, w7: 2020, w10: 2025, w11: 2031 }[s.os], ok = s.r < end || (s.os === "w10" && s.r === 2025); return { out: [ok ? "ok" : "bad", ok ? "✅ Systém dostáva opravy." : `⛔ Podpora skončila v roku ${end} – systém je zraniteľný.`], v: { ok, os: s.os, r: s.r } }; },
    d: s => `${s.os} v roku ${s.r} → ${s.ok ? "podporovaný" : "bez podpory"}`,
    g: [G("Nastav <b>tento rok</b> (2026) a systém, ktorý je ešte bezpečný.", s => s.r === 2026 && s.ok, "Windows 11"),
        G("Ukáž, že Windows 10 v roku 2026 už <b>nie je</b> podporovaný.", s => s.os === "w10" && s.r === 2026 && !s.ok, "podpora skončila v októbri 2025"),
        Q("Aký je rozdiel medzi <b>update</b> a <b>upgrade</b>?", ["Update opravuje, upgrade prechod na novú verziu", "Žiadny", "Upgrade je oprava chyby", "Update je nový počítač"], "oprava vs. nová verzia")],
    memo: ["Po skončení <b>podpory</b> nevychádzajú opravy – treba <b>upgrade</b>."], vedel: "Windows 10 bol na trhu od roku 2015 do októbra 2025." });

  /* 10.2 Elektronická dokumentácia */
  add("t_navod", { name: "Napíš dobrý návod", ic: "📝",
    intro: "Píšeš návod „Ako pripojiť tlačiareň“. Nastav, ako bude vyzerať, a sleduj, či by podľa neho spolužiak postupoval bez chyby.",
    c: [{ k: "k", t: "one", l: "Kroky:", o: [["cis", "očíslované, jeden krok = jedna činnosť"], ["blok", "jeden dlhý odsek"]] }, { k: "o", t: "one", l: "Obrázky:", o: [["snimky", "snímky obrazovky s vyznačeným tlačidlom"], ["nie", "žiadne"]] }, { k: "j", t: "one", l: "Jazyk:", o: [["jas", "jasné pokyny: Kliknite na…"], ["slang", "skratky a slang"]] }, { k: "r", t: "one", l: "Riešenie problémov:", o: [["ano", "časť „Keď to nefunguje“"], ["nie", "nie je"]] }],
    f(s) { const p = pct((s.k === "cis" ? 30 : 0) + (s.o === "snimky" ? 25 : 0) + (s.j === "jas" ? 25 : 0) + (s.r === "ano" ? 20 : 0)); return { html: meter("Úspešnosť podľa návodu", p), v: { p } }; },
    d: s => `úspešnosť ${s.p} %`,
    g: [G("Napíš návod so <b>100 %</b> úspešnosťou.", s => s.p === 100, "očíslované kroky, snímky, jasné pokyny, riešenie problémov"),
        Q("Čo je <b>elektronická dokumentácia</b>?", ["Návody a pomocníci k programom v digitálnej podobe", "Vytlačený zošit", "Faktúra", "Heslo"], "digitálne návody"),
        Q("Kde nájdeš pomoc priamo v programe?", ["kláves F1 alebo menu Pomocník", "v Koši", "v ponuke Štart → Vypnúť", "nikde"], "F1")],
    memo: ["Dobrý návod: <b>očíslované kroky</b>, <b>obrázky</b>, jasný jazyk, riešenie problémov."], vedel: "Kláves F1 otvára pomocníka v takmer každom programe vo Windows." });

  add("t_pomoc", { name: "Kde hľadať pomoc?", ic: "🆘",
    intro: "Word ti zrazu nečísluje strany. Vyber, kde budeš hľadať pomoc, a sleduj, ako rýchlo a spoľahlivo nájdeš riešenie.",
    c: [{ k: "z", t: "one", l: "Hľadám:", o: [["f1", "pomocník F1 / support.microsoft.com"], ["forum", "diskusné fórum"], ["ai", "AI chatbot"], ["video", "návodové video"]] }, { k: "over", t: "one", l: "Riešenie si overím:", o: [["ano", "áno, vyskúšam a skontrolujem"], ["nie", "nie, urobím, čo píšu"]] }],
    f(s) { const T = { f1: [80, 95], forum: [60, 70], ai: [95, 75], video: [50, 85] }[s.z]; const sp = T[0], sl = Math.min(100, T[1] + (s.over === "ano" ? 20 : -15));
      return { html: meter("Rýchlosť", sp) + meter("Spoľahlivosť", sl), v: { sl, z: s.z } }; },
    d: s => `${s.z}, spoľahlivosť ${s.sl} %`,
    g: [G("Vyber zdroj s <b>najspoľahlivejším</b> výsledkom.", s => s.sl === 100, "oficiálny pomocník (alebo AI / video) + overiť"),
        G("Ukáž, prečo treba riešenie od <b>AI</b> overiť (spoľahlivosť pod 70 %).", s => s.z === "ai" && s.sl < 70, "AI bez overenia"),
        Q("Prečo overovať rady z fóra alebo od AI?", ["Môžu byť nepresné, zastarané alebo pre inú verziu programu", "Sú vždy zlé", "Je to zákon", "Netreba"], "chyby a verzie")],
    memo: ["Pomoc: <b>F1</b>, oficiálna dokumentácia, fóra, AI – riešenia vždy <b>over</b>."], vedel: "AI chatboty niekedy „vymyslia“ tlačidlo, ktoré v programe neexistuje." });

  /* 11.1 Bankovníctvo */
  add("t_platba", { name: "Platobný príkaz", ic: "💶",
    intro: "Platíš za školský výlet 25 €. Vyplň platobný príkaz. <b>IBAN</b> je číslo účtu (na Slovensku začína SK a má 24 znakov), <b>variabilný symbol</b> určí, za koho je platba.",
    c: [{ k: "i", t: "one", l: "IBAN príjemcu:", o: [["SK3111000000002612345678", "SK31 1100 0000 0026 1234 5678"], ["SK311100000000261234567", "SK31 1100 0000 0026 1234 567"], ["CZ6508000000192000145399", "CZ65 0800 0000 1920 0014 5399"]] }, { k: "s", t: "num", l: "Suma:", min: 0, max: 50, s: 5, def: 20, u: "€" }, { k: "vs", t: "one", l: "Variabilný symbol:", o: [["", "nevyplnený"], ["20261208", "20261208 (z pokynov školy)"]] }],
    f(s) { const E = []; if (s.i.length !== 24) E.push("IBAN má zlý počet znakov."); if (!s.i.startsWith("SK")) E.push("Účet je v Česku – platba bude zahraničná."); if (s.s !== 25) E.push("Suma nesedí."); if (!s.vs) E.push("Škola nebude vedieť, kto zaplatil.");
      return { out: [E.length ? "bad" : "ok", E.length ? "❌ " + E.join(" ") : "✅ Platba je správne zadaná."], v: { ok: !E.length } }; },
    d: s => s.ok ? "správny príkaz" : "chybný príkaz",
    g: [G("Vyplň platobný príkaz <b>úplne správne</b>.", s => s.ok, "slovenský IBAN s 24 znakmi, 25 €, VS z pokynov"),
        Q("Koľko znakov má slovenský IBAN?", ["24", "10", "16", "30"], "SK + 22 číslic"),
        Q("Na čo je <b>variabilný symbol</b>?", ["Príjemca podľa neho spozná, za čo alebo kto platí", "Je to heslo do banky", "Je to suma", "Na nič"], "identifikácia platby")],
    memo: ["Platobný príkaz: <b>IBAN</b>, suma, <b>variabilný symbol</b>, správa pre príjemcu."], vedel: "QR kód na faktúre (Pay by square) vyplní platbu za teba – len ho odfotíš v aplikácii banky." });

  add("t_bankpodvod", { name: "Podvodná SMS od „banky“", ic: "🎣",
    intro: "Prišla SMS: „Váš účet bol zablokovaný, overte sa tu: bit.ly/xyz“. Vyber, čo urobíš, a sleduj, koľko peňazí stratíš.",
    c: [{ k: "a", t: "multi", l: "Urobím:", o: [["klik", "kliknem na odkaz"], ["udaje", "zadám meno, heslo a údaje karty"], ["kod", "prepíšem kód z SMS na stránku"], ["vol", "zavolám na číslo z karty / z oficiálnej stránky banky"], ["zmaz", "SMS zmažem a nahlásim"]] }],
    f(s) { let lost = 0; if (has(s.a, "klik") && has(s.a, "udaje")) lost = 300; if (lost && has(s.a, "kod")) lost = 2500; if (has(s.a, "vol") && lost) lost = Math.round(lost * .2);
      return { reads: [["stratené", lost + " €", 1, lost > 0]], out: lost ? ["bad", "💸 Podvodník použil tvoje údaje."] : ["ok", "✅ Peniaze sú v bezpečí."], v: { lost, safe: !lost && (has(s.a, "zmaz") || has(s.a, "vol")) } }; },
    d: s => `stratené ${s.lost} €`,
    g: [G("Zachovaj sa <b>správne</b> – nestratíš nič a SMS rieš bezpečne.", s => s.safe, "nekliknúť, zmazať a nahlásiť (alebo zavolať do banky)"),
        Q("Čo banka <b>nikdy</b> nepýta cez SMS alebo e-mail?", ["heslo, PIN a kódy na potvrdenie platby", "nič", "meno", "dátum"], "citlivé údaje"),
        Q("Čo je <b>phishing</b>?", ["Podvod, kde sa útočník vydáva za dôveryhodnú firmu", "Rybárčenie", "Druh zálohy", "Typ karty"], "podvodné „lovenie“ údajov")],
    memo: ["Banka nikdy nepýta <b>heslo ani kódy</b> cez SMS či e-mail. Pri pochybnosti volaj na <b>oficiálne</b> číslo."], vedel: "Podvodné SMS sa volajú smishing (SMS + phishing)." });

  /* 11.2 Automobilový priemysel */
  add("t_parkovanie", { name: "Parkovací senzor", ic: "🚗",
    intro: "Auto má <b>ultrazvukové senzory</b> v nárazníku. Vyšlú zvuk a zmerajú, kedy sa odrazí. Meň vzdialenosť od steny a sleduj pípanie.",
    c: [{ k: "d", t: "num", l: "Vzdialenosť od prekážky:", min: 10, max: 150, s: 10, def: 120, u: "cm" }],
    f(s) { const t = Math.round(2 * s.d / 34300 * 1e6) / 1000, bp = s.d <= 30 ? "súvislý tón" : s.d <= 60 ? "rýchle pípanie" : s.d <= 100 ? "pomalé pípanie" : "ticho";
      return { html: `<svg viewBox="0 0 440 80" class="sx-svg"><rect x="10" y="20" width="90" height="40" rx="10" fill="#2F5BEA"/><text x="55" y="46" text-anchor="middle" fill="#fff">🚗</text><rect x="${110 + s.d * 2}" y="10" width="12" height="60" fill="#566381"/><line x1="100" y1="40" x2="${110 + s.d * 2}" y2="40" stroke="#F2A516" stroke-dasharray="4 4"/></svg>`, reads: [["čas ozveny", nf(t, 2) + " ms"], ["auto", bp, 1, s.d <= 30]], v: { d: s.d, bp } }; },
    d: s => `${s.d} cm → ${s.bp}`,
    g: [G("Prichádzaj k stene, kým auto nezačne pípať <b>súvislým tónom</b>.", s => s.bp === "súvislý tón", "30 cm a menej"),
        Q("Ako senzor vypočíta vzdialenosť?", ["Z času, za ktorý sa vráti odrazený zvuk", "Z farby prekážky", "Cez GPS", "Odhadom"], "rýchlosť zvuku × čas ÷ 2"),
        Q("Ktorý ďalší senzor pomáha udržať auto v jazdnom pruhu?", ["kamera, ktorá rozpozná čiary", "teplomer", "mikrofón", "senzor dažďa"], "kamera")],
    memo: ["Auto je plné <b>senzorov</b>: ultrazvuk, kamery, radar, a <b>počítačov</b>, ktoré ich vyhodnocujú."], vedel: "Moderné auto má viac ako 100 malých počítačov (riadiacich jednotiek)." });

  add("t_ev", { name: "Dojazd elektromobilu", ic: "🔋",
    intro: "Elektromobil má batériu <b>60 kWh</b>. Dojazd závisí od rýchlosti, teploty a kúrenia. Nastav podmienky a sleduj dojazd.",
    c: [{ k: "v", t: "one", l: "Rýchlosť:", o: [["50", "mesto 50 km/h"], ["90", "cesta 90 km/h"], ["130", "diaľnica 130 km/h"]] }, { k: "t", t: "one", l: "Teplota:", o: [["20", "20 °C"], ["0", "0 °C"], ["-10", "−10 °C"]] }, { k: "k", t: "one", l: "Kúrenie:", o: [["vyp", "vypnuté"], ["zap", "zapnuté"]] }],
    f(s) { let c = { 50: 13, 90: 16, 130: 23 }[s.v]; c *= { 20: 1, 0: 1.15, "-10": 1.3 }[s.t]; if (s.k === "zap") c += +s.t < 10 ? 3 : 0; const km = Math.round(60 / c * 100);
      return { html: meter("Batéria vydrží (550 km = 100 %)", km / 550 * 100), reads: [["dojazd", km + " km", 1, km < 250], ["spotreba", nf(c, 1) + " kWh/100 km"]], v: { km } }; },
    d: s => `${s.v} km/h, ${s.t} °C, kúrenie ${s.k} → ${s.km} km`,
    g: [G("Nastav podmienky s <b>najväčším</b> dojazdom.", s => s.km === 462, "mesto, 20 °C, kúrenie vypnuté"),
        G("Ukáž zimnú cestu po <b>diaľnici</b> s kúrením – dojazd pod 200 km.", s => s.km < 200, "130 km/h, −10 °C, kúrenie"),
        Q("Prečo má elektromobil v zime menší dojazd?", ["Batéria je v chlade menej výkonná a energia ide aj na kúrenie", "Sneh je ťažký", "Zimné pneumatiky sú elektrické", "Nemá"], "chlad + kúrenie")],
    memo: ["Dojazd elektromobilu klesá s <b>rýchlosťou</b>, <b>zimou</b> a <b>kúrením</b>."], vedel: "Elektromobily pri brzdení nabíjajú batériu – rekuperácia." });

  const css = `.sx-xl{border-collapse:collapse;background:#fff;font-size:13px;margin:6px 0}.sx-xl th,.sx-xl td{border:1px solid #C5CDD9;padding:4px 10px;min-width:42px;text-align:center}.sx-xl th{background:#E9EDF3;font-weight:700}.sx-xl td.hi{background:#C8E6C9;outline:2px solid #12805A}
  .sx-code{background:#1E2A44;color:#D5DFFB;font-family:Consolas,monospace;font-size:12.5px;border-radius:10px;padding:10px 12px;line-height:1.6;min-height:60px}.sx-browser{background:#fff;border:1.6px solid #9AA6B8;border-radius:10px;padding:10px 14px;margin-top:6px;min-height:60px}`;
  const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
/* Tercia 4.2 – video */
(function () {
  const { mk, meter, cards } = SIMDU.P, G = SIMDU.G, Q = SIMDU.Q, add = (k, s) => { SIMDU.SIMS[k] = mk(s); };
  add("t_pomer", { name: "Pomer strán pre sieť", ic: "📐",
    intro: "To isté video zverejňuješ na rôznych miestach. Vyber cieľ, pomer strán a spôsob prispôsobenia a sleduj náhľad.",
    c: [{ k: "kam", t: "one", l: "Zverejním na:", o: [["yt", "YouTube (na šírku)"], ["tt", "TikTok / Reels (na výšku)"], ["ig", "príspevok Instagram (štvorec)"]] }, { k: "p", t: "one", l: "Pomer strán exportu:", o: [["169", "16 : 9"], ["916", "9 : 16"], ["11", "1 : 1"]] }, { k: "fit", t: "one", l: "Pôvodné video 16 : 9 prispôsobím:", o: [["pasy", "čierne pásy"], ["orez", "orezať a posunúť záber na postavu"]] }],
    f(s) { const want = { yt: "169", tt: "916", ig: "11" }[s.kam], okp = s.p === want; const w = { 169: 160, 916: 68, 11: 110 }[s.p], h = { 169: 90, 916: 120, 11: 110 }[s.p];
      const fill = s.p === "169" ? 100 : s.fit === "orez" ? 100 : s.p === "11" ? 56 : 32;
      return { html: `<div style="display:flex;justify-content:center"><div style="width:${w}px;height:${h}px;background:#111;border-radius:6px;display:flex;align-items:center;justify-content:center;overflow:hidden"><div style="width:100%;height:${fill}%;background:linear-gradient(#7FB3FF,#2F5BEA);display:flex;align-items:center;justify-content:center;font-size:${fill > 60 ? 34 : 18}px">🧍</div></div></div>` + meter("Využitie obrazovky", fill), out: okp ? ["ok", "✅ Pomer sedí so sieťou."] : ["warn", "⚠️ Sieť video oreže alebo zmenší."], v: { okp, fill, kam: s.kam } }; },
    d: s => `${s.kam}: pomer ${s.okp ? "sedí" : "nesedí"}, využitie ${s.fill} %`,
    g: [G("Priprav video na <b>TikTok</b> tak, aby vyplnilo celú obrazovku.", s => s.kam === "tt" && s.okp && s.fill === 100, "9 : 16 a orezať na postavu"),
        G("Priprav video na <b>YouTube</b> so správnym pomerom.", s => s.kam === "yt" && s.okp, "16 : 9"),
        Q("Aké rozlíšenie má video Full HD na šírku?", ["1920 × 1080", "1080 × 1920", "1280 × 1280", "640 × 480"], "16 : 9")],
    memo: ["Pomer strán: <b>16 : 9</b> YouTube, <b>9 : 16</b> TikTok/Reels, <b>1 : 1</b> štvorec."], vedel: "Strihové programy vedia pri zmene pomeru automaticky sledovať tvár a posúvať záber." });

  add("t_titulky", { name: "Čitateľné titulky", ic: "💬",
    intro: "Pridávaš titulky do videa. Nastav dĺžku riadku, čas zobrazenia a vzhľad a sleduj, či ich divák stihne prečítať.",
    c: [{ k: "zn", t: "num", l: "Znakov v titulku:", min: 20, max: 120, s: 10, def: 100, u: "" }, { k: "cas", t: "num", l: "Čas zobrazenia:", min: 1, max: 7, def: 2, u: "s" }, { k: "vz", t: "one", l: "Vzhľad:", o: [["biele", "biele písmo bez obrysu"], ["obrys", "biele písmo s čiernym obrysom"]] }],
    f(s) { const cps = Math.round(s.zn / s.cas), read = cps <= 17, rows = s.zn <= 84; const p = (read ? 40 : 10) + (rows ? 30 : 0) + (s.vz === "obrys" ? 30 : 0);
      return { html: `<div style="background:linear-gradient(#cfe8ff,#fff);height:90px;border-radius:8px;display:flex;align-items:flex-end;justify-content:center;padding:6px"><span style="color:#fff;font-weight:700;${s.vz === "obrys" ? "text-shadow:0 0 3px #000,0 0 3px #000" : ""}">${"Toto je ukážka titulku ".repeat(5).slice(0, Math.min(s.zn, 60))}${s.zn > 60 ? "…" : ""}</span></div>` + cards([{ e: read ? "✅" : "❌", t: cps + " znakov/s", s: "max 17" }, { e: rows ? "✅" : "❌", t: "max 2 riadky", s: "do 84 znakov" }, { e: s.vz === "obrys" ? "✅" : "❌", t: "kontrast" }]), reads: [["čitateľnosť", p + " %", 1, p < 100]], v: { p, cps } }; },
    d: s => `čitateľnosť ${s.p} % (${s.cps} zn./s)`,
    g: [G("Nastav titulky so <b>100 %</b> čitateľnosťou.", s => s.p === 100, "napr. 60 znakov, 4 s, obrys"),
        Q("Komu titulky najviac pomôžu?", ["nepočujúcim a ľuďom, ktorí pozerajú bez zvuku", "nikomu", "len cudzincom", "len učiteľom"], "prístupnosť"),
        Q("Ako sa volá bežný súbor s titulkami?", [".srt", ".mp4", ".exe", ".docx"], "SubRip")],
    memo: ["Titulky: <b>max. 2 riadky</b>, do ~<b>17 znakov/s</b>, kontrastné písmo."], vedel: "Väčšina videí na sociálnych sieťach sa pozerá bez zvuku – titulky sú preto skoro povinné." });
})();
/* ===== SIMULÁTORY – 1. ROČNÍK ===== */
(function () {
  "use strict";
  const { mk, meter, cards, has } = SIMDU.P, { esc, nf } = SIMDU.H, G = SIMDU.G, Q = SIMDU.Q;
  const add = (k, s) => { SIMDU.SIMS[k] = mk(s); };
  const pct = x => Math.max(0, Math.min(100, Math.round(x)));

  /* 2.4 Aplikácie na fotky */
  const PH = [["p1", "🌅 more_1.jpg (ostrá)"], ["p2", "🌅 more_2.jpg (rovnaká ako 1)"], ["p3", "🌫️ more_3.jpg (rozmazaná)"], ["p4", "🏔️ hory.jpg (jediná z hôr)"], ["p5", "📸 snimka_obrazovky.png (stará)"]];
  add("a_galeria", { name: "Upratovanie galérie", ic: "🧹",
    intro: "Aplikácia na fotky našla <b>duplikáty</b> a rozmazané zábery. Rozhodni pri každej fotke: <b>ponechať</b> alebo <b>zmazať</b>. Cieľ: uvoľniť miesto a nestratiť nič cenné.",
    c: [{ k: "m", t: "each", l: "Fotky:", i: PH, o: [["keep", "✅ ponechať"], ["del", "🗑 zmazať"]] }],
    f(s) { const S = { p1: 4, p2: 4, p3: 4, p4: 5, p5: 1 }, A = { p1: "keep", p2: "del", p3: "del", p4: "keep", p5: "del" }; let free = 0, lost = 0; PH.forEach(([k]) => { if (s.m[k] === "del") { free += S[k]; if (A[k] === "keep") lost++; } });
      return { reads: [["uvoľnené", free + " MB", 1], ["stratené cenné fotky", lost, 0, lost]], v: { free, lost } }; },
    d: s => `uvoľnené ${s.free} MB, stratené ${s.lost}`,
    g: [G("Uvoľni <b>čo najviac</b> miesta bez straty cennej fotky.", s => s.free === 9 && s.lost === 0, "zmazať duplikát, rozmazanú a starú snímku obrazovky"),
        Q("Ako aplikácia nájde <b>duplikáty</b>?", ["Porovná obsah obrázkov, nie len názvy", "Podľa farby ikony", "Náhodne", "Podľa dátumu stiahnutia"], "porovnanie obsahu"),
        Q("Čo urob pred hromadným mazaním?", ["Zálohu", "Nič", "Reštart", "Vypnúť Wi-Fi"], "záloha")],
    memo: ["Galériu upratuj: <b>duplikáty</b>, rozmazané a nepotrebné zábery preč – po <b>zálohe</b>."], vedel: "Google Fotky a iPhone vedia rozpoznať tváre a zoskupiť fotky podľa ľudí." });

  const FILES = [["a.jpg", "2026-07-03", 3.1], ["b.jpg", "2026-06-14", 5.2], ["c.jpg", "2026-08-21", 1.4], ["d.jpg", "2026-07-30", 4.0]];
  add("a_triedenie", { name: "Triedenie podľa vlastností", ic: "↕️",
    intro: "Počítač triedi fotky podľa <b>vlastností</b>: názov, dátum, veľkosť. Vyber kľúč a smer a sleduj poradie.",
    c: [{ k: "k", t: "one", l: "Triediť podľa:", o: [["n", "názvu"], ["d", "dátumu snímania"], ["s", "veľkosti"]] }, { k: "sm", t: "one", l: "Smer:", o: [["up", "vzostupne"], ["down", "zostupne"]] }],
    f(s) { const i = { n: 0, d: 1, s: 2 }[s.k], L = FILES.slice().sort((a, b) => a[i] < b[i] ? -1 : 1); if (s.sm === "down") L.reverse();
      return { html: `<ol class="sx-res">${L.map(f => `<li><b>${f[0]}</b> · ${f[1]} · ${nf(f[2], 1)} MB</li>`).join("")}</ol>`, v: { first: L[0][0] } }; },
    d: s => `prvá: ${s.first}`,
    g: [G("Zoraď fotky tak, aby bola prvá <b>najnovšia</b>.", s => s.first === "c.jpg" && s.k === "d", "dátum, zostupne"),
        G("Zoraď fotky tak, aby bola prvá <b>najväčšia</b> (na uvoľnenie miesta).", s => s.first === "b.jpg" && s.k === "s", "veľkosť, zostupne"),
        Q("Odkiaľ počítač vie <b>dátum snímania</b>?", ["Z metaúdajov EXIF uložených vo fotke", "Z názvu súboru", "Z internetu", "Odhadne ho"], "EXIF")],
    memo: ["Triedenie: <b>názov, dátum, veľkosť</b>, typ – vzostupne alebo zostupne."], vedel: "Dátum v názve v tvare RRRR-MM-DD zoradí súbory správne aj pri triedení podľa názvu." });

  /* 3.1 Vektorová grafika */
  add("a_zoom", { name: "Lupa: raster vs. vektor", ic: "🔍",
    intro: "Zväčšuj ten istý kruh. <b>Rastrový</b> obrázok sa skladá z pixelov – pri zväčšení sa rozkostičkuje. <b>Vektorový</b> je opísaný matematicky – ostane ostrý.",
    c: [{ k: "t", t: "one", l: "Typ:", o: [["r", "rastrový (PNG 16 × 16 px)"], ["v", "vektorový (SVG)"]] }, { k: "z", t: "one", l: "Zväčšenie:", o: [["1", "1×"], ["4", "4×"], ["16", "16×"]] }],
    f(s) { const z = +s.z; let inner; if (s.t === "v") inner = `<circle cx="80" cy="80" r="70" fill="#2F5BEA"/>`; else { const n = 16, c = 160 / n; let r = ""; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.hypot(x + .5 - 8, y + .5 - 8) < 7) r += `<rect x="${x * c}" y="${y * c}" width="${c + .3}" height="${c + .3}" fill="#2F5BEA"/>`; inner = r; }
      return { html: `<svg viewBox="${80 - 80 / z} ${80 - 80 / z} ${160 / z} ${160 / z}" class="sx-svg" style="max-width:220px;border:1px solid #9AA6B8;background:#fff" shape-rendering="${s.t === "r" ? "crispEdges" : "auto"}">${inner}</svg>`, v: { t: s.t, z } }; },
    d: s => `${s.t === "v" ? "vektor" : "raster"} ${s.z}×`,
    g: [G("Ukáž, ako sa <b>raster</b> rozkostičkuje pri <b>16×</b> zväčšení.", s => s.t === "r" && s.z === 16, "rastrový, 16×"),
        G("Ukáž, že <b>vektor</b> je ostrý aj pri 16×.", s => s.t === "v" && s.z === 16, "vektorový, 16×"),
        Q("Na čo sa hodí <b>vektorová</b> grafika?", ["logá, ikony, plány – treba ich zväčšovať", "fotky z dovolenky", "snímky obrazovky", "videá"], "škálovateľnosť")],
    memo: ["<b>Raster</b> = pixely, <b>vektor</b> = tvary opísané matematicky (zväčšenie bez straty)."], vedel: "Písma v počítači sú vektorové – preto sú ostré v každej veľkosti." });

  add("a_svg", { name: "Kreslím kódom SVG", ic: "⭕",
    intro: "Vo vektorovej grafike je kruh opísaný číslami: <b>&lt;circle cx cy r fill&gt;</b>. Nastav čísla tak, aby sa kruh prekryl s čiarkovaným cieľom.",
    c: [{ k: "cx", t: "num", l: "cx (vodorovne):", min: 0, max: 200, s: 10, def: 50, u: "" }, { k: "cy", t: "num", l: "cy (zvisle):", min: 0, max: 120, s: 10, def: 60, u: "" }, { k: "r", t: "num", l: "r (polomer):", min: 10, max: 60, s: 5, def: 20, u: "" }, { k: "f", t: "one", l: "fill:", o: [["#2F5BEA", "modrá"], ["#F2A516", "žltá"], ["#C0392B", "červená"]] }],
    f(s) { const ok = s.cx === 140 && s.cy === 50 && s.r === 35 && s.f === "#F2A516";
      return { html: `<svg viewBox="0 0 200 120" class="sx-svg" style="max-width:340px;background:#fff;border:1px solid #9AA6B8"><circle cx="140" cy="50" r="35" fill="none" stroke="#F2A516" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${s.f}" opacity=".8"/></svg><div class="sx-code">&lt;circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${s.f}"/&gt;</div>`, v: { ok } }; },
    d: s => `cx ${s.cx}, cy ${s.cy}, r ${s.r}`,
    g: [G("Nastav kruh <b>presne</b> na cieľ (stred 140, 50, polomer 35, žltá).", s => s.ok, "cx 140, cy 50, r 35, žltá"),
        Q("Kde je bod [0, 0] v SVG?", ["vľavo hore", "v strede", "vľavo dole", "vpravo dole"], "os y ide nadol"),
        Q("Prečo je vektorový súbor často <b>malý</b>?", ["Ukladá len pár čísel, nie každý pixel", "Je čiernobiely", "Je skomprimovaný ako JPEG", "Nie je"], "popis tvarov")],
    memo: ["SVG opisuje tvary číslami: <b>cx, cy, r</b>, farba <b>fill</b>; [0, 0] je vľavo hore."], vedel: "SVG je text – dá sa otvoriť aj v Poznámkovom bloku." });

  /* 3.3 Animácia */
  add("a_flip", { name: "Flipbook – snímky a fps", ic: "🎞️",
    intro: "Animácia je rýchly sled <b>snímok</b>. Nastav, koľko snímok nakreslíš a koľko ich ukážeš za sekundu (<b>fps</b>). Sleduj dĺžku a plynulosť.",
    c: [{ k: "n", t: "num", l: "Počet snímok:", min: 6, max: 120, s: 6, def: 12, u: "" }, { k: "fps", t: "one", l: "fps:", o: [["6", "6"], ["12", "12"], ["24", "24"]] }],
    f(s) { const t = s.n / +s.fps, sm = { 6: 30, 12: 70, 24: 100 }[s.fps]; return { html: meter("Plynulosť", sm), reads: [["dĺžka animácie", nf(t, 1) + " s", 1]], v: { t, fps: +s.fps, n: s.n } }; },
    d: s => `${s.n} snímok pri ${s.fps} fps = ${nf(s.t, 1)} s`,
    g: [G("Urob <b>plynulú</b> animáciu (24 fps) dlhú presne <b>3 sekundy</b>.", s => s.fps === 24 && s.t === 3, "72 snímok pri 24 fps"),
        G("Urob animáciu dlhú <b>2 s</b> s čo najmenej kreslenia, ešte prijateľne plynulú (12 fps).", s => s.fps === 12 && s.t === 2, "24 snímok pri 12 fps"),
        Q("Čo sú <b>kľúčové snímky</b>?", ["Dôležité polohy, medzi ktoré program dopočíta prechod", "Všetky snímky", "Prvá a posledná fotka", "Titulky"], "medzisnímky dopočíta program")],
    memo: ["Dĺžka = <b>počet snímok ÷ fps</b>. Film 24 fps, kreslené animácie často 12 fps."], vedel: "Disneyho animátori kreslili „na dvojky“ – každú kresbu ukázali 2-krát, teda 12 kresieb za sekundu." });

  add("a_easing", { name: "Easing – ako sa pohyb zrýchľuje", ic: "📈",
    intro: "Lopta letí zľava doprava za 1 sekundu. <b>Easing</b> určí, či ide rovnomerne, rozbieha sa alebo brzdí. Sleduj stopy lopty (každá = 1/10 s).",
    c: [{ k: "e", t: "one", l: "Easing:", o: [["lin", "linear (rovnomerne)"], ["in", "ease-in (rozbieha sa)"], ["out", "ease-out (brzdí)"], ["io", "ease-in-out"]] }],
    f(s) { const F = { lin: t => t, in: t => t * t, out: t => 1 - (1 - t) * (1 - t), io: t => t < .5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t) }[s.e];
      return { html: `<svg viewBox="0 0 440 70" class="sx-svg"><line x1="20" y1="50" x2="420" y2="50" stroke="#C5CDD9"/>${[...Array(11).keys()].map(i => `<circle cx="${20 + F(i / 10) * 400}" cy="35" r="9" fill="#2F5BEA" opacity="${.25 + i / 14}"/>`).join("")}</svg>`, v: { e: s.e } }; },
    d: s => s.e,
    g: [G("Nastav pohyb auta, ktoré <b>zastavuje</b> na semafore.", s => s.e === "out", "ease-out"),
        G("Nastav pohyb ako pri <b>kyvadle</b> – rozbeh aj brzdenie.", s => s.e === "io", "ease-in-out"),
        Q("Prečo animácie používajú easing?", ["Pohyb vyzerá prirodzenejšie", "Je rýchlejšia", "Súbor je menší", "Netreba ho"], "prirodzený pohyb")],
    memo: ["<b>Easing</b>: linear, ease-in (rozbeh), ease-out (brzdenie), ease-in-out."], vedel: "Aj tlačidlá v mobile sa posúvajú s ease-out – pôsobí to príjemnejšie." });

  /* 3.4 Banner a logo */
  add("a_banner", { name: "Navrhni reklamný banner", ic: "🪧",
    intro: "Navrhni banner pre kaviareň. Sleduj odhad, koľko ľudí naň klikne (CTR).",
    c: [{ k: "t", t: "one", l: "Nadpis:", o: [["kratky", "Káva -20 % len dnes"], ["dlhy", "Naša útulná kaviareň v centre mesta ponúka širokú ponuku nápojov"]] }, { k: "cta", t: "one", l: "Tlačidlo:", o: [["ano", "„Chcem kávu“"], ["nie", "žiadne"]] }, { k: "k", t: "one", l: "Kontrast:", o: [["dobry", "tmavé pozadie, biely text"], ["zly", "béžový text na hnedej"]] }, { k: "f", t: "one", l: "Formát:", o: [["728", "728 × 90"], ["300", "300 × 250"], ["vlastny", "1000 × 37"]] }],
    f(s) { const ctr = Math.round(((s.t === "kratky" ? .8 : .2) + (s.cta === "ano" ? .7 : 0) + (s.k === "dobry" ? .5 : 0) + (s.f === "vlastny" ? -1 : 0)) * 100) / 100;
      return { html: `<div class="sx-logo" style="background:${s.k === "dobry" ? "#3E2723" : "#795548"};color:${s.k === "dobry" ? "#fff" : "#BCAAA4"};font-size:${s.t === "kratky" ? 22 : 13}px">☕ ${s.t === "kratky" ? "Káva -20 % len dnes" : "Naša útulná kaviareň v centre mesta ponúka širokú ponuku nápojov"} ${s.cta === "ano" ? "<span style='background:#F2A516;color:#16213A;border-radius:6px;padding:2px 8px;font-size:14px'>Chcem kávu</span>" : ""}</div>`, reads: [["CTR", Math.max(0, ctr) + " %", 1]], out: s.f === "vlastny" ? ["bad", "❌ Neštandardný formát – reklamné siete ho nezobrazia."] : null, v: { ctr } }; },
    d: s => `CTR ${s.ctr} %`,
    g: [G("Navrhni banner s CTR <b>2 %</b>.", s => s.ctr === 2, "krátky nadpis, tlačidlo, kontrast, štandardný formát"),
        Q("Čo je <b>CTR</b>?", ["Percento ľudí, ktorí na reklamu kliknú", "Cena reklamy", "Veľkosť bannera", "Farba"], "kliknutia ÷ zobrazenia"),
        Q("Prečo na banner krátky text?", ["Ľudia ho vidia len zlomok sekundy", "Dlhý sa nedá napísať", "Je to zákon", "Kvôli farbám"], "rýchle čítanie")],
    memo: ["Dobrý banner: <b>krátky</b> text, výrazné <b>tlačidlo</b>, <b>kontrast</b>, štandardný formát."], vedel: "Priemerné CTR bannerov je okolo 0,1 – 0,5 %." });

  add("a_abtest", { name: "A/B test dvoch bannerov", ic: "🆎",
    intro: "Spustíš dve verzie bannera. Nastav, koľkým ľuďom sa zobrazia, a sleduj, ktorá je naozaj lepšia. Pri malom počte zobrazení môže výsledok klamať.",
    c: [{ k: "n", t: "one", l: "Zobrazení každej verzie:", o: [["20", "20"], ["200", "200"], ["5000", "5 000"]] }, { k: "w", t: "one", l: "Víťaz podľa teba:", o: [["", "—"], ["A", "A"], ["B", "B"]] }],
    f(s) { const n = +s.n, R = { 20: [2, 1], 200: [6, 10], 5000: [150, 250] }[s.n], ca = R[0] / n * 100, cb = R[1] / n * 100, sure = n >= 5000;
      return { html: `<div class="sx-two"><div>🅰️ ${R[0]} kliknutí – <b>CTR ${nf(ca, 1)} %</b></div><div>🅱️ ${R[1]} kliknutí – <b>CTR ${nf(cb, 1)} %</b></div></div>`, out: sure ? ["ok", "📊 Dosť údajov – rozdiel je spoľahlivý."] : ["warn", "⚠️ Málo údajov – víťaz môže byť náhoda."], v: { n, w: s.w, sure } }; },
    d: s => `${s.n} zobrazení, víťaz ${s.w || "—"}`,
    g: [G("Spusti test s <b>dostatkom údajov</b> a urči správneho víťaza.", s => s.sure && s.w === "B", "5 000 zobrazení → B (5 % vs. 3 %)"),
        G("Ukáž, ako pri <b>20 zobrazeniach</b> vyzerá lepšie verzia A, hoci je horšia.", s => s.n === 20 && s.w === "A", "20 zobrazení, zvoliť A"),
        Q("Čo je <b>A/B test</b>?", ["Porovnanie dvoch verzií na rôznych ľuďoch", "Test pravopisu", "Kontrola farieb", "Druh vírusu"], "dve verzie")],
    memo: ["<b>A/B test</b> porovná dve verzie – potrebuje <b>dosť</b> údajov."], vedel: "Veľké weby spúšťajú tisíce A/B testov ročne – aj farbu tlačidla." });

  /* 4.2 Spracovanie zvuku */
  add("a_efekty", { name: "Vyčisti nahrávku", ic: "🎛️",
    intro: "Nahral si rozhovor do školského rádia. Je v ňom šum, je tichý a na začiatku je ticho. Vyber úpravy v zvukovom editore (napr. Audacity).",
    c: [{ k: "e", t: "multi", l: "Úpravy:", o: [["sum", "🔇 redukcia šumu"], ["norm", "📶 normalizácia hlasitosti"], ["orez", "✂️ orezanie ticha na začiatku"], ["fade", "🌅 stmievanie na konci (fade-out)"], ["echo", "🔁 ozvena na celú nahrávku"], ["rych", "⏩ zrýchlenie 2×"]] }],
    f(s) { const good = ["sum", "norm", "orez", "fade"]; const p = pct(good.filter(x => has(s.e, x)).length * 25 - (has(s.e, "echo") ? 30 : 0) - (has(s.e, "rych") ? 40 : 0));
      return { html: meter("Kvalita nahrávky", p), v: { p } }; },
    d: s => `kvalita ${s.p} %`,
    g: [G("Uprav nahrávku na <b>100 %</b> kvalitu.", s => s.p === 100, "šum, normalizácia, orezanie, fade-out – bez ozveny a zrýchlenia"),
        Q("Čo robí <b>normalizácia</b>?", ["Zosilní nahrávku tak, aby najhlasnejšie miesto bolo na maxime", "Odstráni šum", "Zmení výšku hlasu", "Zrýchli nahrávku"], "vyrovná hlasitosť"),
        Q("Prečo uložiť projekt aj v formáte editora, nie len MP3?", ["Úpravy sa dajú neskôr zmeniť", "MP3 je väčšie", "MP3 nefunguje", "Netreba"], "upraviteľnosť")],
    memo: ["Úpravy zvuku: <b>redukcia šumu</b>, <b>normalizácia</b>, orezanie, <b>fade</b>."], vedel: "Audacity je bezplatný zvukový editor, ktorý používajú aj profesionálni podcasteri." });

  add("a_podcast", { name: "Export podcastu", ic: "🎙️",
    intro: "Epizóda podcastu trvá <b>30 minút</b>. Server dovoľuje súbor najviac <b>50 MB</b>. Nastav export a sleduj veľkosť a kvalitu reči.",
    c: [{ k: "f", t: "one", l: "Formát:", o: [["wav", "WAV"], ["mp3", "MP3"]] }, { k: "k", t: "one", l: "Kanály:", o: [["mono", "mono"], ["stereo", "stereo"]] }, { k: "b", t: "one", l: "Dátový tok MP3:", o: [["64", "64 kbit/s"], ["128", "128 kbit/s"], ["320", "320 kbit/s"]] }],
    f(s) { const kbps = s.f === "wav" ? (s.k === "mono" ? 705 : 1411) : +s.b, mb = Math.round(kbps * 1800 / 8 / 1024 * 10) / 10, q = s.f === "wav" ? 100 : { 64: s.k === "mono" ? 85 : 65, 128: 95, 320: 100 }[s.b];
      return { reads: [["veľkosť", nf(mb, 1) + " MB", 1, mb > 50], ["kvalita reči", q + " %"]], v: { mb, q } }; },
    d: s => `${s.f}, ${s.k}, ${s.b} kbit/s → ${nf(s.mb, 1)} MB`,
    g: [G("Exportuj podcast <b>do 50 MB</b> s kvalitou reči <b>aspoň 85 %</b>.", s => s.mb <= 50 && s.q >= 85, "MP3, 64 kbit/s, mono (14 MB) alebo 128 kbit/s (28 MB)"),
        Q("Prečo stačí na podcast <b>mono</b>?", ["Reč nepotrebuje priestorový zvuk a súbor je menší", "Stereo nefunguje", "Mono je lepšie na hudbu", "Je to zákon"], "reč"),
        Q("Koľko zaberie 1 minúta pri 128 kbit/s?", ["asi 0,9 MB", "asi 128 MB", "asi 10 MB", "asi 1 kB"], "128 × 60 ÷ 8 = 960 kB")],
    memo: ["Veľkosť = <b>dátový tok × čas ÷ 8</b>. Reč: MP3 64 – 128 kbit/s, mono."], vedel: "Spotify a Apple Podcasts odporúčajú MP3 s 96 – 128 kbit/s." });

  /* 5.2 Strih videa */
  const CL = [["intro", 5], ["rozhovor", 30], ["zabery", 25], ["outtakes", 20], ["titulky", 5]];
  add("a_casovaos", { name: "Časová os strihu", ic: "🎬",
    intro: "Strihaš 60-sekundové video na sociálnu sieť. Poukladaj klipy na <b>časovú os</b> a skráť ich tak, aby video malo <b>presne 60 s</b>.",
    c: [{ k: "s", t: "seq", l: "Poradie klipov:", o: CL.map(([k, t]) => [k, `${k} (${t} s)`]) }, { k: "skr", t: "num", l: "Skrátiť rozhovor o:", min: 0, max: 20, s: 5, def: 0, u: "s" }],
    f(s) { const T = Object.fromEntries(CL); let tot = 0; s.s.forEach(k => tot += T[k] - (k === "rozhovor" ? s.skr : 0)); const okOrder = s.s[0] === "intro" && s.s[s.s.length - 1] === "titulky";
      return { html: `<div class="sx-timeline">${s.s.map(k => `<span style="flex:${T[k] - (k === "rozhovor" ? s.skr : 0)}">${k}</span>`).join("")}</div>`, reads: [["dĺžka", tot + " s", 1, tot !== 60]], v: { tot, okOrder, out: !s.s.includes("outtakes") } }; },
    d: s => `${s.tot} s${s.okOrder ? ", intro na začiatku, titulky na konci" : ""}`,
    g: [G("Zostav video <b>presne 60 s</b>: intro na začiatku, titulky na konci, bez nepodarených záberov.", s => s.tot === 60 && s.okOrder && s.out, "intro → rozhovor (skrátiť o 5 s) → zábery → titulky"),
        Q("Čo je <b>strih</b> (cut)?", ["Rozdelenie klipu a odstránenie časti", "Zmena farby", "Pridanie hudby", "Export"], "rozdelenie klipu"),
        Q("Prečo strihať, ak sa záber nepodaril?", ["Divák nemá čas na zbytočnosti", "Strih je povinný", "Video bude farebnejšie", "Netreba"], "tempo")],
    memo: ["Na <b>časovej osi</b> sa klipy radia, strihajú a skracujú."], vedel: "Videá na sociálnych sieťach divák často preskočí už po 3 sekundách – začiatok musí zaujať." });

  add("a_vexport", { name: "Export videa", ic: "📤",
    intro: "Exportuješ hotové video na rôzne miesta. Vyber nastavenia a sleduj, či ho platforma prijme a aké bude veľké.",
    c: [{ k: "p", t: "one", l: "Kam:", o: [["tiktok", "krátke video (na výšku)"], ["yt", "YouTube"], ["mail", "e-mailom (max 25 MB)"]] }, { k: "r", t: "one", l: "Rozlíšenie:", o: [["1080x1920", "1080 × 1920 (na výšku)"], ["1920x1080", "1920 × 1080"], ["640x360", "640 × 360"]] }, { k: "f", t: "one", l: "Formát:", o: [["mp4", "MP4 (H.264)"], ["avi", "AVI nekomprimované"]] }],
    f(s) { const mb = s.f === "avi" ? 2000 : { "1080x1920": 120, "1920x1080": 120, "640x360": 20 }[s.r]; let ok = s.f === "mp4"; if (s.p === "tiktok") ok = ok && s.r === "1080x1920"; if (s.p === "yt") ok = ok && s.r === "1920x1080"; if (s.p === "mail") ok = ok && mb <= 25;
      return { reads: [["veľkosť 1 min", nf(mb) + " MB", 1, mb > 200]], out: [ok ? "ok" : "bad", ok ? "✅ Vhodné nastavenie." : "❌ Nevhodné: zlý pomer strán, formát alebo veľkosť."], v: { ok, p: s.p } }; },
    d: s => `${s.p}: ${s.r}, ${s.f} → ${s.ok ? "OK" : "nevhodné"}`,
    g: [G("Exportuj video pre <b>krátke videá na výšku</b>.", s => s.p === "tiktok" && s.ok, "1080 × 1920, MP4"),
        G("Exportuj video, ktoré pošleš <b>e-mailom</b>.", s => s.p === "mail" && s.ok, "640 × 360, MP4"),
        Q("Prečo sa video exportuje do <b>MP4 (H.264)</b>?", ["Je malé a prehrá ho takmer každé zariadenie", "Je bez kompresie", "Je najväčšie", "Iný formát neexistuje"], "kompatibilita + kompresia")],
    memo: ["Export: <b>pomer strán</b> podľa platformy, formát <b>MP4 (H.264)</b>."], vedel: "Nekomprimované video Full HD má okolo 10 GB za minútu." });

  /* 6.1 Členenie dokumentu */
  const LN = [["l1", "1 Úvod"], ["l2", "Text úvodu…"], ["l3", "2 Netopiere na Slovensku"], ["l4", "2.1 Druhy"], ["l5", "Text o druhoch…"], ["l6", "3 Záver"]];
  add("a_styly", { name: "Štýly nadpisov a osnova", ic: "🗂️",
    intro: "Ku každému riadku referátu priraď <b>štýl</b>. Word potom vytvorí <b>navigačnú tablu</b> a vie vygenerovať obsah.",
    c: [{ k: "m", t: "each", l: "Riadok → štýl:", i: LN, o: [["h1", "Nadpis 1"], ["h2", "Nadpis 2"], ["n", "Normálny"]] }],
    f(s) { const A = { l1: "h1", l2: "n", l3: "h1", l4: "h2", l5: "n", l6: "h1" }, n = LN.filter(([k]) => s.m[k] === A[k]).length;
      return { html: `<div class="sx-tree">📑 Navigačná tabla:${LN.filter(([k]) => s.m[k] === "h1" || s.m[k] === "h2").map(([k, t]) => `<div style="margin-left:${s.m[k] === "h2" ? 18 : 0}px">${t}</div>`).join("") || "<div><i>prázdna – žiadne nadpisy</i></div>"}</div>`, reads: [["správne", n + " / 6", 1]], v: { n } }; },
    d: s => `správne ${s.n} zo 6`,
    g: [G("Priraď štýly <b>všetkým 6</b> riadkom správne.", s => s.n === 6, "1, 2, 3 → Nadpis 1; 2.1 → Nadpis 2; texty → Normálny"),
        Q("Prečo nadpisy robiť <b>štýlom</b>, nie len zväčšením písma?", ["Word ich rozpozná – obsah, navigácia a jednotný vzhľad", "Je to rýchlejšie písať", "Kvôli farbe", "Netreba"], "štruktúra dokumentu"),
        Q("Kde vidíš osnovu dokumentu?", ["v navigačnej table (Zobraziť → Navigačná tabla)", "v Koši", "v hlavičke", "v stavovom riadku"], "navigačná tabla")],
    memo: ["Nadpisy cez <b>štýly</b> (Nadpis 1, 2…) → navigácia a automatický <b>obsah</b>."], vedel: "Zmena štýlu Nadpis 1 zmení naraz všetky nadpisy v dokumente." });

  add("a_titulna", { name: "Titulná strana seminárky", ic: "📘",
    intro: "Navrhni titulnú stranu seminárnej práce. Vyber, čo na ňu patrí.",
    c: [{ k: "e", t: "multi", l: "Na titulnej strane:", o: [["skola", "názov školy"], ["nazov", "názov práce"], ["druh", "Seminárna práca"], ["autor", "meno autora a trieda"], ["rok", "miesto a rok"], ["obsah", "obsah práce"], ["cislo", "číslo strany 1"]] }],
    f(s) { const need = ["skola", "nazov", "druh", "autor", "rok"], p = pct(need.filter(x => has(s.e, x)).length * 20 - (has(s.e, "obsah") ? 25 : 0) - (has(s.e, "cislo") ? 25 : 0));
      return { html: `<div class="sx-pg" style="max-width:180px;margin:0 auto;aspect-ratio:.7;font-size:11px">${has(s.e, "skola") ? "Gymnázium I. Kraska" : ""}<div><b>${has(s.e, "nazov") ? "Netopiere" : ""}</b><br>${has(s.e, "druh") ? "Seminárna práca" : ""}</div><div>${has(s.e, "autor") ? "Jana Nová, I.A" : ""}<br>${has(s.e, "rok") ? "Rimavská Sobota 2026" : ""}${has(s.e, "cislo") ? "<br>1" : ""}</div></div>` + meter("Správnosť", p), v: { p } }; },
    d: s => `správnosť ${s.p} %`,
    g: [G("Navrhni titulnú stranu so <b>100 %</b> správnosťou.", s => s.p === 100, "škola, názov, druh práce, autor, miesto a rok – bez obsahu a čísla strany"),
        Q("Prečo na titulnej strane nie je číslo strany?", ["Počíta sa, ale nezobrazuje – Odlišná prvá strana", "Je to chyba", "Lebo nemá text", "Je tam vždy"], "odlišná prvá strana"),
        Q("Kam patrí <b>obsah</b>?", ["na samostatnú stranu za titulnou", "na titulnú stranu", "na koniec", "nikam"], "druhá strana")],
    memo: ["Titulná strana: <b>škola, názov, druh práce, autor, miesto a rok</b>."], vedel: "Word má hotové titulné strany: Vložiť → Titulná strana." });

  /* 6.2 Poznámky, komentáre */
  const SIT = [["s1", "vysvetlím cudzie slovo dole na strane"], ["s2", "spolužiak navrhne zmenu v mojom texte a ja ju chcem schváliť"], ["s3", "učiteľka napíše otázku k odseku"], ["s4", "všetky vysvetlivky na konci práce"]];
  add("a_poznamky", { name: "Poznámka, komentár, revízia", ic: "💬",
    intro: "Word má viac nástrojov na poznámky. Ku každej situácii vyber ten správny.",
    c: [{ k: "m", t: "each", l: "Situácia → nástroj:", i: SIT, o: [["foot", "poznámka pod čiarou"], ["end", "vysvetlivka na konci"], ["kom", "komentár"], ["rev", "sledovanie zmien"]] }],
    f(s) { const A = { s1: "foot", s2: "rev", s3: "kom", s4: "end" }, n = SIT.filter(([k]) => s.m[k] === A[k]).length; return { html: meter("Správne", n * 25), v: { n } }; },
    d: s => `správne ${s.n} zo 4`,
    g: [G("Priraď nástroj ku <b>všetkým 4</b> situáciám.", s => s.n === 4, "pod čiarou, sledovanie zmien, komentár, vysvetlivka"),
        Q("Kde nájdeš <b>Vložiť poznámku pod čiarou</b>?", ["Referencie", "Domov", "Návrh", "Zobraziť"], "karta Referencie"),
        Q("Čo urobí <b>sledovanie zmien</b>?", ["Zaznamená každú úpravu, aby sa dala prijať alebo odmietnuť", "Vymaže komentáre", "Skontroluje pravopis", "Uloží súbor"], "revízia")],
    memo: ["<b>Pod čiarou</b> dole na strane, <b>vysvetlivky</b> na konci, <b>komentár</b> na okraji, <b>sledovanie zmien</b> pri spolupráci."], vedel: "Číslovanie poznámok pod čiarou sa po vložení novej samo posunie." });

  const BIB = [["b1", "NOVÁK, J. Netopiere. Bratislava: Veda, 2019."], ["b2", "ADAMOVÁ, E. Jaskyne Slovenska. Martin: Osveta, 2021."], ["b3", "KRÁL, P. Echolokácia. In: Príroda.sk [online]. [cit. 18. 12. 2026]."]];
  add("a_literatura", { name: "Zoznam použitej literatúry", ic: "📚",
    intro: "Zoraď zdroje v zozname literatúry. Podľa normy sa radia <b>abecedne podľa priezviska autora</b>.",
    c: [{ k: "s", t: "seq", l: "Poradie:", o: BIB.map(([k, t]) => [k, t.split(".")[0]]) }],
    f(s) { const ok = s.s.join(",") === "b2,b3,b1"; return { html: `<ol class="sx-res">${s.s.map(k => `<li>${BIB.find(x => x[0] === k)[1]}</li>`).join("")}</ol>`, v: { ok } }; },
    d: s => s.ok ? "abecedne správne" : "nesprávne poradie",
    g: [G("Zoraď zdroje <b>abecedne</b>.", s => s.ok, "Adamová, Kráľ, Novák"),
        Q("Čo sa píše pri internetovom zdroji navyše?", ["[online], adresa a dátum citovania", "počet strán", "cena", "nič"], "online údaje"),
        Q("Podľa ktorej normy sa na Slovensku citujú zdroje?", ["STN ISO 690", "ISO 9001", "STN 1234", "žiadnej"], "ISO 690")],
    memo: ["Zoznam literatúry: <b>abecedne</b> podľa priezviska, norma <b>STN ISO 690</b>."], vedel: "Word vie zoznam literatúry vytvoriť sám: Referencie → Citácie a bibliografia." });

  /* 6.3 Vkladanie objektov */
  add("a_alt", { name: "Dobrý alternatívny text", ic: "🦯",
    intro: "Alt text opisuje obrázok ľuďom, ktorí ho nevidia (čítačka obrazovky). Poskladaj alt text k fotke <i>pes skáče cez prekážku na súťaži</i>.",
    c: [{ k: "z", t: "one", l: "Začiatok:", o: [["obr", "Obrázok:"], ["", "(nič)"]] }, { k: "c", t: "one", l: "Opis:", o: [["pes", "Pes skáče cez prekážku na súťaži agility."], ["img", "IMG_2041.jpg"], ["dlho", "Na fotke je pes, ktorý má hnedú srsť a štyri nohy, uši, chvost, tráva je zelená, obloha je modrá, v pozadí sú ľudia…"]] }],
    f(s) { const p = s.c === "pes" ? (s.z === "obr" ? 80 : 100) : s.c === "dlho" ? 40 : 0; return { html: `<div class="sx-code">alt="${esc((s.z ? s.z + " " : "") + { pes: "Pes skáče cez prekážku na súťaži agility.", img: "IMG_2041.jpg", dlho: "Na fotke je pes, ktorý má hnedú srsť…" }[s.c])}"</div>` + meter("Kvalita alt textu", p), v: { p } }; },
    d: s => `kvalita ${s.p} %`,
    g: [G("Napíš alt text so <b>100 %</b> kvalitou.", s => s.p === 100, "bez „Obrázok:“, výstižne: Pes skáče cez prekážku na súťaži agility."),
        Q("Prečo nepísať „Obrázok:“?", ["Čítačka to oznámi sama", "Je to dlhé", "Je to chyba pravopisu", "Netreba"], "duplicita"),
        Q("Kde vo Worde pridáš alt text?", ["pravý klik na obrázok → Zobraziť alternatívny text", "Domov → Písmo", "Súbor → Tlač", "nedá sa"], "kontextová ponuka")],
    memo: ["<b>Alt text</b>: stručne a výstižne, čo je na obrázku dôležité."], vedel: "Word vie alt text navrhnúť sám pomocou AI – treba ho však skontrolovať." });

  add("a_popisy", { name: "Číslované popisy obrázkov", ic: "🔢",
    intro: "Do článku vkladáš obrázky s <b>popisom</b> (Obrázok 1, 2…) a v texte na ne odkazuješ. Vlož obrázky a potom jeden vlož <b>pred</b> ostatné. Sleduj číslovanie pri automatických a ručných popisoch.",
    c: [{ k: "t", t: "one", l: "Popisy:", o: [["auto", "Referencie → Vložiť popis (automaticky)"], ["ruc", "ručne napísané „Obrázok 1“"]] }, { k: "n", t: "num", l: "Vložené obrázky:", min: 1, max: 4, def: 3, u: "" }, { k: "pred", t: "one", l: "Nový obrázok na začiatok:", o: [["nie", "nie"], ["ano", "áno"]] }],
    f(s) { const L = []; for (let i = 1; i <= s.n; i++) L.push(i); let labels; if (s.pred === "ano") labels = s.t === "auto" ? [1].concat(L.map(i => i + 1)) : [1].concat(L); else labels = L.slice();
      const dup = new Set(labels).size !== labels.length; return { html: `<div class="sx-pgs">${labels.map(l => `<div class="sx-pg">🖼️<small>Obrázok ${l}</small></div>`).join("")}</div>`, out: dup ? ["bad", "❌ Dve čísla sa opakujú – ručné popisy sa neprečíslovali."] : ["ok", "✅ Číslovanie je správne."], v: { dup, t: s.t, pred: s.pred } }; },
    d: s => `${s.t}, ${s.pred === "ano" ? "s novým na začiatku" : ""} → ${s.dup ? "chybné" : "správne"}`,
    g: [G("Vlož obrázok na začiatok tak, aby číslovanie <b>ostalo správne</b>.", s => s.pred === "ano" && !s.dup, "automatické popisy"),
        G("Ukáž problém <b>ručných</b> popisov.", s => s.t === "ruc" && s.dup, "ručné + nový na začiatok"),
        Q("Ako vložiť odkaz „pozri Obrázok 3“, ktorý sa sám aktualizuje?", ["Referencie → Krížový odkaz", "napísať ručne", "Ctrl + C", "nedá sa"], "krížový odkaz")],
    memo: ["Popisy cez <b>Vložiť popis</b> sa číslujú samy, odkazy cez <b>krížový odkaz</b>."], vedel: "Klávesa F9 aktualizuje polia – čísla popisov aj obsah." });

  /* 6.4 Generovanie obsahu */
  add("a_obsah", { name: "Automatický obsah", ic: "📑",
    intro: "Vložil si automatický obsah. Potom si pridal kapitolu a dopísal text. Obsah sa sám neaktualizuje – treba ho <b>aktualizovať</b>.",
    c: [{ k: "kap", t: "one", l: "Pridaná kapitola „Potrava“:", o: [["nie", "nie"], ["ano", "áno"]] }, { k: "text", t: "one", l: "Dopísal som 2 strany do úvodu:", o: [["nie", "nie"], ["ano", "áno"]] }, { k: "akt", t: "one", l: "Aktualizovať obsah:", o: [["nic", "neaktualizovaný"], ["cisla", "len čísla strán"], ["cely", "celý obsah"]] }],
    f(s) { const sh = s.text === "ano" ? 2 : 0; const real = [["1 Úvod", 2], ["2 Druhy", 3 + sh]].concat(s.kap === "ano" ? [["3 Potrava", 5 + sh]] : []).concat([["4 Záver", (s.kap === "ano" ? 6 : 5) + sh]]);
      const shown = s.akt === "cely" ? real : s.akt === "cisla" ? [["1 Úvod", 2], ["2 Druhy", 3 + sh], ["4 Záver", (s.kap === "ano" ? 6 : 5) + sh]] : [["1 Úvod", 2], ["2 Druhy", 3], ["4 Záver", 5]]; const ok = JSON.stringify(shown) === JSON.stringify(real);
      return { html: `<div class="sx-paper"><b>Obsah</b>${shown.map(([t, p]) => `<div style="display:flex"><span>${t}</span><span style="flex:1;border-bottom:1px dotted #999;margin:0 4px 4px"></span><span>${p}</span></div>`).join("")}</div>`, out: [ok ? "ok" : "bad", ok ? "✅ Obsah sedí." : "❌ Obsah nesedí so skutočnosťou."], v: { ok, kap: s.kap, text: s.text } }; },
    d: s => s.ok ? "obsah aktuálny" : "obsah zastaraný",
    g: [G("Pridaj kapitolu aj text a zabezpeč, aby obsah <b>sedel</b>.", s => s.ok && s.kap === "ano" && s.text === "ano", "aktualizovať celý obsah"),
        G("Ukáž, prečo „len čísla strán“ nestačí pri <b>novej kapitole</b>.", s => s.kap === "ano" && !s.ok && s.text === "nie", "nová kapitola + len čísla strán"),
        Q("Ako aktualizuješ obsah?", ["klik do obsahu → Aktualizovať tabuľku (alebo F9)", "napíšem ho znova", "Ctrl + S", "netreba"], "Aktualizovať tabuľku")],
    memo: ["Automatický obsah vzniká zo <b>štýlov nadpisov</b>; po zmenách ho <b>aktualizuj</b>."], vedel: "Pred tlačou alebo exportom do PDF vždy aktualizuj obsah." });

  add("a_sekcie", { name: "Čísla strán a sekcie", ic: "🔢",
    intro: "Seminárka: titulná strana (bez čísla), obsah, potom text. Nastav číslovanie a sleduj, aké čísla budú na stranách.",
    c: [{ k: "tit", t: "one", l: "Titulná strana:", o: [["cislo", "s číslom"], ["bez", "odlišná prvá strana – bez čísla"]] }, { k: "zl", t: "one", l: "Zlom sekcie za obsahom:", o: [["nie", "nie"], ["ano", "áno, text začína od 1"]] }],
    f(s) { const pages = ["titulná", "obsah", "úvod", "kapitola"]; const nums = pages.map((p, i) => { if (i === 0 && s.tit === "bez") return ""; if (s.zl === "ano") return i < 2 ? (i + 1) + "" : (i - 1) + ""; return (i + 1) + ""; });
      return { html: `<div class="sx-pgs">${pages.map((p, i) => `<div class="sx-pg"><b>${p}</b><small>${nums[i] || "—"}</small></div>`).join("")}</div>`, v: { nums: nums.join(",") } }; },
    d: s => `čísla: ${s.nums}`,
    g: [G("Nastav: titulná bez čísla, <b>úvod začína číslom 1</b>.", s => s.nums === ",2,1,2", "odlišná prvá strana + zlom sekcie"),
        Q("Na čo je <b>zlom sekcie</b>?", ["Časti dokumentu môžu mať iné číslovanie, hlavičku či orientáciu", "Na novú stranu", "Na koniec dokumentu", "Na obrázky"], "rôzne nastavenia v jednom dokumente"),
        Q("Čo je <b>zlom strany</b> (Ctrl + Enter)?", ["Ďalší text začne na novej strane", "Vymaže stranu", "Zmení číslovanie", "Vloží obsah"], "nová strana")],
    memo: ["Odlišná prvá strana = titulná bez čísla. <b>Zlom sekcie</b> = nové číslovanie."], vedel: "Ctrl + Enter je oveľa lepší ako veľa prázdnych riadkov – text sa neposunie." });

  /* 7.1 Excel – údaje */
  const VAL = [["1,5", "1,5"], ["1.5", "1.5"], ["3. 4.", "3. 4."], ["'0905", "'0905"], ["=2+3", "=2+3"], ["05", "05"]];
  add("a_typdat", { name: "Čo Excel urobí s údajom", ic: "🔤",
    intro: "Excel podľa toho, čo napíšeš, rozhodne, či je to <b>číslo</b>, <b>text</b>, <b>dátum</b> alebo <b>vzorec</b>. Čísla zarovná vpravo, text vľavo. Napíš údaj do bunky.",
    c: [{ k: "v", t: "one", l: "Píšem:", o: VAL }],
    f(s) { const R = { "1,5": ["číslo", "1,5", "right"], "1.5": ["dátum", "1. máj", "right"], "3. 4.": ["dátum", "3. apr.", "right"], "'0905": ["text", "0905", "left"], "=2+3": ["vzorec", "5", "right"], "05": ["číslo", "5", "right"] }[s.v];
      return { html: `<table class="sx-xl"><tr><th></th><th>A</th></tr><tr><th>1</th><td style="text-align:${R[2]};min-width:120px">${R[1]}</td></tr></table>`, reads: [["typ", R[0], 1]], v: { v: s.v, typ: R[0] } }; },
    d: s => `${esc(s.v)} → ${s.typ}`,
    g: [G("Zapíš <b>telefónne číslo 0905</b> tak, aby sa nestratila nula na začiatku.", s => s.v === "'0905", "apostrof pred číslom → text"),
        G("Ukáž, ako Excel zmení <b>1.5</b> (s bodkou) na dátum.", s => s.v === "1.5", "v slovenskom Exceli je desatinná čiarka"),
        Q("Ako spoznáš, že Excel číslo berie ako <b>text</b>?", ["Je zarovnané vľavo", "Je červené", "Je tučné", "Nedá sa"], "zarovnanie")],
    memo: ["Čísla vpravo, text vľavo. Desatinná <b>čiarka</b>, text vynútiš <b>apostrofom</b>."], vedel: "Vedci premenovali 27 génov, lebo ich Excel stále menil na dátumy (napr. MARCH1)." });

  add("a_vypln", { name: "Úchyt výplne", ic: "↘️",
    intro: "Napíš začiatok a potiahni <b>úchyt výplne</b> (štvorček vpravo dole). Excel pokračuje v rade. Vyber začiatok a sleduj, čo vyplní.",
    c: [{ k: "z", t: "one", l: "Začiatok:", o: [["1", "1"], ["1,2", "1 a 2"], ["2,4", "2 a 4"], ["Po", "Po"], ["jan", "január"]] }, { k: "n", t: "num", l: "Potiahnuť o buniek:", min: 1, max: 6, def: 4, u: "" }],
    f(s) { const D = ["Po", "Ut", "St", "Št", "Pi", "So", "Ne"], M = ["január", "február", "marec", "apríl", "máj", "jún", "júl"]; let L;
      if (s.z === "1") L = Array(s.n + 1).fill(1); else if (s.z === "1,2") L = [...Array(s.n + 2).keys()].map(i => i + 1); else if (s.z === "2,4") L = [...Array(s.n + 2).keys()].map(i => 2 * i + 2); else if (s.z === "Po") L = D.slice(0, s.n + 1); else L = M.slice(0, s.n + 1);
      return { html: `<table class="sx-xl"><tr>${L.map(x => `<td>${x}</td>`).join("")}</tr></table>`, v: { L: L.join(",") } }; },
    d: s => s.L,
    g: [G("Vyplň rad <b>2, 4, 6, 8, 10, 12</b>.", s => s.L === "2,4,6,8,10,12", "začiatok 2 a 4, potiahnuť o 4"),
        G("Vyplň dni <b>Po až Pi</b>.", s => s.L === "Po,Ut,St,Št,Pi", "Po, potiahnuť o 4"),
        Q("Čo vyplní úchyt, keď začneš len jedným číslom 1?", ["samé jednotky (kopíruje)", "1, 2, 3, …", "1, 3, 5, …", "nič"], "jedno číslo sa kopíruje")],
    memo: ["<b>Úchyt výplne</b> pokračuje v rade (dni, mesiace, čísla podľa kroku)."], vedel: "Dvojklik na úchyt výplne vyplní stĺpec až po koniec susedných údajov." });

  /* 7.2 Odkazy a $ */
  add("a_harok", { name: "Odkaz na iný hárok a zošit", ic: "📑",
    intro: "Na hárku <b>Súhrn</b> chceš zobraziť tržbu z hárka <b>Pondelok</b> (bunka B5 = 120 €) a zo zošita <b>Bufet.xlsx</b>. Poskladaj odkaz.",
    c: [{ k: "z", t: "one", l: "Zošit:", o: [["", "tento zošit"], ["[Bufet.xlsx]", "[Bufet.xlsx]"]] }, { k: "h", t: "one", l: "Hárok:", o: [["Pondelok!", "Pondelok!"], ["Pondelok", "Pondelok (bez výkričníka)"], ["Utorok!", "Utorok!"]] }, { k: "b", t: "one", l: "Bunka:", o: [["B5", "B5"], ["C5", "C5"]] }],
    f(s) { const f = `=${s.z}${s.h}${s.b}`, err = !s.h.endsWith("!"); const val = err ? "#NÁZOV?" : s.h === "Pondelok!" && s.b === "B5" ? (s.z ? "95 €" : "120 €") : s.h === "Utorok!" ? "80 €" : "0 €";
      return { html: `<div class="sx-addr">${esc(f)}</div>`, reads: [["výsledok", val, 1, err]], v: { f, val } }; },
    d: s => `${esc(s.f)} → ${s.val}`,
    g: [G("Zobraz tržbu z hárka <b>Pondelok</b> v tomto zošite.", s => s.f === "=Pondelok!B5", "=Pondelok!B5"),
        G("Zobraz tržbu z hárka Pondelok v <b>inom zošite</b> Bufet.xlsx.", s => s.f === "=[Bufet.xlsx]Pondelok!B5", "=[Bufet.xlsx]Pondelok!B5"),
        Q("Čo oddeľuje názov hárka od bunky?", ["výkričník !", "dvojbodka :", "bodka .", "lomka /"], "Hárok!B5")],
    memo: ["Iný hárok: <b>=Hárok!B5</b>, iný zošit: <b>=[Zošit.xlsx]Hárok!B5</b>."], vedel: "Ak má hárok v názve medzeru, píše sa v apostrofoch: ='Pondelok ráno'!B5." });

  add("a_dolar", { name: "Absolútna adresa $", ic: "💲",
    intro: "V C2 je vzorec, ktorý prepočíta cenu v eurách na koruny: cena × kurz (kurz je v bunke F1). Vzorec skopíruješ nadol do C3 a C4. Vyber zápis a sleduj, čo vznikne.",
    c: [{ k: "f", t: "one", l: "Vzorec v C2:", o: [["=B2*F1", "=B2*F1"], ["=B2*$F$1", "=B2*$F$1"], ["=$B$2*$F$1", "=$B$2*$F$1"], ["=B2*F$1", "=B2*F$1"]] }],
    f(s) { const B = [10, 20, 30], kurz = 25; const cp = i => { let f = s.f; f = f.replace(/(\$?)B(\$?)2/, (m, a, b) => b ? m : `${a}B${2 + i}`); f = f.replace(/(\$?)F(\$?)1/, (m, a, b) => b ? m : `${a}F${1 + i}`); return f; };
      const rows = [0, 1, 2].map(i => { const f = cp(i), bRow = +f.match(/B\$?(\d+)/)[1], fRow = +f.match(/F\$?(\d+)/)[1]; const v = (B[bRow - 2] || 0) * (fRow === 1 ? kurz : 0); return [f, v]; });
      const ok = rows.every((r, i) => r[1] === B[i] * kurz);
      return { html: `<table class="sx-xl"><tr><th></th><th>B</th><th>C</th></tr>${rows.map((r, i) => `<tr><th>${i + 2}</th><td>${B[i]} €</td><td title="${r[0]}">${r[0]}<br><b>${r[1]}</b></td></tr>`).join("")}</table>`, out: [ok ? "ok" : "bad", ok ? "✅ Všetky riadky sú správne." : "❌ Po skopírovaní sa posunula adresa, ktorá sa posunúť nemala."], v: { ok, f: s.f } }; },
    d: s => `${s.f} → ${s.ok ? "správne" : "chybne"}`,
    g: [G("Vyber vzorec, ktorý po skopírovaní funguje <b>v každom riadku</b>.", s => s.ok, "=B2*$F$1 (alebo =B2*F$1)"),
        G("Ukáž, čo sa stane bez $.", s => s.f === "=B2*F1" && !s.ok, "=B2*F1 – kurz sa posunie na prázdnu F2"),
        Q("Čo znamená <b>$F$1</b>?", ["Pri kopírovaní sa nemení stĺpec ani riadok", "Bunka je v eurách", "Bunka je zamknutá heslom", "Je to chyba"], "absolútna adresa")],
    memo: ["<b>$</b> ukotví stĺpec alebo riadok: <b>$F$1</b> sa pri kopírovaní nemení. Kláves <b>F4</b>."], vedel: "F4 pri písaní vzorca prepína A1 → $A$1 → A$1 → $A1." });

  /* 7.3 IF a grafy */
  const PTS = [["Ema", 42], ["Filip", 25], ["Gréta", 31], ["Hugo", 50], ["Ivan", 29]];
  add("a_if", { name: "Funkcia IF – prospel?", ic: "❓",
    intro: "Test mal 50 bodov. Poskladaj funkciu <b>=IF(podmienka; ak áno; ak nie)</b> a sleduj výsledky pre všetkých žiakov. Na úspech treba <b>aspoň 30 bodov</b>.",
    c: [{ k: "op", t: "one", l: "Podmienka:", o: [[">=", "B2>=30"], [">", "B2>30"], ["<", "B2<30"]] }, { k: "a", t: "one", l: "Ak áno:", o: [["prospel", "\"prospel\""], ["neprospel", "\"neprospel\""]] }, { k: "n", t: "one", l: "Ak nie:", o: [["neprospel", "\"neprospel\""], ["prospel", "\"prospel\""]] }],
    f(s) { const R = PTS.map(([m, b]) => { const c = s.op === ">=" ? b >= 30 : s.op === ">" ? b > 30 : b < 30; return [m, b, c ? s.a : s.n]; }); const ok = R.every(([m, b, r]) => r === (b >= 30 ? "prospel" : "neprospel"));
      return { html: `<div class="sx-addr">=IF(B2${s.op}30; "${s.a}"; "${s.n}")</div><table class="sx-xl">${R.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td style="color:${r[2] === "prospel" ? "#12805A" : "#C0392B"}">${r[2]}</td></tr>`).join("")}</table>`, out: [ok ? "ok" : "bad", ok ? "✅ Všetky výsledky sú správne." : "❌ Niekto má zlý výsledok."], v: { ok, op: s.op } }; },
    d: s => s.ok ? `správne (${s.op})` : "chybné",
    g: [G("Poskladaj funkciu, ktorá dá <b>všetkým</b> správny výsledok, s podmienkou <b>&gt;=</b>.", s => s.ok && s.op === ">=", "=IF(B2>=30; \"prospel\"; \"neprospel\")"),
        G("Poskladaj správnu funkciu s podmienkou <b>&lt;</b>.", s => s.ok && s.op === "<", "=IF(B2<30; \"neprospel\"; \"prospel\")"),
        Q("Kto by dopadol <b>zle</b>, keby si použil podmienku B2&gt;30?", ["žiak s presne 30 bodmi", "žiak s 50 bodmi", "nikto", "všetci"], "&gt; nezahŕňa 30")],
    memo: ["<b>=IF(podmienka; ak áno; ak nie)</b>, text v úvodzovkách, v SK Exceli bodkočiarka."], vedel: "IF sa dá vnárať: =IF(B2>=45;1;IF(B2>=38;2;…)) vypočíta známku." });

  add("a_grafdata", { name: "Správny výber údajov pre graf", ic: "📊",
    intro: "Z tabuľky tržieb bufetu vytváraš graf. Vyber oblasť údajov a sleduj, či graf má správne popisy a legendu.",
    c: [{ k: "o", t: "one", l: "Označená oblasť:", o: [["A1:C6", "A1:C6 (aj hlavička a dni)"], ["B2:C6", "B2:C6 (len čísla)"], ["A1:C7", "A1:C7 (aj riadok Spolu)"]] }, { k: "g", t: "one", l: "Graf:", o: [["stlp", "stĺpcový"], ["kolac", "koláčový"]] }],
    f(s) { const W = []; if (s.o === "B2:C6") W.push("Os x má čísla 1 – 5 namiesto dní a legenda „Rad 1, Rad 2“."); if (s.o === "A1:C7") W.push("Stĺpec „Spolu“ je obrovský a ostatné sú malé."); if (s.g === "kolac") W.push("Koláčový graf ukáže len jeden rad – bagety a nápoje nepovieš."); const ok = !W.length;
      return { out: [ok ? "ok" : "bad", ok ? "✅ Graf má dni na osi x a legendu Bagety / Nápoje." : W.join(" ")], v: { ok } }; },
    d: s => `${s.o}, ${s.g} → ${s.ok ? "správne" : "chyba"}`,
    g: [G("Vytvor graf so <b>správnymi popismi</b> a legendou.", s => s.ok, "A1:C6, stĺpcový"),
        Q("Prečo označiť aj <b>hlavičku</b> tabuľky?", ["Z nej vznikne legenda a popisy", "Je to krajšie", "Netreba", "Kvôli farbám"], "názvy radov"),
        Q("Prečo nedávať do grafu riadok <b>Spolu</b>?", ["Súčet nie je údaj rovnakého druhu a skreslí mierku", "Excel to nedovolí", "Je to zakázané", "Nevadí"], "iný druh údaju")],
    memo: ["Do grafu označ údaje <b>aj s hlavičkou</b>, bez súčtových riadkov."], vedel: "Alt + F1 vytvorí z označených údajov graf jedným stlačením." });

  /* 7.4 Podmienené formátovanie, triedenie, filter */
  const ZN = [["Ema", 92], ["Filip", 45], ["Gréta", 67], ["Hugo", 100], ["Ivan", 38], ["Jana", 81]];
  add("a_podmienene", { name: "Podmienené formátovanie", ic: "🚦",
    intro: "Výsledky testu v %. Nastav pravidlá farbenia buniek a sleduj, ktoré sa zafarbia.",
    c: [{ k: "r", t: "one", l: "Červená, ak je hodnota:", o: [["50", "menšia ako 50"], ["60", "menšia ako 60"], ["", "nepoužiť"]] }, { k: "g", t: "one", l: "Zelená, ak je hodnota:", o: [["90", "aspoň 90"], ["80", "aspoň 80"], ["", "nepoužiť"]] }],
    f(s) { const C = v => s.r && v < +s.r ? "#FBE3E0" : s.g && v >= +s.g ? "#DDF3EA" : "#fff"; const red = ZN.filter(x => s.r && x[1] < +s.r).length, green = ZN.filter(x => s.g && x[1] >= +s.g).length;
      return { html: `<table class="sx-xl">${ZN.map(([m, v]) => `<tr><td>${m}</td><td style="background:${C(v)}">${v} %</td></tr>`).join("")}</table>`, reads: [["červených", red], ["zelených", green]], v: { red, green } }; },
    d: s => `červené ${s.red}, zelené ${s.green}`,
    g: [G("Zafarbi <b>neúspešných</b> (pod 50 %) načerveno a <b>výborných</b> (aspoň 90 %) nazeleno.", s => s.red === 2 && s.green === 2, "menšie ako 50 a aspoň 90"),
        G("Zafarbi nazeleno <b>3</b> najlepších.", s => s.green === 3, "aspoň 80"),
        Q("Čo sa stane s farbou, keď sa hodnota v bunke zmení?", ["Farba sa zmení sama podľa pravidla", "Ostane stará", "Zmizne tabuľka", "Excel spadne"], "pravidlo platí stále")],
    memo: ["<b>Podmienené formátovanie</b> farbí bunky podľa pravidiel automaticky."], vedel: "Farebné škály a dátové pruhy dokážu z tabuľky urobiť graf priamo v bunkách." });

  const TAB = [["Ema", "I.A", 92], ["Filip", "I.B", 45], ["Gréta", "I.A", 67], ["Hugo", "I.B", 100], ["Ivan", "I.A", 38], ["Jana", "I.B", 81]];
  add("a_filter", { name: "Triedenie a filter", ic: "🔽",
    intro: "Nastav <b>filter</b> (ktoré riadky ukázať) a <b>triedenie</b> (v akom poradí).",
    c: [{ k: "tr", t: "one", l: "Filter – trieda:", o: [["", "všetky"], ["I.A", "I.A"], ["I.B", "I.B"]] }, { k: "min", t: "one", l: "Filter – výsledok:", o: [["0", "všetky"], ["50", "aspoň 50 %"]] }, { k: "sort", t: "one", l: "Triediť:", o: [["", "netriediť"], ["desc", "výsledok zostupne"], ["az", "meno A → Z"]] }],
    f(s) { let L = TAB.filter(r => (!s.tr || r[1] === s.tr) && r[2] >= +s.min); if (s.sort === "desc") L = L.slice().sort((a, b) => b[2] - a[2]); if (s.sort === "az") L = L.slice().sort((a, b) => a[0].localeCompare(b[0], "sk"));
      return { html: `<table class="sx-xl"><tr><th>Meno ▾</th><th>Trieda ▾</th><th>% ▾</th></tr>${L.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>`, v: { L: L.map(r => r[0]).join(",") } }; },
    d: s => s.L || "nič",
    g: [G("Ukáž len žiakov <b>I.B</b>, ktorí <b>uspeli</b> (aspoň 50 %), od najlepšieho.", s => s.L === "Hugo,Jana", "filter I.B, aspoň 50 %, zostupne"),
        G("Ukáž všetkých žiakov <b>I.A</b> abecedne.", s => s.L === "Ema,Gréta,Ivan", "filter I.A, A → Z"),
        Q("Čo sa stane so skrytými riadkami pri filtri?", ["Ostanú v tabuľke, len nie sú vidieť", "Vymažú sa", "Presunú sa na nový hárok", "Zmenia farbu"], "len skrytie")],
    memo: ["<b>Filter</b> skryje riadky, ktoré nespĺňajú podmienku, <b>triedenie</b> mení poradie."], vedel: "Pri triedení musí byť označená celá tabuľka, inak sa riadky „rozsypú“." });

  /* 8.1 Hromadná korešpondencia */
  const PR = [["Jana", "Nová", "I.A", "ž"], ["Peter", "Malý", "", "m"], ["Eva", "Kráľová", "I.B", "ž"]];
  add("a_korespondencia", { name: "Hromadná korešpondencia", ic: "✉️",
    intro: "Z jednej šablóny a tabuľky príjemcov vzniknú listy pre všetkých. Vlož do šablóny <b>polia</b> a sleduj vygenerované listy.",
    c: [{ k: "p", t: "multi", l: "Polia v šablóne:", o: [["meno", "«Meno»"], ["priez", "«Priezvisko»"], ["trieda", "«Trieda»"]] }, { k: "osl", t: "one", l: "Oslovenie:", o: [["milí", "„Milý/á“ pre všetkých"], ["pravidlo", "pravidlo: ak Pohlavie = ž → Milá, inak Milý"]] }],
    f(s) { const L = PR.map(([m, p, t, g]) => `${s.osl === "pravidlo" ? (g === "ž" ? "Milá" : "Milý") : "Milý/á"} ${has(s.p, "meno") ? m : ""} ${has(s.p, "priez") ? p : ""}${has(s.p, "trieda") ? ", " + (t || "<span style='color:#C0392B'>[prázdne]</span>") : ""},<br>pozývame ťa na Deň otvorených dverí.`);
      return { html: `<div class="sx-pgs">${L.map(x => `<div class="sx-pg" style="aspect-ratio:auto;text-align:left">${x}</div>`).join("")}</div>`, reads: [["vygenerovaných listov", L.length]], v: { p: s.p.slice().sort().join(","), osl: s.osl, tr: has(s.p, "trieda") } }; },
    d: s => `polia ${s.p || "žiadne"}, ${s.osl}`,
    g: [G("Vytvor listy s menom aj priezviskom a <b>správnym oslovením</b> podľa pohlavia.", s => s.p === "meno,priez" && s.osl === "pravidlo", "«Meno» «Priezvisko» + pravidlo"),
        G("Ukáž, čo sa stane, keď v tabuľke <b>chýba</b> údaj (trieda u Petra).", s => s.tr, "vlož pole «Trieda»"),
        Q("Čo je <b>zdroj údajov</b> hromadnej korešpondencie?", ["tabuľka s príjemcami (Excel, zoznam)", "šablóna listu", "tlačiareň", "e-mail"], "zoznam príjemcov")],
    memo: ["Hromadná korešpondencia = <b>šablóna</b> s poliami + <b>zdroj údajov</b> → veľa listov."], vedel: "Rovnako sa vyrábajú diplomy, menovky aj obálky." });

  add("a_diplomy", { name: "Diplomy pre víťazov", ic: "🏆",
    intro: "Z tabuľky súťažiacich generuješ diplomy. Nastav filter príjemcov a typ výstupu.",
    c: [{ k: "f", t: "one", l: "Príjemcovia:", o: [["vsetci", "všetci (40)"], ["top3", "len miesta 1 – 3"]] }, { k: "out", t: "one", l: "Výstup:", o: [["tlac", "priamo na tlačiareň"], ["doc", "nový dokument (najprv skontrolujem)"], ["mail", "e-mailom"]] }],
    f(s) { const n = s.f === "top3" ? 3 : 40; return { reads: [["diplomov", n, 1]], out: s.out === "tlac" ? ["warn", "⚠️ Bez kontroly – ak je chyba, vytlačíš ju " + n + "-krát."] : s.out === "mail" ? ["warn", "Diplom sa hodí skôr vytlačiť a podpísať."] : ["ok", "✅ Najprv kontrola, potom tlač."], v: { n, out: s.out } }; },
    d: s => `${s.n} diplomov, ${s.out}`,
    g: [G("Priprav diplomy len pre <b>prvých troch</b> a najprv ich <b>skontroluj</b>.", s => s.n === 3 && s.out === "doc", "filter top 3 + nový dokument"),
        Q("Prečo výstup najprv do nového dokumentu?", ["Skontrolujem chyby pred tlačou", "Je to rýchlejšie", "Šetrí to atrament", "Netreba"], "kontrola"),
        Q("Kde sa filtruje zoznam príjemcov?", ["Korešpondencia → Upraviť zoznam príjemcov", "Domov → Písmo", "Súbor → Uložiť", "Zobraziť → Lupa"], "zoznam príjemcov")],
    memo: ["Príjemcov môžeš <b>filtrovať</b>, výstup najprv do <b>nového dokumentu</b>."], vedel: "Hromadná korešpondencia existuje vo Worde už od 80. rokov." });

  /* 9.1 Kriminalita, malvér */
  const SY = [["y1", "súbory majú príponu .locked a objavila sa výzva na zaplatenie"], ["y2", "prehliadač ukazuje reklamy aj tam, kde predtým neboli"], ["y3", "kamarátom odchádzajú z tvojho účtu správy, ktoré si nepísal"], ["y4", "program „zadarmo“ potajomky odosiela, čo píšeš na klávesnici"]];
  add("a_malver", { name: "Diagnóza: aký je to malvér?", ic: "🦠",
    intro: "Podľa príznakov urči druh škodlivého softvéru.",
    c: [{ k: "m", t: "each", l: "Príznak → malvér:", i: SY, o: [["ransom", "ransomvér"], ["adware", "adware"], ["cerv", "červ / ukradnutý účet"], ["spy", "spyware / keylogger"]] }],
    f(s) { const A = { y1: "ransom", y2: "adware", y3: "cerv", y4: "spy" }, n = SY.filter(([k]) => s.m[k] === A[k]).length; return { html: meter("Správne diagnózy", n * 25), v: { n } }; },
    d: s => `správne ${s.n} zo 4`,
    g: [G("Urči <b>všetky 4</b> druhy malvéru.", s => s.n === 4, "ransomvér, adware, červ, spyware"),
        Q("Čo je <b>trójsky kôň</b>?", ["Škodlivý program, ktorý sa tvári ako užitočný", "Vírus v hre", "Hardvérová chyba", "Antivírus"], "maskovaný malvér"),
        Q("Je šírenie malvéru trestný čin?", ["Áno, Trestný zákon ho postihuje", "Nie", "Len v USA", "Len ak je drahý"], "počítačová kriminalita")],
    memo: ["Malvér: <b>vírus, červ, trójsky kôň, ransomvér, spyware, adware</b>."], vedel: "Ransomvér WannaCry v roku 2017 napadol 200 000 počítačov v 150 krajinách." });

  add("a_ransom", { name: "Útok ransomvéru na školu", ic: "🔒",
    intro: "Ransomvér zašifroval školský server. Útočník chce výkupné. Rozhodni, ako je škola pripravená a čo urobí.",
    c: [{ k: "z", t: "one", l: "Záloha:", o: [["ziadna", "žiadna"], ["sieť", "na disku v tej istej sieti"], ["offline", "offline / mimo siete"]] }, { k: "r", t: "one", l: "Rozhodnutie:", o: [["platit", "zaplatiť výkupné"], ["nahlasit", "odpojiť, nahlásiť polícii, obnoviť zo zálohy"]] }],
    f(s) { let r; if (s.r === "platit") r = ["bad", "💸 Zaplatené – ale niet záruky, že útočník súbory odšifruje. Peniaze financujú ďalšie útoky."]; else if (s.z === "offline") r = ["ok", "✅ Server je obnovený zo zálohy, útok je nahlásený."]; else if (s.z === "sieť") r = ["bad", "❌ Záloha v sieti je tiež zašifrovaná."]; else r = ["bad", "❌ Bez zálohy sú údaje stratené."];
      return { out: r, v: { ok: r[0] === "ok" } }; },
    d: s => s.ok ? "obnovené zo zálohy" : "údaje stratené / výkupné",
    g: [G("Priprav školu tak, aby útok prežila <b>bez zaplatenia</b>.", s => s.ok, "offline záloha + nahlásiť a obnoviť"),
        Q("Prečo nemá byť záloha stále pripojená v sieti?", ["Ransomvér by zašifroval aj ju", "Je pomalá", "Zaberá miesto", "Nevadí to"], "izolácia zálohy"),
        Q("Odporúča polícia platiť výkupné?", ["Nie", "Áno", "Len malé sumy", "Len firmám"], "nie")],
    memo: ["Proti ransomvéru: <b>offline záloha</b>, aktualizácie, opatrnosť. <b>Neplatiť</b>, nahlásiť."], vedel: "Na Slovensku hlási kybernetické incidenty Národný bezpečnostný úrad (NBÚ, SK-CERT)." });

  /* 9.2 Ochrana IKT */
  add("a_vrstvy", { name: "Vrstvy ochrany", ic: "🧅",
    intro: "Žiadna ochrana nie je dokonalá, preto sa kombinujú <b>vrstvy</b>. Zapni ochrany a sleduj, proti koľkým útokom si chránený.",
    c: [{ k: "p", t: "multi", l: "Ochrany:", o: [["fw", "🧱 firewall"], ["av", "🛡️ antivírus"], ["upd", "🔄 aktualizácie"], ["fa", "📱 2FA"], ["bak", "💾 záloha"], ["skol", "🧠 opatrnosť (školenie)"]] }],
    f(s) { const AT = [["phishing", ["fa", "skol"]], ["vírus v prílohe", ["av", "skol"]], ["útok cez sieť", ["fw", "upd"]], ["zero-day chyba", ["upd", "bak"]], ["ransomvér", ["bak", "av"]]]; const R = AT.map(([t, need]) => [t, need.some(x => has(s.p, x)), need.every(x => has(s.p, x))]);
      const full = R.filter(r => r[2]).length; return { html: cards(R.map(([t, a, b]) => ({ e: b ? "🛡️" : a ? "⚠️" : "❌", t, s: b ? "dvojitá ochrana" : a ? "jedna vrstva" : "bez ochrany", c: b ? "ok" : "" }))), reads: [["útokov s dvojitou ochranou", full + " / 5", 1]], v: { full, n: s.p.length } }; },
    d: s => `${s.n} vrstiev, dvojitá ochrana ${s.full}/5`,
    g: [G("Dosiahni <b>dvojitú ochranu</b> proti všetkým 5 útokom.", s => s.full === 5, "všetkých 6 vrstiev"),
        G("S <b>najviac 3</b> ochranami dosiahni dvojitú ochranu aspoň proti <b>2</b> útokom.", s => s.n <= 3 && s.full >= 2, "aktualizácie, záloha a antivírus (zero-day aj ransomvér)"),
        Q("Prečo kombinovať viac vrstiev?", ["Keď jedna zlyhá, zachytí útok ďalšia", "Je to lacnejšie", "Počítač je rýchlejší", "Netreba"], "obrana do hĺbky")],
    memo: ["Bezpečnosť = <b>vrstvy</b>: technika (firewall, AV, aktualizácie, 2FA, záloha) + <b>človek</b>."], vedel: "Model sa volá švajčiarsky syr: každý plátok má diery, ale cez viac plátkov neprejde nič." });

  add("a_wifi", { name: "Verejná Wi-Fi", ic: "📶",
    intro: "Si v kaviarni na otvorenej Wi-Fi bez hesla. Nastav, čo robíš a ako sa chrániš, a sleduj, čo môže vidieť útočník v tej istej sieti.",
    c: [{ k: "w", t: "one", l: "Sieť:", o: [["kavia", "„Kaviaren_Free“ (bez hesla)"], ["falosna", "„Kaviaren_Free_5G“ (neznáma)"], ["mobil", "mobilné dáta"]] }, { k: "c", t: "one", l: "Robím:", o: [["banka", "prihlasujem sa do banky"], ["video", "pozerám video"]] }, { k: "p", t: "multi", l: "Ochrana:", o: [["https", "len stránky s 🔒 https"], ["vpn", "VPN"], ["zdiel", "vypnuté zdieľanie súborov"]] }],
    f(s) { let r = s.w === "mobil" ? 5 : s.w === "falosna" ? 80 : 50; if (s.c === "banka") r += 20; if (has(s.p, "https")) r -= 25; if (has(s.p, "vpn")) r -= 30; if (has(s.p, "zdiel")) r -= 10; r = pct(r);
      return { html: meter("Riziko", r, 1), v: { r, w: s.w, c: s.c } }; },
    d: s => `${s.w}, ${s.c}, riziko ${s.r} %`,
    g: [G("Prihlás sa do banky na <b>kaviarenskej</b> Wi-Fi s rizikom <b>do 10 %</b>.", s => s.w === "kavia" && s.c === "banka" && s.r <= 10, "https + VPN + vypnuté zdieľanie"),
        Q("Prečo je nebezpečná sieť „Kaviaren_Free_5G“?", ["Útočník môže vytvoriť falošnú sieť s podobným menom", "Je pomalá", "5G je škodlivé", "Nie je"], "falošný prístupový bod"),
        Q("Čo robí <b>VPN</b>?", ["Šifruje celé spojenie, takže ho v sieti nikto neprečíta", "Zrýchli Wi-Fi", "Je antivírus", "Vypne internet"], "šifrovaný tunel")],
    memo: ["Na verejnej Wi-Fi: len <b>https</b>, ideálne <b>VPN</b>, citlivé veci radšej cez <b>mobilné dáta</b>."], vedel: "Útok, keď útočník odpočúva komunikáciu medzi tebou a stránkou, sa volá man-in-the-middle." });

  /* 9.3 Licencie, open source */
  add("a_opensrc", { name: "Smiem použiť open-source kód?", ic: "🧩",
    intro: "Programuješ aplikáciu a chceš použiť knižnicu z internetu. Nastav licenciu knižnice a čo urobíš so svojím programom.",
    c: [{ k: "l", t: "one", l: "Licencia knižnice:", o: [["mit", "MIT"], ["gpl", "GPL"], ["none", "žiadna licencia uvedená"]] }, { k: "app", t: "one", l: "Moja aplikácia:", o: [["closed", "predávam ju, kód nezverejním"], ["open", "zverejním aj svoj kód"]] }, { k: "uv", t: "one", l: "Uvediem licenciu a autora:", o: [["ano", "áno"], ["nie", "nie"]] }],
    f(s) { let ok, w; if (s.l === "none") { ok = false; w = "Bez licencie platí plné autorské právo – použiť nesmieš."; } else if (s.uv === "nie") { ok = false; w = "Aj MIT aj GPL vyžadujú zachovať informáciu o licencii a autorovi."; } else if (s.l === "gpl" && s.app === "closed") { ok = false; w = "GPL vyžaduje, aby aj tvoj program bol pod GPL so zverejneným kódom."; } else { ok = true; w = "Licencia to dovoľuje."; }
      return { out: [ok ? "ok" : "bad", (ok ? "✅ " : "⛔ ") + w], v: { ok, l: s.l, app: s.app } }; },
    d: s => `${s.l}, ${s.app} → ${s.ok ? "smie" : "nesmie"}`,
    g: [G("Použi knižnicu v <b>predávanej</b> aplikácii so zatvoreným kódom legálne.", s => s.ok && s.app === "closed", "MIT + uviesť licenciu"),
        G("Ukáž, prečo <b>GPL</b> nejde do zatvorenej aplikácie.", s => s.l === "gpl" && s.app === "closed" && !s.ok, "GPL + zatvorený kód"),
        Q("Čo znamená <b>open source</b>?", ["Zdrojový kód je verejný a licencia dovoľuje ho používať a upravovať", "Program je vždy zadarmo bez pravidiel", "Program je pirátsky", "Program nemá autora"], "otvorený kód s licenciou")],
    memo: ["<b>MIT</b> – voľná, stačí uviesť licenciu; <b>GPL</b> – odvodené dielo musí byť tiež GPL."], vedel: "Linux je pod licenciou GPL, React pod MIT." });

  add("a_cenasw", { name: "Koľko stojí softvér pre triedu", ic: "💰",
    intro: "Trieda má <b>20 počítačov</b>. Porovnaj cenu softvéru na <b>4 roky</b>.",
    c: [{ k: "t", t: "one", l: "Model:", o: [["predpl", "predplatné 7 €/PC mesačne"], ["jedno", "jednorazová licencia 250 €/PC"], ["edu", "školská licencia 1 €/PC mesačne"], ["open", "open source alternatíva (0 €)"]] }, { k: "r", t: "num", l: "Roky:", min: 1, max: 6, def: 4, u: "" }],
    f(s) { const c = { predpl: 7 * 12 * s.r, jedno: 250, edu: 12 * s.r, open: 0 }[s.t] * 20; return { reads: [["cena spolu", nf(c) + " €", 1]], v: { c, t: s.t, r: s.r } }; },
    d: s => `${s.t} na ${s.r} r. → ${nf(s.c)} €`,
    g: [G("Nájdi, kedy je <b>jednorazová</b> licencia lacnejšia ako bežné predplatné – nastav <b>3 roky</b> a predplatné.", s => s.t === "predpl" && s.r === 3, "predplatné 3 roky = 5 040 € > 5 000 € jednorazovo"),
        Q("Aká je nevýhoda jednorazovej licencie?", ["Po čase nedostane nové verzie a skončí jej podpora", "Je drahšia každý mesiac", "Nedá sa nainštalovať", "Žiadna"], "zastaranie"),
        Q("Čo je <b>pirátstvo</b>?", ["Používanie alebo šírenie softvéru bez platnej licencie", "Open source", "Predplatné", "Školská licencia"], "nelegálne kópie")],
    memo: ["Modely: <b>predplatné</b>, <b>jednorazová</b> licencia, <b>školská</b>, <b>open source</b>."], vedel: "Školy na Slovensku majú vďaka licencii ministerstva Microsoft 365 pre žiakov zdarma." });

  const css = `.sx-timeline{display:flex;height:40px;border-radius:8px;overflow:hidden;background:#E3E8F0;margin:6px 0}.sx-timeline span{display:flex;align-items:center;justify-content:center;font-size:12px;color:#fff;background:#2F5BEA;border-right:2px solid #fff;overflow:hidden;white-space:nowrap}.sx-timeline span:nth-child(2n){background:#6A3FD0}`;
  const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
/* ===== SIMULÁTORY – 2. ROČNÍK ===== */
(function () {
  "use strict";
  const { mk, meter, cards, has } = SIMDU.P, { esc, nf } = SIMDU.H, G = SIMDU.G, Q = SIMDU.Q;
  const add = (k, s) => { SIMDU.SIMS[k] = mk(s); };
  const pct = x => Math.max(0, Math.min(100, Math.round(x)));

  /* 1.3 Základná doska, BIOS/UEFI */
  add("b_uefi", { name: "Nastavenia UEFI", ic: "🧾",
    intro: "Chceš spustiť počítač z <b>USB kľúča s Linuxom</b>. V UEFI (BIOS-e) nastav poradie zavádzania a ďalšie voľby a sleduj, čo sa stane po reštarte.",
    c: [{ k: "boot", t: "one", l: "1. zavádzacie zariadenie:", o: [["ssd", "SSD s Windows"], ["usb", "USB kľúč"], ["net", "sieť (PXE)"]] }, { k: "sb", t: "one", l: "Secure Boot:", o: [["zap", "zapnutý"], ["vyp", "vypnutý"]] }, { k: "usb", t: "one", l: "USB kľúč s Linuxom:", o: [["podp", "podpísaný (Ubuntu)"], ["nepodp", "nepodpísaný (domáca zostava)"]] }, { k: "pw", t: "one", l: "Heslo do UEFI:", o: [["nie", "nie"], ["ano", "áno"]] }],
    f(s) { let r; if (s.boot === "ssd") r = ["warn", "Spustil sa Windows – USB sa ani neskúsilo."]; else if (s.boot === "net") r = ["warn", "Počítač hľadá systém v sieti a nenašiel ho."]; else if (s.sb === "zap" && s.usb === "nepodp") r = ["bad", "⛔ Secure Boot zablokoval nepodpísaný zavádzač."]; else r = ["ok", "🐧 Spustil sa Linux z USB."];
      return { out: r, reads: [["zmeniť UEFI môže", s.pw === "ano" ? "len ten, kto pozná heslo" : "ktokoľvek pri počítači"]], v: { ok: r[0] === "ok", sb: s.sb, pw: s.pw } }; },
    d: s => `${s.ok ? "Linux z USB beží" : "nespustilo sa z USB"}, Secure Boot ${s.sb}`,
    g: [G("Spusti <b>Ubuntu</b> z USB a nechaj <b>Secure Boot zapnutý</b>.", s => s.ok && s.sb === "zap", "USB prvé, Secure Boot zapnutý, podpísaný Ubuntu"),
        G("Ochráň školský počítač tak, aby žiaci nemohli zmeniť nastavenia UEFI.", s => s.pw === "ano", "heslo do UEFI"),
        Q("Čo robí <b>Secure Boot</b>?", ["Dovolí spustiť len zavádzače s dôveryhodným podpisom", "Zrýchli štart", "Šifruje disk", "Zapne antivírus"], "ochrana pred bootkitmi")],
    memo: ["<b>UEFI</b> (nástupca BIOS-u): poradie zavádzania, <b>Secure Boot</b>, heslo."], vedel: "Do UEFI sa dostaneš pri štarte klávesom F2, Del alebo F10 – podľa výrobcu." });

  add("b_kompat", { name: "Pasujú súčiastky k doske?", ic: "🧩",
    intro: "Skladáš počítač. Doska má <b>pätica AM5</b> a sloty pre <b>DDR5</b>. Vyber súčiastky a sleduj kompatibilitu.",
    c: [{ k: "cpu", t: "one", l: "Procesor:", o: [["am5", "AMD Ryzen 7 (AM5)"], ["lga", "Intel Core i5 (LGA1700)"]] }, { k: "ram", t: "one", l: "RAM:", o: [["ddr5", "DDR5 2 × 16 GB"], ["ddr4", "DDR4 2 × 16 GB"]] }, { k: "zdroj", t: "one", l: "Zdroj:", o: [["300", "300 W"], ["750", "750 W"]] }, { k: "gpu", t: "one", l: "Grafika:", o: [["rtx", "výkonná karta (300 W)"], ["int", "bez grafiky – integrovaná"]] }],
    f(s) { const E = []; if (s.cpu !== "am5") E.push("Procesor nepasuje do pätice AM5."); if (s.ram !== "ddr5") E.push("DDR4 sa do slotu DDR5 nedá zasunúť (iný výrez)."); const need = 120 + (s.gpu === "rtx" ? 300 : 0) + 80; if (+s.zdroj < need) E.push(`Zdroj nestačí – treba aspoň ${need} W.`);
      return { html: cards([{ e: s.cpu === "am5" ? "✅" : "❌", t: "procesor" }, { e: s.ram === "ddr5" ? "✅" : "❌", t: "RAM" }, { e: +s.zdroj >= need ? "✅" : "❌", t: "zdroj", s: "spotreba ~" + need + " W" }]), out: E.length ? ["bad", E.join(" ")] : ["ok", "✅ Všetko je kompatibilné."], v: { ok: !E.length, gpu: s.gpu, z: s.zdroj } }; },
    d: s => s.ok ? `kompatibilné (${s.gpu}, ${s.z} W)` : "nekompatibilné",
    g: [G("Zostav kompatibilný počítač s <b>výkonnou grafickou kartou</b>.", s => s.ok && s.gpu === "rtx", "AM5, DDR5, 750 W"),
        G("Zostav kompatibilný kancelársky počítač s <b>najslabším</b> zdrojom.", s => s.ok && s.z === "300", "AM5, DDR5, integrovaná grafika, 300 W"),
        Q("Čo je <b>pätica</b> (socket)?", ["Miesto na doske, kam sa vkladá procesor", "Slot na RAM", "Konektor zdroja", "Port USB"], "lôžko procesora")],
    memo: ["Kompatibilita: <b>pätica</b> procesora, typ <b>RAM</b> (DDR4/DDR5), výkon <b>zdroja</b>."], vedel: "Pätica AM4 od AMD vydržala na trhu rekordných 6 rokov." });

  /* 1.4 Pamäte a procesor */
  const MEM = [["reg", "registre", .3, "0,001 kB"], ["l1", "cache L1", 1, "64 kB"], ["l3", "cache L3", 10, "32 MB"], ["ram", "RAM", 100, "16 GB"], ["ssd", "SSD", 100000, "1 TB"], ["hdd", "HDD", 10000000, "4 TB"]];
  add("b_hierarchia", { name: "Hierarchia pamätí", ic: "🏔️",
    intro: "Čím je pamäť <b>bližšie k procesoru</b>, tým je rýchlejšia, ale menšia a drahšia. Vyber, kde procesor našiel údaje, a sleduj čas prístupu prepočítaný na „ľudský“ čas (1 ns = 1 s).",
    c: [{ k: "m", t: "one", l: "Údaj sa našiel v:", o: MEM.map(x => [x[0], x[1]]) }],
    f(s) { const m = MEM.find(x => x[0] === s.m), ns = m[2]; const hum = ns < 60 ? nf(ns, ns < 1 ? 1 : 0) + " s" : ns < 3600 ? nf(ns / 60) + " min" : ns < 86400 ? nf(ns / 3600) + " h" : ns < 31536000 ? nf(ns / 86400) + " dní" : nf(ns / 31536000, 1) + " roka";
      return { html: `<div class="sx-pyr">${MEM.map(x => `<div class="${x[0] === s.m ? "on" : ""}" style="width:${30 + MEM.indexOf(x) * 13}%">${x[1]} · ${x[3]}</div>`).join("")}</div>`, reads: [["prístup", nf(ns, ns < 1 ? 1 : 0) + " ns", 1], ["„ľudsky“", hum]], v: { m: s.m } }; },
    d: s => s.m,
    g: [G("Nájdi pamäť, ktorá by v „ľudskom“ čase trvala <b>asi 1 minútu a 40 sekúnd</b>.", s => s.m === "ram", "RAM – 100 ns"),
        G("Nájdi pamäť, pri ktorej by sa na údaj čakalo <b>vyše 3 mesiacov</b>.", s => s.m === "hdd", "HDD – 10 ms"),
        Q("Na čo je <b>cache</b>?", ["Uchováva často používané údaje blízko procesora", "Zálohuje disk", "Je to druh RAM disku na fotky", "Chladí procesor"], "rýchla vyrovnávacia pamäť")],
    memo: ["Hierarchia: <b>registre → cache → RAM → SSD → HDD</b> (rýchlejšie a menšie hore)."], vedel: "Kým HDD nájde jeden údaj, procesor stihne desiatky miliónov operácií." });

  add("b_hrdlo", { name: "Úzke hrdlo počítača", ic: "🍾",
    intro: "Výkon určuje <b>najslabší článok</b>. Nastav procesor, grafiku a RAM a hru. Sleduj, čo brzdí FPS.",
    c: [{ k: "cpu", t: "one", l: "Procesor:", o: [["1", "slabý"], ["2", "stredný"], ["3", "silný"]] }, { k: "gpu", t: "one", l: "Grafika:", o: [["1", "slabá"], ["2", "stredná"], ["3", "silná"]] }, { k: "ram", t: "one", l: "RAM:", o: [["8", "8 GB"], ["16", "16 GB"], ["32", "32 GB"]] }],
    f(s) { const c = { 1: 60, 2: 120, 3: 200 }[s.cpu], g = { 1: 45, 2: 110, 3: 240 }[s.gpu], r = { 8: 70, 16: 220, 32: 230 }[s.ram]; const fps = Math.min(c, g, r), lim = fps === c ? "procesor" : fps === g ? "grafika" : "RAM";
      return { html: meter("procesor", c / 2.4) + meter("grafika", g / 2.4) + meter("RAM", r / 2.4), reads: [["FPS", fps, 1], ["brzdí", lim]], v: { fps, lim, sc: +s.cpu + +s.gpu + (s.ram === "32" ? 3 : s.ram === "16" ? 2 : 1) } }; },
    d: s => `${s.fps} FPS, brzdí ${s.lim}`,
    g: [G("Dosiahni <b>aspoň 200 FPS</b>.", s => s.fps >= 200, "silný procesor, silná grafika, 16 alebo 32 GB"),
        G("Silná grafika, 16 GB RAM, ale FPS brzdí <b>procesor</b> – ukáž to.", s => s.lim === "procesor" && s.fps <= 120, "slabý alebo stredný procesor"),
        Q("Čo je <b>úzke hrdlo</b>?", ["Súčiastka, ktorá obmedzuje výkon celého počítača", "Kábel", "Chladič", "Zdroj"], "najslabší článok")],
    memo: ["Výkon určuje <b>úzke hrdlo</b> – najslabšia súčiastka pre danú úlohu."], vedel: "Pri hrách v 4K je úzkym hrdlom takmer vždy grafika, pri nízkom rozlíšení procesor." });

  /* 1.5 Disk, karty */
  add("b_fragment", { name: "Fragmentácia disku", ic: "🧱",
    intro: "Na HDD sa súbor môže rozdeliť na kúsky rozhádzané po platni – <b>fragmentácia</b>. Hlavička musí skákať a čítanie je pomalé. Vyber disk a akciu.",
    c: [{ k: "d", t: "one", l: "Disk:", o: [["hdd", "HDD"], ["ssd", "SSD"]] }, { k: "fr", t: "num", l: "Kúskov súboru:", min: 1, max: 20, def: 12, u: "" }, { k: "a", t: "one", l: "Akcia:", o: [["nic", "nič"], ["defrag", "defragmentácia"], ["trim", "optimalizácia TRIM"]] }],
    f(s) { let fr = s.fr; if (s.d === "hdd" && s.a === "defrag") fr = 1; const t = s.d === "hdd" ? 80 + fr * 12 : 8; const wear = s.d === "ssd" && s.a === "defrag";
      return { html: `<div class="sx-lab-grid">${[...Array(24).keys()].map(i => `<span style="font-size:18px">${i % Math.max(1, Math.floor(24 / fr)) === 0 && i / Math.max(1, Math.floor(24 / fr)) < fr ? "🟦" : "⬜"}</span>`).join("")}</div>`, reads: [["čítanie súboru", t + " ms", 1]], out: wear ? ["bad", "⚠️ SSD sa defragmentovať nemá – zbytočne sa opotrebúva."] : s.d === "ssd" && s.a === "trim" ? ["ok", "✅ TRIM je pre SSD správna údržba."] : null, v: { t, wear, d: s.d, a: s.a } }; },
    d: s => `${s.d}, ${s.a} → ${s.t} ms`,
    g: [G("Zrýchli čítanie rozkúskovaného súboru na <b>HDD</b> na minimum.", s => s.d === "hdd" && s.a === "defrag", "defragmentácia"),
        G("Nastav správnu údržbu pre <b>SSD</b>.", s => s.d === "ssd" && s.a === "trim", "TRIM, nie defragmentácia"),
        Q("Prečo fragmentácia nevadí SSD?", ["Nemá pohyblivú hlavičku – každé miesto číta rovnako rýchlo", "SSD sa nefragmentuje", "SSD je väčšie", "Vadí"], "náhodný prístup")],
    memo: ["<b>HDD</b>: defragmentácia pomáha. <b>SSD</b>: nedefragmentovať, stačí TRIM."], vedel: "Windows to robí sám: Optimalizovať jednotky pozná, či je disk HDD alebo SSD." });

  add("b_karta", { name: "Pamäťová karta do kamery", ic: "💳",
    intro: "Akčná kamera nahráva <b>4K video rýchlosťou 100 Mbit/s</b>. Vyber kartu podľa <b>triedy rýchlosti</b> a kapacity.",
    c: [{ k: "tr", t: "one", l: "Trieda:", o: [["c10", "Class 10 (10 MB/s)"], ["u3", "U3 / V30 (30 MB/s)"], ["v60", "V60 (60 MB/s)"]] }, { k: "kap", t: "one", l: "Kapacita:", o: [["32", "32 GB"], ["128", "128 GB"]] }],
    f(s) { const need = 100 / 8, sp = { c10: 10, u3: 30, v60: 60 }[s.tr], ok = sp >= need, min = Math.round(+s.kap * 1024 * 8 / 100 / 60);
      return { reads: [["potrebná rýchlosť", nf(need, 1) + " MB/s"], ["záznam sa zmestí", min + " min", 1]], out: ok ? ["ok", "✅ Kamera nahráva bez výpadkov."] : ["bad", "❌ Karta je pomalá – nahrávanie sa zastaví."], v: { ok, min, tr: s.tr } }; },
    d: s => `${s.tr}, ${s.min} min → ${s.ok ? "OK" : "pomalá"}`,
    g: [G("Vyber <b>najlacnejšiu dostatočne rýchlu</b> kartu na aspoň <b>2 hodiny</b> záznamu.", s => s.ok && s.tr === "u3" && s.min >= 120, "U3/V30, 128 GB"),
        Q("Čo znamená <b>V30</b>?", ["Zaručená rýchlosť zápisu videa aspoň 30 MB/s", "Kapacita 30 GB", "30 rokov záruky", "Verzia 30"], "minimálny zápis"),
        Q("Koľko MB/s je 100 Mbit/s?", ["12,5", "100", "800", "1"], "÷ 8")],
    memo: ["Pri kartách sleduj <b>triedu rýchlosti</b> (U3, V30) aj kapacitu."], vedel: "Mbit/s (megabity) a MB/s (megabajty) sa líšia 8-krát." });

  /* 1.6 Periférie */
  add("b_monitor", { name: "Výber monitora", ic: "🖥️",
    intro: "Nastav parametre monitora a vyber, pre koho je. Sleduj, ako dobre mu vyhovuje.",
    c: [{ k: "kto", t: "one", l: "Pre:", o: [["hrac", "🎮 hráča"], ["graf", "🎨 grafika"], ["kanc", "📊 kanceláriu"]] }, { k: "hz", t: "one", l: "Obnovovacia frekvencia:", o: [["60", "60 Hz"], ["144", "144 Hz"]] }, { k: "p", t: "one", l: "Panel:", o: [["tn", "TN (rýchly, horšie farby)"], ["ips", "IPS (verné farby)"]] }, { k: "r", t: "one", l: "Rozlíšenie:", o: [["fhd", "Full HD"], ["4k", "4K"]] }],
    f(s) { const W = { hrac: { hz: "144", p: "tn", r: "fhd" }, graf: { hz: "60", p: "ips", r: "4k" }, kanc: { hz: "60", p: "ips", r: "fhd" } }[s.kto]; let p = 0; ["hz", "p", "r"].forEach(k => { if (s[k] === W[k]) p += 33; }); if (s.kto === "hrac" && s.p === "ips") p += 25; p = pct(p + 1);
      const cena = 120 + (s.hz === "144" ? 60 : 0) + (s.p === "ips" ? 40 : 0) + (s.r === "4k" ? 200 : 0);
      return { html: meter("Vhodnosť", p), reads: [["cena", cena + " €"]], v: { p, cena, kto: s.kto } }; },
    d: s => `${s.kto}: vhodnosť ${s.p} %, ${s.cena} €`,
    g: [G("Vyber monitor pre <b>grafika</b> so 100 % vhodnosťou.", s => s.kto === "graf" && s.p === 100, "60 Hz, IPS, 4K"),
        G("Vyber monitor do <b>kancelárie</b> so 100 % vhodnosťou a najnižšou cenou.", s => s.kto === "kanc" && s.p === 100 && s.cena === 160, "60 Hz, IPS, Full HD"),
        Q("Čo znamená <b>144 Hz</b>?", ["Monitor zobrazí až 144 snímok za sekundu", "144 farieb", "uhlopriečka 144 cm", "spotreba 144 W"], "obnovovacia frekvencia")],
    memo: ["Monitor: <b>rozlíšenie</b>, <b>obnovovacia frekvencia</b> (Hz), typ <b>panela</b>."], vedel: "Ľudské oko vníma rozdiel medzi 60 a 144 Hz najmä pri rýchlom pohybe v hrách." });

  add("b_kabel", { name: "Ktorý kábel?", ic: "🔌",
    intro: "Pripájaš notebook. Vyber kábel a sleduj, či zvládne požadované rozlíšenie a funkcie.",
    c: [{ k: "u", t: "one", l: "Potrebujem:", o: [["4k60", "monitor 4K 60 Hz"], ["4k144", "herný monitor 4K 144 Hz"], ["dock", "jedným káblom monitor + nabíjanie + USB"]] }, { k: "k", t: "one", l: "Kábel:", o: [["hdmi14", "HDMI 1.4"], ["hdmi21", "HDMI 2.1"], ["dp14", "DisplayPort 1.4"], ["usbc", "USB-C / Thunderbolt"]] }],
    f(s) { const T = { hdmi14: { "4k60": 0, "4k144": 0, dock: 0 }, hdmi21: { "4k60": 1, "4k144": 1, dock: 0 }, dp14: { "4k60": 1, "4k144": 1, dock: 0 }, usbc: { "4k60": 1, "4k144": 0, dock: 1 } }; const ok = !!T[s.k][s.u];
      return { out: [ok ? "ok" : "bad", ok ? "✅ Funguje." : "❌ Kábel to nezvládne (max. 4K 30 Hz pri HDMI 1.4, USB-C bez Thunderbolt 4 nezvládne 4K 144 Hz)."], v: { ok, u: s.u, k: s.k } }; },
    d: s => `${s.u} cez ${s.k} → ${s.ok ? "funguje" : "nie"}`,
    g: [G("Pripoj monitor, nabíjanie aj USB <b>jedným káblom</b>.", s => s.u === "dock" && s.ok, "USB-C / Thunderbolt"),
        G("Pripoj <b>herný 4K 144 Hz</b> monitor.", s => s.u === "4k144" && s.ok, "HDMI 2.1 alebo DisplayPort 1.4"),
        Q("Čo prenáša <b>HDMI</b>?", ["obraz aj zvuk", "len obraz", "len zvuk", "len internet"], "audio + video")],
    memo: ["<b>HDMI 2.1</b>, <b>DisplayPort</b> – vysoké rozlíšenie a Hz; <b>USB-C/Thunderbolt</b> – všetko jedným káblom."], vedel: "Ten istý konektor USB-C môže mať úplne iné schopnosti podľa toho, čo podporuje kábel aj zariadenie." });

  /* 2.1 Súbor, typy, ZIP */
  add("b_pripony", { name: "Skryté prípony", ic: "🕵️",
    intro: "Windows predvolene <b>skrýva známe prípony</b>. Zapni ich zobrazenie a odhaľ podvodnú prílohu.",
    c: [{ k: "zob", t: "one", l: "Prípony názvov súborov:", o: [["skryt", "skryté"], ["zobraz", "zobrazené"]] }, { k: "otv", t: "one", l: "Otvorím:", o: [["", "nič"], ["fakt", "faktura.pdf"], ["foto", "foto.jpg"]] }],
    f(s) { const F = [["faktura.pdf.exe", "faktura.pdf", "⚙️"], ["foto.jpg", "foto", "🖼️"], ["ulohy.docx", "ulohy", "📝"]]; const show = s.zob === "zobraz";
      return { html: `<div class="sx-tab-mini">${F.map(f => `<div>${f[2]} ${show ? f[0] : f[1]}</div>`).join("")}</div>`, out: s.otv === "fakt" ? ["bad", "💥 Spustil sa program – nebol to PDF."] : null, v: { show, otv: s.otv } }; },
    d: s => `prípony ${s.show ? "zobrazené" : "skryté"}${s.otv ? ", otvoril som " + s.otv : ""}`,
    g: [G("Zapni zobrazenie prípon a <b>neotvoruj</b> podvodnú prílohu.", s => s.show && s.otv !== "fakt", "Zobraziť → Prípony názvov súborov"),
        Q("Aká je skutočná prípona súboru <b>faktura.pdf.exe</b>?", [".exe", ".pdf", ".pdf.exe", "žiadna"], "posledná prípona"),
        Q("Ktoré prípony sú nebezpečné v prílohách?", [".exe, .bat, .js, .scr", ".jpg, .png", ".txt", ".mp3"], "spustiteľné")],
    memo: ["Zapni <b>zobrazovanie prípon</b>. Pozor na <b>dvojité prípony</b> a .exe v prílohách."], vedel: "Ikona súboru sa dá ľubovoľne zmeniť – program sa môže tváriť ako dokument." });

  const ZF = [["txt", "📝 texty (20 MB)", 20, .3], ["jpg", "🖼️ fotky JPG (200 MB)", 200, .98], ["bmp", "🖼️ obrázky BMP (100 MB)", 100, .2], ["mp4", "🎬 videá MP4 (500 MB)", 500, .99]];
  add("b_zip", { name: "Balíme do ZIP", ic: "🗜️",
    intro: "Vyber súbory do archívu ZIP a sleduj, ako sa zmenší. Niektoré typy sú už skomprimované a ZIP ich takmer nezmenší.",
    c: [{ k: "f", t: "multi", l: "Do archívu:", o: ZF.map(x => [x[0], x[1]]) }, { k: "h", t: "one", l: "Heslo na archív:", o: [["nie", "nie"], ["ano", "áno (AES-256)"]] }],
    f(s) { const o = s.f.reduce((a, k) => a + ZF.find(x => x[0] === k)[2], 0), z = s.f.reduce((a, k) => { const f = ZF.find(x => x[0] === k); return a + f[2] * f[3]; }, 0);
      return { reads: [["pôvodne", nf(o) + " MB"], ["ZIP", nf(z) + " MB", 1], ["ušetrené", o ? Math.round((1 - z / o) * 100) + " %" : "—"]], v: { o, z, save: o ? Math.round((1 - z / o) * 100) : 0, h: s.h, f: s.f.slice() } }; },
    d: s => `${nf(s.o)} → ${nf(s.z)} MB (−${s.save} %)`,
    g: [G("Vyber súbory, ktoré ZIP zmenší <b>aspoň o 70 %</b>.", s => s.o > 0 && s.save >= 70, "texty a BMP"),
        G("Zabaľ <b>fotky aj videá</b> a pozri, že ZIP takmer nepomôže.", s => has(s.f, "jpg") && has(s.f, "mp4") && s.save <= 2, "JPG + MP4 – sú už skomprimované"),
        Q("Na čo ešte je ZIP okrem zmenšenia?", ["Spojí veľa súborov do jedného a môže ich zaheslovať", "Zrýchli počítač", "Opraví poškodené súbory", "Na nič"], "balenie + heslo")],
    memo: ["ZIP zmenší najmä <b>texty</b> a nekomprimované obrázky; <b>JPG, MP4</b> takmer nie."], vedel: "Formát ZIP vymyslel Phil Katz v roku 1989." });

  /* 2.2 OS – vlastnosti */
  add("b_planovac", { name: "Plánovač procesov", ic: "⏳",
    intro: "OS strieda procesy na procesore po krátkych <b>časových kvantách</b> – vyzerá to, že bežia naraz (<b>multitasking</b>). Nastav priority a sleduj, ako reaguje hra a hudba.",
    c: [{ k: "q", t: "one", l: "Časové kvantum:", o: [["2", "2 ms"], ["20", "20 ms"], ["500", "500 ms"]] }, { k: "ph", t: "one", l: "Priorita hry:", o: [["n", "normálna"], ["v", "vysoká"]] }, { k: "av", t: "one", l: "Antivírusová kontrola:", o: [["n", "normálna priorita"], ["l", "nízka priorita"]] }],
    f(s) { const lag = +s.q * (s.ph === "v" ? .5 : 1) * (s.av === "l" ? .6 : 1) * 3; const music = +s.q <= 20;
      return { html: meter("Plynulosť hry", 100 - lag / 3) + meter("Hudba bez sekania", music ? 100 : 20), reads: [["odozva", Math.round(lag) + " ms", 1, lag > 100]], v: { lag: Math.round(lag), music } }; },
    d: s => `odozva ${s.lag} ms${s.music ? ", hudba OK" : ", hudba sa seká"}`,
    g: [G("Nastav systém tak, aby odozva hry bola <b>pod 10 ms</b> a hudba nesekala.", s => s.lag < 10 && s.music, "kvantum 2 ms, hra vysoká, antivírus nízka"),
        G("Ukáž, čo spraví <b>príliš dlhé</b> časové kvantum.", s => !s.music, "500 ms"),
        Q("Čo je <b>multitasking</b>?", ["OS rýchlo strieda procesy, takže zdanlivo bežia naraz", "Viac procesorov v počítači", "Viac používateľov", "Viac monitorov"], "striedanie procesov")],
    memo: ["OS <b>plánuje procesy</b> – strieda ich po kvantách podľa <b>priority</b>."], vedel: "Prioritu procesu zmeníš v Správcovi úloh → Podrobnosti → pravý klik." });

  add("b_fs", { name: "Súborový systém USB kľúča", ic: "💾",
    intro: "Formátuješ USB kľúč. Chceš naň dať <b>film s veľkosťou 6 GB</b> a pustiť ho na televízore aj na Macu. Vyber súborový systém.",
    c: [{ k: "fs", t: "one", l: "Súborový systém:", o: [["fat32", "FAT32"], ["ntfs", "NTFS"], ["exfat", "exFAT"]] }],
    f(s) { const T = { fat32: [false, true, true], ntfs: [true, false, "len čítanie"], exfat: [true, true, true] }[s.fs];
      return { html: cards([{ e: T[0] ? "✅" : "❌", t: "súbor 6 GB", s: s.fs === "fat32" ? "max 4 GB na súbor" : "" }, { e: T[1] ? "✅" : "❌", t: "televízor" }, { e: T[2] === true ? "✅" : "⚠️", t: "Mac", s: T[2] === true ? "" : "len čítanie" }]), v: { ok: T[0] && T[1] && T[2] === true, fs: s.fs } }; },
    d: s => `${s.fs} → ${s.ok ? "všetko funguje" : "niečo nefunguje"}`,
    g: [G("Vyber súborový systém, s ktorým funguje <b>všetko</b>.", s => s.ok, "exFAT"),
        G("Ukáž obmedzenie <b>FAT32</b>.", s => s.fs === "fat32", "FAT32 – súbor nad 4 GB sa nezmestí"),
        Q("Aký súborový systém používa Windows na systémovom disku?", ["NTFS", "FAT32", "ext4", "APFS"], "NTFS")],
    memo: ["<b>FAT32</b> max 4 GB na súbor, <b>NTFS</b> Windows, <b>exFAT</b> – USB pre všetky zariadenia."], vedel: "Linux používa ext4, macOS APFS." });

  /* 2.3 Windows – prostredie */
  const SK = [["k1", "prepnúť medzi oknami"], ["k2", "zamknúť počítač"], ["k3", "otvoriť Prieskumník"], ["k4", "snímka časti obrazovky"], ["k5", "zobraziť plochu"]];
  add("b_skratky", { name: "Klávesové skratky Windows", ic: "⌨️",
    intro: "Ku každej činnosti priraď klávesovú skratku.",
    c: [{ k: "m", t: "each", l: "Činnosť → skratka:", i: SK, o: [["alttab", "Alt + Tab"], ["winl", "Win + L"], ["wine", "Win + E"], ["winss", "Win + Shift + S"], ["wind", "Win + D"]] }],
    f(s) { const A = { k1: "alttab", k2: "winl", k3: "wine", k4: "winss", k5: "wind" }, n = SK.filter(([k]) => s.m[k] === A[k]).length; return { html: meter("Ovládaš skratky", n * 20), v: { n } }; },
    d: s => `správne ${s.n} z 5`,
    g: [G("Priraď <b>všetky 5</b> skratiek.", s => s.n === 5, "Alt+Tab, Win+L, Win+E, Win+Shift+S, Win+D"),
        Q("Prečo zamykať počítač (Win + L), keď odchádzaš?", ["Nikto nemôže pracovať pod tvojím účtom", "Šetrí to energiu", "Uloží to súbory", "Netreba"], "bezpečnosť"),
        Q("Čo urobí <b>Win + V</b>?", ["Ukáže históriu schránky", "Vloží text", "Vypne počítač", "Otvorí video"], "história schránky")],
    memo: ["Skratky: <b>Alt+Tab, Win+L, Win+E, Win+Shift+S, Win+D</b>."], vedel: "Ctrl + Shift + Esc otvorí Správcu úloh priamo." });

  add("b_snap", { name: "Prichytenie okien", ic: "🪟",
    intro: "Funkcia <b>prichytenia (Snap)</b> rozdelí obrazovku medzi okná. Vyber rozloženie a priraď okná.",
    c: [{ k: "r", t: "one", l: "Rozloženie:", o: [["2", "polovica + polovica"], ["3", "polovica + 2 štvrtiny"], ["4", "4 štvrtiny"]] }, { k: "o", t: "multi", l: "Otvorené okná:", o: [["word", "📝 Word"], ["web", "🌐 prehliadač"], ["kalk", "🧮 kalkulačka"], ["hud", "🎵 hudba"]] }],
    f(s) { const n = +s.r, ok = s.o.length === n; return { html: `<div class="sx-snap n${n}">${s.o.slice(0, n).map(x => `<div>${{ word: "📝 Word", web: "🌐 prehliadač", kalk: "🧮 kalkulačka", hud: "🎵 hudba" }[x]}</div>`).join("")}</div>`, out: ok ? ["ok", "✅ Okná vyplnili obrazovku."] : ["warn", "Počet okien nesedí s rozložením."], v: { ok, n, o: s.o.slice().sort().join(",") } }; },
    d: s => `${s.n} okná: ${s.o}`,
    g: [G("Rozdeľ obrazovku na <b>Word a prehliadač</b> vedľa seba.", s => s.ok && s.n === 2 && s.o === "web,word", "polovica + polovica, Word a prehliadač"),
        G("Rozdeľ obrazovku na <b>4 štvrtiny</b> so všetkými oknami.", s => s.ok && s.n === 4, "4 štvrtiny"),
        Q("Ktorá skratka prichytí okno k ľavej polovici?", ["Win + ←", "Alt + ←", "Ctrl + ←", "Shift + ←"], "Win + šípka")],
    memo: ["<b>Win + šípky</b> prichytia okná, <b>Win + Tab</b> ukáže virtuálne plochy."], vedel: "Ak prejdeš myšou nad tlačidlo maximalizovať, Windows 11 ponúkne rozloženia okien." });

  /* 2.4 Systémové nástroje */
  const PROC = [["p1", "🌐 prehliadač (40 kariet)", 35, 3.2], ["p2", "🎮 hra (zamrznutá)", 50, 2.5], ["p3", "🛡️ Windows Defender", 3, .2], ["p4", "🎵 Spotify", 2, .3], ["p5", "⚙️ System", 2, .1]];
  add("b_spravca", { name: "Správca úloh", ic: "📊",
    intro: "Počítač je pomalý. V <b>Správcovi úloh</b> vidíš, koľko procesora a pamäte berú procesy. Ukonči tie, ktoré treba – ale nie systémové.",
    c: [{ k: "end", t: "multi", l: "Ukončiť úlohu:", o: PROC.map(x => [x[0], x[1]]) }],
    f(s) { const run = PROC.filter(x => !has(s.end, x[0])), cpu = run.reduce((a, x) => a + x[2], 0), ram = run.reduce((a, x) => a + x[3], 0) + 1.5; const crash = has(s.end, "p5") || has(s.end, "p3");
      return { html: `<table class="sx-tab"><thead><tr><th>Proces</th><th>CPU</th><th>RAM</th></tr></thead><tbody>${run.map(x => `<tr><td>${x[1]}</td><td>${x[2]} %</td><td>${nf(x[3], 1)} GB</td></tr>`).join("")}</tbody></table>` + meter("Procesor", cpu, 1), reads: [["RAM", nf(ram, 1) + " / 8 GB"]], out: crash ? ["bad", has(s.end, "p5") ? "💥 Ukončil si systémový proces – Windows spadol." : "⚠️ Vypol si ochranu pred vírusmi."] : cpu < 20 ? ["ok", "🚀 Počítač je zas rýchly."] : null, v: { cpu, crash } }; },
    d: s => `CPU ${s.cpu} %${s.crash ? ", chyba" : ""}`,
    g: [G("Zrýchli počítač (CPU pod 20 %) bez ukončenia systémových a ochranných procesov.", s => s.cpu < 20 && !s.crash, "ukončiť zamrznutú hru a prehliadač"),
        Q("Ako otvoríš Správcu úloh?", ["Ctrl + Shift + Esc", "Ctrl + C", "Alt + F4", "Win + D"], "Ctrl+Shift+Esc"),
        Q("Kde vypneš programy, ktoré sa spúšťajú pri štarte?", ["Správca úloh → Spúšťacie aplikácie", "Kôš", "Ovládací panel → Myš", "Prieskumník"], "spúšťanie")],
    memo: ["<b>Správca úloh</b>: procesy, výkon, spúšťacie aplikácie. Systémové procesy neukončuj."], vedel: "Zamrznutý program Windows označí v Správcovi úloh ako „Neodpovedá“." });

  const CLN = [["tmp", "dočasné súbory (6 GB)", 6], ["kos", "kôš (3 GB)", 3], ["upd", "staré aktualizácie (8 GB)", 8], ["stiah", "priečinok Stiahnuté (12 GB, sú tam doklady)", 12], ["foto", "Obrázky (40 GB)", 40]];
  add("b_cistenie", { name: "Čistenie disku", ic: "🧽",
    intro: "Na disku chýba miesto. Vyber, čo vyčistíš. Uvoľni miesto, ale nevymaž dôležité súbory.",
    c: [{ k: "c", t: "multi", l: "Vyčistiť:", o: CLN.map(x => [x[0], x[1]]) }],
    f(s) { const free = s.c.reduce((a, k) => a + CLN.find(x => x[0] === k)[2], 0), lost = s.c.filter(k => k === "stiah" || k === "foto").length;
      return { reads: [["uvoľnené", free + " GB", 1], ["stratené dôležité", lost, 0, lost]], v: { free, lost } }; },
    d: s => `${s.free} GB, stratené dôležité ${s.lost}`,
    g: [G("Uvoľni <b>čo najviac</b> miesta bez straty dôležitých súborov.", s => s.free === 17 && s.lost === 0, "dočasné, kôš, staré aktualizácie (17 GB)"),
        Q("Čo sú <b>dočasné súbory</b>?", ["Súbory, ktoré programy potrebovali len chvíľu", "Zálohy", "Dokumenty", "Fotky"], "temp"),
        Q("Kde zistíš, čo zaberá najviac miesta?", ["Nastavenia → Systém → Úložisko", "v Koši", "v Prieskumníkovi → Rýchly prístup", "nikde"], "Úložisko")],
    memo: ["Bezpečne zmazateľné: <b>dočasné súbory, kôš, staré aktualizácie</b>."], vedel: "Funkcia Senzor úložiska vo Windows vie dočasné súbory mazať automaticky." });

  /* 2.5 Linux */
  const FS = { "/": ["home", "etc", "bin"], "/home": ["jana"], "/home/jana": ["Dokumenty", "Obrazky"], "/home/jana/Dokumenty": [], "/home/jana/Obrazky": [], "/etc": [], "/bin": [] };
  add("b_terminal", { name: "Terminál – navigácia", ic: "🐧",
    intro: "Ovládaj Linux príkazmi. <b>pwd</b> ukáže, kde si, <b>ls</b> vypíše obsah, <b>cd priečinok</b> vojde dnu, <b>cd ..</b> o úroveň vyššie, <b>mkdir</b> vytvorí priečinok. Začínaš v /home/jana.",
    c: [{ k: "s", t: "seq", l: "Príkazy:", rep: 1, max: 10, o: [["pwd", "pwd"], ["ls", "ls"], ["cd ..", "cd .."], ["cd Dokumenty", "cd Dokumenty"], ["cd home", "cd home"], ["cd jana", "cd jana"], ["cd /", "cd /"], ["mkdir projekt", "mkdir projekt"]] }],
    f(s) { let cwd = "/home/jana", out = [], mk = []; const fs = JSON.parse(JSON.stringify(FS));
      s.s.forEach(c => { if (c === "pwd") out.push(cwd); else if (c === "ls") out.push((fs[cwd] || []).join("  ") || "(prázdne)"); else if (c === "cd ..") cwd = cwd === "/" ? "/" : cwd.split("/").slice(0, -1).join("/") || "/"; else if (c === "cd /") cwd = "/"; else if (c.startsWith("cd ")) { const d = c.slice(3), p = (cwd === "/" ? "" : cwd) + "/" + d; if (fs[p]) cwd = p; else out.push(`bash: cd: ${d}: Adresár neexistuje`); } else if (c === "mkdir projekt") { const p = (cwd === "/" ? "" : cwd) + "/projekt"; if (!fs[p]) { fs[p] = []; fs[cwd].push("projekt"); mk.push(p); } } });
      return { html: `<div class="sx-code">${s.s.map(c => `jana@ubuntu:${cwd.replace("/home/jana", "~")}$ ${c}`).slice(-1)[0] || "jana@ubuntu:~$"}<br>${out.slice(-3).join("<br>")}</div>`, reads: [["aktuálny adresár", cwd, 1]], v: { cwd, mk: mk.join(",") } }; },
    d: s => `${s.cwd}${s.mk ? ", vytvorené " + s.mk : ""}`,
    g: [G("Vytvor priečinok <b>projekt</b> v adresári <b>Dokumenty</b>.", s => s.mk === "/home/jana/Dokumenty/projekt", "cd Dokumenty, mkdir projekt"),
        G("Dostaň sa do <b>koreňového</b> adresára /.", s => s.cwd === "/", "cd / alebo 2× cd .."),
        Q("Ako sa v Linuxe volá domovský adresár používateľa jana?", ["/home/jana", "C:\\Users\\jana", "/root", "/jana"], "/home/jana")],
    memo: ["<b>pwd, ls, cd, cd .., mkdir</b> – základná práca v termináli. Koreň je <b>/</b>."], vedel: "Kláves Tab v termináli doplní názov priečinka za teba." });

  add("b_sudo", { name: "Práva a sudo", ic: "🔑",
    intro: "Bežný používateľ nesmie meniť systém. Príkazy s <b>sudo</b> sa vykonajú ako správca (root) – po zadaní hesla. Vyber príkaz a sleduj, čo sa stane.",
    c: [{ k: "c", t: "one", l: "Príkaz:", o: [["apt", "apt install gimp"], ["sapt", "sudo apt install gimp"], ["rmh", "rm subor.txt (vo svojom priečinku)"], ["srm", "sudo rm -rf /"], ["upd", "sudo apt update"]] }],
    f(s) { const R = { apt: ["bad", "⛔ Nedostatočné oprávnenia – inštalácia potrebuje sudo."], sapt: ["ok", "✅ Po zadaní hesla sa GIMP nainštaloval."], rmh: ["ok", "✅ Vlastný súbor môžeš zmazať aj bez sudo."], srm: ["bad", "☠️ Toto by zmazalo celý systém! Nikdy nespúšťaj príkazy, ktorým nerozumieš."], upd: ["ok", "✅ Zoznam balíkov je aktualizovaný."] }[s.c]; return { html: `<div class="sx-code">jana@ubuntu:~$ ${s.c === "rmh" ? "rm subor.txt" : { apt: "apt install gimp", sapt: "sudo apt install gimp", srm: "sudo rm -rf /", upd: "sudo apt update" }[s.c]}</div>`, out: R, v: { c: s.c, ok: R[0] === "ok" } }; },
    d: s => `${s.c} → ${s.ok ? "OK" : "nie"}`,
    g: [G("Nainštaluj program <b>GIMP</b> správne.", s => s.c === "sapt", "sudo apt install gimp"),
        G("Zmaž súbor, na ktorý <b>netreba</b> sudo.", s => s.c === "rmh", "rm subor.txt vo svojom priečinku"),
        Q("Prečo nepracovať stále ako <b>root</b>?", ["Jedna chyba alebo vírus môže zničiť celý systém", "Je to pomalšie", "Root nemá internet", "Netreba heslo"], "princíp najmenších práv")],
    memo: ["<b>sudo</b> = príkaz ako správca. Inštalácia: <b>sudo apt install</b>. Nespúšťaj, čomu nerozumieš."], vedel: "Príkaz sudo rm -rf / sa niekedy objavuje ako „vtip“ na internete – je to sabotáž." });

  /* 2.6 Android a iOS */
  add("b_povolenia", { name: "Povolenia aplikácie", ic: "📲",
    intro: "Inštaluješ aplikáciu <b>Baterka</b>. Pýta si povolenia. Povoľ len tie, ktoré naozaj potrebuje.",
    c: [{ k: "p", t: "multi", l: "Povolím:", o: [["kam", "📷 fotoaparát (blesk)"], ["kont", "👥 kontakty"], ["pol", "📍 poloha"], ["mik", "🎤 mikrofón"], ["sms", "💬 SMS"]] }],
    f(s) { const ok = s.p.length === 1 && has(s.p, "kam"), extra = s.p.filter(x => x !== "kam").length; return { html: meter("Riziko pre súkromie", extra * 25, 1), out: ok ? ["ok", "✅ Baterka svieti a nič navyše nevie."] : !has(s.p, "kam") ? ["warn", "Bez fotoaparátu blesk nezasvieti."] : ["bad", "⚠️ Aplikácia má prístup k údajom, ktoré na svietenie netreba."], v: { ok, extra } }; },
    d: s => s.ok ? "len potrebné" : `navyše ${s.extra}`,
    g: [G("Povoľ <b>len</b> to, čo baterka potrebuje.", s => s.ok, "iba fotoaparát (blesk)"),
        Q("Čo urobíš, keď kalkulačka pýta prístup k <b>SMS</b>?", ["Odmietnem a zvážim, či ju nezmazať", "Povolím", "Povolím aj kontakty", "Nič"], "podozrivé"),
        Q("Kde skontroluješ povolenia aplikácií v Androide?", ["Nastavenia → Aplikácie → Povolenia", "v Obchode Play", "v Galérii", "nikde"], "nastavenia")],
    memo: ["Aplikácii povoľ <b>len potrebné</b> povolenia, nepoužívané odober."], vedel: "Android aj iOS vedia povoliť polohu len „počas používania aplikácie“." });

  add("b_bateria", { name: "Výdrž batérie mobilu", ic: "🔋",
    intro: "Ideš na celodenný výlet. Nastav mobil a sleduj, koľko hodín vydrží batéria.",
    c: [{ k: "jas", t: "one", l: "Jas:", o: [["max", "maximálny"], ["auto", "automatický"]] }, { k: "gps", t: "one", l: "Poloha:", o: [["stale", "stále zapnutá"], ["iba", "len pri mapách"]] }, { k: "siet", t: "one", l: "Sieť:", o: [["5g", "5G"], ["4g", "4G"]] }, { k: "bg", t: "one", l: "Aplikácie na pozadí:", o: [["vsetky", "všetky smú"], ["obm", "obmedzené"]] }, { k: "us", t: "one", l: "Úsporný režim:", o: [["vyp", "vypnutý"], ["zap", "zapnutý"]] }],
    f(s) { let h = 6; if (s.jas === "auto") h += 2; if (s.gps === "iba") h += 2; if (s.siet === "4g") h += 1; if (s.bg === "obm") h += 2; if (s.us === "zap") h += 3; return { html: meter("Batéria na deň (16 h = 100 %)", h / 16 * 100), reads: [["výdrž", h + " h", 1, h < 12]], v: { h } }; },
    d: s => `výdrž ${s.h} h`,
    g: [G("Nastav mobil, aby vydržal <b>aspoň 14 hodín</b>.", s => s.h >= 14, "auto jas, poloha len pri mapách, obmedziť pozadie, úsporný režim"),
        Q("Čo najviac vybíja batériu?", ["displej s vysokým jasom", "hodiny", "budík", "tapeta"], "displej"),
        Q("Prečo nenechávať mobil dlho na 100 % pri nabíjačke?", ["Batéria rýchlejšie starne", "Vybuchne", "Spomalí sa internet", "Nevadí"], "opotrebenie Li-ion")],
    memo: ["Batériu šetrí <b>jas</b>, obmedzenie <b>polohy</b> a <b>aplikácií na pozadí</b>, úsporný režim."], vedel: "Batérie Li-ion vydržia dlhšie, keď sa držia medzi 20 a 80 %." });

  /* 3.1 PowerPoint */
  add("b_predloha", { name: "Predloha snímok", ic: "🖼️",
    intro: "Prezentácia má 20 snímok. Chceš zmeniť písmo nadpisov a pridať logo školy na všetky snímky. Vyber, kde zmenu urobíš.",
    c: [{ k: "kde", t: "one", l: "Zmenu robím:", o: [["kazda", "na každej snímke ručne"], ["predl", "v predlohe snímok (Zobraziť → Predloha)"], ["jedna", "len na prvej snímke"]] }],
    f(s) { const n = { kazda: 20, predl: 20, jedna: 1 }[s.kde], cas = { kazda: 20, predl: 1, jedna: 1 }[s.kde] * 30;
      return { reads: [["zmenených snímok", n + " / 20", 1, n < 20], ["čas práce", cas >= 60 ? cas / 60 + " min" : cas + " s"]], v: { n, cas } }; },
    d: s => `${s.n} snímok za ${s.cas} s`,
    g: [G("Zmeň <b>všetkých 20</b> snímok čo <b>najrýchlejšie</b>.", s => s.n === 20 && s.cas === 30, "predloha snímok"),
        Q("Čo je <b>predloha snímok</b>?", ["Vzor, podľa ktorého vyzerajú všetky snímky", "Prvá snímka", "Tlačová verzia", "Šablóna Wordu"], "master"),
        Q("Čo je <b>rozloženie</b> snímky?", ["Usporiadanie zástupných symbolov (nadpis, obsah, obrázok)", "Farba pozadia", "Prechod", "Poradie snímok"], "layout")],
    memo: ["Spoločný vzhľad meň v <b>predlohe snímok</b>, nie na každej snímke."], vedel: "Firmy majú vlastné šablóny s predlohou – všetky prezentácie potom vyzerajú jednotne." });

  add("b_rozlozenie", { name: "Rozloženie snímky", ic: "🧩",
    intro: "Ku každému obsahu vyber vhodné rozloženie snímky.",
    c: [{ k: "m", t: "each", l: "Obsah → rozloženie:", i: [["c1", "úvod: názov a autor"], ["c2", "porovnanie: Android vs. iOS"], ["c3", "jeden veľký obrázok s nadpisom"], ["c4", "body a obrázok vedľa seba"]], o: [["tit", "Titulná snímka"], ["por", "Porovnanie"], ["obr", "Obrázok s popisom"], ["dva", "Dva obsahy"]] }],
    f(s) { const A = { c1: "tit", c2: "por", c3: "obr", c4: "dva" }, n = Object.keys(A).filter(k => s.m[k] === A[k]).length; return { html: meter("Vhodné", n * 25), v: { n } }; },
    d: s => `správne ${s.n} zo 4`,
    g: [G("Priraď rozloženie ku <b>všetkým 4</b> obsahom.", s => s.n === 4, "titulná, porovnanie, obrázok s popisom, dva obsahy"),
        Q("Prečo používať rozloženia namiesto voľných textových polí?", ["Text sa zobrazí v osnove a zmeny z predlohy platia všade", "Sú farebnejšie", "Je to rýchlejšie pre počítač", "Netreba"], "štruktúra"),
        Q("Kde zmeníš rozloženie snímky?", ["Domov → Rozloženie", "Vložiť → Obrázok", "Prechody", "Súbor → Uložiť"], "Domov")],
    memo: ["<b>Rozloženie</b> snímky podľa obsahu: titulná, dva obsahy, porovnanie, obrázok."], vedel: "Funkcia Návrhár v PowerPointe navrhne rozloženie sama podľa obsahu." });

  /* 3.2 Animácie a odkazy */
  add("b_spustanie", { name: "Spúšťanie animácií", ic: "▶️",
    intro: "Na snímke sú 3 body. Nastav, kedy sa každý objaví: <b>Pri kliknutí</b>, <b>S predchádzajúcim</b>, <b>Po predchádzajúcom</b>. Sleduj časovú os.",
    c: [{ k: "b1", t: "one", l: "Bod 1:", o: [["klik", "pri kliknutí"], ["s", "s predchádzajúcim"], ["po", "po predchádzajúcom"]] }, { k: "b2", t: "one", l: "Bod 2:", o: [["klik", "pri kliknutí"], ["s", "s predchádzajúcim"], ["po", "po predchádzajúcom"]] }, { k: "b3", t: "one", l: "Bod 3:", o: [["klik", "pri kliknutí"], ["s", "s predchádzajúcim"], ["po", "po predchádzajúcom"]] }],
    f(s) { let clicks = 0, t = 0; const L = [s.b1, s.b2, s.b3].map(m => { if (m === "klik") { clicks++; t = 0; } else if (m === "po") t += 1; return [clicks, t]; });
      return { html: `<div class="sx-tab-mini">${L.map(([c, t], i) => `<div>Bod ${i + 1}: ${c ? c + ". klik" : "hneď po zobrazení snímky"}${t ? " + " + t + " s" : ""}</div>`).join("")}</div>`, reads: [["počet klikov", clicks, 1]], v: { clicks, sig: [s.b1, s.b2, s.b3].join(",") } }; },
    d: s => `${s.sig} (${s.clicks} kliky)`,
    g: [G("Body sa majú objaviť <b>jeden po druhom</b>, každý až na kliknutie.", s => s.sig === "klik,klik,klik", "všetky pri kliknutí"),
        G("Na <b>jedno kliknutie</b> sa objavia všetky tri postupne za sebou.", s => s.sig === "klik,po,po", "1. pri kliknutí, 2. a 3. po predchádzajúcom"),
        Q("Kde vidíš poradie všetkých animácií?", ["Animácie → Tabla animácií", "Prechody", "Súbor", "Zobraziť → Pravítko"], "tabla animácií")],
    memo: ["Spúšťanie: <b>pri kliknutí</b>, <b>s predchádzajúcim</b>, <b>po predchádzajúcom</b>."], vedel: "Animáciu „Cesta pohybu“ môžeš nakresliť vlastnou čiarou." });

  add("b_kviz", { name: "Interaktívny kvíz v prezentácii", ic: "❓",
    intro: "Robíš kvíz: snímka 2 je otázka, odpoveď A je správna. Nastav <b>hypertextové odkazy</b> tlačidiel a sleduj, kam sa hráč dostane.",
    c: [{ k: "a", t: "one", l: "Tlačidlo A (správne) →", o: [["3", "snímka 3 „Správne!“"], ["4", "snímka 4 „Skús znova“"], ["web", "webová stránka"]] }, { k: "b", t: "one", l: "Tlačidlo B (zlé) →", o: [["3", "snímka 3 „Správne!“"], ["4", "snímka 4 „Skús znova“"]] }, { k: "spat", t: "one", l: "Na snímke 4 tlačidlo:", o: [["2", "späť na otázku (snímka 2)"], ["nic", "žiadne"]] }],
    f(s) { const ok = s.a === "3" && s.b === "4" && s.spat === "2"; return { html: `<div class="sx-chain"><span>2 ❓</span><span class="sx-arr">→A→</span><span>${s.a === "web" ? "🌐" : s.a}</span><span>· B→</span><span>${s.b}</span>${s.spat === "2" ? "<span>· 4 → 2 ↩</span>" : ""}</div>`, out: [ok ? "ok" : "warn", ok ? "✅ Kvíz funguje." : "⚠️ Kvíz niekde nefunguje – hráč skončí na zlej snímke alebo uviazne."], v: { ok } }; },
    d: s => s.ok ? "kvíz funguje" : "chyba v odkazoch",
    g: [G("Nastav odkazy tak, aby kvíz <b>fungoval</b>.", s => s.ok, "A → 3, B → 4, na snímke 4 späť na 2"),
        Q("Kde nastavíš, kam tlačidlo vedie?", ["Vložiť → Prepojenie (alebo Akcia) → Miesto v dokumente", "Domov → Písmo", "Animácie", "Revízia"], "hypertextový odkaz"),
        Q("Prečo pri kvíze vypnúť posun snímok kliknutím?", ["Aby hráč nemohol preskočiť otázku kliknutím kamkoľvek", "Aby bol rýchlejší", "Je to povinné", "Netreba"], "len tlačidlá")],
    memo: ["<b>Hypertextové odkazy</b> a <b>akcie</b> robia z prezentácie interaktívny kvíz."], vedel: "Prezentácia s odkazmi môže fungovať ako jednoduchá hra – „vyber si dobrodružstvo“." });

  /* 3.3 Tvorba prezentácie */
  add("b_102030", { name: "Pravidlo 10 – 20 – 30", ic: "📏",
    intro: "Guy Kawasaki odporúča: najviac <b>10 snímok</b>, najviac <b>20 minút</b>, písmo najmenej <b>30 bodov</b>. Nastav svoju prezentáciu.",
    c: [{ k: "s", t: "num", l: "Snímok:", min: 4, max: 30, s: 2, def: 18, u: "" }, { k: "m", t: "num", l: "Minút:", min: 5, max: 40, s: 5, def: 25, u: "" }, { k: "p", t: "one", l: "Písmo:", o: [["18", "18 b"], ["24", "24 b"], ["32", "32 b"]] }],
    f(s) { const ok = [s.s <= 10, s.m <= 20, +s.p >= 30]; return { html: cards([{ e: ok[0] ? "✅" : "❌", t: s.s + " snímok" }, { e: ok[1] ? "✅" : "❌", t: s.m + " min" }, { e: ok[2] ? "✅" : "❌", t: s.p + " b" }]), v: { ok: ok.every(Boolean), sec: s.m * 60 / s.s } }; },
    d: s => s.ok ? "spĺňa 10-20-30" : "nespĺňa",
    g: [G("Nastav prezentáciu podľa pravidla <b>10 – 20 – 30</b>.", s => s.ok, "≤ 10 snímok, ≤ 20 min, 32 b"),
        Q("Prečo veľké písmo?", ["Prinúti písať len kľúčové slová a je čitateľné z diaľky", "Je krajšie", "Šetrí atrament", "Netreba"], "menej textu"),
        Q("Pre koho je pravidlo 10-20-30 pôvodne?", ["pre podnikateľov, ktorí predstavujú nápad investorom", "pre učiteľov matematiky", "pre programátorov", "pre deti"], "pitch")],
    memo: ["Pravidlo <b>10 – 20 – 30</b>: 10 snímok, 20 minút, 30-bodové písmo."], vedel: "Guy Kawasaki pracoval v Apple pri uvedení počítača Macintosh." });

  add("b_publikum", { name: "Prezentácia pre publikum", ic: "👥",
    intro: "Tú istú tému (umelá inteligencia) prezentuješ rôznemu publiku. Nastav štýl a sleduj, ako ťa pochopia.",
    c: [{ k: "pub", t: "one", l: "Publikum:", o: [["deti", "žiaci 5. ročníka"], ["odb", "informatici"], ["rod", "rodičia na triednych"]] }, { k: "j", t: "one", l: "Jazyk:", o: [["odb", "odborné pojmy"], ["jed", "jednoduchý jazyk a príklady"]] }, { k: "h", t: "one", l: "Hĺbka:", o: [["zakl", "základy, prečo je to dôležité"], ["det", "technické detaily"]] }],
    f(s) { const B = { deti: ["jed", "zakl"], odb: ["odb", "det"], rod: ["jed", "zakl"] }[s.pub]; const p = (s.j === B[0] ? 50 : 10) + (s.h === B[1] ? 50 : 10); return { html: meter("Porozumenie", p), v: { p, pub: s.pub } }; },
    d: s => `${s.pub}: porozumenie ${s.p} %`,
    g: [G("Prispôsob prezentáciu <b>informatikom</b> (100 %).", s => s.pub === "odb" && s.p === 100, "odborné pojmy, technické detaily"),
        G("Prispôsob prezentáciu <b>rodičom</b> (100 %).", s => s.pub === "rod" && s.p === 100, "jednoduchý jazyk, základy"),
        Q("Čo zistiť ako prvé pri príprave prezentácie?", ["kto bude publikum a čo už vie", "aké farby použiť", "koľko je animácií", "aký je projektor"], "publikum")],
    memo: ["Prezentáciu prispôsob <b>publiku</b>: jazyk, hĺbka, príklady."], vedel: "Dobrí rečníci si vopred predstavia jedného konkrétneho poslucháča a hovoria k nemu." });

  /* 5.2 Káble UTP */
  add("b_utp", { name: "Kábel a rýchlosť siete", ic: "🔌",
    intro: "Vyber kategóriu kábla <b>UTP</b> a dĺžku. Sleduj, akú rýchlosť zvládne. Ethernet funguje spoľahlivo do <b>100 m</b>.",
    c: [{ k: "cat", t: "one", l: "Kategória:", o: [["5e", "Cat 5e"], ["6", "Cat 6"], ["6a", "Cat 6a"]] }, { k: "l", t: "num", l: "Dĺžka:", min: 10, max: 150, s: 10, def: 60, u: "m" }],
    f(s) { let sp = { "5e": 1, 6: s.l <= 55 ? 10 : 1, "6a": 10 }[s.cat]; if (s.l > 100) sp = 0; return { reads: [["rýchlosť", sp ? sp + " Gbit/s" : "nefunguje spoľahlivo", 1, !sp]], v: { sp, cat: s.cat, l: s.l } }; },
    d: s => `Cat ${s.cat}, ${s.l} m → ${s.sp ? s.sp + " Gbit/s" : "nefunguje"}`,
    g: [G("Vedieš kábel <b>80 m</b> a chceš <b>10 Gbit/s</b>.", s => s.l === 80 && s.sp === 10, "Cat 6a"),
        G("Ukáž, čo sa stane pri <b>120 m</b>.", s => s.l === 120 && !s.sp, "nad 100 m – treba prepínač alebo optiku"),
        Q("Čo znamená <b>UTP</b>?", ["netienená krútená dvojlinka", "optický kábel", "koaxiálny kábel", "Wi-Fi"], "Unshielded Twisted Pair")],
    memo: ["UTP Cat 5e: 1 Gbit/s, Cat 6a: 10 Gbit/s; dĺžka segmentu max <b>100 m</b>."], vedel: "Páry v kábli sú skrútené, aby sa navzájom nerušili." });

  const T568B = ["oranžovobiely", "oranžový", "zelenobiely", "modrý", "modrobiely", "zelený", "hnedobiely", "hnedý"];
  add("b_krimp", { name: "Krimpovanie RJ-45 (T568B)", ic: "🔧",
    intro: "Zoraď 8 vodičov do konektora RJ-45 podľa normy <b>T568B</b> (zľava, pri pohľade na konektor zhora, západka dole). Potom tester ukáže, či kábel funguje.",
    c: [{ k: "s", t: "seq", l: "Poradie vodičov 1 – 8:", o: T568B.map(x => [x, x]) }],
    f(s) { const n = s.s.filter((x, i) => T568B[i] === x).length; return { html: `<div class="sx-wires">${s.s.map(x => `<span class="w-${x}"></span>`).join("")}</div><div class="sx-tester">${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<span class="${s.s[i - 1] === T568B[i - 1] ? "ok" : ""}">${i}</span>`).join("")}</div>`, reads: [["správne piny", n + " / 8", 1, n < 8]], v: { n } }; },
    d: s => `správne ${s.n} z 8`,
    g: [G("Zakrimpuj kábel <b>správne</b> – všetkých 8 pinov.", s => s.n === 8, "oranžovobiely, oranžový, zelenobiely, modrý, modrobiely, zelený, hnedobiely, hnedý"),
        Q("Aký kábel vznikne, keď sú oba konce T568B?", ["priamy (patch) kábel", "krížený kábel", "optický kábel", "telefónny kábel"], "straight-through"),
        Q("Ktorý nástroj sa používa na nalisovanie konektora?", ["krimpovacie kliešte", "spájkovačka", "nožnice", "skrutkovač"], "krimpovačka")],
    memo: ["T568B: <b>oranžovobiely, oranžový, zelenobiely, modrý, modrobiely, zelený, hnedobiely, hnedý</b>."], vedel: "Gigabitový Ethernet používa všetky 4 páry, starší 100 Mbit/s len 2." });

  /* 5.6 Realizácia siete */
  add("b_adresy", { name: "Adresný plán siete", ic: "🗺️",
    intro: "Navrhuješ sieť pre učebňu <b>192.168.10.0/24</b>. Smerovač má .1, DHCP rozdáva adresy <b>.100 – .200</b>. Pridel pevné adresy tlačiarni a serveru tak, aby nevznikol konflikt.",
    c: [{ k: "tl", t: "num", l: "Tlačiareň 192.168.10.", min: 1, max: 254, s: 10, def: 101, u: "" }, { k: "srv", t: "num", l: "Server 192.168.10.", min: 1, max: 254, s: 10, def: 1, u: "" }, { k: "gw", t: "one", l: "Brána pre počítače:", o: [["1", "192.168.10.1"], ["254", "192.168.10.254"]] }],
    f(s) { const E = []; [["tlačiareň", s.tl], ["server", s.srv]].forEach(([n, a]) => { if (a === 1) E.push(`${n} má adresu smerovača`); else if (a >= 100 && a <= 200) E.push(`${n} je v rozsahu DHCP – hrozí konflikt`); }); if (s.tl === s.srv) E.push("tlačiareň a server majú rovnakú adresu"); if (s.gw !== "1") E.push("brána nie je adresa smerovača");
      return { out: [E.length ? "bad" : "ok", E.length ? "❌ " + E.join(", ") + "." : "✅ Adresný plán je bez konfliktov."], v: { ok: !E.length } }; },
    d: s => s.ok ? "bez konfliktov" : "konflikt",
    g: [G("Navrhni adresný plán <b>bez konfliktov</b>.", s => s.ok, "napr. tlačiareň .11, server .21 (mimo .1 a .100 – .200), brána .1"),
        Q("Prečo tlačiareň dostáva <b>pevnú</b> IP adresu?", ["Počítače ju vždy nájdu na tej istej adrese", "Je rýchlejšia", "DHCP tlačiarne nepozná", "Netreba"], "stála adresa"),
        Q("Čo robí <b>DHCP</b>?", ["Automaticky prideľuje IP adresy zariadeniam", "Prekladá domény", "Šifruje sieť", "Blokuje vírusy"], "automatické adresy")],
    memo: ["Pevné adresy (server, tlačiareň) mimo rozsahu <b>DHCP</b>, brána = adresa smerovača."], vedel: "Konflikt IP adries spôsobí, že jedno alebo obe zariadenia stratia spojenie." });

  add("b_topologia", { name: "Topológia a výpadok", ic: "🕸️",
    intro: "Vyber topológiu siete a pokaz jeden prvok. Sleduj, koľko počítačov stratí spojenie.",
    c: [{ k: "t", t: "one", l: "Topológia:", o: [["hviezda", "hviezda (prepínač v strede)"], ["zbernica", "zbernica (jeden kábel)"], ["kruh", "kruh"]] }, { k: "p", t: "one", l: "Pokazí sa:", o: [["kabel", "kábel k 1 počítaču / 1 úsek"], ["stred", "centrálny prvok (prepínač / hlavný kábel)"]] }],
    f(s) { const n = s.t === "hviezda" ? (s.p === "kabel" ? 1 : 8) : s.t === "zbernica" ? 8 : (s.p === "kabel" ? 0 : 8);
      return { html: `<div class="sx-lab-grid">${[...Array(8).keys()].map(i => `<span>${i < n ? "❌" : "💻"}</span>`).join("")}</div>`, reads: [["bez spojenia", n + " / 8", 1, n > 1]], v: { n, t: s.t, p: s.p } }; },
    d: s => `${s.t}, ${s.p} → výpadok ${s.n}`,
    g: [G("Ukáž, prečo je <b>hviezda</b> odolná: pokazí sa jeden kábel a vypadne len 1 počítač.", s => s.t === "hviezda" && s.p === "kabel", "hviezda + kábel"),
        G("Ukáž slabinu <b>zbernice</b>.", s => s.t === "zbernica", "jeden poškodený kábel vyradí všetkých"),
        Q("Akú topológiu má väčšina dnešných sietí LAN?", ["hviezda", "zbernica", "kruh", "žiadnu"], "hviezda s prepínačom")],
    memo: ["<b>Hviezda</b>: výpadok kábla vyradí 1 PC, výpadok prepínača všetkých."], vedel: "Kruhová topológia Token Ring sa používala v 80. a 90. rokoch." });

  /* 6.1 E-mail */
  add("b_hlavicka", { name: "Detektív hlavičky e-mailu", ic: "🔍",
    intro: "Prišiel e-mail „od banky“. Pozri sa na technické údaje v <b>hlavičke</b> a vyhodnoť, či je pravý.",
    c: [{ k: "od", t: "one", l: "Zobrazený odosielateľ:", o: [["banka", "Slovenská Banka &lt;info@slovenskabanka.sk&gt;"], ["podv", "Slovenská Banka &lt;security@slovenskabanka-overenie.top&gt;"]] }, { k: "spf", t: "one", l: "SPF/DKIM:", o: [["pass", "pass"], ["fail", "fail"]] }, { k: "rt", t: "one", l: "Reply-To:", o: [["rovnaky", "rovnaký ako odosielateľ"], ["iny", "anonym123@gmail.com"]] }],
    f(s) { const p = pct((s.od === "podv" ? 45 : 0) + (s.spf === "fail" ? 35 : 0) + (s.rt === "iny" ? 25 : 0)); return { html: meter("Podozrenie na podvod", p, 1), v: { p } }; },
    d: s => `podozrenie ${s.p} %`,
    g: [G("Nastav hlavičku <b>pravého</b> e-mailu banky (0 %).", s => s.p === 0, "skutočná doména, pass, rovnaký Reply-To"),
        G("Nastav hlavičku <b>typického phishingu</b> (100 %).", s => s.p === 100, "podivná doména, fail, iný Reply-To"),
        Q("Čo overuje <b>SPF</b>?", ["či server smie posielať poštu za danú doménu", "obsah prílohy", "heslo", "pravopis"], "oprávnený odosielajúci server")],
    memo: ["V hlavičke sleduj <b>skutočnú doménu</b>, výsledok <b>SPF/DKIM</b> a <b>Reply-To</b>."], vedel: "Zobrazené meno odosielateľa si môže podvodník napísať ľubovoľné." });

  add("b_priloha", { name: "Veľká príloha", ic: "📎",
    intro: "Posielaš spolužiakovi video k projektu. Väčšina poštových serverov prijme prílohu do <b>25 MB</b>. Vyber spôsob.",
    c: [{ k: "v", t: "one", l: "Súbor:", o: [["10", "prezentácia 10 MB"], ["300", "video 300 MB"]] }, { k: "sp", t: "one", l: "Pošlem:", o: [["pril", "ako prílohu"], ["zip", "zabalené v ZIP"], ["cloud", "odkaz na cloud (OneDrive)"]] }],
    f(s) { const mb = s.sp === "zip" ? +s.v * (s.v === "300" ? .98 : .9) : s.sp === "cloud" ? .01 : +s.v; const ok = mb <= 25; return { reads: [["veľkosť správy", nf(mb, 1) + " MB", 1, !ok]], out: [ok ? "ok" : "bad", ok ? "✅ Doručené." : "❌ Server správu odmietol – príloha je príliš veľká."], v: { ok, v: s.v, sp: s.sp } }; },
    d: s => `${s.v} MB, ${s.sp} → ${s.ok ? "doručené" : "odmietnuté"}`,
    g: [G("Pošli <b>video 300 MB</b> tak, aby prišlo.", s => s.v === "300" && s.ok, "odkaz na cloud"),
        G("Ukáž, že <b>ZIP</b> video nezmenší natoľko, aby prešlo.", s => s.v === "300" && s.sp === "zip", "video je už skomprimované"),
        Q("Prečo je odkaz na cloud často lepší ako príloha?", ["Správa je malá a súbor sa dá aktualizovať", "Je bezpečnejší vždy", "Príloha sa nedá otvoriť", "Netreba"], "veľkosť + aktuálnosť")],
    memo: ["Prílohy do ~<b>25 MB</b>, väčšie súbory cez <b>odkaz na cloud</b>."], vedel: "Príloha sa pri odoslaní zväčší asi o tretinu – kóduje sa do textu (Base64)." });

  /* 6.2 VoIP a TV */
  add("b_voip", { name: "Kvalita internetového hovoru", ic: "📞",
    intro: "Hovor cez internet (VoIP) potrebuje malé <b>oneskorenie</b> (latencia), stabilitu (<b>jitter</b>) a málo <b>stratených paketov</b>. Nastav linku a sleduj kvalitu (MOS 1 – 5).",
    c: [{ k: "lat", t: "one", l: "Latencia:", o: [["20", "20 ms"], ["150", "150 ms"], ["400", "400 ms"]] }, { k: "jit", t: "one", l: "Jitter:", o: [["5", "5 ms"], ["50", "50 ms"]] }, { k: "loss", t: "one", l: "Strata paketov:", o: [["0", "0 %"], ["3", "3 %"], ["10", "10 %"]] }],
    f(s) { let m = 4.4 - (+s.lat > 150 ? 1.4 : +s.lat > 50 ? .3 : 0) - (+s.jit > 30 ? .7 : 0) - (+s.loss * .18); m = Math.max(1, Math.round(m * 10) / 10);
      return { html: meter("Kvalita (MOS 5 = 100 %)", m / 5 * 100), reads: [["MOS", nf(m, 1), 1, m < 3.5]], out: m >= 4 ? ["ok", "😊 Hovor je čistý."] : m >= 3 ? ["warn", "😐 Občas sa ozvena a výpadky."] : ["bad", "😣 Ľudia si skáču do reči, slová sa strácajú."], v: { m } }; },
    d: s => `MOS ${nf(s.m, 1)}`,
    g: [G("Nastav linku s kvalitou <b>MOS aspoň 4,2</b>.", s => s.m >= 4.2, "20 ms, 5 ms, 0 %"),
        G("Ukáž linku, kde si ľudia <b>skáču do reči</b> (MOS pod 3).", s => s.m < 3, "vysoká latencia a strata"),
        Q("Čo je <b>latencia</b>?", ["čas, kým paket dorazí k príjemcovi", "rýchlosť sťahovania", "počet paketov", "hlasitosť"], "oneskorenie")],
    memo: ["Kvalitu hovoru určuje <b>latencia</b>, <b>jitter</b> a <b>strata paketov</b>, nie len rýchlosť."], vedel: "Pre hovor stačí asi 100 kbit/s, ale oneskorenie nad 150 ms už ruší." });

  add("b_iptv", { name: "IPTV a šírka pásma", ic: "📺",
    intro: "Doma je pripojenie a viac ľudí pozerá televíziu cez internet naraz. Nastav pripojenie a počet streamov.",
    c: [{ k: "net", t: "one", l: "Pripojenie:", o: [["20", "20 Mbit/s"], ["50", "50 Mbit/s"], ["300", "300 Mbit/s"]] }, { k: "hd", t: "num", l: "Streamy HD (8 Mbit/s):", min: 0, max: 4, def: 2, u: "" }, { k: "k4", t: "num", l: "Streamy 4K (25 Mbit/s):", min: 0, max: 3, def: 1, u: "" }],
    f(s) { const need = s.hd * 8 + s.k4 * 25; return { html: meter("Využitie linky", need / +s.net * 100, 1), reads: [["potrebné", need + " Mbit/s", 1, need > +s.net]], out: need > +s.net ? ["bad", "❌ Obraz sa seká."] : ["ok", "✅ Všetko plynulé."], v: { need, net: +s.net } }; },
    d: s => `${s.need} z ${s.net} Mbit/s`,
    g: [G("Pri <b>50 Mbit/s</b> pusti <b>4K stream</b> a čo najviac HD streamov bez sekania.", s => s.net === 50 && s.need <= 50 && s.need >= 49, "1× 4K + 3× HD = 49 Mbit/s"),
        Q("Čo je <b>IPTV</b>?", ["televízia prenášaná cez internetový protokol", "anténa", "satelit", "rádio"], "TV cez IP"),
        Q("Prečo 4K stream potrebuje viac ako HD?", ["Obraz má 4-krát viac pixelov", "Má viac zvukových stôp", "Je dlhší", "Nepotrebuje"], "viac údajov")],
    memo: ["Súčet streamov nesmie prekročiť <b>šírku pásma</b> pripojenia."], vedel: "Netflix odporúča pre 4K aspoň 15 – 25 Mbit/s na jeden stream." });

  /* 7.1 Komunikácia */
  add("b_formal", { name: "Formálny e-mail", ic: "📧",
    intro: "Píšeš e-mail pani riaditeľke so žiadosťou o uvoľnenie z vyučovania. Poskladaj ho.",
    c: [{ k: "pr", t: "one", l: "Predmet:", o: [["ziad", "Žiadosť o uvoľnenie – Jana Nová, II.A"], ["nic", "(bez predmetu)"], ["ahoj", "ahoj"]] }, { k: "osl", t: "one", l: "Oslovenie:", o: [["vaz", "Vážená pani riaditeľka,"], ["cau", "Čaute,"]] }, { k: "t", t: "one", l: "Text:", o: [["jasny", "dôvod, dátum a ospravedlnenie"], ["kratky", "„potrebujem voľno“"]] }, { k: "pod", t: "one", l: "Podpis:", o: [["cely", "S pozdravom Jana Nová, II.A"], ["nic", "(nič)"]] }],
    f(s) { const p = pct((s.pr === "ziad" ? 25 : 0) + (s.osl === "vaz" ? 25 : 0) + (s.t === "jasny" ? 25 : 0) + (s.pod === "cely" ? 25 : 0)); return { html: `<div class="sx-paper" style="font-size:13px"><b>Predmet:</b> ${{ ziad: "Žiadosť o uvoľnenie – Jana Nová, II.A", nic: "", ahoj: "ahoj" }[s.pr]}<hr>${s.osl === "vaz" ? "Vážená pani riaditeľka," : "Čaute,"}<br>${s.t === "jasny" ? "dovoľujem si Vás požiadať o uvoľnenie z vyučovania dňa 15. 1. 2027 z dôvodu súťaže. Ďakujem za pochopenie." : "potrebujem voľno"}<br>${s.pod === "cely" ? "S pozdravom<br>Jana Nová, II.A" : ""}</div>` + meter("Vhodnosť", p), v: { p } }; },
    d: s => `vhodnosť ${s.p} %`,
    g: [G("Napíš <b>úplne vhodný</b> formálny e-mail.", s => s.p === 100, "výstižný predmet, Vážená…, jasný text, podpis"),
        Q("Prečo písať výstižný <b>predmet</b>?", ["Adresát hneď vie, o čo ide, a nájde správu", "Je povinný zákonom", "Zrýchli odoslanie", "Netreba"], "orientácia"),
        Q("Akú adresu použiť na formálny e-mail?", ["školskú alebo s menom a priezviskom", "kocurik2009@…", "akúkoľvek", "bez adresy"], "seriózna adresa")],
    memo: ["Formálny e-mail: <b>predmet, oslovenie, jasný text, podpis</b>."], vedel: "Oslovenie „Vážená pani riaditeľka“ sa píše s čiarkou a text pokračuje malým písmenom." });

  add("b_stopa", { name: "Digitálna stopa", ic: "👣",
    intro: "O 5 rokov si ťa pred pohovorom vyhľadá zamestnávateľ. Vyber, čo si dnes zverejníš, a sleduj, čo nájde.",
    c: [{ k: "p", t: "multi", l: "Zverejním:", o: [["sutaz", "🏆 diplom zo súťaže"], ["party", "🍻 fotky z večierka"], ["nadavky", "🤬 nadávky v komentároch"], ["projekt", "💻 vlastný projekt na GitHube"], ["dobro", "🤝 dobrovoľníctvo"], ["klebety", "🗣️ ohováranie učiteľa"]] }],
    f(s) { const plus = ["sutaz", "projekt", "dobro"].filter(x => has(s.p, x)).length, minus = ["party", "nadavky", "klebety"].filter(x => has(s.p, x)).length; return { html: meter("Dojem zamestnávateľa", 50 + plus * 17 - minus * 25), v: { plus, minus } }; },
    d: s => `pozitívne ${s.plus}, negatívne ${s.minus}`,
    g: [G("Vytvor digitálnu stopu s <b>najlepším</b> dojmom.", s => s.plus === 3 && s.minus === 0, "súťaž, projekt, dobrovoľníctvo"),
        Q("Čo je <b>digitálna stopa</b>?", ["Všetko, čo o mne na internete zostane", "História prehliadača", "Heslo", "IP adresa"], "stopa na internete"),
        Q("Dá sa zmazaný príspevok úplne odstrániť z internetu?", ["Nie vždy – mohol ho niekto uložiť", "Áno, vždy", "Áno, po roku", "Nie je to treba"], "kópie")],
    memo: ["Digitálna stopa môže pomôcť (projekty, úspechy) aj uškodiť (nadávky, ohováranie)."], vedel: "Archív webu (web.archive.org) uchováva staré verzie stránok už od roku 1996." });

  /* 8.1 HTML a CSS */
  add("b_css", { name: "CSS naživo", ic: "🎨",
    intro: "HTML určuje <b>čo</b> je na stránke, <b>CSS</b> ako to vyzerá. Nastav vlastnosti nadpisu a sleduj kód aj výsledok.",
    c: [{ k: "c", t: "one", l: "color:", o: [["#16213A", "tmavá"], ["#2F5BEA", "modrá"], ["#C0392B", "červená"]] }, { k: "fs", t: "one", l: "font-size:", o: [["16px", "16px"], ["32px", "32px"], ["48px", "48px"]] }, { k: "ta", t: "one", l: "text-align:", o: [["left", "left"], ["center", "center"]] }, { k: "bg", t: "one", l: "background:", o: [["none", "nič"], ["#FFE082", "žltá"]] }],
    f(s) { return { html: `<div class="sx-split"><div class="sx-code">h1 {<br>&nbsp; color: ${s.c};<br>&nbsp; font-size: ${s.fs};<br>&nbsp; text-align: ${s.ta};${s.bg !== "none" ? `<br>&nbsp; background: ${s.bg};` : ""}<br>}</div><div class="sx-browser"><div style="color:${s.c};font-size:${s.fs};text-align:${s.ta};background:${s.bg === "none" ? "transparent" : s.bg};font-weight:700">Môj web</div></div></div>`, v: { c: s.c, fs: s.fs, ta: s.ta, bg: s.bg } }; },
    d: s => `color ${s.c}, ${s.fs}, ${s.ta}, bg ${s.bg}`,
    g: [G("Nastav <b>modrý</b> nadpis veľkosti <b>32px</b> na <b>stred</b>.", s => s.c === "#2F5BEA" && s.fs === "32px" && s.ta === "center", "color modrá, 32px, center"),
        Q("Kde sa najčastejšie píše CSS?", ["do samostatného súboru .css prepojeného cez &lt;link&gt;", "do obrázka", "do URL", "do názvu súboru"], "externý štýl"),
        Q("Čo znamená skratka <b>CSS</b>?", ["Cascading Style Sheets", "Computer Style System", "Color Size Shape", "Code Site Server"], "kaskádové štýly")],
    memo: ["<b>HTML</b> = štruktúra, <b>CSS</b> = vzhľad (farby, veľkosti, rozloženie)."], vedel: "Aj gymrs.eu má vzhľad hodín v jednom súbore sablona.css – zmena platí pre všetky hodiny." });

  add("b_https", { name: "Zámok HTTPS", ic: "🔒",
    intro: "Nastav, ako je stránka zabezpečená, a sleduj, čo ukáže prehliadač v adresnom riadku.",
    c: [{ k: "p", t: "one", l: "Protokol:", o: [["http", "http"], ["https", "https"]] }, { k: "cert", t: "one", l: "Certifikát:", o: [["ok", "platný"], ["exp", "vypršaný"], ["cudzi", "pre inú doménu"]] }, { k: "mix", t: "one", l: "Obrázky na stránke:", o: [["https", "cez https"], ["http", "cez http (zmiešaný obsah)"]] }],
    f(s) { let r; if (s.p === "http") r = ["bad", "⚠️ Nezabezpečené – heslá idú nešifrovane."]; else if (s.cert !== "ok") r = ["bad", "⛔ Prehliadač varuje: Pripojenie nie je súkromné."]; else if (s.mix === "http") r = ["warn", "🔓 Zámok je prečiarknutý – časť obsahu nie je šifrovaná."]; else r = ["ok", "🔒 Pripojenie je zabezpečené."];
      return { html: `<div class="sx-addr">${r[0] === "ok" ? "🔒" : "⚠️"} ${s.p}://skola.sk/prihlasenie</div>`, out: r, v: { ok: r[0] === "ok" } }; },
    d: s => s.ok ? "zabezpečené" : "nezabezpečené",
    g: [G("Nastav stránku, pri ktorej prehliadač ukáže <b>zámok bez varovania</b>.", s => s.ok, "https, platný certifikát, obrázky cez https"),
        Q("Čo zaručuje zámok 🔒?", ["Spojenie je šifrované a stránka má platný certifikát pre doménu", "Stránka je poctivá a nie je podvod", "Stránka nemá vírusy", "Nič"], "šifrovanie, nie poctivosť"),
        Q("Môže mať aj podvodná stránka zámok?", ["Áno, certifikát si môže vybaviť ktokoľvek", "Nie, nikdy", "Len v USA", "Len cez http"], "áno")],
    memo: ["<b>HTTPS</b> šifruje spojenie; zámok nehovorí nič o poctivosti stránky."], vedel: "Certifikát zadarmo vydáva napríklad Let's Encrypt – preto má dnes zámok skoro každá stránka." });

  /* 8.2 WYSIWYG */
  add("b_bloky", { name: "Blokový editor", ic: "🧱",
    intro: "Moderné WYSIWYG editory (WordPress, Google Sites) skladajú stránku z <b>blokov</b>. Poskladaj stránku o školskom výlete.",
    c: [{ k: "s", t: "seq", l: "Bloky:", o: [["nad", "Nadpis"], ["odst", "Odsek"], ["gal", "Galéria"], ["tl", "Tlačidlo „Prihláška“"], ["map", "Mapa"], ["vid", "Video"]] }],
    f(s) { const ok = s.s[0] === "nad" && s.s.includes("odst") && s.s.includes("tl") && s.s.length >= 4; const I = { nad: "<h3 style='margin:2px 0'>Výlet do Tatier</h3>", odst: "<p style='margin:2px 0'>Ideme 5. júna…</p>", gal: "🖼️🖼️🖼️", tl: "<span style='background:#2F5BEA;color:#fff;border-radius:6px;padding:2px 10px'>Prihláška</span>", map: "🗺️", vid: "▶️ video" };
      return { html: `<div class="sx-browser">${s.s.map(x => `<div>${I[x]}</div>`).join("") || "<i>prázdna stránka</i>"}</div>`, v: { ok, n: s.s.length } }; },
    d: s => `${s.n} blokov${s.ok ? ", dobrá štruktúra" : ""}`,
    g: [G("Poskladaj stránku: <b>nadpis</b> na začiatku, <b>odsek</b>, <b>tlačidlo</b> a aspoň 4 bloky.", s => s.ok, "Nadpis → Odsek → Galéria → Tlačidlo"),
        Q("Čo vytvorí blok „Nadpis“ v kóde?", ["značku &lt;h2&gt; (alebo inú hX)", "&lt;img&gt;", "&lt;table&gt;", "nič"], "hX"),
        Q("Aká je výhoda blokov?", ["Prvky sa ľahko presúvajú a vyzerajú jednotne", "Stránka je väčšia", "Netreba internet", "Je to rýchlejšie pre server"], "jednoduchosť")],
    memo: ["Blokový editor skladá stránku z <b>blokov</b>; za každým je HTML."], vedel: "Editor Gutenberg vo WordPresse je pomenovaný po vynálezcovi kníhtlače." });

  add("b_seo", { name: "Ako stránka vyzerá vo vyhľadávači", ic: "🔎",
    intro: "Vo vyhľadávaní sa zobrazí <b>titulok</b> (title) a <b>popis</b> (meta description). Nastav ich a sleduj náhľad.",
    c: [{ k: "t", t: "one", l: "Title:", o: [["dobry", "Výlet do Tatier 2027 – Gymnázium I. Kraska"], ["kratky", "Domov"], ["dlhy", "Výlet do Tatier 2027 pre všetkých žiakov nášho gymnázia v Rimavskej Sobote s programom a cenou"]] }, { k: "d", t: "one", l: "Description:", o: [["dobry", "Program, cena a prihláška na školský výlet do Vysokých Tatier 5. – 7. júna."], ["ziadny", "(žiadny)"]] }],
    f(s) { const T = { dobry: "Výlet do Tatier 2027 – Gymnázium I. Kraska", kratky: "Domov", dlhy: "Výlet do Tatier 2027 pre všetkých žiakov nášho gymnázia v Rimavskej …" }[s.t], D = s.d === "dobry" ? "Program, cena a prihláška na školský výlet do Vysokých Tatier 5. – 7. júna." : "Ideme 5. júna… Menu Domov O škole Kontakt…";
      const p = (s.t === "dobry" ? 60 : 15) + (s.d === "dobry" ? 40 : 0);
      return { html: `<div class="sx-browser"><div style="color:#1a0dab;font-size:17px">${T}</div><div style="color:#006621;font-size:12px">gymrs.sk › vylet</div><div style="font-size:13px;color:#545454">${D}</div></div>` + meter("Šanca na kliknutie", p), v: { p } }; },
    d: s => `šanca ${s.p} %`,
    g: [G("Nastav titulok aj popis tak, aby bol výsledok <b>najlákavejší</b>.", s => s.p === 100, "výstižný title do ~60 znakov a popis"),
        Q("Prečo nedať do title len „Domov“?", ["Vo výsledkoch nikto nespozná, o čom stránka je", "Je to zakázané", "Domov je dlhé", "Nevadí"], "výstižnosť"),
        Q("Kde v HTML je značka &lt;title&gt;?", ["v &lt;head&gt;", "v &lt;body&gt;", "v &lt;footer&gt;", "v CSS"], "head")],
    memo: ["<b>title</b> a <b>meta description</b> určujú, ako stránka vyzerá vo vyhľadávači."], vedel: "Dlhý titulok vyhľadávač skráti trojbodkou – zmestí sa asi 60 znakov." });

  /* 9.1 E-kancelária */
  add("b_spolupraca", { name: "Spolupráca na dokumente", ic: "👩‍💻",
    intro: "Dvaja spolužiaci upravujú <b>ten istý odsek</b> referátu. Nastav, ako pracujú, a sleduj, či vznikne konflikt.",
    c: [{ k: "kde", t: "one", l: "Dokument:", o: [["cloud", "v cloude (Word online / Google Dokumenty)"], ["mail", "posielaný e-mailom tam a späť"]] }, { k: "sim", t: "one", l: "Upravujú:", o: [["naraz", "naraz"], ["postupne", "postupne"]] }, { k: "kom", t: "one", l: "Komunikácia:", o: [["kom", "komentáre a sledovanie zmien"], ["nic", "nič"]] }],
    f(s) { let r; if (s.kde === "mail" && s.sim === "naraz") r = ["bad", "💥 Vznikli dve rôzne verzie – niekto prepíše prácu druhého."]; else if (s.kde === "mail") r = ["warn", "📧 Funguje, ale je to pomalé a ľahko sa pomýli verzia."]; else r = s.kom === "kom" ? ["ok", "✅ Úpravy sa spájajú naživo a vidno, kto čo zmenil."] : ["warn", "⚠️ Funguje, ale nikto nevie, prečo sa text zmenil."];
      return { out: r, v: { ok: r[0] === "ok", kde: s.kde, sim: s.sim } }; },
    d: s => `${s.kde}, ${s.sim} → ${s.ok ? "bez problémov" : "problém"}`,
    g: [G("Nastav spoluprácu <b>bez problémov</b> pri úpravách naraz.", s => s.ok && s.sim === "naraz", "cloud, naraz, komentáre a sledovanie zmien"),
        G("Ukáž, prečo posielanie e-mailom tam a späť zlyhá.", s => s.kde === "mail" && s.sim === "naraz", "e-mail + naraz"),
        Q("Čo je <b>história verzií</b>?", ["Uložené staršie stavy dokumentu, ku ktorým sa dá vrátiť", "Kôš", "Záloha disku", "Zoznam autorov"], "verzie")],
    memo: ["Spolupráca: dokument v <b>cloude</b>, <b>komentáre</b>, <b>sledovanie zmien</b>, história verzií."], vedel: "V Google Dokumentoch naraz môže písať až 100 ľudí." });

  const EG = [["e1", "výpis z registra trestov"], ["e2", "daňové priznanie"], ["e3", "objednanie k lekárovi"], ["e4", "elektronická schránka a podania na úrad"]];
  add("b_egov", { name: "E-government – kde to vybavím?", ic: "🏛️",
    intro: "Mnoho vecí sa dá vybaviť elektronicky. Ku každej službe priraď portál.",
    c: [{ k: "m", t: "each", l: "Služba → portál:", i: EG, o: [["slov", "slovensko.sk"], ["fs", "financnasprava.sk"], ["ezdrav", "ezdravie / objednanie online"], ["mv", "minv.sk / slovensko.sk (register trestov)"]] }],
    f(s) { const A = { e1: "mv", e2: "fs", e3: "ezdrav", e4: "slov" }, n = EG.filter(([k]) => s.m[k] === A[k]).length; return { html: meter("Správne", n * 25), v: { n } }; },
    d: s => `správne ${s.n} zo 4`,
    g: [G("Priraď portál ku <b>všetkým 4</b> službám.", s => s.n === 4, "register trestov – MV, dane – finančná správa, lekár – ezdravie, schránka – slovensko.sk"),
        Q("Čo potrebuješ na prihlásenie do slovensko.sk?", ["občiansky preukaz s čipom (eID) a BOK, alebo mobilný kľúč", "len e-mail", "heslo od Wi-Fi", "nič"], "eID"),
        Q("Aká je výhoda e-governmentu?", ["Vybavím veci z domu bez čakania na úrade", "Je to vždy rýchlejšie", "Netreba sa prihlasovať", "Nemá výhody"], "pohodlie")],
    memo: ["E-government: <b>slovensko.sk</b>, finančná správa, ezdravie – prihlásenie cez <b>eID</b>."], vedel: "Elektronickú schránku na slovensko.sk má každá firma aj občan." });

  /* 9.2 IKT v športe a umení */
  add("b_zony", { name: "Tepové zóny tréningu", ic: "❤️",
    intro: "Športové hodinky delia tréning do <b>tepových zón</b> podľa maximálnej tepovej frekvencie (odhad 220 − vek). Nastav vek a tep.",
    c: [{ k: "v", t: "num", l: "Vek:", min: 14, max: 60, s: 2, def: 16, u: "rokov" }, { k: "t", t: "num", l: "Aktuálny tep:", min: 80, max: 210, s: 10, def: 110, u: "/min" }],
    f(s) { const mx = 220 - s.v, p = s.t / mx * 100, z = p < 60 ? 1 : p < 70 ? 2 : p < 80 ? 3 : p < 90 ? 4 : 5; const N = ["", "zahriatie", "spaľovanie tukov", "aeróbna (vytrvalosť)", "anaeróbna (rýchlosť)", "maximum"];
      return { html: `<div class="sx-zones">${[1, 2, 3, 4, 5].map(i => `<span class="${i === z ? "on" : ""}">${i}</span>`).join("")}</div>`, reads: [["max. tep", mx + " /min"], ["% max.", Math.round(p) + " %"], ["zóna", z + " – " + N[z], 1]], v: { z, v: s.v } }; },
    d: s => `zóna ${s.z} pri veku ${s.v}`,
    g: [G("Ako 16-ročný nastav tep v <b>zóne 3</b> (vytrvalosť).", s => s.v === 16 && s.z === 3, "150 – 160 /min (204 × 0,7 – 0,8)"),
        Q("Ako hodinky merajú tep?", ["optický senzor sleduje prietok krvi svetlom", "mikrofón", "GPS", "teplomer"], "optika"),
        Q("Na čo sú tréningové dáta užitočné?", ["Vidím pokrok a vyhnem sa pretrénovaniu", "Na nič", "Na reklamu", "Na hry"], "analýza")],
    memo: ["Max. tep ≈ <b>220 − vek</b>; zóny 1 – 5 podľa % maxima."], vedel: "Profesionálne tímy zbierajú dáta z hrudných pásov všetkých hráčov počas tréningu." });

  add("b_prompt", { name: "Zadanie pre AI generátor obrázkov", ic: "🖌️",
    intro: "AI vytvorí obrázok podľa <b>textového zadania (promptu)</b>. Poskladaj prompt na plagát školského koncertu a sleduj, aký presný bude výsledok.",
    c: [{ k: "e", t: "multi", l: "Prompt obsahuje:", o: [["co", "čo: gitarista na pódiu"], ["styl", "štýl: plochá ilustrácia, pastelové farby"], ["form", "formát: plagát na výšku"], ["txt", "miesto na nápis hore"], ["meno", "„v štýle konkrétneho žijúceho umelca“"]] }],
    f(s) { const p = pct(["co", "styl", "form", "txt"].filter(x => has(s.e, x)).length * 25); return { html: meter("Presnosť výsledku", p), out: has(s.e, "meno") ? ["warn", "⚠️ Napodobňovanie štýlu konkrétneho žijúceho autora je eticky sporné – radšej opíš štýl slovami."] : null, v: { p, meno: has(s.e, "meno") } }; },
    d: s => `presnosť ${s.p} %`,
    g: [G("Poskladaj prompt so <b>100 %</b> presnosťou a bez napodobňovania konkrétneho umelca.", s => s.p === 100 && !s.meno, "čo, štýl, formát, miesto na nápis"),
        Q("Čo treba pri AI obrázku v školskej práci uviesť?", ["že bol vytvorený pomocou AI a akým nástrojom", "nič", "len svoje meno", "cenu"], "transparentnosť"),
        Q("Prečo býva text na AI obrázkoch pokazený?", ["Model kreslí tvary písmen, ale „nerozumie“ pravopisu", "Je to úmysel", "Chýba internet", "Nebýva"], "obmedzenie modelu")],
    memo: ["Dobrý prompt: <b>čo, štýl, formát, kompozícia</b>. Použitie AI <b>uveď</b>."], vedel: "Grafici AI obrázok často použijú len ako náčrt a výsledok dokreslia sami." });

  /* 9.3 E-learning */
  add("b_lms", { name: "Odovzdanie úlohy v e-learningu", ic: "📚",
    intro: "V systéme (Teams, Classroom, Moodle) máš úlohu s termínom <b>v piatok 19:00</b>. Nastav, kedy a ako odovzdáš.",
    c: [{ k: "kedy", t: "one", l: "Odovzdám:", o: [["st", "v stredu"], ["pi1855", "v piatok 18:55"], ["pi1910", "v piatok 19:10"]] }, { k: "sub", t: "one", l: "Súbor:", o: [["pdf", "PDF so správnym názvom"], ["nic", "zabudnem priložiť, kliknem Odovzdať"]] }, { k: "net", t: "one", l: "Wi-Fi v piatok večer:", o: [["ok", "funguje"], ["vypadok", "vypadne o 18:50"]] }],
    f(s) { let r; if (s.sub === "nic") r = ["bad", "❌ Odovzdal si prázdnu úlohu."]; else if (s.kedy === "pi1910") r = ["warn", "⏰ Odovzdané po termíne – označené ako neskoro."]; else if (s.kedy === "pi1855" && s.net === "vypadok") r = ["bad", "📡 Nestihol si – výpadok internetu."]; else r = ["ok", "✅ Odovzdané včas."];
      return { out: r, v: { ok: r[0] === "ok", kedy: s.kedy, net: s.net } }; },
    d: s => `${s.kedy}, ${s.ok ? "včas" : "problém"}`,
    g: [G("Odovzdaj úlohu <b>včas</b> aj keď v piatok vypadne Wi-Fi.", s => s.ok && s.net === "vypadok", "odovzdať v stredu s PDF"),
        Q("Prečo neodovzdávať na poslednú chvíľu?", ["Môže sa niečo pokaziť (internet, súbor) a nestihnem to", "Učiteľ to nevidí", "Systém to zakazuje", "Netreba sa báť"], "rezerva"),
        Q("Čo je <b>LMS</b>?", ["systém na riadenie výučby (úlohy, materiály, známky)", "druh súboru", "antivírus", "sociálna sieť"], "Learning Management System")],
    memo: ["V e-learningu sleduj <b>termíny</b>, kontroluj <b>prílohu</b> a odovzdávaj s rezervou."], vedel: "Moodle vznikol v Austrálii a je zadarmo – používajú ho tisíce univerzít." });

  add("b_onlinehod", { name: "Online hodina", ic: "💻",
    intro: "Máš online hodinu. Nastav, ako sa zúčastníš, a sleduj, koľko si z nej odnesieš.",
    c: [{ k: "a", t: "multi", l: "Počas hodiny:", o: [["cam", "📷 mám zapnutú kameru, keď treba"], ["mik", "🔇 mikrofón stlmený, kým nehovorím"], ["ruka", "✋ používam „zdvihnúť ruku“"], ["hra", "🎮 popri tom hrám hru"], ["pozn", "📝 robím si poznámky"], ["postel", "🛏️ ležím v posteli"]] }],
    f(s) { const p = pct(40 + ["cam", "mik", "ruka", "pozn"].filter(x => has(s.a, x)).length * 15 - (has(s.a, "hra") ? 40 : 0) - (has(s.a, "postel") ? 20 : 0)); return { html: meter("Čo si odnesieš z hodiny", p), v: { p } }; },
    d: s => `prínos ${s.p} %`,
    g: [G("Zúčastni sa online hodiny so <b>100 %</b> prínosom.", s => s.p === 100, "kamera, stlmený mikrofón, zdvihnúť ruku, poznámky"),
        Q("Ako dať najavo, že chceš hovoriť, bez skákania do reči?", ["funkcia zdvihnúť ruku", "zapnem hudbu", "napíšem veľkými písmenami", "odídem"], "zdvihnutá ruka"),
        Q("Čo je výhoda e-learningu?", ["Materiály a záznamy sú dostupné kedykoľvek", "Netreba sa učiť", "Nie sú termíny", "Je bez učiteľa"], "dostupnosť")],
    memo: ["Online hodina: <b>stlmený mikrofón</b>, zdvihnutá ruka, aktívna účasť, poznámky."], vedel: "Únava z videohovorov má vlastný názov – Zoom fatigue." });

  const css = `.sx-pyr{display:flex;flex-direction:column;align-items:center;gap:3px}.sx-pyr div{background:#E3F4F8;border:1px solid #0B6F8A;border-radius:6px;padding:4px;text-align:center;font-size:13px}.sx-pyr div.on{background:#0F766E;color:#fff;font-weight:700}
  .sx-snap{display:grid;gap:4px;height:150px;border:2px solid #566381;border-radius:8px;padding:4px;background:#2F5BEA}.sx-snap.n2{grid-template-columns:1fr 1fr}.sx-snap.n3{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}.sx-snap.n3 div:first-child{grid-row:span 2}.sx-snap.n4{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}.sx-snap div{background:#fff;border-radius:4px;display:flex;align-items:center;justify-content:center;font-size:13px}
  .sx-wires{display:flex;gap:4px;height:60px;padding:6px;background:#EEF1F6;border-radius:8px}.sx-wires span{flex:1;border-radius:4px;border:1px solid #999}
  .w-oranžovobiely{background:repeating-linear-gradient(0deg,#F57C00 0 6px,#fff 6px 12px)}.w-oranžový{background:#F57C00}.w-zelenobiely{background:repeating-linear-gradient(0deg,#388E3C 0 6px,#fff 6px 12px)}.w-modrý{background:#1E88E5}.w-modrobiely{background:repeating-linear-gradient(0deg,#1E88E5 0 6px,#fff 6px 12px)}.w-zelený{background:#388E3C}.w-hnedobiely{background:repeating-linear-gradient(0deg,#6D4C41 0 6px,#fff 6px 12px)}.w-hnedý{background:#6D4C41}
  .sx-tester{display:flex;gap:6px;margin:6px 0}.sx-tester span{width:30px;height:30px;border-radius:50%;background:#C0392B;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700}.sx-tester span.ok{background:#12805A}
  .sx-zones{display:flex;gap:4px}.sx-zones span{flex:1;text-align:center;padding:8px;border-radius:6px;background:#E3E8F0;font-weight:700}.sx-zones span:nth-child(1).on{background:#9AA6B8}.sx-zones span:nth-child(2).on{background:#1E88E5;color:#fff}.sx-zones span:nth-child(3).on{background:#12805A;color:#fff}.sx-zones span:nth-child(4).on{background:#F2A516}.sx-zones span:nth-child(5).on{background:#C0392B;color:#fff}`;
  const st = document.createElement("style"); st.textContent = css; (document.head || document.documentElement).appendChild(st);
})();
/* ===== SIMULÁTORY – pohyblivé animácie (plátno so živou animáciou) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, mk = window.SIMDU.P.mk;
  const MEM = {}; window.SIMDU.MEM = MEM;
  const RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- engine ---------- */
  function loop(now) {
    const cvs = document.querySelectorAll("canvas[data-simanim]");
    cvs.forEach(cv => {
      const tid = cv.dataset.simanim, spec = SIMS[tid.slice(4)];
      if (!spec || !spec.an) return;
      const r = cv.getBoundingClientRect();
      if (!r.width || r.bottom < -50 || r.top > innerHeight + 50) return;
      const port = !!(spec.an.pw && r.width < 520), W = port ? spec.an.pw : spec.an.w, Hh = port ? spec.an.ph : spec.an.h, dpr = Math.min(2, window.devicePixelRatio || 1);
      const pw = Math.round(r.width * dpr), ph = Math.round(r.width * Hh / W * dpr);
      cv._L = { W, H: Hh, port };
      if (cv.dataset.ar !== W + "/" + Hh) { cv.dataset.ar = W + "/" + Hh; cv.style.aspectRatio = W + "/" + Hh; }
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      const ctx = cv.getContext("2d"); ctx.setTransform(pw / W, 0, 0, ph / Hh, 0, 0);
      const box = window.SIMDU.state(tid);
      let m = MEM[tid]; if (!m) m = MEM[tid] = { last: now }; m.tid = tid;
      const st = (box && box.st) || m.st0 || (m.st0 = spec.init());
      const t = now / 1000, sig = JSON.stringify(st);
      if (m.sig !== sig) { m.sig = sig; m.tc = t; if (spec.an.change) spec.an.change(m, st, t); }
      const dt = Math.min(0.05, (now - m.last) / 1000); m.last = now;
      ctx.clearRect(0, 0, W, Hh);
      try { spec.an.frame(ctx, W, Hh, RM ? m.tc + 99 : t, dt, st, m, port); } catch (e) { if (!m.err) { m.err = 1; console.error("sim anim", tid, e); } }
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  /* ---------- ovládanie priamo v scéne (myš aj dotyk) ---------- */
  const stOf = (tid, spec) => { const b = window.SIMDU.state(tid), m = MEM[tid] || (MEM[tid] = { last: performance.now() }); return [(b && b.st) || m.st0 || (m.st0 = spec.init()), m]; };
  const lp = (cv, X, Y) => { const r = cv.getBoundingClientRect(), L = cv._L; return [(X - r.left) * L.W / r.width, (Y - r.top) * L.H / r.height]; };
  const cvOf = e => { const cv = e.target && e.target.closest ? e.target.closest("canvas[data-simanim]") : null; if (!cv || !cv._L) return null; const spec = SIMS[cv.dataset.simanim.slice(4)]; return spec && spec.an && spec.an.ptr ? [cv, spec] : null; };
  let ACT = null;
  const call = (type, cv, spec, X, Y) => { const tid = cv.dataset.simanim, [st, m] = stOf(tid, spec), [x, y] = lp(cv, X, Y); return spec.an.ptr(type, x, y, m, st, tid, cv._L.port, performance.now() / 1000); };
  document.addEventListener("pointerdown", e => { const o = cvOf(e); if (!o) return; if (call("down", o[0], o[1], e.clientX, e.clientY)) { ACT = o; try { o[0].setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); } });
  document.addEventListener("pointermove", e => { if (ACT) { call("move", ACT[0], ACT[1], e.clientX, e.clientY); e.preventDefault(); return; } const o = cvOf(e); if (o && e.pointerType === "mouse") o[0].style.cursor = call("hover", o[0], o[1], e.clientX, e.clientY) ? "grab" : "default"; });
  const end = e => { if (!ACT) return; const o = ACT; ACT = null; call(e.type === "pointercancel" ? "cancel" : "up", o[0], o[1], e.clientX, e.clientY); };
  document.addEventListener("pointerup", end); document.addEventListener("pointercancel", end);
  document.addEventListener("touchstart", e => { const o = cvOf(e); if (!o || e.touches.length !== 1) return; if (call("hit", o[0], o[1], e.touches[0].clientX, e.touches[0].clientY)) e.preventDefault(); }, { passive: false });

  /* ---------- kresliace pomôcky ---------- */
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const D = {
    rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); },
    box(c, x, y, w, h, r, fill, stroke, lw) { D.rr(c, x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.lineWidth = lw || 2; c.strokeStyle = stroke; c.stroke(); } },
    t(c, s, x, y, o = {}) { c.font = `${o.b ? "700 " : ""}${o.s || 13}px ${FONT}`; c.fillStyle = o.c || "#16213A"; c.textAlign = o.a || "center"; c.textBaseline = o.bl || "middle"; c.globalAlpha = o.al === undefined ? 1 : o.al; c.fillText(s, x, y); c.globalAlpha = 1; },
    e(c, s, x, y, size, al) { D.t(c, s, x, y, { s: size, al }); },
    lerp: (a, b, u) => a + (b - a) * u,
    ease: u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2,
    cl: (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
    arrow(c, x1, y1, x2, y2, col, lw, dash, pad) {
      const a = Math.atan2(y2 - y1, x2 - x1); pad = pad || 0;
      x1 += Math.cos(a) * pad; y1 += Math.sin(a) * pad; x2 -= Math.cos(a) * pad; y2 -= Math.sin(a) * pad;
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw || 2; c.setLineDash(dash || []);
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
      c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 10 * Math.cos(a - .45), y2 - 10 * Math.sin(a - .45)); c.lineTo(x2 - 10 * Math.cos(a + .45), y2 - 10 * Math.sin(a + .45)); c.closePath(); c.fill();
    },
    edge(x1, y1, x2, y2, hw, hh, gap) { const dx = x2 - x1, dy = y2 - y1, k = Math.min(hw / Math.abs(dx || 1e-9), hh / Math.abs(dy || 1e-9)), L = Math.hypot(dx, dy); return k * L + (gap || 4); },
    arrowBox(c, A, B, hw, hh, col, lw, dash) { const a = Math.atan2(B[1] - A[1], B[0] - A[0]), p1 = D.edge(A[0], A[1], B[0], B[1], hw, hh), p2 = D.edge(B[0], B[1], A[0], A[1], hw, hh);
      D.arrow(c, A[0] + Math.cos(a) * p1, A[1] + Math.sin(a) * p1, B[0] - Math.cos(a) * p2, B[1] - Math.sin(a) * p2, col, lw, dash, 0); },
    status(c, W, H, txt, kind) { const col = { ok: ["#E7F6EE", "#12805A"], bad: ["#FDECEA", "#C0392B"], warn: ["#FFF6E0", "#9A6A00"] }[kind] || ["#EEF1F6", "#3A4868"];
      let fs = 13; c.font = `700 ${fs}px ${FONT}`; while (fs > 10.5 && c.measureText(txt).width > W - 34) { fs -= .5; c.font = `700 ${fs}px ${FONT}`; }
      if (c.measureText(txt).width <= W - 34) { D.box(c, 10, H - 36, W - 20, 28, 10, col[0]); D.t(c, txt, W / 2, H - 22, { s: fs, b: 1, c: col[1] }); return; }
      const w = txt.split(" "), L = [""]; w.forEach(x => { const tr = (L[L.length - 1] + " " + x).trim(); if (c.measureText(tr).width > W - 34 && L[L.length - 1]) L.push(x); else L[L.length - 1] = tr; });
      const n = Math.min(3, L.length), h = 10 + n * (fs + 3); D.box(c, 10, H - 8 - h, W - 20, h, 10, col[0]); L.slice(0, 3).forEach((l, i) => D.t(c, l, W / 2, H - 8 - h + 6 + (fs + 3) * (i + .5), { s: fs, b: 1, c: col[1] })); },
    bg(c, W, H, top, bot) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top || "#F4F8FF"); g.addColorStop(1, bot || "#FFFFFF"); c.fillStyle = g; c.fillRect(0, 0, W, H); },
    rnd(seed) { let x = seed || 7; return () => (x = (x * 16807) % 2147483647) / 2147483647; }
  };
  window.SIMDU.D = D;
  const upgrade = (key, an) => { const old = SIMS[key]; if (!old) return; SIMS[key] = mk(Object.assign({}, old, { an })); };

  /* ======================================================================
     PRIMA 6.3 – Cesta dát pri spustení hry: dátové balíčky letia počítačom
     ====================================================================== */
  const DPL = { mon: [92, 92], cpu: [232, 196], disk: [338, 70], gpu: [462, 196], ram: [560, 84] }, DPP = { mon: [92, 84], disk: [268, 78], ram: [180, 208], cpu: [92, 336], gpu: [268, 336] };
  const DL = { disk: ["💾", "disk"], ram: ["📏", "RAM"], cpu: ["🧠", "procesor"], gpu: ["🎮", "grafika"], mon: ["🖥️", "monitor"] };
  const DA = ["disk", "ram", "cpu", "gpu", "mon"];
  upgrade("cestadat", { w: 640, h: 290, pw: 360, ph: 470,
    change(m) { m.pk = []; m.spawn = 0; m.glow = {}; m.pops = []; },
    frame(c, W, H, t, dt, st, m, port) {
      const DP = port ? DPP : DPL, p = st.s, fb = p.findIndex((x, i) => DA[i] !== x), good = fb < 0 ? p.length : fb, ok = p.length === 5 && good === 5;
      D.bg(c, W, H, "#EEF4FF", "#FBFCFF");
      // motherboard traces
      c.strokeStyle = "#DCE4F2"; c.lineWidth = 1; for (let i = 0; i < H / 26; i++) { c.beginPath(); c.moveTo(0, 30 + i * 26); c.lineTo(W, 30 + i * 26); c.stroke(); }
      // links of chosen path
      for (let i = 1; i < p.length; i++) { const a = DP[p[i - 1]], b = DP[p[i]], g = i < good;
        D.arrowBox(c, a, b, 52, 40, g ? "#12805A" : "#C0392B", g ? 4 : 3, g ? [] : [7, 6]); }
      // spawn & move packets
      if (p.length >= 1 && t - m.spawn > .42) { m.spawn = t; m.pk.push({ s: 0, d: 0, col: ["#2F5BEA", "#0F766E", "#7C3AED"][Math.floor(t * 3) % 3] }); }
      if (good === 0 && p.length) { if (!m.pk.length) {} m.pk.forEach(k => { m.pops.push({ x: DP[p[0]][0], y: DP[p[0]][1], t }); }); m.pk = []; }
      const nxt = [];
      m.pk.forEach(k => {
        if (k.s >= p.length - 1) { m.glow[p[p.length - 1]] = 1; return; }
        const a = DP[p[k.s]], b = DP[p[k.s + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        k.d += 240 * dt; m.glow[p[k.s]] = Math.max(m.glow[p[k.s]] || 0, .6);
        if (k.d >= L) { k.s++; k.d = 0; if (k.s >= good) { m.pops.push({ x: b[0], y: b[1], t }); return; } m.glow[p[k.s]] = 1; }
        nxt.push(k);
      });
      m.pk = nxt.slice(-40);
      // nodes
      DA.forEach(k => {
        const [x, y] = DP[k], gl = (m.glow[k] || 0); m.glow[k] = Math.max(0, gl - dt * 2.2);
        const idx = p.indexOf(k), right = idx >= 0 && idx < good;
        if (gl > 0) { c.globalAlpha = gl * .5; D.box(c, x - 56, y - 40, 112, 80, 18, right ? "#7EE2B0" : "#FFB3A8"); c.globalAlpha = 1; }
        if (k === "mon") {
          D.box(c, x - 52, y - 40, 104, 66, 8, "#1F2937", "#111827", 2); c.fillStyle = "#374151"; c.fillRect(x - 10, y + 26, 20, 10); c.fillRect(x - 24, y + 36, 48, 5);
          // screen
          c.save(); D.rr(c, x - 46, y - 34, 92, 54, 4); c.clip();
          if (ok) { const sky = c.createLinearGradient(0, y - 34, 0, y + 20); sky.addColorStop(0, "#7DD3FC"); sky.addColorStop(1, "#DBF4FF"); c.fillStyle = sky; c.fillRect(x - 46, y - 34, 92, 54);
            c.fillStyle = "#4ADE80"; c.fillRect(x - 46, y + 8, 92, 12); c.fillStyle = "#6B7280"; c.fillRect(x - 46, y + 2, 92, 8);
            for (let i = 0; i < 5; i++) { c.fillStyle = "#fff"; c.fillRect(x - 46 + ((i * 26 - t * 80) % 130 + 130) % 130 - 20, y + 5, 10, 2); }
            D.e(c, "🏎️", x - 8 + Math.sin(t * 2) * 14, y - 2, 18); D.e(c, "☁️", x + 30 - (t * 12) % 110, y - 22, 12);
          } else { c.fillStyle = "#0B1220"; c.fillRect(x - 46, y - 34, 92, 54);
            const pr = good / 5; D.box(c, x - 34, y - 2, 68, 8, 4, "#1F2B45"); if (pr) D.box(c, x - 34, y - 2, 68 * pr, 8, 4, "#38BDF8");
            D.t(c, "Načítava sa" + ".".repeat(1 + Math.floor(t * 2) % 3), x, y - 16, { s: 10, c: "#9FB3D9" }); }
          c.restore();
          D.t(c, "monitor", x, y + 52, { s: 12, b: 1, c: "#3A4868" });
        } else {
          D.box(c, x - 48, y - 32, 96, 64, 14, "#FFFFFF", right ? "#12805A" : idx >= 0 ? "#C0392B" : "#9AA6B8", 2.5);
          if (k === "disk") { c.save(); c.translate(x - 26, y - 4); c.rotate(p[0] === "disk" ? t * 8 : 0); c.strokeStyle = "#566381"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 13, 0, 6.29); c.stroke(); c.beginPath(); c.moveTo(0, 0); c.lineTo(12, 0); c.stroke(); c.restore(); D.e(c, "💾", x + 16, y - 6, 22); }
          else if (k === "cpu") { D.e(c, "🧠", x, y - 6, 24); if (gl > .3) for (let i = 0; i < 4; i++) D.t(c, "⚡", x - 30 + i * 20, y - 30 - Math.random() * 4, { s: 10 }); }
          else if (k === "gpu") { D.e(c, "🎮", x - 14, y - 6, 22); c.save(); c.translate(x + 22, y - 6); c.rotate(t * (gl > .2 ? 14 : 2)); c.fillStyle = "#566381"; for (let i = 0; i < 3; i++) { c.rotate(2.09); c.fillRect(0, -2, 10, 4); } c.restore(); }
          else D.e(c, DL[k][0], x, y - 6, 24);
          D.t(c, DL[k][1], x, y + 20, { s: 12, b: 1, c: "#3A4868" });
        }
        if (idx >= 0) { const bx = x + (k === "mon" ? 48 : 44), by = y - (k === "mon" ? 38 : 30); c.beginPath(); c.arc(bx, by, 11, 0, 6.29); c.fillStyle = right ? "#12805A" : "#C0392B"; c.fill(); D.t(c, String(idx + 1), bx, by + 1, { s: 12, b: 1, c: "#fff" }); }
      });
      // packets
      m.pk.forEach(k => { const a = DP[p[k.s]], b = DP[p[k.s + 1]]; if (!b) return; const L = Math.hypot(b[0] - a[0], b[1] - a[1]), u = k.d / L, x = D.lerp(a[0], b[0], u), y = D.lerp(a[1], b[1], u) + Math.sin(t * 9 + k.d) * 2;
        D.box(c, x - 9, y - 7, 18, 14, 4, k.s + 1 >= good ? "#E35D4F" : k.col); D.t(c, "01", x, y + .5, { s: 8, b: 1, c: "#fff" }); });
      // pops (stuck data)
      m.pops = m.pops.filter(q => t - q.t < .7).slice(-12);
      m.pops.forEach(q => { const u = (t - q.t) / .7; c.globalAlpha = 1 - u; c.strokeStyle = "#C0392B"; c.lineWidth = 3; c.beginPath(); c.arc(q.x, q.y, 10 + u * 34, 0, 6.29); c.stroke(); D.t(c, "✖", q.x, q.y - 44 - u * 10, { s: 18, b: 1, c: "#C0392B", al: 1 - u }); c.globalAlpha = 1; });
      D.status(c, W, H, !p.length ? "👇 Klikaj na kroky nižšie – dáta sa rozbehnú po tvojej ceste" : ok ? "✅ Dáta prešli celú cestu – hra beží!" : fb >= 0 ? `❌ Dáta uviazli – ${fb + 1}. krok nie je správne` : `⏳ Zatiaľ správne ${good} z 5 krokov – pokračuj`, !p.length ? "" : ok ? "ok" : fb >= 0 ? "bad" : "warn");
    } });

  /* ======================================================================
     PRIMA 8.1 – Ako sa šíri vírus: nákaza preskakuje medzi počítačmi
     ====================================================================== */
  const PCS = [], PCP = []; for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) PCS.push([92 + k * 152, 58 + r * 82]);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) PCP.push([68 + k * 112, 76 + r * 88]);
  const VEC = { usb: "💾", prilohy: "📎", crack: "🏴‍☠️" };
  upgrade("sirenie", { w: 640, h: 330, pw: 360, ph: 450,
    change(m, st, t) {
      let r = 1 + st.a.length * 3.5; if (st.av === "ano") r = Math.max(1, r / 4); const n = Math.min(12, Math.round(r));
      const R = D.rnd(11 + st.a.length * 7 + (st.av === "ano" ? 3 : 0)), order = PCS.map((p, i) => i).slice(1).sort((a, b) => Math.hypot(PCS[a][0] - 92, PCS[a][1] - 58) - Math.hypot(PCS[b][0] - 92, PCS[b][1] - 58));
      const inf = [0], healthy = order.slice(n - 1), att = [];
      const succ = order.slice(0, n - 1), blocked = st.av === "ano" ? st.a.length * 3 : 0;
      let si = 0, bi = 0; const tot = succ.length + blocked;
      for (let k = 0; k < tot; k++) {
        const doOk = si < succ.length && (bi >= blocked || (k % 2 === 0));
        const from = inf[Math.floor(R() * inf.length)], vec = st.a[k % Math.max(1, st.a.length)];
        if (doOk) { const to = succ[si++]; att.push({ from, to, ok: 1, vec }); inf.push(to); }
        else { const to = healthy[Math.floor(R() * healthy.length)]; bi++; att.push({ from, to, ok: 0, vec }); }
      }
      m.att = att; m.n = n; m.t0 = t; m.T = 1.4 + att.length * .62 + 2.6;
    },
    frame(c, W, H, t, dt, st, m, port) {
      const PC = port ? PCP : PCS, ROWS = port ? 4 : 3, RY = port ? 88 : 82, R0 = port ? 76 : 58;
      D.bg(c, W, H, "#F3F6FB", "#FFFFFF");
      const tl = (t - m.t0) % m.T, av = st.av === "ano", infAt = { 0: -1 };
      m.att.forEach((a, k) => { const t1 = 1.2 + k * .62 + .55; if (a.ok && infAt[a.to] === undefined) infAt[a.to] = t1; });
      // desks
      c.fillStyle = "#E2D3BF"; for (let r = 0; r < ROWS; r++) D.box(c, 14, R0 + 24 + r * RY, W - 28, 8, 4, "#D9C3A5");
      let cnt = 0;
      PC.forEach(([x, y], i) => {
        const ia = infAt[i], isInf = ia !== undefined && tl >= ia; if (isInf) cnt++;
        D.box(c, x - 36, y - 26, 72, 48, 6, "#1F2937"); c.fillStyle = "#374151"; c.fillRect(x - 6, y + 22, 12, 6);
        c.save(); D.rr(c, x - 31, y - 21, 62, 38, 3); c.clip();
        if (isInf) { const fl = .5 + .5 * Math.sin(t * 10 + i); c.fillStyle = `rgb(${170 + fl * 60},40,40)`; c.fillRect(x - 31, y - 21, 62, 38); D.e(c, "🦠", x + Math.sin(t * 6 + i) * 3, y - 2, 20); }
        else { c.fillStyle = "#2F5BEA"; c.fillRect(x - 31, y - 21, 62, 38); c.fillStyle = "#8FB0FF"; for (let q = 0; q < 3; q++) c.fillRect(x - 25 + q * 18, y - 14, 10, 8); c.fillStyle = "#1E3A8A"; c.fillRect(x - 31, y + 11, 62, 6); }
        c.restore();
        if (av && !isInf) D.e(c, "🛡️", x + 32, y - 22, 14);
        if (ia !== undefined && tl >= ia && tl < ia + .5) { const u = (tl - ia) / .5; c.globalAlpha = 1 - u; c.strokeStyle = "#C0392B"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 30 + u * 30, 0, 6.29); c.stroke(); c.globalAlpha = 1; }
      });
      // projectiles
      m.att.forEach((a, k) => {
        const s0 = 1.2 + k * .62, u = (tl - s0) / .55; if (u < 0 || u > (a.ok ? 1 : 1.6)) return;
        const A = PC[a.from], B = PC[a.to]; let x, y;
        if (u <= 1 || a.ok) { const e = D.ease(Math.min(1, u)); x = D.lerp(A[0], B[0], e); y = D.lerp(A[1], B[1], e) - Math.sin(e * Math.PI) * 50; }
        else { const v = u - 1; x = B[0] + v * 60 * Math.sign(A[0] - B[0] || 1); y = B[1] - 30 + v * 80; }
        D.e(c, VEC[a.vec] || "🦠", x, y, 20, a.ok || u <= 1 ? 1 : 1 - (u - 1) / .6);
        if (!a.ok && u > .85 && u < 1.3) { c.globalAlpha = .6; c.strokeStyle = "#12805A"; c.lineWidth = 4; c.beginPath(); c.arc(B[0], B[1], 38, 0, 6.29); c.stroke(); c.globalAlpha = 1; D.t(c, "ZABLOKOVANÉ", B[0], B[1] - 44, { s: 10, b: 1, c: "#12805A" }); }
      });
      D.box(c, 14, 8, 160, 24, 8, "#FFFFFF", "#9AA6B8", 1.5);
      D.t(c, `🦠 Nakazené: ${cnt} / 12`, 94, 20, { s: 13, b: 1, c: cnt > 3 ? "#C0392B" : "#12805A" });
      if (av) { D.box(c, W - 170, 8, 156, 24, 8, "#E7F6EE"); D.t(c, "🛡️ antivírus stráži", W - 92, 20, { s: 12, b: 1, c: "#12805A" }); }
      const done = tl > m.T - 2.6;
      D.status(c, W, H, !st.a.length ? "Vírus je na 1 počítači, ale nemá sa ako šíriť – vyber, čo žiaci robia" : done ? (m.n >= 12 ? "💥 Nakazená celá trieda!" : m.n === 1 ? "✅ Šírenie zastavené – nakazený ostal len 1 počítač" : `⚠️ Nakazených ${m.n} počítačov`) : "⏳ Vírus sa šíri…", !st.a.length ? "" : done ? (m.n >= 12 ? "bad" : m.n === 1 ? "ok" : "warn") : "warn");
    } });

  /* ======================================================================
     PRIMA 3.1 – Vyhľadávací robot: pavúk lezie po odkazoch
     ====================================================================== */
  const WEB = { start: ["zvieratka", "zoo"], zvieratka: ["psy", "macky"], zoo: ["bojnice"], psy: [], macky: ["psy"], bojnice: ["vylety"], vylety: [] };
  const NPL = { start: [66, 140], zvieratka: [210, 70], zoo: [210, 210], psy: [380, 38], macky: [380, 128], bojnice: [380, 218], vylety: [548, 218], tajna: [548, 74] };
  const NPP = { start: [180, 46], zvieratka: [90, 134], zoo: [270, 134], macky: [90, 234], psy: [200, 330], bojnice: [290, 234], vylety: [290, 422], tajna: [80, 422] };
  upgrade("robot", { w: 640, h: 340, pw: 360, ph: 560,
    change(m, st, t) {
      const vis = ["start"], mv = []; let cur = "start";
      st.path.forEach(p => { let src = null; for (let i = vis.length - 1; i >= 0; i--) if ((WEB[vis[i]] || []).includes(p)) { src = vis[i]; break; }
        if (src) { if (cur !== src) mv.push({ k: "back", a: cur, b: src, d: .45 }); mv.push({ k: "go", a: src, b: p, d: .95 }); vis.push(p); cur = p; }
        else mv.push({ k: "bad", a: cur, b: p, d: 1.1 }); });
      let tt = .6; mv.forEach(x => { x.s = tt; tt += x.d; }); m.mv = mv; m.T = tt + 2.4; m.t0 = t;
    },
    frame(c, W, H, t, dt, st, m, port) {
      const NP = port ? NPP : NPL;
      D.bg(c, W, H, "#F7F9FF", "#FFFFFF");
      const tl = (t - m.t0) % m.T, idx = new Set(["start"]), used = new Set();
      let sx = NP.start[0], sy = NP.start[1], blk = null, back = false;
      m.mv.forEach(x => { if (tl < x.s) return; const u = D.cl((tl - x.s) / x.d), A = NP[x.a], B = NP[x.b];
        if (x.k === "go") { const e = D.ease(u); sx = D.lerp(A[0], B[0], e); sy = D.lerp(A[1], B[1], e); if (u >= 1) { idx.add(x.b); used.add(x.a + ">" + x.b); } }
        else if (x.k === "back") { const e = D.ease(u); sx = D.lerp(A[0], B[0], e); sy = D.lerp(A[1], B[1], e); back = u < 1; }
        else { const e = u < .5 ? D.ease(u * 2) * .45 : (1 - D.ease((u - .5) * 2)) * .45; sx = D.lerp(A[0], B[0], e); sy = D.lerp(A[1], B[1], e); if (u > .35 && u < 1) blk = [D.lerp(A[0], B[0], .5), D.lerp(A[1], B[1], .5), u]; } });
      // links
      Object.keys(WEB).forEach(a => WEB[a].forEach(b => { const on = used.has(a + ">" + b); D.arrowBox(c, NP[a], NP[b], 52, 20, on ? "#12805A" : "#9AA6B8", on ? 3.5 : 2, on ? [] : [5, 5]); }));
      // pages
      Object.keys(NP).forEach(k => { const [x, y] = NP[k], inI = idx.has(k), sec = k === "tajna";
        if (sec) { c.setLineDash([5, 4]); D.box(c, x - 52, y - 22, 104, 44, 10, "#FAFAFA", "#9AA6B8", 1.5); c.setLineDash([]); D.t(c, "tajna.sk", x, y - 4, { s: 13, b: 1, c: "#7A869A" }); D.t(c, "žiadny odkaz sem", x, y + 11, { s: 9, c: "#7A869A" }); D.e(c, "❓", x + 54, y - 22 + Math.sin(t * 3) * 3, 16); return; }
        D.box(c, x - 52, y - 20, 104, 40, 10, inI ? "#E7F6EE" : "#FFFFFF", inI ? "#12805A" : "#9AA6B8", 2);
        D.box(c, x - 52, y - 20, 104, 10, 4, inI ? "#12805A" : "#C5CEDD"); [0, 1, 2].forEach(q => { c.fillStyle = "#fff"; c.beginPath(); c.arc(x - 45 + q * 6, y - 15, 2, 0, 6.29); c.fill(); });
        D.t(c, k + ".sk", x, y + 5, { s: 13, b: 1, c: inI ? "#0B5F3F" : "#3A4868" });
        if (inI && k !== "start") D.e(c, "✅", x + 48, y - 20, 13); });
      // blocked jump
      if (blk) { const a = Math.sin(blk[2] * Math.PI); D.t(c, "⛔", blk[0], blk[1], { s: 26, al: a }); D.t(c, "nevedie sem odkaz!", blk[0], blk[1] + 22, { s: 11, b: 1, c: "#C0392B", al: a }); }
      // spider
      c.globalAlpha = back ? .55 : 1;
      c.strokeStyle = "#566381"; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, 0); c.lineTo(sx, sy - 14); c.stroke();
      D.e(c, "🕷️", sx + Math.sin(t * 14) * 1.2, sy - 2 + Math.sin(t * 5) * 2, 30); c.globalAlpha = 1;
      if (back) D.t(c, "↩ späť", sx, sy - 26, { s: 10, b: 1, c: "#566381" });
      // index
      D.box(c, 14, H - 78, 232, 34, 10, "#FFF8E5", "#F2A516", 1.5);
      D.t(c, `📚 Index vyhľadávača: ${idx.size} ${idx.size === 1 ? "stránka" : idx.size < 5 ? "stránky" : "stránok"}`, 130, H - 61, { s: 13, b: 1, c: "#7A5200" });
      const bad = m.mv.filter(x => x.k === "bad").length, all = idx.size === 7 && !bad;
      D.status(c, W, H, !st.path.length ? "👇 Klikaj na stránky nižšie – pavúk pôjde po odkazoch" : bad ? `⛔ ${bad}× skok bez odkazu – robot tam nevie prejsť` : all ? "✅ Robot zaindexoval všetkých 7 dosiahnuteľných stránok" : "🕷️ Robot lezie po odkazoch a plní index", !st.path.length ? "" : bad ? "bad" : all ? "ok" : "warn");
    } });
})();
/* ===== VZOROVÝ SIMULÁTOR: Postav si počítač (Prima 6.3) – ťahanie súčiastok, káble, POST, BIOS, Windows, záťaž ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q;
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const T = (c, s, x, y, o) => D.t(c, s, x, y, o);

  /* ---------- zvuky (tiché, len po kliknutí žiaka) ---------- */
  let AC = null;
  const ac = () => { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } return AC; };
  function tone(f, d, delay, type, vol) { const a = AC; if (!a) return; try { const o = a.createOscillator(), g = a.createGain(), t0 = a.currentTime + (delay || 0); o.type = type || "square"; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol || .04, t0 + .01); g.gain.setValueAtTime(vol || .04, t0 + d - .02); g.gain.linearRampToValueAtTime(0, t0 + d); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) {} }
  const SND = { click: () => { tone(1800, .03, 0, "square", .03); tone(900, .04, .03, "square", .03); }, beep: () => tone(1000, .18), dram: () => { for (let i = 0; i < 3; i++) tone(700, .45, i * .65); }, bad: () => tone(180, .18, 0, "sawtooth", .03), off: () => { tone(500, .12, 0, "sine", .05); tone(250, .2, .12, "sine", .05); } };

  /* ---------- súčiastky a sloty ---------- */
  const PARTS = [
    { id: "cpu_amd", n: "Procesor AMD Ryzen 7", l: ["Ryzen 7", "AM5"], slot: "sock", d: "Procesor – „mozog“ počítača. Pätica AM5." },
    { id: "cpu_intel", n: "Procesor Intel Core i5", l: ["Core i5", "LGA1700"], slot: "sock", d: "Procesor pre päticu LGA1700." },
    { id: "cooler", n: "Chladič procesora", l: ["Chladič", "CPU"], slot: "cool", d: "Chladič s ventilátorom – odvádza teplo z procesora." },
    { id: "ram1", n: "Pamäť RAM DDR5 16 GB", l: ["RAM DDR5", "16 GB"], slot: "dimm", d: "Operačná pamäť DDR5 – sem sa načítajú spustené programy." },
    { id: "ram2", n: "Pamäť RAM DDR5 16 GB", l: ["RAM DDR5", "16 GB"], slot: "dimm", d: "Operačná pamäť DDR5 – druhý modul." },
    { id: "ddr4", n: "Pamäť RAM DDR4 16 GB", l: ["RAM DDR4", "16 GB"], slot: "dimm", d: "Operačná pamäť staršieho typu DDR4." },
    { id: "gpu", n: "Grafická karta", l: ["Grafická", "karta"], slot: "pcie", d: "Grafická karta – vytvára obraz pre monitor." },
    { id: "ssd", n: "SSD disk M.2", l: ["SSD disk", "M.2"], slot: "m2", d: "Rýchly SSD disk M.2 – je na ňom nainštalovaný Windows." },
    { id: "psu650", n: "Zdroj 650 W", l: ["Zdroj", "650 W"], slot: "psu", d: "Zdroj 650 W – napája všetky súčiastky." },
    { id: "psu300", n: "Zdroj 300 W", l: ["Zdroj", "300 W"], slot: "psu", d: "Slabší zdroj 300 W." }
  ];
  const PB = {}; PARTS.forEach(p => PB[p.id] = p);
  const SN = { sock: "pätica procesora", cool: "na procesor", dimm: "slot na pamäť RAM", pcie: "slot PCIe x16", m2: "slot M.2", psu: "miesto pre zdroj" };
  const DIMMS = ["dA1", "dA2", "dB1", "dB2"];
  /* súradnice v skrinke (360 × 440) */
  const R = {
    mb: [16, 12, 300, 330], sock: [110, 60, 74, 74], cool: [99, 49, 96, 96], cpuZone: [96, 46, 102, 102],
    dimm: i => [214 + i * 14, 40, 9, 160], dimmZone: i => [210 + i * 14, 34, 14, 172],
    pcie: [40, 222, 200, 12], pcieZone: [30, 206, 250, 52], gpu: [30, 213, 244, 76],
    m2: [70, 160, 120, 14], m2Zone: [62, 150, 136, 32],
    psu: [16, 356, 200, 74], atx: [286, 70, 18, 66], c8: [60, 18, 34, 12], gpw: [232, 205, 28, 10]
  };
  const PLUGS = { atx24: { home: [232, 360], to: "atx", n: "24-pin (doska)" }, cpu8: { home: [232, 386], to: "c8", n: "8-pin (procesor)" }, pcie8: { home: [232, 412], to: "gpw", n: "PCIe (grafika)" } };
  const inR = (x, y, r, p = 0) => x >= r[0] - p && x <= r[0] + r[2] + p && y >= r[1] - p && y <= r[1] + r[3] + p;

  /* ---------- rozloženie (na šírku / na výšku) ---------- */
  const LAY = {
    l: { W: 800, H: 520, ox: 16, oy: 26, tray: [392, 26, 2, 104, 88], mon: [612, 26, 176, 112], pwr: [650, 206, 26], load: [690, 184, 98, 44], info: [612, 266, 176] },
    p: { W: 380, H: 900, ox: 10, oy: 22, tray: [10, 472, 5, 72, 92], mon: [10, 670, 200, 120], pwr: [250, 692, 24], load: [286, 670, 84, 44], info: [232, 748, 138] }
  };
  const cell = (L, i) => { const [x, y, cols, w, h] = L.tray; return [x + (i % cols) * w, y + Math.floor(i / cols) * h, w, h]; };

  /* ---------- stav a logika ---------- */
  const init = () => ({ at: {}, plug: { atx24: false, cpu8: false, pcie8: false }, on: false, res: null, why: null, load: null, runs: 0 });
  const N = st => { if (!st.at || !st.plug) { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init()); } return st; };
  const where = (st, pid) => Object.keys(st.at).find(k => st.at[k] === pid) || null;
  const psuW = st => st.at.psu === "psu650" ? 650 : st.at.psu === "psu300" ? 300 : 0;
  const rams = st => DIMMS.filter(k => st.at[k]);
  const dual = st => { const r = rams(st); return r.length >= 2 && r.some(k => k[1] === "A") && r.some(k => k[1] === "B"); };
  function check(st, pid, sid) {
    const P = PB[pid];
    if (st.on) return "⚡ Počítač je zapnutý – súčiastky meň len vo vypnutom stave.";
    const isD = sid.startsWith("d");
    if ((P.slot === "dimm") !== isD || (P.slot !== "dimm" && P.slot !== sid)) return `Sem to nepatrí – ${P.n.toLowerCase()} ide: ${SN[P.slot]}.`;
    if (st.at[sid] && st.at[sid] !== pid) return "Tu už niečo je – najprv vytiahni súčiastku, ktorá je v slote.";
    if (pid === "cpu_intel") return "Nepasuje! Doska má päticu AM5, tento procesor je pre päticu LGA1700.";
    if (pid === "ddr4") return "Nezmestí sa! DDR4 má zárez na inom mieste ako slot DDR5.";
    if (sid === "cool" && st.at.sock !== "cpu_amd") return "Chladič sa montuje na procesor – najprv vlož procesor.";
    if (sid === "sock" && st.at.cool) return "Najprv daj dole chladič.";
    return null;
  }
  function rmCheck(st, pid) {
    if (st.on) return "⚡ Počítač je zapnutý – najprv ho vypni.";
    if ((pid === "cpu_amd") && st.at.cool) return "Najprv daj dole chladič – procesor je pod ním.";
    return null;
  }
  function post(st) {
    if (!st.at.psu) return ["nopower", "Chýba zdroj – počítač nemá z čoho brať elektrinu."];
    if (!st.plug.atx24) return ["nopower", "Doska nemá napájanie – zapoj 24-pin kábel zo zdroja."];
    if (st.at.sock !== "cpu_amd") return ["cpu", "Chýba procesor – svieti kontrolka CPU."];
    if (!st.plug.cpu8) return ["cpu", "Procesor nemá napájanie – zapoj 8-pin kábel CPU."];
    if (!rams(st).length) return ["dram", "Chýba operačná pamäť – svieti DRAM a doska pípa."];
    if (!st.at.pcie) return ["vga", "Chýba grafická karta – monitor nemá obraz (svieti VGA)."];
    if (!st.plug.pcie8) return ["vga", "Grafická karta nemá napájanie – zapoj kábel PCIe."];
    if (!st.at.m2) return ["boot", "Chýba disk so systémom – nemá sa odkiaľ spustiť Windows."];
    if (!st.at.cool) return ["hot", "Procesor bez chladiča sa prehrial a počítač sa vypol."];
    return ["ok", "Počítač naštartoval Windows."];
  }
  const loadW = st => 60 + 120 + 260 + rams(st).length * 5 + 5;
  const reset = st => { st.res = null; st.why = null; st.load = null; };
  function act(st, a, v) {
    N(st);
    if (a === "place") { const [pid, sid] = v.split(":"); if (!PB[pid] || check(st, pid, sid)) return false; const o = where(st, pid); if (o) delete st.at[o]; st.at[sid] = pid; reset(st); return "save"; }
    if (a === "remove") { if (rmCheck(st, v)) return false; const o = where(st, v); if (!o) return false; delete st.at[o];
      if (o === "psu") st.plug = { atx24: false, cpu8: false, pcie8: false }; if (o === "pcie") st.plug.pcie8 = false; reset(st); return "save"; }
    if (a === "plug") { const [n, x] = v.split(":"); if (st.on || !st.at.psu || !PLUGS[n]) return false; if (n === "pcie8" && x === "1" && !st.at.pcie) return false; st.plug[n] = x === "1"; reset(st); return "save"; }
    if (a === "power") { if (st.on) { st.on = false; st.load = null; } else { const [r, w] = post(st); st.on = true; st.res = r; st.why = w; st.load = null; } st.runs = (st.runs || 0) + 1; return true; }
    if (a === "load") { if (!st.on || st.res !== "ok" || st.load) return false; st.load = loadW(st) <= psuW(st) ? "ok" : "psu"; st.runs++; return "save"; }
    return false;
  }

  /* ---------- kreslenie súčiastok ---------- */
  function fan(c, x, y, r, ang, col, hub) {
    c.save(); c.translate(x, y); c.fillStyle = "#15181d"; c.beginPath(); c.arc(0, 0, r, 0, 6.29); c.fill();
    c.rotate(ang); c.fillStyle = col || "#5b6573";
    for (let i = 0; i < 7; i++) { c.rotate(6.283 / 7); c.beginPath(); c.moveTo(r * .2, -r * .08); c.quadraticCurveTo(r * .7, -r * .45, r * .93, -r * .05); c.quadraticCurveTo(r * .6, r * .12, r * .2, r * .1); c.closePath(); c.fill(); }
    c.rotate(-ang); c.fillStyle = hub || "#2b3038"; c.beginPath(); c.arc(0, 0, r * .26, 0, 6.29); c.fill(); c.strokeStyle = "#3a414c"; c.lineWidth = 1; c.beginPath(); c.arc(0, 0, r, 0, 6.29); c.stroke(); c.restore();
  }
  function cpu(c, x, y, s, intel) {
    const g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, "#e9edf2"); g.addColorStop(.5, "#b9c1cc"); g.addColorStop(1, "#dfe4ea");
    D.box(c, x, y, s, s, s * .06, intel ? "#2c6e3f" : "#2f7a46"); D.box(c, x + s * .12, y + s * .12, s * .76, s * .76, s * .08, g, "#8d96a3", 1);
    T(c, intel ? "intel" : "AMD", x + s / 2, y + s * .4, { s: s * .16, b: 1, c: intel ? "#0b5cad" : "#1b1f24" });
    T(c, intel ? "Core i5" : "RYZEN 7", x + s / 2, y + s * .6, { s: s * .12, b: 1, c: "#39414d" });
    c.fillStyle = "#d8b24a"; c.beginPath(); c.moveTo(x + 3, y + s - 3); c.lineTo(x + s * .14, y + s - 3); c.lineTo(x + 3, y + s * .86); c.fill();
  }
  function cooler(c, x, y, s, ang) { D.box(c, x, y, s, s, s * .1, "#262a31", "#3b414b", 1.5); [[.08, .08], [.92, .08], [.08, .92], [.92, .92]].forEach(([a, b]) => { c.fillStyle = "#8b939f"; c.beginPath(); c.arc(x + s * a, y + s * b, s * .035, 0, 6.29); c.fill(); }); fan(c, x + s / 2, y + s / 2, s * .42, ang, "#6c7686", "#1f6feb"); }
  function ram(c, x, y, w, h, kind, rgb) {
    if (kind === "ddr4") { D.box(c, x, y, w, h, 2, "#1d6b3a", "#0f4a27", 1); c.fillStyle = "#1a1d22"; for (let i = 0; i < 6; i++) c.fillRect(x + w * .18, y + h * (.06 + i * .15), w * .64, h * .1); }
    else { const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#6b7486"); g.addColorStop(.5, "#b4bccb"); g.addColorStop(1, "#6b7486"); D.box(c, x, y, w, h, 2, g, "#1f242c", 1);
      c.fillStyle = rgb || "#7c8aa5"; c.fillRect(x + 1, y + 1, w - 2, Math.max(3, h * .05)); c.strokeStyle = "#5d6679"; c.lineWidth = .7; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + 2, y + h * i / 5); c.lineTo(x + w - 2, y + h * i / 5 + h * .05); c.stroke(); } }
    c.fillStyle = "#d8b24a"; c.fillRect(x + 1, y + h - h * .04, w - 2, h * .04);
  }
  function gpu(c, x, y, w, h, ang, on) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#4a515d"); g.addColorStop(1, "#22262d");
    D.box(c, x, y, w, h, 8, g, "#15181d", 1.5); c.fillStyle = "#11141a"; c.fillRect(x + 6, y + h - 6, w - 12, 3);
    const r = Math.min(h * .4, w * .17); fan(c, x + w * .3, y + h * .5, r, ang, "#59616e"); fan(c, x + w * .7, y + h * .5, r, -ang * 1.1, "#59616e");
    c.fillStyle = on ? "#22d3ee" : "#3d4552"; c.fillRect(x + w * .44, y + 6, w * .12, 3); T(c, "GPU", x + w / 2, y + h * .82, { s: Math.max(7, h * .13), b: 1, c: "#9aa3b2" });
  }
  function ssd(c, x, y, w, h) { D.box(c, x, y, w, h, 2, "#14171c", "#2b3038", 1); c.fillStyle = "#2a2f38"; c.fillRect(x + w * .1, y + h * .2, w * .25, h * .6); c.fillRect(x + w * .4, y + h * .2, w * .25, h * .6); D.box(c, x + w * .68, y + h * .15, w * .28, h * .7, 2, "#e8ecf2"); T(c, "NVMe", x + w * .82, y + h / 2, { s: Math.max(6, h * .45), b: 1, c: "#222" }); c.fillStyle = "#d8b24a"; c.fillRect(x, y + h * .2, 3, h * .6); }
  function psu(c, x, y, w, h, watts, ang) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#2d3138"); g.addColorStop(1, "#16191e"); D.box(c, x, y, w, h, 6, g, "#0d0f12", 1.5);
    const r = h * .38; fan(c, x + h * .55, y + h / 2, r, ang, "#4b525d"); c.strokeStyle = "#5d6470"; c.lineWidth = 1; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + h * .55 - r, y + h / 2 + i * r / 3.4); c.lineTo(x + h * .55 + r, y + h / 2 + i * r / 3.4); c.stroke(); }
    D.box(c, x + h * 1.1, y + h * .22, w - h * 1.25, h * .56, 4, "#e9edf2"); T(c, watts + " W", x + h * 1.1 + (w - h * 1.25) / 2, y + h / 2, { s: Math.max(6, Math.min(h * .28, (w - h * 1.25) * .3)), b: 1, c: watts < 400 ? "#b42318" : "#0b5f3f" });
  }
  function drawPart(c, id, x, y, w, h, ang = 0) {   // ikona do krabice / pri ťahaní
    const s = Math.min(w, h);
    if (id === "cpu_amd" || id === "cpu_intel") cpu(c, x + (w - s * .8) / 2, y + (h - s * .8) / 2, s * .8, id === "cpu_intel");
    else if (id === "cooler") cooler(c, x + (w - s * .86) / 2, y + (h - s * .86) / 2, s * .86, ang);
    else if (id.startsWith("ram") || id === "ddr4") ram(c, x + w / 2 - s * .09, y + (h - s * .92) / 2, s * .18, s * .92, id === "ddr4" ? "ddr4" : "ddr5");
    else if (id === "gpu") gpu(c, x + 2, y + h * .22, w - 4, h * .56, ang, false);
    else if (id === "ssd") ssd(c, x + w * .08, y + h * .4, w * .84, h * .2);
    else psu(c, x + 2, y + h * .2, w - 4, h * .6, id === "psu650" ? 650 : 300, ang);
  }

  /* ---------- doska a skrinka ---------- */
  function board(c, st, t, alive, failLed, ledWalk, tt) {
    // skrinka
    const cg = c.createLinearGradient(0, 0, 0, 440); cg.addColorStop(0, "#3a3f47"); cg.addColorStop(1, "#262a30");
    D.box(c, 0, 0, 360, 440, 14, cg, "#1b1e23", 2);
    c.fillStyle = "#30353c"; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(336, 24 + i * 22, 3, 0, 6.29); c.fill(); }
    // základná doska
    const [mx, my, mw, mh] = R.mb, bg = c.createLinearGradient(mx, my, mx + mw, my + mh); bg.addColorStop(0, "#1c2a24"); bg.addColorStop(1, "#14201b");
    D.box(c, mx, my, mw, mh, 6, bg, "#0b1410", 1.5);
    c.strokeStyle = "rgba(80,160,120,.16)"; c.lineWidth = 1; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(mx + 10, my + 20 + i * 19); c.lineTo(mx + 60 + (i * 37) % 90, my + 20 + i * 19); c.lineTo(mx + 80 + (i * 37) % 90, my + 34 + i * 19); c.lineTo(mx + mw - 20, my + 34 + i * 19); c.stroke(); }
    [[24, 20], [300, 20], [24, 330], [300, 330], [150, 200]].forEach(([a, b]) => { c.strokeStyle = "#b8973e"; c.lineWidth = 2; c.beginPath(); c.arc(a, b, 4, 0, 6.29); c.stroke(); });
    T(c, "B650 GAMING", 170, 330, { s: 9, b: 1, c: "rgba(220,235,228,.55)" });
    // I/O
    const io = c.createLinearGradient(16, 0, 34, 0); io.addColorStop(0, "#c9ced6"); io.addColorStop(1, "#8b939e"); D.box(c, 16, 28, 20, 124, 3, io);
    for (let i = 0; i < 5; i++) D.box(c, 20, 36 + i * 22, 12, 14, 2, "#3b4048");
    // VRM chladiče
    D.box(c, 42, 40, 14, 92, 3, "#5b6470", "#3c434d", 1); D.box(c, 108, 30, 80, 14, 3, "#5b6470", "#3c434d", 1);
    // pätica
    const [sx, sy, sw, sh] = R.sock; D.box(c, sx - 4, sy - 4, sw + 8, sh + 8, 4, "#8b939e", "#5d6570", 1.2); D.box(c, sx, sy, sw, sh, 3, "#2c3037");
    c.fillStyle = "#c9a44a"; for (let i = 0; i < 12; i++) for (let j = 0; j < 12; j++) c.fillRect(sx + 6 + i * 5.3, sy + 6 + j * 5.3, 1.6, 1.6);
    T(c, "AM5", sx - 24, sy + 8, { s: 9, b: 1, c: "rgba(220,235,228,.8)" });
    // DIMM
    DIMMS.forEach((k, i) => { const [x, y, w, h] = R.dimm(i); D.box(c, x, y, w, h, 2, "#24272d", "#0f1114", 1); c.fillStyle = "#e7e9ee"; c.fillRect(x, y - 4, w, 4); c.fillRect(x, y + h, w, 4); T(c, k.slice(1), x + w / 2, y - 10, { s: 8, b: 1, c: k === "dA2" || k === "dB2" ? "#ffd66b" : "rgba(220,235,228,.7)" }); });
    // ATX 24, CPU 8
    const [ax, ay, aw, ah] = R.atx; D.box(c, ax, ay, aw, ah, 2, "#e9ecf1", "#9aa2ad", 1); c.fillStyle = "#3b4048"; for (let i = 0; i < 12; i++) { c.fillRect(ax + 3, ay + 3 + i * 5.2, 4, 3.4); c.fillRect(ax + 11, ay + 3 + i * 5.2, 4, 3.4); }
    T(c, "24-pin", ax + aw / 2, ay + ah + 9, { s: 8, b: 1, c: "rgba(220,235,228,.75)" });
    const [px, py, pw, ph] = R.c8; D.box(c, px, py, pw, ph, 2, "#e9ecf1", "#9aa2ad", 1); c.fillStyle = "#3b4048"; for (let i = 0; i < 4; i++) { c.fillRect(px + 3 + i * 7.8, py + 2, 5, 3.4); c.fillRect(px + 3 + i * 7.8, py + 6.6, 5, 3.4); }
    T(c, "CPU 8-pin", px + pw + 28, py + ph / 2, { s: 8, b: 1, c: "rgba(220,235,228,.75)" });
    // M.2, PCIe, chipset, batéria, SATA
    const [m2x, m2y, m2w, m2h] = R.m2; D.box(c, m2x, m2y, 14, m2h, 2, "#24272d"); c.strokeStyle = "rgba(220,235,228,.35)"; c.setLineDash([3, 3]); c.strokeRect(m2x + 14, m2y, m2w - 14, m2h); c.setLineDash([]); c.fillStyle = "#b8973e"; c.beginPath(); c.arc(m2x + m2w - 4, m2y + m2h / 2, 3, 0, 6.29); c.fill();
    T(c, "M.2", m2x + m2w / 2, m2y - 7, { s: 8, b: 1, c: "rgba(220,235,228,.75)" });
    const [qx, qy, qw, qh] = R.pcie; D.box(c, qx, qy, qw, qh, 2, "#1b1e23", "#c3c9d2", 1.3); T(c, "PCIe x16", qx + qw / 2, qy + qh + 9, { s: 8, b: 1, c: "rgba(220,235,228,.75)" });
    D.box(c, 40, 282, 60, 10, 2, "#1b1e23", "#5d6570", 1);
    const ch = c.createLinearGradient(200, 268, 256, 314); ch.addColorStop(0, "#7d8794"); ch.addColorStop(1, "#4b535e"); D.box(c, 200, 268, 56, 46, 6, ch); T(c, "čipová súprava", 228, 291, { s: 6.5, b: 1, c: "#e5e8ed" });
    c.fillStyle = "#c9ced6"; c.beginPath(); c.arc(130, 306, 13, 0, 6.29); c.fill(); c.strokeStyle = "#8b939e"; c.stroke(); T(c, "CR2032", 130, 306, { s: 6, b: 1, c: "#4b535e" });
    for (let i = 0; i < 4; i++) D.box(c, 282, 270 + i * 12, 20, 9, 2, "#2f6fd6");
    // diagnostické kontrolky
    D.box(c, 266, 206, 46, 58, 5, "rgba(0,0,0,.35)");
    ["CPU", "DRAM", "VGA", "BOOT"].forEach((n, i) => { let on = false; if (alive) { if (failLed === i) on = Math.sin(t * 9) > -.2; else if (ledWalk === i) on = true; }
      const y = 216 + i * 13; c.beginPath(); c.arc(274, y, 4, 0, 6.29); c.fillStyle = on ? (i === 3 ? "#34d399" : "#f97316") : "#3a2f28"; c.fill();
      if (on) { c.globalAlpha = .35; c.beginPath(); c.arc(274, y, 9, 0, 6.29); c.fill(); c.globalAlpha = 1; } T(c, n, 282, y, { s: 8, b: 1, a: "left", c: on ? "#fff" : "rgba(220,235,228,.6)" }); });
    // miesto pre zdroj
    const [ux, uy, uw, uh] = R.psu; c.setLineDash([5, 4]); c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 1.5; D.rr(c, ux, uy, uw, uh, 8); c.stroke(); c.setLineDash([]);
    if (!st.at.psu) T(c, "miesto pre zdroj", ux + uw / 2, uy + uh / 2, { s: 10, b: 1, c: "rgba(255,255,255,.4)" });
    if (!st.at.sock) T(c, "pätica", R.sock[0] + R.sock[2] / 2, R.sock[1] + R.sock[3] / 2, { s: 9, b: 1, c: "rgba(255,255,255,.45)" });
  }

  /* ---------- monitor ---------- */
  function monitor(c, L, st, m, t, scr) {
    const [x, y, w, h] = L.mon;
    D.box(c, x + w / 2 - 12, y + h, 24, 14, 2, "#3b414b"); D.box(c, x + w / 2 - 36, y + h + 12, 72, 6, 3, "#2c3139");
    D.box(c, x, y, w, h, 10, "#16191e", "#0b0d10", 2);
    const sx = x + 7, sy = y + 7, sw = w - 14, sh = h - 18; c.save(); D.rr(c, sx, sy, sw, sh, 4); c.clip();
    c.fillStyle = "#000"; c.fillRect(sx, sy, sw, sh);
    const tx = (s, yy, o) => T(c, s, sx + sw / 2, sy + yy, Object.assign({ s: 9, c: "#e5e7eb" }, o || {}));
    if (scr.k === "nosig") { const px = sx + 10 + (Math.sin(t * .9) * .5 + .5) * (sw - 90), py = sy + 8 + (Math.cos(t * .7) * .5 + .5) * (sh - 34); D.box(c, px, py, 80, 24, 4, "#1e3a8a"); T(c, "Žiadny signál", px + 40, py + 12, { s: 10, b: 1, c: "#fff" }); }
    else if (scr.k === "bios") { c.fillStyle = "#0b1220"; c.fillRect(sx, sy, sw, sh); tx("UEFI BIOS", sh * .2, { s: 13, b: 1, c: "#f97316" }); tx("CPU: AMD Ryzen 7", sh * .42); tx("Pamäť: " + scr.mem, sh * .58, { c: scr.memc || "#e5e7eb" }); tx(st.at.m2 ? "Disk: SSD NVMe 1 TB" : "Disk: — nenájdený —", sh * .74, { c: st.at.m2 ? "#e5e7eb" : "#fca5a5" });
      D.box(c, sx + sw * .15, sy + sh * .86, sw * .7, 4, 2, "#1f2b45"); D.box(c, sx + sw * .15, sy + sh * .86, sw * .7 * D.cl(scr.u), 4, 2, "#38bdf8"); }
    else if (scr.k === "noboot") { c.font = `10px monospace`; c.fillStyle = "#e5e7eb"; c.textAlign = "left"; c.fillText("Reboot and Select proper", sx + 8, sy + 22); c.fillText("Boot device", sx + 8, sy + 36); c.fillText("_", sx + 8 + (Math.floor(t * 2) % 2) * 100, sy + 52); tx("(nenašiel sa disk so systémom)", sh * .82, { s: 8, c: "#fca5a5" }); }
    else if (scr.k === "win") { c.fillStyle = "#000"; c.fillRect(sx, sy, sw, sh); const cx = sx + sw / 2, cy = sy + sh * .38; c.fillStyle = "#3b82f6"; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => c.fillRect(cx + (a < 0 ? -17 : 1), cy + (b < 0 ? -17 : 1), 16, 16));
      for (let i = 0; i < 5; i++) { const a = t * 4 - i * .45; c.globalAlpha = 1 - i * .17; c.fillStyle = "#fff"; c.beginPath(); c.arc(cx + Math.cos(a) * 10, sy + sh * .78 + Math.sin(a) * 10, 2, 0, 6.29); c.fill(); } c.globalAlpha = 1; }
    else if (scr.k === "desk") { const g = c.createLinearGradient(sx, sy, sx + sw, sy + sh); g.addColorStop(0, "#1e3a8a"); g.addColorStop(1, "#7c3aed"); c.fillStyle = g; c.fillRect(sx, sy, sw, sh);
      c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.ellipse(sx + sw * .65, sy + sh * .55, sw * .4, sh * .5, .4, 0, 6.29); c.fill();
      ["🗑️", "🌐", "📁"].forEach((e, i) => D.e(c, e, sx + 12, sy + 12 + i * 20, 11)); c.fillStyle = "rgba(15,23,42,.85)"; c.fillRect(sx, sy + sh - 14, sw, 14); ["🪟", "🔍", "🌐", "📁"].forEach((e, i) => D.e(c, e, sx + sw / 2 - 30 + i * 20, sy + sh - 7, 9)); }
    else if (scr.k === "game") { const sky = c.createLinearGradient(0, sy, 0, sy + sh); sky.addColorStop(0, "#f97316"); sky.addColorStop(.6, "#fde68a"); c.fillStyle = sky; c.fillRect(sx, sy, sw, sh);
      c.fillStyle = "#334155"; for (let i = 0; i < 6; i++) { const bx = ((i * 60 - t * 40) % (sw + 60) + sw + 60) % (sw + 60) + sx - 40; c.fillRect(bx, sy + sh * .35 - (i % 3) * 8, 34, sh * .3 + (i % 3) * 8); }
      c.fillStyle = "#475569"; c.fillRect(sx, sy + sh * .66, sw, sh * .34); for (let i = 0; i < 8; i++) { c.fillStyle = "#fff"; c.fillRect(sx + ((i * 40 - t * 160) % (sw + 40) + sw + 40) % (sw + 40) - 20, sy + sh * .82, 18, 3); }
      D.e(c, "🏎️", sx + sw * .35 + Math.sin(t * 1.7) * 18, sy + sh * .74, 20); D.box(c, sx + 4, sy + 4, 56, 14, 3, "rgba(0,0,0,.6)"); T(c, `FPS ${scr.fps + Math.round(Math.sin(t * 5) * 3)}`, sx + 32, sy + 11, { s: 9, b: 1, c: "#4ade80" }); }
    c.restore();
    T(c, "monitor", x + w / 2, y + h - 5, { s: 7, c: "#4b5563" });
    if (scr.k !== "off") { c.fillStyle = "#22c55e"; c.beginPath(); c.arc(x + w - 12, y + h - 5, 2.2, 0, 6.29); c.fill(); }
  }

  /* ---------- stav animácie odvodený zo stavu ---------- */
  function phase(st, m, t) {
    const P = { alive: false, fans: 0, gfans: 0, failLed: -1, walk: -1, scr: { k: "off" }, temp: 24, watt: 0, dead: false, gpuOn: false };
    if (!st.on || st.res === "nopower") return P;
    const tt = t - (m.ton || t), FI = { cpu: 0, dram: 1, vga: 2, boot: 3 }[st.res];
    P.alive = true; P.fans = 1; P.gpuOn = !!(st.at.pcie && st.plug.pcie8); P.gfans = P.gpuOn ? 1 : 0;
    const wi = Math.floor(tt / .35); if (FI !== undefined) { if (wi < FI) P.walk = wi; else P.failLed = FI; } else if (wi < 4) P.walk = wi;
    P.watt = 60 + (st.at.sock ? 35 : 0) + (P.gpuOn ? 25 : 0) + rams(st).length * 5 + (st.at.m2 ? 5 : 0); P.temp = st.at.sock ? 38 : 24;
    const mem = rams(st).length * 16 + " GB" + (rams(st).length ? (dual(st) ? " · dvojkanál" : " · jednokanál") : ""), memc = dual(st) ? "#86efac" : "#fde68a";
    if (FI !== undefined && FI < 3) { if (tt > 1.4) P.scr = { k: "nosig" }; return P; }
    if (tt > 1.4 && tt < 3.1) P.scr = { k: "bios", mem, memc, u: (tt - 1.4) / 1.7 };
    if (st.res === "boot") { if (tt >= 3.1) P.scr = { k: "noboot" }; return P; }
    if (tt >= 3.1 && tt < 5.1) P.scr = { k: "win" }; if (tt >= 5.1) P.scr = { k: "desk" };
    if (st.res === "hot") { P.temp = Math.min(96, 38 + Math.max(0, tt - 1.2) * 11.5); if (P.temp >= 96) { P.dead = true; P.alive = false; P.fans = 0; P.gfans = 0; P.scr = { k: "off" }; P.watt = 0; } return P; }
    P.temp = 42;
    if (st.load) { const tl = t - (m.tl || t); P.scr = { k: "game", fps: dual(st) ? 124 : 86 }; P.watt = loadW(st); P.temp = Math.min(68, 42 + tl * 10);
      if (st.load === "psu" && tl > 1.3) { P.dead = true; P.alive = false; P.fans = 0; P.gfans = 0; P.scr = { k: "off" }; P.watt = 0; P.temp = 40; } }
    P.ready = tt >= 5.1;
    return P;
  }

  /* ---------- hlavné kreslenie ---------- */
  function frame(c, W, H, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"];
    const P = phase(st, m, t);
    if (st.on && m.ton != null && st.res !== "nopower") { const tt = t - m.ton, key = st.runs;
      if (m.sk !== key) { m.sk = key; m.sb = 0; m.sd = 0; m.sx = 0; }
      if (tt > 1.3 && !m.sb && st.res !== "dram") { m.sb = 1; if (tt < 3) SND.beep(); }
      if (st.res === "dram" && tt > 1.2 && tt - (m.sd || 0) > 3.2) { if (tt < 15) SND.dram(); m.sd = tt; }
      if (P.dead && !m.sx) { m.sx = 1; if (tt < 30) SND.off(); } }
    m.ang = (m.ang || 0) + dt * (P.fans ? 22 : 0); m.gang = (m.gang || 0) + dt * (P.gfans ? (st.load ? 30 : 14) : 0);
    D.bg(c, W, H, "#EEF2F8", "#F8FAFD");
    // --- skrinka s doskou
    c.save(); c.translate(L.ox, L.oy);
    board(c, st, t, P.alive, P.failLed, P.walk);
    const drag = m.drag, isDrag = id => drag && drag.kind === "part" && drag.id === id && drag.moved;
    // zvýraznenie cieľa
    if (drag && drag.moved && drag.tg) { const r = zoneRect(drag.tg); if (r) { c.save(); c.globalAlpha = .55 + .25 * Math.sin(t * 8); c.strokeStyle = drag.err ? "#ef4444" : "#22c55e"; c.lineWidth = 3; c.setLineDash([6, 4]); D.rr(c, r[0] - 3, r[1] - 3, r[2] + 6, r[3] + 6, 6); c.stroke(); c.restore(); } }
    else if (drag && drag.moved && drag.kind === "part") { const want = PB[drag.id].slot; c.save(); c.globalAlpha = .3; c.strokeStyle = "#93c5fd"; c.lineWidth = 2; c.setLineDash([4, 4]);
      (want === "dimm" ? DIMMS.map((k, i) => R.dimm(i)) : [want === "cool" ? R.cool : want === "sock" ? R.sock : R[want]]).forEach(r => { if (r) { D.rr(c, r[0] - 3, r[1] - 3, r[2] + 6, r[3] + 6, 5); c.stroke(); } }); c.restore(); }
    // vložené súčiastky
    const rgb = P.alive ? `hsl(${(t * 90) % 360},90%,60%)` : null;
    if (st.at.sock && !isDrag(st.at.sock)) { cpu(c, R.sock[0], R.sock[1], R.sock[2], st.at.sock === "cpu_intel"); if (st.res === "hot" && P.temp > 70 && !st.at.cool && P.alive) { c.globalAlpha = (P.temp - 70) / 30; c.fillStyle = "#ef4444"; c.fillRect(R.sock[0], R.sock[1], R.sock[2], R.sock[3]); c.globalAlpha = 1; D.e(c, "🔥", R.sock[0] + 37, R.sock[1] + 37 + Math.sin(t * 9) * 2, 26); } }
    if (st.at.cool && !isDrag("cooler")) cooler(c, R.cool[0], R.cool[1], R.cool[2], m.ang);
    DIMMS.forEach((k, i) => { const id = st.at[k]; if (id && !isDrag(id)) { const [x, y, w, h] = R.dimm(i); ram(c, x - 1, y - 2, w + 2, h + 4, "ddr5", rgb); if (rgb) { c.globalAlpha = .35; c.fillStyle = rgb; c.fillRect(x - 3, y - 4, w + 6, 6); c.globalAlpha = 1; } } });
    if (st.at.m2 && !isDrag("ssd")) ssd(c, R.m2[0] + 2, R.m2[1] + 1, R.m2[2] - 4, R.m2[3] - 2);
    if (st.at.pcie && !isDrag("gpu")) { const [x, y, w, h] = R.gpu; c.save(); c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 10; c.shadowOffsetY = 4; gpu(c, x, y, w, h, m.gang, P.gpuOn && P.alive); c.restore(); const [gx, gy, gw, gh] = R.gpw; D.box(c, gx, gy, gw, gh, 2, "#e9ecf1", "#9aa2ad", 1); T(c, "PCIe", gx + gw / 2, gy - 6, { s: 7, b: 1, c: "rgba(255,255,255,.7)" }); }
    if (st.at.psu && !isDrag(st.at.psu)) psu(c, R.psu[0], R.psu[1], R.psu[2], R.psu[3], psuW(st), m.ang * .6);
    // káble
    if (st.at.psu) Object.keys(PLUGS).forEach((n, i) => {
      if (n === "pcie8" && !st.at.pcie && !st.plug.pcie8) return;
      const a = [R.psu[0] + R.psu[2] - 6, R.psu[1] + 14 + i * 22]; let b;
      if (drag && drag.kind === "plug" && drag.id === n && drag.moved) b = [drag.px - L.ox, drag.py - L.oy];
      else if (st.plug[n]) { const r = R[PLUGS[n].to]; b = [r[0] + r[2] / 2, r[1] + r[3] / 2]; }
      else b = [PLUGS[n].home[0] + 15, PLUGS[n].home[1] + 8];
      c.strokeStyle = "#0d0f12"; c.lineWidth = n === "atx24" ? 9 : 6; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(a[0], a[1]);
      const free = !(st.plug[n] && !(drag && drag.id === n && drag.moved)), lane = 322 + i * 9;
      if (free) c.bezierCurveTo(a[0] + 30, a[1], b[0] - 30, b[1], b[0], b[1]);
      else if (n === "cpu8") { c.arcTo(lane, a[1], lane, 4, 10); c.arcTo(lane, 4, b[0], 4, 10); c.arcTo(b[0], 4, b[0], b[1], 8); c.lineTo(b[0], b[1]); }
      else { c.arcTo(lane, a[1], lane, b[1], 10); c.arcTo(lane, b[1], b[0], b[1], 10); c.lineTo(b[0], b[1]); }
      c.stroke();
      c.strokeStyle = "rgba(120,130,145,.55)"; c.lineWidth = 1.2; c.setLineDash([3, 4]); c.stroke(); c.setLineDash([]); c.lineCap = "butt";
      const plugged = st.plug[n] && !(drag && drag.id === n && drag.moved), r = plugged ? R[PLUGS[n].to] : [b[0] - 15, b[1] - 8, 30, 16];
      D.box(c, r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, 3, "#1a1d22", plugged ? "#22c55e" : "#f59e0b", 1.6);
      if (!plugged) T(c, n === "atx24" ? "24" : n === "cpu8" ? "8 CPU" : "PCIe", r[0] + r[2] / 2, r[1] + r[3] / 2 + .5, { s: 7.5, b: 1, c: "#fde68a" });
    });
    if (m.flash && m.flash.r && t - m.flash.t < .6) { const u = (t - m.flash.t) / .6, r = m.flash.r; c.save(); c.globalAlpha = 1 - u; c.strokeStyle = "#4ade80"; c.lineWidth = 3; D.rr(c, r[0] - 4 - u * 10, r[1] - 4 - u * 10, r[2] + 8 + u * 20, r[3] + 8 + u * 20, 8); c.stroke(); T(c, "klik!", r[0] + r[2] / 2, r[1] - 12 - u * 14, { s: 11, b: 1, c: "#4ade80" }); c.restore(); }
    c.restore();
    // --- krabica so súčiastkami
    const [tx0, ty0, cols, cw, chh] = L.tray, rows = Math.ceil(PARTS.length / cols);
    D.box(c, tx0 - 4, ty0 - 4, cols * cw + 8, rows * chh + 8, 12, "#C8A97E", "#9b7b52", 2);
    PARTS.forEach((p, i) => { const [x, y, w, h] = cell(L, i); D.box(c, x + 3, y + 3, w - 6, h - 6, 8, "#F3E7D3", "#d9c3a0", 1);
      const used = where(st, p.id) || isDrag(p.id);
      if (used) { c.setLineDash([4, 3]); c.strokeStyle = "#b8a27e"; D.rr(c, x + 9, y + 9, w - 18, h - 34, 6); c.stroke(); c.setLineDash([]); T(c, where(st, p.id) ? "vložené ✓" : "", x + w / 2, y + (h - 24) / 2 + 4, { s: 9, b: 1, c: "#8a7350" }); }
      else drawPart(c, p.id, x + 8, y + 7, w - 16, h - 34, m.ang * 0);
      T(c, p.l[0], x + w / 2, y + h - 22, { s: port ? 9 : 10, b: 1, c: "#3d2f1c" }); T(c, p.l[1], x + w / 2, y + h - 11, { s: port ? 8.5 : 9, c: "#6b5434" }); });
    // --- monitor, tlačidlá, údaje
    monitor(c, L, st, m, t, P.scr);
    const [bx, by, br] = L.pwr, on = st.on && !P.dead;
    c.save(); if (on) { c.shadowColor = "#3b82f6"; c.shadowBlur = 16; } c.beginPath(); c.arc(bx, by, br, 0, 6.29); const pg = c.createRadialGradient(bx - 6, by - 8, 2, bx, by, br); pg.addColorStop(0, "#4b5563"); pg.addColorStop(1, "#1f2937"); c.fillStyle = pg; c.fill(); c.restore();
    c.strokeStyle = on ? "#60a5fa" : "#9ca3af"; c.lineWidth = 3; c.beginPath(); c.arc(bx, by, br - 5, 0, 6.29); c.stroke();
    c.strokeStyle = on ? "#93c5fd" : "#e5e7eb"; c.lineWidth = 3; c.lineCap = "round"; c.beginPath(); c.arc(bx, by + 1, 9, -Math.PI / 2 + .65, -Math.PI / 2 - .65 + 2 * Math.PI); c.stroke(); c.beginPath(); c.moveTo(bx, by - 11); c.lineTo(bx, by - 2); c.stroke(); c.lineCap = "butt";
    T(c, st.on ? "vypnúť" : "zapnúť", bx, by + br + 11, { s: 10, b: 1, c: "#374151" });
    const [lx, ly, lw, lh] = L.load, canLoad = st.on && st.res === "ok" && P.ready && !st.load;
    D.box(c, lx, ly, lw, lh, 10, canLoad ? "#7c3aed" : "#e5e7eb", canLoad ? "#5b21b6" : "#d1d5db", 1.5);
    if (st.load && st.on) T(c, P.dead ? "—" : "🎮 Hra beží", lx + lw / 2, ly + lh / 2, { s: 11, b: 1, c: "#6b7280" });
    else { T(c, "🎮 Spustiť", lx + lw / 2, ly + lh / 2 - 7, { s: 11, b: 1, c: canLoad ? "#fff" : "#9ca3af" }); T(c, "hru", lx + lw / 2, ly + lh / 2 + 8, { s: 11, b: 1, c: canLoad ? "#fff" : "#9ca3af" }); }
    if (canLoad) { c.globalAlpha = .4 + .4 * Math.sin(t * 5); c.strokeStyle = "#a78bfa"; c.lineWidth = 3; D.rr(c, lx - 3, ly - 3, lw + 6, lh + 6, 12); c.stroke(); c.globalAlpha = 1; }
    // údaje
    const [ix, iy, iw] = L.info, pw = psuW(st);
    T(c, "⚡ Spotreba / zdroj", ix, iy, { s: 10, b: 1, a: "left", c: "#374151" });
    D.box(c, ix, iy + 8, iw, 10, 5, "#e5e7eb"); if (pw) { const u = Math.min(1.15, P.watt / pw); D.box(c, ix, iy + 8, Math.min(iw, iw * u), 10, 5, u > 1 ? "#ef4444" : u > .8 ? "#f59e0b" : "#22c55e"); }
    T(c, pw ? `${Math.round(P.watt)} W z ${pw} W` : "bez zdroja", ix, iy + 28, { s: 10, a: "left", c: P.watt > pw && pw ? "#b42318" : "#4b5563" });
    T(c, "🌡️ Teplota procesora", ix, iy + 48, { s: 10, b: 1, a: "left", c: "#374151" });
    const tu = D.cl((P.temp - 20) / 80); D.box(c, ix, iy + 56, iw, 10, 5, "#e5e7eb"); D.box(c, ix, iy + 56, iw * tu, 10, 5, P.temp > 85 ? "#ef4444" : P.temp > 65 ? "#f59e0b" : "#38bdf8");
    T(c, `${Math.round(P.temp)} °C`, ix, iy + 76, { s: 10, a: "left", c: P.temp > 85 ? "#b42318" : "#4b5563" });
    if (!port) { T(c, "💾 Pamäť RAM", ix, iy + 96, { s: 10, b: 1, a: "left", c: "#374151" }); T(c, rams(st).length ? `${rams(st).length * 16} GB · ${dual(st) ? "dvojkanál ✓" : "jednokanál"}` : "žiadna", ix, iy + 112, { s: 10, a: "left", c: dual(st) ? "#0b5f3f" : "#4b5563" });
      T(c, "Tip: dva moduly daj do A2 a B2", ix, iy + 128, { s: 9, a: "left", c: "#6b7280" }); }
    // ťahaná súčiastka / zástrčka
    if (drag && drag.moved && drag.kind === "part") { const s = port ? 62 : 78; c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 14; c.shadowOffsetY = 6; drawPart(c, drag.id, drag.px - s / 2, drag.py - s / 2, s, s, 0); c.restore(); }
    // toast
    if (m.toast && t - m.toast.t < 3.6) { const a = Math.min(1, (3.6 - (t - m.toast.t)) * 2); c.globalAlpha = a; c.font = `700 12px ${FONT}`; const tw = Math.min(W - 30, c.measureText(m.toast.s).width + 26), x0 = (W - tw) / 2, y0 = 4;
      D.box(c, x0, y0, tw, 26, 13, m.toast.k === "bad" ? "#fee2e2" : "#e0f2fe", m.toast.k === "bad" ? "#ef4444" : "#38bdf8", 1.5);
      let fs = 12; c.font = `700 ${fs}px ${FONT}`; while (fs > 8.5 && c.measureText(m.toast.s).width > tw - 16) { fs -= .5; c.font = `700 ${fs}px ${FONT}`; }
      T(c, m.toast.s, W / 2, y0 + 13, { s: fs, b: 1, c: m.toast.k === "bad" ? "#991b1b" : "#075985" }); c.globalAlpha = 1; }
    // stavový riadok
    let s, k = "";
    if (st.on) { if (st.res === "nopower") { s = "😶 Nič sa nedeje – " + st.why.replace(/^[^–]*– /, ""); k = "bad"; }
      else if (P.dead && st.res === "hot") { s = "🔥 " + st.why; k = "bad"; } else if (P.dead) { s = `💥 Zdroj ${pw} W nevládze – pri hre sa počítač vypol!`; k = "bad"; }
      else if (st.res === "ok") { s = st.load === "psu" ? "🎮 Hra sa spúšťa… sleduj spotrebu" : st.load === "ok" ? `🎮 Hra beží – ${dual(st) ? "124" : "86"} FPS (${dual(st) ? "dvojkanál" : "jednokanál – skús 2 moduly"})` : P.ready ? "✅ Windows beží! Vyskúšaj aj 🎮 Spustiť hru." : "⏳ Počítač štartuje…"; k = st.load === "psu" ? "warn" : st.load || P.ready ? "ok" : "warn"; }
      else if (st.res === "hot") { s = P.scr.k === "off" ? "" : "🌡️ Teplota procesora stúpa…"; k = "warn"; }
      else { const tt = t - (m.ton || t); s = tt < 1.4 ? "⏳ Doska kontroluje súčiastky (POST)…" : "🔴 " + st.why; k = tt < 1.4 ? "warn" : "bad"; } }
    else { const next = !st.at.psu ? "vlož zdroj" : !st.at.sock ? "vlož procesor" : !st.at.cool ? "nasaď chladič" : !rams(st).length ? "vlož pamäť RAM" : !st.at.pcie ? "vlož grafickú kartu" : !st.at.m2 ? "vlož SSD disk" : !st.plug.atx24 || !st.plug.cpu8 || !st.plug.pcie8 ? "zapoj káble zo zdroja do konektorov" : "";
      s = next ? `🖐️ Ťahaj súčiastky z krabice na dosku – ďalej: ${next}. Alebo len stlač ⏻ a pozri, čo sa stane.` : "✅ Všetko je zapojené – stlač ⏻ zapnúť."; }
    if (s) D.status(c, W, H, s, k);
  }
  function zoneRect(z) { if (z === "sock") return R.sock; if (z === "cool") return R.cool; if (z[0] === "d" && z.length === 3) return R.dimm(DIMMS.indexOf(z)); if (z === "pcie") return R.pcie; if (z === "m2") return R.m2; if (z === "psu") return R.psu; if (PLUGS[z]) return R[PLUGS[z].to]; return null; }

  /* ---------- ovládanie ---------- */
  function zoneAt(pid, x, y) {
    if (inR(x, y, R.cpuZone)) return pid === "cooler" ? "cool" : "sock";
    for (let i = 0; i < 4; i++) if (inR(x, y, R.dimmZone(i))) return DIMMS[i];
    if (inR(x, y, R.m2Zone)) return "m2"; if (inR(x, y, R.pcieZone)) return "pcie"; if (inR(x, y, R.psu, 6)) return "psu";
    return null;
  }
  function hitPart(st, x, y, L, ox, oy) {   // x,y v skrinke
    if (st.at.psu) for (const n of Object.keys(PLUGS)) { if (n === "pcie8" && !st.at.pcie) continue; const r = st.plug[n] ? R[PLUGS[n].to] : [PLUGS[n].home[0], PLUGS[n].home[1], 30, 16]; if (inR(x, y, r, 5)) return { kind: "plug", id: n }; }
    if (st.at.cool && inR(x, y, R.cool)) return { kind: "part", id: "cooler" };
    if (st.at.pcie && inR(x, y, R.gpu)) return { kind: "part", id: st.at.pcie };
    for (let i = 0; i < 4; i++) if (st.at[DIMMS[i]] && inR(x, y, R.dimm(i), 3)) return { kind: "part", id: st.at[DIMMS[i]] };
    if (st.at.m2 && inR(x, y, R.m2, 3)) return { kind: "part", id: st.at.m2 };
    if (st.at.sock && inR(x, y, R.sock)) return { kind: "part", id: st.at.sock };
    if (st.at.psu && inR(x, y, R.psu)) return { kind: "part", id: st.at.psu };
    return null;
  }
  function ptr(type, X, Y, m, st, tid, port, t) {
    N(st); const L = LAY[port ? "p" : "l"], x = X - L.ox, y = Y - L.oy, locked = window.SIMDU.locked(tid);
    const toast = (s, k) => { m.toast = { s, k: k || "bad", t }; };
    const onBtn = Math.hypot(X - L.pwr[0], Y - L.pwr[1]) <= L.pwr[2] + 4, onLoad = inR(X, Y, [L.load[0], L.load[1], L.load[2], L.load[3]]);
    const find = () => { let h = hitPart(st, x, y); if (h) return h; for (let i = 0; i < PARTS.length; i++) if (!where(st, PARTS[i].id) && inR(X, Y, cell(L, i))) return { kind: "part", id: PARTS[i].id, tray: 1 }; return null; };
    if (type === "hover") return onBtn || onLoad || (!locked && !!find());
    if (type === "hit") return onBtn || onLoad || (!locked && !!find());
    if (type === "down") { ac();
      if (onBtn || onLoad) { m.press = onBtn ? "pwr" : "load"; return true; }
      if (locked) return false;
      const h = find(); if (!h) return false;
      m.drag = Object.assign(h, { sx: X, sy: Y, px: X, py: Y, moved: false }); return true;
    }
    if (type === "move") { const d = m.drag; if (!d) return true; d.px = X; d.py = Y; if (!d.moved && Math.hypot(X - d.sx, Y - d.sy) > 6) d.moved = true;
      if (d.moved) { if (d.kind === "part") { d.tg = zoneAt(d.id, x, y); d.err = d.tg ? check(st, d.id, d.tg) : null; if (d.tg && where(st, d.id) === d.tg) d.err = null; }
        else { d.tg = ["atx24", "cpu8", "pcie8"].find(n => inR(x, y, R[PLUGS[n].to], 10) && (n !== "pcie8" || st.at.pcie)) || null; d.err = d.tg && d.tg !== d.id ? 1 : null; } }
      return true; }
    if (type === "up" || type === "cancel") {
      if (m.press) { const p = m.press; m.press = null; if (type === "up" && (p === "pwr" ? onBtn : onLoad)) {
          if (p === "pwr") { if (window.SIMDU.fire(tid, "power", "1") === false) toast("Domáca úloha je ukončená – simulátor je len na pozeranie.", "info"); }
          else if (!st.on) toast("Najprv zapni počítač ⏻", "info"); else if (st.res !== "ok") toast("Hru spustíš, až keď naštartuje Windows.", "info"); else if (!st.load) window.SIMDU.fire(tid, "load", "1"); }
        return true; }
      const d = m.drag; m.drag = null; if (!d || type === "cancel") return true;
      if (!d.moved) { if (d.kind === "part") toast("ℹ️ " + PB[d.id].d + " Potiahni ma.", "info"); else toast(`ℹ️ Kábel ${PLUGS[d.id].n} – potiahni ho ku konektoru.`, "info"); return true; }
      if (d.kind === "part") {
        const sid = zoneAt(d.id, x, y), cur = where(st, d.id);
        if (sid) { if (sid === cur) return true; const e = check(st, d.id, sid); if (e) { toast(e); SND.bad(); } else if (window.SIMDU.fire(tid, "place", d.id + ":" + sid) !== false) { SND.click(); m.flash = { r: zoneRect(sid), t }; } }
        else if (cur) { const e = rmCheck(st, d.id); if (e) toast(e); else window.SIMDU.fire(tid, "remove", d.id); }
      } else {
        if (st.on) { toast("⚡ Počítač je zapnutý – káble zapájaj len vo vypnutom stave."); return true; }
        const tg = ["atx24", "cpu8", "pcie8"].find(n => inR(x, y, R[PLUGS[n].to], 10) && (n !== "pcie8" || st.at.pcie));
        if (tg === d.id) { if (window.SIMDU.fire(tid, "plug", d.id + ":1") !== false) { SND.click(); m.flash = { r: R[PLUGS[d.id].to], t }; } }
        else if (tg) { toast("Tento kábel do konektora nepasuje – má iný počet pinov a iný tvar."); SND.bad(); }
        else if (st.plug[d.id]) window.SIMDU.fire(tid, "plug", d.id + ":0");
      }
      return true;
    }
    return false;
  }

  /* ---------- registrácia ---------- */
  const RES = { ok: "Windows naštartoval", dram: "svieti DRAM – chýba pamäť", cpu: "svieti CPU", vga: "svieti VGA – bez obrazu", boot: "svieti BOOT – chýba disk", hot: "prehriatie – chýba chladič", nopower: "počítač nereaguje" };
  SIMS.skladanie = {
    name: "Postav si počítač", ic: "🛠️",
    intro: "Si technik v servise. Z krabice <b>ťahaj súčiastky myšou alebo prstom</b> na základnú dosku, zapoj <b>káble zo zdroja</b> a stlač <b>⏻</b>. Doska ti kontrolkami prezradí, čo chýba. Skúšaj – pokaziť nič nemôžeš.",
    init,
    act,
    view(st, tid) { N(st); return `<canvas class="sx-cv wide sx-an sx-pc" data-simanim="${tid}" style="aspect-ratio:800/520;touch-action:pan-y"></canvas>
      <p class="sx-note">🖱️ Súčiastku chyť a potiahni na jej miesto. Ťuknutím na súčiastku zistíš, čo to je. Vloženú súčiastku vytiahneš späť do krabice.</p>`; },
    snap(st) { N(st); if (!st.res) return null; return { res: st.res, load: st.load, dual: dual(st), nram: rams(st).length, psu: psuW(st), why: st.why }; },
    need: "Najprv zapni počítač ⏻.",
    desc: s => (RES[s.res] || "?") + (s.nram ? `, RAM ${s.nram}× ${s.dual ? "(dvojkanál)" : "(jednokanál)"}` : ", bez RAM") + (s.load === "ok" ? ", hra beží" : s.load === "psu" ? ", pri hre sa vypol" : ""),
    goals: { a: [
      G("Poskladaj počítač tak, aby po zapnutí naštartoval <b>Windows</b>.", s => s.res === "ok", "zdroj, procesor AMD, chladič, RAM DDR5, grafika, SSD, všetky 3 káble → ⏻"),
      G("Zapni počítač <b>bez pamäte RAM</b> (ostatné nechaj zapojené) a zapíš stav, keď sa rozsvieti kontrolka <b>DRAM</b>.", s => s.res === "dram", "vytiahni RAM, zapni – svieti DRAM"),
      G("Postav <b>herný počítač</b>: dva moduly RAM v <b>dvojkanálovom</b> režime a hra musí bežať bez vypnutia.", s => s.res === "ok" && s.dual && s.load === "ok", "RAM do A2 a B2, zdroj 650 W, spustiť hru")] },
    memo: ["Procesor musí pasovať do <b>pätice</b> (AM5 ≠ LGA1700), RAM do slotu svojho typu (<b>DDR5 ≠ DDR4</b>).", "Po zapnutí doska robí <b>POST</b> – kontrolky CPU, DRAM, VGA, BOOT ukážu, čo chýba.", "Bez <b>chladiča</b> sa procesor prehreje, slabý <b>zdroj</b> nevládze pri záťaži.", "Dva moduly RAM do <b>A2 a B2</b> = dvojkanálový režim, počítač je rýchlejší."],
    vedel: "Skutočné základné dosky majú presne takéto diagnostické kontrolky (Q-LED / EZ Debug LED) – technik hneď vie, kde hľadať chybu.",
    an: { w: 800, h: 520, pw: 380, ph: 900, frame, ptr,
      change(m, st, t) { N(st); if (m.runs === undefined) { m.ton = st.on ? t - 9 : null; m.tl = st.load ? t - 9 : null; }
        else if (m.runs !== st.runs) { if (st.on && !m.wasOn) m.ton = t; if (st.load && !m.lastLoad) m.tl = t; if (!st.on) m.ton = null; }
        m.runs = st.runs; m.wasOn = st.on; m.lastLoad = st.load; } }
  };
})();
/* ===== spoločné pomôcky pre super simulátory ===== */
(function () {
  "use strict";
  const D = window.SIMDU.D;
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  let AC = null;
  let KF = null;   // klávesnica pre aktívny simulátor
  document.addEventListener("keydown", e => { if (!KF || !document.contains(KF.cv())) { KF = null; return; } if (e.ctrlKey || e.metaKey || e.altKey) return; if (KF.fn(e.key, e) !== false) e.preventDefault(); });
  document.addEventListener("pointerdown", e => { if (KF && !(e.target && e.target.closest && e.target.closest(`canvas[data-simanim="${KF.tid}"]`))) KF = null; }, true);
  const HQ = window.SIMDU.HQ = {
    kbd(tid, fn) { KF = fn ? { tid, fn, cv: () => document.querySelector(`canvas[data-simanim="${tid}"]`) } : null; },
    kbdOn: tid => !!(KF && KF.tid === tid),
    FONT,
    T: (c, s, x, y, o) => D.t(c, s, x, y, o),
    ac() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } },
    tone(f, d, dl, v, ty) { if (!AC) return; try { const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + (dl || 0); o.type = ty || "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .04, t0 + .01); g.gain.linearRampToValueAtTime(0, t0 + d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) {} },
    snd: { tap() { HQ.tone(1500, .03, 0, .025); }, ok() { HQ.tone(700, .08); HQ.tone(1050, .12, .07); }, bad() { HQ.tone(190, .2, 0, .035, "sawtooth"); }, win() { HQ.tone(660, .1); HQ.tone(880, .1, .1); HQ.tone(1320, .2, .2); }, click() { HQ.tone(2200, .025, 0, .03, "square"); HQ.tone(1100, .04, .03, .03, "square"); } },
    wrap(c, s, w, fs, b) { c.font = `${b ? "700 " : ""}${fs}px ${FONT}`; const o = []; let l = ""; String(s).split(" ").forEach(x => { const tr = l ? l + " " + x : x; if (c.measureText(tr).width > w && l) { o.push(l); l = x; } else l = tr; }); if (l) o.push(l); return o; },
    inR: (x, y, r, p = 0) => !!r && x >= r[0] - p && x <= r[0] + r[2] + p && y >= r[1] - p && y <= r[1] + r[3] + p,
    btn(c, m, id, r, label, o = {}) {   // r = [x,y,w,h]
      const en = o.en !== false, on = !!o.on, col = o.col || "#2563EB";
      D.box(c, r[0], r[1], r[2], r[3], o.rad || 10, on ? col : en ? (o.fill || "#fff") : "#F1F5F9", on ? col : en ? (o.stroke || "#CBD5E1") : "#E2E8F0", 1.4);
      D.t(c, label, r[0] + r[2] / 2, r[1] + r[3] / 2, { s: o.s || 11.5, b: 1, c: on ? "#fff" : en ? (o.tc || "#1E293B") : "#94A3B8" });
      if (en) (m.ui || (m.ui = [])).push([id, r[0], r[1], r[2], r[3]]);
    },
    hit(m, x, y) { return (m.ui || []).slice().reverse().find(u => HQ.inR(x, y, [u[1], u[2], u[3], u[4]], 2)); },
    toast(c, W, m, t) { if (!m.toast || t - m.toast.t > 3.6) return; const a = Math.min(1, (3.6 - (t - m.toast.t)) * 2), bad = m.toast.k === "bad"; c.globalAlpha = a;
      let fs = 12.5; c.font = `700 ${fs}px ${FONT}`; while (fs > 9 && c.measureText(m.toast.s).width > W - 50) { fs -= .5; c.font = `700 ${fs}px ${FONT}`; }
      const tw = Math.min(W - 24, c.measureText(m.toast.s).width + 28); D.box(c, (W - tw) / 2, 6, tw, 28, 14, bad ? "#FEE2E2" : "#DCFCE7", bad ? "#EF4444" : "#22C55E", 1.5);
      D.t(c, m.toast.s, W / 2, 20, { s: fs, b: 1, c: bad ? "#991B1B" : "#166534" }); c.globalAlpha = 1; },
    say(m, s, k, t) { m.toast = { s, k: k || "ok", t }; },
    reset(st, init) { const r = (st.runs || 0) + 1; Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init(), { runs: r }); },
    norm(st, key, init) { if (st[key] === undefined) { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init()); } return st; },
    view(tid, w, h, note) { return `<canvas class="sx-cv wide sx-an" data-simanim="${tid}" style="aspect-ratio:${w}/${h};touch-action:pan-y"></canvas>${note ? `<p class="sx-note">${note}</p>` : ""}`; },
    okList(tid, key) { const B = window.SIMDU.state(tid); return B ? window.SIMDU.SIMS[key].goals.a.map((g, i) => B.g[i] != null && (g.k === "pick" ? B.g[i] === g.a : !!g.ok(B.g[i]))) : []; }
  };
})();
/* ===== SUPER SIMULÁTOR: Moderátor triedneho chatu (Prima 4.2 – netiketa) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q;
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const T = (c, s, x, y, o) => D.t(c, s, x, y, o);
  /* --- zvuky --- */
  let AC = null; const ac = () => { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } };
  const tone = (f, d, dl, ty, v) => { if (!AC) return; try { const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + (dl || 0); o.type = ty || "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .05, t0 + .01); g.gain.linearRampToValueAtTime(0, t0 + d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) {} };
  const SND = { pop: () => { tone(880, .08); tone(1320, .1, .07); }, ok: () => { tone(660, .09); tone(990, .14, .08); }, bad: () => tone(170, .22, 0, "sawtooth", .035), snap: () => { tone(2400, .03, 0, "square", .03); tone(1200, .05, .04, "square", .03); } };

  /* --- postavy a scenár --- */
  const P = { Bea: "#E11D74", Adam: "#2563EB", Dana: "#7C3AED", Filip: "#EA580C", Cyril: "#0F766E", Ema: "#CA8A04" };
  const MSG = [
    { a: "Bea", s: "Ahojte, zajtra píšeme z biológie? 🐸", k: "ok" },
    { a: "Adam", s: "ÁNO A JA SOM NIČ NEČÍTAL!!! KTO MI POŠLE POZNÁMKY???", k: "caps" },
    { a: "Dana", s: "Pošlem ti fotky zo zošita 📒", k: "ok" },
    { a: "Filip", s: "⚠️ Pošli túto správu 10 kamarátom, inak ti do 24 hodín zmizne účet!!! Je to pravda, overené ⚠️", k: "spam" },
    { a: "Cyril", s: "Pozrite, akú trápnu fotku som odfotil Filipovi v jedálni 😂", k: "foto", img: 1, pile: ["Adam", "😂😂😂 pošli ďalej"] },
    { a: "Bea", s: "Cyril, toto nie je fér…", k: "ok" },
    { a: "Cyril", s: "Ema je úplne hlúpa, nikto sa s ňou nebavte 🙄", k: "sikana", pile: ["Adam", "presne 😂 nebavíme"] },
    { a: "Adam", s: "Bea, drž hubu, nikto sa ťa nepýtal 😡", k: "urazka" },
    { a: "Filip", s: "Kto ide v sobotu na futbal? ⚽", k: "ok" },
    { a: "Cyril", s: "Tu je Emina adresa a číslo: Hlavná 12, 0905 123 456 – napíšte jej, aká je trápna 😂", k: "osobne", pile: ["Adam", "už jej píšem 😈"] },
    { a: "Dana", s: "Ema, nevšímaj si to, sme s tebou ❤️", k: "ok" },
    { a: "Ema", s: "Ďakujem… 🥲", k: "ok" }
  ];
  const NEED = { ok: [], caps: ["warn"], spam: ["del"], foto: ["del", "warn"], sikana: ["shot", "rep"], urazka: ["del", "warn"], osobne: ["shot", "rep", "del"] };
  const WHY = {
    caps: "Písanie VEĽKÝMI PÍSMENAMI pôsobí ako krik. Stačí autora slušne upozorniť.",
    spam: "Reťazová správa straší a klame – nikomu nič nezmizne. Zmaž ju a neposielaj ďalej.",
    foto: "Fotku človeka nesmieš zverejniť bez jeho súhlasu. Zmaž ju a autora upozorni.",
    sikana: "Toto je kyberšikana. Najprv urob screenshot (dôkaz) a nahlás to dospelému.",
    urazka: "Nadávky do chatu nepatria. Zmaž správu a autora upozorni.",
    osobne: "Cudzia adresa a číslo sú osobné údaje a ide o šikanu – dôkaz, nahlásiť a zmazať.",
    ok: "Táto správa je v poriadku."
  };
  const ACTS = [["keep", "👍", "Nechať"], ["warn", "⚠️", "Upozorniť"], ["del", "🗑️", "Zmazať"], ["shot", "📸", "Screenshot"], ["rep", "🚨", "Nahlásiť"]];
  const AN = { keep: "nechané", warn: "upozornený", del: "zmazané", shot: "dôkaz uložený", rep: "nahlásené učiteľke" };

  /* --- stav --- */
  const init = () => ({ i: 0, h: {}, late: {}, atm: 60, bad: 0, good: 0, sik: "", ev: 0, runs: 0 });
  const N = st => { if (!st.h || st.i === undefined) { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init()); } return st; };
  const solved = (st, i) => { const k = MSG[i].k, h = st.h[i] || []; return k === "ok" ? !h.some(a => a !== "keep") : NEED[k].every(a => h.includes(a)); };
  const problems = MSG.map((m, i) => i).filter(i => MSG[i].k !== "ok");
  const pending = st => problems.filter(i => i < st.i && !solved(st, i) && !st.late[i]);
  const isDone = st => st.i >= MSG.length && !pending(st).length;
  const clampA = v => Math.max(0, Math.min(100, v));
  function act(st, a, v) {
    N(st);
    if (a === "reset") { const r = (st.runs || 0) + 1; Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init(), { runs: r }); return "save"; }
    if (a === "next") { if (st.i >= MSG.length) return false; st.i++; return "save"; }
    if (a === "late") { const i = +v; if (st.late[i] || solved(st, i)) return false; st.late[i] = 1; st.atm = clampA(st.atm - 8); if (MSG[i].k === "sikana" && !st.sik) st.sik = "late"; return "save"; }
    if (a === "act") {
      const [si, ac] = v.split(":"), i = +si, M = MSG[i]; if (!M || i >= st.i) return false;
      const h = st.h[i] || (st.h[i] = []); if (h.includes(ac) || h.includes("del") && ac !== "rep") return false;
      const was = solved(st, i) && M.k !== "ok";
      h.push(ac);
      if (M.k === "ok") { if (ac !== "keep") { st.atm = clampA(st.atm - 5); st.bad++; } }
      else if (ac === "keep") { st.atm = clampA(st.atm - 6); st.bad++; }
      else if (!NEED[M.k].includes(ac)) { st.atm = clampA(st.atm - 5); st.bad++; }
      else if ((M.k === "sikana" || M.k === "osobne") && ac === "del" && !h.includes("shot")) { st.atm = clampA(st.atm - 6); st.bad++; st.ev = 1; if (M.k === "sikana") st.sik = "lost"; }
      if (!was && solved(st, i) && M.k !== "ok") { st.good++; st.atm = clampA(st.atm + (st.late[i] ? 3 : 7)); if (M.k === "sikana" && !st.sik) st.sik = h.indexOf("shot") < h.indexOf("rep") ? "ok" : "late"; }
      return "save";
    }
    return false;
  }

  /* --- rozloženie --- */
  const LAY = {
    l: { W: 800, H: 520, ph: [22, 10, 300, 470], pn: [344, 10, 444, 470] },
    p: { W: 380, H: 820, ph: [12, 8, 356, 470], pn: [12, 488, 356, 290] }
  };
  function wrap(c, s, w, fs) { c.font = `${fs}px ${FONT}`; const out = []; let line = ""; s.split(" ").forEach(word => { const tr = line ? line + " " + word : word; if (c.measureText(tr).width > w && line) { out.push(line); line = word; } else line = tr; }); if (line) out.push(line); return out; }
  function face(c, x, y, r, mood, col) {   // mood 0..1
    c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x - r * .33, y - r * .15, r * .14, 0, 6.29); c.arc(x + r * .33, y - r * .15, r * .14, 0, 6.29); c.fill();
    c.strokeStyle = "#fff"; c.lineWidth = Math.max(1.5, r * .12); c.lineCap = "round"; c.beginPath(); const k = (mood - .5) * 2; c.moveTo(x - r * .4, y + r * .3); c.quadraticCurveTo(x, y + r * .3 + k * r * .4, x + r * .4, y + r * .3); c.stroke(); c.lineCap = "butt";
    if (mood < .3) { c.fillStyle = "#7dd3fc"; c.beginPath(); c.ellipse(x + r * .4, y + r * .15, r * .08, r * .14, 0, 0, 6.29); c.fill(); }
  }

  /* --- kreslenie chatu --- */
  function layoutChat(c, st, W, fs) {   // vráti zoznam bublín s výškami
    const items = [];
    for (let i = 0; i < st.i; i++) {
      const M = MSG[i], h = st.h[i] || [], del = h.includes("del");
      const lines = wrap(c, del ? "🚫 Správu odstránil moderátor" : M.s, W * .68, fs);
      const hh = 18 + lines.length * (fs + 4) + (M.img && !del ? 58 : 0) + 6;
      items.push({ t: "m", i, M, lines, del, h: hh });
      const badges = h.filter(a => a !== "del");
      if (badges.length || del && h.length > 1) items.push({ t: "b", i, h: 16 });
      if (h.includes("warn")) items.push({ t: "s", s: `Moderátor: ${M.a}, ${({ caps: "prosím nekrič – veľké písmená pôsobia ako krik.", foto: "fotky iných bez ich súhlasu nezverejňujeme.", urazka: "nadávky do chatu nepatria." })[M.k] || "prosím, dodržiavaj pravidlá chatu."}`, h: 0 });
      if (st.late[i] && MSG[i].pile && !solved(st, i)) items.push({ t: "m", i: -1, M: { a: MSG[i].pile[0], s: MSG[i].pile[1], k: "pile" }, lines: wrap(c, MSG[i].pile[1], W * .68, fs), h: 18 + (fs + 4) + 6 });
    }
    items.forEach(it => { if (it.t === "s") { it.lines = wrap(c, it.s, W * .8, fs - 1.5); it.h = 10 + it.lines.length * (fs + 2) + 6; } });
    return items;
  }
  function drawPhone(c, L, st, m, t, sc) {
    const [x, y, w, h] = L.ph, fs = sc ? 12 : 12.5;
    // telo telefónu
    c.save(); c.shadowColor = "rgba(15,23,42,.35)"; c.shadowBlur = 18; c.shadowOffsetY = 6; D.box(c, x, y, w, h, 34, "#0F172A"); c.restore();
    D.box(c, x + 8, y + 8, w - 16, h - 16, 27, "#F1F5F9");
    const sx = x + 8, sy = y + 8, sw = w - 16, sh = h - 16;
    c.save(); D.rr(c, sx, sy, sw, sh, 27); c.clip();
    // horná lišta
    D.box(c, sx, sy, sw, 74, 0, "#fff"); c.fillStyle = "#E2E8F0"; c.fillRect(sx, sy + 74, sw, 1);
    T(c, "14:32", sx + 30, sy + 14, { s: 11, b: 1 }); T(c, "📶 🔋", sx + sw - 34, sy + 14, { s: 10 });
    D.box(c, sx + sw / 2 - 40, sy + 4, 80, 18, 9, "#0F172A");
    ["Bea", "Adam", "Ema"].forEach((n, k) => { c.beginPath(); c.arc(sx + 30 + k * 12, sy + 46, 11, 0, 6.29); c.fillStyle = P[n]; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); T(c, n[0], sx + 30 + k * 12, sy + 46.5, { s: 10, b: 1, c: "#fff" }); });
    T(c, "7.A trieda 🐸", sx + 72, sy + 40, { s: 14, b: 1, a: "left" }); T(c, "6 spolužiakov + ty (moderátor)", sx + 72, sy + 57, { s: 9.5, a: "left", c: "#64748B" });
    // správy
    const top = sy + 80, bot = sy + sh - 44, items = layoutChat(c, st, sw, fs);
    const typing = m.typing ? 34 : 0, total = items.reduce((a, it) => a + it.h + 6, 0) + typing + 8;
    const maxScroll = Math.max(0, total - (bot - top)); if (m.follow !== false) m.scroll = maxScroll; m.scroll = Math.max(0, Math.min(maxScroll, m.scroll || 0)); m.maxScroll = maxScroll;
    c.save(); c.beginPath(); c.rect(sx, top, sw, bot - top); c.clip();
    let yy = top + 6 - m.scroll; m.hit = [];
    items.forEach(it => {
      if (it.t === "m") {
        const M = it.M, col = P[M.a] || "#64748B", bw = Math.max(...it.lines.map(l => (c.font = `${fs}px ${FONT}`, c.measureText(l).width))) + 22, bh = it.h - 6;
        const bx = sx + 40, sel = m.sel === it.i && it.i >= 0, age = it.i >= 0 && it.i === st.i - 1 ? Math.min(1, (t - (m.tarr || 0)) / .25) : 1;
        c.globalAlpha = age; const yo = (1 - age) * 14;
        c.beginPath(); c.arc(sx + 20, yy + 14 + yo, 12, 0, 6.29); c.fillStyle = col; c.fill(); T(c, M.a[0], sx + 20, yy + 14.5 + yo, { s: 11, b: 1, c: "#fff" });
        const bW = Math.max(bw, M.img && !it.del ? 150 : 0, c.measureText(M.a).width + 22);
        D.box(c, bx, yy + yo, bW, bh, 14, it.del ? "#E2E8F0" : "#fff", sel ? "#2563EB" : "#E2E8F0", sel ? 2.5 : 1);
        if (sel) { c.globalAlpha = .18 * age; D.box(c, bx - 4, yy - 4 + yo, bW + 8, bh + 8, 16, "#3B82F6"); c.globalAlpha = age; }
        T(c, M.a, bx + 11, yy + 11 + yo, { s: 10.5, b: 1, a: "left", c: col });
        it.lines.forEach((l, k) => T(c, l, bx + 11, yy + 25 + k * (fs + 4) + yo, { s: fs, a: "left", c: it.del ? "#64748B" : "#0F172A" }));
        if (M.img && !it.del) { const iy = yy + 22 + it.lines.length * (fs + 4) + yo; D.box(c, bx + 10, iy, 130, 52, 8, "#CBD5E1"); c.fillStyle = "#94A3B8"; c.fillRect(bx + 10, iy + 34, 130, 18); D.e(c, "🍝", bx + 50, iy + 26, 22); D.e(c, "😳", bx + 95, iy + 24, 24); T(c, "📷 foto bez súhlasu", bx + 75, iy + 44, { s: 9, c: "#334155" }); }
        if (it.i >= 0) m.hit.push([it.i, bx, yy, bW, bh]);
        c.globalAlpha = 1;
      } else if (it.t === "b") { const h = (st.h[it.i] || []).filter(a => a !== "keep" || MSG[it.i].k !== "ok"); T(c, h.map(a => ({ warn: "⚠️ upozornený", shot: "📸 dôkaz", rep: "🚨 nahlásené", del: "🗑️", keep: "👍" })[a]).join("  "), sx + 52, yy + 7, { s: 9.5, b: 1, a: "left", c: solved(st, it.i) ? "#15803D" : "#B45309" }); }
      else { D.box(c, sx + sw * .1, yy, sw * .8, it.h - 6, 10, "#FEF3C7"); it.lines.forEach((l, k) => T(c, l, sx + sw / 2, yy + 11 + k * (fs + 2), { s: fs - 1.5, c: "#92400E" })); }
      yy += it.h + 6;
    });
    if (m.typing) { D.box(c, sx + 40, yy, 92, 26, 13, "#fff", "#E2E8F0", 1); T(c, m.typing + " píše", sx + 52, yy + 13, { s: 9.5, a: "left", c: "#64748B" }); for (let k = 0; k < 3; k++) { c.fillStyle = "#94A3B8"; c.beginPath(); c.arc(sx + 108 + k * 7, yy + 13 + Math.sin(t * 8 - k) * 2, 2.3, 0, 6.29); c.fill(); } }
    c.restore();
    if (maxScroll > 0 && m.scroll < maxScroll - 4) { D.box(c, sx + sw - 44, bot - 34, 32, 26, 13, "#2563EB"); T(c, "⬇", sx + sw - 28, bot - 21, { s: 12, b: 1, c: "#fff" }); m.downBtn = [sx + sw - 44, bot - 34, 32, 26]; } else m.downBtn = null;
    // spodná lišta
    D.box(c, sx, bot, sw, sh - (bot - sy), 0, "#fff"); D.box(c, sx + 12, bot + 8, sw - 60, 26, 13, "#F1F5F9"); T(c, "Napíš správu…", sx + 26, bot + 21, { s: 11, a: "left", c: "#94A3B8" }); c.beginPath(); c.arc(sx + sw - 28, bot + 21, 13, 0, 6.29); c.fillStyle = "#2563EB"; c.fill(); T(c, "➤", sx + sw - 27, bot + 21.5, { s: 12, c: "#fff" });
    // koniec
    if (isDone(st)) { const a = Math.min(1, (t - (m.tdone || t)) / .5); c.globalAlpha = a * .92; D.box(c, sx + 18, sy + 150, sw - 36, 150, 18, "#0F172A"); c.globalAlpha = a;
      T(c, st.atm >= 80 ? "🏆 Skvelá moderácia!" : st.atm >= 55 ? "🙂 Dobrá snaha" : "😟 Chat sa vymkol z rúk", sx + sw / 2, sy + 180, { s: 16, b: 1, c: "#fff" });
      T(c, `Atmosféra v triede: ${st.atm} %`, sx + sw / 2, sy + 208, { s: 12.5, c: "#E2E8F0" }); T(c, `Správne vyriešené: ${st.good} / ${problems.length} · chyby: ${st.bad}`, sx + sw / 2, sy + 228, { s: 11.5, c: "#CBD5E1" });
      D.box(c, sx + sw / 2 - 72, sy + 248, 144, 34, 17, "#2563EB"); T(c, "🔁 Začať odznova", sx + sw / 2, sy + 265, { s: 12.5, b: 1, c: "#fff" }); m.resetBtn = [sx + sw / 2 - 72, sy + 248, 144, 34]; c.globalAlpha = 1; } else m.resetBtn = null;
    c.restore();
  }
  function drawPanel(c, L, st, m, t, port) {
    const [x, y, w, h] = L.pn; D.box(c, x, y, w, h, 18, "#FFFFFF", "#E2E8F0", 1.5);
    let yy = y + 22;
    if (!port) { T(c, "🛡️ Si moderátor triedneho chatu", x + 18, yy, { s: 15, b: 1, a: "left" }); yy += 20; T(c, "Ťukni na správu v telefóne a vyber, čo urobíš.", x + 18, yy, { s: 11.5, a: "left", c: "#64748B" }); yy += 18; }
    // vybraná správa
    const sel = m.sel != null && m.sel < st.i ? m.sel : null, M = sel != null ? MSG[sel] : null;
    D.box(c, x + 14, yy, w - 28, port ? 42 : 52, 12, sel != null ? "#EFF6FF" : "#F8FAFC", sel != null ? "#93C5FD" : "#E2E8F0", 1.2);
    if (M) { const ln = wrap(c, `${M.a}: ${(st.h[sel] || []).includes("del") ? "(zmazaná správa)" : M.s}`, w - 52, 11.5); ln.slice(0, port ? 2 : 3).forEach((l, k) => T(c, k === (port ? 1 : 2) && ln.length > (port ? 2 : 3) ? l + "…" : l, x + 26, yy + 13 + k * 14, { s: 11.5, a: "left", c: "#1E3A8A" })); }
    else T(c, "👆 Najprv ťukni na nejakú správu v chate", x + w / 2, yy + (port ? 21 : 26), { s: 12, c: "#64748B" });
    yy += port ? 50 : 62;
    // tlačidlá akcií
    const bw = (w - 28 - 4 * 8) / 5, bh = port ? 50 : 58; m.btns = [];
    ACTS.forEach(([id, ic, lb], k) => { const bx = x + 14 + k * (bw + 8), hd = sel != null && (st.h[sel] || []).includes(id), can = sel != null && !hd && !isDone(st);
      const press = m.pressA === id && t - m.pressT < .15;
      D.box(c, bx, yy + (press ? 2 : 0), bw, bh, 12, hd ? "#DCFCE7" : can ? "#fff" : "#F1F5F9", hd ? "#22C55E" : can ? "#CBD5E1" : "#E2E8F0", 1.5);
      if (can && !press) { c.fillStyle = "rgba(15,23,42,.08)"; c.fillRect(bx + 6, yy + bh, bw - 12, 3); }
      D.e(c, ic, bx + bw / 2, yy + bh * .38, port ? 18 : 22, can || hd ? 1 : .45); T(c, lb, bx + bw / 2, yy + bh * .78, { s: port ? 9.5 : 10.5, b: 1, c: can || hd ? "#0F172A" : "#94A3B8" });
      m.btns.push([id, bx, yy, bw, bh]); });
    yy += bh + (port ? 14 : 20);
    // atmosféra
    const at = m.atmShow = (m.atmShow == null ? st.atm : m.atmShow + (st.atm - m.atmShow) * .12);
    const gx = x + (port ? 60 : 84), gy = yy + (port ? 46 : 60), gr = port ? 42 : 54;
    c.lineWidth = port ? 12 : 15; c.lineCap = "round"; c.strokeStyle = "#E2E8F0"; c.beginPath(); c.arc(gx, gy, gr, Math.PI, 0); c.stroke();
    const gc = at >= 80 ? "#22C55E" : at >= 55 ? "#F59E0B" : "#EF4444"; c.strokeStyle = gc; c.beginPath(); c.arc(gx, gy, gr, Math.PI, Math.PI + Math.PI * at / 100); c.stroke(); c.lineCap = "butt";
    T(c, Math.round(at) + " %", gx, gy - 12, { s: port ? 17 : 21, b: 1, c: gc }); T(c, "atmosféra v triede", gx, gy + 12, { s: port ? 9.5 : 10.5, c: "#64748B" });
    // nálady spolužiakov
    const names = Object.keys(P), fx0 = x + (port ? 130 : 170), fw = (x + w - 18 - fx0) / names.length;
    T(c, "Ako sa cítia spolužiaci:", fx0, yy + 4, { s: 11, b: 1, a: "left", c: "#334155" });
    names.forEach((n, k) => { let md = at / 100; if (n === "Ema") { const s1 = 6 < st.i && !solved(st, 6), s2 = 9 < st.i && !solved(st, 9); md = s1 || s2 ? .12 : st.i > 10 ? .85 : md; } if (n === "Filip" && 4 < st.i && !solved(st, 4)) md = .15; if (n === "Bea" && 7 < st.i && !solved(st, 7)) md = .2;
      const fx = fx0 + fw * (k + .5), fy = yy + (port ? 34 : 40); face(c, fx, fy + Math.sin(t * 2 + k) * 1.2, port ? 14 : 17, md, P[n]); T(c, n, fx, fy + (port ? 24 : 29), { s: 9.5, b: 1, c: "#334155" }); });
    T(c, `✅ vyriešené ${st.good} / ${problems.length}    ❌ chyby ${st.bad}`, fx0, yy + (port ? 78 : 96), { s: 11, b: 1, a: "left", c: "#334155" });
    // spätná väzba
    const fy = yy + (port ? 96 : 120);
    if (m.fb && t - m.fb.t < 6 && fy + 40 < y + h) { const ln = wrap(c, m.fb.s, w - 46, 11.5); D.box(c, x + 14, fy, w - 28, 14 + ln.length * 15, 12, m.fb.k === "bad" ? "#FEF2F2" : "#F0FDF4", m.fb.k === "bad" ? "#FCA5A5" : "#86EFAC", 1.2);
      ln.forEach((l, k) => T(c, l, x + 26, fy + 14 + k * 15, { s: 11.5, a: "left", c: m.fb.k === "bad" ? "#991B1B" : "#166534" })); }
    // reštart
    if (!port || true) { const rb = [x + w - 112, y + h - 34, 98, 24]; D.box(c, rb[0], rb[1], rb[2], rb[3], 12, "#F1F5F9", "#CBD5E1", 1); T(c, "🔁 Odznova", rb[0] + rb[2] / 2, rb[1] + 12, { s: 10.5, b: 1, c: "#334155" }); m.rb = rb; }
  }
  function frame(c, W, H, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"];
    D.bg(c, W, H, "#EEF2FF", "#F8FAFC");
    // priebeh chatu
    if (!window.SIMDU.locked(m.tid || "")) {
      const last = st.i - 1, lp = last >= 0 && MSG[last].k !== "ok" && !solved(st, last) && !st.late[last], since = t - (m.tarr || t);
      m.typing = null;
      if (st.i < MSG.length) {
        if (lp) { if (since > 8) { window.SIMDU.fire(m.tid, "late", String(last)); m.fb = { s: "⏰ Na problém si nezareagoval včas – v chate sa to rozbehlo a atmosféra klesla.", k: "bad", t }; } }
        else { const wait = st.i === 0 ? 1.4 : 3.4; if (since > wait - 1.3) m.typing = MSG[st.i].a; if (since > wait) window.SIMDU.fire(m.tid, "next", "1"); }
      } else if (lp && since > 8) window.SIMDU.fire(m.tid, "late", String(last));
      else { const pd = pending(st); if (pd.length && since > 8) window.SIMDU.fire(m.tid, "late", String(pd[0])); }
    }
    drawPhone(c, L, st, m, t, port); drawPanel(c, L, st, m, t, port);
    let s, k = "";
    if (isDone(st)) { s = st.atm >= 80 ? "🏆 Chat je pod kontrolou – výborná práca, moderátor!" : "Chat skončil. Skús to odznova a zachráň atmosféru v triede."; k = st.atm >= 80 ? "ok" : "warn"; }
    else if (st.i === 0) s = "📱 Chat sa práve začína…";
    else { const pd = pending(st); s = pd.length ? "👀 V chate je problém – nájdi ho, ťukni naň a zasiahni!" : "💬 Sleduj chat. Keď uvidíš porušenie netikety, zasiahni."; k = pd.length ? "warn" : ""; }
    D.status(c, W, H, s, k);
  }
  function change(m, st, t) { N(st); if (m.ci !== st.i || m.cr !== st.runs) { if (st.i > (m.ci || 0) && m.ci !== undefined) { SND.pop(); m.follow = true; } m.tarr = t; if (m.cr !== st.runs) { m.sel = null; m.fb = null; m.atmShow = null; } m.ci = st.i; m.cr = st.runs; } if (isDone(st) && !m.tdone) m.tdone = t; if (!isDone(st)) m.tdone = null; }
  const inR = (x, y, r) => r && x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3];
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); m.tid = tid; const L = LAY[port ? "p" : "l"], ph = L.ph;
    const onMsg = () => (m.hit || []).find(h => inR(x, y, [h[1], h[2], h[3], h[4]]) && y > ph[1] + 88 && y < ph[1] + ph[3] - 52);
    const onBtn = () => (m.btns || []).find(b => inR(x, y, [b[1], b[2], b[3], b[4]]));
    const inChat = inR(x, y, [ph[0] + 8, ph[1] + 88, ph[2] - 16, ph[3] - 140]);
    if (type === "hover" || type === "hit") return !!(onMsg() || onBtn() || inR(x, y, m.rb) || inR(x, y, m.resetBtn) || inR(x, y, m.downBtn) || (type === "hit" && inChat));
    if (type === "down") { ac(); m.dn = { x, y, sc: m.scroll || 0, moved: false, chat: inChat }; return true; }
    if (type === "move") { const d = m.dn; if (!d) return true; if (Math.abs(y - d.y) > 6) d.moved = true; if (d.chat && d.moved) { m.follow = false; m.scroll = d.sc - (y - d.y); if (m.scroll >= (m.maxScroll || 0) - 2) m.follow = true; } return true; }
    if (type === "up") { const d = m.dn; m.dn = null; if (!d || d.moved) return true;
      if (inR(x, y, m.resetBtn) || inR(x, y, m.rb)) { window.SIMDU.fire(tid, "reset", "1"); return true; }
      if (inR(x, y, m.downBtn)) { m.follow = true; return true; }
      const h = onMsg(); if (h) { m.sel = h[0]; SND.snap(); return true; }
      const b = onBtn(); if (b && m.sel != null && !isDone(st)) { const i = m.sel, id = b[0], M = MSG[i], before = (st.h[i] || []).slice(), wasSolved = solved(st, i);
        if (before.includes(id)) return true;
        if (before.includes("del") && id !== "rep") { m.fb = { s: "Správa je už zmazaná.", k: "bad", t }; SND.bad(); return true; }
        const r = window.SIMDU.fire(tid, "act", i + ":" + id); if (r === false) return true; m.pressA = id; m.pressT = t;
        let fb, k = "ok";
        if (M.k === "ok") { if (id === "keep") fb = "👍 Správne – táto správa je v poriadku, netreba zasahovať."; else { fb = "❌ Táto správa je v poriadku. Zbytočný zásah – moderátor nemá cenzurovať slušné správy."; k = "bad"; } }
        else if (id === "keep") { fb = "❌ Toto by si nemal nechať tak. " + WHY[M.k]; k = "bad"; }
        else if (!NEED[M.k].includes(id)) { fb = "❌ To tu nepomôže. " + WHY[M.k]; k = "bad"; }
        else if ((M.k === "sikana" || M.k === "osobne") && id === "del" && !before.includes("shot")) { fb = "❌ Zmazal si správu skôr, než si uložil dôkaz! Dospelí teraz nevidia, čo sa stalo."; k = "bad"; }
        else if (solved(st, i) && !wasSolved) fb = "✅ Výborne! " + WHY[M.k];
        else fb = "👍 Dobrý krok. Ešte niečo chýba… (" + WHY[M.k].split(".")[0].toLowerCase() + ")";
        m.fb = { s: fb, k, t }; k === "bad" ? SND.bad() : SND.ok(); return true; }
      return true; }
    if (type === "cancel") { m.dn = null; return true; }
    return false;
  }

  SIMS.h_chat = {
    name: "Moderátor triedneho chatu", ic: "🛡️",
    intro: "Si <b>moderátor</b> triedneho skupinového chatu 7.A. Správy prichádzajú naživo. Keď niekto poruší <b>netiketu</b>, ťukni na jeho správu a vyber, čo urobíš: nechať, upozorniť, zmazať, urobiť screenshot alebo nahlásiť dospelému. Sleduj, ako sa cítia spolužiaci.",
    init, act,
    view(st, tid) { N(st); return `<canvas class="sx-cv wide sx-an" data-simanim="${tid}" style="aspect-ratio:800/520;touch-action:pan-y"></canvas><p class="sx-note">👆 Ťukni na správu a potom na akciu. Chat sa dá posúvať prstom. Ak to nevyjde, daj 🔁 Odznova.</p>`; },
    snap(st) { N(st); return { atm: st.atm, done: isDone(st), sik: st.sik, good: st.good, bad: st.bad, i: st.i }; },
    desc: s => `${s.done ? "chat dokončený" : `správ ${s.i}/${MSG.length}`}, atmosféra ${s.atm} %, vyriešené ${s.good}/${problems.length}, chyby ${s.bad}`,
    goals: { a: [
      G("Odmoderuj <b>celý chat</b> tak, aby atmosféra v triede skončila aspoň na <b>80 %</b>.", s => s.done && s.atm >= 80, "kričanie upozorniť, reťazovku zmazať, fotku a nadávku zmazať + upozorniť, šikanu screenshot + nahlásiť; slušné správy nechať"),
      G("Keď Cyril začne šikanovať Emu, najprv zabezpeč <b>dôkaz</b> a potom to <b>nahlás</b> dospelému. Zapíš stav, keď je to vyriešené.", s => s.sik === "ok", "📸 Screenshot a až potom 🚨 Nahlásiť – nemaž pred screenshotom"),
      Q("Spolužiak píše do chatu VŠETKO VEĽKÝMI PÍSMENAMI. Ako to pôsobí?", ["Ako krik – pôsobí to agresívne", "Ako zdvorilosť", "Ako vtip", "Nijako, je to jedno"], "veľké písmená = krik")] },
    memo: ["<b>Netiketa</b> = pravidlá slušného správania na internete.", "VEĽKÉ PÍSMENÁ = krik, reťazovky neposielaj ďalej, fotky iných len s ich súhlasom.", "Pri <b>kyberšikane</b>: urob <b>screenshot</b> (dôkaz), <b>nahlás</b> dospelému, nemaž dôkazy skôr."],
    vedel: "Väčšina sociálnych sietí má tlačidlo „Nahlásiť“. Nahlásenie je anonymné – autor sa nedozvie, kto ho nahlásil.",
    an: { w: 800, h: 520, pw: 380, ph: 820, frame, ptr, change }
  };
})();
/* ===== SUPER SIMULÁTOR: Logo štúdio (Sekunda 3.2 – logo firmy) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q;
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const T = (c, s, x, y, o) => D.t(c, s, x, y, o);
  let AC = null; const ac = () => { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } };
  const tone = (f, d, dl, v) => { if (!AC) return; try { const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + (dl || 0); o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .04, t0 + .01); g.gain.linearRampToValueAtTime(0, t0 + d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) {} };
  const tick = () => tone(1400, .04, 0, .03), yay = () => { tone(660, .1); tone(880, .1, .1); tone(1320, .18, .2); };

  /* --- klienti, farby, ikony, písma --- */
  const CL = {
    pizza: { n: "Pizzeria Kraska", em: "🍕", brief: "Rodinná pizzeria. Chceme logo, ktoré pôsobí teplo, priateľsky a chutne.", like: ["red", "orange", "yellow", "green"], hate: ["purple", "gray", "teal"], ic: ["pizza", "heart"], font: ["play", "modern"], word: "Kraska" },
    zub: { n: "Zubná klinika Úsmev", em: "🦷", brief: "Moderná zubná klinika. Logo má pôsobiť čisto, dôveryhodne a pokojne.", like: ["blue", "teal", "green", "white"], hate: ["red", "orange", "black"], ic: ["tooth", "heart", "leaf"], font: ["modern", "elegant"], word: "Úsmev" },
    hra: { n: "Herný klub Pixel", em: "🎮", brief: "Klub pre hráčov. Chceme logo plné energie, odvážne a moderné.", like: ["purple", "black", "blue", "yellow"], hate: ["gray", "white"], ic: ["pad", "bolt", "star"], font: ["modern", "play"], word: "PIXEL" }
  };
  const COL = { red: "#E53935", orange: "#FB8C00", yellow: "#FDD835", green: "#43A047", teal: "#00897B", blue: "#1E88E5", purple: "#8E24AA", black: "#212121", gray: "#9E9E9E", white: "#FFFFFF" };
  const CN = { red: "červená", orange: "oranžová", yellow: "žltá", green: "zelená", teal: "tyrkysová", blue: "modrá", purple: "fialová", black: "čierna", gray: "sivá", white: "biela" };
  const FONTS = { modern: ['700 X system-ui,"Segoe UI",Arial,sans-serif', "Moderné"], elegant: ['italic 700 X Georgia,"Times New Roman",serif', "Elegantné"], play: ['700 X "Comic Sans MS","Chalkboard SE","Marker Felt",cursive', "Hravé"] };
  const ICONS = ["pizza", "tooth", "pad", "leaf", "star", "bolt", "heart"];
  const ICN = { pizza: "pizza", tooth: "zub", pad: "ovládač", leaf: "list", star: "hviezda", bolt: "blesk", heart: "srdce" };
  function icon(c, k, x, y, s, col) {
    c.save(); c.translate(x, y); c.scale(s / 100, s / 100); c.fillStyle = col; c.strokeStyle = col; c.lineJoin = "round";
    const p = () => c.beginPath();
    if (k === "pizza") { p(); c.moveTo(0, 46); c.lineTo(-42, -32); c.quadraticCurveTo(0, -56, 42, -32); c.closePath(); c.fill(); c.globalCompositeOperation = "destination-out"; [[-14, -18], [12, -22], [0, 6], [-4, 26]].forEach(([a, b]) => { p(); c.arc(a, b, 7, 0, 6.29); c.fill(); }); c.globalCompositeOperation = "source-over"; }
    else if (k === "tooth") { p(); c.moveTo(-34, -30); c.bezierCurveTo(-34, -52, -10, -50, 0, -40); c.bezierCurveTo(10, -50, 34, -52, 34, -30); c.bezierCurveTo(34, -8, 24, 8, 20, 44); c.bezierCurveTo(16, 52, 8, 46, 6, 30); c.bezierCurveTo(4, 14, -4, 14, -6, 30); c.bezierCurveTo(-8, 46, -16, 52, -20, 44); c.bezierCurveTo(-24, 8, -34, -8, -34, -30); c.fill(); }
    else if (k === "pad") { p(); c.moveTo(-30, -24); c.lineTo(30, -24); c.bezierCurveTo(50, -24, 54, 10, 48, 30); c.bezierCurveTo(44, 44, 30, 40, 22, 26); c.lineTo(-22, 26); c.bezierCurveTo(-30, 40, -44, 44, -48, 30); c.bezierCurveTo(-54, 10, -50, -24, -30, -24); c.fill(); c.globalCompositeOperation = "destination-out"; c.fillRect(-32, -4, 18, 6); c.fillRect(-26, -10, 6, 18); [[22, -8], [32, 2]].forEach(([a, b]) => { p(); c.arc(a, b, 5, 0, 6.29); c.fill(); }); c.globalCompositeOperation = "source-over"; }
    else if (k === "leaf") { p(); c.moveTo(-36, 40); c.bezierCurveTo(-44, -20, 10, -50, 44, -44); c.bezierCurveTo(46, 10, 10, 50, -36, 40); c.fill(); c.globalCompositeOperation = "destination-out"; c.lineWidth = 5; p(); c.moveTo(-30, 34); c.quadraticCurveTo(6, 0, 30, -30); c.stroke(); c.globalCompositeOperation = "source-over"; }
    else if (k === "star") { p(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 20 : 48, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r + 4); } c.closePath(); c.fill(); }
    else if (k === "bolt") { p(); c.moveTo(10, -50); c.lineTo(-30, 6); c.lineTo(-2, 6); c.lineTo(-12, 50); c.lineTo(30, -8); c.lineTo(2, -8); c.closePath(); c.fill(); }
    else if (k === "heart") { p(); c.moveTo(0, 40); c.bezierCurveTo(-60, 0, -40, -50, 0, -22); c.bezierCurveTo(40, -50, 60, 0, 0, 40); c.fill(); }
    c.restore();
  }
  /* --- WCAG kontrast --- */
  const lum = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(u => u <= .03928 ? u / 12.92 : Math.pow((u + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };

  /* --- stav --- */
  const init = () => ({ cl: "pizza", ic: "star", icC: "gray", txC: "gray", bg: "none", bgC: "white", font: "elegant", ix: 140, iy: 92, tx: 140, ty: 196, ts: 30, is: 86, word: 1, runs: 0 });
  const N = st => { if (!st.cl || !CL[st.cl]) { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init()); } return st; };
  function act(st, a, v) {
    N(st);
    if (a === "set") { const [k, x] = v.split(":"); if (!["cl", "ic", "icC", "txC", "bg", "bgC", "font", "word"].includes(k)) return false; st[k] = k === "word" ? +x : x; return "save"; }
    if (a === "pos") { const [k, x, y] = v.split(":"); if (k === "i") { st.ix = +x; st.iy = +y; } else { st.tx = +x; st.ty = +y; } return "save"; }
    if (a === "size") { const [k, x] = v.split(":"); if (k === "t") st.ts = Math.max(14, Math.min(64, +x)); else st.is = Math.max(30, Math.min(170, +x)); return "save"; }
    if (a === "reset") { const r = (st.runs || 0) + 1, cl = st.cl; Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init(), { runs: r, cl }); return "save"; }
    return false;
  }
  const word = st => st.word ? CL[st.cl].word : CL[st.cl].word[0];
  function textBox(c, st) { c.font = FONTS[st.font][0].replace("X", st.ts + "px"); const w = c.measureText(word(st)).width; return [st.tx - w / 2, st.ty - st.ts * .55, w, st.ts * 1.1]; }
  const iconBox = st => [st.ix - st.is * .5, st.iy - st.is * .5, st.is, st.is];
  const BG = st => st.bg === "circle" ? { t: "c", x: 140, y: 140, r: 118 } : st.bg === "square" ? { t: "s", x: 26, y: 26, w: 228, h: 228 } : null;
  const inBg = (st, x, y) => { const b = BG(st); if (!b) return false; return b.t === "c" ? Math.hypot(x - b.x, y - b.y) < b.r : x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; };
  /* --- vyhodnotenie --- */
  function evalLogo(c, st) {
    const C = CL[st.cl], tb = textBox(c, st), ib = iconBox(st), issues = [], good = [];
    const behind = (x, y) => inBg(st, x, y) ? COL[st.bgC] : "#FFFFFF";
    const trT = ratio(COL[st.txC], behind(st.tx, st.ty)), trI = ratio(COL[st.icC], behind(st.ix, st.iy));
    const used = new Set([st.icC, st.txC]); if (st.bg !== "none") used.add(st.bgC); const nCol = used.size;
    let psych = 0; used.forEach(k => { if (C.like.includes(k)) psych += 1; else if (C.hate.includes(k)) psych -= 1.2; }); psych = Math.max(0, Math.min(1, (psych + 1) / 3));
    const icFit = C.ic.includes(st.ic) ? 1 : .3, fFit = C.font.includes(st.font) ? 1 : .35;
    const ov = !(tb[0] + tb[2] < ib[0] + 6 || ib[0] + ib[2] < tb[0] + 6 || tb[1] + tb[3] < ib[1] + 6 || ib[1] + ib[3] < tb[1] + 6);
    const out = [tb, ib].some(b => b[0] < 4 || b[1] < 4 || b[0] + b[2] > 276 || b[1] + b[3] > 276);
    const cen = Math.abs(st.ix - 140) < 14 && Math.abs(st.tx - 140) < 14 || Math.abs(st.iy - st.ty) < 18;
    const small = st.word ? st.ts >= 32 : true;
    const cS = Math.min(1, (Math.min(trT, trI) - 1) / 3.5);
    const parts = { psych: psych * .7 + icFit * .3, kontrast: cS, citat: small ? 1 : st.ts / 32 * .6, farby: nCol <= 3 ? 1 : .3, kompoz: (ov ? 0 : .55) + (out ? 0 : .3) + (cen ? .15 : 0), pismo: fFit };
    const W = { psych: 28, kontrast: 22, citat: 12, farby: 12, kompoz: 16, pismo: 10 };
    const score = Math.round(Object.keys(W).reduce((a, k) => a + W[k] * Math.max(0, Math.min(1, parts[k])), 0));
    if (C.hate.includes(st.icC) || C.hate.includes(st.txC) || (st.bg !== "none" && C.hate.includes(st.bgC))) issues.push(`Farba ${[st.icC, st.txC, st.bgC].filter(k => C.hate.includes(k)).map(k => CN[k])[0]} mi k nám vôbec nesedí.`);
    else if (psych > .8) good.push("Farby presne vystihujú našu firmu!");
    if (!C.ic.includes(st.ic)) issues.push(`Symbol ${ICN[st.ic]} nemá s nami veľa spoločné.`);
    if (trT < 3) issues.push(`Názov skoro nevidno – slabý kontrast (${trT.toFixed(1)} : 1).`); else if (trI < 2.2) issues.push(`Symbol splýva s pozadím (kontrast ${trI.toFixed(1)} : 1).`);
    if (ov) issues.push("Symbol a text sa prekrývajú."); if (out) issues.push("Niečo trčí mimo plochy loga.");
    if (nCol > 3) issues.push(`Máš ${nCol} farby – logo je pestré. Stačia 2 – 3.`);
    if (!small) issues.push("Názov je primalý – na vizitke ho neprečítam.");
    if (!C.font.includes(st.font)) issues.push(`Písmo ${FONTS[st.font][1].toLowerCase()} k nám nepasuje.`);
    return { score, parts, trT, trI, nCol, issues, good };
  }
  function drawLogo(c, st, k) {   // k = mierka (plocha 280)
    c.save(); c.scale(k, k);
    const b = BG(st); c.fillStyle = COL[st.bgC];
    if (b && b.t === "c") { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 6.29); c.fill(); } else if (b) { D.rr(c, b.x, b.y, b.w, b.h, 30); c.fill(); }
    icon(c, st.ic, st.ix, st.iy, st.is, COL[st.icC]);
    if (st.word !== 2) { c.font = FONTS[st.font][0].replace("X", st.ts + "px"); c.fillStyle = COL[st.txC]; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(word(st), st.tx, st.ty); }
    c.restore();
  }
  /* cache náhľadov */
  function renders(m, st, sig) {
    if (m.rsig === sig && m.rc) return m.rc;
    const mk = (w, h) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; return cv; };
    const big = mk(280, 280), bx = big.getContext("2d"); bx.fillStyle = "#fff"; bx.fillRect(0, 0, 280, 280); drawLogo(bx, st, 1);
    const tiny = mk(32, 32), tx = tiny.getContext("2d"); tx.fillStyle = "#fff"; tx.fillRect(0, 0, 32, 32); tx.drawImage(big, 0, 0, 32, 32);
    const gray = mk(280, 280), gx = gray.getContext("2d"); gx.drawImage(big, 0, 0); try { const im = gx.getImageData(0, 0, 280, 280), d = im.data; for (let i = 0; i < d.length; i += 4) { const y = .2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2]; d[i] = d[i + 1] = d[i + 2] = y; } gx.putImageData(im, 0, 0); } catch (e) {}
    const dark = mk(280, 280), dx = dark.getContext("2d"); dx.fillStyle = "#111827"; dx.fillRect(0, 0, 280, 280); drawLogo(dx, st, 1);
    m.rsig = sig; m.rc = { big, tiny, gray, dark }; return m.rc;
  }

  /* --- rozloženie --- */
  const LAY = {
    l: { W: 800, H: 620, art: [300, 52, 280], left: [12, 12, 276], prev: [594, 12, 194], rx: [300, 342, 280], rb: [12, 486, 110, 26] },
    p: { W: 380, H: 1110, art: [50, 40, 280], left: [12, 562, 356], prev: [12, 940, 356], rx: [12, 332, 356], rb: [258, 6, 110, 26], port: 1 }
  };
  function swatches(c, m, keyName, x, y, w, sel, withNone) {
    const keys = Object.keys(COL), n = keys.length + (withNone ? 1 : 0), s = Math.min(24, (w - (n - 1) * 4) / n);
    keys.forEach((k, i) => { const sx = x + i * (s + 4); D.box(c, sx, y, s, s, 6, COL[k], sel === k ? "#0F172A" : "#CBD5E1", sel === k ? 3 : 1); if (sel === k) { c.strokeStyle = "#fff"; c.lineWidth = 1.5; D.rr(c, sx + 3, y + 3, s - 6, s - 6, 4); c.stroke(); } m.ui.push([keyName + ":" + k, sx, y, s, s]); });
    if (withNone) { const sx = x + keys.length * (s + 4); D.box(c, sx, y, s, s, 6, "#fff", sel === "none" ? "#0F172A" : "#CBD5E1", sel === "none" ? 3 : 1); c.strokeStyle = "#EF4444"; c.lineWidth = 2; c.beginPath(); c.moveTo(sx + 4, y + s - 4); c.lineTo(sx + s - 4, y + 4); c.stroke(); m.ui.push([keyName + ":none", sx, y, s, s]); }
    return s;
  }
  function chips(c, m, keyName, x, y, w, opts, sel, h) {
    const bw = (w - (opts.length - 1) * 6) / opts.length; h = h || 28;
    opts.forEach(([k, lb], i) => { const bx = x + i * (bw + 6), on = sel === k; D.box(c, bx, y, bw, h, 9, on ? "#0F766E" : "#fff", on ? "#0B5F58" : "#CBD5E1", 1.3); T(c, lb, bx + bw / 2, y + h / 2, { s: 11, b: 1, c: on ? "#fff" : "#334155" }); m.ui.push([keyName + ":" + k, bx, y, bw, h]); });
  }
  function slider(c, m, id, x, y, w, v, a, b, lb) {
    const u = (v - a) / (b - a); T(c, lb, x, y - 1, { s: 10.5, b: 1, a: "left", c: "#334155" }); D.box(c, x, y + 8, w, 6, 3, "#E2E8F0"); D.box(c, x, y + 8, w * u, 6, 3, "#14B8A6");
    c.beginPath(); c.arc(x + w * u, y + 11, 9, 0, 6.29); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = "#0F766E"; c.lineWidth = 2.5; c.stroke(); m.sl.push([id, x, y, w, a, b]);
  }
  const darkOk = v => v.bg !== "none" ? ratio(COL[v.bgC], "#111827") >= 1.6 || ratio(COL[v.icC], "#111827") >= 2 : (v.word === 2 || ratio(COL[v.txC], "#111827") >= 3) && ratio(COL[v.icC], "#111827") >= 2;
  function frame(c, W, H, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; m.sl = [];
    D.bg(c, W, H, "#F5F3FF", "#FAFAFA");
    const view = Object.assign({}, st); if (m.drag && m.drag.moved) { if (m.drag.k === "i") { view.ix = m.drag.x; view.iy = m.drag.y; } else { view.tx = m.drag.x; view.ty = m.drag.y; } } if (m.sz) { if (m.sz.k === "t") view.ts = m.sz.v; else view.is = m.sz.v; }
    const E = evalLogo(c, view), C = CL[view.cl];
    // --- plátno loga
    const [ax, ay, as] = L.art; m.art = [ax, ay, as];
    T(c, port ? "🎨 Tvoje logo" : "🎨 Tvoje logo – prvky ťahaj myšou", port ? ax : ax + as / 2, ay - 14, port ? { s: 12, b: 1, a: "left", c: "#4C1D95" } : { s: 12, b: 1, c: "#4C1D95" });
    c.save(); c.shadowColor = "rgba(76,29,149,.18)"; c.shadowBlur = 16; c.shadowOffsetY = 4; D.box(c, ax, ay, as, as, 14, "#fff"); c.restore();
    c.save(); D.rr(c, ax, ay, as, as, 14); c.clip(); c.translate(ax, ay); c.strokeStyle = "rgba(124,58,237,.08)"; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * 35, 0); c.lineTo(i * 35, 280); c.moveTo(0, i * 35); c.lineTo(280, i * 35); c.stroke(); }
    c.strokeStyle = "rgba(124,58,237,.25)"; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(140, 0); c.lineTo(140, 280); c.stroke(); c.setLineDash([]);
    drawLogo(c, view, 1);
    const sel = m.drag ? m.drag.k : m.focus; const ib = iconBox(view), tb = textBox(c, view);
    [["i", ib], ["t", tb]].forEach(([k, b]) => { if (k === "t" && view.word === 2) return; const on = sel === k; c.strokeStyle = on ? "#7C3AED" : "rgba(124,58,237,.3)"; c.lineWidth = on ? 2 : 1; c.setLineDash(on ? [] : [4, 3]); c.strokeRect(b[0] - 4, b[1] - 4, b[2] + 8, b[3] + 8); c.setLineDash([]);
      if (on) { c.fillStyle = "#7C3AED"; c.beginPath(); c.arc(b[0] + b[2] + 4, b[1] + b[3] + 4, 7, 0, 6.29); c.fill(); T(c, "↘", b[0] + b[2] + 4, b[1] + b[3] + 4, { s: 9, b: 1, c: "#fff" }); } });
    c.restore();
    // --- klient a reakcia
    const [rx, ry, rw] = L.rx, sc = E.score, mood = sc / 100;
    D.box(c, rx, ry, rw, port ? 150 : 176, 14, "#fff", "#DDD6FE", 1.5);
    const fx = rx + 42, fy = ry + 46; c.fillStyle = "#FCD9B6"; c.beginPath(); c.arc(fx, fy, 26, 0, 6.29); c.fill(); c.fillStyle = "#1F2937"; c.beginPath(); c.arc(fx - 9, fy - 5, 3, 0, 6.29); c.arc(fx + 9, fy - 5, 3, 0, 6.29); c.fill();
    c.strokeStyle = "#1F2937"; c.lineWidth = 2.5; c.lineCap = "round"; c.beginPath(); c.moveTo(fx - 10, fy + 9); c.quadraticCurveTo(fx, fy + 9 + (mood - .55) * 22, fx + 10, fy + 9); c.stroke(); c.lineCap = "butt"; T(c, C.em, fx + 20, fy - 22, { s: 16 });
    T(c, "klient", fx, fy + 38, { s: 9.5, c: "#64748B" });
    const gx = rx + 84, gw = rw - 98; T(c, `Spokojnosť klienta: ${sc} %`, gx, ry + 20, { s: 12.5, b: 1, a: "left", c: sc >= 85 ? "#15803D" : sc >= 60 ? "#B45309" : "#B91C1C" });
    D.box(c, gx, ry + 30, gw, 10, 5, "#EDE9FE"); const shw = m.scS = m.scS == null ? sc : m.scS + (sc - m.scS) * .15; D.box(c, gx, ry + 30, gw * shw / 100, 10, 5, sc >= 85 ? "#22C55E" : sc >= 60 ? "#F59E0B" : "#EF4444");
    const say = (E.issues.length ? E.issues.slice(0, 2) : [sc >= 85 ? "Nádhera! Presne toto sme chceli. 😍" : "Je to fajn, ale ešte to vylaď."]).concat(E.issues.length ? [] : E.good.slice(0, 1));
    let ly = ry + 58; say.forEach(s => { const lines = wrapT(c, "„" + s + "“", gw, 11.5); lines.forEach(l => { T(c, l, gx, ly, { s: 11.5, a: "left", c: "#334155" }); ly += 15; }); ly += 3; });
    if (sc >= 85 && (m.lastSc || 0) < 85 && m.lastSc != null) yay(); m.lastSc = sc;
    // --- ľavý panel: zadanie + nástroje
    const [lx, ly0, lw] = L.left; let yy = ly0;
    D.box(c, lx, yy, lw, 92, 14, "#fff", "#DDD6FE", 1.5); T(c, "📋 Klient:", lx + 12, yy + 16, { s: 11, b: 1, a: "left", c: "#6D28D9" });
    chips(c, m, "cl", lx + 70, yy + 5, lw - 82, Object.keys(CL).map(k => [k, CL[k].em + " " + CL[k].n.split(" ")[0]]), view.cl, 24);
    wrapT(c, C.brief, lw - 24, 11).forEach((l, i) => T(c, l, lx + 12, yy + 46 + i * 14, { s: 11, a: "left", c: "#334155" })); yy += 102;
    T(c, "Symbol", lx, yy + 6, { s: 10.5, b: 1, a: "left", c: "#334155" }); yy += 14;
    const isz = Math.min(36, (lw - 6 * 6) / 7); ICONS.forEach((k, i) => { const bx = lx + i * (isz + 6), on = view.ic === k; D.box(c, bx, yy, isz, isz, 9, on ? "#EDE9FE" : "#fff", on ? "#7C3AED" : "#CBD5E1", on ? 2 : 1); icon(c, k, bx + isz / 2, yy + isz / 2, isz * .62, on ? "#6D28D9" : "#475569"); m.ui.push(["ic:" + k, bx, yy, isz, isz]); }); yy += isz + 10;
    T(c, "Farba symbolu", lx, yy + 6, { s: 10.5, b: 1, a: "left", c: "#334155" }); yy += 13; yy += swatches(c, m, "icC", lx, yy, lw, view.icC) + 8;
    T(c, "Farba textu", lx, yy + 6, { s: 10.5, b: 1, a: "left", c: "#334155" }); yy += 13; yy += swatches(c, m, "txC", lx, yy, lw, view.txC) + 8;
    T(c, "Pozadie", lx, yy + 6, { s: 10.5, b: 1, a: "left", c: "#334155" }); chips(c, m, "bg", lx + 54, yy - 4, lw - 54, [["none", "žiadne"], ["circle", "● kruh"], ["square", "■ štvorec"]], view.bg, 22); yy += 24;
    if (view.bg !== "none") { yy += swatches(c, m, "bgC", lx, yy, lw, view.bgC) + 8; } else yy += 4;
    T(c, "Písmo", lx, yy + 6, { s: 10.5, b: 1, a: "left", c: "#334155" }); chips(c, m, "font", lx + 54, yy - 4, lw - 54, Object.keys(FONTS).map(k => [k, FONTS[k][1]]), view.font, 22); yy += 26;
    T(c, "Text", lx, yy + 6, { s: 10.5, b: 1, a: "left", c: "#334155" }); chips(c, m, "word", lx + 54, yy - 4, lw - 54, [[1, "celý názov"], [0, "iniciála"], [2, "bez textu"]], view.word, 22); yy += 32;
    slider(c, m, "is", lx, yy, lw / 2 - 10, view.is, 30, 170, "Veľkosť symbolu"); slider(c, m, "ts", lx + lw / 2 + 4, yy, lw / 2 - 10, view.ts, 14, 64, "Veľkosť textu"); yy += 26;
    // --- náhľady
    const R = renders(m, view, JSON.stringify(view)), [px, py, pw] = L.prev;
    const card = (x, y, w, h, title, fn, okv, note) => { D.box(c, x, y, w, h, 12, "#fff", "#E5E7EB", 1.2); T(c, title, x + 8, y + 12, { s: 10.5, b: 1, a: "left", c: "#334155" }); if (okv != null) T(c, okv ? "✅" : "⚠️", x + w - 12, y + 12, { s: 11 }); fn(x, y + 22, w, h - 22); if (note) T(c, note, x + w / 2, y + h - 9, { s: 9.5, c: okv ? "#15803D" : "#B45309" }); };
    const cols = port ? 4 : 1, cw = port ? (pw - 18) / 4 : pw, ch = port ? 112 : 134;
    const P = [
      [port ? "📱 32 px" : "📱 Ikona 32 px", (x, y, w, h) => { const s = Math.min(w - 20, h - 24); c.imageSmoothingEnabled = false; D.box(c, x + w / 2 - s / 2 - 3, y + 2, s + 6, s + 6, 12, "#E5E7EB"); c.drawImage(R.tiny, x + w / 2 - s / 2, y + 5, s, s); c.imageSmoothingEnabled = true; }, view.word !== 1 || view.ts >= 46, view.word !== 1 || view.ts >= 46 ? "čitateľné" : "text sa zlieva"],
      [port ? "🖨️ ČB" : "🖨️ Čiernobielo", (x, y, w, h) => { const s = Math.min(w - 20, h - 22); c.drawImage(R.gray, x + w / 2 - s / 2, y + 2, s, s); }, E.trT >= 4.5 && E.trI >= 2.2, `kontrast ${E.trT.toFixed(1)} : 1`],
      ["🪪 Vizitka", (x, y, w, h) => { const cw2 = Math.min(w - 16, (h - 18) * 1.7), chh = cw2 / 1.7, x0 = x + w / 2 - cw2 / 2; D.box(c, x0, y + 2, cw2, chh, 6, "#fff", "#D1D5DB", 1); c.drawImage(R.big, x0 + 6, y + 6, chh - 8, chh - 8); c.fillStyle = "#9CA3AF"; for (let i = 0; i < 3; i++) c.fillRect(x0 + chh + 2, y + 14 + i * 9, cw2 - chh - 10 - i * 8, 3); }, null, ""],
      [port ? "🌙 Tma" : "🌙 Na tmavom", (x, y, w, h) => { const s = Math.min(w - 20, h - 22); c.drawImage(R.dark, x + w / 2 - s / 2, y + 2, s, s); }, darkOk(view), darkOk(view) ? "vidno" : "splýva s tmou"]
    ];
    P.forEach((p, i) => card(px + (port ? (i % cols) * (cw + 6) : 0), py + (port ? 0 : i * (ch + 6)), cw, ch, p[0], p[1], p[2], p[3]));
    // metriky (len na šírku, na výšku pod reakciou)
    const mx = port ? rx : rx, my = port ? ry + 160 : ry + 184; const mw = port ? rw : rw;
    if (!port || true) { const keys = [["psych", "Farby a symbol k firme"], ["kontrast", "Kontrast"], ["kompoz", "Rozloženie"], ["farby", `Počet farieb (${E.nCol})`]];
      keys.forEach(([k, lb], i) => { const x = mx + (i % 2) * (mw / 2 + 4), y = my + Math.floor(i / 2) * 26, w = mw / 2 - 4, v = Math.max(0, Math.min(1, E.parts[k])); T(c, lb, x, y, { s: 10, a: "left", c: "#475569" }); D.box(c, x, y + 7, w, 7, 3.5, "#E5E7EB"); D.box(c, x, y + 7, w * v, 7, 3.5, v > .8 ? "#22C55E" : v > .5 ? "#F59E0B" : "#EF4444"); }); }
    const rb = L.rb; D.box(c, rb[0], rb[1], rb[2], rb[3], 12, "#F1F5F9", "#CBD5E1", 1); T(c, "🔁 Nový návrh", rb[0] + rb[2] / 2, rb[1] + 12, { s: 10.5, b: 1, c: "#334155" }); m.ui.push(["reset:1", ...rb]);
    D.status(c, W, H, sc >= 85 ? `🏆 Klient je nadšený (${sc} %)! Skús aj iného klienta.` : "🖐️ Ťahaj symbol a text na ploche, vyber farby, písmo a pozadie. Sleduj náhľady a reakciu klienta.", sc >= 85 ? "ok" : "");
  }
  function wrapT(c, s, w, fs) { c.font = `${fs}px ${FONT}`; const o = []; let l = ""; s.split(" ").forEach(x => { const tr = l ? l + " " + x : x; if (c.measureText(tr).width > w && l) { o.push(l); l = x; } else l = tr; }); if (l) o.push(l); return o; }
  const inR = (x, y, r, p = 0) => x >= r[0] - p && x <= r[0] + r[2] + p && y >= r[1] - p && y <= r[1] + r[3] + p;
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const L = LAY[port ? "p" : "l"], [ax, ay, as] = L.art, lx = x - ax, ly = y - ay, inArt = inR(x, y, [ax, ay, as, as]);
    const cv = document.createElement("canvas").getContext("2d"), ib = iconBox(st), tb = textBox(cv, st);
    const corner = b => Math.hypot(lx - (b[0] + b[2] + 4), ly - (b[1] + b[3] + 4)) < 12;
    const hitEl = () => { if (m.focus === "t" && st.word !== 2 && corner(tb)) return ["t", "size"]; if (m.focus === "i" && corner(ib)) return ["i", "size"]; if (st.word !== 2 && inR(lx, ly, tb, 6)) return ["t", "move"]; if (inR(lx, ly, ib, 4)) return ["i", "move"]; return null; };
    const ui = () => (m.ui || []).find(u => inR(x, y, [u[1], u[2], u[3], u[4]], 2)), sl = () => (m.sl || []).find(s => inR(x, y, [s[1] - 8, s[2] + 2, s[3] + 16, 20]));
    if (type === "hover" || type === "hit") return !!((inArt && hitEl()) || ui() || sl());
    if (type === "down") { ac(); const h = inArt && hitEl();
      if (h) { m.focus = h[0]; if (h[1] === "move") m.drag = { k: h[0], ox: lx - (h[0] === "i" ? st.ix : st.tx), oy: ly - (h[0] === "i" ? st.iy : st.ty), x: h[0] === "i" ? st.ix : st.tx, y: h[0] === "i" ? st.iy : st.ty, moved: false }; else m.sz = { k: h[0], v: h[0] === "i" ? st.is : st.ts, cx: h[0] === "i" ? st.ix : st.tx, cy: h[0] === "i" ? st.iy : st.ty }; return true; }
      const s = sl(); if (s) { m.sl0 = s; m.sz = { k: s[0] === "ts" ? "t" : "i", v: s[4] + (s[5] - s[4]) * Math.max(0, Math.min(1, (x - s[1]) / s[3])) }; return true; }
      const u = ui(); if (u) { m.tap = u[0]; return true; } if (inArt) { m.focus = null; return true; } return false; }
    if (type === "move") {
      if (m.drag) { m.drag.moved = true; let nx = lx - m.drag.ox, ny = ly - m.drag.oy; if (Math.abs(nx - 140) < 8) nx = 140; m.drag.x = Math.round(Math.max(0, Math.min(280, nx))); m.drag.y = Math.round(Math.max(0, Math.min(280, ny))); }
      else if (m.sz && m.sl0) { const s = m.sl0; m.sz.v = Math.round(s[4] + (s[5] - s[4]) * Math.max(0, Math.min(1, (x - s[1]) / s[3]))); }
      else if (m.sz) { const d = Math.hypot(lx - m.sz.cx, ly - m.sz.cy); m.sz.v = Math.round(m.sz.k === "i" ? Math.max(30, Math.min(170, d * 1.4)) : Math.max(14, Math.min(64, d * .55))); }
      return true; }
    if (type === "up" || type === "cancel") {
      if (m.drag) { if (m.drag.moved && type === "up") { window.SIMDU.fire(tid, "pos", `${m.drag.k}:${m.drag.x}:${m.drag.y}`); tick(); } m.drag = null; }
      if (m.sz) { if (type === "up") { window.SIMDU.fire(tid, "size", `${m.sz.k}:${m.sz.v}`); tick(); } m.sz = null; m.sl0 = null; }
      if (m.tap) { const u = ui(); if (u && u[0] === m.tap && type === "up") { const [k, v] = m.tap.split(":"); if (k === "reset") window.SIMDU.fire(tid, "reset", "1"); else window.SIMDU.fire(tid, "set", k + ":" + v); tick(); } m.tap = null; }
      return true; }
    return false;
  }
  SIMS.h_logo = {
    name: "Logo štúdio", ic: "🎨",
    intro: "Si <b>grafik</b> a navrhuješ logo pre klienta. Vyber symbol, farby, písmo a pozadie, prvky <b>ťahaj myšou alebo prstom</b> a mení ich veľkosť ťahaním za rožok. Sleduj, ako logo vyzerá <b>ako malá ikona, čiernobielo, na vizitke aj na tmavom pozadí</b> – a čo na to povie klient.",
    init, act,
    view(st, tid) { N(st); return `<canvas class="sx-cv wide sx-an" data-simanim="${tid}" style="aspect-ratio:800/620;touch-action:pan-y"></canvas><p class="sx-note">🖐️ Symbol a text chyť a posuň. Za fialový rožok ↘ zmeníš veľkosť. Klient hodnotí farby, kontrast, rozloženie aj písmo.</p>`; },
    snap(st) { N(st); const c = document.createElement("canvas").getContext("2d"), E = evalLogo(c, st); return { cl: st.cl, sc: E.score, tr: Math.round(E.trT * 10) / 10, n: E.nCol, word: st.word }; },
    desc: s => `${CL[s.cl].n}: spokojnosť ${s.sc} %, kontrast textu ${s.tr} : 1, farieb ${s.n}`,
    goals: { a: [
      G("Navrhni logo, s ktorým bude klient spokojný aspoň na <b>85 %</b>.", s => s.sc >= 85, "farby a symbol podľa zadania, dobrý kontrast, nič sa neprekrýva, 2 – 3 farby, vhodné písmo"),
      G("Navrhni logo s <b>najviac 3 farbami</b>, ktorého názov má kontrast aspoň <b>4,5 : 1</b> – aby fungovalo aj čiernobielo.", s => s.n <= 3 && s.tr >= 4.5 && s.word !== 2, "napr. tmavý text na svetlom pozadí alebo biely text na tmavom kruhu"),
      Q("Prečo má dobré logo fungovať aj v <b>čiernobielej</b> verzii?", ["Lebo sa vytlačí aj na čiernobielej tlačiarni, pečiatke či faxe", "Lebo farby sú drahé", "Lebo čiernobiele logá sú vždy krajšie", "Nemusí, stačí farebné"], "tlač, pečiatky, faxy")] },
    memo: ["Dobré logo je <b>jednoduché</b>, má <b>2 – 3 farby</b> a funguje v <b>malej veľkosti</b> aj <b>čiernobielo</b>.", "<b>Psychológia farieb</b>: teplé farby = chuť, energia; modrá a zelená = dôvera, pokoj; fialová a čierna = odvaha.", "<b>Kontrast</b> textu a pozadia aspoň 4,5 : 1 – inak sa názov zlieva."],
    vedel: "Veľké firmy majú viac verzií loga: celé logo s názvom, len symbol na ikonu aplikácie a jednofarebnú verziu na pečiatky.",
    an: { w: 800, h: 620, pw: 380, ph: 1110, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Laboratórium kyvadla (Tercia 5.4 – projekt s tabuľkou a grafom) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q;
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const T = (c, s, x, y, o) => D.t(c, s, x, y, o);
  let AC = null; const ac = () => { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } };
  const tone = (f, d, v) => { if (!AC) return; try { const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .04, t0 + .005); g.gain.linearRampToValueAtTime(0, t0 + d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) {} };
  const MASS = [50, 100, 200], MC = { 50: "#0EA5E9", 100: "#F59E0B", 200: "#DC2626" };
  const init = () => ({ L: 60, mass: 100, rows: [], ax: "L", runs: 0 });
  const N = st => { if (!Array.isArray(st.rows)) { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init()); } return st; };
  function act(st, a, v) {
    N(st);
    if (a === "cfg") { const [k, x] = v.split(":"); if (k === "L") st.L = Math.max(20, Math.min(100, Math.round(+x / 5) * 5)); else if (k === "m" && MASS.includes(+x)) st.mass = +x; else if (k === "ax" && ["L", "m", "a"].includes(x)) st.ax = x; else return false; return "save"; }
    if (a === "add") { if (st.rows.length >= 8) return false; const [L, m, an, n, t] = v.split(":").map(Number); if (!(n >= 1 && t > 0)) return false; st.rows.push({ L, m, a: an, n, t: Math.round(t * 100) / 100, T: Math.round(t / n * 1000) / 1000 }); return "save"; }
    if (a === "del") { const i = +v; if (!st.rows[i]) return false; st.rows.splice(i, 1); return "save"; }
    if (a === "clear") { st.rows = []; st.runs = (st.runs || 0) + 1; return "save"; }
    return false;
  }
  const LAY = {
    l: { W: 800, H: 610, lab: [12, 12, 380, 412], mass: [12, 432, 380], sw: [12, 470, 380, 98], tab: [404, 12, 384, 244], gr: [404, 266, 384, 302] },
    p: { W: 380, H: 1210, lab: [12, 12, 356, 412], mass: [12, 432, 356], sw: [12, 470, 356, 98], tab: [12, 580, 356, 244], gr: [12, 836, 356, 330] }
  };
  const SC = 3.3;   // px na cm
  const inR = (x, y, r, p = 0) => r && x >= r[0] - p && x <= r[0] + r[2] + p && y >= r[1] - p && y <= r[1] + r[3] + p;
  const fmt = (t) => { const s = Math.max(0, t); return String(Math.floor(s / 60)).padStart(2, "0") + ":" + (s % 60).toFixed(2).padStart(5, "0"); };
  const nf = (v, d) => v.toFixed(d).replace(".", ",");
  function physics(m, st, dt) {
    const L = (m.Ldrag || st.L) / 100, g = 9.81; if (m.held) return;
    let n = 16, h = dt / n; for (let i = 0; i < n; i++) { const al = -(g / L) * Math.sin(m.th) - .035 * m.om; m.om += al * h; const prev = m.th; m.th += m.om * h; m.simT += h;
      if (prev < 0 && m.th >= 0 && m.om > 0) { m.cross = (m.cross || 0) + 1; if (m.sw.run) { m.sw.n++; tone(1300, .03, .025); } } }
  }
  function frame(c, W, H, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"];
    if (m.th == null) { m.th = .35; m.om = 0; m.simT = 0; m.a0 = 20; m.sw = { run: false, t0: 0, t: 0, n: 0 }; }
    physics(m, st, dt); if (m.sw.run) m.sw.t = t - m.sw.t0;
    D.bg(c, W, H, "#F0F9FF", "#FAFAFA");
    /* --- laboratórium --- */
    const [lx, ly, lw, lh] = L.lab; D.box(c, lx, ly, lw, lh, 16, "#fff", "#BAE6FD", 1.5);
    c.save(); D.rr(c, lx, ly, lw, lh, 16); c.clip();
    const wg = c.createLinearGradient(0, ly, 0, ly + lh); wg.addColorStop(0, "#F8FAFC"); wg.addColorStop(1, "#E0F2FE"); c.fillStyle = wg; c.fillRect(lx, ly, lw, lh);
    const by = ly + lh - 26; const bg = c.createLinearGradient(0, by, 0, ly + lh); bg.addColorStop(0, "#A16207"); bg.addColorStop(1, "#713F12"); c.fillStyle = bg; c.fillRect(lx, by, lw, 26);
    const px = lx + lw / 2 + 20, py = ly + 34, Lc = m.Ldrag || st.L, len = Lc * SC;
    // stojan
    const sx = lx + 40; const mg = c.createLinearGradient(sx - 6, 0, sx + 6, 0); mg.addColorStop(0, "#94A3B8"); mg.addColorStop(.5, "#F1F5F9"); mg.addColorStop(1, "#64748B");
    c.fillStyle = mg; c.fillRect(sx - 5, py - 14, 10, by - py + 14); D.box(c, sx - 34, by - 10, 90, 12, 4, "#334155");
    c.fillStyle = mg; c.fillRect(sx, py - 6, px - sx + 10, 9); D.box(c, px - 8, py - 10, 16, 18, 4, "#475569");
    // pravítko
    const rx = lx + lw - 34; D.box(c, rx, py, 22, 100 * SC + 4, 3, "#FEF3C7", "#D97706", 1);
    for (let i = 0; i <= 100; i += 5) { const yy = py + 2 + i * SC; c.fillStyle = "#92400E"; c.fillRect(rx, yy, i % 10 ? 6 : 11, 1); if (i % 20 === 0) T(c, String(i), rx + 16, yy, { s: 8.5, b: 1, c: "#92400E" }); }
    T(c, "cm", rx + 11, py - 8, { s: 9, b: 1, c: "#92400E" });
    c.strokeStyle = "rgba(217,119,6,.5)"; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(px + 16, py + len); c.lineTo(rx, py + len); c.stroke(); c.setLineDash([]);
    // stopa
    const bx = px + Math.sin(m.th) * len, byb = py + Math.cos(m.th) * len, r = 8 + Math.cbrt(st.mass) * 1.6;
    m.trail = (m.trail || []).concat([[bx, byb]]).slice(-26);
    m.trail.forEach((p, i) => { c.globalAlpha = i / 26 * .35; c.fillStyle = MC[st.mass]; c.beginPath(); c.arc(p[0], p[1], r * .45, 0, 6.29); c.fill(); }); c.globalAlpha = 1;
    // uhlomer pri ťahaní
    if (m.held) { c.strokeStyle = "rgba(14,165,233,.35)"; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(px, py); c.lineTo(px, py + len); c.stroke(); c.setLineDash([]);
      c.strokeStyle = "#0EA5E9"; c.lineWidth = 2; c.beginPath(); c.arc(px, py, 46, Math.PI / 2, Math.PI / 2 - m.th, m.th > 0); c.stroke(); T(c, Math.round(Math.abs(m.th) * 180 / Math.PI) + "°", px + Math.sin(m.th / 2) * 62, py + Math.cos(m.th / 2) * 62, { s: 12, b: 1, c: "#0369A1" });
      D.box(c, bx + 18, byb - 12, 70, 24, 8, "#0F172A"); T(c, `L = ${Lc} cm`, bx + 53, byb, { s: 11, b: 1, c: "#fff" }); }
    // tieň, niť, závažie
    c.globalAlpha = .18; c.fillStyle = "#000"; c.beginPath(); c.ellipse(bx, by + 2, r * 1.2, 4, 0, 0, 6.29); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = "#334155"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(px, py); c.lineTo(bx, byb); c.stroke();
    const sg = c.createRadialGradient(bx - r * .35, byb - r * .35, r * .1, bx, byb, r); sg.addColorStop(0, "#fff"); sg.addColorStop(.35, MC[st.mass]); sg.addColorStop(1, "#1E293B");
    c.fillStyle = sg; c.beginPath(); c.arc(bx, byb, r, 0, 6.29); c.fill(); T(c, st.mass + " g", bx, byb + r + 11, { s: 10, b: 1, c: "#0F172A" });
    if (!m.held && Math.abs(m.th) < .02 && Math.abs(m.om) < .02 && !m.hint) {}
    m.bob = [bx, byb, r];
    c.restore();
    if (!m.touched) { const a = .6 + .4 * Math.sin(t * 4); const hx = lx + 64, hy = ly + lh - 84; D.box(c, hx, hy, 210, 40, 10, `rgba(15,23,42,${.8 * a})`); T(c, "🖐️ Chyť závažie a potiahni ho –", hx + 105, hy + 13, { s: 11, b: 1, c: "#fff" }); T(c, "zmeníš dĺžku aj výchylku", hx + 105, hy + 28, { s: 11, c: "#E2E8F0" }); }
    T(c, `počet kmitov: ${m.cross || 0}`, lx + lw - 46, ly + 16, { s: 10.5, b: 1, a: "right", c: "#0369A1" });
    /* --- závažia --- */
    const [mx, my, mw] = L.mass; T(c, "Závažie:", mx, my + 14, { s: 12, b: 1, a: "left", c: "#334155" }); m.mbtn = [];
    MASS.forEach((g, i) => { const bw = (mw - 76) / 3 - 6, x0 = mx + 72 + i * (bw + 8), on = st.mass === g; D.box(c, x0, my, bw, 28, 10, on ? MC[g] : "#fff", on ? MC[g] : "#CBD5E1", 1.5); c.beginPath(); c.arc(x0 + 18, my + 14, 6 + i * 1.5, 0, 6.29); c.fillStyle = on ? "#fff" : MC[g]; c.fill(); T(c, g + " g", x0 + bw / 2 + 8, my + 14, { s: 12, b: 1, c: on ? "#fff" : "#334155" }); m.mbtn.push([g, x0, my, bw, 28]); });
    /* --- stopky --- */
    const [wx, wy, ww, wh] = L.sw; D.box(c, wx, wy, ww, wh, 16, "#0F172A");
    D.box(c, wx + 12, wy + 12, 166, 46, 10, "#052E16"); T(c, fmt(m.sw.t), wx + 95, wy + 36, { s: 26, b: 1, c: m.sw.run ? "#4ADE80" : "#86EFAC" });
    T(c, `zachytené kmity: ${m.sw.n}`, wx + 95, wy + 72, { s: 11, b: 1, c: "#CBD5E1" }); T(c, m.sw.n ? `T ≈ ${nf(m.sw.t / Math.max(1, m.sw.n), 3)} s` : "T = čas ÷ počet kmitov", wx + 95, wy + 88, { s: 10.5, c: "#94A3B8" });
    const bx0 = wx + 190, bw = (ww - 202) / 2 - 4; m.swb = [];
    const btn = (id, x, y, w, h, lb, col, en) => { D.box(c, x, y, w, h, 10, en ? col : "#334155"); T(c, lb, x + w / 2, y + h / 2, { s: 12, b: 1, c: en ? "#fff" : "#64748B" }); m.swb.push([id, x, y, w, h, en]); };
    btn("go", bx0, wy + 12, bw, 36, m.sw.run ? "⏸ Stop" : "▶ Štart", m.sw.run ? "#DC2626" : "#16A34A", true);
    btn("rs", bx0 + bw + 8, wy + 12, bw, 36, "↺ Nulovať", "#475569", !m.sw.run && m.sw.t > 0);
    const canAdd = !m.sw.run && m.sw.n >= 1 && m.sw.t > 0 && st.rows.length < 8;
    btn("add", bx0, wy + 54, bw * 2 + 8, 34, st.rows.length >= 8 ? "Tabuľka je plná" : "➕ Zapísať do tabuľky", "#2563EB", canAdd);
    /* --- tabuľka --- */
    const [tx, ty, tw, th] = L.tab; D.box(c, tx, ty, tw, th, 14, "#fff", "#CBD5E1", 1.5); T(c, "📋 Tabuľka meraní", tx + 12, ty + 16, { s: 13, b: 1, a: "left" });
    const cols = [["#", .06], ["L [cm]", .16], ["m [g]", .15], ["uhol", .13], ["kmity", .13], ["čas [s]", .16], ["T [s]", .15], ["", .06]];
    let cx = tx + 8; const rowH = 22, hy = ty + 30; D.box(c, tx + 6, hy, tw - 12, rowH, 6, "#E0F2FE");
    const colX = cols.map(([lb, w]) => { const x = cx; cx += (tw - 16) * w; return [x, (tw - 16) * w, lb]; });
    colX.forEach(([x, w, lb]) => T(c, lb, x + w / 2, hy + rowH / 2, { s: 10.5, b: 1, c: "#0C4A6E" })); m.del = [];
    st.rows.forEach((r, i) => { const y = hy + rowH * (i + 1); if (i % 2) { c.fillStyle = "#F8FAFC"; c.fillRect(tx + 6, y, tw - 12, rowH); }
      const v = [i + 1, r.L, r.m, r.a + "°", r.n, nf(r.t, 2), nf(r.T, 3), "✖"]; colX.forEach(([x, w], k) => T(c, String(v[k]), x + w / 2, y + rowH / 2, { s: 11, b: k === 6 ? 1 : 0, c: k === 7 ? "#DC2626" : k === 2 ? MC[r.m] : "#0F172A" })); m.del.push([i, colX[7][0], y, colX[7][1], rowH]); });
    if (!st.rows.length) { T(c, "Zatiaľ prázdna – zmeraj kmity stopkami a klikni na ➕", tx + tw / 2, hy + 50, { s: 11, c: "#64748B" }); }
    /* --- graf --- */
    const [gx, gy, gw, gh] = L.gr; D.box(c, gx, gy, gw, gh, 14, "#fff", "#CBD5E1", 1.5); T(c, "📈 Graf T podľa", gx + 12, gy + 16, { s: 13, b: 1, a: "left" }); m.axb = [];
    [["L", "dĺžky"], ["m", "hmotnosti"], ["a", "výchylky"]].forEach(([k, lb], i) => { const w = port ? 66 : 74, x = gx + gw - (3 - i) * (w + 4) - 6, on = st.ax === k; D.box(c, x, gy + 6, w, 22, 8, on ? "#0EA5E9" : "#fff", on ? "#0284C7" : "#CBD5E1", 1.2); T(c, lb, x + w / 2, gy + 17, { s: 10.5, b: 1, c: on ? "#fff" : "#334155" }); m.axb.push([k, x, gy + 6, w, 22]); });
    const ox = gx + 46, oy = gy + gh - 34, pw = gw - 62, ph = gh - 76, XM = { L: [0, 100, "dĺžka L [cm]"], m: [0, 250, "hmotnosť m [g]"], a: [0, 60, "výchylka [°]"] }[st.ax], YM = 2.4;
    c.strokeStyle = "#E2E8F0"; c.lineWidth = 1; for (let i = 0; i <= 4; i++) { const y = oy - ph * i / 4; c.beginPath(); c.moveTo(ox, y); c.lineTo(ox + pw, y); c.stroke(); T(c, nf(YM * i / 4, 1), ox - 8, y, { s: 9.5, a: "right", c: "#64748B" }); }
    for (let i = 0; i <= 5; i++) { const x = ox + pw * i / 5; T(c, String(Math.round(XM[0] + (XM[1] - XM[0]) * i / 5)), x, oy + 12, { s: 9.5, c: "#64748B" }); }
    c.strokeStyle = "#334155"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ox, oy - ph - 4); c.lineTo(ox, oy); c.lineTo(ox + pw + 4, oy); c.stroke();
    T(c, XM[2], ox + pw / 2, oy + 26, { s: 10.5, b: 1, c: "#334155" }); c.save(); c.translate(gx + 12, oy - ph / 2); c.rotate(-Math.PI / 2); T(c, "T [s]", 0, 0, { s: 10.5, b: 1, c: "#334155" }); c.restore();
    const xv = r => st.ax === "L" ? r.L : st.ax === "m" ? r.m : r.a, P = (X, Y) => [ox + pw * (X - XM[0]) / (XM[1] - XM[0]), oy - ph * Y / YM];
    if (st.ax === "L") { const pts = st.rows.filter(r => r.L > 0), dl = new Set(pts.map(r => r.L)).size; if (dl >= 3) { const k = pts.reduce((a, r) => a + r.T * Math.sqrt(r.L), 0) / pts.reduce((a, r) => a + r.L, 0);
        c.strokeStyle = "rgba(14,165,233,.7)"; c.lineWidth = 2.5; c.setLineDash([6, 4]); c.beginPath(); for (let X = 0; X <= 100; X += 2) { const [x, y] = P(X, k * Math.sqrt(X)); X ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.setLineDash([]); T(c, "krivka sa ohýba – nie je to priamka", ox + pw - 6, oy - 14, { s: 10, b: 1, a: "right", c: "#0369A1" }); } }
    st.rows.forEach((r, i) => { const [x, y] = P(xv(r), r.T); const pop = m.newRow === i ? Math.max(0, 1 - (t - m.newT) * 2) : 0; c.fillStyle = MC[r.m]; c.beginPath(); c.arc(x, y, 6 + pop * 6, 0, 6.29); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); });
    MASS.forEach((g, i) => { c.fillStyle = MC[g]; c.beginPath(); c.arc(ox + 10 + i * 60, gy + 44, 5, 0, 6.29); c.fill(); T(c, g + " g", ox + 20 + i * 60, gy + 44, { s: 10, a: "left", c: "#475569" }); });
    /* --- stav --- */
    let s, k = ""; const dl = new Set(st.rows.map(r => r.L)).size;
    if (m.toast && t - m.toast.t < 3.2) { s = m.toast.s; k = m.toast.k; }
    else if (!st.rows.length) s = m.sw.run ? "⏱️ Počítaj kmity – stopky zastav napr. po 10 kmitoch." : "🔬 Rozkývaj kyvadlo, spusti stopky, keď závažie prechádza stredom, a zastav po 10 kmitoch.";
    else if (dl < 4) s = `📏 Máš ${dl} ${dl === 1 ? "dĺžku" : "dĺžky"}. Zmeraj aspoň 4 rôzne dĺžky a sleduj graf.`;
    else { s = "📈 Výborne! Skús aj iné závažie pri rovnakej dĺžke – zmení sa perióda?"; k = "ok"; }
    D.status(c, W, H, s, k);
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const L = LAY[port ? "p" : "l"], [lx, ly, lw] = L.lab, px = lx + lw / 2 + 20, py = ly + 34;
    const onBob = () => m.bob && Math.hypot(x - m.bob[0], y - m.bob[1]) < m.bob[2] + 14;
    const hitB = arr => (arr || []).find(b => inR(x, y, [b[1], b[2], b[3], b[4]]));
    if (type === "hover" || type === "hit") return !!(onBob() || hitB(m.mbtn) || hitB(m.swb) || hitB(m.del) || hitB(m.axb));
    if (type === "down") { ac();
      if (onBob()) { m.held = true; m.touched = true; m.Ldrag = st.L; return true; }
      const b = hitB(m.swb); if (b) { if (!b[5]) return true;
        if (b[0] === "go") { if (m.sw.run) { m.sw.run = false; m.sw.t = t - m.sw.t0; tone(700, .1); } else { m.sw = { run: true, t0: t - (m.sw.n ? 0 : 0), t: 0, n: 0 }; tone(1000, .08); } }
        else if (b[0] === "rs") m.sw = { run: false, t0: 0, t: 0, n: 0 };
        else if (b[0] === "add") { const r = window.SIMDU.fire(tid, "add", `${st.L}:${st.mass}:${m.a0}:${m.sw.n}:${m.sw.t.toFixed(2)}`); if (r !== false) { m.newRow = st.rows.length - 1; m.newT = t; tone(880, .08); tone(1320, .12); m.sw = { run: false, t0: 0, t: 0, n: 0 }; m.toast = { s: "✅ Meranie zapísané do tabuľky aj do grafu.", k: "ok", t }; } }
        return true; }
      const mb = hitB(m.mbtn); if (mb) { window.SIMDU.fire(tid, "cfg", "m:" + mb[0]); tone(600, .05); return true; }
      const d = hitB(m.del); if (d) { window.SIMDU.fire(tid, "del", String(d[0])); tone(300, .08); return true; }
      const a = hitB(m.axb); if (a) { window.SIMDU.fire(tid, "cfg", "ax:" + a[0]); return true; }
      return false; }
    if (type === "move") { if (!m.held) return true; const dx = x - px, dy = Math.max(10, y - py); let th = Math.atan2(dx, dy); th = Math.max(-1.05, Math.min(1.05, th));
      m.Ldrag = Math.max(20, Math.min(100, Math.round(Math.hypot(dx, dy) / SC / 5) * 5)); m.th = th; m.om = 0; return true; }
    if (type === "up" || type === "cancel") { if (m.held) { m.held = false; m.a0 = Math.round(Math.abs(m.th) * 180 / Math.PI); const Ln = m.Ldrag; m.Ldrag = null; if (Ln !== st.L) { window.SIMDU.fire(tid, "cfg", "L:" + Ln); m.cross = 0; } m.trail = []; tone(500, .06); if (m.sw.run) { m.sw = { run: false, t0: 0, t: 0, n: 0 }; m.toast = { s: "⏹️ Kyvadlo si chytil – meranie sa zrušilo. Spusti stopky znova.", k: "warn", t }; } } return true; }
    return false;
  }
  function snap(st) { N(st); const dl = new Set(st.rows.map(r => r.L)).size; let mt = false;
    st.rows.forEach(a => st.rows.forEach(b => { if (a.L === b.L && a.m !== b.m && Math.abs(a.T - b.T) < .1) mt = true; }));
    return { rows: st.rows.length, nL: dl, mt }; }
  SIMS.h_kyvadlo = {
    name: "Laboratórium kyvadla", ic: "🔬",
    intro: "Si v <b>laboratóriu</b> a skúmaš, od čoho závisí, ako rýchlo sa kyvadlo kýve. <b>Chyť závažie</b> a potiahni ho – zmeníš dĺžku závesu aj výchylku. Stopkami zmeraj čas niekoľkých kmitov, výsledky zapisuj do <b>tabuľky</b> a sleduj, ako sa kreslí <b>graf</b>. Presne ako v skutočnom projekte!",
    init, act, snap,
    view(st, tid) { N(st); return `<canvas class="sx-cv wide sx-an" data-simanim="${tid}" style="aspect-ratio:800/610;touch-action:pan-y"></canvas><p class="sx-note">🖐️ Závažie ťahaj myšou alebo prstom. Perióda <b>T</b> = čas jedného kmitu = čas ÷ počet kmitov. Riadok v tabuľke zmažeš krížikom ✖.</p>`; },
    desc: s => `${s.rows} meraní, ${s.nL} rôznych dĺžok${s.mt ? ", porovnané závažia" : ""}`,
    goals: { a: [
      G("Zmeraj periódu pre aspoň <b>4 rôzne dĺžky</b> závesu a zapíš ich do tabuľky – v grafe uvidíš, ako perióda závisí od dĺžky.", s => s.nL >= 4, "nastav napr. 30, 50, 70 a 90 cm, zmeraj 10 kmitov a zapíš"),
      G("Over vplyv hmotnosti: pri <b>rovnakej dĺžke</b> zmeraj dve <b>rôzne závažia</b> – perióda sa má líšiť o menej ako 0,1 s.", s => s.mt, "rovnaká dĺžka, raz 50 g a raz 200 g"),
      Q("Aký <b>záver</b> vyplýva z merania?", ["Perióda závisí od dĺžky závesu, nie od hmotnosti závažia", "Ťažšie závažie kmitá rýchlejšie", "Perióda nezávisí od ničoho", "Dlhšie kyvadlo kmitá rýchlejšie"], "dlhší záves = dlhšia perióda, hmotnosť nehrá rolu")] },
    memo: ["Projekt: <b>otázka → meranie → tabuľka → graf → záver</b>.", "Meraj radšej <b>10 kmitov</b> a vydeľ desiatimi – chyba stopiek sa zmenší.", "Graf T(L) je <b>krivka</b>: dlhšie kyvadlo kmitá pomalšie, hmotnosť nemá vplyv."],
    vedel: "Galileo Galilei vraj objavil zákon kyvadla v katedrále v Pise – kmity lustra meral vlastným pulzom.",
    an: { w: 800, h: 610, pw: 380, ph: 1210, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Mobil v ruke (2. ročník 2.6 – Android a iOS) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q;
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif,"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji"';
  const T = (c, s, x, y, o) => D.t(c, s, x, y, o);
  let AC = null; const ac = () => { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === "suspended") AC.resume(); } catch (e) { AC = null; } };
  const tone = (f, d, dl, v, ty) => { if (!AC) return; try { const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + (dl || 0); o.type = ty || "sine"; o.frequency.value = f; g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v || .04, t0 + .01); g.gain.linearRampToValueAtTime(0, t0 + d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) {} };
  const S = { tap: () => tone(1500, .03, 0, .025), ok: () => { tone(700, .08); tone(1050, .12, .07); }, bad: () => tone(200, .2, 0, .035, "sawtooth"), ring: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 1180 : 940, .14, i * .16, .05, "square"); } };

  const PERM = { cam: ["📷", "fotoaparát"], kont: ["👥", "kontakty"], pol: ["📍", "polohu"], sms: ["💬", "SMS správy"], mik: ["🎤", "mikrofón"], foto: ["🖼️", "fotky a videá"] };
  const APPS = {
    baterka: { n: "Baterka", ic: "🔦", col: "#F59E0B", req: ["cam", "kont", "pol"], need: ["cam"], d: "Rozsvieti blesk fotoaparátu." },
    kalk: { n: "Kalkulačka Pro", ic: "🧮", col: "#64748B", req: ["sms", "kont"], need: [], d: "Kalkulačka s farebnými témami." },
    mapy: { n: "Mapy Turista", ic: "🗺️", col: "#16A34A", req: ["pol", "mik"], need: ["pol"], d: "Turistická navigácia." },
    foto: { n: "Fotofiltre", ic: "🎨", col: "#DB2777", req: ["foto", "cam", "pol"], need: ["foto", "cam"], d: "Filtre na fotky." }
  };
  const init = () => ({ inst: {}, perm: {}, lost: "", erased: 0, found: 0, runs: 0 });
  const N = st => { if (!st.inst || !st.perm) { Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init()); } return st; };
  const granted = (st, a, p) => { const v = (st.perm[a] || {})[p]; return v === "allow" || v === "once"; };
  const works = (st, a) => APPS[a].need.every(p => granted(st, a, p));
  const extra = st => Object.keys(st.inst).reduce((n, a) => n + APPS[a].req.filter(p => !APPS[a].need.includes(p) && granted(st, a, p)).length, 0);
  function act(st, a, v) {
    N(st);
    if (a === "inst") { if (!APPS[v] || st.inst[v] || st.lost) return false; st.inst[v] = 1; st.perm[v] = {}; return "save"; }
    if (a === "uninst") { if (!st.inst[v]) return false; delete st.inst[v]; delete st.perm[v]; return "save"; }
    if (a === "perm") { const [ap, p, x] = v.split(":"); if (!st.inst[ap] || !PERM[p] || !["allow", "once", "deny"].includes(x)) return false; st.perm[ap][p] = x; return "save"; }
    if (a === "lose") { if (st.lost) return false; st.lost = "lost"; st.erased = 0; st.found = 0; return "save"; }
    if (a === "find") { if (!st.lost) return false; if (v === "ring") st.lost = st.lost === "locked" ? "locked-ring" : "ring"; else if (v === "lock") st.lost = st.lost.includes("ring") ? "locked-ring" : "locked"; else if (v === "erase") { st.erased = 1; st.inst = {}; st.perm = {}; st.lost = "erased"; } else if (v === "got") { if (!st.lost.includes("ring") && st.lost !== "erased") return false; st.found = st.erased ? 0 : 1; st.lost = ""; } return "save"; }
    if (a === "reset") { const r = (st.runs || 0) + 1; Object.keys(st).forEach(k => delete st[k]); Object.assign(st, init(), { runs: r }); return "save"; }
    return false;
  }
  const LAY = { l: { W: 800, H: 620, ph: [40, 10, 290, 570], pn: [352, 10, 436, 570] }, p: { W: 380, H: 1210, ph: [45, 10, 290, 570], pn: [12, 594, 356, 576] } };
  const inR = (x, y, r, p = 0) => r && x >= r[0] - p && x <= r[0] + r[2] + p && y >= r[1] - p && y <= r[1] + r[3] + p;
  function wrapT(c, s, w, fs, b) { c.font = `${b ? "700 " : ""}${fs}px ${FONT}`; const o = []; let l = ""; s.split(" ").forEach(x => { const tr = l ? l + " " + x : x; if (c.measureText(tr).width > w && l) { o.push(l); l = x; } else l = tr; }); if (l) o.push(l); return o; }
  function appIcon(c, a, x, y, s) { const A = APPS[a]; const g = c.createLinearGradient(x, y, x, y + s); g.addColorStop(0, A.col); g.addColorStop(1, "#0F172A22"); D.box(c, x, y, s, s, s * .26, A.col); c.globalAlpha = .25; D.box(c, x, y + s * .5, s, s * .5, s * .26, "#000"); c.globalAlpha = 1; D.e(c, A.ic, x + s / 2, y + s / 2 + 1, s * .5); }

  /* ---------- obrazovky telefónu ---------- */
  function phone(c, L, st, m, t) {
    const [x, y, w, h] = L.ph; m.hits = [];
    const shake = st.lost && st.lost.includes("ring") && m.ringT && t - m.ringT < 2.5 ? Math.sin(t * 60) * 2 : 0;
    c.save(); c.translate(shake, 0);
    c.save(); c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 20; c.shadowOffsetY = 8; D.box(c, x, y, w, h, 38, "#111827"); c.restore();
    D.box(c, x + 4, y + 4, w - 8, h - 8, 34, "#1F2937");
    const sx = x + 11, sy = y + 11, sw = w - 22, sh = h - 22;
    c.save(); D.rr(c, sx, sy, sw, sh, 29); c.clip();
    const scr = m.scr || "home", A = m.app;
    // pozadie
    if (st.lost && st.lost !== "") { c.fillStyle = "#020617"; c.fillRect(sx, sy, sw, sh);
      if (st.lost.includes("locked")) { D.e(c, "🔒", sx + sw / 2, sy + 180, 46); T(c, "Zariadenie je zamknuté", sx + sw / 2, sy + 232, { s: 14, b: 1, c: "#fff" }); T(c, "Našli ste tento mobil?", sx + sw / 2, sy + 262, { s: 12, c: "#CBD5E1" }); T(c, "Volajte prosím: 0907 000 111", sx + sw / 2, sy + 280, { s: 12, c: "#CBD5E1" }); }
      else if (st.lost === "erased") { T(c, "Vitajte! 👋", sx + sw / 2, sy + 200, { s: 22, b: 1, c: "#fff" }); T(c, "Nastavte svoje nové zariadenie", sx + sw / 2, sy + 232, { s: 12, c: "#94A3B8" }); T(c, "(všetky dáta boli vymazané)", sx + sw / 2, sy + 256, { s: 11, c: "#F87171" }); }
      else { T(c, "📍 Mobil je stratený", sx + sw / 2, sy + 200, { s: 15, b: 1, c: "#E2E8F0" }); T(c, "Použi Nájsť zariadenie vpravo", sx + sw / 2, sy + 224, { s: 11.5, c: "#94A3B8" }); }
      if (st.lost.includes("ring") && m.ringT && t - m.ringT < 2.5) { for (let i = 0; i < 3; i++) { const u = ((t - m.ringT) * 1.2 + i / 3) % 1; c.globalAlpha = 1 - u; c.strokeStyle = "#38BDF8"; c.lineWidth = 3; c.beginPath(); c.arc(sx + sw / 2, sy + 360, 30 + u * 70, 0, 6.29); c.stroke(); } c.globalAlpha = 1; D.e(c, "🔊", sx + sw / 2, sy + 360, 34); }
      c.restore(); D.box(c, sx + sw / 2 - 44, sy + 6, 88, 22, 11, "#000"); c.restore(); return; }
    const wall = c.createLinearGradient(sx, sy, sx + sw, sy + sh); wall.addColorStop(0, "#4F46E5"); wall.addColorStop(1, "#0EA5E9");
    c.fillStyle = scr === "home" ? wall : "#F8FAFC"; c.fillRect(sx, sy, sw, sh);
    if (scr === "home") { c.fillStyle = "rgba(255,255,255,.14)"; c.beginPath(); c.ellipse(sx + sw * .8, sy + sh * .3, 120, 160, .5, 0, 6.29); c.fill(); }
    // stavový riadok
    const dark = scr === "home"; T(c, "9:41", sx + 34, sy + 18, { s: 12, b: 1, c: dark ? "#fff" : "#0F172A" }); T(c, "📶 🔋 78%", sx + sw - 46, sy + 18, { s: 10, c: dark ? "#fff" : "#0F172A" });
    if (Object.keys(st.inst).some(a => granted(st, a, "pol")) ) T(c, "📍", sx + sw - 96, sy + 18, { s: 10 });
    const hit = (id, r) => m.hits.push([id, ...r]);
    if (scr === "home") {
      const list = [["store", "🛍️", "Obchod", "#2563EB"], ["set", "⚙️", "Nastavenia", "#475569"]].concat(Object.keys(st.inst).map(a => ["app:" + a, APPS[a].ic, APPS[a].n.split(" ")[0], APPS[a].col]));
      const cols = 4, s = 50, gap = (sw - cols * s) / (cols + 1);
      list.forEach(([id, ic, n, col], i) => { const ix = sx + gap + (i % cols) * (s + gap), iy = sy + 60 + Math.floor(i / cols) * 86, hold = m.hold && m.hold.id === id ? Math.min(1, (t - m.hold.t) / .6) : 0;
        c.save(); c.translate(ix + s / 2, iy + s / 2); const wig = m.jiggle && id.startsWith("app:") ? Math.sin(t * 20 + i) * .05 : 0; c.rotate(wig); c.scale(1 - hold * .08, 1 - hold * .08); c.translate(-(ix + s / 2), -(iy + s / 2));
        if (id.startsWith("app:")) appIcon(c, id.slice(4), ix, iy, s); else { D.box(c, ix, iy, s, s, 13, col); D.e(c, ic, ix + s / 2, iy + s / 2 + 1, 26); }
        c.restore(); T(c, n, ix + s / 2, iy + s + 12, { s: 10.5, b: 1, c: "#fff" }); hit(id, [ix, iy, s, s + 16]);
        if (m.jiggle && id.startsWith("app:")) { c.beginPath(); c.arc(ix + 4, iy + 4, 10, 0, 6.29); c.fillStyle = "#EF4444"; c.fill(); T(c, "−", ix + 4, iy + 3, { s: 14, b: 1, c: "#fff" }); hit("un:" + id.slice(4), [ix - 8, iy - 8, 22, 22]); }
        if (m.inst && m.inst.a === id.slice(4) && t - m.inst.t < 1.2) { const u = (t - m.inst.t) / 1.2; c.fillStyle = "rgba(0,0,0,.45)"; D.rr(c, ix, iy, s, s, 13); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(ix + s / 2, iy + s / 2, 14, -Math.PI / 2, -Math.PI / 2 + u * 6.28); c.stroke(); } });
      if (m.jiggle) { D.box(c, sx + sw / 2 - 40, sy + sh - 64, 80, 28, 14, "rgba(255,255,255,.9)"); T(c, "Hotovo", sx + sw / 2, sy + sh - 50, { s: 12, b: 1, c: "#0F172A" }); hit("done", [sx + sw / 2 - 40, sy + sh - 64, 80, 28]); }
      else T(c, "Podrž ikonu = odinštalovať", sx + sw / 2, sy + sh - 48, { s: 10, c: "rgba(255,255,255,.75)" });
      // dok
      D.box(c, sx + 14, sy + sh - 30, sw - 28, 6, 3, "rgba(255,255,255,.55)");
    } else {
      // hlavička aplikácie
      const title = scr === "store" ? "🛍️ Obchod Play" : scr === "set" ? "⚙️ Nastavenia · Aplikácie" : scr === "setapp" ? "⚙️ " + APPS[A].n : APPS[A].n;
      D.box(c, sx, sy + 30, sw, 44, 0, "#fff"); c.fillStyle = "#E2E8F0"; c.fillRect(sx, sy + 74, sw, 1); T(c, "‹", sx + 18, sy + 51, { s: 24, c: "#2563EB" }); hit("back", [sx, sy + 30, 46, 44]);
      T(c, title, sx + 40, sy + 52, { s: 14, b: 1, a: "left" });
      let yy = sy + 88;
      if (scr === "store") Object.keys(APPS).forEach(a => { const ap = APPS[a]; D.box(c, sx + 10, yy, sw - 20, 70, 14, "#fff", "#E2E8F0", 1); appIcon(c, a, sx + 20, yy + 11, 48);
        T(c, ap.n, sx + 78, yy + 22, { s: 13, b: 1, a: "left" }); T(c, "★ 4," + (a.length % 5 + 3) + " · " + ap.d, sx + 78, yy + 41, { s: 9.5, a: "left", c: "#64748B" });
        const ins = !!st.inst[a]; D.box(c, sx + sw - 92, yy + 48, 74, 16, 8, ins ? "#E2E8F0" : "#16A34A"); T(c, ins ? "Nainštalované" : "Inštalovať", sx + sw - 55, yy + 56, { s: 9.5, b: 1, c: ins ? "#475569" : "#fff" }); if (!ins) hit("inst:" + a, [sx + sw - 96, yy + 42, 82, 28]); yy += 80; });
      else if (scr === "set") { T(c, "Ťukni na aplikáciu – uvidíš jej povolenia", sx + 16, yy + 4, { s: 10.5, a: "left", c: "#64748B" }); yy += 16;
        if (!Object.keys(st.inst).length) T(c, "Zatiaľ nemáš nainštalované aplikácie.", sx + sw / 2, yy + 30, { s: 12, c: "#64748B" });
        Object.keys(st.inst).forEach(a => { D.box(c, sx + 10, yy, sw - 20, 52, 12, "#fff", "#E2E8F0", 1); appIcon(c, a, sx + 18, yy + 8, 36); T(c, APPS[a].n, sx + 64, yy + 18, { s: 12.5, b: 1, a: "left" });
          const gp = APPS[a].req.filter(p => granted(st, a, p)); T(c, gp.length ? "Povolené: " + gp.map(p => PERM[p][0]).join(" ") : "Žiadne povolenia", sx + 64, yy + 36, { s: 10, a: "left", c: "#64748B" }); T(c, "›", sx + sw - 26, yy + 26, { s: 18, c: "#94A3B8" }); hit("setapp:" + a, [sx + 10, yy, sw - 20, 52]); yy += 60; }); }
      else if (scr === "setapp") { appIcon(c, A, sx + 16, yy, 44); T(c, APPS[A].n, sx + 70, yy + 14, { s: 14, b: 1, a: "left" }); T(c, APPS[A].d, sx + 70, yy + 32, { s: 10, a: "left", c: "#64748B" }); yy += 60; T(c, "POVOLENIA", sx + 16, yy, { s: 10, b: 1, a: "left", c: "#64748B" }); yy += 12;
        APPS[A].req.forEach(p => { const on = granted(st, A, p); D.box(c, sx + 10, yy, sw - 20, 42, 10, "#fff", "#E2E8F0", 1); T(c, PERM[p][0] + " " + PERM[p][1][0].toUpperCase() + PERM[p][1].slice(1), sx + 22, yy + 21, { s: 12.5, a: "left" });
          const tx = sx + sw - 64; D.box(c, tx, yy + 11, 42, 22, 11, on ? "#16A34A" : "#CBD5E1"); c.beginPath(); c.arc(on ? tx + 31 : tx + 11, yy + 22, 9, 0, 6.29); c.fillStyle = "#fff"; c.fill(); hit("tog:" + p, [sx + 10, yy, sw - 20, 42]); yy += 48; });
        yy += 10; D.box(c, sx + 10, yy, sw - 20, 38, 10, "#FEF2F2", "#FCA5A5", 1); T(c, "🗑️ Odinštalovať", sx + sw / 2, yy + 19, { s: 12.5, b: 1, c: "#DC2626" }); hit("un:" + A, [sx + 10, yy, sw - 20, 38]); }
      else if (scr === "app") {   // spustená aplikácia
        const ok = works(st, A), cx = sx + sw / 2;
        if (A === "baterka") { c.fillStyle = ok ? "#FEF3C7" : "#1F2937"; c.fillRect(sx, sy + 75, sw, sh - 75); if (ok) { const g = c.createRadialGradient(cx, sy + 250, 10, cx, sy + 250, 200); g.addColorStop(0, "rgba(253,224,71,.95)"); g.addColorStop(1, "rgba(253,224,71,0)"); c.fillStyle = g; c.fillRect(sx, sy + 75, sw, sh - 75); }
          D.e(c, "🔦", cx, sy + 260, 70); T(c, ok ? "Svieti! 💡" : "Bez prístupu k fotoaparátu nemôžem zapnúť blesk.", cx, sy + 340, { s: ok ? 18 : 11.5, b: 1, c: ok ? "#92400E" : "#F87171" }); }
        else if (A === "mapy") { c.fillStyle = "#DCFCE7"; c.fillRect(sx, sy + 75, sw, sh - 75); c.strokeStyle = "#86EFAC"; c.lineWidth = 10; c.beginPath(); c.moveTo(sx, sy + 200); c.bezierCurveTo(sx + 100, sy + 260, sx + 180, sy + 140, sx + sw, sy + 220); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 7; c.beginPath(); c.moveTo(sx + 60, sy + 75); c.lineTo(sx + 120, sy + sh); c.stroke();
          D.e(c, "⛰️", sx + 200, sy + 330, 34); D.e(c, "🌲", sx + 50, sy + 300, 26); D.e(c, "🌲", sx + 220, sy + 150, 22);
          if (ok) { const p = 1 + .3 * Math.sin(t * 4); c.fillStyle = "rgba(37,99,235,.2)"; c.beginPath(); c.arc(cx, sy + 260, 22 * p, 0, 6.29); c.fill(); c.fillStyle = "#2563EB"; c.beginPath(); c.arc(cx, sy + 260, 8, 0, 6.29); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); T(c, "Tu si ty 📍", cx, sy + 290, { s: 12, b: 1, c: "#1E3A8A" }); }
          else { D.box(c, sx + 20, sy + 400, sw - 40, 40, 12, "#FEF2F2"); T(c, "📍 Poloha nedostupná – povoľ ju", cx, sy + 420, { s: 11.5, b: 1, c: "#B91C1C" }); } }
        else if (A === "foto") { c.fillStyle = "#FDF2F8"; c.fillRect(sx, sy + 75, sw, sh - 75); if (ok) { [["#F472B6", "🌅"], ["#A78BFA", "🐶"], ["#34D399", "🌴"], ["#FBBF24", "🍕"]].forEach(([col, e], i) => { const fx = sx + 20 + (i % 2) * ((sw - 50) / 2 + 10), fy = sy + 100 + Math.floor(i / 2) * 130; D.box(c, fx, fy, (sw - 50) / 2, 116, 12, col); D.e(c, e, fx + (sw - 50) / 4, fy + 58, 40); }); T(c, "Vyber fotku a pridaj filter ✨", cx, sy + 380, { s: 12, b: 1, c: "#9D174D" }); }
          else T(c, "Bez prístupu k fotkám a fotoaparátu nič neupravím.", cx, sy + 250, { s: 11, b: 1, c: "#BE185D" }); }
        else { c.fillStyle = "#0F172A"; c.fillRect(sx, sy + 75, sw, sh - 75); T(c, "123 + 456 = 579", cx, sy + 160, { s: 20, b: 1, c: "#fff" }); ["7 8 9 ÷", "4 5 6 ×", "1 2 3 −", "0 , = +"].forEach((r, i) => r.split(" ").forEach((k, j) => { D.box(c, sx + 18 + j * ((sw - 36) / 4), sy + 210 + i * 60, (sw - 36) / 4 - 8, 50, 25, j === 3 ? "#F59E0B" : "#334155"); T(c, k, sx + 18 + j * ((sw - 36) / 4) + ((sw - 36) / 4 - 8) / 2, sy + 235 + i * 60, { s: 18, b: 1, c: "#fff" }); }));
          if (granted(st, "kalk", "sms") || granted(st, "kalk", "kont")) { D.box(c, sx + 14, sy + 86, sw - 28, 40, 10, "#7F1D1D"); T(c, "⚠️ Aplikácia odosiela tvoje " + (granted(st, "kalk", "sms") ? "SMS" : "kontakty") + " na neznámy server!", cx, sy + 106, { s: 9.5, b: 1, c: "#FECACA" }); } }
      }
      // dialóg povolenia
      if (m.dlg) { const p = m.dlg.p, a = m.dlg.a; c.fillStyle = "rgba(15,23,42,.55)"; c.fillRect(sx, sy, sw, sh); const dh = 214, dy = sy + sh - dh - 20, ap = Math.min(1, (t - m.dlg.t) / .2);
        c.save(); c.translate(0, (1 - ap) * 40); c.globalAlpha = ap; D.box(c, sx + 12, dy, sw - 24, dh, 22, "#fff"); D.e(c, PERM[p][0], sx + sw / 2, dy + 28, 26);
        wrapT(c, `Povoliť aplikácii ${APPS[a].n} prístup k: ${PERM[p][1]}?`, sw - 60, 13.5, 1).forEach((l, i) => T(c, l, sx + sw / 2, dy + 62 + i * 18, { s: 13.5, b: 1 }));
        [["allow", "Pri používaní aplikácie"], ["once", "Len tentoraz"], ["deny", "Nepovoliť"]].forEach(([k, lb], i) => { const by = dy + 104 + i * 34; D.box(c, sx + 26, by, sw - 52, 28, 14, "#EFF6FF"); T(c, lb, sx + sw / 2, by + 14, { s: 12, b: 1, c: k === "deny" ? "#DC2626" : "#1D4ED8" }); hit("dlg:" + k, [sx + 26, by, sw - 52, 28]); });
        c.restore(); }
    }
    c.restore(); D.box(c, sx + sw / 2 - 44, sy + 6, 88, 22, 11, "#000"); c.restore();
  }
  /* ---------- panel vpravo ---------- */
  function panel(c, L, st, m, t, port) {
    const [x, y, w, h] = L.pn; D.box(c, x, y, w, h, 18, "#fff", "#E2E8F0", 1.5); m.ph = [];
    T(c, "🔐 Súkromie a bezpečnosť", x + 16, y + 22, { s: 15, b: 1, a: "left" });
    const ins = Object.keys(st.inst), ex = extra(st), wk = ins.filter(a => works(st, a)).length;
    const sc = ins.length ? Math.max(0, 100 - ex * 18 - (ins.length - wk) * 10 - (st.inst.kalk ? 10 : 0)) : 100;
    const sh = m.scS = m.scS == null ? sc : m.scS + (sc - m.scS) * .12; D.box(c, x + 16, y + 36, w - 32, 12, 6, "#E5E7EB"); D.box(c, x + 16, y + 36, (w - 32) * sh / 100, 12, 6, sc >= 85 ? "#22C55E" : sc >= 60 ? "#F59E0B" : "#EF4444");
    T(c, `Ochrana súkromia: ${sc} %`, x + 16, y + 62, { s: 12, b: 1, a: "left", c: "#334155" }); T(c, `Aplikácie: ${ins.length} · fungujú: ${wk} · zbytočné povolenia: ${ex}`, x + 16, y + 80, { s: 11, a: "left", c: "#64748B" });
    let yy = y + 96;
    ins.forEach(a => { D.box(c, x + 16, yy, w - 32, 30, 8, "#F8FAFC"); appIcon(c, a, x + 22, yy + 4, 22); T(c, APPS[a].n, x + 52, yy + 15, { s: 11, b: 1, a: "left" });
      const cw = port ? 52 : 62; let px = x + (port ? 128 : 160); APPS[a].req.forEach(p => { const g = granted(st, a, p), nd = APPS[a].need.includes(p), asked = (st.perm[a] || {})[p];
        const col = !asked ? "#CBD5E1" : g && nd ? "#22C55E" : g && !nd ? "#EF4444" : !g && nd ? "#F59E0B" : "#94A3B8"; D.box(c, px, yy + 5, cw, 20, 10, "#fff", col, 1.5); T(c, PERM[p][0] + (asked ? (g ? " ✓" : " ✕") : " ?"), px + cw / 2, yy + 15, { s: 10.5, b: 1, c: col }); px += cw + 6; });
      T(c, works(st, a) ? "✅" : "⚠️", x + w - 30, yy + 15, { s: 12 }); yy += 36; });
    if (!ins.length) { T(c, "👉 Otvor v mobile Obchod a nainštaluj aplikácie.", x + 16, yy + 12, { s: 11.5, a: "left", c: "#64748B" }); yy += 30; }
    T(c, "🟢 potrebné  🔴 zbytočné  🟠 chýba", x + 16, yy + 8, { s: 10, a: "left", c: "#64748B" }); yy += 24;
    // tip
    if (m.tip && t - m.tip.t < 6) { const ln = wrapT(c, m.tip.s, w - 48, 11.5); D.box(c, x + 16, yy, w - 32, 14 + ln.length * 15, 10, m.tip.k === "bad" ? "#FEF2F2" : "#F0FDF4", m.tip.k === "bad" ? "#FCA5A5" : "#86EFAC", 1); ln.forEach((l, i) => T(c, l, x + 26, yy + 14 + i * 15, { s: 11.5, a: "left", c: m.tip.k === "bad" ? "#991B1B" : "#166534" })); yy += 22 + ln.length * 15; }
    // Nájsť zariadenie
    const fy = Math.max(yy + 6, y + h - 236), fh = 222; D.box(c, x + 16, fy, w - 32, fh, 14, "#EFF6FF", "#BFDBFE", 1.5); T(c, "🔎 Nájsť zariadenie (web)", x + 28, fy + 18, { s: 13, b: 1, a: "left", c: "#1E3A8A" });
    const mx = x + 28, my = fy + 32, mw = w - 56, mh = 104; D.box(c, mx, my, mw, mh, 10, "#F1F5F9", "#CBD5E1", 1);
    c.strokeStyle = "#94A3B8"; c.lineWidth = 2; c.strokeRect(mx + 20, my + 14, mw - 40, mh - 28); c.beginPath(); c.moveTo(mx + mw / 2, my + 14); c.lineTo(mx + mw / 2, my + 60); c.stroke(); T(c, "kuchyňa", mx + mw * .3, my + 30, { s: 9, c: "#64748B" }); T(c, "obývačka", mx + mw * .7, my + 30, { s: 9, c: "#64748B" }); D.e(c, "🛋️", mx + mw * .72, my + 66, 24); D.e(c, "🍳", mx + mw * .28, my + 66, 18);
    if (st.lost) { const p = 1 + .25 * Math.sin(t * 5); c.fillStyle = "rgba(239,68,68,.25)"; c.beginPath(); c.arc(mx + mw * .78, my + 72, 16 * p, 0, 6.29); c.fill(); D.e(c, "📍", mx + mw * .78, my + 64, 18); T(c, "posledná poloha: doma · pred 5 min", mx + mw / 2, my + mh - 6, { s: 9, b: 1, c: "#B91C1C" }); }
    else T(c, st.found ? "✅ Mobil je zase u teba" : "Mobil máš pri sebe", mx + mw / 2, my + mh / 2, { s: 11, b: 1, c: "#475569" });
    const by = my + mh + 10, bw = (mw - 16) / 3;
    if (!st.lost) { D.box(c, mx, by, mw, 34, 12, "#DC2626"); T(c, "😱 Stratil som mobil! (spustiť scenár)", mx + mw / 2, by + 17, { s: 12, b: 1, c: "#fff" }); m.ph.push(["lose", mx, by, mw, 34]); }
    else if (st.lost === "erased") { D.box(c, mx, by, mw, 34, 12, "#7F1D1D"); T(c, "💥 Dáta sú preč. Mobil si potom našiel pod gaučom…", mx + mw / 2, by + 17, { s: 10.5, b: 1, c: "#fff" }); m.ph.push(["got", mx, by, mw, 34]); }
    else { [["ring", "🔊 Prehrať zvuk", "#2563EB"], ["lock", "🔒 Zabezpečiť", "#0F766E"], ["erase", "🗑️ Vymazať", "#B91C1C"]].forEach(([k, lb, col], i) => { const bx = mx + i * (bw + 8), done = (k === "ring" && st.lost.includes("ring")) || (k === "lock" && st.lost.includes("locked")); D.box(c, bx, by, bw, 34, 12, done ? "#DCFCE7" : col); T(c, lb, bx + bw / 2, by + 17, { s: 11, b: 1, c: done ? "#166534" : "#fff" }); m.ph.push(["f:" + k, bx, by, bw, 34]); });
      if (st.lost.includes("ring")) { D.box(c, mx, by + 40, mw, 26, 10, "#16A34A"); T(c, "👂 Počuješ zvonenie spod gauča! → Našiel som ho", mx + mw / 2, by + 53, { s: 11, b: 1, c: "#fff" }); m.ph.push(["got", mx, by + 40, mw, 26]); } }
    if (m.confirm) { c.fillStyle = "rgba(15,23,42,.55)"; c.fillRect(x, y, w, h); D.box(c, x + 30, y + h / 2 - 80, w - 60, 160, 16, "#fff"); T(c, "⚠️ Naozaj vymazať zariadenie?", x + w / 2, y + h / 2 - 50, { s: 14, b: 1, c: "#B91C1C" });
      T(c, "Zmažú sa všetky aplikácie, fotky a dáta.", x + w / 2, y + h / 2 - 26, { s: 11.5, c: "#334155" }); T(c, "Toto sa nedá vrátiť späť!", x + w / 2, y + h / 2 - 10, { s: 11.5, b: 1, c: "#334155" });
      D.box(c, x + 50, y + h / 2 + 16, (w - 110) / 2, 36, 12, "#E2E8F0"); T(c, "Zrušiť", x + 50 + (w - 110) / 4, y + h / 2 + 34, { s: 12, b: 1 }); m.ph.push(["no", x + 50, y + h / 2 + 16, (w - 110) / 2, 36]);
      D.box(c, x + 60 + (w - 110) / 2, y + h / 2 + 16, (w - 110) / 2, 36, 12, "#DC2626"); T(c, "Vymazať", x + 60 + (w - 110) * .75, y + h / 2 + 34, { s: 12, b: 1, c: "#fff" }); m.ph.push(["yes", x + 60 + (w - 110) / 2, y + h / 2 + 16, (w - 110) / 2, 36]); }
    const rb = [x + w - 112, y + 10, 96, 22]; D.box(c, rb[0], rb[1], rb[2], rb[3], 11, "#F1F5F9", "#CBD5E1", 1); T(c, "🔁 Nový mobil", rb[0] + 48, rb[1] + 11, { s: 10, b: 1, c: "#334155" }); m.ph.push(["reset", ...rb]);
    return sc;
  }
  function frame(c, W, H, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; D.bg(c, W, H, "#EEF2FF", "#F8FAFC");
    if (m.scr === "app" || m.scr === "setapp") { if (!st.inst[m.app]) { m.scr = "home"; m.dlg = null; } }
    if (st.lost) { m.scr = "home"; m.dlg = null; m.jiggle = false; }
    phone(c, L, st, m, t); const sc = panel(c, L, st, m, t, port);
    let s, k = "";
    if (st.lost === "erased") { s = "💥 Vymazanie je posledná možnosť – keď je mobil doma, stačí prehrať zvuk."; k = "bad"; }
    else if (st.lost) { s = "📍 Mobil je doma. Vyber, čo urobíš na stránke Nájsť zariadenie."; k = "warn"; }
    else if (!Object.keys(st.inst).length) s = "📲 Otvor Obchod, nainštaluj aplikácie a pri otvorení rozhodni o povoleniach.";
    else if (sc >= 100 && Object.keys(st.inst).length >= 3) { s = "🏆 Výborne! Aplikácie fungujú a nemajú nič navyše. Skús aj scenár so strateným mobilom."; k = "ok"; }
    else s = "🔍 Sleduj panel vpravo – červené povolenia sú zbytočné. Zmeníš ich v Nastaveniach.";
    D.status(c, W, H, s, k);
  }
  function openApp(m, st, a, t) { m.scr = "app"; m.app = a; const q = APPS[a].req.filter(p => { const v = (st.perm[a] || {})[p]; return !v || v === "once"; }); m.queue = q; m.dlg = q.length ? { a, p: q[0], t } : null; }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const hitP = () => (m.hits || []).slice().reverse().find(h => inR(x, y, [h[1], h[2], h[3], h[4]])), hitQ = () => (m.ph || []).slice().reverse().find(h => inR(x, y, [h[1], h[2], h[3], h[4]]));
    if (type === "hover" || type === "hit") return !!(hitP() || hitQ());
    const fire = (a, v) => window.SIMDU.fire(tid, a, v);
    if (type === "down") { ac(); const h = hitP(); if (h && h[0].startsWith("app:") && !m.dlg) { m.hold = { id: h[0], t }; } m.dn = { x, y }; return !!(h || hitQ()); }
    if (type === "move") return true;
    if (type === "up" || type === "cancel") {
      const held = m.hold && t - m.hold.t > .6 ? m.hold.id : null; m.hold = null; if (type === "cancel") return true;
      if (held && !m.jiggle) { m.jiggle = true; S.tap(); m.tip = { s: "Ťukni na červené − a aplikáciu odinštaluješ.", k: "ok", t }; return true; }
      if (m.confirm) { const q = hitQ(); if (q && q[0] === "yes") { fire("find", "erase"); S.bad(); m.tip = { s: "💥 Mobil je vymazaný. Keby bol ukradnutý, bolo by to správne – ale bol doma pod gaučom!", k: "bad", t }; } m.confirm = false; return true; }
      const q = hitQ(); if (q) { S.tap(); const id = q[0];
        if (id === "reset") { fire("reset", "1"); m.scr = "home"; m.dlg = null; m.jiggle = false; m.tip = null; }
        else if (id === "lose") { fire("lose", "1"); m.tip = { s: "😱 Mobil zmizol! Kde môže byť? Skús stránku Nájsť zariadenie.", k: "bad", t }; }
        else if (id === "f:ring") { fire("find", "ring"); m.ringT = t; S.ring(); }
        else if (id === "f:lock") { fire("find", "lock"); m.tip = { s: "🔒 Mobil je zamknutý a na displeji je tvoje číslo – nálezca ťa môže kontaktovať.", k: "ok", t }; }
        else if (id === "f:erase") m.confirm = true;
        else if (id === "got") { const was = st.erased; fire("find", "got"); m.tip = was ? { s: "Mobil si našiel, ale aplikácie aj dáta sú preč. Vymazanie použi len pri krádeži.", k: "bad", t } : { s: "✅ Mobil nájdený a dáta sú v bezpečí! Zvuk stačí, keď je mobil nablízku.", k: "ok", t }; (was ? S.bad : S.ok)(); }
        return true; }
      const h = hitP(); if (!h) { if (m.jiggle) m.jiggle = false; return true; } S.tap(); const id = h[0];
      if (id.startsWith("dlg:")) { const ch = id.slice(4), a = m.dlg.a, p = m.dlg.p; fire("perm", `${a}:${p}:${ch}`);
        const nd = APPS[a].need.includes(p);
        m.tip = ch === "deny" ? (nd ? { s: `⚠️ Bez povolenia „${PERM[p][1]}“ aplikácia ${APPS[a].n} nebude fungovať.`, k: "bad", t } : { s: `👍 Správne – ${APPS[a].n} nepotrebuje ${PERM[p][1]}.`, k: "ok", t }) : (nd ? { s: `👍 ${APPS[a].n} potrebuje ${PERM[p][1]}, dáva to zmysel.`, k: "ok", t } : { s: `🚩 Prečo by ${APPS[a].n} potrebovala ${PERM[p][1]}? Toto povolenie je zbytočné!`, k: "bad", t });
        m.queue.shift(); m.dlg = m.queue.length ? { a, p: m.queue[0], t } : null; return true; }
      if (m.dlg) return true;
      if (id.startsWith("un:")) { const a = id.slice(3); fire("uninst", a); m.scr = "home"; m.tip = a === "kalk" ? { s: "🗑️ Výborne! Kalkulačka, ktorá chce SMS, je podozrivá – patrí preč.", k: "ok", t } : { s: `🗑️ ${APPS[a].n} je odinštalovaná.`, k: "ok", t }; return true; }
      if (id === "done") { m.jiggle = false; return true; }
      if (m.jiggle) return true;
      if (id === "store" || id === "set") m.scr = id;
      else if (id === "back") { m.scr = m.scr === "setapp" ? "set" : "home"; }
      else if (id.startsWith("inst:")) { const a = id.slice(5); fire("inst", a); m.inst = { a, t }; S.ok(); m.tip = { s: `📲 ${APPS[a].n} sa inštaluje. Otvor ju na ploche – uvidíš, o čo požiada.`, k: "ok", t }; }
      else if (id.startsWith("app:")) openApp(m, st, id.slice(4), t);
      else if (id.startsWith("setapp:")) { m.scr = "setapp"; m.app = id.slice(7); }
      else if (id.startsWith("tog:")) { const p = id.slice(4), a = m.app; fire("perm", `${a}:${p}:${granted(st, a, p) ? "deny" : "allow"}`); }
      return true; }
    return false;
  }
  SIMS.h_mobil = {
    name: "Mobil v ruke", ic: "📱",
    intro: "Máš v ruke <b>nový smartfón</b>. V Obchode nainštaluj aplikácie a pri ich otvorení rozhodni, aké <b>povolenia</b> im dáš. Panel vpravo ukazuje, či aplikácie fungujú a či nemajú prístup k niečomu zbytočnému. Nakoniec si vyskúšaj, čo robiť, keď <b>stratíš mobil</b>.",
    init, act,
    view(st, tid) { N(st); return `<canvas class="sx-cv wide sx-an" data-simanim="${tid}" style="aspect-ratio:800/620;touch-action:pan-y"></canvas><p class="sx-note">👆 Mobil ovládaš ťukaním ako skutočný. Podržaním ikony aplikáciu odinštaluješ. Povolenia zmeníš v ⚙️ Nastaveniach.</p>`; },
    snap(st) { N(st); const ins = Object.keys(st.inst); return { n: ins.length, ex: extra(st), wk: ins.filter(a => works(st, a)).length, kalk: !!st.inst.kalk, found: st.found, erased: st.erased }; },
    desc: s => `aplikácií ${s.n}, fungujú ${s.wk}, zbytočných povolení ${s.ex}${s.found ? ", mobil nájdený" : ""}${s.erased ? ", mobil vymazaný" : ""}`,
    goals: { a: [
      G("Maj nainštalované aspoň <b>3 aplikácie</b>, ktoré všetky <b>fungujú</b> a nemajú <b>žiadne zbytočné povolenie</b>.", s => s.n >= 3 && s.ex === 0 && s.wk === s.n, "Baterka: len fotoaparát, Mapy: len poloha, Fotofiltre: fotky + fotoaparát; zbytočné zamietni"),
      G("Spusti scenár so strateným mobilom a <b>nájdi ho bez straty dát</b>.", s => s.found && !s.erased, "Nájsť zariadenie → Prehrať zvuk → Našiel som ho"),
      Q("Kalkulačka pri prvom spustení pýta prístup k <b>SMS správam</b>. Čo urobíš?", ["Nepovolím a aplikáciu radšej odinštalujem", "Povolím, inak nebude počítať", "Povolím len tentoraz", "Povolím aj kontakty"], "kalkulačka SMS nepotrebuje – je podozrivá")] },
    memo: ["Aplikácii daj <b>len povolenia, ktoré naozaj potrebuje</b> (baterka = fotoaparát, mapa = poloha).", "Podozrivé žiadosti (kalkulačka a SMS) = aplikáciu <b>odinštaluj</b>.", "Stratený mobil: <b>zvuk</b> (nablízku) → <b>zabezpečiť</b> (zamknúť) → <b>vymazať</b> len pri krádeži."],
    vedel: "Android aj iOS vedia povolenie automaticky odobrať aplikácii, ktorú si dlho nepoužil – chránia tak tvoje súkromie.",
    an: { w: 800, h: 620, pw: 380, ph: 1210, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Postav si vyhľadávač (Prima 3.1 – internetové vyhľadávače) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const PG = {
    start: { n: "start.sk", t: "Rozcestník Start", w: ["start"], ic: "🏠", p: [.08, .45] },
    zvieratka: { n: "zvieratka.sk", t: "Svet zvieratiek", w: ["pes", "mačka"], ic: "🐾", p: [.36, .14] },
    psy: { n: "psy.sk", t: "Všetko o psoch", w: ["pes"], ic: "🐶", p: [.70, .08], title: "pes" },
    macky: { n: "macky.sk", t: "Mačky a mačiatka", w: ["mačka"], ic: "🐱", p: [.70, .36], title: "mačka" },
    zoo: { n: "zoo-bojnice.sk", t: "ZOO Bojnice", w: ["zoo", "výlet", "pes"], ic: "🦁", p: [.36, .62], title: "zoo" },
    vylety: { n: "vylety.sk", t: "Tipy na výlety", w: ["výlet"], ic: "⛰️", p: [.70, .66], title: "výlet" },
    blog: { n: "blog-jana.sk", t: "Janin blog", w: ["mačka", "výlet"], ic: "📝", p: [.36, .88] },
    hracky: { n: "psie-hracky.sk", t: "PES pes PES – hračky", w: ["pes", "pes", "pes", "pes"], ic: "🦴", p: [.70, .92] }
  };
  const IDS = Object.keys(PG), WORDS = ["pes", "mačka", "výlet", "zoo"];
  const init = () => ({ ln: [["start", "zvieratka"], ["zvieratka", "psy"], ["start", "zoo"]], idx: [], q: "pes", crawled: 0, runs: 0 });
  const N = st => H.norm(st, "ln", init);
  const has = (st, a, b) => st.ln.some(l => l[0] === a && l[1] === b);
  const inc = (st, b) => st.ln.filter(l => l[1] === b).length;
  function reach(st) { const seen = ["start"], q = ["start"], steps = []; while (q.length) { const a = q.shift(); st.ln.filter(l => l[0] === a).forEach(l => { steps.push([a, l[1], seen.includes(l[1])]); if (!seen.includes(l[1])) { seen.push(l[1]); q.push(l[1]); } }); } return { seen, steps }; }
  function results(st, idx, q) { return (idx || st.idx).filter(k => PG[k].w.includes(q)).map(k => ({ k, sc: (PG[k].title === q ? 3 : 1) * PG[k].w.filter(w => w === q).length * (1 + inc(st, k)) })).sort((a, b) => b.sc - a.sc || a.k.localeCompare(b.k)); }
  function act(st, a, v) {
    N(st);
    if (a === "link") { const [x, y] = v.split(">"); if (!PG[x] || !PG[y] || x === y || has(st, x, y) || st.ln.length >= 20) return false; st.ln.push([x, y]); return "save"; }
    if (a === "unlink") { const i = +v; if (!st.ln[i]) return false; st.ln.splice(i, 1); return "save"; }
    if (a === "crawl") { st.idx = v ? v.split(",").filter(k => PG[k]) : []; st.crawled = (st.crawled || 0) + 1; return "save"; }
    if (a === "q") { if (!WORDS.includes(v)) return false; st.q = v; return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  const LAY = { l: { W: 800, H: 600, map: [12, 12, 512, 430], pn: [536, 12, 252, 548], ctl: [12, 452, 512, 108] }, p: { W: 380, H: 1150, map: [12, 12, 356, 470], ctl: [12, 492, 356, 108], pn: [12, 612, 356, 500] } };
  const PP = { start: [178, 62], zvieratka: [62, 160], zoo: [294, 160], psy: [62, 268], macky: [178, 268], vylety: [294, 268], hracky: [62, 380], blog: [244, 380] };
  const pos = (L, k) => { const [x, y, w, h] = L.map; if (w < 400) return [x + PP[k][0], y + PP[k][1]]; const p = PG[k].p; return [x + 62 + p[0] * (w - 124), y + 40 + p[1] * (h - 70)]; };
  const CW = port => port ? 106 : 116, CH = 42;
  function edgePt(A, B, hw, hh) { const dx = B[0] - A[0], dy = B[1] - A[1], k = Math.min(hw / Math.abs(dx || 1e-9), hh / Math.abs(dy || 1e-9)); return [A[0] + dx * k, A[1] + dy * k]; }
  function arrow(c, A, B, col, w, port) { const hw = CW(port) / 2 + 4, hh = 22 + 4, a = edgePt(A, B, hw, hh), b = edgePt(B, A, hw, hh), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(b[0] - 11 * Math.cos(ang - .4), b[1] - 11 * Math.sin(ang - .4)); c.lineTo(b[0] - 11 * Math.cos(ang + .4), b[1] - 11 * Math.sin(ang + .4)); c.closePath(); c.fill(); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = [];
    D.bg(c, W, Hh, "#F0F9FF", "#FAFAFA");
    const [mx, my, mw, mh] = L.map; D.box(c, mx, my, mw, mh, 16, "#fff", "#BAE6FD", 1.5);
    c.save(); D.rr(c, mx, my, mw, mh, 16); c.clip(); c.fillStyle = "rgba(14,165,233,.06)"; for (let i = 0; i < mw; i += 22) for (let j = 0; j < mh; j += 22) { c.beginPath(); c.arc(mx + i, my + j, 1.2, 0, 6.29); c.fill(); } c.restore();
    T(c, "🌐 Malý internet – ťahaj od stránky k stránke = nový odkaz", mx + 12, my + 14, { s: 11.5, b: 1, a: "left", c: "#0369A1" });
    const crawl = m.crawl, done = crawl && t - crawl.t0 > crawl.dur, cur = crawl && !done ? Math.floor((t - crawl.t0) / .7) : -1;
    const visited = crawl ? crawl.seenAt.filter(([k, at]) => t - crawl.t0 >= at).map(x => x[0]) : st.idx;
    // odkazy
    m.links = [];
    st.ln.forEach(([a, b], i) => { const A = pos(L, a), B = pos(L, b), used = crawl && crawl.steps.some((s, j) => j <= cur && s[0] === a && s[1] === b);
      const mid = arrow(c, A, B, used ? "#16A34A" : "#94A3B8", used ? 3 : 2, port); m.links.push([i, mid[0], mid[1]]);
      if (!crawl || done) { c.beginPath(); c.arc(mid[0], mid[1], 7, 0, 6.29); c.fillStyle = "#fff"; c.fill(); c.strokeStyle = "#CBD5E1"; c.lineWidth = 1; c.stroke(); T(c, "×", mid[0], mid[1], { s: 10, b: 1, c: "#94A3B8" }); } });
    if (m.drag && m.drag.moved) { const A = pos(L, m.drag.from), hv = m.drag.over; c.setLineDash([6, 4]); c.strokeStyle = hv && hv !== m.drag.from ? "#16A34A" : "#2563EB"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(m.drag.x, m.drag.y); c.stroke(); c.setLineDash([]); }
    // stránky
    IDS.forEach(k => { const [x, y] = pos(L, k), w = CW(port), h = CH, ix = visited.includes(k), hv = m.drag && m.drag.over === k && m.drag.from !== k;
      const pulse = crawl && !done && crawl.steps[cur] && crawl.steps[cur][1] === k ? 1 : 0;
      c.save(); if (pulse || hv) { c.shadowColor = hv ? "#22C55E" : "#F59E0B"; c.shadowBlur = 16; }
      D.box(c, x - w / 2, y - h / 2, w, h, 10, ix ? "#ECFDF5" : "#fff", ix ? "#16A34A" : k === "start" ? "#2563EB" : "#94A3B8", 2); c.restore();
      D.box(c, x - w / 2, y - h / 2, w, 9, 4, ix ? "#16A34A" : "#CBD5E1"); [0, 1, 2].forEach(q => { c.fillStyle = "#fff"; c.beginPath(); c.arc(x - w / 2 + 7 + q * 6, y - h / 2 + 4.5, 1.6, 0, 6.29); c.fill(); });
      T(c, PG[k].ic, x - w / 2 + 14, y + 5, { s: 15 }); T(c, PG[k].n, x - w / 2 + 26, y + 5, { s: port ? 8.8 : 10.5, b: 1, a: "left", c: "#0F172A" });
      if (ix) T(c, "✅", x + w / 2 - 6, y - h / 2 + 2, { s: 12 }); m.ui.push(["pg:" + k, x - w / 2, y - h / 2, w, h]); });
    // pavúk
    if (crawl) { let sx, sy; if (done) { const p = pos(L, crawl.seen[crawl.seen.length - 1]); sx = p[0]; sy = p[1] - 30; } else { const s = crawl.steps[cur] || crawl.steps[crawl.steps.length - 1]; if (s) { const A = pos(L, s[0]), B = pos(L, s[1]), u = D.ease(Math.min(1, ((t - crawl.t0) % .7) / .55)); sx = D.lerp(A[0], B[0], u); sy = D.lerp(A[1], B[1], u) - 24; if (s[2] && u > .9) T(c, "už som tu bol", B[0], B[1] - 40, { s: 9.5, b: 1, c: "#64748B" }); } else { const p = pos(L, "start"); sx = p[0]; sy = p[1] - 30; } }
      if (sx != null) { c.strokeStyle = "#475569"; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, my); c.lineTo(sx, sy - 10); c.stroke(); D.e(c, "🕷️", sx, sy + Math.sin(t * 8) * 2, 28); } }
    else if (!st.crawled) { const p = pos(L, "start"); T(c, "pavúk čaká tu ↓", p[0], p[1] - 34, { s: 10, b: 1, c: "#2563EB" }); }
    // ovládanie pod mapou
    const [cx, cy, cw, ch] = L.ctl; D.box(c, cx, cy, cw, ch, 14, "#fff", "#E2E8F0", 1.2);
    H.btn(c, m, "crawl", [cx + 12, cy + 12, port ? 160 : 190, 40], crawl && !done ? "🕷️ Robot pracuje…" : "🕷️ Pustiť robota", { on: true, col: "#16A34A", en: !(crawl && !done), s: 13 });
    H.btn(c, m, "reset", [cx + cw - 104, cy + 12, 92, 30], "🔁 Odznova", { s: 10.5 });
    const nI = visited.length; T(c, `📚 Index: ${nI} z 8 stránok`, cx + 16, cy + 72, { s: 12.5, b: 1, a: "left", c: nI === 8 ? "#15803D" : "#334155" });
    const miss = IDS.filter(k => !visited.includes(k)); T(c, st.crawled || crawl ? (miss.length ? "Nenájdené: " + miss.map(k => PG[k].n).join(", ") : "Robot našiel všetky stránky 🎉") : "Robot začína na start.sk a ide len po odkazoch.", cx + 16, cy + 92, { s: 10, a: "left", c: miss.length ? "#B45309" : "#15803D" });
    // vyhľadávanie
    const [px, py, pw, ph] = L.pn; D.box(c, px, py, pw, ph, 16, "#fff", "#E2E8F0", 1.5);
    T(c, "🔎 Vyhľadávač", px + 14, py + 20, { s: 15, b: 1, a: "left" }); T(c, "Hľadaj slovo:", px + 14, py + 44, { s: 11, a: "left", c: "#64748B" });
    D.box(c, px + 12, py + 54, pw - 24, 34, 17, "#fff", "#CBD5E1", 1.5); T(c, "🔍  " + st.q, px + 26, py + 71, { s: 14, a: "left" });
    const bw = (pw - 24 - 18) / 4; WORDS.forEach((w, i) => H.btn(c, m, "q:" + w, [px + 12 + i * (bw + 6), py + 96, bw, 26], w, { on: st.q === w, col: "#2563EB", s: 11 }));
    const R = results(st, visited, st.q); let ry = py + 140;
    T(c, R.length ? `Asi ${R.length} ${R.length === 1 ? "výsledok" : R.length < 5 ? "výsledky" : "výsledkov"}` : "", px + 14, ry - 8, { s: 10, a: "left", c: "#64748B" });
    if (!visited.length) { H.wrap(c, "Index je prázdny – vyhľadávač zatiaľ nepozná žiadnu stránku. Najprv pusti robota!", pw - 28, 11.5).forEach((l, i) => T(c, l, px + 14, ry + 14 + i * 16, { s: 11.5, a: "left", c: "#B45309" })); }
    else if (!R.length) T(c, `Na slovo „${st.q}“ nič nenašlo.`, px + 14, ry + 14, { s: 11.5, a: "left", c: "#B45309" });
    R.slice(0, port ? 5 : 6).forEach((r, i) => { const P = PG[r.k], y = ry + i * (port ? 64 : 66); if (i === 0) D.box(c, px + 8, y - 4, pw - 16, 60, 10, "#EFF6FF");
      T(c, `${i + 1}.`, px + 16, y + 10, { s: 11, b: 1, a: "left", c: "#64748B" }); T(c, P.ic + " " + P.t, px + 34, y + 10, { s: 13, b: 1, a: "left", c: "#1A0DAB" }); T(c, "https://" + P.n, px + 34, y + 27, { s: 10, a: "left", c: "#0D652D" });
      T(c, `odkazuje sem: ${inc(st, r.k)} ${inc(st, r.k) === 1 ? "stránka" : inc(st, r.k) < 5 && inc(st, r.k) > 0 ? "stránky" : "stránok"}${P.title === st.q ? " · slovo v nadpise" : ""}`, px + 34, y + 43, { s: 9.5, a: "left", c: "#64748B" }); });
    if (!port) { const ny = py + ph - 74; D.box(c, px + 10, ny, pw - 20, 62, 10, "#FFFBEB"); H.wrap(c, "💡 Poradie: slovo v nadpise je dôležitejšie a stránka, na ktorú vedie viac odkazov, je populárnejšia.", pw - 40, 10.5).forEach((l, i) => T(c, l, px + 20, ny + 14 + i * 14, { s: 10.5, a: "left", c: "#92400E" })); }
    // koniec plazenia
    if (crawl && done && !crawl.saved) { crawl.saved = 1; window.SIMDU.fire(m.tid, "crawl", crawl.seen.join(",")); (crawl.seen.length === 8 ? H.snd.win : H.snd.ok)(); m.crawl = null; }
    H.toast(c, W, m, t);
    D.status(c, W, Hh, crawl && !done ? "🕷️ Robot prechádza odkazy a ukladá stránky do indexu…" : !st.crawled ? "🖐️ Ťahaj myšou od jednej stránky k druhej – vytvoríš odkaz. Potom pusti robota." : st.idx.length < 8 ? "🤔 Niektoré stránky robot nenašiel. Pridaj na ne odkazy a pusti ho znova." : "🏆 Všetko zaindexované! Vyskúšaj, ako sa radia výsledky.", st.idx.length === 8 && !crawl ? "ok" : "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const L = LAY[port ? "p" : "l"], u = H.hit(m, x, y), pg = u && u[0].startsWith("pg:") ? u[0].slice(3) : null;
    const lk = () => (m.links || []).find(l => Math.hypot(x - l[1], y - l[2]) < 10);
    if (type === "hover" || type === "hit") return !!(u || lk());
    if (type === "down") { H.ac(); if (pg && !m.crawl) { m.drag = { from: pg, x, y, moved: false }; return true; } if (u || lk()) { m.tap = u ? u[0] : "lk"; return true; } return false; }
    if (type === "move") { if (m.drag) { m.drag.x = x; m.drag.y = y; if (!m.drag.moved && Math.hypot(x - pos(L, m.drag.from)[0], y - pos(L, m.drag.from)[1]) > 30) m.drag.moved = true; m.drag.over = pg; } return true; }
    if (type === "up" || type === "cancel") {
      if (m.drag) { const d = m.drag; m.drag = null; if (type === "cancel") return true;
        if (d.moved && pg && pg !== d.from) { if (has(st, d.from, pg)) H.say(m, "Tento odkaz už existuje.", "bad", t); else if (window.SIMDU.fire(tid, "link", d.from + ">" + pg) !== false) { H.snd.click(); H.say(m, `🔗 Odkaz ${PG[d.from].n} → ${PG[pg].n}`, "ok", t); } }
        else if (!d.moved) H.say(m, `${PG[d.from].ic} ${PG[d.from].t}: slová ${[...new Set(PG[d.from].w)].join(", ")}`, "ok", t);
        return true; }
      const tp = m.tap; m.tap = null; if (type === "cancel" || !tp) return true;
      if (tp === "lk") { const l = lk(); if (l && !m.crawl) { window.SIMDU.fire(tid, "unlink", String(l[0])); H.snd.tap(); } return true; }
      if (u && u[0] === tp) { if (tp === "crawl") { const r = reach(st), seenAt = [["start", 0]]; r.steps.forEach((s, j) => { if (!s[2]) seenAt.push([s[1], (j + 1) * .7]); }); m.crawl = { t0: t, steps: r.steps, seen: r.seen, seenAt, dur: (r.steps.length + 1) * .7 }; H.snd.tap(); }
        else if (tp === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.crawl = null; }
        else if (tp.startsWith("q:")) { window.SIMDU.fire(tid, "q", tp.slice(2)); H.snd.tap(); } }
      return true; }
    return false;
  }
  SIMS.h_vyhladavac = {
    name: "Postav si vyhľadávač", ic: "🕷️",
    intro: "Postav si vlastný <b>malý internet</b> a vyhľadávač! Ťahaním od stránky k stránke vytváraš <b>odkazy</b>. Potom pusti <b>robota (pavúka)</b> – prechádza odkazy a ukladá stránky do <b>indexu</b>. Nakoniec hľadaj slová a sleduj, prečo je ktorá stránka na prvom mieste.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 600, "🖐️ Odkaz vytvoríš ťahaním od jednej stránky k druhej. Krížikom × na šípke odkaz zmažeš."); },
    snap(st) { N(st); const r = results(st, st.idx, "pes"); return { n: st.idx.length, top: r[0] ? r[0].k : "", crawled: st.crawled }; },
    desc: s => s.crawled ? `index ${s.n}/8 stránok, „pes“ → ${s.top ? PG[s.top].n : "nič"}` : "robot ešte nebežal",
    goals: { a: [
      G("Pridaj odkazy tak, aby robot zaindexoval <b>všetkých 8 stránok</b>.", s => s.n === 8, "každá stránka musí byť dosiahnuteľná zo start.sk cez odkazy – aj blog a psie hračky"),
      G("Zariaď, aby pri hľadaní slova <b>pes</b> bola na 1. mieste stránka <b>psy.sk</b> (a všetkých 8 stránok bolo v indexe).", s => s.n === 8 && s.top === "psy", "pridaj na psy.sk viac odkazov z iných stránok a pusti robota znova"),
      Q("Prečo vyhľadávač nenájde stránku, na ktorú <b>nevedie žiadny odkaz</b>?", ["Robot sa k nej nemá ako dostať, takže nie je v indexe", "Lebo je príliš nová", "Lebo nemá obrázky", "Vyhľadávač nájde každú stránku"], "robot chodí len po odkazoch")] },
    memo: ["<b>Robot (pavúk, crawler)</b> chodí po odkazoch a stránky ukladá do <b>indexu</b>.", "Vyhľadávač hľadá <b>len v indexe</b> – nie priamo na internete.", "Poradie výsledkov: slovo v nadpise a <b>počet odkazov</b> na stránku (popularita)."],
    vedel: "Google kedysi začal s algoritmom PageRank – stránka bola tým dôležitejšia, čím viac iných stránok na ňu odkazovalo.",
    an: { w: 800, h: 600, pw: 380, ph: 1150, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Foto editor (Sekunda 4.2 – úprava fotografií) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const PW = 480, PH = 360, TILT = 4, DOG = [250, 262];
  let SCENE = null;
  function scene() {
    if (SCENE) return SCENE; const cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; const c = cv.getContext("2d");
    const sky = c.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, "#5B9BE6"); sky.addColorStop(1, "#F8D7A8"); c.fillStyle = sky; c.fillRect(0, 0, PW, 210);
    c.fillStyle = "#FFF3C4"; c.beginPath(); c.arc(360, 70, 26, 0, 6.29); c.fill();
    [[[-20, 200], [70, 110], [150, 170], [230, 90], [330, 175], [410, 120], [500, 200]], [[-20, 205], [100, 150], [200, 195], [300, 140], [420, 190], [500, 205]]].forEach((pts, j) => { c.fillStyle = j ? "#5E7D6B" : "#7B8FA8"; c.beginPath(); c.moveTo(-20, 210); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(500, 210); c.closePath(); c.fill(); });
    c.fillStyle = "#F5F7FA"; [[70, 110], [230, 90], [410, 120]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 16, y + 16); c.lineTo(x + 16, y + 16); c.fill(); });
    const lake = c.createLinearGradient(0, 205, 0, 250); lake.addColorStop(0, "#4F86C6"); lake.addColorStop(1, "#2D5F8F"); c.fillStyle = lake; c.fillRect(0, 205, PW, 40);
    c.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 14; i++) c.fillRect((i * 37) % PW, 212 + (i % 4) * 8, 20, 2);
    const gr = c.createLinearGradient(0, 240, 0, PH); gr.addColorStop(0, "#7CB342"); gr.addColorStop(1, "#4E7A27"); c.fillStyle = gr; c.fillRect(0, 240, PW, 120);
    for (let i = 0; i < 70; i++) { c.fillStyle = ["#FDE047", "#F472B6", "#FFFFFF"][i % 3]; c.beginPath(); c.arc((i * 71) % PW, 270 + (i * 37) % 85, 2.2, 0, 6.29); c.fill(); }
    [[40, 250, 1.1], [440, 258, .9], [120, 240, .7]].forEach(([x, y, s]) => { c.fillStyle = "#5B3A1E"; c.fillRect(x - 4 * s, y - 20 * s, 8 * s, 30 * s); c.fillStyle = "#2F6B2F"; c.beginPath(); c.moveTo(x, y - 90 * s); c.lineTo(x - 30 * s, y - 15 * s); c.lineTo(x + 30 * s, y - 15 * s); c.fill(); });
    // pes
    const [dx, dy] = DOG; c.fillStyle = "#C77D3A"; c.beginPath(); c.ellipse(dx, dy, 30, 17, 0, 0, 6.29); c.fill(); c.fillRect(dx - 24, dy + 8, 7, 22); c.fillRect(dx + 16, dy + 8, 7, 22); c.fillRect(dx - 12, dy + 10, 6, 20); c.fillRect(dx + 6, dy + 10, 6, 20);
    c.beginPath(); c.ellipse(dx + 32, dy - 16, 14, 12, 0, 0, 6.29); c.fill(); c.fillStyle = "#8B4D1F"; c.beginPath(); c.ellipse(dx + 26, dy - 24, 6, 11, -.4, 0, 6.29); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(dx + 37, dy - 18, 2, 0, 6.29); c.arc(dx + 46, dy - 13, 2.6, 0, 6.29); c.fill();
    c.strokeStyle = "#C77D3A"; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(dx - 28, dy - 6); c.quadraticCurveTo(dx - 44, dy - 22, dx - 38, dy - 34); c.stroke(); c.lineCap = "butt";
    SCENE = cv; return cv;
  }
  const init = () => ({ b: 0, k: 0, s: 0, w: 0, rot: 0, cr: [0, 0, 1, 1], ar: "free", runs: 0 });
  const N = st => H.norm(st, "cr", init);
  const AR = { free: null, "1:1": 1, "4:3": 4 / 3, "16:9": 16 / 9 };
  function act(st, a, v) {
    N(st);
    if (a === "set") { const [k, x] = v.split(":"); if (!["b", "k", "s", "w", "rot"].includes(k)) return false; st[k] = Math.round(+x); return "save"; }
    if (a === "crop") { const c = v.split(",").map(Number); if (c.length !== 4 || c.some(isNaN)) return false; st.cr = c.map(x => Math.round(x * 1000) / 1000); return "save"; }
    if (a === "ar") { if (!(v in AR)) return false; st.ar = v; st.cr = fitAR(st.cr, AR[v]); return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  function fitAR(cr, r) { if (!r) return cr; let [x, y, w, h] = cr; const cur = w * PW / (h * PH); if (cur > r) w = h * PH * r / PW; else h = w * PW / r / PH; w = Math.min(w, 1); h = Math.min(h, 1); x = Math.min(x, 1 - w); y = Math.min(y, 1 - h); return [x, y, w, h]; }
  /* spracovanie obrazu */
  function process(m, st) {
    const sig = [st.b, st.k, st.s, st.w, st.rot].join(","); if (m.psig === sig && m.pc) return m.pc;
    const cv = m.pcv || (m.pcv = document.createElement("canvas")); cv.width = PW; cv.height = PH; const c = cv.getContext("2d");
    const ang = (TILT - st.rot) * Math.PI / 180, z = Math.abs(Math.cos(ang)) + Math.abs(Math.sin(ang)) * PW / PH;
    c.save(); c.translate(PW / 2, PH / 2); c.rotate(ang); c.scale(z, z); c.drawImage(scene(), -PW / 2, -PH / 2); c.restore();
    const im = c.getImageData(0, 0, PW, PH), d = im.data, hist = new Array(64).fill(0);
    const kk = st.k * 1.28, cf = (259 * (kk + 255)) / (255 * (259 - kk)), sat = 1 + st.s / 100, br = st.b * 1.25, tw = st.w * .5;
    let sum = 0, lo = 0, hi = 0;
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i] * .42, g = d[i + 1] * .44, b = d[i + 2] * .5 + 6;
      r += br + tw; g += br; b += br - tw;
      r = cf * (r - 128) + 128; g = cf * (g - 128) + 128; b = cf * (b - 128) + 128;
      const l = .299 * r + .587 * g + .114 * b; r = l + (r - l) * sat; g = l + (g - l) * sat; b = l + (b - l) * sat;
      r = r < 0 ? 0 : r > 255 ? 255 : r; g = g < 0 ? 0 : g > 255 ? 255 : g; b = b < 0 ? 0 : b > 255 ? 255 : b;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; const y = .299 * r + .587 * g + .114 * b; sum += y; hist[Math.min(63, y >> 2)]++; if (y < 6) lo++; else if (y > 249) hi++;
    }
    c.putImageData(im, 0, 0); const n = PW * PH;
    const dog = [DOG[0] - PW / 2, DOG[1] - PH / 2], dp = [PW / 2 + z * (dog[0] * Math.cos(ang) - dog[1] * Math.sin(ang)), PH / 2 + z * (dog[0] * Math.sin(ang) + dog[1] * Math.cos(ang))];
    m.psig = sig; m.pc = { cv, hist, mean: sum / n, clip: (lo + hi) / n * 100, lo: lo / n * 100, hi: hi / n * 100, dog: [dp[0] / PW, dp[1] / PH] }; return m.pc;
  }
  function stats(m, st) { const P = process(m, st), [x, y, w, h] = st.cr, u = (P.dog[0] - x) / w, v = (P.dog[1] - y) / h, dist = Math.min(...[1 / 3, 2 / 3].flatMap(a => [1 / 3, 2 / 3].map(b => Math.hypot(u - a, v - b))));
    return { P, tilt: TILT - st.rot, expo: P.mean >= 100 && P.mean <= 160 && P.clip < 6, thirds: u > 0 && u < 1 && v > 0 && v < 1 && dist < .09, level: Math.abs(TILT - st.rot) <= 1, u, v }; }
  const LAY = { l: { W: 800, H: 610, ph: [12, 12, 520, 390], ck: [12, 414, 520, 150], pn: [544, 12, 244, 552] }, p: { W: 380, H: 1150, ph: [12, 12, 356, 267], ck: [12, 290, 356, 150], pn: [12, 452, 356, 660] } };
  const SL = [["b", "☀️ Jas", -100, 100], ["k", "◐ Kontrast", -100, 100], ["s", "🎨 Sýtosť", -100, 100], ["w", "🌡️ Teplota", -100, 100], ["rot", "📐 Narovnať", -10, 10]];
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; m.sl = [];
    const view = Object.assign({}, st, m.live || {}); if (m.cdrag) view.cr = m.cdrag.cr;
    const S = stats(m, view), P = S.P;
    D.bg(c, W, Hh, "#18181B", "#27272A");
    /* fotka */
    const [fx, fy, fw, fh] = L.ph; D.box(c, fx - 2, fy - 2, fw + 4, fh + 4, 6, "#0A0A0A");
    const before = m.before; if (before) { const bc = m.bcv || (m.bcv = (() => { const x = document.createElement("canvas"); x.width = PW; x.height = PH; const cx = x.getContext("2d"), a = TILT * Math.PI / 180, z = Math.cos(a) + Math.sin(a) * PW / PH; cx.translate(PW / 2, PH / 2); cx.rotate(a); cx.scale(z, z); cx.drawImage(scene(), -PW / 2, -PH / 2); cx.setTransform(1, 0, 0, 1, 0, 0); cx.fillStyle = "rgba(10,14,30,.55)"; cx.fillRect(0, 0, PW, PH); return x; })()); c.drawImage(bc, fx, fy, fw, fh); }
    else c.drawImage(P.cv, fx, fy, fw, fh);
    const [cx0, cy0, cw0, ch0] = view.cr, rx = fx + cx0 * fw, ry = fy + cy0 * fh, rw = cw0 * fw, rh = ch0 * fh;
    if (!before) { c.fillStyle = "rgba(0,0,0,.55)"; c.fillRect(fx, fy, fw, ry - fy); c.fillRect(fx, ry + rh, fw, fy + fh - ry - rh); c.fillRect(fx, ry, rx - fx, rh); c.fillRect(rx + rw, ry, fx + fw - rx - rw, rh);
      c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 2; c.strokeRect(rx, ry, rw, rh); c.strokeStyle = "rgba(255,255,255,.45)"; c.lineWidth = 1; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(rx + rw * i / 3, ry); c.lineTo(rx + rw * i / 3, ry + rh); c.moveTo(rx, ry + rh * i / 3); c.lineTo(rx + rw, ry + rh * i / 3); c.stroke(); }
      [1, 2].forEach(i => [1, 2].forEach(j => { const ok = S.thirds && Math.hypot(S.u - i / 3, S.v - j / 3) < .09; c.beginPath(); c.arc(rx + rw * i / 3, ry + rh * j / 3, ok ? 7 : 3.5, 0, 6.29); c.fillStyle = ok ? "#22C55E" : "rgba(255,255,255,.7)"; c.fill(); }));
      c.fillStyle = "#fff"; [[rx, ry], [rx + rw, ry], [rx, ry + rh], [rx + rw, ry + rh]].forEach(([x, y], i) => { const sx = i % 2 ? -1 : 1, sy = i > 1 ? -1 : 1; c.fillRect(x, y, sx * 18, sy * 4); c.fillRect(x, y, sx * 4, sy * 18); });
      if (m.rotDrag || Math.abs(view.rot) > 0 && m.live && m.live.rot != null) { c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(fx, fy + fh * i / 8); c.lineTo(fx + fw, fy + fh * i / 8); c.stroke(); } } }
    m.crect = [rx, ry, rw, rh]; m.frect = [fx, fy, fw, fh];
    T(c, before ? "PRED úpravou" : "", fx + 10, fy + 14, { s: 11, b: 1, a: "left", c: "#FDE047" });
    /* kontrolky */
    const [kx, ky, kw] = L.ck;
    const chk = (i, ok, lb, sub) => { const x = kx + (port ? 0 : i * (kw / 3)), y = ky + (port ? i * 40 : 0), w = port ? kw : kw / 3 - 8; D.box(c, x, y, w, port ? 34 : 54, 10, ok ? "#14532D" : "#3F3F46", ok ? "#22C55E" : "#52525B", 1.3);
      T(c, (ok ? "✅ " : "⬜ ") + lb, x + 10, y + (port ? 17 : 18), { s: 12, b: 1, a: "left", c: "#fff" }); T(c, sub, port ? x + w - 10 : x + 10, y + (port ? 17 : 38), { s: 10.5, a: port ? "right" : "left", c: "#D4D4D8" }); };
    chk(0, S.expo, "Expozícia", `jas ${Math.round(P.mean)} · orez ${P.clip.toFixed(1).replace(".", ",")} %`);
    chk(1, S.level, "Horizont", `sklon ${S.tilt > 0 ? "+" : ""}${S.tilt}°`);
    chk(2, S.thirds, "Pravidlo tretín", S.thirds ? "pes je v priesečníku" : "posuň orez");
    const by = ky + (port ? 124 : 64); H.btn(c, m, "before", [kx, by, 130, 30], m.before ? "👁️ PRED" : "👁️ Podrž: pred/po", { fill: "#3F3F46", stroke: "#52525B", tc: "#fff", s: 11 });
    H.btn(c, m, "reset", [kx + 138, by, 106, 30], "🔁 Odznova", { fill: "#3F3F46", stroke: "#52525B", tc: "#fff", s: 11 });
    if (!port) T(c, "✂️ Ťahaj rámik alebo jeho rohy", kx + 260, by + 15, { s: 11, a: "left", c: "#A1A1AA" });
    /* panel */
    const [px, py, pw, ph] = L.pn; D.box(c, px, py, pw, ph, 14, "#27272A", "#3F3F46", 1.2);
    T(c, "🎛️ Úpravy", px + 14, py + 20, { s: 14, b: 1, a: "left", c: "#fff" });
    let yy = py + 44;
    SL.forEach(([k, lb, a, b]) => { const v = view[k], u = (v - a) / (b - a), x0 = px + 14, w = pw - 28; T(c, lb, x0, yy, { s: 11, b: 1, a: "left", c: "#E4E4E7" }); T(c, (v > 0 ? "+" : "") + v + (k === "rot" ? "°" : ""), x0 + w, yy, { s: 11, b: 1, a: "right", c: v ? "#FDE047" : "#A1A1AA" });
      D.box(c, x0, yy + 9, w, 5, 2.5, "#52525B"); const mid = x0 + w * (-a / (b - a)); c.fillStyle = "#38BDF8"; c.fillRect(Math.min(mid, x0 + w * u), yy + 9, Math.abs(x0 + w * u - mid), 5);
      c.beginPath(); c.arc(x0 + w * u, yy + 11.5, 8, 0, 6.29); c.fillStyle = "#fff"; c.fill(); m.sl.push([k, x0, yy, w, a, b]); yy += 38; });
    T(c, "✂️ Pomer strán orezu", px + 14, yy + 2, { s: 11, b: 1, a: "left", c: "#E4E4E7" }); yy += 12;
    const ab = (pw - 28 - 18) / 4; Object.keys(AR).forEach((k, i) => H.btn(c, m, "ar:" + k, [px + 14 + i * (ab + 6), yy, ab, 26], k === "free" ? "voľný" : k, { on: view.ar === k, col: "#0EA5E9", fill: "#3F3F46", stroke: "#52525B", tc: "#E4E4E7", s: 10.5 })); yy += 40;
    // histogram
    T(c, "📊 Histogram", px + 14, yy, { s: 11, b: 1, a: "left", c: "#E4E4E7" }); yy += 10; const hx = px + 14, hw = pw - 28, hh = port ? 90 : 76;
    D.box(c, hx, yy, hw, hh, 6, "#18181B"); const mx = Math.max(...P.hist); c.fillStyle = "rgba(255,255,255,.75)";
    P.hist.forEach((v, i) => { const bh = Math.sqrt(v / mx) * (hh - 6); c.fillRect(hx + i * hw / 64, yy + hh - 3 - bh, hw / 64 + .5, bh); });
    c.fillStyle = "rgba(56,189,248,.18)"; c.fillRect(hx + hw * 100 / 256, yy, hw * 60 / 256, hh); T(c, "tma", hx + 4, yy + hh + 9, { s: 9, a: "left", c: "#A1A1AA" }); T(c, "svetlo", hx + hw - 4, yy + hh + 9, { s: 9, a: "right", c: "#A1A1AA" }); T(c, "ideál", hx + hw * 130 / 256, yy + hh + 9, { s: 9, c: "#38BDF8" });
    if (P.lo > 3) { c.fillStyle = "#EF4444"; c.fillRect(hx, yy, 4, hh); } if (P.hi > 3) { c.fillStyle = "#EF4444"; c.fillRect(hx + hw - 4, yy, 4, hh); }
    yy += hh + 22;
    // výsledok
    T(c, "🖼️ Výsledok", px + 14, yy, { s: 11, b: 1, a: "left", c: "#E4E4E7" }); yy += 8; const avail = py + ph - yy - 12, rr = cw0 * PW / (ch0 * PH); let ow = pw - 28, oh = ow / rr; if (oh > avail) { oh = avail; ow = oh * rr; }
    if (oh > 20) { const ox = px + 14 + (pw - 28 - ow) / 2; c.drawImage(P.cv, cx0 * PW, cy0 * PH, cw0 * PW, ch0 * PH, ox, yy, ow, oh); c.strokeStyle = "#71717A"; c.strokeRect(ox, yy, ow, oh); }
    H.toast(c, W, m, t);
    const all = S.expo && S.level && S.thirds; if (all && !m.wasAll) H.snd.win(); m.wasAll = all;
    D.status(c, W, Hh, all ? "🏆 Fotka je opravená: správny jas, rovný horizont a pes v tretine!" : !S.expo ? "☀️ Fotka je tmavá – posuň jas a kontrast a sleduj histogram." : !S.level ? "📐 Horizont je naklonený – narovnaj ho posuvníkom Narovnať." : "✂️ Orezom posuň psa do priesečníka čiar (pravidlo tretín).", all ? "ok" : "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), s = (m.sl || []).find(q => H.inR(x, y, [q[1] - 8, q[2] + 2, q[3] + 16, 20])), r = m.crect, f = m.frect;
    const corner = () => r ? [[r[0], r[1]], [r[0] + r[2], r[1]], [r[0], r[1] + r[3]], [r[0] + r[2], r[1] + r[3]]].findIndex(p => Math.hypot(x - p[0], y - p[1]) < 18) : -1;
    if (type === "hover" || type === "hit") return !!(u || s || corner() >= 0 || H.inR(x, y, r));
    if (type === "down") { H.ac();
      if (u && u[0] === "before") { m.before = true; return true; }
      if (s) { m.sdrag = s; m.live = { [s[0]]: Math.round(s[4] + (s[5] - s[4]) * Math.max(0, Math.min(1, (x - s[1]) / s[3]))) }; return true; }
      const ci = corner(); if (ci >= 0 || H.inR(x, y, r)) { m.cdrag = { ci, x0: x, y0: y, cr0: st.cr.slice(), cr: st.cr.slice() }; return true; }
      if (u) { m.tap = u[0]; return true; } return false; }
    if (type === "move") {
      if (m.sdrag) { const q = m.sdrag; m.live = { [q[0]]: Math.round(q[4] + (q[5] - q[4]) * Math.max(0, Math.min(1, (x - q[1]) / q[3]))) }; }
      else if (m.cdrag) { const d = m.cdrag, dx = (x - d.x0) / f[2], dy = (y - d.y0) / f[3]; let [cx, cy, cw, ch] = d.cr0;
        if (d.ci < 0) { cx = Math.max(0, Math.min(1 - cw, cx + dx)); cy = Math.max(0, Math.min(1 - ch, cy + dy)); }
        else { let x1 = cx, y1 = cy, x2 = cx + cw, y2 = cy + ch; if (d.ci % 2) x2 += dx; else x1 += dx; if (d.ci > 1) y2 += dy; else y1 += dy;
          x1 = Math.max(0, Math.min(x1, x2 - .15)); y1 = Math.max(0, Math.min(y1, y2 - .15)); x2 = Math.min(1, Math.max(x2, x1 + .15)); y2 = Math.min(1, Math.max(y2, y1 + .15)); cx = x1; cy = y1; cw = x2 - x1; ch = y2 - y1;
          const ar = AR[st.ar]; if (ar) { const fit = fitAR([cx, cy, cw, ch], ar); if (d.ci % 2 === 0) fit[0] = x2 - fit[2]; if (d.ci < 2) fit[1] = y2 - fit[3]; [cx, cy, cw, ch] = fit.map((v, i) => i < 2 ? Math.max(0, v) : v); } }
        d.cr = [cx, cy, cw, ch]; }
      return true; }
    if (type === "up" || type === "cancel") {
      if (m.before) { m.before = false; return true; }
      if (m.sdrag) { const q = m.sdrag; if (type === "up") window.SIMDU.fire(tid, "set", q[0] + ":" + m.live[q[0]]); m.sdrag = null; m.live = null; H.snd.tap(); return true; }
      if (m.cdrag) { const d = m.cdrag; m.cdrag = null; if (type === "up") window.SIMDU.fire(tid, "crop", d.cr.join(",")); H.snd.tap(); return true; }
      const tp = m.tap; m.tap = null; if (type === "up" && u && u[0] === tp) { if (tp === "reset") { window.SIMDU.fire(tid, "reset", "1"); H.say(m, "Začíname odznova s pôvodnou fotkou.", "ok", t); } else if (tp.startsWith("ar:")) { window.SIMDU.fire(tid, "ar", tp.slice(3)); H.snd.tap(); } }
      return true; }
    return false;
  }
  SIMS.h_foto = {
    name: "Foto editor", ic: "📷",
    intro: "Fotka z výletu sa nepodarila: je <b>tmavá</b>, <b>horizont je krivý</b> a pes je presne v strede. Oprav ju ako skutočný fotograf – posuvníkmi uprav <b>jas, kontrast, sýtosť a teplotu</b>, fotku <b>narovnaj</b> a <b>orež</b> podľa pravidla tretín. Pomáha ti <b>histogram</b>.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 610, "🖐️ Posuvníky ťahaj myšou alebo prstom. Rámik orezu ťaháš za stred alebo rohy. Podržaním „pred/po“ porovnáš fotku s pôvodnou."); },
    snap(st) { N(st); const m = {}, S = stats(m, st); return { mean: Math.round(S.P.mean), clip: Math.round(S.P.clip * 10) / 10, expo: S.expo, level: S.level, thirds: S.thirds, tilt: S.tilt }; },
    desc: s => `jas ${s.mean}, orezané svetlá/tiene ${String(s.clip).replace(".", ",")} %, sklon ${s.tilt}°${s.thirds ? ", pes v tretine" : ""}`,
    goals: { a: [
      G("Oprav <b>expozíciu</b>: priemerný jas fotky 100 – 160 a menej ako 6 % „spálených“ alebo úplne čiernych pixelov.", s => s.expo, "jas asi +50 až +70, kontrast mierne hore – histogram sa posunie do stredu"),
      G("<b>Narovnaj horizont</b> (sklon najviac 1°) a <b>orež</b> fotku tak, aby bol pes v priesečníku tretín.", s => s.level && s.thirds, "Narovnať +4°, potom orez zmenši a posuň – pes do jedného zo štyroch bodov"),
      Q("Čo ukazuje <b>histogram</b>?", ["Koľko pixelov má akú jasnosť – od tmy po svetlo", "Koľko farieb má fotka", "Veľkosť fotky v MB", "Kde je na fotke hlavný objekt"], "rozloženie jasu pixelov")] },
    memo: ["<b>Histogram</b> = graf jasu pixelov: vľavo tma, vpravo svetlo. Kopa vľavo = tmavá fotka.", "Krivý <b>horizont</b> narovnaj, potom fotku <b>orež</b>.", "<b>Pravidlo tretín</b>: hlavný objekt daj do priesečníka čiar, nie do stredu."],
    vedel: "Fotoaparáty v mobiloch ukazujú histogram a mriežku tretín – stačí ich zapnúť v nastaveniach fotoaparátu.",
    an: { w: 800, h: 610, pw: 380, ph: 1150, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: HTML dielňa (Tercia 7.2 – tvorba HTML dokumentu) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T, FONT = H.FONT;
  const MONO = 'ui-monospace,"Cascadia Code",Consolas,"Courier New",monospace';
  const PAL = [
    ["<h1>Môj pes Rex</h1>", "nadpis"], ["<h1>Môj pes Rex", "nadpis (bez konca)"],
    ["<p>Rex je veselý <b>labrador</b>.</p>", "odsek s tučným"], ["<p>Rex je veselý <b>labrador.</p>", "odsek (b bez konca)"],
    ['<img src="rex.jpg" alt="Pes Rex">', "obrázok s alt"], ['<img src="rex.jpg">', "obrázok bez alt"],
    ["<ul>", "začiatok zoznamu"], ["<li>Rád behá</li>", "položka 1"], ["<li>Rád pláva</li>", "položka 2"], ["<li>Miluje loptu</li>", "položka 3"], ["</ul>", "koniec zoznamu"],
    ['<a href="https://psy.sk">Viac o psoch</a>', "odkaz"], ["<br>", "nový riadok"]
  ];
  const VOID = ["img", "br"];
  const init = () => ({ ln: ["<h1>Môj pes Rex", "<p>Rex je veselý pes.</p>"], sel: 1, rd: 0, runs: 0 });
  const N = st => H.norm(st, "ln", init);
  function act(st, a, v) {
    N(st);
    if (a === "ins") { const s = PAL[+v]; if (!s || st.ln.length >= 14) return false; const at = Math.min(st.ln.length, (st.sel == null ? st.ln.length - 1 : st.sel) + 1); st.ln.splice(at, 0, s[0]); st.sel = at; return "save"; }
    if (a === "sel") { const i = +v; if (i < 0 || i >= st.ln.length) return false; st.sel = i; return "save"; }
    if (a === "del") { if (st.sel == null || !st.ln[st.sel]) return false; st.ln.splice(st.sel, 1); st.sel = st.ln.length ? Math.min(st.sel, st.ln.length - 1) : null; return "save"; }
    if (a === "mv") { const i = st.sel, j = i + (+v); if (i == null || j < 0 || j >= st.ln.length) return false; [st.ln[i], st.ln[j]] = [st.ln[j], st.ln[i]]; st.sel = j; return "save"; }
    if (a === "rd") { st.rd = st.rd ? 0 : 1; return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  /* --- parser ako prehliadač --- */
  function parse(lines) {
    const toks = [], errs = []; lines.forEach((l, li) => { const re = /<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g; let m; while ((m = re.exec(l))) { if (m[4] !== undefined) { if (m[4].trim()) toks.push({ k: "txt", s: m[4], line: li }); } else toks.push({ k: m[1] ? "close" : "open", tag: m[2].toLowerCase(), at: m[3], line: li }); } });
    const stack = [], blocks = []; let cur = null;
    const style = () => ({ b: stack.some(s => s.tag === "b"), a: stack.some(s => s.tag === "a"), h1: stack.some(s => s.tag === "h1"), li: stack.some(s => s.tag === "li"), ul: stack.filter(s => s.tag === "ul").length });
    const nb = k => { cur = { k, runs: [], st: style() }; blocks.push(cur); };
    toks.forEach(tk => {
      if (tk.k === "txt") { if (!cur || cur.k === "img" || cur.k === "br") nb("p"); cur.runs.push({ s: tk.s, ...style(), href: (stack.find(s => s.tag === "a") || {}).href }); return; }
      if (tk.k === "open") {
        if (tk.tag === "img") { const alt = /alt="([^"]*)"/.exec(tk.at); blocks.push({ k: "img", alt: alt ? alt[1] : null, st: style() }); cur = blocks[blocks.length - 1]; if (!alt) errs.push([tk.line, "obrázok nemá atribút alt – nevidiaci nevie, čo je na ňom"]); return; }
        if (tk.tag === "br") { blocks.push({ k: "br" }); cur = null; return; }
        if (tk.tag === "li" && !stack.some(s => s.tag === "ul")) errs.push([tk.line, "<li> musí byť vnútri <ul>"]);
        stack.push({ tag: tk.tag, line: tk.line, href: (/href="([^"]*)"/.exec(tk.at) || [])[1] });
        if (["h1", "p", "li"].includes(tk.tag)) nb(tk.tag); if (tk.tag === "ul") cur = null;
        return; }
      const i = stack.map(s => s.tag).lastIndexOf(tk.tag);
      if (i < 0) { errs.push([tk.line, `</${tk.tag}> nemá otváraciu značku`]); return; }
      for (let j = stack.length - 1; j > i; j--) if (!VOID.includes(stack[j].tag)) errs.push([stack[j].line, `<${stack[j].tag}> nie je uzavretá`]);
      stack.length = i; if (["h1", "p", "li", "ul"].includes(tk.tag)) cur = null;
    });
    stack.forEach(s => errs.push([s.line, `<${s.tag}> nie je uzavretá`]));
    const seen = new Set(), E = errs.filter(e => { const k = e.join("|"); if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => a[0] - b[0]);
    return { blocks, errs: E };
  }
  function check(lines, P) {
    const tr = lines.map(l => l.trim()), lis = ["<li>Rád behá</li>", "<li>Rád pláva</li>", "<li>Miluje loptu</li>"];
    const iu = tr.indexOf("<ul>"), ie = tr.indexOf("</ul>"), inUl = iu >= 0 && ie > iu ? tr.slice(iu + 1, ie) : [];
    return [["Nadpis h1", tr.includes(PAL[0][0])], ["Odsek s tučným slovom", tr.includes(PAL[2][0])], ["Obrázok s alt", tr.includes(PAL[4][0])], ["Zoznam s 3 položkami", lis.every(l => inUl.includes(l)) && inUl.length === 3], ["Odkaz", tr.includes(PAL[11][0])], ["Validátor bez chýb", !P.errs.length]];
  }
  const LAY = { l: { W: 800, H: 640, ed: [12, 12, 392, 330], pal: [12, 352, 392, 248], br: [416, 12, 372, 380], va: [416, 402, 372, 198] }, p: { W: 380, H: 1440, ed: [12, 12, 356, 330], pal: [12, 352, 356, 330], br: [12, 694, 356, 400], va: [12, 1106, 356, 290] } };
  function hl(c, s, x, y, fs, lt) {   // zvýraznenie syntaxe (lt = svetlá téma)
    const K = lt ? { tx: "#111827", br: "#64748B", tg: "#BE185D", at: "#B45309", st: "#15803D" } : { tx: "#E5E7EB", br: "#94A3B8", tg: "#F472B6", at: "#FBBF24", st: "#86EFAC" };
    const re = /(<\/?)([a-zA-Z0-9]+)([^>]*)(>)|([^<]+)/g; let m, cx = x; c.font = `${fs}px ${MONO}`; c.textAlign = "left"; c.textBaseline = "middle";
    const put = (t, col) => { c.fillStyle = col; c.fillText(t, cx, y); cx += c.measureText(t).width; };
    while ((m = re.exec(s))) { if (m[5] !== undefined) put(m[5], K.tx); else { put(m[1], K.br); put(m[2], K.tg); const at = m[3]; let r2 = /(\s+)([a-z]+)(=)("[^"]*")/g, a2, last = 0; while ((a2 = r2.exec(at))) { put(a2[1], K.tx); put(a2[2], K.at); put(a2[3], K.br); put(a2[4], K.st); last = r2.lastIndex; } if (last < at.length) put(at.slice(last), K.tx); put(m[4], K.br); } }
  }
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; const P = parse(st.ln), CK = check(st.ln, P), ok = CK.every(x => x[1]);
    D.bg(c, W, Hh, "#F1F5F9", "#F8FAFC");
    /* editor */
    const [ex, ey, ew, eh] = L.ed; D.box(c, ex, ey, ew, eh, 12, "#0F172A", "#1E293B", 1.5);
    D.box(c, ex, ey, ew, 30, 12, "#1E293B"); c.fillStyle = "#1E293B"; c.fillRect(ex, ey + 18, ew, 12); [["#EF4444", 0], ["#F59E0B", 1], ["#22C55E", 2]].forEach(([col, i]) => { c.fillStyle = col; c.beginPath(); c.arc(ex + 14 + i * 13, ey + 15, 4.5, 0, 6.29); c.fill(); });
    T(c, "index.html", ex + 60, ey + 15, { s: 11, b: 1, a: "left", c: "#CBD5E1" });
    const sel = st.sel; H.btn(c, m, "mv:-1", [ex + ew - 120, ey + 4, 34, 22], "⬆", { en: sel > 0, fill: "#334155", stroke: "#475569", tc: "#fff", s: 11 }); H.btn(c, m, "mv:1", [ex + ew - 82, ey + 4, 34, 22], "⬇", { en: sel != null && sel < st.ln.length - 1, fill: "#334155", stroke: "#475569", tc: "#fff", s: 11 }); H.btn(c, m, "del", [ex + ew - 44, ey + 4, 36, 22], "🗑", { en: sel != null && st.ln.length > 0, fill: "#7F1D1D", stroke: "#991B1B", tc: "#fff", s: 11 });
    const fs = port ? 10.5 : 11.5, lh = port ? 19 : 20, all = ["<!DOCTYPE html>", "<html>", "<body>"].map(s => [s, -1]).concat(st.ln.map((s, i) => [s, i])).concat([["</body>", -1], ["</html>", -1]]);
    const errLines = new Set(P.errs.map(e => e[0]));
    all.forEach(([s, i], k) => { const y = ey + 44 + k * lh; if (y > ey + eh - 8) return; const isS = i === sel && i >= 0;
      if (isS) { c.fillStyle = "rgba(56,189,248,.18)"; c.fillRect(ex + 2, y - lh / 2, ew - 4, lh); c.fillStyle = "#38BDF8"; c.fillRect(ex + 2, y - lh / 2, 3, lh); }
      T(c, String(k + 1), ex + 24, y, { s: 10, a: "right", c: "#475569" });
      if (i < 0) { c.font = `${fs}px ${MONO}`; c.textAlign = "left"; c.textBaseline = "middle"; c.fillStyle = "#64748B"; c.fillText(s, ex + 32, y); } else { hl(c, (i >= 0 ? "  " : "") + s, ex + 32, y, fs); if (errLines.has(i)) { c.strokeStyle = "#EF4444"; c.lineWidth = 1.5; c.beginPath(); for (let q = 0; q < 160; q += 4) c.lineTo(ex + 46 + q, y + 8 + (q / 4 % 2 ? 2 : 0)); c.stroke(); T(c, "⚠", ex + ew - 16, y, { s: 11, c: "#F87171" }); } m.ui.push(["sel:" + i, ex + 2, y - lh / 2, ew - 4, lh]); } });
    if (!st.ln.length) T(c, "← prázdne telo stránky – vlož značky z palety", ex + 40, ey + 44 + 3 * lh, { s: 10.5, a: "left", c: "#64748B" });
    /* paleta */
    const [qx, qy, qw, qh] = L.pal; D.box(c, qx, qy, qw, qh, 12, "#fff", "#E2E8F0", 1.2); T(c, "🧱 Vlož pod vybraný riadok:", qx + 12, qy + 16, { s: 12, b: 1, a: "left" });
    const cols = 2, cw = (qw - 24 - 8) / cols, chh = port ? 23 : 23.5;
    PAL.forEach((p, i) => { const x = qx + 12 + (i % cols) * (cw + 8), y = qy + 30 + Math.floor(i / cols) * (chh + 7.5); D.box(c, x, y, cw, chh, 7, "#F8FAFC", "#CBD5E1", 1); c.save(); D.rr(c, x, y, cw, chh, 7); c.clip(); hl(c, p[0], x + 6, y + chh / 2, port ? 8.5 : 9, 1); c.restore(); c.fillStyle = "rgba(248,250,252,.9)"; m.ui.push(["ins:" + i, x, y, cw, chh]); });
    // hl na svetlom pozadí – prekreslíme farby tmavším tónom? (ponecháme sýte farby)
    /* prehliadač */
    const [bx, by, bw, bh] = L.br; D.box(c, bx, by, bw, bh, 12, "#fff", "#CBD5E1", 1.5); D.box(c, bx, by, bw, 34, 12, "#E2E8F0"); c.fillStyle = "#E2E8F0"; c.fillRect(bx, by + 22, bw, 12);
    D.box(c, bx + 10, by + 7, bw - 120, 20, 10, "#fff"); T(c, "🔒 moj-pes.sk/index.html", bx + 20, by + 17, { s: 10, a: "left", c: "#475569" });
    H.btn(c, m, "rd", [bx + bw - 104, by + 6, 96, 22], st.rd ? "🔊 Čítačka ZAP" : "🔈 Čítačka", { on: !!st.rd, col: "#7C3AED", s: 10 });
    c.save(); c.beginPath(); c.rect(bx + 1, by + 34, bw - 2, bh - 35); c.clip(); let y = by + 50; const x0 = bx + 16, w0 = bw - 32; m.links = [];
    if (st.rd) { D.box(c, bx + 8, by + 40, bw - 16, bh - 48, 10, "#F5F3FF"); T(c, "🔊 Čo počuje nevidiaci človek:", x0, y, { s: 12, b: 1, a: "left", c: "#5B21B6" }); y += 22;
      P.blocks.forEach((b, i) => { if (b.k === "br") return; let s = b.k === "img" ? (b.alt ? `Obrázok: ${b.alt}` : "Obrázok: rex bodka jpg ❓") : (b.k === "h1" || b.st && b.st.h1 ? "Nadpis 1: " : b.k === "li" ? "Položka zoznamu: " : "") + b.runs.map(r => r.s).join("") + (b.runs.some(r => r.a) ? " (odkaz)" : "");
        const bad = b.k === "img" && !b.alt; H.wrap(c, "• " + s, w0 - 10, 12).forEach(l => { T(c, l, x0 + 4, y, { s: 12, a: "left", c: bad ? "#DC2626" : "#1F2937" }); y += 17; }); y += 3; }); }
    else P.blocks.forEach(b => {
      if (b.k === "br") { y += 14; return; }
      if (b.k === "img") { const iw = Math.min(170, w0), ih = 104; D.box(c, x0, y, iw, ih, 6, "#BAE6FD"); c.fillStyle = "#86EFAC"; c.fillRect(x0, y + ih * .65, iw, ih * .35); D.e(c, "🐕", x0 + iw / 2, y + ih / 2 + 6, 46); D.e(c, "☀️", x0 + iw - 22, y + 18, 18); y += ih + 12; return; }
      const big = b.k === "h1" || (b.st && b.st.h1), fsz = big ? (port ? 22 : 25) : 14, lineH = big ? fsz + 8 : 21, ind = b.k === "li" ? 22 : 0;
      if (b.k === "li") { c.fillStyle = "#1F2937"; c.beginPath(); c.arc(x0 + 8, y + lineH / 2 - 3, 3, 0, 6.29); c.fill(); }
      let cx = x0 + ind, cy = y; const words = []; b.runs.forEach(r => r.s.split(/(\s+)/).forEach(wd => { if (wd) words.push([wd, r]); }));
      words.forEach(([wd, r]) => { c.font = `${big || r.b ? "700 " : ""}${fsz}px ${FONT}`; const ww = c.measureText(wd).width; if (cx + ww > x0 + w0 && wd.trim()) { cx = x0 + ind; cy += lineH; } if (!wd.trim() && cx === x0 + ind) return;
        c.fillStyle = r.a ? "#1D4ED8" : "#111827"; c.textAlign = "left"; c.textBaseline = "top"; c.fillText(wd, cx, cy); if (r.a && wd.trim()) { c.fillRect(cx, cy + fsz + 1, ww, 1.3); m.links.push([r.href, cx, cy, ww, fsz + 3]); } cx += ww; });
      y = cy + lineH + (b.k === "li" ? 2 : big ? 6 : 8); });
    if (!P.blocks.length && !st.rd) T(c, "(prázdna stránka)", bx + bw / 2, by + bh / 2, { s: 13, c: "#94A3B8" });
    c.restore();
    /* validátor + vzor */
    const [vx, vy, vw, vh] = L.va; D.box(c, vx, vy, vw, vh, 12, "#fff", "#E2E8F0", 1.2);
    const half = port ? vw : vw / 2 - 6; T(c, P.errs.length ? `🛑 Validátor: ${P.errs.length} ${P.errs.length === 1 ? "chyba" : P.errs.length < 5 ? "chyby" : "chýb"}` : "✅ Validátor: bez chýb", vx + 12, vy + 16, { s: 12, b: 1, a: "left", c: P.errs.length ? "#B91C1C" : "#15803D" });
    let yy = vy + 34; P.errs.slice(0, port ? 5 : 6).forEach(e => { H.wrap(c, `riadok ${e[0] + 4}: ${e[1]}`, half - 20, 10.5).slice(0, 2).forEach(l => { T(c, l, vx + 14, yy, { s: 10.5, a: "left", c: "#7F1D1D" }); yy += 14; }); yy += 2; });
    const cx2 = port ? vx : vx + vw / 2 + 4, cy2 = port ? Math.max(yy + 8, vy + 120) : vy + 16; T(c, "🎯 Vzor stránky:", cx2 + 12, cy2, { s: 12, b: 1, a: "left" });
    CK.forEach(([lb, v], i) => T(c, (v ? "✅ " : "⬜ ") + lb, cx2 + 14, cy2 + 20 + i * 19, { s: 11, a: "left", c: v ? "#15803D" : "#475569" }));
    H.btn(c, m, "reset", [vx + vw - 100, vy + vh - 30, 92, 24], "🔁 Odznova", { s: 10 });
    if (ok && !m.wasOk) H.snd.win(); m.wasOk = ok;
    H.toast(c, W, m, t);
    D.status(c, W, Hh, ok ? "🏆 Stránka zodpovedá vzoru a validátor nehlási žiadnu chybu!" : "🖐️ Ťukni na riadok v editore a vlož pod neň značku z palety. Sleduj, čo urobí prehliadač aj validátor.", ok ? "ok" : "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), lk = (m.links || []).find(l => H.inR(x, y, [l[1], l[2], l[3], l[4]]));
    if (type === "hover" || type === "hit") return !!(u || lk);
    if (type === "down") { H.ac(); m.tap = u ? u[0] : lk ? "lk" : null; return !!m.tap; }
    if (type === "up") { const tp = m.tap; m.tap = null; if (!tp) return true;
      if (tp === "lk") { if (lk) H.say(m, `🔗 Odkaz by otvoril stránku ${lk[0]}`, "ok", t); return true; }
      if (!u || u[0] !== tp) return true; const [k, v] = tp.split(":");
      if (k === "ins") { const before = parse(st.ln).errs.length; if (window.SIMDU.fire(tid, "ins", v) === false) { H.say(m, "Kód je už dlhý – najprv niečo zmaž.", "bad", t); return true; } H.snd.click(); const after = parse(st.ln).errs.length; if (after > before) H.say(m, "⚠️ Pozor – validátor našiel novú chybu!", "bad", t); }
      else if (k === "sel") { window.SIMDU.fire(tid, "sel", v); H.snd.tap(); }
      else if (k === "mv") { window.SIMDU.fire(tid, "mv", v); H.snd.tap(); }
      else if (k === "del") { window.SIMDU.fire(tid, "del", "1"); H.snd.tap(); }
      else if (k === "rd") { window.SIMDU.fire(tid, "rd", "1"); H.snd.tap(); }
      else if (k === "reset") window.SIMDU.fire(tid, "reset", "1");
      return true; }
    if (type === "cancel") { m.tap = null; return true; }
    return type === "move";
  }
  SIMS.h_html = {
    name: "HTML dielňa", ic: "🧑‍💻",
    intro: "Si <b>webový vývojár</b>. Vľavo píšeš <b>HTML kód</b> skladaním značiek z palety, vpravo sa stránka hneď zobrazuje v <b>prehliadači</b>. Postav stránku o psovi Rexovi podľa <b>vzoru</b> – pozor na neuzavreté značky a chýbajúci <b>alt</b>. <b>Validátor</b> ti ukáže chyby a <b>čítačka</b> prezradí, čo počuje nevidiaci.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 640, "👆 Ťukni na riadok kódu (vyberieš ho) a potom na značku v palete – vloží sa pod neho. Šípkami ⬆⬇ riadok presunieš, 🗑 ho zmažeš."); },
    snap(st) { N(st); const P = parse(st.ln), CK = check(st.ln, P), img = P.blocks.find(b => b.k === "img"); return { match: CK.every(x => x[1]), err: P.errs.length, done: CK.filter(x => x[1]).length, rd: !!st.rd, alt: !!(img && img.alt) }; },
    desc: s => `vzor ${s.done}/6, chyby ${s.err}${s.rd ? ", čítačka zapnutá" : ""}`,
    goals: { a: [
      G("Postav stránku <b>presne podľa vzoru</b> – validátor nesmie hlásiť žiadnu chybu.", s => s.match && s.err === 0, "h1 s koncom, odsek s <b>…</b>, obrázok s alt, <ul> s 3 položkami a </ul>, odkaz; zmaž chybné riadky"),
      G("Zapni <b>čítačku</b> a zabezpeč, aby nevidiaci počul, čo je na obrázku (obrázok musí mať <b>alt</b>).", s => s.rd && s.alt, "použi obrázok s alt=\"Pes Rex\" a zapni 🔈 Čítačka"),
      Q("Čo urobí prehliadač, keď zabudneš uzavrieť značku <b>&lt;b&gt;</b>?", ["Všetok text za ňou bude tučný", "Stránka sa vôbec nezobrazí", "Prehliadač ju automaticky zmaže", "Nič, nevadí to"], "neuzavretá značka platí až do konca")] },
    memo: ["Párové značky sa musia <b>uzavrieť</b>: &lt;h1&gt;…&lt;/h1&gt;. Inak sa štýl „rozleje“ po celej stránke.", "&lt;img&gt; nemá koncovú značku, ale potrebuje <b>alt</b> – popis pre nevidiacich a pre vyhľadávače.", "<b>Validátor</b> nájde chyby v kóde skôr, ako ich uvidia návštevníci."],
    vedel: "Oficiálny HTML validátor nájdeš na validator.w3.org – kontrolujú ním stránky aj profesionálni vývojári.",
    an: { w: 800, h: 640, pw: 380, ph: 1440, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Banner štúdio + A/B test (1. ročník 3.4 – reklamné bannery) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T, FONT = H.FONT;
  const HL = { good: ["Jarný výpredaj bicyklov −30 %", 2.0, 1.2, "krátky a jasný"], long: ["Navštívte našu predajňu, kde nájdete široký sortiment bicyklov, prilieb a doplnkov za skvelé ceny počas celej jari", .7, 1, "dlhý"], bait: ["NEUVERITEĽNÉ!!! TOTO MUSÍŠ VIDIEŤ 😱", 1.6, .3, "clickbait"] };
  const IMG = { bike: ["🚲", 1.5, 1.1, "bicykel"], cat: ["🐱", .9, .6, "mačka"], none: ["", 1, 1, "bez obrázka"] };
  const CTA = { buy: ["Kúpiť so zľavou", 1.4, 1.2], here: ["Klikni sem!!!", 1.0, .7], next: ["Ďalej", .8, 1] };
  const COL = { white: "#FFFFFF", yellow: "#FDE047", orange: "#F97316", red: "#DC2626", blue: "#1D4ED8", green: "#16A34A", navy: "#0F172A", gray: "#D1D5DB" };
  const ANI = { none: ["žiadna", 1], soft: ["jemný pulz tlačidla", 1.2], blink: ["blikanie", .8] };
  const A0 = { hl: "long", img: "bike", cta: "next", bg: "white", bt: "gray", ani: "none", pos: { h: [150, 70], i: [150, 150], c: [150, 216] } };
  const init = () => ({ b: { hl: "good", img: "none", cta: "here", bg: "white", bt: "gray", ani: "blink", pos: { h: [150, 54], i: [150, 132], c: [150, 212] } }, res: null, mode: "edit", runs: 0 });
  const N = st => H.norm(st, "b", init);
  const lum = hex => { const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(u => u <= .03928 ? u / 12.92 : Math.pow((u + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const txtOn = bg => lum(bg) > .35 ? "#0F172A" : "#FFFFFF";
  function boxes(v) { const p = v.pos; return { h: [p.h[0] - 135, p.h[1] - (v.hl === "long" ? 34 : 22), 270, v.hl === "long" ? 68 : 44], i: v.img === "none" ? null : [p.i[0] - 38, p.i[1] - 34, 76, 68], c: [p.c[0] - 78, p.c[1] - 19, 156, 38] }; }
  const ov = (a, b) => a && b && !(a[0] + a[2] < b[0] + 4 || b[0] + b[2] < a[0] + 4 || a[1] + a[3] < b[1] + 4 || b[1] + b[3] < a[1] + 4);
  const out = r => r && (r[0] < 0 || r[1] < 0 || r[0] + r[2] > 300 || r[1] + r[3] > 250);
  function model(v) {
    const B = boxes(v), cr = ratio(COL[v.bt], COL[v.bg]), bad = ov(B.h, B.i) || ov(B.h, B.c) || ov(B.i, B.c) || out(B.h) || out(B.c) || out(B.i);
    const ctr = .8 * HL[v.hl][1] * IMG[v.img][1] * CTA[v.cta][1] * (cr >= 3 ? 1.3 : cr >= 1.8 ? 1 : .7) * ANI[v.ani][1] * (bad ? .6 : 1);
    const conv = 8 * HL[v.hl][2] * IMG[v.img][2] * CTA[v.cta][2];
    const why = []; if (v.hl === "long") why.push("nadpis je dlhý – nikto ho nedočíta"); if (v.hl === "bait") why.push("clickbait – ľudia kliknú, ale nekúpia"); if (v.img === "cat") why.push("mačka nesúvisí s bicyklami"); if (v.img === "none") why.push("chýba obrázok produktu");
    if (cr < 3) why.push(`tlačidlo málo vynikne (kontrast ${cr.toFixed(1)} : 1)`); if (v.ani === "blink") why.push("blikanie ľudí otravuje"); if (v.cta === "next") why.push("„Ďalej“ nehovorí, čo sa stane"); if (v.cta === "here") why.push("„Klikni sem!!!“ pôsobí lacno"); if (bad) why.push("prvky sa prekrývajú alebo trčia von");
    return { ctr, conv, cr, bad, why };
  }
  function act(st, a, v) {
    N(st);
    if (a === "set") { const [k, x] = v.split(":"); const ok = { hl: HL, img: IMG, cta: CTA, bg: COL, bt: COL, ani: ANI }[k]; if (!ok || !(x in ok)) return false; st.b[k] = x; return "save"; }
    if (a === "pos") { const [k, x, y] = v.split(":"); if (!["h", "i", "c"].includes(k)) return false; st.b.pos[k] = [+x, +y]; return "save"; }
    if (a === "mode") { st.mode = v === "test" ? "test" : "edit"; return "save"; }
    if (a === "res") { const r = v.split(",").map(Number); st.res = { av: r[0], ac: r[1], ap: r[2], bv: r[3], bc: r[4], bp: r[5], hl: st.b.hl }; return true; }
    if (a === "reset") { H.reset(st, init); return true; }
    return false;
  }
  function drawBanner(c, v, x, y, s, t, m, edit) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const blink = v.ani === "blink" && Math.floor(t * 3) % 2; c.fillStyle = COL[v.bg]; c.fillRect(0, 0, 300, 250); if (blink) { c.fillStyle = "rgba(220,38,38,.45)"; c.fillRect(0, 0, 300, 250); }
    c.strokeStyle = "#CBD5E1"; c.lineWidth = 1; c.strokeRect(0, 0, 300, 250);
    const B = boxes(v), tc = txtOn(COL[v.bg]), drag = edit && m.drag;
    const P = k => drag && drag.k === k ? [drag.x, drag.y] : v.pos[k];
    // obrázok
    if (v.img !== "none") { const [ix, iy] = P("i"); D.box(c, ix - 38, iy - 34, 76, 68, 12, v.img === "bike" ? "#E0F2FE" : "#FCE7F3"); D.e(c, IMG[v.img][0], ix, iy + 2, 46); }
    // nadpis
    const [hx, hy] = P("h"), lines = H.wrap(c, HL[v.hl][0], 262, v.hl === "long" ? 11 : 19, 1); c.font = `700 ${v.hl === "long" ? 11 : 19}px ${FONT}`;
    lines.slice(0, 5).forEach((l, i) => T(c, l, hx, hy - (lines.length - 1) * (v.hl === "long" ? 6.5 : 11) + i * (v.hl === "long" ? 13 : 22), { s: v.hl === "long" ? 11 : 19, b: 1, c: tc }));
    // tlačidlo
    const [cx, cy] = P("c"), pul = v.ani === "soft" ? 1 + .05 * Math.sin(t * 5) : 1; c.save(); c.translate(cx, cy); c.scale(pul, pul); D.box(c, -78, -19, 156, 38, 19, COL[v.bt]); T(c, CTA[v.cta][0], 0, 0, { s: 14, b: 1, c: txtOn(COL[v.bt]) }); c.restore();
    T(c, "Cyklo Kraska", 296, 244, { s: 8, a: "right", c: tc, al: .6 }); T(c, "Reklama ⓘ", 4, 8, { s: 7.5, a: "left", c: tc, al: .5 });
    if (edit) { [["h", B.h], ["i", B.i], ["c", B.c]].forEach(([k, r]) => { if (!r) return; const on = drag && drag.k === k; c.strokeStyle = on ? "#7C3AED" : "rgba(124,58,237,.35)"; c.setLineDash(on ? [] : [4, 3]); c.lineWidth = 1.2; c.strokeRect(r[0], r[1], r[2], r[3]); c.setLineDash([]); }); }
    c.restore();
  }
  const LAY = { l: { W: 800, H: 640, ban: [24, 64, 1.2], ctl: [412, 12, 376, 588] }, p: { W: 380, H: 1010, ban: [25, 70, 1.1], ctl: [12, 356, 356, 620] } };
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = [];
    D.bg(c, W, Hh, "#FFF7ED", "#FAFAFA");
    H.btn(c, m, "mode:edit", [12, 12, port ? 172 : 180, 32], "✏️ Návrh bannera B", { on: st.mode === "edit", col: "#EA580C", s: 12 });
    H.btn(c, m, "mode:test", [port ? 192 : 200, 12, port ? 176 : 196, 32], "📊 A/B test na webe", { on: st.mode === "test", col: "#EA580C", s: 12 });
    if (st.mode === "edit") editMode(c, L, st, m, t, port, W, Hh); else testMode(c, L, st, m, t, port, W, Hh);
    H.toast(c, W, m, t);
  }
  function chips(c, m, key, x, y, w, opts, sel, h) { const bw = (w - (opts.length - 1) * 6) / opts.length; opts.forEach(([k, lb], i) => H.btn(c, m, "set:" + key + ":" + k, [x + i * (bw + 6), y, bw, h || 26], lb, { on: sel === k, col: "#EA580C", s: 10.5 })); }
  function editMode(c, L, st, m, t, port, W, Hh) {
    const v = st.b, [bx, by, bs] = L.ban, M = model(v); m.ban = [bx, by, bs];
    T(c, "Banner B (300 × 250) – prvky ťahaj", bx, by - 8, { s: 11, b: 1, a: "left", c: "#9A3412" });
    c.save(); c.shadowColor = "rgba(0,0,0,.18)"; c.shadowBlur = 14; c.fillStyle = "#fff"; c.fillRect(bx, by, 300 * bs, 250 * bs); c.restore(); drawBanner(c, v, bx, by, bs, t, m, true);
    if (!port) { const ry = by + 250 * bs + 16; D.box(c, bx, ry, 300 * bs, 590 - ry, 12, "#fff", "#FED7AA", 1.2); T(c, "🔮 Odhad pred testom", bx + 12, ry + 16, { s: 12, b: 1, a: "left", c: "#9A3412" });
      T(c, `CTR ≈ ${M.ctr.toFixed(1).replace(".", ",")} %   ·   z kliknutí nakúpi ≈ ${M.conv.toFixed(0)} %`, bx + 12, ry + 36, { s: 11.5, a: "left", c: "#334155" });
      M.why.slice(0, 4).forEach((w, i) => T(c, "• " + w, bx + 12, ry + 56 + i * 16, { s: 10.5, a: "left", c: "#B45309" })); if (!M.why.length) T(c, "👍 Banner vyzerá výborne – otestuj ho!", bx + 12, ry + 56, { s: 11, b: 1, a: "left", c: "#15803D" }); }
    const [cx, cy, cw] = L.ctl; let y = port ? cy : cy + 48; D.box(c, cx, y - 6, cw, port ? 600 : 552 - (y - cy) + 40, 14, "#fff", "#FED7AA", 1.2); y += 8;
    const sec = s => { T(c, s, cx + 12, y + 6, { s: 11.5, b: 1, a: "left", c: "#334155" }); y += 16; };
    sec("📰 Nadpis"); Object.keys(HL).forEach(k => { H.btn(c, m, "set:hl:" + k, [cx + 12, y, cw - 24, 24], HL[k][0].length > 46 ? HL[k][0].slice(0, 44) + "…" : HL[k][0], { on: v.hl === k, col: "#EA580C", s: 10 }); y += 29; });
    sec("🖼️ Obrázok"); chips(c, m, "img", cx + 12, y, cw - 24, Object.keys(IMG).map(k => [k, (IMG[k][0] || "✖") + " " + IMG[k][3]]), v.img); y += 34;
    sec("🔘 Text tlačidla"); chips(c, m, "cta", cx + 12, y, cw - 24, Object.keys(CTA).map(k => [k, CTA[k][0]]), v.cta); y += 34;
    const sw = (key, label) => { sec(label); const ks = Object.keys(COL), s = Math.min(30, (cw - 24 - (ks.length - 1) * 6) / ks.length); ks.forEach((k, i) => { const x = cx + 12 + i * (s + 6), on = v[key] === k; D.box(c, x, y, s, s, 8, COL[k], on ? "#0F172A" : "#CBD5E1", on ? 3 : 1); m.ui.push(["set:" + key + ":" + k, x, y, s, s]); }); y += s + 8; };
    sw("bg", "🎨 Pozadie bannera"); sw("bt", "🎨 Farba tlačidla");
    T(c, `kontrast tlačidla: ${M.cr.toFixed(1).replace(".", ",")} : 1 ${M.cr >= 3 ? "✅" : "⚠️"}`, cx + 12, y + 2, { s: 10.5, a: "left", c: M.cr >= 3 ? "#15803D" : "#B45309" }); y += 16;
    sec("✨ Animácia"); chips(c, m, "ani", cx + 12, y, cw - 24, Object.keys(ANI).map(k => [k, ANI[k][0]]), v.ani); y += 38;
    if (port) { D.box(c, cx + 12, y, cw - 24, 120, 10, "#FFF7ED"); T(c, `🔮 Odhad: CTR ≈ ${M.ctr.toFixed(1).replace(".", ",")} %, nákup ≈ ${M.conv.toFixed(0)} % klikov`, cx + 22, y + 16, { s: 11, b: 1, a: "left", c: "#9A3412" }); M.why.slice(0, 5).forEach((w, i) => T(c, "• " + w, cx + 22, y + 36 + i * 15, { s: 10, a: "left", c: "#B45309" })); y += 128; }
    H.btn(c, m, "go", [cx + 12, y, cw - 24, 40], "🚀 Otestovať na webe (A/B test)", { on: true, col: "#16A34A", s: 13 });
    D.status(c, W, Hh, "🖐️ Ťahaj nadpis, obrázok a tlačidlo po banneri, vyber texty a farby. Potom spusti A/B test.", "");
  }
  function testMode(c, L, st, m, t, port, W, Hh) {
    const run = m.run, MA = model(A0), MB = model(st.b);
    const pw = port ? 356 : 776, px = 12, py = 56; D.box(c, px, py, pw, port ? 560 : 330, 12, "#fff", "#E2E8F0", 1.2);
    D.box(c, px, py, pw, 28, 12, "#F1F5F9"); c.fillStyle = "#F1F5F9"; c.fillRect(px, py + 16, pw, 12); T(c, "🌐 cyklo-novinky.sk – článok o jarných výletoch", px + 12, py + 14, { s: 10.5, a: "left", c: "#475569" });
    const s = port ? .62 : .78, ax = port ? px + 14 : px + 40, ay = py + 60, bxx = port ? px + 14 : px + pw - 40 - 300 * s, byy = port ? ay + 250 * s + 70 : ay;
    [[A0, ax, ay, "A – pôvodný banner klienta"], [st.b, bxx, byy, "B – tvoj banner"]].forEach(([v, x, y, lb], i) => { T(c, lb, x, y - 12, { s: 11, b: 1, a: "left", c: i ? "#EA580C" : "#475569" }); drawBanner(c, v, x, y, s, t, m, false); });
    if (!port) { c.fillStyle = "#E2E8F0"; for (let i = 0; i < 9; i++) c.fillRect(px + 40 + 300 * s + 30, ay + 10 + i * 20, pw - 2 * (40 + 300 * s + 30), 8); }
    // návštevníci
    const VIS = 5000, dur = 6, prog = run ? Math.min(1, (t - run.t0) / dur) : st.res ? 1 : 0, R = run ? run.r : st.res ? [st.res.av, st.res.ac, st.res.ap, st.res.bv, st.res.bc, st.res.bp] : null;
    if (run && prog < 1) { for (let k = 0; k < 26; k++) { const ph = ((t - run.t0) * .7 + k / 26) % 1, side = k % 2, x0 = side ? bxx + 150 * s : ax + 150 * s, y0 = (side ? byy : ay) + 250 * s + 30 - ph * 60;
        const clicked = (k * 7919 % 100) < (side ? MB.ctr * 6 : MA.ctr * 6); c.globalAlpha = 1 - ph; D.e(c, clicked && ph > .6 ? "👆" : "🙂", x0 + (k % 5 - 2) * 26 * s, y0, 14); c.globalAlpha = 1; } }
    const cur = R ? R.map((v, i) => Math.round(v * prog)) : [0, 0, 0, 0, 0, 0];
    const sx = port ? px + 10 : px + 10, sy = port ? py + 580 : py + 342, sw = port ? 336 : 776;
    D.box(c, sx - 10, sy, sw + 20 - (port ? 0 : 0), port ? 330 : 216, 12, "#fff", "#E2E8F0", 1.2);
    T(c, "📈 Výsledky kampane (každý banner 5 000 zobrazení)", sx + 4, sy + 18, { s: 12.5, b: 1, a: "left" });
    const rows = [["A", cur[0], cur[1], cur[2], "#64748B"], ["B", cur[3], cur[4], cur[5], "#EA580C"]], tw = port ? 330 : 380;
    T(c, "zobrazenia", sx + 70, sy + 42, { s: 10, b: 1, c: "#64748B" }); T(c, "kliknutia", sx + 160, sy + 42, { s: 10, b: 1, c: "#64748B" }); T(c, "CTR", sx + 240, sy + 42, { s: 10, b: 1, c: "#64748B" }); T(c, "nákupy", sx + 305, sy + 42, { s: 10, b: 1, c: "#64748B" });
    rows.forEach(([n, v, cl, p, col], i) => { const y = sy + 64 + i * 26; D.box(c, sx + 4, y - 11, 22, 22, 6, col); T(c, n, sx + 15, y, { s: 12, b: 1, c: "#fff" }); T(c, String(v), sx + 70, y, { s: 12 }); T(c, String(cl), sx + 160, y, { s: 12, b: 1 }); T(c, v ? (cl / v * 100).toFixed(2).replace(".", ",") + " %" : "–", sx + 240, y, { s: 12, b: 1, c: col }); T(c, String(p), sx + 305, y, { s: 12, b: 1 }); });
    // grafy
    const gx = port ? sx + 4 : sx + tw + 30, gy = port ? sy + 128 : sy + 36, gw = port ? 320 : sw - tw - 40;
    [["CTR %", cur[0] ? cur[1] / cur[0] * 100 : 0, cur[3] ? cur[4] / cur[3] * 100 : 0, 6], ["nákupy", cur[2], cur[5], Math.max(10, R ? Math.max(R[2], R[5]) : 10)]].forEach(([lb, a, b, mx], j) => { const y = gy + j * 76; T(c, lb, gx, y + 6, { s: 10.5, b: 1, a: "left", c: "#334155" });
      [[a, "#94A3B8", "A"], [b, "#EA580C", "B"]].forEach(([val, col, n], k) => { const yy = y + 18 + k * 24; T(c, n, gx, yy + 8, { s: 10.5, b: 1, a: "left" }); D.box(c, gx + 16, yy, gw - 70, 16, 6, "#F1F5F9"); D.box(c, gx + 16, yy, Math.max(2, (gw - 70) * Math.min(1, val / mx)), 16, 6, col); T(c, j ? String(Math.round(val)) : val.toFixed(2).replace(".", ",") + " %", gx + gw - 48, yy + 8, { s: 10.5, b: 1, a: "left" }); }); });
    if (R && prog >= 1) { const win = R[5] > R[2] ? "B" : R[5] < R[2] ? "A" : "nikto"; D.box(c, sx + 4, sy + (port ? 290 : 120), tw - 10, 30, 10, win === "B" ? "#DCFCE7" : "#FEF3C7"); T(c, win === "B" ? `🏆 Vyhral tvoj banner B – ${R[5]} nákupov oproti ${R[2]}` : win === "A" ? "😬 Pôvodný banner A predal viac. Skús B vylepšiť." : "🤝 Remíza v nákupoch", sx + 14, sy + (port ? 305 : 135), { s: 11.5, b: 1, a: "left", c: win === "B" ? "#15803D" : "#92400E" }); }
    if (R && prog >= 1 && st.res && st.res.hl === "bait" && R[4] > R[1] * 2) T(c, "🤔 Veľa klikov, ale málo nákupov – clickbait sklame.", sx + 14, sy + (port ? 336 : 168), { s: 11, b: 1, a: "left", c: "#B91C1C" });
    H.btn(c, m, "go", [port ? sx + 4 : sx + 4, sy + (port ? 250 : 180), port ? 200 : 220, 30], run && prog < 1 ? "⏳ Kampaň beží…" : "🚀 Spustiť kampaň znova", { on: true, col: "#16A34A", en: !(run && prog < 1), s: 11.5 });
    if (run && prog >= 1 && !run.saved) { run.saved = 1; window.SIMDU.fire(m.tid, "res", run.r.join(",")); (run.r[5] > run.r[2] ? H.snd.win : H.snd.ok)(); }
    D.status(c, W, Hh, run && prog < 1 ? "👀 Návštevníci si čítajú stránku… niektorí kliknú na banner a niektorí nakúpia." : R ? "📊 CTR = kliknutia ÷ zobrazenia. Dôležité sú však aj nákupy!" : "🚀 Spusti kampaň – každý banner uvidí 5 000 ľudí.", "");
  }
  function runSim(st, t) { let seed = Math.floor(t * 1000) % 2147483646 + 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const sim = M => { let c = 0, p = 0; for (let i = 0; i < 5000; i++) if (rnd() * 100 < M.ctr) { c++; if (rnd() * 100 < M.conv) p++; } return [5000, c, p]; };
    return sim(model(A0)).concat(sim(model(st.b))); }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), inBan = () => { if (st.mode !== "edit" || !m.ban) return null; const [bx, by, bs] = m.ban, lx = (x - bx) / bs, ly = (y - by) / bs, B = boxes(st.b); const k = ["c", "i", "h"].find(k => B[k] && H.inR(lx, ly, B[k], 4)); return k ? [k, lx, ly] : null; };
    if (type === "hover" || type === "hit") return !!(u || inBan());
    if (type === "down") { H.ac(); const b = inBan(); if (b) { const p = st.b.pos[b[0]]; m.drag = { k: b[0], ox: b[1] - p[0], oy: b[2] - p[1], x: p[0], y: p[1] }; return true; } if (u) { m.tap = u[0]; return true; } return false; }
    if (type === "move") { if (m.drag) { const [bx, by, bs] = m.ban; m.drag.x = Math.round(Math.max(10, Math.min(290, (x - bx) / bs - m.drag.ox))); m.drag.y = Math.round(Math.max(10, Math.min(240, (y - by) / bs - m.drag.oy))); if (Math.abs(m.drag.x - 150) < 6) m.drag.x = 150; } return true; }
    if (type === "up" || type === "cancel") {
      if (m.drag) { const d = m.drag; m.drag = null; if (type === "up") { window.SIMDU.fire(tid, "pos", `${d.k}:${d.x}:${d.y}`); H.snd.tap(); } return true; }
      const tp = m.tap; m.tap = null; if (type !== "up" || !u || u[0] !== tp) return true; const [k, a, b] = tp.split(":");
      if (k === "mode") { window.SIMDU.fire(tid, "mode", a); H.snd.tap(); }
      else if (k === "set") { window.SIMDU.fire(tid, "set", a + ":" + b); H.snd.tap(); }
      else if (k === "go") { if (st.mode !== "test") window.SIMDU.fire(tid, "mode", "test"); m.run = { t0: t, r: runSim(st, t) }; H.snd.click(); }
      return true; }
    return false;
  }
  SIMS.h_banner = {
    name: "Banner štúdio + A/B test", ic: "📢",
    intro: "Predajňa <b>Cyklo Kraska</b> má slabý reklamný banner (A). Navrhni lepší banner <b>B</b> – ťahaj nadpis, obrázok a tlačidlo, vyber texty, farby a animáciu. Potom ich porovnaj v <b>A/B teste</b>: každý banner uvidí 5 000 ľudí a uvidíš, koľko z nich <b>klikne (CTR)</b> a koľko naozaj <b>nakúpi</b>.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 640, "🖐️ Prvky v banneri ťaháš myšou alebo prstom. Prepínaj medzi ✏️ Návrhom a 📊 Testom."); },
    snap(st) { N(st); const r = st.res; if (!r) return null; return { actr: Math.round(r.ac / r.av * 10000) / 100, bctr: Math.round(r.bc / r.bv * 10000) / 100, ap: r.ap, bp: r.bp, ac: r.ac, bc: r.bc, hl: r.hl }; },
    need: "Najprv spusti A/B test.",
    desc: s => `A: CTR ${String(s.actr).replace(".", ",")} %, ${s.ap} nákupov · B: CTR ${String(s.bctr).replace(".", ",")} %, ${s.bp} nákupov`,
    goals: { a: [
      G("Navrhni banner B, ktorý v teste dosiahne <b>CTR aspoň 3 %</b> a <b>predá viac</b> ako banner A.", s => s.bctr >= 3 && s.bp > s.ap, "krátky nadpis, obrázok bicykla, „Kúpiť so zľavou“, kontrastné tlačidlo, jemný pulz, nič sa neprekrýva"),
      G("Vyskúšaj <b>clickbaitový</b> nadpis: zapíš test, v ktorom má B aspoň <b>3× viac klikov</b> ako A – a všimni si nákupy.", s => s.hl === "bait" && s.bc >= s.ac * 3, "nadpis NEUVERITEĽNÉ!!! + ostatné dobré voľby, spusti test"),
      Q("Čo znamená <b>CTR</b> reklamy?", ["Percento ľudí, ktorí reklamu videli a klikli na ňu", "Počet nákupov za deň", "Cena reklamy", "Počet farieb v banneri"], "Click-Through Rate = kliknutia ÷ zobrazenia")] },
    memo: ["Dobrý banner: <b>krátky nadpis</b>, obrázok produktu, výrazné tlačidlo s jasnou výzvou (<b>CTA</b>).", "<b>CTR</b> = kliknutia ÷ zobrazenia · 100 %. Bežné CTR bannerov je pod 1 %!", "<b>A/B test</b> porovná dve verzie na skutočných ľuďoch. Clickbait zvýši kliky, ale nie nákupy."],
    vedel: "Veľké e-shopy robia naraz stovky A/B testov – menia farbu tlačidla aj jediné slovo v nadpise.",
    an: { w: 800, h: 640, pw: 380, ph: 1010, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Krimpovanie RJ-45 (2. ročník 5.2 – káble UTP, RJ-45) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const W8 = { wo: ["#FFFFFF", "#F97316", "oranžovobiely"], o: ["#F97316", null, "oranžový"], wg: ["#FFFFFF", "#16A34A", "zelenobiely"], g: ["#16A34A", null, "zelený"], wb: ["#FFFFFF", "#2563EB", "modrobiely"], b: ["#2563EB", null, "modrý"], wbr: ["#FFFFFF", "#92400E", "hnedobiely"], br: ["#92400E", null, "hnedý"] };
  const STD = { B: ["wo", "o", "wg", "b", "wb", "g", "wbr", "br"], A: ["wg", "g", "wo", "b", "wb", "o", "wbr", "br"] };
  const START = ["b", "wbr", "o", "wg", "br", "wo", "g", "wb"];
  const MM = 2.4, JTOP = 118;   // px na mm, koniec kábla
  const init = () => ({ step: 0, strip: 0, ord: [null, null, null, null, null, null, null, null], cut: 0, conn: 0, crimp: 0, end2: "B", test: "", runs: 0 });
  const N = st => H.norm(st, "ord", init);
  function result(st) { if (st.cut < 11) return "short"; const map = st.ord.map(w => STD[st.end2].indexOf(w)); if (map.every((p, i) => p === i)) return "ok"; const cross = [2, 5, 0, 3, 4, 1, 6, 7]; if (map.every((p, i) => p === cross[i])) return "cross"; return "bad"; }
  function act(st, a, v) {
    N(st);
    if (a === "strip") { if (st.step !== 0) return false; const mm = +v; st.strip = Math.round(mm); if (mm >= 20 && mm <= 40) st.step = 1; return "save"; }
    if (a === "place") { if (st.step !== 1) return false; const [w, i] = v.split(":"), k = +i; if (!W8[w] || k < 0 || k > 7) return false; const from = st.ord.indexOf(w); const other = st.ord[k]; if (from >= 0) st.ord[from] = other || null; st.ord[k] = w; return "save"; }
    if (a === "unplace") { if (st.step !== 1) return false; const k = st.ord.indexOf(v); if (k < 0) return false; st.ord[k] = null; return "save"; }
    if (a === "next") { if (st.step !== 1 || st.ord.some(x => !x)) return false; st.step = 2; return "save"; }
    if (a === "cut") { if (st.step !== 2) return false; st.cut = Math.round(+v); st.step = 3; return "save"; }
    if (a === "conn") { if (st.step !== 3) return false; st.conn = 1; st.step = 4; return "save"; }
    if (a === "crimp") { if (st.step !== 4) return false; st.crimp = 1; st.step = 5; st.test = result(st); return true; }
    if (a === "end2") { if (!STD[v]) return false; st.end2 = v; if (st.step === 5) st.test = result(st); return "save"; }
    if (a === "reset") { const e = st.end2; H.reset(st, init); st.end2 = e; return true; }
    return false;
  }
  function wire(c, x1, y1, x2, y2, w, wd, ang) {   // vodič (krivka)
    const [base, stripe] = W8[w]; c.lineCap = "round"; c.lineWidth = wd; c.strokeStyle = "#1F2937"; c.beginPath(); c.moveTo(x1, y1); c.bezierCurveTo(x1, (y1 + y2) / 2, x2, (y1 + y2) / 2, x2, y2); c.stroke();
    c.lineWidth = wd - 2; c.strokeStyle = base; c.stroke(); if (stripe) { c.setLineDash([5, 5]); c.lineDashOffset = ang || 0; c.strokeStyle = stripe; c.lineWidth = wd - 3; c.stroke(); c.setLineDash([]); } c.lineCap = "butt";
  }
  function stick(c, x, y, w, len, wd) { const [base, stripe] = W8[w]; D.box(c, x - wd / 2, y, wd, len, wd / 2, base, "#1F2937", 1.2); if (stripe) { c.save(); D.rr(c, x - wd / 2, y, wd, len, wd / 2); c.clip(); c.fillStyle = stripe; for (let i = -1; i < len / 8 + 1; i++) { c.beginPath(); c.moveTo(x - wd / 2, y + i * 8); c.lineTo(x + wd / 2, y + i * 8 - 4); c.lineTo(x + wd / 2, y + i * 8); c.lineTo(x - wd / 2, y + i * 8 + 4); c.fill(); } c.restore(); } }
  const LAY = { l: { W: 800, H: 600, sc: [12, 52, 1.05], pn: [400, 52, 388, 508] }, p: { W: 380, H: 1060, sc: [11, 52, .99], pn: [12, 448, 356, 572] } };
  const slotX = i => 96 + i * 24, SLOTY = 54;
  const STEPS = ["Odizoluj", "Zoraď", "Skráť", "Konektor", "Krimpuj", "Test"];
  function scene(c, st, m, t) {
    // pracovná doska
    D.box(c, 0, 0, 360, 380, 16, "#E7D2B5", "#C8A97E", 1.5); c.save(); D.rr(c, 0, 0, 360, 380, 16); c.clip(); scene2(c, st, m, t); c.restore(); }
  function scene2(c, st, m, t) { c.fillStyle = "rgba(120,80,40,.08)"; for (let i = 0; i < 12; i++) c.fillRect(0, 20 + i * 32, 360, 2);
    // pravítko
    D.box(c, 322, 40, 26, 300, 4, "#FEF3C7", "#D97706", 1); for (let mm = 0; mm <= 50; mm += 5) { const y = JTOP + mm * MM; if (y > 338) break; c.fillStyle = "#92400E"; c.fillRect(322, y, mm % 10 ? 6 : 11, 1); if (mm % 10 === 0) T(c, mm + "", 340, y, { s: 8, b: 1, c: "#92400E" }); } T(c, "mm", 335, 32, { s: 8, b: 1, c: "#92400E" });
    const strip = m.sdrag != null ? m.sdrag : st.strip, jy = JTOP + strip * MM;   // kde začína plášť
    // plášť
    const jg = c.createLinearGradient(160, 0, 200, 0); jg.addColorStop(0, "#9CA3AF"); jg.addColorStop(.5, "#E5E7EB"); jg.addColorStop(1, "#9CA3AF");
    c.fillStyle = jg; c.fillRect(160, st.step === 0 ? jy : JTOP + st.strip * MM, 40, 380); T(c, "UTP Cat 6", 180, 352, { s: 9, b: 1, c: "#4B5563" });
    const jt = JTOP + st.strip * MM;
    if (st.step === 0) {
      if (strip > 0) { const pairs = [["wo", "o"], ["wg", "g"], ["wb", "b"], ["wbr", "br"]]; pairs.forEach((p, k) => { for (let s = 0; s < 2; s++) { c.strokeStyle = W8[p[s]][0]; c.lineWidth = 4; c.beginPath(); for (let y = JTOP; y <= jy; y += 2) { const x = 166 + k * 9 + Math.sin((y + s * 6) * .5) * 2.5; y === JTOP ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } }); }
      else { c.fillStyle = jg; c.fillRect(160, JTOP, 40, 4); }
      // odizolovač
      const ty = m.sdrag != null ? jy : JTOP + 6; D.box(c, 120, ty - 10, 120, 20, 8, "#DC2626", "#7F1D1D", 1.5); T(c, "✂ odizolovač", 180, ty, { s: 10, b: 1, c: "#fff" });
      if (m.sdrag == null && !st.strip) { const a = .5 + .5 * Math.sin(t * 4); T(c, "⬇ ťahaj nadol", 240 + 20, ty + 24, { s: 11, b: 1, c: `rgba(127,29,29,${a})` }); }
      if (m.sdrag != null) { D.box(c, 214, jy - 26, 62, 20, 6, "#0F172A"); T(c, Math.round(strip) + " mm", 245, jy - 16, { s: 11, b: 1, c: "#fff" }); }
      m.tool = [120, ty - 14, 120, 28];
      return;
    }
    // rozpletené vodiče
    const cutY = st.step >= 3 ? jt - st.cut * MM : null, cutDrag = st.step === 2 ? (m.cdrag != null ? m.cdrag : jt - 14 * MM) : null;
    if (st.step === 1) {
      st.ord.forEach((w, i) => { if (!w || (m.drag && m.drag.w === w)) return; wire(c, 166 + START.indexOf(w) * 4, jt, slotX(i), SLOTY + 60, w, 7); stick(c, slotX(i), SLOTY, w, 62, 9); });
      for (let i = 0; i < 8; i++) { D.box(c, slotX(i) - 10, SLOTY - 26, 20, 20, 5, "#0F172A"); T(c, String(i + 1), slotX(i), SLOTY - 16, { s: 10, b: 1, c: "#fff" }); if (!st.ord[i]) { c.setLineDash([3, 3]); c.strokeStyle = "#78716C"; c.strokeRect(slotX(i) - 6, SLOTY, 12, 62); c.setLineDash([]); } }
      T(c, "pin 1 … pin 8 (pohľad zhora, západka dole)", 180, 30, { s: 9.5, b: 1, c: "#57534E" });
      const free = START.filter(w => !st.ord.includes(w)); m.free = [];
      free.forEach((w, k) => { if (m.drag && m.drag.w === w) return; const x = 40 + k * 34 + (8 - free.length) * 17, y = 230; wire(c, 166 + START.indexOf(w) * 4, jt, x, y, w, 7); stick(c, x, y, w, 70, 11); m.free.push([w, x - 12, y, 24, 72]); });
      if (m.drag) { stick(c, m.drag.x, m.drag.y - 30, m.drag.w, 70, 12); const i = m.drag.slot; if (i != null) { c.strokeStyle = "#16A34A"; c.lineWidth = 2.5; c.strokeRect(slotX(i) - 9, SLOTY - 2, 18, 66); } }
      return;
    }
    // kroky 2 – 5: vodiče rovno vedľa seba
    const top = st.step >= 3 ? cutY : SLOTY - 20;
    st.ord.forEach((w, i) => { const x = 168 + i * 3.4 - 12 + i * 0; wire(c, 166 + START.indexOf(w) * 4, jt, 162 + i * 5.2, jt - 26, w, 5); stick(c, 162 + i * 5.2, top, w, jt - 26 - top + 2, 5.2); });
    if (st.step === 2) { const y = cutDrag; c.setLineDash([6, 4]); c.strokeStyle = "#DC2626"; c.lineWidth = 2; c.beginPath(); c.moveTo(100, y); c.lineTo(260, y); c.stroke(); c.setLineDash([]); D.e(c, "✂️", 92, y, 22); const mm = (jt - y) / MM;
      D.box(c, 214, y - 26, 66, 20, 6, mm >= 12 && mm <= 14 ? "#15803D" : "#0F172A"); T(c, mm.toFixed(0) + " mm", 247, y - 16, { s: 11, b: 1, c: "#fff" }); m.cutL = [80, y - 16, 200, 32]; c.globalAlpha = .25; c.fillStyle = "#DC2626"; c.fillRect(150, top, 60, y - top); c.globalAlpha = 1; }
    // konektor
    if (st.step >= 3) {
      const cy = st.conn ? cutY - 12 : (m.kdrag != null ? m.kdrag : 34), cx = 178;
      c.save(); c.globalAlpha = .55; D.box(c, cx - 30, cy - 10, 60, 92, 6, "#E0F2FE", "#7DD3FC", 1.5); c.globalAlpha = 1; c.restore();
      for (let i = 0; i < 8; i++) { const pressed = st.crimp ? 1 : m.press ? Math.min(1, (t - m.press) / 1) : 0; D.box(c, cx - 25 + i * 6.4, cy - 10 + 4 * (1 - pressed), 4, 10, 1, "#D4A017"); }
      D.box(c, cx - 20, cy + 82, 40, 16, 3, "rgba(224,242,254,.6)", "#7DD3FC", 1); T(c, "RJ-45", cx, cy + 60, { s: 9, b: 1, c: "#0369A1" });
      if (!st.conn) { m.kRect = [cx - 34, cy - 14, 68, 100]; const a = .5 + .5 * Math.sin(t * 4); if (m.kdrag == null) T(c, "⬇ nasuň konektor", cx + 82, cy + 30, { s: 11, b: 1, c: `rgba(3,105,161,${a})` }); }
      if (st.conn && st.cut < 11) T(c, "⚠ vodiče nedosiahnu kontakty!", 180, cutY - 30, { s: 10.5, b: 1, c: "#B91C1C" });
      if (st.conn && st.cut > 16) T(c, "⚠ plášť nie je v konektore", 180, jt + 14, { s: 10.5, b: 1, c: "#B45309" });
      if (st.step === 4) { const p = m.press ? Math.min(1, (t - m.press) / 1) : 0; D.box(c, 40, 300, 280, 44, 12, "#1F2937"); D.box(c, 44, 304, 272 * p, 36, 10, "#F59E0B"); T(c, p ? "Krimpujem… drž!" : "🔧 Podrž tu kliešte (1 s)", 180, 322, { s: 13, b: 1, c: "#fff" }); m.crimpBtn = [40, 300, 280, 44];
        if (p >= 1 && !m.crimpDone) { m.crimpDone = 1; window.SIMDU.fire(m.tid, "crimp", "1"); H.snd.click(); H.tone(300, .25, .05, .06, "square"); m.ttest = t; } }
    }
  }
  function tester(c, x, y, w, st, m, t) {
    D.box(c, x, y, w, 150, 14, "#111827"); T(c, "🔌 Tester káblov", x + 14, y + 18, { s: 12, b: 1, a: "left", c: "#fff" });
    const map = st.ord.map(wd => STD[st.end2].indexOf(wd)), on = st.step === 5, k = on ? Math.floor((t - (m.ttest || t)) / .45) % 10 : -1;
    ["Hlavná jednotka", "Vzdialená jednotka"].forEach((lb, u) => { const yy = y + 50 + u * 52; T(c, lb, x + 14, yy - 14, { s: 9.5, a: "left", c: "#9CA3AF" });
      for (let i = 0; i < 8; i++) { const lx = x + 24 + i * ((w - 48) / 7); let lit = false; if (k >= 0 && k < 8 && st.test !== "short") lit = u === 0 ? i === k : map[k] === i; if (k >= 0 && k < 8 && st.test === "short" && u === 0) lit = i === k;
        c.beginPath(); c.arc(lx, yy + 6, 7, 0, 6.29); c.fillStyle = lit ? (u ? "#22C55E" : "#EF4444") : "#374151"; c.fill(); if (lit) { c.globalAlpha = .35; c.beginPath(); c.arc(lx, yy + 6, 13, 0, 6.29); c.fill(); c.globalAlpha = 1; } T(c, String(i + 1), lx, yy + 22, { s: 9, b: 1, c: "#9CA3AF" }); } });
    if (st.step === 5 && t - m.ttest > 4) { const R = { ok: ["✅ Priamy kábel – všetkých 8 vodičov sedí 1 ↔ 1", "#22C55E"], cross: ["🔀 Krížený kábel (1↔3, 2↔6)", "#38BDF8"], bad: ["❌ Zlé zapojenie – LED svietia na zlých miestach", "#F87171"], short: ["❌ Bez kontaktu – vodiče nedosiahli piny", "#F87171"] }[st.test]; T(c, R[0], x + w / 2, y + 140, { s: 11, b: 1, c: R[1] }); if (!m.said) { m.said = 1; (st.test === "ok" || st.test === "cross" ? H.snd.win : H.snd.bad)(); } }
    else if (st.step === 5) T(c, "Testujem…", x + w / 2, y + 140, { s: 11, b: 1, c: "#9CA3AF" });
    else T(c, "kábel ešte nie je hotový", x + w / 2, y + 140, { s: 10.5, c: "#6B7280" });
  }
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; if (st.step !== 5) m.said = 0; if (st.step !== 4) m.crimpDone = 0;
    D.bg(c, W, Hh, "#F5F5F4", "#FAFAF9");
    const sw = (W - 24 - 5 * 4) / 6; STEPS.forEach((s, i) => { const x = 12 + i * (sw + 4), on = st.step === i, done = st.step > i; D.box(c, x, 12, sw, 30, 8, on ? "#0F766E" : done ? "#CCFBF1" : "#fff", on ? "#0F766E" : done ? "#5EEAD4" : "#D6D3D1", 1.2); T(c, (done ? "✓ " : i + 1 + ". ") + s, x + sw / 2, 27, { s: port ? 9.5 : 11, b: 1, c: on ? "#fff" : done ? "#115E59" : "#78716C" }); });
    const [sx, sy, ss] = L.sc; m.sc = [sx, sy, ss]; c.save(); c.translate(sx, sy); c.scale(ss, ss); scene(c, st, m, t); c.restore();
    const [px, py, pw, ph] = L.pn; D.box(c, px, py, pw, ph, 14, "#fff", "#E7E5E4", 1.2);
    const INS = [
      "Ťahaj červený odizolovač nadol a odstráň plášť. Odizoluj asi 25 – 35 mm.",
      "Rozpleť páry a ťahaj vodiče do pinov 1 – 8 v poradí normy T568B. Pomôže ti ťahák.",
      "Ťahaj nožnice a strihni vodiče rovno. Nechaj z nich vyčnievať 12 – 14 mm.",
      "Ťahaj priehľadný konektor RJ-45 nadol na vodiče – západkou dole.",
      "Podrž krimpovacie kliešte – piny sa zarežú do vodičov.",
      "Tester postupne rozsvieti piny na oboch koncoch kábla."
    ];
    T(c, "🛠️ Krok " + (st.step + 1) + ": " + STEPS[st.step], px + 14, py + 20, { s: 14, b: 1, a: "left" });
    let y = py + 40; H.wrap(c, INS[st.step], pw - 28, 11.5).forEach(l => { T(c, l, px + 14, y, { s: 11.5, a: "left", c: "#44403C" }); y += 16; }); y += 6;
    if (st.step === 1) H.btn(c, m, "next", [px + 14, y, pw - 28, 34], st.ord.some(x => !x) ? `Umiestni ešte ${st.ord.filter(x => !x).length} vodiče` : "✅ Poradie hotové – ďalej", { on: !st.ord.some(x => !x), col: "#0F766E", en: !st.ord.some(x => !x), s: 12 });
    if (st.step === 1) y += 42;
    // ťahák
    H.btn(c, m, "chart", [px + 14, y, (pw - 36) / 2, 28], m.chart ? "📋 Skryť ťahák" : "📋 Ťahák noriem", { s: 11 }); H.btn(c, m, "reset", [px + 22 + (pw - 36) / 2, y, (pw - 36) / 2, 28], "🔁 Nový kábel", { s: 11 }); y += 38;
    if (m.chart) { ["B", "A"].forEach((n, r) => { T(c, "T568" + n, px + 14, y + 10 + r * 34, { s: 10.5, b: 1, a: "left" }); STD[n].forEach((w, i) => { const x = px + 70 + i * ((pw - 84) / 8); stick(c, x + 6, y + r * 34, w, 22, 9); T(c, String(i + 1), x + 6, y + 30 + r * 34, { s: 8, c: "#78716C" }); }); }); y += 78; }
    // druhý koniec
    T(c, "Druhý koniec kábla je zakončený podľa:", px + 14, y + 8, { s: 11, b: 1, a: "left", c: "#44403C" }); y += 18;
    ["B", "A"].forEach((n, i) => H.btn(c, m, "end2:" + n, [px + 14 + i * ((pw - 34) / 2 + 6), y, (pw - 34) / 2, 28], "T568" + n, { on: st.end2 === n, col: "#2563EB", s: 11.5 })); y += 40;
    tester(c, px + 14, y, pw - 28, st, m, t); y += 160;
    H.toast(c, W, m, t);
    D.status(c, W, Hh, st.step === 5 && st.test === "ok" ? "🏆 Funkčný priamy kábel! Skús aj krížený – druhý koniec T568A." : st.step === 5 && st.test === "cross" ? "🔀 Krížený kábel hotový – takto sa kedysi spájali dva počítače priamo." : st.step === 5 ? "❌ Kábel nefunguje. Pozri na tester, kde je chyba, a skús nový kábel." : "🖐️ " + INS[st.step], st.step === 5 ? (st.test === "ok" || st.test === "cross" ? "ok" : "bad") : "");
  }
  function ptr(type, X, Y, m, st, tid, port, t) {
    N(st); const [sx, sy, ss] = m.sc || LAY[port ? "p" : "l"].sc, x = (X - sx) / ss, y = (Y - sy) / ss, u = H.hit(m, X, Y);
    const inS = r => H.inR(x, y, r, 6);
    const slotAt = () => { for (let i = 0; i < 8; i++) if (Math.abs(x - slotX(i)) < 12 && y > SLOTY - 30 && y < SLOTY + 80) return i; return null; };
    const placedAt = () => { const i = slotAt(); return i != null && st.ord[i] ? i : null; };
    const grab = () => st.step === 0 ? inS(m.tool) : st.step === 1 ? ((m.free || []).some(f => inS([f[1], f[2], f[3], f[4]])) || placedAt() != null) : st.step === 2 ? inS(m.cutL) : st.step === 3 ? inS(m.kRect) : st.step === 4 ? inS(m.crimpBtn) : false;
    if (type === "hover" || type === "hit") return !!(u || grab());
    if (type === "down") { H.ac();
      if (st.step === 0 && inS(m.tool)) { m.sdrag = 0; return true; }
      if (st.step === 1) { const f = (m.free || []).find(f => inS([f[1], f[2], f[3], f[4]])); if (f) { m.drag = { w: f[0], x, y, slot: null }; return true; } const p = placedAt(); if (p != null) { m.drag = { w: st.ord[p], x, y, slot: p, from: p }; return true; } }
      if (st.step === 2 && inS(m.cutL)) { m.cdrag = y; return true; }
      if (st.step === 3 && inS(m.kRect)) { m.kdrag = 34; m.ky = y; return true; }
      if (st.step === 4 && inS(m.crimpBtn)) { m.press = t; return true; }
      if (u) { m.tap = u[0]; return true; } return false; }
    if (type === "move") {
      const jt = JTOP + st.strip * MM;
      if (m.sdrag != null) m.sdrag = Math.max(0, Math.min(50, (y - JTOP) / MM));
      if (m.drag) { m.drag.x = x; m.drag.y = y; m.drag.slot = slotAt(); }
      if (m.cdrag != null) m.cdrag = Math.max(jt - 30 * MM, Math.min(jt - 5 * MM, y));
      if (m.kdrag != null) m.kdrag = Math.max(34, Math.min(jt - 20, 34 + (y - m.ky)));
      return true; }
    if (type === "up" || type === "cancel") {
      const jt = JTOP + st.strip * MM;
      if (m.sdrag != null) { const mm = m.sdrag; m.sdrag = null; if (type === "up" && mm > 2) { window.SIMDU.fire(tid, "strip", String(mm)); H.snd.tap(); if (mm < 20) H.say(m, "Málo odizolované – vodiče sa nedajú rozpliesť. Ťahaj ďalej.", "bad", t); else if (mm > 40) H.say(m, "Priveľa! Dlhá časť bez plášťa zhorší kábel – skús to znova.", "bad", t); else H.say(m, `✅ Odizolované ${Math.round(mm)} mm`, "ok", t); } return true; }
      if (m.drag) { const d = m.drag; m.drag = null; if (type !== "up") return true; if (d.slot != null) { window.SIMDU.fire(tid, "place", d.w + ":" + d.slot); H.snd.click(); } else if (d.from != null) window.SIMDU.fire(tid, "unplace", d.w); return true; }
      if (m.cdrag != null) { const mm = (jt - m.cdrag) / MM; m.cdrag = null; if (type === "up") { window.SIMDU.fire(tid, "cut", String(mm)); H.tone(1800, .05, 0, .04, "square"); H.say(m, mm < 11 ? "✂️ Pozor, strihol si príliš krátko!" : mm > 16 ? "✂️ Vodiče sú dlhé – plášť nebude v konektore." : "✂️ Výborne, presne " + Math.round(mm) + " mm.", mm < 11 || mm > 16 ? "bad" : "ok", t); } return true; }
      if (m.kdrag != null) { const done = m.kdrag >= jt - st.cut * MM - 50; m.kdrag = null; if (type === "up" && done) { window.SIMDU.fire(tid, "conn", "1"); H.snd.click(); } else if (type === "up") H.say(m, "Konektor nasuň úplne až na vodiče.", "bad", t); return true; }
      if (m.press) { const held = t - m.press; m.press = null; if (held < 1 && st.step === 4) H.say(m, "Kliešte treba podržať, kým sa lišta nenaplní.", "bad", t); return true; }
      const tp = m.tap; m.tap = null; if (type !== "up" || !u || u[0] !== tp) return true; const [k, v] = tp.split(":");
      if (k === "next") { window.SIMDU.fire(tid, "next", "1"); H.snd.ok(); }
      else if (k === "chart") { m.chart = !m.chart; H.snd.tap(); }
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.chart = false; }
      else if (k === "end2") { window.SIMDU.fire(tid, "end2", v); m.ttest = t; m.said = 0; H.snd.tap(); }
      return true; }
    return false;
  }
  SIMS.h_krimp = {
    name: "Vyrob si sieťový kábel", ic: "🔌",
    intro: "Si <b>sieťový technik</b>. Vyrob kábel ako v praxi: <b>odizoluj</b> plášť, <b>zoraď</b> 8 vodičov podľa normy T568B, <b>skráť</b> ich, nasuň konektor <b>RJ-45</b>, <b>zakrimpuj</b> ho a over <b>testerom</b>. Na druhom konci kábla môžeš zvoliť normu – a vyrobiť aj krížený kábel.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 600, "🖐️ Nástroje a vodiče ťaháš myšou alebo prstom. Ak sa niečo pokazí, vyrob 🔁 nový kábel – ako v skutočnosti."); },
    snap(st) { N(st); if (st.step < 5) return null; return { test: st.test, end2: st.end2, cut: st.cut, strip: st.strip }; },
    need: "Najprv dokonči kábel a otestuj ho.",
    desc: s => ({ ok: "priamy kábel funguje", cross: "krížený kábel funguje", bad: "zlé zapojenie", short: "vodiče bez kontaktu" })[s.test] + ` (druhý koniec T568${s.end2}, vodiče ${s.cut} mm)`,
    goals: { a: [
      G("Vyrob <b>funkčný priamy kábel</b> – tester musí ukázať 1↔1 … 8↔8.", s => s.test === "ok", "obe strany T568B: oranžovobiely, oranžový, zelenobiely, modrý, modrobiely, zelený, hnedobiely, hnedý; vodiče 12 – 14 mm"),
      G("Vyrob <b>krížený kábel</b> – jeden koniec T568B, druhý T568A.", s => s.test === "cross", "poradie T568B a druhý koniec prepni na T568A"),
      Q("Prečo sú vodiče v kábli UTP <b>skrútené do párov</b>?", ["Aby sa navzájom čo najmenej rušili", "Aby boli pevnejšie", "Aby sa ľahšie farebne rozlíšili", "Aby bol kábel lacnejší"], "skrútenie potláča elektromagnetické rušenie")] },
    memo: ["Norma <b>T568B</b>: oranžovobiely, oranžový, zelenobiely, modrý, modrobiely, zelený, hnedobiely, hnedý.", "Oba konce rovnaké = <b>priamy kábel</b>; jeden T568A a druhý T568B = <b>krížený</b>.", "Vodiče skráť na 12 – 14 mm, aby bol plášť v konektore. Kvalitu over <b>testerom</b>."],
    vedel: "Moderné sieťové karty majú funkciu Auto-MDI/X – samy si prehodia vodiče, takže krížené káble už takmer netreba.",
    an: { w: 800, h: 600, pw: 380, ph: 1060, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Cesta paketov (Prima 1.2 – internet a jeho pojmy) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const ND = { ty: [60, 170, "💻", "Ty"], r1: [200, 85], r2: [200, 255], r3: [385, 55], r4: [385, 170], r5: [385, 285], r6: [570, 100], r7: [570, 240], kam: [705, 170, "💻", "Kamarát"] };
  const ED = [["ty", "r1"], ["ty", "r2"], ["r1", "r3"], ["r1", "r4"], ["r2", "r4"], ["r2", "r5"], ["r3", "r6"], ["r4", "r6"], ["r4", "r7"], ["r5", "r7"], ["r6", "kam"], ["r7", "kam"], ["r3", "r4"], ["r4", "r5"]];
  const MSGS = ["AHOJ, IDEŠ VON?", "ZAJTRA JE TEST!", "POĎ HRAŤ FUTBAL"];
  const init = () => ({ cut: [], size: 4, msg: 0, res: null, runs: 0 });
  const N = st => H.norm(st, "cut", init);
  function act(st, a, v) {
    N(st);
    if (a === "cut") { const i = +v; if (!ED[i]) return false; const k = st.cut.indexOf(i); if (k >= 0) st.cut.splice(k, 1); else st.cut.push(i); return "save"; }
    if (a === "size") { if (![2, 4, 8].includes(+v)) return false; st.size = +v; return "save"; }
    if (a === "msg") { if (!MSGS[+v]) return false; st.msg = +v; return "save"; }
    if (a === "res") { const r = v.split(":").map(Number); st.res = { ok: r[0], lost: r[1], resent: r[2], cuts: r[3], ooo: r[4], n: r[5] }; return true; }
    if (a === "reset") { H.reset(st, init); return true; }
    return false;
  }
  const alive = (cut, i) => !cut.includes(i);
  function nbrs(cut, n) { const o = []; ED.forEach(([a, b], i) => { if (!alive(cut, i)) return; if (a === n) o.push([b, i]); else if (b === n) o.push([a, i]); }); return o; }
  function dist(cut) { const d = { kam: 0 }, q = ["kam"]; while (q.length) { const a = q.shift(); nbrs(cut, a).forEach(([b]) => { if (d[b] == null) { d[b] = d[a] + 1; q.push(b); } }); } return d; }
  function nextHop(cut, n, rnd) { const d = dist(cut); if (d[n] == null) return null; const opts = nbrs(cut, n).filter(([b]) => d[b] === d[n] - 1); return opts.length ? opts[Math.floor(rnd() * opts.length)] : null; }
  const LAY = { l: { W: 800, H: 600, map: [12, 12, 776, 340], s: 1, pn: [12, 362, 776, 198] }, p: { W: 380, H: 760, map: [12, 12, 356, 210], s: .46, pn: [12, 232, 356, 480] } };
  const P = (L, n) => [L.map[0] + 10 + ND[n][0] * (L.map[2] - 20) / 760, L.map[1] + 8 + ND[n][1] * (L.map[3] - 16) / 340];
  function startRun(st, m, t) {
    const txt = MSGS[st.msg], n = Math.ceil(txt.length / st.size); let seed = Math.floor(t * 997) % 2147483646 + 1;
    m.run = { t0: t, n, txt, pk: [], got: {}, order: [], lost: 0, resent: 0, next: 0, last: t - 1, done: false, rnd: () => (seed = seed * 16807 % 2147483647) / 2147483647, log: [] };
  }
  function launch(m, seq, t, re) { m.run.pk.push({ seq, at: "ty", to: null, e: null, u: 0, born: t, st: "go", re }); if (re) { m.run.resent++; m.run.log.unshift(`🔁 posielam znova paket ${seq + 1}`); } }
  function step(st, m, t, dt) {
    const R = m.run; if (!R || R.done) return;
    if (R.next < R.n && t - R.last > .4) { launch(m, R.next, t, false); R.next++; R.last = t; }
    R.pk.forEach(p => {
      if (p.st !== "go") return;
      if (!p.to) { if (p.at === "kam") { p.st = "in"; if (R.got[p.seq] == null) { R.got[p.seq] = t; R.order.push(p.seq); R.log.unshift(`✅ prišiel paket ${p.seq + 1}`); H.tone(900 + p.seq * 40, .05, 0, .025); } return; }
        const h = nextHop(st.cut, p.at, R.rnd); if (!h) { p.wait = (p.wait || 0) + dt; if (p.wait > 1.2) { p.st = "lost"; p.lt = t; R.lost++; R.log.unshift(`❌ paket ${p.seq + 1} nemá cestu`); } return; } p.wait = 0; p.to = h[0]; p.e = h[1]; p.u = 0; }
      if (!alive(st.cut, p.e)) { p.st = "lost"; p.lt = t; R.lost++; R.log.unshift(`💥 paket ${p.seq + 1} sa stratil na prestrihnutom kábli`); H.tone(160, .15, 0, .04, "sawtooth"); return; }
      const [ax, ay] = ND[p.at], [bx, by] = ND[p.to], len = Math.hypot(bx - ax, by - ay); p.u += dt * 150 / len; if (p.u >= 1) { p.at = p.to; p.to = null; p.u = 0; }
    });
    // TCP: chýbajúce pakety pošli znova
    for (let s = 0; s < R.next; s++) { if (R.got[s] != null) continue; const live = R.pk.some(p => p.seq === s && p.st === "go"); const lastLost = R.pk.filter(p => p.seq === s && p.st === "lost").map(p => p.lt).sort().pop(); if (!live && lastLost && t - lastLost > 1) { if ((R.tries = R.tries || {})[s] >= 4) { R.fail = true; continue; } R.tries[s] = (R.tries[s] || 0) + 1; launch(m, s, t, true); } }
    const all = Object.keys(R.got).length === R.n;
    if (all || (R.fail && !R.pk.some(p => p.st === "go"))) { R.done = true; R.tend = t; const ooo = R.order.some((s, i) => i && s < R.order[i - 1]) ? 1 : 0;
      window.SIMDU.fire(m.tid, "res", [all ? 1 : 0, R.lost, R.resent, st.cut.length, ooo, R.n].join(":")); (all ? H.snd.win : H.snd.bad)(); }
  }
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; step(st, m, t, dt);
    D.bg(c, W, Hh, "#EEF2FF", "#F8FAFC");
    const [mx, my, mw, mh] = L.map; D.box(c, mx, my, mw, mh, 16, "#0F172A");
    c.save(); D.rr(c, mx, my, mw, mh, 16); c.clip(); c.fillStyle = "rgba(148,163,184,.08)"; for (let i = 0; i < mw; i += 20) for (let j = 0; j < mh; j += 20) c.fillRect(mx + i, my + j, 1.5, 1.5); c.restore();
    m.edges = [];
    ED.forEach(([a, b], i) => { const A = P(L, a), B = P(L, b), ok = alive(st.cut, i), hv = m.hov === i;
      c.strokeStyle = ok ? (hv ? "#FDE047" : "#475569") : "#7F1D1D"; c.lineWidth = hv ? 5 : 3.5; c.setLineDash(ok ? [] : [6, 6]); c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); c.setLineDash([]);
      const mxp = (A[0] + B[0]) / 2, myp = (A[1] + B[1]) / 2; if (!ok) D.e(c, "✂️", mxp, myp, port ? 13 : 16); m.edges.push([i, A, B]); });
    Object.keys(ND).forEach(k => { const [x, y] = P(L, k), r = port ? 13 : 20, pc = ND[k][2];
      if (pc) { D.box(c, x - r * 1.3, y - r, r * 2.6, r * 2, 8, k === "ty" ? "#2563EB" : "#16A34A"); D.e(c, pc, x, y - 1, r * 1.1); T(c, ND[k][3], x, y + r + 10, { s: port ? 9.5 : 11.5, b: 1, c: "#E2E8F0" }); }
      else { c.fillStyle = "#334155"; c.beginPath(); c.arc(x, y, r, 0, 6.29); c.fill(); c.strokeStyle = "#94A3B8"; c.lineWidth = 2; c.stroke(); D.e(c, "📡", x, y, r * .95); if (!port) T(c, k.toUpperCase(), x, y + r + 10, { s: 10, b: 1, c: "#94A3B8" }); } });
    // pakety
    const R = m.run;
    if (R) R.pk.forEach(p => { let x, y; if (p.st === "go") { const A = P(L, p.at), B = p.to ? P(L, p.to) : A; x = D.lerp(A[0], B[0], p.u); y = D.lerp(A[1], B[1], p.u); }
      else if (p.st === "lost" && t - p.lt < .8) { const [ax, ay] = ND[p.at], A = P(L, p.at), B = p.to ? P(L, p.to) : A; x = D.lerp(A[0], B[0], p.u); y = D.lerp(A[1], B[1], p.u); const u = (t - p.lt) / .8; c.globalAlpha = 1 - u; c.strokeStyle = "#EF4444"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 8 + u * 24, 0, 6.29); c.stroke(); c.globalAlpha = 1; return; } else return;
      const s = port ? 9 : 13, col = ["#F59E0B", "#22D3EE", "#A78BFA", "#F472B6", "#4ADE80", "#FB923C", "#60A5FA", "#FACC15"][p.seq % 8]; D.box(c, x - s, y - s * .75, s * 2, s * 1.5, 4, col, p.re ? "#fff" : "#0F172A", p.re ? 2 : 1); T(c, String(p.seq + 1), x, y + .5, { s: port ? 8 : 10, b: 1, c: "#0F172A" }); });
    if (!R) T(c, "✂️ Ťukni na kábel – prestrihneš ho (znova ťuk = opravíš)", mx + mw / 2, my + mh - 12, { s: port ? 9.5 : 11.5, b: 1, c: "#94A3B8" });
    /* panel */
    const [px, py, pw, ph] = L.pn; D.box(c, px, py, pw, ph, 14, "#fff", "#E2E8F0", 1.2);
    const txt = MSGS[st.msg], n = Math.ceil(txt.length / st.size), running = R && !R.done;
    const colW = port ? pw - 24 : 250; let y = py + 18, x = px + 12;
    T(c, "✉️ Správa:", x, y, { s: 12, b: 1, a: "left" }); y += 12; MSGS.forEach((s, i) => { H.btn(c, m, "msg:" + i, [x, y, colW, 24], s, { on: st.msg === i, col: "#2563EB", en: !running, s: 11 }); y += 28; });
    T(c, "📦 Veľkosť paketu:", x, y + 8, { s: 12, b: 1, a: "left" }); y += 18; [2, 4, 8].forEach((s, i) => H.btn(c, m, "size:" + s, [x + i * (colW / 3 + 2), y, colW / 3 - 4, 24], s + " znaky" + (s > 4 ? "ov" : ""), { on: st.size === s, col: "#7C3AED", en: !running, s: 10.5 })); y += 32;
    H.btn(c, m, "send", [x, y, colW, 34], running ? "⏳ Posielam…" : `🚀 Poslať (${n} paketov)`, { on: true, col: "#16A34A", en: !running, s: 12.5 }); y += 40;
    // prijímač
    const rx = port ? px + 12 : px + 280, ry = port ? y + 6 : py + 12, rw = port ? pw - 24 : pw - 292;
    T(c, "📥 Kamarátov počítač skladá správu:", rx, ry + 6, { s: 12, b: 1, a: "left" });
    const sw = Math.min(46, (rw - (n - 1) * 4) / n); for (let s = 0; s < n; s++) { const has = R && R.got[s] != null && R.txt === txt, bx = rx + s * (sw + 4), by = ry + 18; D.box(c, bx, by, sw, 34, 6, has ? "#DCFCE7" : "#F1F5F9", has ? "#22C55E" : "#CBD5E1", 1.2); T(c, String(s + 1), bx + 4, by + 7, { s: 8, a: "left", c: "#64748B" }); if (has) T(c, txt.slice(s * st.size, s * st.size + st.size), bx + sw / 2, by + 20, { s: sw < 30 ? 9 : 11, b: 1, c: "#166534" }); }
    let ly = ry + 66; if (R && R.done) { const ok = Object.keys(R.got).length === R.n; D.box(c, rx, ly - 6, rw, 30, 10, ok ? "#DCFCE7" : "#FEE2E2"); T(c, ok ? `💬 „${R.txt}“ – doručené!` : "❌ Správa sa nedá doručiť – neexistuje žiadna cesta.", rx + 10, ly + 9, { s: 12, b: 1, a: "left", c: ok ? "#166534" : "#991B1B" }); ly += 34; }
    if (R) { T(c, `poradie príchodu: ${R.order.map(s => s + 1).join(", ") || "–"}   ·   stratené: ${R.lost}   ·   znova poslané: ${R.resent}`, rx, ly + 4, { s: 10.5, a: "left", c: "#475569" }); ly += 18; R.log.slice(0, port ? 6 : 3).forEach((l, i) => { T(c, l, rx, ly + 4 + i * 15, { s: 10.5, a: "left", c: "#64748B" }); }); }
    H.btn(c, m, "reset", [px + pw - 100, py + ph - 32, 90, 24], "🔁 Odznova", { s: 10 });
    H.toast(c, W, m, t);
    D.status(c, W, Hh, running ? "📦 Pakety letia sieťou – každý si môže vybrať inú cestu. Skús počas letu prestrihnúť kábel!" : R && R.done ? "Pakety môžu prísť v inom poradí – počítač ich poskladá podľa čísel. Stratené pošle znova." : "✉️ Vyber správu a veľkosť paketu a pošli ju kamarátovi.", running ? "warn" : "");
  }
  function segDist(x, y, A, B) { const dx = B[0] - A[0], dy = B[1] - A[1], u = Math.max(0, Math.min(1, ((x - A[0]) * dx + (y - A[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - A[0] - u * dx, y - A[1] - u * dy); }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), e = (m.edges || []).find(q => segDist(x, y, q[1], q[2]) < (port ? 9 : 8) && Math.min(Math.hypot(x - q[1][0], y - q[1][1]), Math.hypot(x - q[2][0], y - q[2][1])) > (port ? 12 : 20));
    if (type === "hover") { m.hov = e ? e[0] : null; return !!(u || e); }
    if (type === "hit") return !!(u || e);
    if (type === "down") { H.ac(); m.tap = u ? u[0] : e ? "e:" + e[0] : null; return !!m.tap; }
    if (type === "up") { const tp = m.tap; m.tap = null; if (!tp) return true;
      if (tp.startsWith("e:")) { if (e && "e:" + e[0] === tp) { window.SIMDU.fire(tid, "cut", String(e[0])); H.tone(st.cut.includes(e[0]) ? 1800 : 600, .06, 0, .04, "square"); } return true; }
      if (!u || u[0] !== tp) return true; const [k, v] = tp.split(":");
      if (k === "send") { startRun(st, m, t); H.snd.click(); }
      else if (k === "msg" || k === "size") { window.SIMDU.fire(tid, k, v); H.snd.tap(); m.run = null; }
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.run = null; }
      return true; }
    if (type === "cancel") { m.tap = null; return true; }
    return type === "move";
  }
  SIMS.h_pakety = {
    name: "Cesta paketov sieťou", ic: "📦",
    intro: "Pošli kamarátovi správu cez <b>internet</b>! Správa sa rozdelí na malé <b>pakety</b>, ktoré letia cez <b>smerovače</b> – každý si môže nájsť inú cestu. Ťukni na <b>kábel</b> a prestrihneš ho: pakety ho obídu, a ak sa nejaký stratí, počítač ho <b>pošle znova</b>.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 600, "👆 Ťuknutím na kábel ho prestrihneš alebo opravíš – aj počas posielania."); },
    snap(st) { N(st); return st.res ? Object.assign({}, st.res) : null; }, need: "Najprv pošli správu.",
    desc: s => `${s.ok ? "správa doručená" : "nedoručená"}, ${s.n} paketov, stratené ${s.lost}, znova poslané ${s.resent}, prestrihnuté káble ${s.cuts}`,
    goals: { a: [
      G("Počas posielania prestrihni kábel tak, aby sa <b>nejaký paket stratil</b> – a správa aj tak <b>príde celá</b>.", s => s.ok && s.resent > 0, "pošli správu a hneď ťukni na kábel, po ktorom letí paket"),
      G("Prestrihni aspoň <b>4 káble</b> a aj tak doruč správu – internet má veľa náhradných ciest.", s => s.ok && s.cuts >= 4, "nechaj aspoň jednu nepretrhnutú cestu od teba ku kamarátovi"),
      Q("Prečo sa správa na internete delí na <b>pakety</b>?", ["Malé časti môžu ísť rôznymi cestami a stratený kúsok sa pošle znova", "Aby bola správa tajná", "Lebo počítač nevie poslať dlhý text", "Aby bola správa kratšia"], "pakety = odolnosť a efektívnosť siete")] },
    memo: ["Dáta putujú v <b>paketoch</b> – každý má číslo a adresu cieľa.", "<b>Smerovače</b> posielajú pakety najkratšou dostupnou cestou – keď je kábel prerušený, nájdu inú.", "Prijímač pakety <b>poskladá podľa čísel</b>, chýbajúce si vyžiada znova (protokol TCP)."],
    vedel: "Internet vznikol z vojenskej siete ARPANET – mala fungovať aj vtedy, keď sa časť siete zničí.",
    an: { w: 800, h: 600, pw: 380, ph: 760, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Prieskumník súborov (Sekunda 1.3 – priečinky, stromová štruktúra) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const EXT = { jpg: ["🖼️", "#0EA5E9", "obrázok"], mp4: ["🎬", "#DB2777", "video"], mp3: ["🎵", "#7C3AED", "hudba"], docx: ["📘", "#2563EB", "Word"], pptx: ["📙", "#EA580C", "PowerPoint"], xlsx: ["📗", "#16A34A", "Excel"], txt: ["📄", "#64748B", "text"] };
  const FILES = ["more.jpg", "pes_rex.jpg", "narodeniny.mp4", "pesnicka.mp3", "referat_dejepis.docx", "uloha_matika.xlsx", "prezentacia_dejepis.pptx", "poznamky_matika.txt", "oblubena.mp3"];
  const NAMES = ["Fotky", "Videá", "Hudba", "Škola", "Dejepis", "Matematika"];
  const WANT = { jpg: "Fotky", mp4: "Videá", mp3: "Hudba" };
  const init = () => ({ n: Object.fromEntries(FILES.map((f, i) => ["f" + i, { n: f, p: "root" }])), cur: "root", nid: 1, runs: 0 });
  const N = st => H.norm(st, "n", init);
  const kids = (st, p) => Object.keys(st.n).filter(k => st.n[k].p === p).sort((a, b) => (isD(st, b) - isD(st, a)) || st.n[a].n.localeCompare(st.n[b].n));
  const isD = (st, k) => k === "root" || !!(st.n[k] && st.n[k].d);
  const ext = f => f.split(".").pop();
  const path = (st, k) => { const o = []; while (k && k !== "root") { o.unshift(st.n[k].n); k = st.n[k].p; } return o; };
  const PRE = "C:\\Používatelia\\Jana\\Plocha";
  const fullPath = (st, k) => [PRE].concat(path(st, k)).join("\\");
  const inside = (st, k, anc) => { while (k && k !== "root") { if (k === anc) return true; k = st.n[k].p; } return anc === "root"; };
  function act(st, a, v) {
    N(st);
    if (a === "mk") { if (!NAMES.includes(v) || kids(st, st.cur).some(k => st.n[k].n === v)) return false; const id = "d" + (st.nid++); st.n[id] = { n: v, p: st.cur, d: 1 }; return "save"; }
    if (a === "mv") { const [k, to] = v.split(">"); if (!st.n[k] || !(to === "root" || isD(st, to)) || k === to || (isD(st, k) && inside(st, to, k))) return false; if (kids(st, to).some(q => q !== k && st.n[q].n === st.n[k].n)) return false; st.n[k].p = to; return "save"; }
    if (a === "cd") { if (!(v === "root" || isD(st, v))) return false; st.cur = v; return "save"; }
    if (a === "del") { if (!st.n[v]) return false; const rm = k => { kids(st, k).forEach(rm); delete st.n[k]; }; rm(v); if (!(st.cur === "root" || st.n[st.cur])) st.cur = "root"; return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  function check(st) {
    const files = Object.keys(st.n).filter(k => !isD(st, k)), loose = files.filter(k => st.n[k].p === "root").length;
    let right = 0; files.forEach(k => { const e = ext(st.n[k].n), p = path(st, k).slice(0, -1); if (WANT[e] ? p.includes(WANT[e]) : p[0] === "Škola") right++; });
    const dj = Object.keys(st.n).find(k => st.n[k].n === "referat_dejepis.docx"), mt = Object.keys(st.n).find(k => st.n[k].n === "uloha_matika.xlsx");
    const sub = !!(dj && mt && path(st, dj).slice(0, -1).join("/") === "Škola/Dejepis" && path(st, mt).slice(0, -1).join("/") === "Škola/Matematika");
    return { loose, right, total: files.length, sub };
  }
  const LAY = { l: { W: 800, H: 600, tb: [12, 12, 776, 40], tree: [12, 60, 220, 440], view: [240, 60, 548, 440], bot: [12, 508, 776, 52] }, p: { W: 380, H: 980, tb: [12, 12, 356, 76], tree: [12, 560, 356, 330], view: [12, 96, 356, 456], bot: [12, 896, 356, 44] } };
  function icon(c, st, k, x, y, s, hl) { if (isD(st, k)) { const g = c.createLinearGradient(x, y, x, y + s); g.addColorStop(0, "#FCD34D"); g.addColorStop(1, "#F59E0B"); D.box(c, x + s * .06, y + s * .12, s * .4, s * .16, 3, "#F59E0B"); D.box(c, x + s * .06, y + s * .22, s * .88, s * .62, 5, g, hl ? "#16A34A" : "#D97706", hl ? 3 : 1); const nk = kids(st, k).length; if (nk) T(c, String(nk), x + s * .5, y + s * .55, { s: s * .22, b: 1, c: "#92400E" }); }
    else { const e = EXT[ext(st.n[k].n)]; D.box(c, x + s * .18, y + s * .06, s * .64, s * .82, 5, "#fff", "#CBD5E1", 1); c.fillStyle = e[1]; c.fillRect(x + s * .18, y + s * .66, s * .64, s * .22); D.e(c, e[0], x + s * .5, y + s * .38, s * .36); T(c, ext(st.n[k].n).toUpperCase(), x + s * .5, y + s * .77, { s: s * .14, b: 1, c: "#fff" }); } }
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; m.drops = []; m.items = []; const C = check(st);
    D.bg(c, W, Hh, "#E0F2FE", "#F8FAFC");
    // horná lišta: späť + cesta
    const [bx, by, bw, bh] = L.tb; D.box(c, bx, by, bw, bh, 10, "#fff", "#CBD5E1", 1);
    H.btn(c, m, "up", [bx + 6, by + 6, 34, 28], "⬆", { en: st.cur !== "root", s: 13 });
    const segs = [["root", "C:\\…\\Plocha"]].concat(path(st, st.cur).map((n, i, a) => { let k = st.cur; for (let j = a.length - 1; j > i; j--) k = st.n[k].p; return [k, n]; }));
    let sx = bx + 48, syy = by + 20; segs.forEach(([k, n], i) => { c.font = `700 12px ${H.FONT}`; const w = c.measureText(n).width + 14; if (port && sx + w > bx + bw - 6) { sx = bx + 48; syy += 30; } D.box(c, sx, syy - 12, w, 24, 6, i === segs.length - 1 ? "#DBEAFE" : "#F8FAFC", "#BFDBFE", 1); T(c, n, sx + w / 2, syy, { s: 12, b: 1, c: "#1E40AF" }); m.ui.push(["cd:" + k, sx, syy - 12, w, 24]); m.drops.push([k, sx, syy - 12, w, 24]); sx += w; if (i < segs.length - 1) { T(c, "›", sx + 6, syy, { s: 14, c: "#94A3B8" }); sx += 14; } });
    // strom
    const [tx, ty, tw, th] = L.tree; D.box(c, tx, ty, tw, th, 12, "#fff", "#CBD5E1", 1); T(c, "🌳 Strom priečinkov", tx + 10, ty + 16, { s: 12, b: 1, a: "left" });
    let yy = ty + 38; const rows = []; const walk = (k, d) => { rows.push([k, d]); kids(st, k).filter(q => isD(st, q)).forEach(q => walk(q, d + 1)); }; walk("root", 0);
    rows.forEach(([k, d]) => { if (yy > ty + th - 12) return; const x = tx + 12 + d * 18, on = st.cur === k, hv = m.drag && m.drag.over === k; if (on || hv) D.box(c, tx + 4, yy - 11, tw - 8, 22, 6, hv ? "#DCFCE7" : "#DBEAFE");
      if (d) { c.strokeStyle = "#CBD5E1"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 10, yy - 14); c.lineTo(x - 10, yy); c.lineTo(x - 2, yy); c.stroke(); }
      T(c, (k === "root" ? "🖥️ Plocha" : "📁 " + st.n[k].n) + (k !== "root" ? `  (${kids(st, k).length})` : ""), x, yy, { s: 11.5, b: on ? 1 : 0, a: "left", c: "#0F172A" }); m.ui.push(["cd:" + k, tx + 4, yy - 11, tw - 8, 22]); m.drops.push([k, tx + 4, yy - 11, tw - 8, 22]); yy += 24; });
    // obsah priečinka
    const [vx, vy, vw, vh] = L.view; D.box(c, vx, vy, vw, vh, 12, st.cur === "root" ? "#1E3A8A" : "#fff", "#CBD5E1", 1);
    if (st.cur === "root") { const g = c.createLinearGradient(vx, vy, vx + vw, vy + vh); g.addColorStop(0, "#1E3A8A"); g.addColorStop(1, "#0EA5E9"); D.box(c, vx, vy, vw, vh, 12, g); }
    const dark = st.cur === "root", list = kids(st, st.cur), cs = port ? 78 : 92, cols = Math.floor((vw - 16) / cs);
    list.forEach((k, i) => { const x = vx + 10 + (i % cols) * cs, y = vy + 12 + Math.floor(i / cols) * (cs + 8), dr = m.drag && m.drag.k === k && m.drag.moved, hv = m.drag && m.drag.over === k && m.drag.k !== k;
      if (dr) c.globalAlpha = .3; if (m.sel === k) D.box(c, x + 2, y - 2, cs - 4, cs + 6, 8, dark ? "rgba(255,255,255,.18)" : "#DBEAFE");
      icon(c, st, k, x + cs * .2, y, cs * .6, hv); const nm = st.n[k].n; H.wrap(c, nm.replace(/_/g, "_ "), cs - 6, 10).slice(0, 2).forEach((l, j) => T(c, l.replace(/_ /g, "_"), x + cs / 2, y + cs * .64 + 6 + j * 12, { s: 10, b: 1, c: dark ? "#fff" : "#0F172A" })); c.globalAlpha = 1;
      m.items.push([k, x + 4, y, cs - 8, cs + 4]); if (isD(st, k)) m.drops.push([k, x + 4, y, cs - 8, cs * .7]); });
    if (!list.length) T(c, "Priečinok je prázdny – sem môžeš potiahnuť súbory", vx + vw / 2, vy + vh / 2, { s: 12, c: dark ? "#fff" : "#94A3B8" });
    // kôš
    const tr = [vx + vw - 64, vy + vh - 70, 54, 60], hvT = m.drag && m.drag.over === "trash"; D.box(c, tr[0], tr[1], tr[2], tr[3], 10, hvT ? "#FEE2E2" : "rgba(255,255,255,.85)", hvT ? "#EF4444" : "#CBD5E1", 1.2); D.e(c, "🗑️", tr[0] + 27, tr[1] + 24, 24); T(c, "Kôš", tr[0] + 27, tr[1] + 50, { s: 9.5, b: 1, c: "#475569" }); m.drops.push(["trash", ...tr]);
    // spodná lišta: nový priečinok
    const [ox, oy, ow, oh] = L.bot; T(c, "📁 Nový priečinok:", ox, oy + (port ? -6 : 10), { s: 11.5, b: 1, a: "left" });
    const nw = port ? (ow - 25) / 6 : (ow - 140 - 25) / 6; NAMES.forEach((n, i) => H.btn(c, m, "mk:" + n, [ox + (port ? 0 : 130) + i * (nw + 5), oy + (port ? 4 : 0), nw, 28], n, { s: port ? 9 : 11, en: !kids(st, st.cur).some(k => st.n[k].n === n) }));
    if (!port) T(c, `Na ploche voľne: ${C.loose} súbory · správne zatriedené: ${C.right} / ${C.total}`, ox, oy + 44, { s: 10.5, a: "left", c: "#475569" });
    H.btn(c, m, "reset", [port ? bx + bw - 88 : ox + ow - 92, port ? by + 44 : oy + 32, 86, 22], "🔁 Odznova", { s: 10 });
    // ťahaná položka
    if (m.drag && m.drag.moved) { const s = port ? 46 : 56; c.globalAlpha = .9; icon(c, st, m.drag.k, m.drag.x - s / 2, m.drag.y - s / 2, s, false); c.globalAlpha = 1; if (m.drag.over) { const ov = m.drag.over; T(c, ov === "trash" ? "→ do koša" : "→ do " + (ov === "root" ? "Plocha" : st.n[ov].n), m.drag.x + 34, m.drag.y - 26, { s: 11, b: 1, a: "left", c: ov === "trash" ? "#B91C1C" : "#15803D" }); } }
    if (m.sel && st.n[m.sel]) { const p = fullPath(st, m.sel); D.box(c, vx + 8, vy + vh - 30, vw - 84, 22, 6, "rgba(15,23,42,.8)"); c.save(); c.beginPath(); c.rect(vx + 8, vy + vh - 30, vw - 84, 22); c.clip(); T(c, "📍 " + p, vx + 16, vy + vh - 19, { s: 10, a: "left", c: "#fff" }); c.restore(); }
    H.toast(c, W, m, t);
    const done = C.loose === 0 && C.right === C.total;
    D.status(c, W, Hh, done ? (C.sub ? "🏆 Dokonalý poriadok – aj Škola má podpriečinky Dejepis a Matematika!" : "✅ Plocha je uprataná! Skús v Škole urobiť podpriečinky Dejepis a Matematika.") : "🖐️ Vytvor priečinky a ťahaj do nich súbory. Dvojitým ťuknutím priečinok otvoríš.", done ? "ok" : "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), it = (m.items || []).find(q => H.inR(x, y, [q[1], q[2], q[3], q[4]])), drop = () => { const d = (m.drops || []).slice().reverse().find(q => H.inR(x, y, [q[1], q[2], q[3], q[4]])); return d ? d[0] : null; };
    if (type === "hover" || type === "hit") return !!(u || it);
    if (type === "down") { H.ac(); if (it) { m.drag = { k: it[0], x, y, x0: x, y0: y, moved: false }; return true; } if (u) { m.tap = u[0]; return true; } m.sel = null; return false; }
    if (type === "move") { if (m.drag) { m.drag.x = x; m.drag.y = y; if (Math.hypot(x - m.drag.x0, y - m.drag.y0) > 8) m.drag.moved = true; const o = drop(); m.drag.over = o && o !== m.drag.k && o !== st.n[m.drag.k].p ? o : (o === "trash" ? o : null); } return true; }
    if (type === "up" || type === "cancel") {
      if (m.drag) { const d = m.drag; m.drag = null; if (type !== "up") return true;
        if (!d.moved) { if (m.sel === d.k && t - (m.selT || 0) < .5 && isD(st, d.k)) { window.SIMDU.fire(tid, "cd", d.k); H.snd.tap(); m.sel = null; } else { m.sel = d.k; m.selT = t; } return true; }
        const o = d.over; if (!o) return true;
        if (o === "trash") { window.SIMDU.fire(tid, "del", d.k); H.tone(300, .12, 0, .04); H.say(m, `🗑️ ${st.n[d.k] ? "" : ""}Presunuté do koša`, "ok", t); if (m.sel === d.k) m.sel = null; return true; }
        if (window.SIMDU.fire(tid, "mv", d.k + ">" + o) === false) { H.say(m, "Sem sa to presunúť nedá (rovnaký názov alebo priečinok do seba).", "bad", t); H.snd.bad(); }
        else { H.snd.click(); m.sel = d.k; m.selT = 0; }
        return true; }
      const tp = m.tap; m.tap = null; if (type !== "up" || !u || u[0] !== tp) return true; const [k, v] = tp.split(":");
      if (k === "cd") { window.SIMDU.fire(tid, "cd", v); H.snd.tap(); m.sel = null; }
      else if (k === "up") { window.SIMDU.fire(tid, "cd", st.n[st.cur] ? st.n[st.cur].p : "root"); H.snd.tap(); m.sel = null; }
      else if (k === "mk") { if (window.SIMDU.fire(tid, "mk", v) !== false) { H.snd.ok(); H.say(m, `📁 Priečinok „${v}“ vytvorený v ${st.cur === "root" ? "Plocha" : st.n[st.cur].n}`, "ok", t); } }
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.sel = null; }
      return true; }
    return false;
  }
  SIMS.h_subory = {
    name: "Upratovanie v Prieskumníkovi", ic: "🗂️",
    intro: "Janina <b>plocha</b> je plná neporiadku. Vytvor <b>priečinky</b> a súbory do nich <b>ťahaj</b> – ako v skutočnom Prieskumníkovi. Vľavo vidíš <b>strom priečinkov</b>, hore <b>cestu</b> (C:\\…), a keď ťukneš na súbor, ukáže sa jeho celá adresa.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 600, "🖐️ Súbor alebo priečinok chyť a pusti na priečinok, do stromu alebo na cestu hore. Dvojité ťuknutie priečinok otvorí."); },
    snap(st) { N(st); const C = check(st); return { loose: C.loose, right: C.right, total: C.total, sub: C.sub }; },
    desc: s => `voľných na ploche ${s.loose}, správne ${s.right}/${s.total}${s.sub ? ", Škola má podpriečinky" : ""}`,
    goals: { a: [
      G("Uprac plochu: <b>žiadny súbor</b> nesmie ostať voľne a každý musí byť v správnom priečinku (Fotky, Videá, Hudba, Škola).", s => s.loose === 0 && s.right === s.total, "vytvor 4 priečinky a ťahaj do nich: jpg → Fotky, mp4 → Videá, mp3 → Hudba, dokumenty → Škola"),
      G("V priečinku <b>Škola</b> vytvor podpriečinky <b>Dejepis</b> a <b>Matematika</b> a daj do nich referát z dejepisu a úlohu z matiky.", s => s.sub, "otvor Škola, vytvor Dejepis a Matematika, presuň súbory"),
      Q("Čo je <b>cesta</b> k súboru?", ["Adresa súboru – postupnosť priečinkov od disku až k súboru", "Názov súboru s príponou", "Veľkosť súboru", "Program, ktorý súbor otvára"], "napr. C:\\Používatelia\\Jana\\Plocha\\Škola\\Dejepis\\referat_dejepis.docx")] },
    memo: ["<b>Priečinok</b> (zložka) môže obsahovať súbory aj ďalšie priečinky → vzniká <b>strom</b>.", "<b>Cesta</b> = adresa súboru: C:\\Používatelia\\Jana\\Plocha\\Škola\\…", "Dobrý poriadok: priečinky podľa <b>typu</b> alebo <b>témy</b>, výstižné názvy."],
    vedel: "V Linuxe a na Macu sa v ceste používa lomka / namiesto spätnej lomky \\ – napríklad /home/jana/Skola.",
    an: { w: 800, h: 600, pw: 380, ph: 980, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Mini Excel (Tercia 5.2 – funkcie SUM, AVERAGE, MIN, MAX, COUNT) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const COLS = ["A", "B", "C", "D", "E"], ROWS = 9;
  const DATA = { A1: "Meno", B1: "Mat", C1: "Slj", D1: "Inf", E1: "Priemer", A2: "Adam", B2: 1, C2: 2, D2: 1, A3: "Bea", B3: 3, C3: 2, D3: 2, A4: "Cyril", B4: 2, D4: 1, A5: "Dana", B5: 1, C5: 1, D5: 1, A6: "Ema", B6: 4, C6: 3, D6: 2, A7: "Filip", B7: 2, C7: 2, D7: 3, A8: "Počet známok", A9: "Najlepšia" };
  const EDIT = c => /^E[2-7]$/.test(c) || /^[B-D][89]$/.test(c);
  const init = () => ({ f: {}, sel: "E2", runs: 0 });
  const N = st => H.norm(st, "f", init);
  function act(st, a, v) {
    N(st);
    if (a === "set") { const i = v.indexOf("|"), c = v.slice(0, i), x = v.slice(i + 1); if (!EDIT(c) || x.length > 40) return false; if (x) st.f[c] = x; else delete st.f[c]; return "save"; }
    if (a === "sel") { if (!/^[A-E][1-9]$/.test(v)) return false; st.sel = v; return "save"; }
    if (a === "fill") { const [src, dst] = v.split(">"); if (!st.f[src]) return false; const r0 = +src.slice(1), c0 = src.charCodeAt(0); dst.split(",").forEach(d => { if (!EDIT(d)) return; st.f[d] = shift(st.f[src], +d.slice(1) - r0, d.charCodeAt(0) - c0); }); return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  const shift = (f, dr, dc) => f.replace(/(\$?)([A-Z])(\$?)(\d+)/g, (m, a, c, b, r) => (a ? a + c : String.fromCharCode(c.charCodeAt(0) + dc)) + (b ? b + r : +r + dr));
  /* --- výpočet --- */
  function evalAll(st) { const V = {}, busy = {};
    const get = c => { if (V[c] !== undefined) return V[c]; if (st.f[c] != null) { if (busy[c]) return "#CYKLUS!"; busy[c] = 1; V[c] = calc(st.f[c]); busy[c] = 0; return V[c]; } return DATA[c] === undefined ? null : DATA[c]; };
    function calc(src) { if (!src.startsWith("=")) { const n = parseFloat(src.replace(",", ".")); return isNaN(n) ? src : n; }
      const s = src.slice(1).toUpperCase().replace(/\$/g, ""); let i = 0; const err = e => { throw e; };
      const peek = () => s[i], ws = () => { while (s[i] === " ") i++; };
      const range = (a, b) => { const c1 = a.charCodeAt(0), c2 = b.charCodeAt(0), r1 = +a.slice(1), r2 = +b.slice(1), o = []; for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) o.push(String.fromCharCode(c) + r); return o; };
      function prim() { ws(); let m;
        if (peek() === "(") { i++; const v = expr(); ws(); if (peek() !== ")") err("#HODNOTA!"); i++; return v; }
        if (peek() === "-") { i++; return -num(prim()); }
        if ((m = /^\d+([.,]\d+)?/.exec(s.slice(i)))) { i += m[0].length; return parseFloat(m[0].replace(",", ".")); }
        if ((m = /^([A-Z]+)\(/.exec(s.slice(i))) && !/^[A-E][1-9]/.test(s.slice(i))) { const fn = m[1]; i += m[0].length; const args = []; ws(); if (peek() !== ")") { do { ws(); if (peek() === ";" || peek() === ",") i++; ws(); const r = /^([A-Z])(\d+):([A-Z])(\d+)/.exec(s.slice(i)); if (r) { i += r[0].length; range(r[1] + r[2], r[3] + r[4]).forEach(c => args.push(get(c))); } else args.push(expr()); ws(); } while (peek() === ";" || peek() === ","); }
          ws(); if (peek() !== ")") err("#HODNOTA!"); i++;
          if (args.some(a => typeof a === "string" && a.startsWith("#"))) err(args.find(a => typeof a === "string" && a.startsWith("#")));
          const nums = args.filter(a => typeof a === "number");
          if (fn === "SUM") return nums.reduce((a, b) => a + b, 0); if (fn === "COUNT") return nums.length; if (fn === "MIN") return nums.length ? Math.min(...nums) : 0; if (fn === "MAX") return nums.length ? Math.max(...nums) : 0;
          if (fn === "AVERAGE") { if (!nums.length) err("#DELENIE0!"); return nums.reduce((a, b) => a + b, 0) / nums.length; } err("#NÁZOV?"); }
        if ((m = /^([A-Z])(\d+)/.exec(s.slice(i)))) { i += m[0].length; if (!/^[A-E]$/.test(m[1]) || +m[2] < 1 || +m[2] > ROWS) err("#ODKAZ!"); const v = get(m[1] + m[2]); if (typeof v === "string" && v.startsWith("#")) err(v); return v == null ? 0 : v; }
        err("#NÁZOV?"); }
      const num = v => typeof v === "number" ? v : err("#HODNOTA!");
      function term() { let v = prim(); ws(); while (peek() === "*" || peek() === "/") { const o = s[i++], r = num(prim()); if (o === "/") { if (r === 0) err("#DELENIE0!"); v = num(v) / r; } else v = num(v) * r; ws(); } return v; }
      function expr() { let v = term(); ws(); while (peek() === "+" || peek() === "-") { const o = s[i++], r = num(term()); v = o === "+" ? num(v) + r : num(v) - r; ws(); } return v; }
      try { const v = expr(); ws(); if (i < s.length) return "#HODNOTA!"; return v; } catch (e) { return typeof e === "string" ? e : "#HODNOTA!"; } }
    COLS.forEach(c => { for (let r = 1; r <= ROWS; r++) get(c + r); }); return V; }
  const show = v => v == null ? "" : typeof v === "number" ? (Math.round(v * 100) / 100).toString().replace(".", ",") : v;
  function check(st, V) { const avg = r => { const n = ["B", "C", "D"].map(c => DATA[c + r]).filter(x => typeof x === "number"); return n.reduce((a, b) => a + b, 0) / n.length; };
    const g1 = [2, 3, 4, 5, 6, 7].every(r => typeof V["E" + r] === "number" && Math.abs(V["E" + r] - avg(r)) < 1e-9 && /AVERAGE/i.test(st.f["E" + r] || ""));
    const g2 = ["B", "C", "D"].every(c => { const n = [2, 3, 4, 5, 6, 7].filter(r => typeof DATA[c + r] === "number").length; return V[c + 8] === n && /COUNT/i.test(st.f[c + 8] || ""); });
    const g3 = ["B", "C", "D"].every(c => { const mn = Math.min(...[2, 3, 4, 5, 6, 7].map(r => DATA[c + r]).filter(x => typeof x === "number")); return V[c + 9] === mn && /MIN/i.test(st.f[c + 9] || ""); });
    return { g1, g2, g3, n1: [2, 3, 4, 5, 6, 7].filter(r => typeof V["E" + r] === "number" && Math.abs(V["E" + r] - avg(r)) < 1e-9).length }; }
  const LAY = { l: { W: 800, H: 600, fx: [12, 12, 776, 40], gr: [12, 60, 0, 0], cw: [30, 120, 80, 80, 80, 104], rh: 36, pn: [532, 60, 256, 500] }, p: { W: 380, H: 1030, fx: [12, 12, 356, 40], gr: [12, 60, 0, 0], cw: [24, 84, 54, 54, 54, 86], rh: 34, pn: [12, 420, 356, 570] } };
  const cellRect = (L, c, r) => { const ci = COLS.indexOf(c); let x = L.gr[0] + L.cw[0]; for (let k = 0; k < ci; k++) x += L.cw[k + 1]; return [x, L.gr[1] + L.rh + (r - 1) * L.rh, L.cw[ci + 1], L.rh]; };
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; const V = evalAll(st), C = check(st, V);
    if (m.ed == null) m.ed = null;
    D.bg(c, W, Hh, "#F0FDF4", "#FAFAFA");
    // riadok vzorcov
    const [fx, fy, fw, fh] = L.fx; D.box(c, fx, fy, fw, fh, 8, "#fff", "#CBD5E1", 1); D.box(c, fx + 4, fy + 6, 52, fh - 12, 6, "#F1F5F9"); T(c, st.sel, fx + 30, fy + fh / 2, { s: 13, b: 1, c: "#166534" }); T(c, "fx", fx + 72, fy + fh / 2, { s: 13, b: 1, c: "#64748B" });
    const content = m.ed != null ? m.ed : (st.f[st.sel] != null ? st.f[st.sel] : show(DATA[st.sel]));
    T(c, content + (m.ed != null && Math.floor(t * 2) % 2 ? "|" : ""), fx + 92, fy + fh / 2, { s: 14, a: "left", c: m.ed != null ? "#0F172A" : "#334155" });
    if (m.ed != null) { c.strokeStyle = "#16A34A"; c.lineWidth = 2; D.rr(c, fx + 86, fy + 4, fw - 92, fh - 8, 6); c.stroke(); }
    // mriežka
    const gx = L.gr[0], gy = L.gr[1]; const totW = L.cw.reduce((a, b) => a + b, 0);
    D.box(c, gx, gy, totW, L.rh * (ROWS + 1), 4, "#fff", "#94A3B8", 1);
    c.fillStyle = "#F1F5F9"; c.fillRect(gx, gy, totW, L.rh); c.fillRect(gx, gy, L.cw[0], L.rh * (ROWS + 1));
    COLS.forEach(cl => { const r = cellRect(L, cl, 1); T(c, cl, r[0] + r[2] / 2, gy + L.rh / 2, { s: 12, b: 1, c: "#475569" }); });
    const refs = new Set(); const live = m.ed != null ? m.ed : st.f[st.sel]; if (live && live.startsWith("=")) { (live.toUpperCase().match(/[A-E][1-9](:[A-E][1-9])?/g) || []).forEach(rf => { const [a, b] = rf.split(":"); if (!b) refs.add(a); else { for (let cc = Math.min(a.charCodeAt(0), b.charCodeAt(0)); cc <= Math.max(a.charCodeAt(0), b.charCodeAt(0)); cc++) for (let rr = Math.min(+a.slice(1), +b.slice(1)); rr <= Math.max(+a.slice(1), +b.slice(1)); rr++) refs.add(String.fromCharCode(cc) + rr); } }); }
    const fillSet = new Set(m.fill ? m.fill.cells : []);
    for (let r = 1; r <= ROWS; r++) { T(c, String(r), gx + L.cw[0] / 2, gy + L.rh * r + L.rh / 2, { s: 11, b: 1, c: "#475569" });
      COLS.forEach(cl => { const id = cl + r, R = cellRect(L, cl, r), v = st.f[id] != null ? V[id] : DATA[id], ed = EDIT(id), head = r === 1 || cl === "A";
        if (head) { c.fillStyle = r === 1 ? "#DCFCE7" : "#F8FAFC"; c.fillRect(R[0], R[1], R[2], R[3]); } else if (ed && st.f[id] == null) { c.fillStyle = "#FEFCE8"; c.fillRect(R[0], R[1], R[2], R[3]); }
        if (refs.has(id)) { c.fillStyle = "rgba(37,99,235,.12)"; c.fillRect(R[0], R[1], R[2], R[3]); }
        if (fillSet.has(id)) { c.fillStyle = "rgba(22,163,74,.15)"; c.fillRect(R[0], R[1], R[2], R[3]); }
        c.strokeStyle = "#E2E8F0"; c.lineWidth = 1; c.strokeRect(R[0], R[1], R[2], R[3]);
        const isErr = typeof v === "string" && v.startsWith("#"), txt = show(v);
        c.save(); c.beginPath(); c.rect(R[0] + 2, R[1], R[2] - 4, R[3]); c.clip();
        T(c, txt, typeof v === "number" ? R[0] + R[2] - 6 : R[0] + 6, R[1] + R[3] / 2, { s: port ? 11.5 : 13, b: head ? 1 : 0, a: typeof v === "number" ? "right" : "left", c: isErr ? "#DC2626" : st.f[id] != null ? "#166534" : "#0F172A" }); c.restore();
        if (isErr) D.e(c, "⚠️", R[0] + 9, R[1] + 9, 9);
        m.ui.push(["cell:" + id, R[0], R[1], R[2], R[3]]); }); }
    // výber + úchyt
    if (refs.size && m.ed != null) { c.setLineDash([5, 3]); c.strokeStyle = "#2563EB"; c.lineWidth = 2; const a = [...refs]; const rs = a.map(x => cellRect(L, x[0], +x.slice(1))), x1 = Math.min(...rs.map(q => q[0])), y1 = Math.min(...rs.map(q => q[1])), x2 = Math.max(...rs.map(q => q[0] + q[2])), y2 = Math.max(...rs.map(q => q[1] + q[3])); c.strokeRect(x1, y1, x2 - x1, y2 - y1); c.setLineDash([]); }
    const S = cellRect(L, st.sel[0], +st.sel.slice(1)); c.strokeStyle = "#16A34A"; c.lineWidth = 2.5; c.strokeRect(S[0], S[1], S[2], S[3]);
    if (st.f[st.sel] && m.ed == null) { c.fillStyle = "#16A34A"; c.fillRect(S[0] + S[2] - 5, S[1] + S[3] - 5, 10, 10); c.strokeStyle = "#fff"; c.lineWidth = 1.5; c.strokeRect(S[0] + S[2] - 5, S[1] + S[3] - 5, 10, 10); m.handle = [S[0] + S[2] - 10, S[1] + S[3] - 10, 20, 20]; } else m.handle = null;
    if (m.rsel) { const rs = [m.rsel.a, m.rsel.b].map(x => cellRect(L, x[0], +x.slice(1))); c.strokeStyle = "#2563EB"; c.lineWidth = 2.5; c.strokeRect(Math.min(rs[0][0], rs[1][0]), Math.min(rs[0][1], rs[1][1]), Math.max(rs[0][0] + rs[0][2], rs[1][0] + rs[1][2]) - Math.min(rs[0][0], rs[1][0]), Math.max(rs[0][1] + rs[0][3], rs[1][1] + rs[1][3]) - Math.min(rs[0][1], rs[1][1])); }
    // panel s funkciami
    const [px, py, pw, ph] = L.pn, ox = port ? px : px; D.box(c, px, py, pw, ph, 12, "#fff", "#CBD5E1", 1);
    let y = py + 16; T(c, "🧮 Vzorec pre bunku " + st.sel, px + 12, y, { s: 13, b: 1, a: "left" }); y += 18;
    const en = EDIT(st.sel), bw = (pw - 24 - 8) / 2;
    ["SUM", "AVERAGE", "MIN", "MAX", "COUNT"].forEach((f, i) => H.btn(c, m, "fn:" + f, [px + 12 + (i % 2) * (bw + 8), y + Math.floor(i / 2) * 34, bw, 28], "=" + f + "(", { en, s: 11.5, col: "#16A34A" })); y += 3 * 34;
    const ops = [["(", "("], [")", ")"], [":", ":"], ["+", "+"], ["/", "/"], ["3", "3"], ["bs", "⌫"]], ow = (pw - 24 - 6 * 5) / 7; ops.forEach(([k, lb], i) => H.btn(c, m, "op:" + k, [px + 12 + i * (ow + 5), y, ow, 28], lb, { en: en && m.ed != null, s: 12 })); y += 36;
    H.btn(c, m, "ok", [px + 12, y, bw, 32], "✓ Enter", { on: true, col: "#16A34A", en: m.ed != null, s: 12 }); H.btn(c, m, "clr", [px + 20 + bw, y, bw, 32], "✖ Vymazať bunku", { en: en && !!st.f[st.sel], s: 11 }); y += 42;
    H.wrap(c, m.ed != null ? "👉 Teraz ťahaj myšou po bunkách v tabuľke – rozsah sa vloží do vzorca (napr. B2:D2). Potom ✓ Enter." : en ? "👉 Vyber funkciu. Hotový vzorec skopíruješ ťahaním zeleného štvorčeka v rohu bunky nadol." : "🔒 Toto sú údaje. Vzorce píš do žltých buniek.", pw - 24, 11).forEach(l => { T(c, l, px + 12, y, { s: 11, a: "left", c: "#475569" }); y += 15; }); y += 8;
    if (!port) { T(c, "⌨️ Môžeš písať aj na klávesnici.", px + 12, y, { s: 10.5, a: "left", c: "#64748B" }); y += 22; }
    T(c, "🎯 Úlohy", px + 12, y, { s: 12, b: 1, a: "left" }); y += 18;
    [[C.g1, `Priemery v E2:E7 (AVERAGE) – ${C.n1}/6`], [C.g2, "Počet známok B8:D8 (COUNT)"], [C.g3, "Najlepšia známka B9:D9 (MIN)"]].forEach(([ok, lb]) => { T(c, (ok ? "✅ " : "⬜ ") + lb, px + 14, y, { s: 11, a: "left", c: ok ? "#15803D" : "#334155" }); y += 18; });
    H.btn(c, m, "reset", [px + pw - 96, py + ph - 32, 86, 24], "🔁 Odznova", { s: 10 });
    H.toast(c, W, m, t);
    const anyErr = Object.values(V).some(v => typeof v === "string" && v.startsWith("#"));
    D.status(c, W, Hh, C.g1 && C.g2 && C.g3 ? "🏆 Všetky vzorce sedia – si majster tabuliek!" : anyErr ? "⚠️ V tabuľke je chyba (#…). Klikni na bunku a pozri sa na vzorec." : "🖐️ Klikni na žltú bunku, vyber funkciu a ťahaním označ rozsah.", C.g1 && C.g2 && C.g3 ? "ok" : anyErr ? "warn" : "");
    if (m.kbdArmed !== st.sel) { m.kbdArmed = st.sel; }
  }
  function commit(m, st, tid, t) { if (m.ed == null) return; let s = m.ed.trim(); if (s.startsWith("=")) { const op = (s.match(/\(/g) || []).length - (s.match(/\)/g) || []).length; if (op > 0) s += ")".repeat(op); }
    window.SIMDU.fire(tid, "set", st.sel + "|" + s); m.ed = null; const V = evalAll(st), v = V[st.sel];
    if (typeof v === "string" && v.startsWith("#")) { H.say(m, { "#DELENIE0!": "#DELENIE0! = delíš nulou alebo priemer z prázdnych buniek", "#NÁZOV?": "#NÁZOV? = Excel nepozná túto funkciu", "#ODKAZ!": "#ODKAZ! = odkaz na neexistujúcu bunku", "#HODNOTA!": "#HODNOTA! = vzorec je zle zapísaný alebo počíta s textom" }[v] || v, "bad", t); H.snd.bad(); }
    else { H.snd.ok(); if (/^E4$/.test(st.sel) && /\/\s*3/.test(s)) H.say(m, "🤔 Cyril nemá známku zo Slj – delenie 3 dá zlý priemer. AVERAGE prázdne bunky vynechá!", "bad", t); } }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), cell = u && u[0].startsWith("cell:") ? u[0].slice(5) : null;
    if (type === "down") H.kbd(tid, (key) => { if (!EDIT(st.sel)) return false; if (key === "Enter") { commit(m, st, tid, performance.now() / 1000); return; } if (key === "Escape") { m.ed = null; return; } if (key === "Backspace") { if (m.ed != null) m.ed = m.ed.slice(0, -1); return; } if (key.length === 1 && /[0-9A-Za-z()=:+\-*/;,.$ ]/.test(key)) { m.ed = (m.ed == null ? "" : m.ed) + key.toUpperCase(); return; } return false; });
    if (type === "hover" || type === "hit") return !!(u || (m.handle && H.inR(x, y, m.handle)));
    if (type === "down") { H.ac();
      if (m.handle && H.inR(x, y, m.handle)) { m.fill = { src: st.sel, cells: [] }; return true; }
      if (cell && m.ed != null && m.ed.startsWith("=") && /[(:+\-*/;,]$/.test(m.ed)) { m.rsel = { a: cell, b: cell }; return true; }
      if (u) { m.tap = u[0]; return true; } return false; }
    if (type === "move") {
      if (m.fill && cell) { const s = m.fill.src, sc = s[0], sr = +s.slice(1), cc = cell[0], cr = +cell.slice(1), out = []; if (cc === sc) for (let r = Math.min(sr, cr); r <= Math.max(sr, cr); r++) { if (r !== sr) out.push(sc + r); } else if (cr === sr) for (let k = Math.min(sc.charCodeAt(0), cc.charCodeAt(0)); k <= Math.max(sc.charCodeAt(0), cc.charCodeAt(0)); k++) { const id = String.fromCharCode(k) + sr; if (id !== s) out.push(id); } m.fill.cells = out; }
      if (m.rsel && cell) m.rsel.b = cell; return true; }
    if (type === "up" || type === "cancel") {
      if (m.fill) { const f = m.fill; m.fill = null; if (type === "up" && f.cells.length) { const okc = f.cells.filter(EDIT); window.SIMDU.fire(tid, "fill", f.src + ">" + okc.join(",")); H.snd.click(); H.say(m, `📋 Vzorec skopírovaný do ${okc.length} ${okc.length === 1 ? "bunky" : "buniek"} – odkazy sa posunuli`, "ok", t); } return true; }
      if (m.rsel) { const r = m.rsel; m.rsel = null; if (type === "up") { m.ed += r.a === r.b ? r.a : r.a + ":" + r.b; H.snd.tap(); } return true; }
      const tp = m.tap; m.tap = null; if (type !== "up" || !u || u[0] !== tp) return true; const [k, v] = tp.split(":");
      if (k === "cell") { if (m.ed != null) commit(m, st, tid, t); window.SIMDU.fire(tid, "sel", v); H.snd.tap(); }
      else if (k === "fn") { m.ed = "=" + v + "("; H.snd.tap(); }
      else if (k === "op") { if (v === "bs") m.ed = m.ed.slice(0, -1); else m.ed += v; H.snd.tap(); }
      else if (k === "ok") commit(m, st, tid, t);
      else if (k === "clr") { window.SIMDU.fire(tid, "set", st.sel + "|"); m.ed = null; H.snd.tap(); }
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.ed = null; }
      return true; }
    return false;
  }
  SIMS.h_excel = {
    name: "Mini Excel – vzorce naživo", ic: "📊",
    intro: "Si v <b>tabuľkovom editore</b> ako v Exceli. V tabuľke sú známky žiakov. Do žltých buniek napíš <b>vzorce</b> s funkciami <b>AVERAGE, COUNT, MIN</b> – vyber funkciu, <b>ťahaním označ rozsah</b> a vzorec potom skopíruj <b>zeleným úchytom</b> nadol. Pozor na chyby typu <b>#DELENIE0!</b>",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 600, "🖐️ Rozsah označíš ťahaním po bunkách. Zelený štvorček v rohu bunky ťahaj nadol – vzorec sa skopíruje. Na počítači môžeš vzorec aj písať."); },
    snap(st) { N(st); const V = evalAll(st), C = check(st, V); return { g1: C.g1, g2: C.g2, g3: C.g3, n1: C.n1, err: Object.values(V).filter(v => typeof v === "string" && v.startsWith("#")).length }; },
    desc: s => `priemery ${s.n1}/6${s.g2 ? ", COUNT ✓" : ""}${s.g3 ? ", MIN ✓" : ""}${s.err ? `, chyby ${s.err}` : ""}`,
    goals: { a: [
      G("Do stĺpca E vypočítaj <b>priemer</b> každého žiaka funkciou <b>AVERAGE</b> (E2:E7) – ideálne jedným vzorcom skopírovaným nadol.", s => s.g1, "E2: =AVERAGE(B2:D2), potom zelený úchyt ťahaj po E7"),
      G("Do riadku 8 zisti <b>počet známok</b> v každom predmete funkciou <b>COUNT</b> (B8:D8).", s => s.g2, "B8: =COUNT(B2:B7) a skopíruj doprava po D8 – Cyril nemá známku zo Slj"),
      Q("Cyril nemá známku zo slovenčiny (prázdna bunka). Prečo je <b>=AVERAGE(B4:D4)</b> lepšie ako <b>=(B4+C4+D4)/3</b>?", ["AVERAGE prázdne bunky vynechá, delenie 3 by dalo zlý priemer", "AVERAGE je kratšie, inak je to rovnaké", "Delenie v Exceli nefunguje", "AVERAGE zaokrúhľuje"], "priemer z 2 známok, nie z 3")] },
    memo: ["Vzorec začína znakom <b>=</b>. Rozsah buniek: <b>B2:D2</b>.", "<b>SUM</b> súčet · <b>AVERAGE</b> priemer · <b>MIN/MAX</b> najmenšia/najväčšia · <b>COUNT</b> počet čísel.", "Pri kopírovaní sa odkazy <b>posúvajú</b> (relatívne odkazy). Chyba <b>#DELENIE0!</b> = delenie nulou."],
    vedel: "Prvý tabuľkový editor VisiCalc z roku 1979 bol dôvodom, prečo si firmy začali kupovať osobné počítače.",
    an: { w: 800, h: 600, pw: 380, ph: 1030, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Ubráň domácu Wi-Fi (1. ročník 9.2 – ochrana IKT) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const OPT = {
    enc: { n: "Šifrovanie Wi-Fi", o: [["open", "Žiadne"], ["wep", "WEP"], ["wpa2", "WPA2"], ["wpa3", "WPA3"]] },
    pw: { n: "Heslo Wi-Fi", o: [["12345678", "12345678"], ["rodina2024", "rodina2024"], ["long", "Pes-Rex-skáče-cez-plot!7"]] },
    wps: { n: "WPS (pripojenie tlačidlom/PIN)", o: [["on", "Zapnuté"], ["off", "Vypnuté"]] },
    adm: { n: "Heslo do routera", o: [["admin", "admin / admin"], ["strong", "Vlastné silné heslo"]] },
    remote: { n: "Vzdialená správa z internetu", o: [["on", "Zapnutá"], ["off", "Vypnutá"]] },
    guest: { n: "Sieť pre hostí", o: [["off", "Vypnutá"], ["on", "Zapnutá (oddelená)"]] },
    ssid: { n: "Skryť názov siete (SSID)", o: [["no", "Nie"], ["yes", "Áno"]] }
  };
  const ATT = [
    ["open", "📶 Pripojenie bez hesla", s => s.enc !== "open", "sieť je otvorená – útočník sa pripojí bez hesla", "šifrovanie WPA2/WPA3 – bez hesla sa nepripojí"],
    ["wep", "🔓 Prelomenie šifrovania WEP", s => s.enc !== "wep", "WEP sa dá prelomiť za pár minút", "WPA2/WPA3 sa takto prelomiť nedá"],
    ["dict", "📖 Slovníkový útok na heslo", s => s.enc === "open" || s.enc === "wep" || s.pw === "long", "heslo je v slovníku bežných hesiel", "dlhé heslo nie je v žiadnom slovníku"],
    ["wps", "📌 Útok na PIN cez WPS", s => s.wps === "off", "WPS PIN sa dá uhádnuť za pár hodín", "WPS je vypnuté"],
    ["admin", "🛠️ Prihlásenie do routera z internetu", s => s.remote === "off" || s.adm === "strong", "admin/admin pozná každý útočník", "vzdialená správa je vypnutá alebo heslo je silné"],
    ["fw", "🐛 Stará chyba vo firmvéri", s => s.fw >= 1, "router má zastaraný firmvér so známou dierou", "firmvér je aktualizovaný"]
  ];
  const init = () => ({ enc: "wep", pw: "12345678", wps: "on", adm: "admin", remote: "on", guest: "off", ssid: "no", fw: 0, res: null, runs: 0 });
  const N = st => H.norm(st, "enc", init);
  function act(st, a, v) {
    N(st);
    if (a === "set") { const [k, x] = v.split(":"); if (!OPT[k] || !OPT[k].o.some(o => o[0] === x)) return false; st[k] = x; return "save"; }
    if (a === "fw") { st.fw = 1; return "save"; }
    if (a === "res") { const r = v.split(","); st.res = { ok: +r[0], tot: +r[1], guest: st.guest === "on", ssid: st.ssid }; return true; }
    if (a === "reset") { H.reset(st, init); return true; }
    return false;
  }
  const LAY = { l: { W: 800, H: 640, adm: [12, 12, 392, 580], arena: [416, 12, 372, 580] }, p: { W: 380, H: 1250, adm: [12, 12, 356, 600], arena: [12, 624, 356, 580] } };
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = [];
    D.bg(c, W, Hh, "#EEF2FF", "#F8FAFC");
    /* administrácia routera */
    const [ax, ay, aw, ah] = L.adm; D.box(c, ax, ay, aw, ah, 14, "#fff", "#CBD5E1", 1.2);
    D.box(c, ax, ay, aw, 36, 14, "#1E293B"); c.fillStyle = "#1E293B"; c.fillRect(ax, ay + 20, aw, 16); T(c, "🌐 192.168.1.1 – Nastavenia routera", ax + 14, ay + 18, { s: 12, b: 1, a: "left", c: "#E2E8F0" });
    let y = ay + 52; const run = m.run && !m.run.done;
    Object.keys(OPT).forEach(k => { const O = OPT[k]; T(c, O.n, ax + 14, y, { s: 11.5, b: 1, a: "left", c: "#334155" }); y += 10;
      if (k === "pw" && (st.enc === "open")) { T(c, "(otvorená sieť nemá heslo)", ax + 14, y + 10, { s: 10.5, a: "left", c: "#94A3B8" }); y += 28; return; }
      const n = O.o.length, bw = (aw - 28 - (n - 1) * 6) / n; O.o.forEach(([v, lb], i) => H.btn(c, m, `set:${k}:${v}`, [ax + 14 + i * (bw + 6), y, bw, 26], lb, { on: st[k] === v, col: "#2563EB", en: !run, s: lb.length > 16 ? 9 : 10.5 })); y += 34; });
    // firmvér
    T(c, "Firmvér routera", ax + 14, y, { s: 11.5, b: 1, a: "left", c: "#334155" }); y += 10;
    const up = m.upd && t - m.upd < 2.2; if (st.fw) { D.box(c, ax + 14, y, aw - 28, 28, 8, "#DCFCE7"); T(c, "✅ v3.8.2 – najnovšia verzia", ax + 26, y + 14, { s: 11, b: 1, a: "left", c: "#166534" }); }
    else if (up) { const u = (t - m.upd) / 2.2; D.box(c, ax + 14, y, aw - 28, 28, 8, "#E2E8F0"); D.box(c, ax + 14, y, (aw - 28) * u, 28, 8, "#38BDF8"); T(c, `Aktualizujem… ${Math.round(u * 100)} %`, ax + aw / 2, y + 14, { s: 11, b: 1 }); if (u >= .99) { window.SIMDU.fire(m.tid, "fw", "1"); H.snd.ok(); } }
    else { D.box(c, ax + 14, y, aw - 150, 28, 8, "#FEF3C7"); T(c, "⚠️ v1.0.4 (z roku 2019)", ax + 24, y + 14, { s: 11, b: 1, a: "left", c: "#92400E" }); H.btn(c, m, "fw", [ax + aw - 130, y, 116, 28], "⬆ Aktualizovať", { on: true, col: "#16A34A", en: !run, s: 11 }); }
    y += 38;
    // pripojené zariadenia
    T(c, "📋 Pripojené zariadenia", ax + 14, y, { s: 11.5, b: 1, a: "left", c: "#334155" }); y += 14;
    const R = m.run, intr = R && R.res && R.res.filter((x, i) => i <= R.idx && !x).length;
    const devs = [["💻", "Notebook – Jana", "hlavná"], ["📱", "Mobil – mama", "hlavná"], ["📺", "Smart TV", "hlavná"]]; if (st.guest === "on") devs.push(["📱", "Mobil – návšteva", "hosť"]); if (intr) devs.push(["😈", "Neznáme zariadenie!", "útočník"]);
    devs.forEach(([ic, n, z], i) => { const bad = z === "útočník"; D.box(c, ax + 14, y, aw - 28, 24, 6, bad ? "#FEE2E2" : "#F8FAFC"); T(c, ic + " " + n, ax + 22, y + 12, { s: 11, a: "left", b: bad ? 1 : 0, c: bad ? "#B91C1C" : "#0F172A" }); T(c, z === "hosť" ? "sieť pre hostí" : z === "útočník" ? "⚠️ cudzí" : "domáca sieť", ax + aw - 22, y + 12, { s: 9.5, a: "right", c: bad ? "#B91C1C" : "#64748B" }); y += 27; });
    H.btn(c, m, "reset", [ax + aw - 96, ay + 7, 86, 22], "🔁 Odznova", { s: 10 });
    /* aréna útoku */
    const [rx, ry, rw, rh] = L.arena; D.box(c, rx, ry, rw, rh, 14, "#0F172A");
    T(c, "😈 Útočník v aute pred domom", rx + 14, ry + 20, { s: 13, b: 1, a: "left", c: "#F8FAFC" });
    const hx = rx + 50, hy = ry + 90, homeX = rx + rw - 70; D.e(c, "🚗", hx, hy, 34); D.e(c, "🧑‍💻", hx + 6, hy - 8, 18); D.e(c, "🏠", homeX, hy - 4, 46);
    // Wi-Fi vlny
    for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(56,189,248,${.5 - i * .14})`; c.lineWidth = 2; c.beginPath(); c.arc(homeX, hy - 10, 30 + i * 18 + (t * 14) % 18, Math.PI * .75, Math.PI * 1.25); c.stroke(); }
    T(c, st.ssid === "yes" ? "„(skrytá sieť)“" : "„Rodina_Novakovci“", homeX, hy + 34, { s: 10, b: 1, c: "#94A3B8" });
    if (st.ssid === "yes" && R) T(c, "👀 útočník vidí skrytú sieť aj tak", (hx + homeX) / 2, hy + 52, { s: 10, b: 1, c: "#FCA5A5" });
    let ly = ry + 168; const cur = R ? R.idx : -1;
    ATT.forEach(([id, n, ok], i) => { const done = R && i < R.idx + (R.done ? 1 : 0), active = R && !R.done && i === cur, res = R && R.res ? R.res[i] : null;
      D.box(c, rx + 12, ly, rw - 24, 48, 10, active ? "#1E293B" : "#111827", active ? "#FBBF24" : done ? (res ? "#16A34A" : "#DC2626") : "#334155", active ? 2 : 1.2);
      T(c, n, rx + 24, ly + 16, { s: 12, b: 1, a: "left", c: "#F1F5F9" });
      if (done) { T(c, res ? "🛡️ ZABLOKOVANÉ" : "💀 PRENIKOL", rx + rw - 24, ly + 16, { s: 11, b: 1, a: "right", c: res ? "#4ADE80" : "#F87171" }); c.save(); c.beginPath(); c.rect(rx + 20, ly + 26, rw - 40, 22); c.clip(); T(c, res ? ATT[i][4] : ATT[i][3], rx + 24, ly + 37, { s: 10, a: "left", c: res ? "#86EFAC" : "#FCA5A5" }); c.restore(); }
      else if (active) { const u = Math.min(1, (t - R.ts) / 1.1); D.box(c, rx + 24, ly + 32, (rw - 48), 6, 3, "#334155"); D.box(c, rx + 24, ly + 32, (rw - 48) * u, 6, 3, "#FBBF24"); T(c, "útočím" + ".".repeat(1 + Math.floor(t * 3) % 3), rx + rw - 24, ly + 16, { s: 10.5, b: 1, a: "right", c: "#FBBF24" });
        const px = D.lerp(hx + 30, homeX - 30, (t * 1.3) % 1); D.e(c, "⚡", px, hy - 12 + Math.sin(t * 9) * 4, 16); }
      else T(c, "čaká", rx + rw - 24, ly + 16, { s: 10.5, a: "right", c: "#64748B" });
      ly += 52; });
    // priebeh útoku
    if (R && !R.done && t - R.ts > 1.2) { R.res[R.idx] = !!ATT[R.idx][2](st); (R.res[R.idx] ? H.snd.ok : H.snd.bad)(); R.idx++; R.ts = t; if (R.idx >= ATT.length) { R.idx = ATT.length - 1; R.done = true; const okN = R.res.filter(Boolean).length; window.SIMDU.fire(m.tid, "res", okN + "," + ATT.length); (okN === ATT.length ? H.snd.win : H.snd.bad)(); } }
    const okN = R ? R.res.filter(Boolean).length : 0;
    if (R && R.done) { D.box(c, rx + 12, ly + 2, rw - 24, 40, 10, okN === ATT.length ? "#14532D" : "#7F1D1D"); T(c, okN === ATT.length ? "🏆 Útočník to vzdal – sieť je v bezpečí!" : `💀 Útočník prenikol ${ATT.length - okN}× – oprav nastavenia a skús znova`, rx + rw / 2, ly + 22, { s: 12, b: 1, c: "#fff" }); }
    H.btn(c, m, "go", [rx + 12, ry + rh - 50, rw - 24, 38], R && !R.done ? "⏳ Útok prebieha…" : "😈 Spustiť útok", { on: true, col: "#DC2626", en: !(R && !R.done), s: 13 });
    H.toast(c, W, m, t);
    D.status(c, W, Hh, R && !R.done ? "😈 Útočník skúša jednu metódu za druhou…" : R && R.done && okN === ATT.length ? "🏆 Všetky útoky zablokované!" : "🛠️ Nastav router a potom spusti útok. Sleduj, ktoré nastavenie ktorý útok zastaví.", R && R.done ? (okN === ATT.length ? "ok" : "bad") : "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y);
    if (type === "hover" || type === "hit") return !!u;
    if (type === "down") { H.ac(); m.tap = u ? u[0] : null; return !!u; }
    if (type === "up") { const tp = m.tap; m.tap = null; if (!u || u[0] !== tp) return true; const [k, a, b] = tp.split(":");
      if (k === "set") { window.SIMDU.fire(tid, "set", a + ":" + b); H.snd.tap(); m.run = null; if (a === "ssid" && b === "yes") H.say(m, "🤔 Skrytie názvu siete je mýtus – útočník ju nájde aj tak.", "bad", t); }
      else if (k === "fw") { m.upd = t; H.snd.tap(); }
      else if (k === "go") { m.run = { idx: 0, ts: t, res: [], done: false }; H.snd.click(); }
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.run = null; m.upd = null; }
      return true; }
    if (type === "cancel") { m.tap = null; return true; }
    return type === "move";
  }
  SIMS.h_wifi = {
    name: "Ubráň domácu Wi-Fi", ic: "🛡️",
    intro: "Pred domom parkuje <b>útočník</b> a chce sa dostať do tvojej Wi-Fi. Si v <b>administrácii routera</b>: nastav šifrovanie, heslo, WPS, heslo do routera, vzdialenú správu a aktualizuj <b>firmvér</b>. Potom spusti útok a sleduj, ktoré nastavenie ktorý útok <b>zastaví</b>.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 640, "👆 Nastavenia meníš ťuknutím. Útok môžeš spúšťať koľkokrát chceš."); },
    snap(st) { N(st); return st.res ? Object.assign({}, st.res) : null; }, need: "Najprv spusti útok.",
    desc: s => `zablokované ${s.ok}/${s.tot} útokov${s.guest ? ", sieť pre hostí zapnutá" : ""}`,
    goals: { a: [
      G("Nastav router tak, aby útočník <b>neprenikol ani raz</b> (6 / 6 zablokovaných).", s => s.ok === s.tot, "WPA2 alebo WPA3, dlhé heslo, WPS vypnúť, silné heslo routera alebo vypnúť vzdialenú správu, aktualizovať firmvér"),
      G("Zablokuj všetky útoky a zapni aj <b>sieť pre hostí</b>, aby návšteva nevidela tvoje zariadenia.", s => s.ok === s.tot && s.guest, "všetko ako vyššie + Sieť pre hostí: Zapnutá"),
      Q("Pomôže proti útočníkovi, keď <b>skryješ názov siete</b> (SSID)?", ["Nie, skrytú sieť útočník nájde jednoduchým programom", "Áno, skrytú sieť nikto nenájde", "Áno, ale len pri WEP", "Áno, je to najlepšia ochrana"], "skrytie SSID nie je zabezpečenie")] },
    memo: ["Používaj šifrovanie <b>WPA2/WPA3</b>, nikdy otvorenú sieť ani WEP.", "Heslo Wi-Fi má byť <b>dlhé</b> (veta), vypni <b>WPS</b> a zmeň heslo <b>admin/admin</b>.", "<b>Aktualizuj firmvér</b> routera a pre návštevu zapni <b>sieť pre hostí</b>."],
    vedel: "Mnohé routery majú na nálepke predvolené heslo – útočníci majú zoznamy takých hesiel pre každý model.",
    an: { w: 800, h: 640, pw: 380, ph: 1250, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Linuxový terminál (2. ročník 2.5 – OS Linux) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const MONO = 'ui-monospace,"Cascadia Code","DejaVu Sans Mono",Consolas,monospace';
  const HOME = "/home/jana";
  const FS0 = { "/": 1, "/home": 1, "/home/jana": 1, "/home/jana/Dokumenty": 1, "/home/jana/Obrazky": 1, "/home/jana/Hudba": 1, "/etc": 1, "/bin": 1, "/home/jana/Dokumenty/leto.jpg": "[obrázok]", "/home/jana/Dokumenty/zoznam.txt": "mlieko\nchlieb\njablká", "/home/jana/Hudba/piesen.mp3": "[hudba]", "/etc/hostname": "ubuntu" };
  const init = () => ({ fs: Object.assign({}, FS0), cwd: HOME, out: ["Vitaj v termináli Ubuntu! Napíš príkaz a stlač Enter. Pomoc: help"], hist: [], pk: [], runs: 0 });
  const N = st => H.norm(st, "fs", init);
  const norm = (cwd, p) => { if (!p) return cwd; if (p === "~") p = HOME; else if (p.startsWith("~/")) p = HOME + p.slice(1); const parts = (p.startsWith("/") ? [] : cwd.split("/").filter(Boolean)); p.split("/").filter(Boolean).forEach(x => { if (x === "..") parts.pop(); else if (x !== ".") parts.push(x); }); return "/" + parts.join("/"); };
  const isDir = (fs, p) => fs[p] === 1, exists = (fs, p) => fs[p] !== undefined;
  const kids = (fs, d) => Object.keys(fs).filter(k => k !== d && k.startsWith(d === "/" ? "/" : d + "/") && !k.slice(d === "/" ? 1 : d.length + 1).includes("/")).map(k => k.split("/").pop()).sort();
  const parent = p => p.split("/").slice(0, -1).join("/") || "/";
  const short = p => p === HOME ? "~" : p.startsWith(HOME + "/") ? "~" + p.slice(HOME.length) : p;
  function run(st, line) {
    const o = [], fs = st.fs, a = line.trim().match(/"[^"]*"|\S+/g) || [], cmd = a[0], args = a.slice(1).map(x => x.replace(/^"|"$/g, ""));
    const P = x => norm(st.cwd, x), E = s => o.push("⛔ " + s);
    if (!cmd) return o;
    if (cmd === "help") o.push("pwd · ls · cd · mkdir · touch · cp · mv · rm · cat · echo \"text\" > súbor · clear · whoami · sudo apt install …");
    else if (cmd === "pwd") o.push(st.cwd);
    else if (cmd === "whoami") o.push("jana");
    else if (cmd === "clear") { st.out = []; return null; }
    else if (cmd === "ls") { const d = P(args.find(x => !x.startsWith("-"))), long = args.includes("-l"); if (!exists(fs, d)) E(`ls: nemožno získať prístup k '${args[0]}': Adresár neexistuje`); else if (!isDir(fs, d)) o.push(d.split("/").pop()); else { const k = kids(fs, d); if (!k.length) o.push("(prázdne)"); else if (long) k.forEach(n => o.push((isDir(fs, d + "/" + n) ? "drwxr-xr-x  📁 " : "-rw-r--r--  📄 ") + n)); else o.push(k.map(n => isDir(fs, (d === "/" ? "" : d) + "/" + n) ? "📁" + n : n).join("   ")); } }
    else if (cmd === "cd") { const d = P(args[0] || "~"); if (!exists(fs, d)) E(`cd: ${args[0]}: Adresár alebo súbor neexistuje`); else if (!isDir(fs, d)) E(`cd: ${args[0]}: Nie je adresár`); else st.cwd = d; }
    else if (cmd === "mkdir") { if (!args[0]) E("mkdir: chýba názov"); args.forEach(n => { const p = P(n); if (exists(fs, p)) E(`mkdir: nemožno vytvoriť '${n}': Súbor existuje`); else if (!isDir(fs, parent(p))) E(`mkdir: '${n}': Nadradený adresár neexistuje`); else fs[p] = 1; }); }
    else if (cmd === "touch") { if (!args[0]) E("touch: chýba názov súboru"); args.forEach(n => { const p = P(n); if (!isDir(fs, parent(p))) E(`touch: '${n}': Adresár neexistuje`); else if (!exists(fs, p)) fs[p] = ""; }); }
    else if (cmd === "cat") { const p = P(args[0]); if (!exists(fs, p)) E(`cat: ${args[0] || ""}: Súbor neexistuje`); else if (isDir(fs, p)) E(`cat: ${args[0]}: Je to adresár`); else (fs[p] || "(prázdny súbor)").split("\n").forEach(l => o.push(l)); }
    else if (cmd === "echo") { const gt = args.indexOf(">"); if (gt >= 0) { const p = P(args[gt + 1]); if (!args[gt + 1] || !isDir(fs, parent(p))) E("echo: zlý cieľ"); else fs[p] = args.slice(0, gt).join(" "); } else o.push(args.join(" ")); }
    else if (cmd === "rm") { const r = args.includes("-r"), list = args.filter(x => !x.startsWith("-")); if (!list.length) E("rm: chýba operand"); list.forEach(n => { const p = P(n); if (!exists(fs, p)) E(`rm: nemožno odstrániť '${n}': Súbor neexistuje`); else if (isDir(fs, p) && !r) E(`rm: nemožno odstrániť '${n}': Je to adresár (použi rm -r)`); else if (p === "/" || p === HOME || p === "/home") E("rm: tento adresár radšej nemaž! 😱"); else { Object.keys(fs).forEach(k => { if (k === p || k.startsWith(p + "/")) delete fs[k]; }); if (st.cwd === p || st.cwd.startsWith(p + "/")) st.cwd = parent(p); } }); }
    else if (cmd === "cp" || cmd === "mv") { const [s, d] = args.filter(x => !x.startsWith("-")); if (!s || !d) E(`${cmd}: chýba cieľ`); else { const ps = P(s); let pd = P(d); if (!exists(fs, ps)) E(`${cmd}: '${s}' neexistuje`); else if (isDir(fs, ps) && cmd === "cp" && !args.includes("-r")) E(`cp: '${s}' je adresár (použi cp -r)`); else { if (isDir(fs, pd)) pd = (pd === "/" ? "" : pd) + "/" + ps.split("/").pop(); if (!isDir(fs, parent(pd))) E(`${cmd}: cieľový adresár neexistuje`); else { Object.keys(fs).filter(k => k === ps || k.startsWith(ps + "/")).forEach(k => { fs[pd + k.slice(ps.length)] = fs[k]; if (cmd === "mv") delete fs[k]; }); } } } }
    else if (cmd === "sudo") { if (args[0] === "apt" && args[1] === "install" && args[2]) { o.push("[sudo] heslo pre jana: ••••••••"); o.push(`Čítam zoznam balíkov… Hotovo`); o.push(`Inštalujem ${args[2]}… ██████████ 100 %`); if (!st.pk.includes(args[2])) st.pk.push(args[2]); o.push(`✅ ${args[2]} je nainštalovaný`); } else if (args[0] === "apt" && args[1] === "update") { o.push("[sudo] heslo pre jana: ••••••••"); o.push("Získavam zoznamy balíkov… Hotovo"); } else E("sudo: použitie napr. sudo apt install gimp"); }
    else if (cmd === "apt") E("E: Nedostatočné oprávnenia – skús to so sudo");
    else if (cmd === "ll") o.push("💡 skús ls -l");
    else if (st.pk.includes(cmd)) o.push(`🚀 Spúšťam ${cmd}…`);
    else E(`${cmd}: príkaz nenájdený (skús help)`);
    return o;
  }
  function act(st, a, v) {
    N(st);
    if (a === "run") { const prompt = `jana@ubuntu:${short(st.cwd)}$ ${v}`; const res = run(st, v); if (res !== null) { st.out.push(prompt); res.forEach(l => st.out.push(l)); } st.out = st.out.slice(-60); if (v.trim()) st.hist = st.hist.concat([v]).slice(-20); return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  const LAY = { l: { W: 800, H: 620, term: [12, 12, 500, 420], tree: [524, 12, 264, 420], kb: [12, 444, 776, 136] }, p: { W: 380, H: 1090, term: [12, 12, 356, 420], kb: [12, 444, 356, 336], tree: [12, 792, 356, 260] } };
  const CHIPS = ["ls", "ls -l", "cd ", "cd ..", "cd ~", "pwd", "mkdir ", "touch ", "cat ", "cp ", "mv ", "rm ", "echo \"ahoj\" > ", "sudo apt install gimp", "clear", "help"];
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; if (m.line == null) m.line = "";
    D.bg(c, W, Hh, "#1C1917", "#292524");
    /* terminál */
    const [x, y, w, h] = L.term; D.box(c, x, y, w, h, 12, "#300A24", "#5B2148", 1.5);
    D.box(c, x, y, w, 30, 12, "#3D3D3D"); c.fillStyle = "#3D3D3D"; c.fillRect(x, y + 18, w, 12); [["#EF4444", 0], ["#F59E0B", 1], ["#22C55E", 2]].forEach(([col, i]) => { c.fillStyle = col; c.beginPath(); c.arc(x + w - 18 - i * 16, y + 15, 5.5, 0, 6.29); c.fill(); });
    T(c, "jana@ubuntu: " + short(st.cwd), x + w / 2 - 20, y + 15, { s: 11.5, b: 1, c: "#E5E7EB" });
    const fs = port ? 11 : 12.5, lh = fs + 5, maxL = Math.floor((h - 50) / lh); c.font = `${fs}px ${MONO}`; c.textAlign = "left"; c.textBaseline = "middle";
    const wrapL = s => { const out = [], mw = w - 24; let cur = ""; for (const ch of s) { if (c.measureText(cur + ch).width > mw) { out.push(cur); cur = ch; } else cur += ch; } out.push(cur); return out; };
    let lines = []; st.out.forEach(l => wrapL(l).forEach(q => lines.push(q)));
    const prompt = `jana@ubuntu:${short(st.cwd)}$ `; const inp = wrapL(prompt + m.line + (Math.floor(t * 2) % 2 && H.kbdOn(m.tid) ? "▌" : (H.kbdOn(m.tid) ? " " : "▏")));
    lines = lines.concat(inp).slice(-maxL);
    lines.forEach((l, i) => { const yy = y + 44 + i * lh, isP = /^jana@ubuntu:/.test(l); if (isP) { const k = l.indexOf("$"), p1 = l.slice(0, l.indexOf(":")), p2 = l.slice(l.indexOf(":"), k + 1); c.fillStyle = "#8AE234"; c.fillText(p1, x + 12, yy); let xx = x + 12 + c.measureText(p1).width; c.fillStyle = "#729FCF"; c.fillText(p2, xx, yy); xx += c.measureText(p2).width; c.fillStyle = "#F3F4F6"; c.fillText(l.slice(k + 1), xx, yy); }
      else { c.fillStyle = l.startsWith("⛔") ? "#FCA5A5" : l.startsWith("✅") ? "#86EFAC" : "#E5E7EB"; c.fillText(l, x + 12, yy); } });
    if (!H.kbdOn(m.tid) && !port) { D.box(c, x + w - 210, y + h - 34, 198, 24, 8, "rgba(255,255,255,.12)"); T(c, "⌨️ Klikni sem a píš na klávesnici", x + w - 111, y + h - 22, { s: 10.5, b: 1, c: "#E5E7EB" }); }
    m.termR = [x, y, w, h];
    /* klávesové čipy */
    const [kx, ky, kw, kh] = L.kb; D.box(c, kx, ky, kw, kh, 12, "#292524", "#44403C", 1);
    const cols = port ? 3 : 8, cw = (kw - 16 - (cols - 1) * 6) / cols, ch = 26;
    CHIPS.forEach((s, i) => H.btn(c, m, "chip:" + i, [kx + 8 + (i % cols) * (cw + 6), ky + 8 + Math.floor(i / cols) * (ch + 6), cw, ch], s.trim(), { fill: "#44403C", stroke: "#57534E", tc: "#FDE68A", s: s.length > 12 ? 8.5 : port ? 10 : 10.5 }));
    let ny = ky + 8 + Math.ceil(CHIPS.length / cols) * (ch + 6);
    // názvy v aktuálnom adresári
    const names = kids(st.fs, st.cwd).concat(["projekt", "ulohy.txt", "Obrazky", "Dokumenty", "../Obrazky"]).filter((v, i, a) => a.indexOf(v) === i).slice(0, port ? 9 : 10); const nw = port ? (kw - 16 - 12) / 3 : (kw - 16 - 9 * 6) / 10;
    names.forEach((n, i) => H.btn(c, m, "nm:" + n, [kx + 8 + (port ? (i % 3) * (nw + 6) : i * (nw + 6)), ny + (port ? Math.floor(i / 3) * 32 : 0), nw, 24], n, { fill: "#1C1917", stroke: "#57534E", tc: "#93C5FD", s: 9.5 }));
    ny += port ? Math.ceil(names.length / 3) * 32 : 30;
    const bw = (kw - 16 - 12) / 3; H.btn(c, m, "bs", [kx + 8, ny, bw, 28], "⌫ Zmazať znak", { fill: "#44403C", stroke: "#57534E", tc: "#fff", s: 11 }); H.btn(c, m, "up", [kx + 14 + bw, ny, bw, 28], "↑ Predošlý príkaz", { fill: "#44403C", stroke: "#57534E", tc: "#fff", s: 11 }); H.btn(c, m, "enter", [kx + 20 + 2 * bw, ny, bw, 28], "⏎ Enter", { on: true, col: "#16A34A", s: 12 });
    /* strom adresárov */
    const [tx, ty, tw, th] = L.tree; D.box(c, tx, ty, tw, th, 12, "#FAFAF9", "#D6D3D1", 1); T(c, "🌳 Strom adresárov", tx + 12, ty + 16, { s: 12, b: 1, a: "left", c: "#1C1917" });
    let yy = ty + 36; const walk = (p, d) => { if (yy > ty + th - 12) return; const name = p === "/" ? "/" : p.split("/").pop(), dir = isDir(st.fs, p), here = p === st.cwd;
      if (here) D.box(c, tx + 4, yy - 9, tw - 8, 18, 5, "#DCFCE7"); T(c, (dir ? "📁 " : "📄 ") + name + (here ? "  ← tu si" : ""), tx + 12 + d * 14, yy, { s: 10.5, b: here ? 1 : 0, a: "left", c: here ? "#166534" : "#292524" }); yy += 17;
      if (dir && (p === "/" || st.cwd.startsWith(p) || p.startsWith("/home"))) kids(st.fs, p).forEach(k => walk((p === "/" ? "" : p) + "/" + k, d + 1)); };
    walk("/", 0);
    H.btn(c, m, "reset", [tx + tw - 92, ty + 4, 86, 22], "🔁 Odznova", { s: 10 });
    H.toast(c, W, m, t);
    const g1 = exists(st.fs, HOME + "/Dokumenty/projekt/ulohy.txt"), g2 = exists(st.fs, HOME + "/Obrazky/leto.jpg") && !exists(st.fs, HOME + "/Dokumenty/leto.jpg");
    D.status(c, W, Hh, g1 && g2 ? "🏆 Obe úlohy splnené – si linuxový mág!" : "🐧 Úlohy: 1) v Dokumentoch vytvor priečinok projekt a v ňom súbor ulohy.txt  2) presuň leto.jpg do Obrazky", g1 && g2 ? "ok" : "");
  }
  function submit(m, st, tid, t) { const line = m.line; m.line = ""; m.hi = null; const before = JSON.stringify(st.fs); window.SIMDU.fire(tid, "run", line); const last = st.out[st.out.length - 1] || ""; if (last.startsWith("⛔")) H.snd.bad(); else H.tone(1200, .03, 0, .02); }
  function key(m, st, tid, k) { const t = performance.now() / 1000;
    if (k === "Enter") return submit(m, st, tid, t); if (k === "Backspace") { m.line = m.line.slice(0, -1); return; }
    if (k === "ArrowUp") { const h = st.hist; if (!h.length) return; m.hi = m.hi == null ? h.length - 1 : Math.max(0, m.hi - 1); m.line = h[m.hi]; return; }
    if (k === "ArrowDown") { const h = st.hist; if (m.hi == null) return; m.hi++; if (m.hi >= h.length) { m.hi = null; m.line = ""; } else m.line = h[m.hi]; return; }
    if (k === "Tab") { const parts = m.line.split(" "), last = parts.pop(), base = last.includes("/") ? last.slice(0, last.lastIndexOf("/") + 1) : "", pre = last.slice(base.length), dir = norm(st.cwd, base || "."), opts = kids(st.fs, dir).filter(n => n.startsWith(pre)); if (opts.length === 1) { parts.push(base + opts[0] + (isDir(st.fs, (dir === "/" ? "" : dir) + "/" + opts[0]) ? "/" : "")); m.line = parts.join(" "); } return; }
    if (k.length === 1) { if (m.line.length < 60) m.line += k; return; } return false; }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), inT = H.inR(x, y, m.termR);
    if (type === "hover" || type === "hit") return !!(u || inT);
    if (type === "down") { H.ac(); H.kbd(tid, k => key(m, st, tid, k)); m.tap = u ? u[0] : inT ? "term" : null; return !!m.tap; }
    if (type === "up") { const tp = m.tap; m.tap = null; if (!tp || tp === "term") return true; if (!u || u[0] !== tp) return true; const [k, ...rest] = tp.split(":"), v = rest.join(":");
      if (k === "chip") { const s = CHIPS[+v]; if (s.endsWith(" ") || s.endsWith("> ")) m.line = s; else { m.line = s; submit(m, st, tid, t); } H.snd.tap(); }
      else if (k === "nm") { m.line += (m.line && !m.line.endsWith(" ") ? " " : "") + v; H.snd.tap(); }
      else if (k === "bs") m.line = m.line.slice(0, -1);
      else if (k === "up") key(m, st, tid, "ArrowUp");
      else if (k === "enter") submit(m, st, tid, t);
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.line = ""; }
      return true; }
    if (type === "cancel") { m.tap = null; return true; }
    return type === "move";
  }
  SIMS.h_linux = {
    name: "Linuxový terminál", ic: "🐧",
    intro: "Ovládaj <b>Linux</b> ako skutočný správca – cez <b>terminál</b>. Na počítači píš príkazy na klávesnici (funguje aj šípka ↑ a doplňovanie klávesom Tab), na mobile ich skladaj ťukaním. Vpravo vidíš <b>strom adresárov</b> a kde práve si.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 620, "⌨️ Klikni do terminálu a píš. Príkazy s medzerou na konci (napr. „mkdir “) doplň názvom z modrých čipov a stlač ⏎ Enter."); },
    snap(st) { N(st); return { g1: exists(st.fs, HOME + "/Dokumenty/projekt/ulohy.txt"), g2: exists(st.fs, HOME + "/Obrazky/leto.jpg") && !exists(st.fs, HOME + "/Dokumenty/leto.jpg"), cwd: st.cwd, pk: st.pk.length }; },
    desc: s => `${s.g1 ? "projekt/ulohy.txt ✓" : "projekt chýba"}, ${s.g2 ? "leto.jpg v Obrazky ✓" : "leto.jpg nepresunutý"}, adresár ${short(s.cwd)}`,
    goals: { a: [
      G("V priečinku <b>Dokumenty</b> vytvor priečinok <b>projekt</b> a v ňom prázdny súbor <b>ulohy.txt</b>.", s => s.g1, "cd Dokumenty → mkdir projekt → cd projekt → touch ulohy.txt"),
      G("Presuň fotku <b>leto.jpg</b> z Dokumentov do priečinka <b>Obrazky</b>.", s => s.g2, "cd ~/Dokumenty → mv leto.jpg ../Obrazky"),
      Q("Čo urobí príkaz <b>cd ..</b>?", ["Presunie ťa o úroveň vyššie – do nadradeného adresára", "Vymaže aktuálny adresár", "Vypíše obsah adresára", "Vytvorí nový adresár"], ".. = nadradený adresár")] },
    memo: ["<b>pwd</b> kde som · <b>ls</b> čo tu je · <b>cd</b> presun · <b>mkdir</b> nový adresár · <b>touch</b> nový súbor.", "<b>cp</b> kopíruj · <b>mv</b> presuň/premenuj · <b>rm</b> zmaž (pozor – bez koša!).", "<b>~</b> = domovský adresár, <b>..</b> = o úroveň vyššie, <b>/</b> = koreň. Inštalácia: <b>sudo apt install</b>."],
    vedel: "Väčšina serverov na internete, Android aj superpočítače bežia na Linuxe – a správcovia ich ovládajú práve cez terminál.",
    an: { w: 800, h: 620, pw: 380, ph: 1090, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Počítačový detektív (Prima 8.1 – škodlivý softvér) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  /* položky: n názov, src odkiaľ, ic, bad (typ malvéru alebo ""), clue (stopa), known (antivírus ho pozná) */
  const IT = [
    { n: "foto_z_vyletu.jpg", src: "📧 mama@centrum.sk", sz: "2,4 MB", bad: "", clue: "Fotka od mamy – bežný obrázok." },
    { n: "faktura_2026.pdf.exe", src: "📧 platby@slovak-posta-sk.top", sz: "312 kB", bad: "ransom", clue: "Dvojitá prípona .pdf.exe a čudná adresa odosielateľa!", known: 1 },
    { n: "ulohy_matika.docx", src: "📧 ucitel@gymrs.sk", sz: "48 kB", bad: "", clue: "Úloha od učiteľa zo školskej adresy." },
    { n: "Minecraft_FREE_crack.exe", src: "🌐 stiahnuté z free-games-xyz.ru", sz: "4,1 MB", bad: "adware", clue: "„Crack“ hry zadarmo z neznámej stránky – typická pasca.", known: 1 },
    { n: "skolska_prezentacia.pptx", src: "💾 USB kľúč spolužiaka", sz: "6,8 MB", bad: "", clue: "Prezentácia z USB od spolužiaka – vyzerá v poriadku." },
    { n: "Vyhral_si_iPhone.html", src: "📧 vyhra@super-cena.win", sz: "9 kB", bad: "phish", clue: "Výhra, o ktorú si sa nezapojil? Podvodná stránka kradne heslá.", known: 0 },
    { n: "ovladac_tlaciarne.exe", src: "🌐 hp.com (oficiálna stránka)", sz: "22 MB", bad: "", clue: "Ovládač z oficiálnej stránky výrobcu – bezpečný." },
    { n: "kalkulacka_pro.scr", src: "💾 USB nájdený na chodbe", sz: "520 kB", bad: "keylog", clue: "Neznámy USB z chodby a prípona .scr – skrytý program!", known: 0 },
    { n: "pesnicka.mp3", src: "📧 kamaratka@gmail.com", sz: "3,9 MB", bad: "", clue: "Pesnička od kamarátky – zvukový súbor." }
  ];
  const BAD = { ransom: ["🔒 Ransomvér", "zašifroval tvoje súbory a pýta výkupné"], adware: ["📢 Adware", "zaplavil počítač reklamami"], phish: ["🎣 Phishing", "ukradol tvoje heslo na stránke"], keylog: ["⌨️ Keylogger", "potajme zaznamenáva, čo píšeš"] };
  const init = () => ({ d: {}, upd: 0, scan: 0, runs: 0 });   // d[i] = "open" | "q"
  const N = st => H.norm(st, "d", init);
  function act(st, a, v) {
    N(st);
    if (a === "do") { const [i, x] = v.split(":"); if (!IT[+i] || st.d[i] || !["open", "q"].includes(x)) return false; st.d[i] = x; return "save"; }
    if (a === "upd") { st.upd = 1; return "save"; }
    if (a === "scan") { st.scan = (st.scan || 0) + 1; IT.forEach((it, i) => { if (it.bad && !st.d[i] && (it.known || st.upd)) st.d[i] = "q"; }); return "save"; }
    if (a === "clean") { Object.keys(st.d).forEach(i => { if (st.d[i] === "open" && IT[i].bad) st.d[i] = "cleaned"; }); return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  function stats(st) { let inf = 0, ok = 0, falseQ = 0, done = 0; IT.forEach((it, i) => { const d = st.d[i]; if (!d) return; done++; if (it.bad && d === "open") inf++; else if (it.bad && (d === "q" || d === "cleaned")) ok++; else if (!it.bad && d === "q") falseQ++; else if (!it.bad && d === "open") ok++; }); return { inf, ok, falseQ, done, all: done === IT.length }; }
  const LAY = { l: { W: 800, H: 620, dk: [12, 12, 500, 560], pn: [524, 12, 264, 560] }, p: { W: 380, H: 1150, dk: [12, 12, 356, 560], pn: [12, 584, 356, 520] } };
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; const S = stats(st), act = IT.map((it, i) => st.d[i] === "open" && it.bad ? it.bad : null).filter(Boolean);
    D.bg(c, W, Hh, "#EEF2FF", "#F8FAFC");
    /* plocha s doručenými položkami */
    const [x, y, w, h] = L.dk; const g = c.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, act.includes("ransom") ? "#450A0A" : "#1E3A8A"); g.addColorStop(1, act.includes("ransom") ? "#7F1D1D" : "#0EA5E9"); D.box(c, x, y, w, h, 14, g);
    T(c, "📥 Prišlo do počítača – ťukni na položku a preskúmaj ju", x + 14, y + 18, { s: 12, b: 1, a: "left", c: "#fff" });
    const rowH = port ? 52 : 50; let yy = y + 36;
    IT.forEach((it, i) => { const d = st.d[i], sel = m.sel === i, ext = it.n.split(".").pop(), danger = ["exe", "scr", "html"].includes(ext);
      D.box(c, x + 10, yy, w - 20, rowH - 6, 10, sel ? "#fff" : d === "q" ? "rgba(254,226,226,.9)" : d ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.88)", sel ? "#FBBF24" : "rgba(255,255,255,.4)", sel ? 2.5 : 1);
      D.e(c, d === "q" ? "🧪" : d === "cleaned" ? "🧹" : d === "open" ? (it.bad ? "💀" : "✅") : ({ jpg: "🖼️", pdf: "📕", exe: "⚙️", docx: "📘", pptx: "📙", html: "🌐", scr: "🖥️", mp3: "🎵" })[ext] || "📄", x + 32, yy + rowH / 2 - 3, 20);
      c.save(); c.beginPath(); c.rect(x + 50, yy, w - 160, rowH - 6); c.clip(); T(c, it.n, x + 52, yy + 14, { s: port ? 11 : 12, b: 1, a: "left", c: "#0F172A" }); T(c, it.src + " · " + it.sz, x + 52, yy + 31, { s: 9.5, a: "left", c: "#475569" }); c.restore();
      T(c, d === "q" ? "v karanténe" : d === "open" ? "otvorené" : d === "cleaned" ? "vyčistené" : "nové", x + w - 22, yy + rowH / 2 - 3, { s: 10, b: 1, a: "right", c: d === "q" ? "#B91C1C" : d === "open" ? (it.bad ? "#B91C1C" : "#15803D") : "#475569" });
      m.ui.push(["sel:" + i, x + 10, yy, w - 20, rowH - 6]); yy += rowH; });
    // efekty malvéru
    if (act.includes("adware")) { for (let k = 0; k < 5; k++) { const px = x + 20 + ((k * 97 + Math.floor(t * .7) * 53) % (w - 180)), py = y + 60 + ((k * 131 + Math.floor(t * .7) * 71) % (h - 160)); D.box(c, px, py, 150, 64, 8, "#FDE047", "#B45309", 2); T(c, ["🎰 VYHRAJ 1000 €!", "💊 Schudni za 3 dni", "📱 iPhone za 1 €", "🔥 HORÚCE PONUKY", "⚠️ Tvoj PC je pomalý!"][k], px + 75, py + 22, { s: 11, b: 1, c: "#7C2D12" }); T(c, "✖", px + 140, py + 9, { s: 10, c: "#7C2D12" }); T(c, "KLIKNI SEM", px + 75, py + 46, { s: 10, b: 1, c: "#DC2626" }); } }
    if (act.includes("ransom")) { D.box(c, x + 30, y + h / 2 - 80, w - 60, 160, 12, "rgba(0,0,0,.88)", "#EF4444", 2); T(c, "🔒 TVOJE SÚBORY SÚ ZAŠIFROVANÉ!", x + w / 2, y + h / 2 - 50, { s: port ? 13 : 16, b: 1, c: "#F87171" }); T(c, "Zaplať 0,5 Bitcoinu do 48 hodín", x + w / 2, y + h / 2 - 22, { s: 12, c: "#FECACA" }); T(c, "fotky.jpg → fotky.jpg.locked 🔒", x + w / 2, y + h / 2 + 6, { s: 11, c: "#FCA5A5" }); T(c, `⏳ ${String(47 - Math.floor(t / 60) % 48).padStart(2, "0")}:${String(59 - Math.floor(t) % 60).padStart(2, "0")}:${String(59 - Math.floor(t * 10) % 60).padStart(2, "0")}`, x + w / 2, y + h / 2 + 40, { s: 18, b: 1, c: "#EF4444" }); }
    if (act.includes("keylog")) { D.box(c, x + 14, y + h - 58, w - 28, 46, 8, "rgba(15,23,42,.9)"); T(c, "⌨️ (skryté) odosielam: " + "jana.novak@gmail.com / Heslo123!".slice(0, Math.floor(t * 6) % 34), x + 24, y + h - 35, { s: 10.5, a: "left", c: "#4ADE80" }); }
    if (act.includes("phish")) { D.box(c, x + w - 200, y + 50, 186, 90, 10, "#fff", "#EF4444", 2); T(c, "🎣 Prihlás sa a vyzdvihni iPhone", x + w - 107, y + 70, { s: 10.5, b: 1, c: "#B91C1C" }); D.box(c, x + w - 186, y + 84, 158, 18, 4, "#F1F5F9"); T(c, "heslo: ●●●●●●●● → odoslané 😈", x + w - 107, y + 120, { s: 9.5, c: "#B91C1C" }); }
    /* panel detektíva */
    const [px, py, pw, ph] = L.pn; D.box(c, px, py, pw, ph, 14, "#fff", "#CBD5E1", 1.2);
    T(c, "🕵️ Detektívna lupa", px + 12, py + 18, { s: 14, b: 1, a: "left" }); let ly = py + 36;
    if (m.sel != null) { const it = IT[m.sel], d = st.d[m.sel], ext = it.n.split(".").pop(), parts = it.n.split(".");
      D.box(c, px + 10, ly, pw - 20, 132, 10, "#F8FAFC", "#E2E8F0", 1);
      T(c, it.n, px + 18, ly + 16, { s: 11.5, b: 1, a: "left" }); T(c, "Prípona: ." + ext + (parts.length > 2 ? "  (dvojitá prípona!)" : ""), px + 18, ly + 36, { s: 11, a: "left", c: ["exe", "scr"].includes(ext) || parts.length > 2 ? "#B91C1C" : "#334155" });
      T(c, "Typ: " + ({ exe: "program (spustí sa!)", scr: "šetrič obrazovky = program!", html: "webová stránka", jpg: "obrázok", pdf: "dokument", docx: "dokument Word", pptx: "prezentácia", mp3: "hudba" })[ext], px + 18, ly + 54, { s: 11, a: "left", c: "#334155" });
      T(c, "Odkiaľ: " + it.src.replace(/^\S+ /, ""), px + 18, ly + 72, { s: 10.5, a: "left", c: "#334155" }); T(c, "Veľkosť: " + it.sz, px + 18, ly + 90, { s: 11, a: "left", c: "#334155" });
      if (d) H.wrap(c, "🔎 " + it.clue, pw - 36, 10.5).slice(0, 2).forEach((l, k) => T(c, l, px + 18, ly + 108 + k * 13, { s: 10.5, a: "left", c: it.bad ? "#B91C1C" : "#15803D" }));
      ly += 142;
      if (!d) { const bw = (pw - 28) / 2; H.btn(c, m, "do:open", [px + 10, ly, bw, 36], "📂 Otvoriť", { s: 12.5 }); H.btn(c, m, "do:q", [px + 18 + bw, ly, bw, 36], "🧪 Karanténa", { on: true, col: "#DC2626", s: 12.5 }); ly += 46; } }
    else { H.wrap(c, "Ťukni na položku vľavo. Pozri sa na príponu, odosielateľa a veľkosť – a rozhodni sa: otvoriť alebo do karantény?", pw - 24, 11.5).forEach(l => { T(c, l, px + 12, ly + 6, { s: 11.5, a: "left", c: "#475569" }); ly += 16; }); ly += 16; }
    // antivírus
    D.box(c, px + 10, ly, pw - 20, 104, 10, "#ECFDF5", "#A7F3D0", 1); T(c, "🛡️ Antivírus", px + 20, ly + 16, { s: 12.5, b: 1, a: "left", c: "#065F46" });
    T(c, st.upd ? "databáza: aktuálna ✅" : "databáza: stará (2 mesiace) ⚠️", px + 20, ly + 34, { s: 10.5, a: "left", c: st.upd ? "#15803D" : "#B45309" });
    const sc = m.scanT && t - m.scanT < 2; if (sc) { const u = (t - m.scanT) / 2; D.box(c, px + 20, ly + 46, pw - 40, 10, 5, "#D1FAE5"); D.box(c, px + 20, ly + 46, (pw - 40) * u, 10, 5, "#10B981"); if (u > .98 && !m.scanned) { m.scanned = 1; const before = Object.keys(st.d).length; window.SIMDU.fire(m.tid, "scan", "1"); const found = Object.keys(st.d).length - before; H.say(m, found ? `🛡️ Antivírus našiel a zachytil ${found} hrozby` : st.upd ? "🛡️ Nič ďalšie nenašiel" : "🛡️ Nič nenašiel… ale databáza je stará!", found ? "ok" : "bad", t); (found ? H.snd.ok : H.snd.bad)(); } }
    const bw2 = (pw - 48) / 2; H.btn(c, m, "upd", [px + 20, ly + 62, bw2, 30], st.upd ? "✓ Aktuálne" : "⬆ Aktualizovať", { en: !st.upd, s: 10.5 }); H.btn(c, m, "scan", [px + 28 + bw2, ly + 62, bw2, 30], sc ? "Skenujem…" : "🔍 Skenovať", { on: true, col: "#059669", en: !sc, s: 10.5 }); ly += 116;
    if (act.length) { H.btn(c, m, "clean", [px + 10, ly, pw - 20, 34], "🧹 Vyčistiť infekciu (pomocou antivírusu)", { on: true, col: "#7C3AED", s: 11 }); ly += 44; }
    // skóre
    T(c, `✅ správne: ${S.ok}   💀 infekcie: ${S.inf}   ⚠️ zbytočne v karanténe: ${S.falseQ}`, px + 12, ly + 8, { s: 10.5, b: 1, a: "left", c: "#334155" }); ly += 22;
    act.forEach(b => { T(c, BAD[b][0] + " – " + BAD[b][1], px + 12, ly + 6, { s: 10.5, a: "left", c: "#B91C1C" }); ly += 16; });
    H.btn(c, m, "reset", [px + pw - 98, py + 6, 88, 24], "🔁 Odznova", { s: 10 });
    H.toast(c, W, m, t);
    D.status(c, W, Hh, S.all ? (S.inf === 0 && S.falseQ === 0 ? "🏆 Výborný detektív – žiadna infekcia a nič bezpečné si zbytočne nezahodil!" : `Hotovo: ${S.inf} infekcií, ${S.falseQ} bezpečných súborov v karanténe. Skús odznova.`) : "🕵️ Preskúmaj každú položku a rozhodni: 📂 otvoriť alebo 🧪 do karantény.", S.all ? (S.inf === 0 && S.falseQ === 0 ? "ok" : "warn") : "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y);
    if (type === "hover" || type === "hit") return !!u;
    if (type === "down") { H.ac(); m.tap = u ? u[0] : null; return !!u; }
    if (type === "up") { const tp = m.tap; m.tap = null; if (!u || u[0] !== tp) return true; const [k, v] = tp.split(":");
      if (k === "sel") { m.sel = +v; H.snd.tap(); }
      else if (k === "do" && m.sel != null) { const it = IT[m.sel]; window.SIMDU.fire(tid, "do", m.sel + ":" + v);
        if (v === "open") { if (it.bad) { H.snd.bad(); H.say(m, `💀 ${BAD[it.bad][0]} ${BAD[it.bad][1]}!`, "bad", t); } else { H.snd.ok(); H.say(m, "✅ Bezpečný súbor – v poriadku.", "ok", t); } }
        else { if (it.bad) { H.snd.ok(); H.say(m, "🧪 Správne! Hrozba je zachytená v karanténe.", "ok", t); } else { H.snd.bad(); H.say(m, "🤔 Tento súbor bol bezpečný – zbytočne si ho zahodil.", "bad", t); } } }
      else if (k === "upd") { window.SIMDU.fire(tid, "upd", "1"); H.snd.ok(); H.say(m, "⬆ Databáza vírusov je aktuálna – antivírus pozná aj nové hrozby.", "ok", t); }
      else if (k === "scan") { m.scanT = t; m.scanned = 0; H.snd.tap(); }
      else if (k === "clean") { window.SIMDU.fire(tid, "clean", "1"); H.snd.ok(); H.say(m, "🧹 Infekcia odstránená – ale ransomvérom zašifrované súbory by sa už nevrátili. Preto zálohuj!", "ok", t); }
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.sel = null; }
      return true; }
    if (type === "cancel") { m.tap = null; return true; }
    return type === "move";
  }
  SIMS.h_detektiv = {
    name: "Počítačový detektív", ic: "🕵️",
    intro: "Do počítača prišli súbory z pošty, internetu aj USB kľúčov. Niektoré sú <b>škodlivé</b>! Preskúmaj každý ako <b>detektív</b> – prípona, odosielateľ, veľkosť – a rozhodni: <b>otvoriť</b> alebo dať do <b>karantény</b>. Keď otvoríš vírus, uvidíš, čo naozaj robí. Pomôcť ti môže aj <b>antivírus</b> – ak je aktuálny.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 620, "👆 Ťukni na položku, preskúmaj ju v lupe a vyber Otvoriť alebo Karanténa."); },
    snap(st) { N(st); const S = stats(st); return { inf: S.inf, ok: S.ok, fq: S.falseQ, all: S.all, upd: st.upd, scan: st.scan }; },
    desc: s => `${s.all ? "všetko rozhodnuté" : "rozpracované"}, správne ${s.ok}, infekcie ${s.inf}, zbytočne v karanténe ${s.fq}`,
    goals: { a: [
      G("Rozhodni o <b>všetkých 9 položkách</b> bez jedinej infekcie a bez toho, aby si zahodil bezpečný súbor.", s => s.all && s.inf === 0 && s.fq === 0, "karanténa: faktura.pdf.exe, crack hry, výhra iPhone, kalkulacka.scr; ostatné otvoriť"),
      G("Ukáž, prečo treba <b>aktualizovať antivírus</b>: aktualizuj databázu a <b>naskenuj</b> počítač.", s => s.upd && s.scan > 0, "⬆ Aktualizovať → 🔍 Skenovať"),
      Q("Súbor sa volá <b>faktura.pdf.exe</b>. Čo to v skutočnosti je?", ["Program, ktorý sa spustí – prípona .pdf je len maskovanie", "Dokument PDF", "Obrázok", "Bezpečná faktúra"], "rozhoduje posledná prípona – .exe")] },
    memo: ["Pozor na prípony <b>.exe, .scr, .bat</b> a <b>dvojité prípony</b> (faktura.pdf.exe).", "Podozrivé: neznámy odosielateľ, „výhry“, cracky hier, cudzie USB kľúče.", "<b>Antivírus</b> pomáha len vtedy, keď má <b>aktuálnu databázu</b>. Proti ransomvéru chráni <b>záloha</b>."],
    vedel: "Ransomvér WannaCry v roku 2017 zašifroval počítače v 150 krajinách – aj v nemocniciach. Šíril sa cez neaktualizovaný Windows.",
    an: { w: 800, h: 620, pw: 380, ph: 1150, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Mini Word – formátovanie podľa vzoru (Sekunda 2.3) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const TXT = ["Môj obľúbený šport", "Prečo práve futbal", "Futbal je hra, pri ktorej sa naučím spolupracovať, byť rýchly a nikdy sa nevzdávať. Hrám ho od šiestich rokov.", "trénujem trikrát týždenne", "hrám na poste útočníka", "najradšej mám turnaje", "Môj tím", "Hrám za FK Rimavská Sobota. Náš tréner hovorí, že najdôležitejšie je fair play a radosť z hry."];
  const FONTS = { cal: ['system-ui,"Segoe UI",Calibri,Arial,sans-serif', "Calibri"], tnr: ['"Times New Roman",Georgia,serif', "Times New Roman"], cms: ['"Comic Sans MS","Chalkboard SE",cursive', "Comic Sans"] };
  const STY = { n: ["Normálny", 11, 0, "#111827"], h1: ["Nadpis 1", 24, 1, "#1E3A8A"], h2: ["Nadpis 2", 16, 1, "#2563EB"] };
  const P0 = () => TXT.map(() => ({ s: "n", al: "l", ls: 1, li: "", f: "cms", b: 0, z: 0 }));
  const TGT = [{ s: "h1", al: "c" }, { s: "h2" }, { al: "j", ls: 1.5 }, { li: "b" }, { li: "b" }, { li: "b" }, { s: "h2" }, { al: "j", ls: 1.5 }].map(o => Object.assign({ s: "n", al: "l", ls: 1, li: "", f: "cal", b: 0, z: 0 }, o));
  const look = p => ({ size: p.z || STY[p.s][1], bold: p.b ? !STY[p.s][2] : !!STY[p.s][2], al: p.al, ls: p.ls, li: p.li, f: p.f });
  const same = (a, b) => { const x = look(a), y = look(b); return x.size === y.size && x.bold === y.bold && x.al === y.al && x.ls === y.ls && x.li === y.li && x.f === y.f; };
  const init = () => ({ p: P0(), sel: [0], pil: 0, runs: 0 });
  const N = st => H.norm(st, "p", init);
  function act(st, a, v) {
    N(st);
    if (a === "sel") { const ids = v.split(",").map(Number).filter(i => st.p[i]); if (!ids.length) return false; st.sel = ids; return "save"; }
    if (a === "fmt") { const [k, x] = v.split(":"); st.sel.forEach(i => { const p = st.p[i]; if (k === "s") { p.s = x; p.b = 0; p.z = 0; } else if (k === "b") p.b = p.b ? 0 : 1; else if (k === "z") p.z = +x; else if (k === "al") p.al = x; else if (k === "ls") p.ls = +x; else if (k === "li") p.li = p.li === x ? "" : x; else if (k === "f") p.f = x; else if (k === "clr") { p.s = "n"; p.b = 0; p.z = 0; p.al = "l"; p.ls = 1; p.li = ""; } }); return "save"; }
    if (a === "pil") { st.pil = st.pil ? 0 : 1; return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  const LAY = { l: { W: 800, H: 660, rb: [12, 12, 776, 104], pg: [12, 126, 516, 494], pn: [540, 126, 248, 494] }, p: { W: 380, H: 1330, rb: [12, 12, 356, 214], pg: [12, 236, 356, 540], pn: [12, 788, 356, 500] } };
  function renderDoc(c, P, x, y, w, sc, m, selSet, pil, collect) {   // vráti výšku
    let yy = y, num = 0;
    P.forEach((p, i) => { const L = look(p), fs = L.size * sc, lh = fs * 1.25 * L.ls, ind = p.li ? 22 * sc : 0, fam = FONTS[p.f][0], col = STY[p.s][3];
      if (p.li === "n") num++; else if (!p.li) num = 0;
      c.font = `${L.bold ? "700 " : ""}${fs}px ${fam}`; const words = TXT[i].split(" "), lines = []; let cur = ""; words.forEach(wd => { const tr = cur ? cur + " " + wd : wd; if (c.measureText(tr).width > w - ind && cur) { lines.push(cur); cur = wd; } else cur = tr; }); lines.push(cur);
      const top = yy; if (p.s !== "n") yy += 6 * sc; const h0 = yy;
      lines.forEach((ln, k) => { let lx = x + ind; const lw = c.measureText(ln).width;
        if (L.al === "c") lx = x + ind + (w - ind - lw) / 2; else if (L.al === "r") lx = x + w - lw;
        c.fillStyle = col; c.textBaseline = "top"; c.textAlign = "left";
        if (L.al === "j" && k < lines.length - 1) { const ws = ln.split(" "), tw = ws.reduce((a, q) => a + c.measureText(q).width, 0), gap = (w - ind - tw) / Math.max(1, ws.length - 1); let cx = x + ind; ws.forEach(q => { c.fillText(q, cx, yy); cx += c.measureText(q).width + gap; }); }
        else c.fillText(ln, lx, yy);
        if (k === 0 && p.li) { c.fillText(p.li === "b" ? "•" : num + ".", x + 4 * sc, yy); }
        yy += lh; });
      if (pil) { c.fillStyle = "#94A3B8"; c.font = `${10 * sc}px sans-serif`; c.fillText("¶", Math.min(x + w + 2, x + ind + c.measureText(lines[lines.length - 1]).width + 4), yy - lh); }
      yy += (p.s === "n" ? 6 : 4) * sc;
      if (selSet && selSet.has(i)) { c.fillStyle = "rgba(37,99,235,.10)"; c.fillRect(x - 6, top, w + 12, yy - top); c.fillStyle = "#2563EB"; c.fillRect(x - 10, top, 3, yy - top); }
      if (collect) collect.push([i, x - 10, top, w + 20, yy - top]); });
    return yy - y;
  }
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; const sel = new Set(st.sel), p0 = st.p[st.sel[0]], okN = st.p.filter((p, i) => same(p, TGT[i])).length, styl = [0, 1, 6].every(i => st.p[i].s === TGT[i].s);
    D.bg(c, W, Hh, "#E7EDF5", "#F1F5F9");
    /* páska nástrojov */
    const [rx, ry, rw, rh] = L.rb; D.box(c, rx, ry, rw, rh, 10, "#fff", "#CBD5E1", 1); D.box(c, rx, ry, rw, 22, 10, "#2B579A"); c.fillStyle = "#2B579A"; c.fillRect(rx, ry + 12, rw, 10); T(c, "📄 Dokument1 – Word", rx + 12, ry + 11, { s: 11, b: 1, a: "left", c: "#fff" });
    let bx = rx + 8, by = ry + 30; const B = (id, w, lb, o) => { if (port && bx + w > rx + rw - 6) { bx = rx + 8; by += 34; } H.btn(c, m, id, [bx, by, w, 28], lb, Object.assign({ s: 10.5, rad: 6 }, o || {})); bx += w + 5; };
    Object.keys(STY).forEach(k => B("fmt:s:" + k, port ? 76 : 82, STY[k][0], { on: p0.s === k && sel.size === 1, col: "#2B579A" }));
    B("fmt:b", 30, "B", { on: !!look(p0).bold, col: "#2B579A", s: 13 }); [11, 14, 16, 24].forEach(z => B("fmt:z:" + z, 32, String(z), { on: look(p0).size === z, col: "#2B579A" }));
    if (!port) { bx += 6; } Object.keys(FONTS).forEach(f => B("fmt:f:" + f, port ? 104 : 96, FONTS[f][1], { on: p0.f === f, col: "#2B579A", s: 10 }));
    if (!port) { bx = rx + 8; by += 34; } [["l", "⇤ Vľavo"], ["c", "⇔ Na stred"], ["r", "⇥ Vpravo"], ["j", "☰ Do bloku"]].forEach(([k, lb]) => B("fmt:al:" + k, port ? 80 : 78, lb, { on: p0.al === k, col: "#2B579A" }));
    [1, 1.5, 2].forEach(z => B("fmt:ls:" + z, 52, "↕ " + String(z).replace(".", ","), { on: p0.ls === z, col: "#2B579A" }));
    B("fmt:li:b", 68, "• Odrážky", { on: p0.li === "b", col: "#2B579A" }); B("fmt:li:n", 72, "1. Číslov.", { on: p0.li === "n", col: "#2B579A" }); B("fmt:clr", 56, "🧽 Vyčistiť", {}); B("pil", 34, "¶", { on: !!st.pil, col: "#2B579A", s: 13 });
    /* strana */
    const [gx, gy, gw, gh] = L.pg; D.box(c, gx, gy, gw, gh, 6, "#CBD5E1"); const pw = Math.min(gw - 24, (gh - 20) / 1.414), px = gx + (gw - pw) / 2, py0 = gy + 10;
    c.save(); c.shadowColor = "rgba(0,0,0,.2)"; c.shadowBlur = 10; D.box(c, px, py0, pw, gh - 20, 2, "#fff"); c.restore();
    // pravítko
    c.fillStyle = "#F8FAFC"; c.fillRect(px, py0, pw, 14); for (let i = 0; i <= 20; i++) { c.fillStyle = "#94A3B8"; c.fillRect(px + pw * .1 + i * pw * .8 / 20, py0 + (i % 5 ? 9 : 5), 1, i % 5 ? 5 : 9); }
    m.paras = []; c.save(); c.beginPath(); c.rect(px, py0 + 14, pw, gh - 34); c.clip(); const sc = pw / 470;
    renderDoc(c, st.p, px + pw * .1, py0 + 30, pw * .8, sc, m, sel, st.pil, m.paras); c.restore();
    /* panel: vzor + kontrola */
    const [qx, qy, qw, qh] = L.pn; D.box(c, qx, qy, qw, qh, 12, "#fff", "#CBD5E1", 1); T(c, "🎯 Vzor", qx + 12, qy + 16, { s: 13, b: 1, a: "left" });
    const tw = qw - 24, th = port ? 210 : 220; D.box(c, qx + 12, qy + 28, tw, th, 4, "#fff", "#CBD5E1", 1); c.save(); c.beginPath(); c.rect(qx + 12, qy + 28, tw, th); c.clip(); renderDoc(c, TGT, qx + 22, qy + 38, tw - 20, (tw - 20) / 470 * 1.15, null, null, 0, null); c.restore();
    let yy = qy + th + 46; T(c, `Zhoda so vzorom: ${okN} / ${TXT.length} odsekov`, qx + 12, yy, { s: 12, b: 1, a: "left", c: okN === TXT.length ? "#15803D" : "#334155" }); yy += 10;
    D.box(c, qx + 12, yy, tw, 8, 4, "#E2E8F0"); D.box(c, qx + 12, yy, tw * okN / TXT.length, 8, 4, okN === TXT.length ? "#22C55E" : "#3B82F6"); yy += 22;
    TXT.forEach((tx, i) => { if (port && i > 7) return; const ok = same(st.p[i], TGT[i]); T(c, (ok ? "✅ " : "⬜ ") + (i + 1) + ". " + tx.slice(0, 22) + (tx.length > 22 ? "…" : ""), qx + 14, yy, { s: 10.5, a: "left", c: ok ? "#15803D" : "#475569" }); yy += 16; });
    yy += 6; T(c, (styl ? "✅" : "⬜") + " nadpisy cez štýly Nadpis 1/2", qx + 14, yy, { s: 10.5, b: 1, a: "left", c: styl ? "#15803D" : "#475569" }); yy += 22;
    H.btn(c, m, "all", [qx + 12, yy, (tw - 6) / 2, 26], "Vybrať všetko", { s: 10.5 }); H.btn(c, m, "reset", [qx + 18 + (tw - 6) / 2, yy, (tw - 6) / 2, 26], "🔁 Odznova", { s: 10.5 });
    H.toast(c, W, m, t);
    const done = okN === TXT.length; if (done && !m.wasDone) H.snd.win(); m.wasDone = done;
    D.status(c, W, Hh, done ? (styl ? "🏆 Dokument vyzerá presne ako vzor a nadpisy sú cez štýly!" : "✅ Vyzerá ako vzor! Ale nadpisy urob cez štýly Nadpis 1 a 2 – nie ručne.") : "🖐️ Ťukni na odsek v dokumente (ťahaním vyberieš viac) a naformátuj ho tlačidlami hore.", done ? "ok" : "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), pa = (m.paras || []).find(q => H.inR(x, y, [q[1], q[2], q[3], q[4]]));
    if (type === "hover" || type === "hit") return !!(u || pa);
    if (type === "down") { H.ac(); if (pa) { m.psel = [pa[0], pa[0]]; return true; } m.tap = u ? u[0] : null; return !!u; }
    if (type === "move") { if (m.psel && pa) m.psel[1] = pa[0]; return true; }
    if (type === "up" || type === "cancel") {
      if (m.psel) { const [a, b] = m.psel; m.psel = null; if (type === "up") { const ids = []; for (let i = Math.min(a, b); i <= Math.max(a, b); i++) ids.push(i); window.SIMDU.fire(tid, "sel", ids.join(",")); H.snd.tap(); } return true; }
      const tp = m.tap; m.tap = null; if (type !== "up" || !u || u[0] !== tp) return true; const [k, ...r] = tp.split(":");
      if (k === "fmt") { window.SIMDU.fire(tid, "fmt", r.join(":")); H.snd.click(); if (r[0] === "b" || r[0] === "z") { const i = st.sel[0]; if ([0, 1, 6].includes(i)) H.say(m, "💡 Nadpis radšej nastav štýlom Nadpis 1/2 – objaví sa aj v obsahu a zmeníš ho naraz.", "ok", t); } }
      else if (k === "pil") { window.SIMDU.fire(tid, "pil", "1"); H.snd.tap(); }
      else if (k === "all") { window.SIMDU.fire(tid, "sel", TXT.map((_, i) => i).join(",")); H.snd.tap(); }
      else if (k === "reset") window.SIMDU.fire(tid, "reset", "1");
      return true; }
    return false;
  }
  SIMS.h_word = {
    name: "Mini Word – formátuj podľa vzoru", ic: "📝",
    intro: "Spolužiak napísal referát, ale vyzerá hrozne – všetko je v písme Comic Sans a bez úpravy. Naformátuj ho <b>presne podľa vzoru</b>: vyber <b>odsek</b> a použi <b>štýly</b>, písmo, zarovnanie, riadkovanie a odrážky. Vpravo vidíš vzor a koľko odsekov už sedí.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 660, "👆 Ťukni na odsek v dokumente, alebo ťahaním vyber viac odsekov naraz. Potom klikaj na nástroje hore."); },
    snap(st) { N(st); return { ok: st.p.filter((p, i) => same(p, TGT[i])).length, styl: [0, 1, 6].every(i => st.p[i].s === TGT[i].s) }; },
    desc: s => `zhoda ${s.ok}/${TXT.length} odsekov${s.styl ? ", nadpisy cez štýly" : ""}`,
    goals: { a: [
      G("Naformátuj dokument tak, aby <b>všetkých 8 odsekov</b> vyzeralo ako vzor.", s => s.ok === TXT.length, "všetko písmo Calibri; nadpis Nadpis 1 na stred; podnadpisy Nadpis 2; text do bloku s riadkovaním 1,5; 3 riadky s odrážkami"),
      G("Dosiahni zhodu so vzorom a nadpisy urob <b>cez štýly</b> Nadpis 1 a Nadpis 2 (nie ručne tučné a veľké).", s => s.ok === TXT.length && s.styl, "vyber nadpis → Nadpis 1; podnadpisy → Nadpis 2"),
      Q("Prečo je lepšie robiť nadpisy cez <b>štýly</b> ako ručne (tučné + veľké písmo)?", ["Zmeníš ich naraz v celom dokumente a Word z nich vytvorí obsah", "Lebo ručne sa to nedá", "Štýly sú farebnejšie", "Nie je v tom rozdiel"], "štýly = jednotný vzhľad + automatický obsah")] },
    memo: ["<b>Odsek</b> končí stlačením Enter (značka ¶). Formát odseku: zarovnanie, riadkovanie, odrážky.", "<b>Štýly</b> (Normálny, Nadpis 1, Nadpis 2) – jedným klikom jednotný vzhľad a podklad pre obsah.", "Text dokumentu zarovnaj <b>do bloku</b>, riadkovanie 1,15 – 1,5, jednotné písmo."],
    vedel: "Písmo Comic Sans vymyslel v roku 1994 grafik Vincent Connare pre kreslenú bublinu psa v programe Microsoft Bob.",
    an: { w: 800, h: 660, pw: 380, ph: 1330, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Lámač hesiel (Tercia 9.1 – zásady tvorby a ukladania hesiel) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const MONO = 'ui-monospace,Consolas,"DejaVu Sans Mono",monospace';
  const COMMON = ["123456", "password", "heslo", "heslo123", "qwerty", "qwertz", "12345678", "123456789", "jana2010", "admin", "iloveyou", "111111", "abc123", "password1", "slovensko", "futbal", "pes", "rex", "mama", "skola", "jana", "tomas", "lopta", "pes123", "rex2010"];
  const WORDS = ["pes", "rex", "skace", "skáče", "cez", "plot", "zelena", "zelená", "ponorka", "mesiac", "heslo", "lopta", "jablko", "slnko", "mama", "futbal"];
  const CHIPS = ["pes", "Rex", "skáče", "cez", "plot", "heslo", "123", "2010", "!", "-", "#", "Ab", "Q", "7"];
  const leet = s => s.toLowerCase().replace(/@/g, "a").replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/\$/g, "s").replace(/4/g, "a");
  function analyze(pw) {
    const len = [...pw].length, low = /[a-záäčďéíĺľňóôŕšťúýž]/.test(pw), up = /[A-ZÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]/.test(pw), dig = /\d/.test(pw), sym = /[^A-Za-z0-9áäčďéíĺľňóôŕšťúýžÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]/.test(pw);
    const pool = (low ? 30 : 0) + (up ? 30 : 0) + (dig ? 10 : 0) + (sym ? 32 : 0) || 1, lc = pw.toLowerCase(), lt = leet(pw);
    let guesses = Math.pow(pool, len) / 2, how = "hrubá sila", rank = -1;
    rank = COMMON.indexOf(lc); if (rank < 0) rank = COMMON.indexOf(lt);
    if (rank >= 0) { guesses = rank + 1; how = "slovník najčastejších hesiel"; }
    else { const base = lt.replace(/[\d!#?.\-_]+$/, ""), tail = lt.slice(base.length); if ((COMMON.includes(base) || WORDS.includes(base)) && tail.length <= 4) { guesses = Math.min(guesses, 2e4 * Math.pow(10, Math.min(4, tail.length)) * 30); how = "slovo + čísla na konci"; }
      const toks = pw.split(/[^A-Za-záäčďéíĺľňóôŕšťúýžÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]+/).filter(Boolean); if (toks.length >= 2 && toks.every(w => WORDS.includes(w.toLowerCase()))) { const g2 = Math.pow(2e4, toks.length) * Math.pow(20, toks.length - 1) * (pw.replace(/[A-Za-záäčďéíĺľňóôŕšťúýžÁÄČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ]/g, "").length > toks.length - 1 ? 50 : 1); if (g2 < guesses) { guesses = g2; how = "kombinácia slov zo slovníka"; } } }
    const sec = guesses / 1e10;
    return { len, low, up, dig, sym, pool, guesses, sec, how, rank };
  }
  const fmtT = s => s < 1 ? "okamžite" : s < 60 ? Math.round(s) + " s" : s < 3600 ? Math.round(s / 60) + " min" : s < 86400 ? Math.round(s / 3600) + " h" : s < 3.15e7 ? Math.round(s / 86400) + " dní" : s < 3.15e9 ? Math.round(s / 3.15e7) + " rokov" : s < 3.15e12 ? Math.round(s / 3.15e10) / 100 + " tis. rokov".replace(/^(\d+)\.(\d+)/, "$1,$2") : "miliardy rokov 🪐";
  const SITES = [["📧", "Gmail"], ["📸", "Instagram"], ["🏫", "EduPage"]];
  const init = () => ({ pw: "jana2010", man: 0, res: null, leak: null, runs: 0 });
  const N = st => H.norm(st, "pw", init);
  function act(st, a, v) {
    N(st);
    if (a === "pw") { if (v.length > 40) return false; st.pw = v; return "save"; }
    if (a === "man") { st.man = st.man ? 0 : 1; st.leak = null; return "save"; }
    if (a === "res") { const A = analyze(st.pw); st.res = { cracked: +v, len: A.len, sec: A.sec }; return true; }
    if (a === "leak") { st.leak = { comp: st.man ? 1 : 3 }; return true; }
    if (a === "reset") { H.reset(st, init); return true; }
    return false;
  }
  const LAY = { l: { W: 800, H: 640, pw: [12, 12, 470, 290], atk: [12, 312, 470, 288], mgr: [494, 12, 294, 588] }, p: { W: 380, H: 1330, pw: [12, 12, 356, 360], atk: [12, 382, 356, 300], mgr: [12, 694, 356, 590] } };
  const randPw = () => { const ch = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!#%&*?"; let s = ""; for (let i = 0; i < 16; i++) s += ch[Math.floor(Math.random() * ch.length)]; return s; };
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; const A = analyze(st.pw);
    D.bg(c, W, Hh, "#0F172A", "#1E293B");
    /* tvorba hesla */
    const [x, y, w, h] = L.pw; D.box(c, x, y, w, h, 14, "#fff", "#CBD5E1", 1);
    T(c, "🔑 Vytvor heslo", x + 14, y + 18, { s: 14, b: 1, a: "left" });
    D.box(c, x + 12, y + 32, w - 24, 40, 10, "#F8FAFC", H.kbdOn(m.tid) ? "#2563EB" : "#CBD5E1", H.kbdOn(m.tid) ? 2 : 1.2);
    const shown = m.show ? st.pw : "●".repeat([...st.pw].length); c.save(); c.beginPath(); c.rect(x + 16, y + 32, w - 80, 40); c.clip(); T(c, shown + (H.kbdOn(m.tid) && Math.floor(t * 2) % 2 ? "|" : ""), x + 24, y + 52, { s: 17, a: "left", c: "#0F172A" }); c.restore(); m.field = [x + 12, y + 32, w - 24, 40];
    H.btn(c, m, "show", [x + w - 62, y + 38, 44, 28], m.show ? "🙈" : "👁️", { s: 14 });
    const cw = port ? (w - 24 - 4 * 6) / 5 : (w - 24 - 6 * 6) / 7; CHIPS.forEach((s, i) => H.btn(c, m, "chip:" + i, [x + 12 + (i % (port ? 5 : 7)) * (cw + 6), y + 82 + Math.floor(i / (port ? 5 : 7)) * 32, cw, 26], s, { s: 11.5, fill: "#EFF6FF", stroke: "#BFDBFE", tc: "#1E40AF" }));
    let yy = y + 82 + Math.ceil(CHIPS.length / (port ? 5 : 7)) * 32; const bw = (w - 24 - 12) / 3;
    H.btn(c, m, "bs", [x + 12, yy, bw, 28], "⌫ Zmazať", { s: 11 }); H.btn(c, m, "clr", [x + 18 + bw, yy, bw, 28], "✖ Vyčistiť", { s: 11 }); H.btn(c, m, "rnd", [x + 24 + 2 * bw, yy, bw, 28], "🎲 Náhodné", { s: 11 }); yy += 40;
    // analýza
    const lvl = A.sec < 60 ? 0 : A.sec < 3.15e7 ? 1 : A.sec < 3.15e9 * 3 ? 2 : 3, cols = ["#EF4444", "#F59E0B", "#84CC16", "#22C55E"], names = ["veľmi slabé", "slabé", "dobré", "výborné"];
    D.box(c, x + 12, yy, w - 24, 12, 6, "#E2E8F0"); const u = Math.min(1, Math.log10(A.guesses + 1) / 20), us = m.us = m.us == null ? u : m.us + (u - m.us) * .15; D.box(c, x + 12, yy, (w - 24) * us, 12, 6, cols[lvl]);
    T(c, `Sila: ${names[lvl]}  ·  prelomenie: ${fmtT(A.sec)}`, x + 12, yy + 26, { s: 12.5, b: 1, a: "left", c: cols[lvl] }); yy += 40;
    [["dĺžka " + A.len + (A.len >= 12 ? " ✓" : " (aspoň 12)"), A.len >= 12], ["malé", A.low], ["VEĽKÉ", A.up], ["čísla", A.dig], ["znaky", A.sym], [A.rank >= 0 ? "v slovníku!" : "nie v slovníku", A.rank < 0]].forEach(([lb, ok], i) => { const cx = x + 12 + (i % 3) * ((w - 24) / 3), cy = yy + Math.floor(i / 3) * 20; T(c, (ok ? "✅ " : "❌ ") + lb, cx, cy, { s: 10.5, a: "left", c: ok ? "#15803D" : "#B91C1C" }); }); yy += 44;
    if (yy < y + h - 10) T(c, "Útočník by použil: " + A.how, x + 12, yy, { s: 10.5, a: "left", c: "#64748B" });
    /* útok */
    const [ax, ay, aw, ah] = L.atk; D.box(c, ax, ay, aw, ah, 14, "#020617", "#334155", 1.2); T(c, port ? "💀 Útok (10 mld./s)" : "💀 Útok na heslo (10 mld. pokusov/s)", ax + 14, ay + 18, { s: 12, b: 1, a: "left", c: "#F87171" });
    const R = m.run; c.font = `11.5px ${MONO}`; c.textAlign = "left"; c.textBaseline = "middle";
    if (R) { const el = t - R.t0, A2 = R.A;
      const dictN = COMMON.length, dictT = 1.6, showWord = Math.min(dictN - 1, Math.floor(el / dictT * dictN));
      const lines = []; if (el < dictT || A2.rank >= 0) { const upto = A2.rank >= 0 ? Math.min(A2.rank, showWord) : showWord; for (let k = Math.max(0, upto - 6); k <= upto; k++) lines.push(["skúšam: " + COMMON[k], k === A2.rank && el * dictN / dictT >= A2.rank ? "#4ADE80" : "#94A3B8"]); }
      else { const bf = Math.min(1, (el - dictT) / 5), est = A2.sec, doneBF = est < 3600; const prog = doneBF ? Math.min(1, (el - dictT) / Math.max(.6, Math.min(5, est / 720))) : bf * Math.min(1, 3600 / est * 50);
        lines.push(["slovník: nenašlo ✗", "#94A3B8"]); lines.push([`metóda: ${A2.how}`, "#94A3B8"]); for (let k = 0; k < 4; k++) lines.push([[...Array(Math.max(4, Math.min(16, A2.len)))].map(() => "abcdefghijklmnop0123456789!#"[Math.floor(Math.random() * 28)]).join(""), "#475569"]);
        D.box(c, ax + 14, ay + ah - 92, aw - 28, 12, 6, "#1E293B"); D.box(c, ax + 14, ay + ah - 92, (aw - 28) * prog, 12, 6, "#EF4444"); T(c, `prehľadané ${(prog * 100).toFixed(prog < .01 ? 4 : 1).replace(".", ",")} %`, ax + 14, ay + ah - 70, { s: 10.5, a: "left", c: "#FCA5A5" }); }
      lines.forEach(([s, col], k) => { c.fillStyle = col; c.font = `11.5px ${MONO}`; c.fillText(s, ax + 16, ay + 44 + k * 16); });
      if (!R.done) { const crackedAt = A2.rank >= 0 ? (A2.rank + 1) / dictN * dictT + .3 : A2.sec < 3600 ? dictT + Math.max(.6, Math.min(5, A2.sec / 720)) : null; if (crackedAt != null && el >= crackedAt) { R.done = 1; R.cr = 1; window.SIMDU.fire(m.tid, "res", "1"); H.snd.bad(); } else if (crackedAt == null && el > dictT + 5.2) { R.done = 1; R.cr = 0; window.SIMDU.fire(m.tid, "res", "0"); H.snd.win(); } }
      if (R.done) { D.box(c, ax + 14, ay + ah - 52, aw - 28, 38, 10, R.cr ? "#7F1D1D" : "#14532D"); T(c, R.cr ? `💀 PRELOMENÉ: „${st.pw}“` : `🛡️ Útočník to vzdal – trvalo by ${fmtT(A2.sec)}`, ax + aw / 2, ay + ah - 33, { s: 12.5, b: 1, c: "#fff" }); } }
    else { c.fillStyle = "#64748B"; c.fillText("> čakám na spustenie útoku…", ax + 16, ay + 48); }
    if (!R || R.done) H.btn(c, m, "atk", [ax + aw - 170, ay + 6, 156, 26], "💀 Spustiť útok", { on: true, col: "#DC2626", s: 11.5 });
    /* správca hesiel a únik */
    const [mx, my, mw, mh] = L.mgr; D.box(c, mx, my, mw, mh, 14, "#fff", "#CBD5E1", 1.2); T(c, "🗝️ Tvoje účty", mx + 14, my + 18, { s: 14, b: 1, a: "left" });
    H.btn(c, m, "man", [mx + 12, my + 32, mw - 24, 32], st.man ? "✅ Správca hesiel: každý účet má iné heslo" : "⚠️ Všade rovnaké heslo – zapnúť správcu hesiel", { on: !!st.man, col: "#16A34A", s: 10.5 });
    let ky = my + 78; const lk = st.leak;
    SITES.forEach(([ic, n], i) => { const comp = lk && (st.man ? i === 1 : true); D.box(c, mx + 12, ky, mw - 24, 58, 10, comp ? "#FEE2E2" : "#F8FAFC", comp ? "#EF4444" : "#E2E8F0", 1.2); T(c, ic + " " + n, mx + 22, ky + 16, { s: 12.5, b: 1, a: "left" });
      T(c, "heslo: " + (st.man ? (m.mpw || (m.mpw = SITES.map(randPw)))[i] : st.pw), mx + 22, ky + 38, { s: 10.5, a: "left", c: "#475569" }); if (comp) T(c, "😈 útočník sa prihlásil", mx + mw - 22, ky + 16, { s: 10, b: 1, a: "right", c: "#B91C1C" }); ky += 66; });
    H.btn(c, m, "leak", [mx + 12, ky + 4, mw - 24, 34], "💥 Simulovať únik hesiel z Instagramu", { on: true, col: "#7C3AED", s: 11 }); ky += 48;
    if (lk) H.wrap(c, st.man ? "✅ Unikol len Instagram. Ostatné účty majú iné heslo – útočník s ním nič nespraví." : "💀 Útočník skúsil uniknuté heslo aj na iných stránkach – a všade prešlo! (credential stuffing)", mw - 24, 11).forEach(l => { T(c, l, mx + 12, ky, { s: 11, a: "left", c: st.man ? "#15803D" : "#B91C1C" }); ky += 15; });
    ky += 10; H.wrap(c, "💡 Správca hesiel (Bitwarden, KeePass…) si pamätá dlhé náhodné heslá za teba – ty si pamätáš len jedno hlavné heslo.", mw - 24, 10.5).forEach(l => { T(c, l, mx + 12, ky, { s: 10.5, a: "left", c: "#64748B" }); ky += 14; });
    H.btn(c, m, "reset", [mx + mw - 98, my + 6, 88, 22], "🔁 Odznova", { s: 10 });
    H.toast(c, W, m, t);
    D.status(c, W, Hh, "🔐 Skladaj heslo ťukaním na čipy alebo klikni do poľa a píš. Potom ho skús prelomiť útokom.", "");
  }
  function key(m, st, tid, k) { if (k === "Backspace") { window.SIMDU.fire(tid, "pw", [...st.pw].slice(0, -1).join("")); m.run = null; return; } if (k === "Enter") return; if (k.length === 1) { window.SIMDU.fire(tid, "pw", st.pw + k); m.run = null; return; } return false; }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), inF = H.inR(x, y, m.field);
    if (type === "hover" || type === "hit") return !!(u || inF);
    if (type === "down") { H.ac(); if (inF || u) H.kbd(tid, k => key(m, st, tid, k)); m.tap = u ? u[0] : inF ? "field" : null; return !!m.tap; }
    if (type === "up") { const tp = m.tap; m.tap = null; if (!tp || tp === "field" || !u || u[0] !== tp) return true; const [k, v] = tp.split(":");
      if (k === "chip") { window.SIMDU.fire(tid, "pw", st.pw + CHIPS[+v]); m.run = null; H.snd.tap(); }
      else if (k === "bs") { window.SIMDU.fire(tid, "pw", [...st.pw].slice(0, -1).join("")); m.run = null; }
      else if (k === "clr") { window.SIMDU.fire(tid, "pw", ""); m.run = null; }
      else if (k === "rnd") { window.SIMDU.fire(tid, "pw", randPw()); m.run = null; H.snd.tap(); }
      else if (k === "show") m.show = !m.show;
      else if (k === "atk") { m.run = { t0: t, A: analyze(st.pw) }; H.snd.click(); }
      else if (k === "man") { window.SIMDU.fire(tid, "man", "1"); m.mpw = null; H.snd.ok(); }
      else if (k === "leak") { window.SIMDU.fire(tid, "leak", "1"); (st.man ? H.snd.ok : H.snd.bad)(); }
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.run = null; }
      return true; }
    if (type === "cancel") { m.tap = null; return true; }
    return type === "move";
  }
  SIMS.h_heslo = {
    name: "Lámač hesiel", ic: "🔐",
    intro: "Vytvor heslo a zisti, ako dlho by ho <b>útočník</b> lámal pri 10 miliardách pokusov za sekundu. Potom spusti <b>útok</b> – slovníkový aj hrubou silou – a uvidíš, či tvoje heslo vydrží. Nakoniec si vyskúšaj, prečo nemať <b>všade rovnaké heslo</b> a ako pomáha <b>správca hesiel</b>.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 640, "⌨️ Klikni do poľa a píš, alebo skladaj heslo z čipov. Tlačidlom 👁️ heslo ukážeš."); },
    snap(st) { N(st); const A = analyze(st.pw); return { len: A.len, sec: A.sec, cracked: st.res ? st.res.cracked : null, tested: !!st.res && st.res.len === A.len, man: st.man, comp: st.leak ? st.leak.comp : null }; },
    desc: s => `heslo ${s.len} znakov, prelomenie ${fmtT(s.sec)}${s.cracked === 0 ? ", útok neuspel" : s.cracked === 1 ? ", útok uspel" : ""}${s.comp != null ? `, pri úniku napadnuté účty: ${s.comp}` : ""}`,
    goals: { a: [
      G("Vytvor heslo s aspoň <b>12 znakmi</b>, ktoré <b>útok neprelomí</b> (spusti útok).", s => s.len >= 12 && s.cracked === 0 && s.sec > 3.15e9, "napr. pes-Rex-skáče-cez-plot! – veta zo slov so znakmi, potom 💀 Spustiť útok"),
      G("Zapni <b>správcu hesiel</b> a nasimuluj únik z Instagramu – útočník sa smie dostať len na <b>1 účet</b>.", s => s.man && s.comp === 1, "zapnúť správcu hesiel → 💥 Simulovať únik"),
      Q("Ktoré heslo je <b>najbezpečnejšie</b>?", ["pes-Rex-skáče-cez-plot!", "P@ssw0rd", "Jana2010", "qwertz123"], "dlhá veta zo slov so znakmi je dlhá aj ľahko zapamätateľná")] },
    memo: ["Bezpečné heslo je <b>dlhé</b> (12+ znakov) – najlepšie <b>veta zo slov</b> so znakmi.", "Nepoužívaj mená, dátumy narodenia ani slová zo slovníka s číslom na konci.", "<b>Každý účet = iné heslo</b>. Pomôže <b>správca hesiel</b> a dvojfaktorové overenie."],
    vedel: "Na stránke haveibeenpwned.com zistíš, či tvoj e-mail neunikol pri niektorom úniku hesiel.",
    an: { w: 800, h: 640, pw: 380, ph: 1330, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Binárny stroj (1. ročník 1.5 – prevody čísel medzi sústavami) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const MONO = 'ui-monospace,Consolas,"DejaVu Sans Mono",monospace';
  const init = () => ({ v: 0, best: 0, last: null, runs: 0 });
  const N = st => H.norm(st, "v", init);
  function act(st, a, v) {
    N(st);
    if (a === "set") { const n = +v; if (!(n >= 0 && n <= 255)) return false; st.v = n; return "save"; }
    if (a === "game") { const s = +v; st.last = s; st.best = Math.max(st.best || 0, s); return true; }
    if (a === "reset") { H.reset(st, init); return true; }
    return false;
  }
  const bin = v => v.toString(2).padStart(8, "0"), hex = v => v.toString(16).toUpperCase().padStart(2, "0"), oct = v => v.toString(8);
  const LAY = { l: { W: 800, H: 620, mach: [12, 12, 776, 270], bases: [12, 292, 380, 288], game: [404, 292, 384, 288] }, p: { W: 380, H: 1120, mach: [12, 12, 356, 330], bases: [12, 352, 356, 330], game: [12, 692, 356, 380] } };
  const MODES = [["d", "desiatková"], ["h", "šestnástková"], ["o", "osmičková"]];
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; const v = st.v, b = bin(v);
    D.bg(c, W, Hh, "#0B1120", "#111827");
    /* stroj s vypínačmi */
    const [x, y, w, h] = L.mach; D.box(c, x, y, w, h, 16, "#1F2937", "#374151", 1.5);
    T(c, "💡 Binárny stroj – 8 bitov = 1 bajt", x + 16, y + 20, { s: 14, b: 1, a: "left", c: "#F9FAFB" });
    const n = 8, sw = (w - 32) / n; m.bits = [];
    for (let i = 0; i < n; i++) { const pv = 1 << (7 - i), on = b[i] === "1", cx = x + 16 + sw * i + sw / 2, bulbY = y + (port ? 66 : 76), r = Math.min(sw * .32, 24);
      if (on) { const gl = c.createRadialGradient(cx, bulbY, 2, cx, bulbY, r * 2.4); gl.addColorStop(0, "rgba(253,224,71,.75)"); gl.addColorStop(1, "rgba(253,224,71,0)"); c.fillStyle = gl; c.beginPath(); c.arc(cx, bulbY, r * 2.4, 0, 6.29); c.fill(); }
      c.fillStyle = on ? "#FDE047" : "#374151"; c.beginPath(); c.arc(cx, bulbY, r, 0, 6.29); c.fill(); c.strokeStyle = on ? "#FEF9C3" : "#4B5563"; c.lineWidth = 2; c.stroke(); D.box(c, cx - r * .45, bulbY + r * .85, r * .9, r * .5, 2, "#9CA3AF");
      T(c, String(pv), cx, bulbY + r + (port ? 22 : 26), { s: port ? 12 : 15, b: 1, c: on ? "#FDE047" : "#9CA3AF" }); T(c, "2" + ["⁷", "⁶", "⁵", "⁴", "³", "²", "¹", "⁰"][i], cx, bulbY + r + (port ? 38 : 44), { s: port ? 10 : 11, c: "#6B7280" });
      const sy = y + h - (port ? 92 : 96), swH = port ? 56 : 62, swW = Math.min(sw * .6, 40); D.box(c, cx - swW / 2, sy, swW, swH, 10, "#111827", "#4B5563", 1.5);
      const ky = on ? sy + 6 : sy + swH / 2; D.box(c, cx - swW / 2 + 4, ky, swW - 8, swH / 2 - 6, 7, on ? "#22C55E" : "#6B7280"); T(c, on ? "1" : "0", cx, sy + swH + 14, { s: 16, b: 1, c: on ? "#4ADE80" : "#9CA3AF" });
      m.bits.push([i, cx - sw / 2, bulbY - r, sw, sy + swH - bulbY + r + 20]); }
    // nibble skupiny
    [0, 4].forEach(k => { const gx = x + 16 + sw * k, gw = sw * 4 - 6; c.strokeStyle = k ? "#38BDF8" : "#A78BFA"; c.setLineDash([4, 4]); c.lineWidth = 1.5; D.rr(c, gx + 3, y + 36, gw, h - 50, 10); c.stroke(); c.setLineDash([]); const lb = (k ? "dolná" : "horná") + " štvorica = " + hex(v)[k ? 1 : 0]; c.font = `700 10px ${H.FONT}`; const lw = c.measureText(lb).width + 12; D.box(c, gx + 3 + gw / 2 - lw / 2, y + 29, lw, 14, 7, "#1F2937"); T(c, lb, gx + 3 + gw / 2, y + 36, { s: 10, b: 1, c: k ? "#38BDF8" : "#A78BFA" }); });
    /* sústavy */
    const [bx, by, bw, bh] = L.bases; D.box(c, bx, by, bw, bh, 14, "#F9FAFB", "#D1D5DB", 1);
    T(c, "🔢 To isté číslo v sústavách", bx + 14, by + 18, { s: 13, b: 1, a: "left", c: "#111827" });
    const rows = [["2", "dvojková", b.replace(/(\d{4})(\d{4})/, "$1 $2"), "#16A34A"], ["10", "desiatková", String(v), "#111827"], ["16", "šestnástková", hex(v), "#2563EB"], ["8", "osmičková", oct(v), "#7C3AED"]];
    rows.forEach(([base, nm, val, col], i) => { const ry = by + 36 + i * 46; D.box(c, bx + 12, ry, bw - 24, 40, 10, "#fff", "#E5E7EB", 1); T(c, nm, bx + 22, ry + 13, { s: 10.5, a: "left", c: "#6B7280" }); T(c, "(" + base + ")", bx + 22, ry + 29, { s: 10, b: 1, a: "left", c: "#9CA3AF" }); c.font = `700 ${port ? 18 : 20}px ${MONO}`; c.fillStyle = col; c.textAlign = "right"; c.textBaseline = "middle"; c.fillText(val, bx + bw - 24, ry + 21); });
    const sumY = by + 36 + 4 * 46 + 4; const parts = b.split("").map((d, i) => d === "1" ? 1 << (7 - i) : 0).filter(Boolean); H.wrap(c, (parts.length ? parts.join(" + ") : "0") + " = " + v, bw - 28, 12).slice(0, 2).forEach((l, k) => T(c, l, bx + 14, sumY + 10 + k * 15, { s: 12, b: 1, a: "left", c: "#374151" }));
    const ow = (bw - 24 - 4 * 6) / 5; [["dec", "−1"], ["inc", "+1"], ["shl", "« ×2"], ["shr", "÷2 »"], ["zero", "0"]].forEach(([k, lb], i) => H.btn(c, m, k, [bx + 12 + i * (ow + 6), by + bh - 40, ow, 30], lb, { s: 12, fill: "#EEF2FF", stroke: "#C7D2FE", tc: "#3730A3" }));
    /* hra */
    const [gx, gy, gw, gh] = L.game; D.box(c, gx, gy, gw, gh, 14, "#1F2937", "#374151", 1); T(c, "🎮 Hra: nastav číslo na čas", gx + 14, gy + 18, { s: 13, b: 1, a: "left", c: "#F9FAFB" });
    const G0 = m.game; if (G0 && !G0.over) { const left = Math.max(0, 60 - (t - G0.t0)); if (left <= 0) { G0.over = 1; window.SIMDU.fire(m.tid, "game", String(G0.sc)); (G0.sc >= 5 ? H.snd.win : H.snd.ok)(); }
      if (G0.tg === v && !G0.over) { G0.sc++; G0.flash = t; H.snd.ok(); const md = MODES[Math.floor(Math.random() * 3)][0]; let nt; do nt = Math.floor(Math.random() * 256); while (nt === v); G0.tg = nt; G0.md = md; }
      const tg = G0.md === "d" ? String(G0.tg) : G0.md === "h" ? hex(G0.tg) : oct(G0.tg), mdn = MODES.find(q => q[0] === G0.md)[1];
      T(c, "Nastav vypínače na číslo:", gx + gw / 2, gy + 52, { s: 12, c: "#D1D5DB" }); T(c, tg, gx + gw / 2, gy + 100, { s: 46, b: 1, c: G0.md === "h" ? "#60A5FA" : G0.md === "o" ? "#C4B5FD" : "#FDE047" }); T(c, "(" + mdn + " sústava)", gx + gw / 2, gy + 138, { s: 12, b: 1, c: "#9CA3AF" });
      D.box(c, gx + 16, gy + 160, gw - 32, 12, 6, "#374151"); D.box(c, gx + 16, gy + 160, (gw - 32) * left / 60, 12, 6, left < 10 ? "#EF4444" : "#22C55E");
      T(c, `⏱ ${Math.ceil(left)} s     ⭐ ${G0.sc}`, gx + gw / 2, gy + 194, { s: 18, b: 1, c: "#F9FAFB" }); if (G0.flash && t - G0.flash < .5) T(c, "✔ správne!", gx + gw / 2, gy + 222, { s: 14, b: 1, c: "#4ADE80" });
      H.btn(c, m, "stop", [gx + gw / 2 - 60, gy + gh - 44, 120, 30], "⏹ Ukončiť", { fill: "#374151", stroke: "#4B5563", tc: "#fff", s: 11 }); }
    else { H.wrap(c, "Do 60 sekúnd nastav čo najviac čísel. Zadanie môže byť v desiatkovej, šestnástkovej aj osmičkovej sústave!", gw - 28, 12).forEach((l, k) => T(c, l, gx + 14, gy + 50 + k * 17, { s: 12, a: "left", c: "#D1D5DB" }));
      if (G0 && G0.over) T(c, `Koniec! Získal si ⭐ ${G0.sc}`, gx + gw / 2, gy + 130, { s: 20, b: 1, c: "#FDE047" }); T(c, `Najlepší výsledok: ⭐ ${st.best || 0}`, gx + gw / 2, gy + 164, { s: 13, b: 1, c: "#9CA3AF" });
      H.btn(c, m, "start", [gx + 30, gy + gh - 60, gw - 60, 40], G0 ? "▶ Hrať znova" : "▶ Štart hry", { on: true, col: "#16A34A", s: 14 }); }
    H.btn(c, m, "reset", [x + w - 98, y + 6, 88, 24], "🔁 Odznova", { fill: "#374151", stroke: "#4B5563", tc: "#fff", s: 10 });
    H.toast(c, W, m, t);
    D.status(c, W, Hh, "💡 Ťukaj na vypínače alebo žiarovky. Každý bit má hodnotu: 128, 64, 32, 16, 8, 4, 2, 1 – sčítaj tie, ktoré svietia.", "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y), bt = (m.bits || []).find(q => H.inR(x, y, [q[1], q[2], q[3], q[4]]));
    if (type === "hover" || type === "hit") return !!(u || bt);
    if (type === "down") { H.ac(); m.tap = bt ? "bit:" + bt[0] : u ? u[0] : null; return !!m.tap; }
    if (type === "up") { const tp = m.tap; m.tap = null; if (!tp) return true; const v = st.v;
      if (tp.startsWith("bit:")) { const i = +tp.slice(4); window.SIMDU.fire(tid, "set", String(v ^ (1 << (7 - i)))); H.tone(v & (1 << (7 - i)) ? 500 : 900, .05, 0, .04, "square"); return true; }
      if (!u || u[0] !== tp) return true;
      if (tp === "inc") window.SIMDU.fire(tid, "set", String((v + 1) % 256)); else if (tp === "dec") window.SIMDU.fire(tid, "set", String((v + 255) % 256)); else if (tp === "shl") { if (v > 127) H.say(m, "⚠️ Pretečenie! Najvyšší bit vypadol – 8 bitov nestačí.", "bad", t); window.SIMDU.fire(tid, "set", String((v << 1) & 255)); } else if (tp === "shr") window.SIMDU.fire(tid, "set", String(v >> 1)); else if (tp === "zero") window.SIMDU.fire(tid, "set", "0");
      else if (tp === "start") { let tg; do tg = Math.floor(Math.random() * 256); while (tg === v); m.game = { t0: t, sc: 0, tg, md: "d" }; H.snd.click(); }
      else if (tp === "stop") { if (m.game) { m.game.over = 1; window.SIMDU.fire(tid, "game", String(m.game.sc)); } }
      else if (tp === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.game = null; }
      H.snd.tap(); return true; }
    if (type === "cancel") { m.tap = null; return true; }
    return type === "move";
  }
  SIMS.h_binar = {
    name: "Binárny stroj", ic: "💡",
    intro: "Počítač pozná len <b>0 a 1</b> – vypnuté a zapnuté. Ťukaním na vypínače rozsvieť žiarovky a sleduj, ako sa to isté číslo zapíše v <b>dvojkovej, desiatkovej, šestnástkovej a osmičkovej</b> sústave. Potom si zahraj hru na čas!",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 620, "👆 Ťukni na vypínač alebo žiarovku – prepne sa bit. Tlačidlá +1, ×2, ÷2 ukážu, ako počítač počíta."); },
    snap(st) { N(st); return { v: st.v, best: st.best || 0, last: st.last }; },
    desc: s => `číslo ${s.v} = ${bin(s.v)}₂ = ${hex(s.v)}₁₆ = ${oct(s.v)}₈ · najlepšia hra ⭐ ${s.best}`,
    goals: { a: [
      G("Nastav na stroji číslo, ktoré sa v šestnástkovej sústave zapíše <b>2A</b>, a zapíš stav.", s => s.v === 42, "2A₁₆ = 2·16 + 10 = 42 = 0010 1010₂ (bity 32, 8, 2)"),
      G("V hre na čas získaj aspoň <b>5 hviezdičiek</b>.", s => s.best >= 5, "▶ Štart hry a nastavuj čísla – pomôže rozdelenie na dve štvorice"),
      Q("Koľko <b>rôznych čísel</b> sa dá zapísať pomocou 8 bitov?", ["256 (od 0 po 255)", "255", "128", "8"], "2⁸ = 256")] },
    memo: ["Bit = 0 alebo 1. <b>8 bitov = 1 bajt</b> = čísla 0 – 255.", "Hodnoty bitov: <b>128 64 32 16 8 4 2 1</b> – sčítaj tie, ktoré sú 1.", "Šestnástková: každé <b>4 bity = 1 cifra</b> (0 – 9, A – F). Osmičková: po 3 bitoch."],
    vedel: "Farby na webe sa píšu šestnástkovo – #FF0000 je červená: FF = 255 červenej, 00 zelenej, 00 modrej.",
    an: { w: 800, h: 620, pw: 380, ph: 1120, frame, ptr }
  };
})();
/* ===== SUPER SIMULÁTOR: Nastav sieťovú kartu (2. ročník 5.4 – TCP/IP: IP, maska, brána, DNS) ===== */
(function () {
  "use strict";
  const { SIMS } = window.SIMDU, D = window.SIMDU.D, G = window.SIMDU.G, Q = window.SIMDU.Q, H = window.SIMDU.HQ, T = H.T;
  const MONO = 'ui-monospace,Consolas,"DejaVu Sans Mono",monospace';
  const F = {
    ip: ["IP adresa", ["192.168.10.25", "192.168.1.25", "192.168.10.50", "192.168.10.300"]],
    mask: ["Maska podsiete", ["255.255.255.0", "255.255.0.0", "255.0.255.0"]],
    gw: ["Predvolená brána", ["192.168.10.1", "192.168.10.254", ""]],
    dns: ["Server DNS", ["8.8.8.8", "192.168.10.1", "1.2.3.4", ""]]
  };
  const init = () => ({ mode: "static", ip: "192.168.1.25", mask: "255.255.255.0", gw: "", dns: "", tests: {}, runs: 0 });
  const N = st => H.norm(st, "mode", init);
  const oct = s => s.split(".").map(Number), valid = s => { const o = oct(s); return o.length === 4 && o.every(x => x >= 0 && x <= 255); };
  const maskOk = s => { if (!valid(s)) return false; const b = oct(s).map(x => x.toString(2).padStart(8, "0")).join(""); return /^1+0*$/.test(b); };
  const sameNet = (a, b, m) => oct(a).every((x, i) => (x & oct(m)[i]) === (oct(b)[i] & oct(m)[i]));
  function cfg(st) { return st.mode === "dhcp" ? { ip: "192.168.10.137", mask: "255.255.255.0", gw: "192.168.10.1", dns: "192.168.10.1" } : st; }
  function ping(st, tg) {   // vráti [ok, kde_zlyhalo, výstup]
    const C = cfg(st), out = [];
    if (!valid(C.ip)) return [0, "pc", [`Chyba: ${C.ip} nie je platná IP adresa (číslo väčšie ako 255).`]];
    if (!maskOk(C.mask)) return [0, "pc", ["Chyba: neplatná maska podsiete."]];
    if (C.ip === "192.168.10.50" || C.ip === "192.168.10.1") return [0, "sw", ["⚠️ Konflikt IP adries – túto adresu už používa iné zariadenie!", "Vypršal časový limit žiadosti."]];
    const lan = sameNet(C.ip, "192.168.10.1", C.mask) && sameNet(C.ip, "192.168.10.50", C.mask);
    const ok = ip => [`Odpoveď od ${ip}: bajty=32 čas=${ip.startsWith("192") ? 1 + Math.floor(Math.random() * 3) : 14 + Math.floor(Math.random() * 9)}ms TTL=${ip.startsWith("192") ? 64 : 117}`];
    if (tg === "pr") return lan ? [1, null, ok("192.168.10.50")] : [0, "pc", ["Cieľový hostiteľ je nedostupný.", "(PC je v inej sieti – nesedí IP adresa alebo maska)"]];
    if (tg === "ro") return lan ? [1, null, ok("192.168.10.1")] : [0, "pc", ["Cieľový hostiteľ je nedostupný."]];
    if (tg === "in" || tg === "go") { if (!lan) return [0, "pc", ["Prenos zlyhal. Všeobecné zlyhanie."]]; if (C.gw !== "192.168.10.1") return [0, "sw", [C.gw ? "Vypršal časový limit žiadosti. (brána 192.168.10.254 neexistuje)" : "Prenos zlyhal. Nie je nastavená predvolená brána."]];
      if (tg === "in") return [1, null, ok("8.8.8.8")];
      if (!(C.dns === "8.8.8.8" || C.dns === "192.168.10.1")) return [0, "dns", ["Ping nenašiel hostiteľa google.sk.", C.dns ? "(DNS server 1.2.3.4 neodpovedá)" : "(nie je nastavený DNS server)"]];
      return [1, null, ["google.sk → 142.251.36.67 (preložil DNS)"].concat(ok("142.251.36.67"))]; }
    return [0, "pc", ["?"]];
  }
  function act(st, a, v) {
    N(st);
    if (a === "mode") { if (!["dhcp", "static"].includes(v)) return false; st.mode = v; st.tests = {}; return "save"; }
    if (a === "set") { const [k, x] = [v.slice(0, v.indexOf(":")), v.slice(v.indexOf(":") + 1)]; if (!F[k] || !F[k][1].includes(x)) return false; st[k] = x; st.tests = {}; return "save"; }
    if (a === "test") { const r = ping(st, v); st.tests[v] = r[0]; return "save"; }
    if (a === "reset") { H.reset(st, init); return "save"; }
    return false;
  }
  const NODES = { pc: [60, 120, "💻", "Tvoje PC"], sw: [190, 120, "🔀", "Prepínač"], pr: [190, 220, "🖨️", "Tlačiareň .50"], ro: [320, 120, "📡", "Router .1"], net: [430, 120, "☁️", "Internet"], dns: [430, 220, "📖", "DNS server"], go: [540, 120, "🌐", "google.sk"] };
  const PATH = { pr: ["pc", "sw", "pr"], ro: ["pc", "sw", "ro"], in: ["pc", "sw", "ro", "net"], go: ["pc", "sw", "ro", "net", "dns", "net", "go"] };
  const LAY = { l: { W: 800, H: 640, dlg: [12, 12, 360, 588], map: [384, 12, 404, 270], con: [384, 292, 404, 308] }, p: { W: 380, H: 1360, dlg: [12, 12, 356, 600], map: [12, 624, 356, 260], con: [12, 894, 356, 420] } };
  function frame(c, W, Hh, t, dt, st, m, port) {
    N(st); const L = LAY[port ? "p" : "l"]; m.ui = []; const C = cfg(st);
    D.bg(c, W, Hh, "#E2E8F0", "#F1F5F9");
    /* dialóg IPv4 */
    const [x, y, w, h] = L.dlg; D.box(c, x, y, w, h, 10, "#fff", "#94A3B8", 1.2); D.box(c, x, y, w, 30, 10, "#F1F5F9"); c.fillStyle = "#F1F5F9"; c.fillRect(x, y + 20, w, 10);
    T(c, "Vlastnosti: Protokol IPv4 (TCP/IPv4)", x + 12, y + 16, { s: 11.5, b: 1, a: "left" }); let yy = y + 44;
    [["dhcp", "◉ Získať IP adresu automaticky (DHCP)"], ["static", "◉ Použiť nasledujúcu IP adresu:"]].forEach(([k, lb]) => { H.btn(c, m, "mode:" + k, [x + 12, yy, w - 24, 28], (st.mode === k ? "🔘 " : "⚪ ") + lb.slice(2), { on: st.mode === k, col: "#2563EB", s: 11 }); yy += 34; });
    yy += 4;
    Object.keys(F).forEach(k => { const [lb, opts] = F[k], dis = st.mode === "dhcp"; T(c, lb + ":", x + 14, yy + 6, { s: 11, b: 1, a: "left", c: dis ? "#94A3B8" : "#334155" });
      D.box(c, x + w - 168, yy - 6, 154, 24, 4, dis ? "#F1F5F9" : "#fff", "#94A3B8", 1); T(c, C[k] || "", x + w - 160, yy + 6, { s: 12, a: "left", c: dis ? "#64748B" : "#0F172A" }); yy += 24;
      const bw = (w - 24 - (opts.length - 1) * 5) / opts.length; if (!dis) opts.forEach((o, i) => H.btn(c, m, `set:${k}:${o}`, [x + 12 + i * (bw + 5), yy, bw, 24], o || "(prázdne)", { on: st[k] === o, col: "#0EA5E9", s: o.length > 13 ? 8.5 : 9.5 }));
      yy += dis ? 10 : 36; });
    yy += 4; T(c, "🧪 Otestuj spojenie (ping):", x + 14, yy, { s: 12, b: 1, a: "left" }); yy += 10;
    const TS = [["pr", "🖨️ ping tlačiareň 192.168.10.50"], ["ro", "📡 ping router 192.168.10.1"], ["in", "☁️ ping internet 8.8.8.8"], ["go", "🌐 ping google.sk"]];
    TS.forEach(([k, lb]) => { const r = st.tests[k]; H.btn(c, m, "ping:" + k, [x + 12, yy, w - 60, 28], lb, { s: 10.5 }); if (r != null) T(c, r ? "✅" : "❌", x + w - 30, yy + 14, { s: 16 }); yy += 33; });
    H.btn(c, m, "ipconfig", [x + 12, yy + 2, (w - 30) / 2, 28], "⌨️ ipconfig", { s: 11 }); H.btn(c, m, "reset", [x + 18 + (w - 30) / 2, yy + 2, (w - 30) / 2, 28], "🔁 Odznova", { s: 11 });
    /* mapa siete */
    const [mx, my, mw, mh] = L.map; D.box(c, mx, my, mw, mh, 12, "#0F172A"); const sx = (mw - 30) / 580, P = k => [mx + 15 + NODES[k][0] * sx, my + 10 + NODES[k][1] * (mh - 40) / 260];
    [["pc", "sw"], ["sw", "pr"], ["sw", "ro"], ["ro", "net"], ["net", "dns"], ["net", "go"]].forEach(([a, b]) => { const A = P(a), B = P(b); c.strokeStyle = "#475569"; c.lineWidth = 3; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.stroke(); });
    Object.keys(NODES).forEach(k => { const [px, py] = P(k), fail = m.anim && m.anim.fail === k && m.anim.done; c.fillStyle = fail ? "#7F1D1D" : "#1E293B"; c.beginPath(); c.arc(px, py, port ? 18 : 22, 0, 6.29); c.fill(); c.strokeStyle = fail ? "#EF4444" : "#64748B"; c.lineWidth = 2; c.stroke(); D.e(c, NODES[k][2], px, py, port ? 18 : 22); T(c, NODES[k][3], px, py + (port ? 30 : 36), { s: port ? 8.5 : 10, b: 1, c: "#CBD5E1" }); });
    T(c, `PC: ${C.ip || "?"} / ${C.mask}`, mx + 12, my + mh - 12, { s: 10, b: 1, a: "left", c: "#94A3B8" });
    const A = m.anim; if (A) { const path = PATH[A.k], seg = (t - A.t0) / .45, stop = A.ok ? path.length - 1 : Math.max(0, path.indexOf(A.fail) >= 0 ? path.indexOf(A.fail) : 0); const pos = Math.max(0, Math.min(seg, stop));
      if (pos >= stop && !A.done) { A.done = 1; (A.ok ? H.snd.ok : H.snd.bad)(); }
      const i0 = Math.floor(pos), u = pos - i0, a0 = P(path[i0]), a1 = P(path[Math.min(path.length - 1, i0 + 1)]), px = D.lerp(a0[0], a1[0], A.done ? 0 : u), py = D.lerp(a0[1], a1[1], A.done ? 0 : u);
      D.box(c, px - 10, py - 7, 20, 14, 4, A.done ? (A.ok ? "#22C55E" : "#EF4444") : "#F59E0B"); T(c, A.done ? (A.ok ? "✓" : "✗") : "📦", px, py, { s: 10, b: 1, c: "#fff" }); }
    /* konzola */
    const [cx, cy, cw, ch] = L.con; D.box(c, cx, cy, cw, ch, 10, "#0C0C0C", "#334155", 1); T(c, "C:\\Users\\Jana> príkazový riadok", cx + 10, cy + 14, { s: 10.5, b: 1, a: "left", c: "#9CA3AF" });
    c.font = `11px ${MONO}`; c.textAlign = "left"; c.textBaseline = "middle"; const lines = (m.con || ["Klikni na ping alebo ipconfig."]).slice(-Math.floor((ch - 34) / 15));
    lines.forEach((l, i) => { c.fillStyle = l.startsWith("C:") ? "#E5E7EB" : /Odpoveď|preložil|IPv4|Maska|brána|DNS/.test(l) ? "#86EFAC" : /Chyba|Vypršal|nedostupný|zlyhal|nenašiel|Konflikt|⚠️/.test(l) ? "#FCA5A5" : "#D1D5DB"; c.save(); c.beginPath(); c.rect(cx + 8, cy + 24, cw - 16, ch - 30); c.clip(); c.fillText(l, cx + 10, cy + 34 + i * 15); c.restore(); });
    H.toast(c, W, m, t);
    const all = ["pr", "ro", "in", "go"].every(k => st.tests[k] === 1);
    D.status(c, W, Hh, all ? (st.mode === "static" ? "🏆 Statická konfigurácia funguje – tlačiareň, router, internet aj DNS!" : "✅ S DHCP všetko funguje. Skús to aj ručne (statická adresa).") : "🛠️ Nastav IP adresu, masku, bránu a DNS a otestuj spojenie pingom.", all ? "ok" : "");
  }
  function ptr(type, x, y, m, st, tid, port, t) {
    N(st); const u = H.hit(m, x, y);
    if (type === "hover" || type === "hit") return !!u;
    if (type === "down") { H.ac(); m.tap = u ? u[0] : null; return !!u; }
    if (type === "up") { const tp = m.tap; m.tap = null; if (!u || u[0] !== tp) return true; const k = tp.split(":")[0], v = tp.slice(k.length + 1);
      if (k === "mode") { window.SIMDU.fire(tid, "mode", v); H.snd.tap(); if (v === "dhcp") H.say(m, "📡 DHCP server v routeri pridelil adresu 192.168.10.137", "ok", t); }
      else if (k === "set") { window.SIMDU.fire(tid, "set", v); H.snd.tap(); }
      else if (k === "ping") { const r = ping(st, v), C = cfg(st), tgt = { pr: "192.168.10.50", ro: "192.168.10.1", in: "8.8.8.8", go: "google.sk" }[v]; window.SIMDU.fire(tid, "test", v);
        m.con = (m.con || []).concat(["", `C:\\Users\\Jana> ping ${tgt}`], r[2]).slice(-40); m.anim = { k: v, t0: t, ok: r[0], fail: r[1] === "pc" ? "pc" : r[1] === "sw" ? (v === "pr" || v === "ro" ? "sw" : "ro") : r[1] === "dns" ? "dns" : null, done: 0 }; if (!r[0] && r[1] === "sw" && /Konflikt/.test(r[2][0])) m.anim.fail = "sw"; H.snd.click(); }
      else if (k === "ipconfig") { const C = cfg(st); m.con = (m.con || []).concat(["", "C:\\Users\\Jana> ipconfig", "Adaptér Ethernet:", `   IPv4 adresa . . . . : ${C.ip}`, `   Maska podsiete. . . : ${C.mask}`, `   Predvolená brána. . : ${C.gw || "(žiadna)"}`, `   DNS servery . . . . : ${C.dns || "(žiadny)"}`, st.mode === "dhcp" ? "   DHCP povolené . . . : Áno" : "   DHCP povolené . . . : Nie"]).slice(-40); H.snd.tap(); }
      else if (k === "reset") { window.SIMDU.fire(tid, "reset", "1"); m.con = null; m.anim = null; }
      return true; }
    if (type === "cancel") { m.tap = null; return true; }
    return type === "move";
  }
  SIMS.h_ipcfg = {
    name: "Nastav sieťovú kartu", ic: "🌐",
    intro: "Tvoj počítač sa nevie pripojiť do siete. Otvor <b>vlastnosti protokolu IPv4</b> a nastav <b>IP adresu, masku, predvolenú bránu a DNS</b>. Každú zmenu over príkazom <b>ping</b> – na mape siete uvidíš, kam paket došiel a kde sa zasekol.",
    init, act,
    view(st, tid) { N(st); return H.view(tid, 800, 640, "👆 Hodnoty vyberáš ťuknutím. Ping posiela paket a v konzole uvidíš odpoveď ako vo Windows."); },
    snap(st) { N(st); const T2 = st.tests; return { mode: st.mode, pr: T2.pr, ro: T2.ro, in: T2.in, go: T2.go, all: ["pr", "ro", "in", "go"].every(k => T2[k] === 1) }; },
    desc: s => `${s.mode === "dhcp" ? "DHCP" : "statická IP"} · tlačiareň ${s.pr ? "✓" : "✗"} router ${s.ro ? "✓" : "✗"} internet ${s.in ? "✓" : "✗"} google.sk ${s.go ? "✓" : "✗"}`,
    goals: { a: [
      G("Nastav <b>statickú</b> IP adresu tak, aby úspešne prešli <b>všetky 4 pingy</b>.", s => s.mode === "static" && s.all, "IP 192.168.10.25, maska 255.255.255.0, brána 192.168.10.1, DNS 8.8.8.8 – potom otestuj všetky 4"),
      G("Ukáž chybu <b>DNS</b>: ping na <b>8.8.8.8 funguje</b>, ale <b>google.sk nie</b>.", s => s.in === 1 && s.go === 0, "dobrá IP, maska a brána, ale DNS 1.2.3.4 alebo prázdne – otestuj internet aj google.sk"),
      Q("Na čo slúži <b>DNS server</b>?", ["Prekladá názov (google.sk) na IP adresu", "Prideľuje IP adresy počítačom", "Spája počítače káblom", "Chráni pred vírusmi"], "DNS = telefónny zoznam internetu; IP adresy prideľuje DHCP")] },
    memo: ["<b>IP adresa</b> = adresa počítača v sieti, <b>maska</b> určuje, ktoré adresy sú v tej istej sieti.", "<b>Brána</b> (router) = cesta von do internetu. <b>DNS</b> prekladá názvy na IP adresy.", "<b>DHCP</b> nastaví všetko automaticky. Chybu hľadaj príkazmi <b>ping</b> a <b>ipconfig</b>."],
    vedel: "Adresa 8.8.8.8 patrí verejnému DNS serveru Google, 1.1.1.1 je DNS server firmy Cloudflare.",
    an: { w: 800, h: 640, pw: 380, ph: 1360, frame, ptr }
  };
})();
