/* ===== ŠABLÓNA SABLONA pre domáce úlohy – spoločný súbor (gymrs.eu/du-sablona.js), v1.2 =====
   Iba vzhľad: body, ukladanie, odosielanie a zámok ostávajú bez zmeny.
   DÚ ho načíta riadkom <script src="du-sablona.js"></script> pred </body>; bez neho funguje ako predtým. */
(() => {
  if (window.__DUS_ON) return; window.__DUS_ON = true; window.DUS_VER = "1.2";
  const main = document.getElementById("main"), top = document.getElementById("top");
  if (!main) return;
  const STOP = el => el.tagName === "H3" || el.tagName === "SECTION" || el.matches(".next,.memo,.ban,.say,.ublock,.result,.hero");
  function brandNode() { const b = top && top.querySelector(".brand"); if (!b) return null;
    const c = b.cloneNode(true); c.querySelectorAll(".du").forEach(x => x.remove()); return c.innerHTML.trim(); }
  function apply() {
    /* 1) úlohy: nadpis + jeho obsah do jedného bloku */
    [...main.children].forEach(h => { if (h.tagName !== "H3" || h.closest(".ublock")) return;
      const nx = h.nextElementSibling; if (!nx || STOP(nx)) return;
      const box = document.createElement("div"), body = document.createElement("div");
      box.className = "ublock" + (/pokus|vyskúšaj|experiment/i.test(h.textContent) ? " utool" : ""); body.className = "pstbody";
      h.before(box); box.appendChild(h); box.appendChild(body);
      let n = box.nextElementSibling; while (n && !STOP(n)) { const m = n.nextElementSibling; body.appendChild(n); n = m; } });
    /* 2) názov DÚ do pásu misie (vpravo hore) */
    const bn = brandNode();
    main.querySelectorAll(".ban").forEach(ban => { if (ban.querySelector(".bname") || !bn) return;
      const pill = ban.querySelector(".pill"); if (!pill) return;
      const row = document.createElement("div"); row.className = "brow"; pill.before(row); row.appendChild(pill);
      row.insertAdjacentHTML("beforeend", `<span class="bname"><i></i>${bn}</span>`); });
    /* stránky bez pásu misie (štart, výsledok) nechajú názov v hornej lište */
    document.documentElement.classList.toggle("dus-nob", !main.querySelector(".ban"));
  }
  let busy = false;
  const obs = new MutationObserver(() => { if (busy) return; busy = true; obs.disconnect();
    try { apply(); } catch (e) { console.warn("du-sablona", e); }
    obs.observe(main, { childList: true }); if (top) obs.observe(top, { childList: true }); busy = false; });
  try { apply(); } catch (e) {}
  obs.observe(main, { childList: true }); if (top) obs.observe(top, { childList: true });
  /* 3) animované kartičky 🎬 (du-anim.js) */
  if (!window.__DUA_ON && !document.querySelector('script[src^="du-anim.js"]')) { const sc = document.createElement("script"); sc.src = "du-anim.js"; sc.defer = true; document.body.appendChild(sc); }
  /* 4) spoločné animácie z hodín (anim.js + anim.css) – rovnaké efekty ako v hodinách */
  if (!window.__ANIM_ON && !document.querySelector('script[src^="anim.js"]')) { if (!document.querySelector('link[href^="anim.css"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "anim.css"; document.head.appendChild(l); } const s2 = document.createElement("script"); s2.src = "anim.js"; s2.defer = true; document.body.appendChild(s2); }
})();
