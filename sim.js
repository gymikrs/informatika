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
  const locked = tid => { const s = G(); return !s || !!s.finished || !!s.viewOnly || revealed(tid); };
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
  function goalHTML(tid) { const spec = SIMS[TID[tid]], B = box(tid), GL = spec.goals[VAR[tid]] || spec.goals.a, R = revealed(tid), L = locked(tid);
    return `<div class="sx-goals">${GL.map((g, i) => { const v = B.g[i], ok = R && v != null && (g.k === "pick" ? v === g.a : !!g.ok(v));
      let body;
      if (g.k === "pick") { if (!B.o[i]) B.o[i] = shuffle(g.o.map((_, k) => k)); body = `<div class="sx-opts">${B.o[i].map(k => `<button type="button" class="sx-chip${v === k ? " on" : ""}${R && k === g.a ? " right" : ""}${R && v === k && k !== g.a ? " wrong" : ""}" data-sx="${tid}|_pick|${i}:${k}"${L ? " disabled" : ""}>${g.o[k]}</button>`).join("")}</div>`; }
      else { const s = spec.snap(B.st); body = `<div class="sx-gsave">${L ? "" : `<button type="button" class="sx-btn rec" data-sx="${tid}|_snap|${i}"${s ? "" : " disabled"}>📌 Zapísať aktuálny stav</button>`}<span class="sx-saved">${v != null ? "zapísané: <b>" + spec.desc(v) + "</b>" : s ? "<i>zatiaľ nezapísané</i>" : "<i>" + (spec.need || "") + "</i>"}</span></div>`; }
      return `<div class="sx-goal${R ? (ok ? " ok" : " bad") : ""}"><div class="sx-gt"><span class="sx-gn">${R ? (ok ? "✔" : "✖") : i + 1}</span><span>${g.t}</span></div>${body}${R && !ok ? `<div class="sx-sol">Správne: ${g.sol}</div>` : ""}</div>`; }).join("")}</div>`; }
  function taskHTML(tid) { const spec = SIMS[TID[tid]], B = box(tid), T = TASKS_REF[tid], GL = spec.goals[VAR[tid]] || spec.goals.a;
    const ready = GL.every((g, i) => B.g[i] != null);
    return `<div class="sx-sim"><p class="ins">${spec.intro}</p><div class="sx-panel" data-simtid="${tid}">${spec.view(B.st, tid)}</div>
      <p class="ins"><b>Zákazky:</b> pri každej nastav simulátor a klikni na <b>📌 Zapísať aktuálny stav</b>, alebo vyber odpoveď. Zapísané môžeš meniť${typeof REVEAL === "function" ? ", kým neukončíš domácu úlohu" : ", kým neklikneš na Skontrolovať"}. Za každú správnu zákazku 1 ⭐.</p>
      ${goalHTML(tid)}</div>` + checkBar(T, ready, "Splň a zapíš všetky tri zákazky."); }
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
    state: tid => (G() && G().sim) ? G().sim[tid] : null,
    install(STEPS, STEP_TASKS, TASKS, THEORY, cfg) {
      CFG = cfg; TASKS_REF = TASKS;
      let n = Object.values(STEP_TASKS).reduce((a, l) => a + l.length, 0);
      const ids = [], rows = [];
      cfg.sims.forEach(([key, v]) => { const tid = "sim_" + key; TID[tid] = key; VAR[tid] = v || "a"; ids.push(tid); const spec = SIMS[key];
        TASKS[tid] = { id: tid, type: "custom", sim: 1, max: 3, html: () => taskHTML(tid), act: () => {}, score: () => score(tid) };
        rows.push([++n, spec.ic, spec.name, tid]); });
      const i = STEPS.findIndex(s => s.id === "vysledok");
      STEPS.splice(i < 0 ? STEPS.length : i, 0, { id: "sim", title: "Simulátor", ic: "🧪", min: cfg.min || 6, col: "linear-gradient(120deg,#0F766E,#14B8A6)" });
      STEP_TASKS.sim = ids;
      THEORY.sim = cfg.sims.reduce((a, [k]) => a.concat(SIMS[k].memo || []), []);
      const txt = `<p>Teraz si vyskúšaš, ako to funguje naozaj. Čakajú ťa <b>${ids.length} simulátory</b>. V každom si najprv sám skúšaj, meň nastavenia a pozoruj, čo sa stane. Potom splň <b>3 zákazky</b>.</p>
        <p>Za túto zastávku môžeš získať <b>${ids.length * 3} ⭐ navyše</b>.</p>${cfg.sims.map(([k]) => `<p><b>${SIMS[k].ic} ${SIMS[k].name}</b></p>`).join("")}`;
      const vedel = SIMS[cfg.sims[0][0]].vedel;
      const figs = `<figure class="tfig"><svg viewBox="0 0 440 ${ids.length * 112}" role="img" aria-label="Simulátory">${cfg.sims.map(([k], j) => `<rect x="6" y="${6 + j * 112}" width="428" height="100" rx="16" fill="${j ? "#ECE5FC" : "#E3F4F8"}" stroke="${j ? "#6A3FD0" : "#0B6F8A"}" stroke-width="1.6"/><text x="64" y="${70 + j * 112}" text-anchor="middle" font-size="46">${SIMS[k].ic}</text><text x="120" y="${50 + j * 112}" font-size="16" font-weight="700" fill="#16213A">Simulátor ${j + 1}</text><text x="120" y="${74 + j * 112}" font-size="13" fill="#566381">${SIMS[k].name.length > 38 ? SIMS[k].name.slice(0, 37) + "…" : SIMS[k].name}</text>`).join("")}</svg><figcaption>Pokus – pozorovanie – záver</figcaption></figure>`;
      const sub = cfg.sub || "Vyskúšaj si učivo naživo v simulátoroch a splň zákazky.";
      const sayT = cfg.say || "Teraz je čas na pokusy! 🧪 Najprv sa so simulátorom pohraj, až potom plň zákazky.";
      SIMDU.view = function () { const cur = STEPS.findIndex(s => s.id === "sim");
        return banner(cur, sub) + say(sayT, "wow") + `<div class="theory tsplit"><div>${txt}${typeof VEDEL === "function" ? VEDEL(vedel) : ""}</div><div class="tfigs">${figs}</div></div>` + rows.map(([nn, ic, t, id]) => `${H3.length === 3 ? H3(ic, t, id) : H3(nn, ic, t, id)}<div class="task">${taskHTML(id)}</div>`).join("") + nextBar(); };
      if (typeof DU !== "undefined" && DU && DU.views) DU.views.sim = { sub, say: sayT, mood: "wow", txt: txt + (typeof VEDEL === "function" ? VEDEL(vedel) : ""), figs, tasks: rows };
    },
    score: tid => score(tid)
  };
})();
