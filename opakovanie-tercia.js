/* ===== OPAKOVANIE – otázky pre Terciu (gymrs.eu/opakovanie-tercia.js) =====
   Kľúč = hodina, v ktorej sa opakovanie zobrazí; z = hodina, z ktorej sú otázky.
   Otázky sú typu A, B, C, D. Správna odpoveď je vždy PRVÁ v zozname o (žiakovi sa poradie premieša). */
window.OPAKOVANIE = (() => {
  const { TX, EM, RC, wire, bob, shape } = DURINA.H, INK = "#16213A", BL = "#2F5BEA", MU = "#566381";
  const M = (x, y, s, o) => TX(x, y, s, Object.assign({ a: "middle", fs: 15, b: 1 }, o));
  const karta = (x, e, t, w = 150) => RC(x - w / 2, 22, w, 106, "#fff", "#9AA7C4", 14) + EM(x, 78, e, 40) + M(x, 112, t, { fs: 14.5 });
  /* číslo pre žiaka: na inom počítači ostane rovnaké (uložené s PIN-om) */
  const MB = () => [15, 20, 25, 30][PTSEED % 4];
  return {
    "6.2": { z: "6.1", nazov: "Prepojenie zariadení", min: 5, qs: [
      { id: "o1", h: 176, al: "Bok notebooku so štyrmi zásuvkami", q: "Notebook v učebni stráca Wi-Fi. Do ktorej zásuvky zapojíš <b>sieťový kábel</b> od routera?",
        pic: RC(24, 26, 592, 124, "#34425F", INK, 16, 3) + [["usbc", 110], ["hdmi", 250], ["rj", 390], ["jack", 530]].map(([s, x]) => RC(x - 52, 46, 104, 84, "#46557A", null, 10) + shape(s, x, 88, 1)).join(""),
        o: ["RJ-45", "HDMI", "USB-C", "3,5 mm jack"],
        why: "Do počítačovej siete sa káblom pripájame cez RJ-45 (Ethernet). Je širší ako USB a má vnútri rad kovových kontaktov." },
      { id: "o2", al: "Dievča so slúchadlami ide od notebooku do záhrady", q: "Ema má slúchadlá spojené s notebookom cez Bluetooth. Keď odišla na koniec záhrady, hudba prestala hrať. Prečo?",
        pic: karta(110, "💻", "notebook") + `<path d="M196 76 H440" stroke="#9AA7C4" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>` + bob(EM(318, 68, "🎵", 30), 5) + EM(500, 92, "🎧", 48) + EM(560, 100, "🌳", 54) + EM(606, 104, "🌳", 44),
        o: ["prekročila dosah Bluetooth, asi 10 metrov", "prekročila dosah NFC, pár centimetrov", "v záhrade nemala signál mobilných dát", "slúchadlá musí spárovať pred každou pesničkou"],
        why: "Bluetooth spája zariadenia na krátku vzdialenosť, asi 10 metrov. Párujú sa iba pri prvom spojení." },
      { id: "o3", al: "Dva rýchlomery s rôznymi jednotkami", get q() { return `Prvé spojenie má rýchlosť <b>100 Mb/s</b>, druhé <b>${MB()} MB/s</b>. Ktoré je rýchlejšie?`; },
        pic: () => [[180, "100 Mb/s", "prvé"], [460, MB() + " MB/s", "druhé"]].map(([x, t, n]) => RC(x - 110, 20, 220, 112, "#fff", "#9AA7C4", 14) + EM(x, 62, "⏱️", 32) + M(x, 96, t, { fs: 22, c: BL }) + M(x, 120, n, { fs: 13.5, c: MU })).join("") + M(320, 84, "?", { fs: 30, c: "#9AA7C4" }),
        get o() { return [`druhé, lebo ${MB()} MB/s je ${MB() * 8} Mb/s`, `prvé, lebo číslo 100 je väčšie ako ${MB()}`, "prvé, lebo 100 Mb/s je až 800 MB/s", "sú rovnaké, líšia sa iba zápisom jednotky"]; },
        get why() { return `1 bajt = 8 bitov, preto ${MB()} MB/s = ${MB()} × 8 = ${MB() * 8} Mb/s, a to je viac ako 100 Mb/s. Malé b sú bity, veľké B sú bajty.`; } },
      { id: "o5", al: "Tri obchody v rôznych mestách spojené čiarami", q: "Obchod má pobočky v troch mestách a ich počítače sú spojené do jednej siete. Aká je to sieť?",
        pic: [["mesto 1", 110], ["mesto 2", 320], ["mesto 3", 530]].map(([t, x]) => karta(x, "🏬", t)).join("") + `<path d="M196 76 H234 M406 76 H444" stroke="${BL}" stroke-width="5" stroke-dasharray="4 10" stroke-linecap="round"/>`,
        o: ["WAN, lebo spája vzdialené miesta", "LAN, lebo patrí jednému obchodu", "PAN, lebo má iba tri pobočky", "LAN, lebo spája iba počítače"],
        why: "WAN je rozľahlá sieť, ktorá spája siete cez mestá a štáty. LAN je lokálna sieť, napríklad v jednej budove." },
      { id: "o7", al: "Notebook a mobil vo vlaku", q: "Vo vlaku nie je Wi-Fi a notebook potrebuje internet. Čo urobíš s mobilom, ktorý má mobilné dáta?",
        pic: karta(130, "💻", "notebook") + bob(EM(320, 92, "🚆", 50), 4) + karta(510, "📱", "mobil"),
        o: ["zapnem na ňom hotspot", "zapnem na ňom NFC", "zapnem na ňom GPS", "zapnem režim v lietadle"],
        why: "Mobil má mobilné dáta (4G, 5G) od operátora. Ako hotspot ich cez Wi-Fi zdieľa iným zariadeniam." },
      { id: "o8", al: "Konektory USB-A a USB-C", q: "Čím sa konektor USB-C líši od staršieho USB-A?",
        pic: [[200, "usba", "USB-A"], [440, "usbc", "USB-C"]].map(([x, s, t]) => RC(x - 95, 20, 190, 110, "#fff", "#9AA7C4", 14) + `<g transform="translate(${x} 62) scale(1.7)">${shape(s, 0, 0)}</g>` + M(x, 114, t)).join(""),
        o: ["dá sa zapojiť z oboch strán", "dá sa zapojiť iba jedným smerom", "dokáže zariadenie iba nabíjať", "dokáže prenášať iba analógový zvuk"],
        why: "USB-C je obojstranný. Prenáša údaje, napájanie a zvládne aj obraz do monitora." },
      { id: "o10", al: "Zemeguľa spojená s domami", q: "Ktorá veta o internete je pravdivá?",
        pic: EM(320, 92, "🌍", 62) + [[90, "🏫"], [200, "🏠"], [440, "🏢"], [550, "🏥"]].map(([x, e]) => EM(x, 92, e, 40)).join("") + `<path d="M118 78 H172 M228 78 H280 M360 78 H412 M468 78 H522" stroke="#9AA7C4" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>`,
        o: ["je to najväčšia sieť typu WAN", "je to najväčšia sieť typu LAN", "je to najväčšia sieť typu PAN", "je to iba iný názov pre Wi-Fi"],
        why: "Internet je najväčšia WAN, sieť sietí. Wi-Fi je iba jeden zo spôsobov, ako sa k nemu pripojiť." }
    ] }
  };
})();
