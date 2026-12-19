/* ===== POZNÁMKY DO ZOŠITA v domácich úlohách – spoločný súbor (gymrs.eu/poz.js), v1.0 =====
   Zastávka „📒 Poznámky do zošita“ za bonusovým simulátorom, pred Výsledkom.
   Bez bodov, ale POVINNÁ: Výsledok sa otvorí až po potvrdení „Mám to prepísané v zošite“.
   Použitie v DÚ (hneď za SIMDU.install):
     POZDU.install(STEPS, STEP_TASKS, TASKS, THEORY, { title: "…", lines: ["…", …], fig: "<svg…>", cap: "…" });
   Stav sa ukladá do S.poz (čas potvrdenia), takže je aj v uloženom pokuse a pri prezeraní odpovedí. */
(function () {
  "use strict";
  if (window.POZDU) return;
  const css = `
.pz-ins{font-size:16.5px;margin:0 0 14px}
.pz-book{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:22px;align-items:start;background:#FFFEF7;border:1px solid #D8D2B8;border-radius:14px;box-shadow:0 2px 0 #E9E3C8,0 8px 22px rgba(22,33,58,.08);padding:22px 26px 26px 66px;position:relative;overflow:hidden}
.pz-book:before{content:"";position:absolute;top:0;bottom:0;left:48px;border-left:2px solid #F0A3A3}
.pz-paper{background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 33px,#BFD3EE 33px,#BFD3EE 34px);background-position:0 6px;line-height:34px;font-size:17.5px;color:#16213A}
.pz-paper h3{margin:0;font-size:20px;line-height:34px;color:#B3261E;text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:5px;border:0;padding:0;background:none}
.pz-paper ul{margin:0;padding:0 0 0 22px}
.pz-paper li{margin:0;padding:0;line-height:34px}
.pz-paper li::marker{color:#2F5BEA}
.pz-paper b{color:#1E3FA8}
.pz-fig{margin:0;width:330px;max-width:100%}
.pz-fig svg{width:100%;height:auto;display:block;background:#fff;border:1.5px dashed #9AA6B8;border-radius:10px}
.pz-fig figcaption{font-size:13.5px;color:#566381;text-align:center;margin-top:6px}
.pz-ok{margin-top:18px;padding:16px 18px;border-radius:14px;background:#FFF6E0;border:1px solid #F2C46B;border-left:6px solid #F2A516;display:flex;flex-wrap:wrap;gap:12px 16px;align-items:center}
.pz-ok.done{background:#E6F4EC;border-color:#9BD3B3;border-left-color:#12805A}
.pz-ok p{margin:0;flex:1 1 300px;font-size:16px}
.pz-ok button.primary{background:#12805A}
.pz-warn{animation:pzw .5s ease 2}
@keyframes pzw{0%,100%{transform:none}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
@media (max-width:760px){.pz-book{grid-template-columns:1fr;padding:18px 16px 20px 44px}.pz-book:before{left:30px}.pz-fig{width:100%;max-width:340px;margin:0 auto}}
@media print{.pz-ok,.next{display:none}}`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  let CFG = null, STEPS_REF = null, warn = false;
  const idx = id => STEPS_REF.findIndex(s => s.id === id);
  const St = () => (typeof S !== "undefined" ? S : null);
  const ok = () => { const s = St(); return !!(s && (s.poz || s.viewOnly || s.finished)); };
  const doSave = () => { try { if (typeof save === "function") save(); } catch (e) {} };
  const doRender = sc => { try { render(sc); } catch (e) {} };

  function view() {
    const cur = idx("poz"), vys = idx("vysledok"), s = St(), done = ok();
    const sub = CFG.sub || "Najdôležitejšie z celej hodiny – prepíš si to do zošita.";
    const sayT = CFG.say || "Na záver si to najdôležitejšie zapíšeme do zošita. ✍️ Je to len pár riadkov, ale vďaka nim si učivo zapamätáš oveľa lepšie.";
    const book = `<div class="pz-book"><div class="pz-paper"><h3>${CFG.title}</h3><ul>${CFG.lines.map(l => `<li>${l}</li>`).join("")}</ul></div>${CFG.fig ? `<figure class="pz-fig">${CFG.fig}${CFG.cap ? `<figcaption>${CFG.cap}</figcaption>` : ""}</figure>` : ""}</div>`;
    const conf = done
      ? `<div class="pz-ok done"><p><b>✅ Poznámky máš v zošite.</b> Výborne! Teraz si môžeš pozrieť výsledok.</p></div>`
      : `<div class="pz-ok${warn ? " pz-warn" : ""}" id="pzok"><p>${warn ? "<b>⚠️ Najprv si prepíš poznámky do zošita.</b> Výsledok sa otvorí, až keď potvrdíš, že ich máš prepísané." : "<b>📒 Táto zastávka je povinná</b> (nie je za body). Keď máš všetko v zošite, potvrď to tlačidlom."}</p><button class="primary" data-pozok>✔ Mám to prepísané v zošite</button></div>`;
    warn = false;
    return (typeof banner === "function" ? banner(cur, sub) : "") + (typeof say === "function" ? say(sayT) : "") +
      `<p class="pz-ins">Prepíš si do zošita <b>nadpis</b> a všetky riadky${CFG.fig ? " a <b>obkresli si nákres</b>" : ""}. Netreba nič viac, toto je to najdôležitejšie z celej hodiny.</p>` +
      book + conf +
      `<div class="next"><button class="primary" data-go="${vys}" ${done ? "" : "disabled"}>🏆 Zobraziť výsledok</button></div>`;
  }

  /* Výsledok sa nedá otvoriť bez potvrdenia (tlačidlá aj horná lišta misií) */
  document.addEventListener("click", e => {
    const el = e.target.closest("button"); if (!el || !STEPS_REF) return;
    if (el.dataset.pozok !== undefined) { e.preventDefault(); e.stopPropagation(); const s = St(); if (s && !s.finished) { s.poz = Date.now(); doSave(); doRender(false); } return; }
    if (el.dataset.go !== undefined && +el.dataset.go === idx("vysledok") && !ok()) {
      e.preventDefault(); e.stopPropagation(); const s = St(); if (!s) return;
      warn = true; s.cur = idx("poz"); doSave(); doRender(true);
      setTimeout(() => { const b = document.getElementById("pzok"); if (b) b.scrollIntoView({ behavior: "smooth", block: "center" }); }, 60);
    }
  }, true);

  window.POZDU = {
    view, done: ok,
    install(STEPS, STEP_TASKS, TASKS, THEORY, cfg) {
      CFG = cfg; STEPS_REF = STEPS;
      const i = STEPS.findIndex(s => s.id === "vysledok");
      STEPS.splice(i < 0 ? STEPS.length : i, 0, { id: "poz", title: "Poznámky do zošita", ic: "📒", min: cfg.min || 5, col: "linear-gradient(120deg,#9A6B12,#E0A526)" });
      const T = []; T.every = () => ok(); T.filter = () => (ok() ? [] : ["poz"]);   /* bez bodov; ✓ v lište až po potvrdení */
      STEP_TASKS.poz = T;
      /* zobrazenie: obe verzie DÚ (VIEWS alebo DU.views + missionHTML) */
      const oR = window.render;
      if (typeof oR === "function") window.render = function (sc) { try { if (typeof VIEWS !== "undefined" && VIEWS && !VIEWS.poz) VIEWS.poz = view; } catch (e) {} return oR.apply(this, arguments); };
      const oM = window.missionHTML;
      if (typeof oM === "function") window.missionHTML = function (n) { return STEPS[n] && STEPS[n].id === "poz" ? view() : oM.apply(this, arguments); };
    }
  };
})();
