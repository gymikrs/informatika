/* ===== OPAKOVANIE – otázky pre Terciu (gymrs.eu/opakovanie-tercia.js) =====
   Kľúč = hodina, v ktorej sa opakovanie zobrazí; z = hodina, z ktorej sú otázky.
   Otázky sú typu A, B, C, D. Správna odpoveď je vždy PRVÁ v zozname o (žiakovi sa poradie premieša). */
window.OPAKOVANIE = (() => {
  const { K, W, T, TX, EM, RC, wire, bob, shape } = DURINA.H, INK = "#16213A", BL = "#2F5BEA", MU = "#566381";
  const M = (x, y, s, o) => TX(x, y, s, Object.assign({ a: "middle", fs: 15, b: 1 }, o));
  const karta = (x, e, t, w = 150) => RC(x - w / 2, 22, w, 106, "#fff", "#9AA7C4", 14) + EM(x, 78, e, 40) + M(x, 112, t, { fs: 14.5 });
  /* číslo pre žiaka: na inom počítači ostane rovnaké (uložené s PIN-om) */
  const MB = () => [15, 20, 25, 30][PTSEED % 4];
  /* jednoduchý zápis: [otázka, obrázok, [možnosti], vysvetlenie]; obrázky K = karty, W = okno prehliadača, T = veľký text */
  const H = (z, nazov, L) => ({ z, nazov, min: 5, qs: L.map(([q, pic, o, why], i) => ({ id: "o" + (i + 1), q, pic, o, why })) });
  return {
    "2.2": H("2.1", "Komprimácia údajov", [
      ["Čo je rozbalenie archívu?", K([["🗜️", "archív"], ["➡️"], ["📄", "súbory"]]), ["návrat súborov do pôvodnej podoby", "odstránenie súborov z archívu", "zmenšenie archívu na polovicu", "zašifrovanie súborov heslom"], "Hovorí sa tomu aj dekomprimácia. Pri bezstratovej metóde sa nič nestratí."],
      ["Ako zapíše metóda RLE riadok AAAAABB?", T("AAAAABB", "🟦"), ["5A2B", "A5B", "2A5B", "AB7"], "Číslo povie, koľkokrát sa znak opakuje: 5-krát A a 2-krát B."],
      ["Ktorý obrázok zmenší RLE najviac?", K([["🖼️"], ["🖼️"], ["🖼️"], ["🖼️"]]), ["vlajka z troch pruhov", "fotka jesenného lesa", "fotka davu ľudí", "náhodné farebné bodky"], "RLE potrebuje dlhé úseky rovnakej farby."],
      ["Uložil si fotku do JPG s nízkou kvalitou. Dajú sa stratené detaily vrátiť?", K([["📸", "originál"], ["🗜️", "JPG"], ["?"]], "-"), ["nie, sú zahodené navždy", "áno, premenovaním súboru", "áno, zabalením do ZIP", "nie, iba na inom počítači"], "Je to stratová komprimácia. Preto si originál nechaj."],
      ["Priečinok mal 90 MB, archív má 30 MB. Aký je kompresný pomer?", K([["📁", "90 MB"], ["🗜️", "30 MB"]], "-"), ["3 : 1", "1 : 3", "60 : 1", "9 : 1"], "Pôvodná veľkosť : veľkosť archívu = 90 : 30 = 3 : 1."],
      ["Prečo sa súbor MP3 v archíve ZIP takmer nezmenší?", K([["🎵", "MP3"], ["🗜️", "ZIP"], ["🤔"]], "-"), ["už je skomprimovaný", "je príliš krátky", "nedá sa zabaliť", "má veľa opakovaní"], "V už skomprimovanom súbore ostalo málo opakovaní, ktoré by sa dali skrátiť."],
      ["Ktorý formát je bezstratový?", K([["🖼️"], ["🎵"], ["🎬"], ["?"]]), ["PNG", "JPG", "MP3", "MP4"], "Z PNG dostaneš presne pôvodný obrázok, ostatné časť údajov zahodia."]
    ]),
    "3.1": H("2.2", "Komprimačné programy", [
      ["Ktorý komprimačný program je zadarmo a má verejný zdrojový kód?", K([["🗜️", "archivátor"], ["🆓", "zadarmo"], ["?"]], "-"), ["7-Zip", "WinRAR", "WinZip", "Word"], "WinRAR a WinZip majú iba skúšobnú verziu."],
      ["Podľa čoho najlepšie spoznáš pravú stránku programu vo výsledkoch hľadania?", W("hľadať: archivátor", "🔎", "ktorý výsledok?"), ["podľa jej adresy", "podľa veľkého nadpisu", "podľa farby písma", "podľa poradia"], "Nadpis môže napísať ktokoľvek, adresa prezradí, kam sa naozaj dostaneš."],
      ["Windows sa pred inštaláciou pýta na povolenie. Čo si v okne skontroluješ?", K([["🛡️", "povolenie"], ["🔍", "?"]], "-"), ["vydavateľa programu", "veľkosť monitora", "počet súborov na ploche", "dátum aktualizácie"], "Ak vydavateľa nepoznáš, inštaláciu nepovoľ."],
      ["Archív má 3 GB, ale poslať môžeš najviac 1 GB naraz. Čo nastavíš v 7-Zip?", K([["🗜️", "3 GB"], ["✂️", "?"], ["📤", "1 GB"]], "-"), ["rozdelenie na zväzky", "zašifrovanie heslom", "jazyk programu", "názov archívu"], "Vzniknú časti .001, .002, .003, ktoré sa pri rozbalení zase spoja."],
      ["Posielaš archív s vysvedčeniami. Ako ich ochrániš?", K([["📄", "vysvedčenia"], ["🗜️", "archív"], ["?"]], "-"), ["zašifrujem ho heslom", "zmením mu príponu", "nastavím nízku kompresiu", "dám mu dlhý názov"], "Heslo potom pošli inou cestou ako samotný archív."],
      ["Archív majú otvoriť aj ľudia bez 7-Zipu. Ktorý formát zvolíš?", K([["🗜️", "archív"], ["👥", "všetci"]], "-"), ["ZIP", "7z", "RAR", "TAR"], "ZIP vie otvoriť aj samotný Windows bez ďalšieho programu."],
      ["Prečo si dáš pozor na archív od neznámeho človeka?", K([["👤", "neznámy"], ["🗜️", "archív"], ["💻", "počítač"]], "-"), ["môže v ňom byť malvér", "zaberie celý internet", "nedá sa nikdy vymazať", "zmení farbu plochy"], "Archív si najprv otvor iba na pozretie a podozrivý súbor nespúšťaj."]
    ]),
    "3.2": H("3.1", "Nahrávanie zvuku", [
      ["Čo meria decibel (dB)?", T("60 dB", "🔊"), ["hlasitosť", "výšku tónu", "dĺžku nahrávky", "veľkosť súboru"], "Výšku tónu udáva frekvencia v hertzoch (Hz)."],
      ["Píšťalka znie vyššie ako bubon. Čím sa ich zvuk líši?", K([["🪈", "píšťalka"], ["🥁", "bubon"]]), ["píšťalka má vyššiu frekvenciu", "píšťalka má väčšiu amplitúdu", "bubon má viac kmitov za sekundu", "bubon nemá žiadnu frekvenciu"], "Viac kmitov za sekundu znamená vyšší tón."],
      ["Čo robí mikrofón?", K([["🗣️", "hlas"], ["🎤", "mikrofón"], ["⚡", "?"]], "-"), ["mení zvuk na elektrický signál", "mení elektrický signál na zvuk", "ukladá zvuk na pevný disk", "zosilňuje zvuk v miestnosti"], "Reproduktor robí presný opak."],
      ["Chceš z nahrávky vystrihnúť zakašľanie. Ktorý program použiješ?", K([["🎙️", "nahrávka"], ["✂️", "strih"], ["?"]], "-"), ["Audacity", "VLC", "Media Player", "Skicár"], "VLC a Media Player zvuk najmä prehrávajú, Audacity ho vie upraviť."],
      ["Nahrávka má 2 minúty. Asi koľko zaberie vo formáte WAV?", K([["🎙️", "2 minúty"], ["💾", "WAV"]], "-"), ["20 MB", "2 MB", "200 MB", "20 kB"], "WAV má asi 10 MB na minútu, MP3 asi 1 MB."],
      ["Stránka nevie nahrať tvoj hlas, hoci mikrofón máš zapojený. Čo treba skontrolovať?", W("nahravac.sk", "🎤", "Mikrofón nedostupný"), ["povolenie pre mikrofón", "rozlíšenie obrazovky", "voľné miesto na papieri", "jazyk klávesnice"], "Prehliadač sa pýta, či smie stránka mikrofón použiť."],
      ["Čo znamená vyšší bitrate pri MP3?", K([["🎵", "128 kbps"], ["🎵", "320 kbps"]]), ["lepší zvuk a väčší súbor", "horší zvuk a menší súbor", "vyšší tón a kratšia skladba", "hlasnejší zvuk a menší súbor"], "Bitrate je množstvo údajov na jednu sekundu zvuku."]
    ]),
    "3.3": H("3.2", "Úprava zvuku", [
      ["Čo je vzorka digitálneho zvuku?", K([["〰️", "vlna"], ["📏", "meranie"], ["🔢", "číslo"]], "-"), ["zmeraná výchylka vlny v okamihu", "celá skladba uložená v súbore", "krátka ukážka z reklamy na album", "názov nahrávky v počítači"], "Pri 44,1 kHz počítač zmeria 44 100 vzoriek za sekundu."],
      ["V strede rozhovoru je zakašľanie. Chceš, aby sa dĺžka nahrávky nezmenila. Čo použiješ?", K([["🗣️"], ["🤧"], ["🗣️"]], "-"), ["Ticho", "Vystrihnúť", "Orezať na výber", "Zrýchliť"], "Ticho časť iba stíši. Vystrihnúť by nahrávku skrátilo."],
      ["Po veľkom zosilnení nahrávka škrípe. Ako sa to volá?", K([["🔊", "zosilnenie"], ["😖", "škrípe"]], "-"), ["clipping", "mixovanie", "export", "fade in"], "Vrcholy vlny sa nezmestili a odrezali sa."],
      ["Skladba má na konci plynulo zaniknúť. Čo pridáš?", K([["🔊"], ["🔉"], ["🔈"], ["🔇"]], "-"), ["fade out", "fade in", "ozvenu", "normalizáciu"], "Fade in je opačný efekt, plynulý začiatok."],
      ["Podcast má hlas aj hudbu v pozadí. Ako nastavíš stopy?", K([["🗣️", "hlas"], ["🎵", "hudba"]]), ["hudbu tichšie ako hlas", "hudbu hlasnejšie ako hlas", "obe čo najhlasnejšie", "hlas úplne stlmím"], "Poslucháč musí hlavne rozumieť hovorenému slovu."],
      ["Prácu dokončíš zajtra. V čom ju dnes uložíš?", K([["🎛️", "úpravy"], ["💾", "?"], ["📅", "zajtra"]], "-"), ["ako projekt .aup3", "ako súbor .mp3", "ako súbor .wav", "ako obrázok .png"], "V projekte ostanú stopy aj úpravy oddelené."],
      ["Aký je rozdiel medzi mono a stereo?", K([["🔈", "mono"], ["🔈🔈", "stereo"]]), ["počet kanálov zvuku", "dĺžka nahrávky", "výška tónu", "farba vlny v editore"], "Mono má jeden kanál, stereo ľavý a pravý."]
    ]),
    "4.1": H("3.3", "Konverzia formátov", [
      ["Premenoval si foto.png na foto.jpg. Zmenil sa formát súboru?", K([["🖼️", "foto.png"], ["✏️", "premenovanie"], ["🖼️", "foto.jpg"]], "-"), ["nie, iba jeho názov", "áno, je z neho JPG", "áno, ale stratil farby", "nie, súbor sa vymazal"], "Formát zmeníš cez Uložiť ako alebo Exportovať, nie prepísaním prípony."],
      ["Čo je MP4?", T("video.mp4", "🎬"), ["kontajner s obrazom a zvukom", "kodek na zmenšenie obrazu", "program na strih videa", "rozlíšenie obrazovky"], "Kodek, napríklad H.264, určuje spôsob kompresie vnútri kontajnera."],
      ["Z DOCX si urobil TXT. Čo zostane?", K([["📝", "DOCX"], ["➡️"], ["📄", "TXT"]]), ["iba samotný text", "text aj obrázky", "text aj tabuľky", "text aj farby písma"], "TXT nepozná formátovanie."],
      ["Prečo nekonvertuješ MP3 na WAV, aby znel lepšie?", K([["🎵", "MP3"], ["➡️"], ["🎵", "WAV"]]), ["stratené údaje sa nevrátia", "WAV má oveľa menší súbor", "WAV sa nedá nikde prehrať", "MP3 sa nedá znova otvoriť"], "Súbor by bol iba väčší, kvalita ostane ako v MP3."],
      ["Ktorým programom zmeníš formát videa?", K([["🎬", "MKV"], ["?"], ["🎬", "MP4"]], "-"), ["HandBrake", "Skicár", "Poznámkový blok", "Kalkulačka"], "Zvládne to aj VLC alebo Clipchamp."],
      ["Potrebuješ PDF z občianskeho preukazu. Prečo nepoužiješ neznámy online konvertor?", K([["🪪", "preukaz"], ["🌐", "konvertor"], ["❔"]], "-"), ["súbor ide na cudzí server", "PDF sa online nedá urobiť", "trvalo by to celý deň", "preukaz by sa zväčšil"], "Osobné údaje konvertuj iba programom vo svojom počítači."],
      ["Snímka obrazovky s textom má po uložení šmuhy okolo písmen. Čo si zvolil?", K([["🖥️", "text"], ["💾", "?"], ["😵‍💫", "šmuhy"]], "-"), ["JPEG", "PNG", "BMP", "SVG"], "JPEG vytvára pri ostrých hranách artefakty. Lepší by bol PNG."]
    ]),
    "4.2": H("4.1", "Digitálne video", [
      ["Čo znamená 25 fps?", T("25 fps", "🎬"), ["25 snímok za sekundu", "25 sekúnd videa", "25 pixelov na riadok", "25 MB za sekundu"], "Fps je skratka z anglického frames per second."],
      ["Koľko snímok má 10-sekundové video s 30 fps?", K([["⏱️", "10 s"], ["🎞️", "30 fps"]]), ["300", "40", "3", "3 000"], "10 · 30 = 300 snímok."],
      ["Ako vzniká stop-motion film s plastelínovou postavičkou?", K([["🧸"], ["📸"], ["🧸"], ["📸"]], "-"), ["posúvame ju a fotíme", "nakrúcame ju, ako beží", "počítač si ju vymyslí", "kreslíme ju na papier"], "Medzi snímkami ju vždy iba trochu posunieš."],
      ["Ako šetrí kodek miesto pri statickom zábere?", K([["🎞️", "snímka 1"], ["🎞️", "snímka 2"]], "-"), ["ukladá iba zmeny", "maže zvukovú stopu", "zmenší obrazovku", "vynechá každú snímku"], "Raz za čas uloží celú, kľúčovú snímku."],
      ["Ktorý pomer strán má video na výšku pre TikTok?", K([["📱", "mobil na výšku"], ["?"]], "-"), ["9 : 16", "16 : 9", "4 : 3", "1 : 1"], "16 : 9 je na šírku, napríklad pre televízor."],
      ["Prečo nenatáčaš človeka proti oknu?", K([["🪟", "okno"], ["🧍", "človek"], ["📱", "mobil"]], "-"), ["tvár bude tmavá", "zvuk bude tichý", "video bude kratšie", "mobil sa vypne"], "Svetlo maj za chrbtom, aby osvetľovalo toho, koho natáčaš."],
      ["Video má bitrate 8 Mb/s. Koľko zaberie 10 sekúnd?", K([["🎬", "8 Mb/s"], ["⏱️", "10 s"]]), ["10 MB", "80 MB", "8 MB", "1 MB"], "8 · 10 = 80 Mb a 80 : 8 = 10 MB."]
    ]),
    "5.1": H("4.2", "Strih videa", [
      ["Na čo slúži časová os?", K([["🎞️"], ["🎞️"], ["🎞️"], ["➡️", "čas"]], "-"), ["skladám na nej klipy za sebou", "nastavujem na nej jas monitora", "píšem do nej názov projektu", "meriam ňou veľkosť súboru"], "Čas na nej plynie zľava doprava. Má stopy pre video, zvuk aj text."],
      ["Klip má na konci pokazený kúsok. Čo urobíš?", K([["🎞️", "dobrá časť"], ["✂️"], ["🗑️", "zlá časť"]]), ["rozdelím ho a kúsok odstránim", "vymažem celý projekt", "pridám cez kúsok titulky", "natočím všetko odznova"], "Nástroj Rozdeliť strihá na mieste prehrávacej hlavy."],
      ["Rozstrihal si záber v projekte. Čo sa stalo s pôvodným súborom?", K([["🎬", "súbor"], ["✂️", "projekt"], ["?"]], "-"), ["zostal nezmenený", "skrátil sa tiež", "vymazal sa", "zmenil sa na MP3"], "Projekt je iba zoznam úprav."],
      ["Čo vznikne exportom?", K([["🎛️", "projekt"], ["➡️"], ["?"]]), ["hotový súbor videa", "nová časová os", "kópia projektu", "zoznam titulkov"], "Najčastejšie MP4 s kodekom H.264. Projekt si nechaj na ďalšie úpravy."],
      ["Ktorú hudbu môžeš dať do zverejneného videa?", K([["🎵", "hudba"], ["🌐", "internet"]], "-"), ["s licenciou CC BY a menom autora", "ktorúkoľvek, ak je kratšia ako minúta", "stiahnutú z ľubovoľného videa", "najnovší hit z rádia, keď ho stíšim"], "BY znamená, že musíš uviesť autora."],
      ["Čo je prechod vo videu?", K([["🎞️", "záber 1"], ["✨", "prechod"], ["🎞️", "záber 2"]], "-"), ["plynulé spojenie dvoch záberov", "nápis na začiatku celého videa", "hudba, ktorá hrá v pozadí", "miesto na uloženie projektu"], "Používaj ich striedmo, aby nerušili."],
      ["Spolužiaci sú vo videu z výletu. Čo potrebuješ pred zverejnením?", K([["👥", "spolužiaci"], ["🎬", "video"], ["🌐", "internet"]], "-"), ["ich súhlas", "lepší mobil", "titulky v angličtine", "platený program"], "Bez súhlasu ľudí video nezverejňuj."]
    ]),
    "5.2": H("5.1", "Tabuľkový kalkulátor", [
      ["Čím sa začína každý vzorec?", T("? B2*C2", "🧮"), ["znakom =", "znakom #", "úvodzovkami", "číslom riadka"], "Bez znaku = by bunka zobrazila iba text."],
      ["Bunka je v stĺpci D a v riadku 7. Aká je jej adresa?", K([["⬇️", "stĺpec D"], ["➡️", "riadok 7"]]), ["D7", "7D", "D:7", "D-7"], "Najprv písmeno stĺpca, potom číslo riadka."],
      ["Vzorec =A1+B1 skopíruješ o jeden riadok nižšie. Ako sa zmení?", K([["🧮", "=A1+B1"], ["⬇️"], ["?"]]), ["=A2+B2", "=B1+C1", "=A1+B2", "nezmení sa"], "Pri kopírovaní nadol rastú čísla riadkov, doprava sa posúvajú písmená stĺpcov."],
      ["Prečo je =B2*C2 lepšie ako =5*3?", K([["🧮", "=B2*C2"], ["🧮", "=5*3"]]), ["sám sa prepočíta po zmene", "zaberie menej miesta", "vypočíta iný výsledok", "dá sa ľahšie vytlačiť"], "Keď zmeníš číslo v B2, výsledok sa hneď opraví."],
      ["Koľko je =2+3*4?", T("=2+3*4", "🧮"), ["14", "20", "24", "9"], "Násobenie má prednosť: 3 · 4 = 12 a 12 + 2 = 14."],
      ["Napísal si text aj číslo. Kam sa v bunke zarovnajú?", K([["🔤", "text"], ["🔢", "číslo"]]), ["text doľava, číslo doprava", "text doprava, číslo doľava", "obe na stred", "obe doľava"], "Ak sa číslo zarovnalo doľava, Excel ho berie ako text."],
      ["Ktorá oblasť má 3 stĺpce a 2 riadky?", K([["⬇️"], ["⬇️"], ["⬇️"]]), ["A1:C2", "A1:B3", "A1:C3", "A1:B2"], "Stĺpce A, B, C a riadky 1, 2."]
    ]),
    "5.3": H("5.2", "Funkcie", [
      ["Chceš zistiť priemer bodov. Ktorú funkciu použiješ?", K([["📊", "body"], ["?"], ["🎯", "priemer"]], "-"), ["AVERAGE", "SUM", "COUNT", "MAX"], "SUM je súčet, COUNT počet a MAX najväčšie číslo."],
      ["Žiak chýbal a jeho bunka je prázdna. Čo s ňou urobí AVERAGE?", K([["8️⃣"], ["⬜", "chýbal"], ["6️⃣"]]), ["vynechá ju", "počíta ju ako 0", "ukáže chybu", "zmaže celý riadok"], "Priemer z 8 a 6 je 7. Nulu by však do priemeru započítala."],
      ["Teploty boli −4, 2 a −7. Čo vráti MIN?", K([["🌡️", "−4"], ["🌡️", "2"], ["🌡️", "−7"]]), ["−7", "−4", "2", "0"], "Čím väčší mínus, tým menšie číslo."],
      ["Čo spočíta funkcia COUNT?", K([["🔢"], ["🔤"], ["⬜"], ["🔢"]]), ["bunky s číslami", "všetky bunky", "bunky s textom", "prázdne bunky"], "Text a prázdne bunky nezapočíta."],
      ["V stĺpci sú časy v behu na 60 metrov. Ktorá funkcia nájde víťaza?", K([["🏃", "9,1 s"], ["🏃", "8,7 s"], ["🏃", "9,4 s"]]), ["MIN", "MAX", "SUM", "COUNT"], "Najrýchlejší má najmenší čas. Pri skoku by to bola MAX."],
      ["Excel ukázal chybu #NÁZOV?. Čo je najčastejšia príčina?", T("#NÁZOV?", "⚠️"), ["preklep v názve funkcie", "príliš úzky stĺpec", "delenie nulou", "vypnutý internet"], "Skontroluj, či je napísané napríklad SUM a nie SUMA."],
      ["Ktorým vzorcom zistíš rozdiel najvyššej a najnižšej ceny v B2 až B9?", K([["💶", "najvyššia"], ["➖"], ["💶", "najnižšia"]]), ["=MAX(B2:B9)-MIN(B2:B9)", "=SUM(B2:B9)-MIN(B2:B9)", "=MAX(B2:B9)+MIN(B2:B9)", "=COUNT(B2:B9)-MIN(B2:B9)"], "Vzorec môže obsahovať aj viac funkcií naraz."]
    ]),
    "5.4": H("5.3", "Grafy", [
      ["Chceš ukázať, z čoho sa skladá vreckové: jedlo, hry a sporenie. Ktorý graf je vhodný?", K([["🍔", "50 %"], ["🎮", "30 %"], ["🐷", "20 %"]]), ["koláčový", "čiarový", "bodový", "pruhový"], "Koláčový graf ukazuje podiel častí z celku, spolu 100 %."],
      ["Rástol si od 1. po 8. ročník. Ktorý graf ukáže tvoju výšku v čase?", K([["👶"], ["🧒"], ["👦"], ["?"]], "-"), ["čiarový", "koláčový", "3D stĺpcový", "žiadny"], "Čiarový graf sa hodí na vývoj v čase."],
      ["Na čo slúži legenda grafu?", K([["🟦"], ["🟧"], ["🟩"], ["🏷️", "legenda"]]), ["vysvetľuje farby", "počíta priemer", "mení typ grafu", "ukladá tabuľku"], "Potrebuješ ju, keď má graf viac farieb alebo radov."],
      ["Os y v reklame sa začína číslom 95, nie nulou. Čo to spôsobí?", K([["📊", "95"], ["📊", "97"]]), ["malý rozdiel vyzerá veľký", "graf sa nedá prečítať", "čísla v grafe sú falošné", "stĺpce budú rovnaké"], "Čísla sú pravdivé, ale obrázok klame."],
      ["V tabuľke si opravil číslo. Čo sa stane s grafom?", K([["🔢", "tabuľka"], ["✏️", "zmena"], ["📈", "graf"]], "-"), ["sám sa prekreslí", "treba ho nakresliť znova", "zmizne z hárka", "zostane starý"], "Graf je s tabuľkou prepojený."],
      ["Čo má byť napísané pri osi x, keď meriaš čas v sekundách?", K([["↔️", "os x"], ["⏱️", "čas"]], "-"), ["t [s]", "sekundy sú tu", "iba číslo 1", "nič, je to jasné"], "Os má mať veličinu aj jednotku."],
      ["Čo označíš v tabuľke skôr, ako vložíš graf?", K([["?"], ["📈", "Vložiť › Grafy"]], "-"), ["údaje aj so záhlavím", "iba jednu bunku", "celý hárok", "iba nadpis tabuľky"], "Záhlavie Excel použije ako názvy radov."]
    ]),
    "6.1": H("5.4", "Projekt: tabuľka a graf", [
      ["Čo je SHMÚ?", T("SHMÚ", "🌦️"), ["ústav, ktorý meria počasie", "program na kreslenie grafov", "funkcia na výpočet priemeru", "obchod s teplomermi"], "Slovenský hydrometeorologický ústav je dôveryhodný zdroj údajov."],
      ["V údajoch chýba teplota o 5:00. Čo urobíš?", K([["🕓", "3,1"], ["🕔", "?"], ["🕕", "2,6"]]), ["bunku nechám prázdnu", "vymyslím si číslo", "napíšem tam nulu", "zmažem celú tabuľku"], "Nula aj vymyslené číslo by pokazili priemer."],
      ["Kam napíšeš jednotku °C?", K([["🌡️", "teploty"], ["°C", "?"]], "-"), ["do záhlavia stĺpca", "ku každému číslu", "do názvu súboru", "nikam"], "Keby bola v bunke s číslom, Excel by ju bral ako text a nepočítal."],
      ["Meral si každú hodinu od 0:00 do 23:00. Čo má vrátiť COUNT?", K([["🕛", "0:00"], ["➡️"], ["🕚", "23:00"]]), ["24", "23", "12", "0"], "Aj polnoc je meranie, preto 24 hodnôt."],
      ["Ako rýchlo doplníš časy 0:00, 1:00, 2:00 a ďalšie?", K([["🕛", "0:00"], ["🕐", "1:00"], ["?"]], "-"), ["ovládačom výplne", "funkciou SUM", "tlačidlom Export", "klávesom Delete"], "Označ prvé dve bunky a ťahaj štvorček v rohu."],
      ["Ktorý vzorec nájde najvyššiu teplotu dňa v bunkách B2 až B25?", K([["🌡️", "B2:B25"], ["🔝", "najvyššia"]], "-"), ["=MAX(B2:B25)", "=SUM(B2:B25)", "=MAX(B2;B25)", "=MIN(B2:B25)"], "Dvojbodka znamená celú oblasť, bodkočiarka iba dve bunky."],
      ["Čo má obsahovať záver projektu?", K([["🔢", "údaje"], ["📈", "graf"], ["📝", "záver"]], "-"), ["odpoveď na otázku projektu", "zoznam všetkých spolužiakov", "nový graf bez názvu", "návod na inštaláciu Excelu"], "Patrí tam aj najvyššia a najnižšia hodnota a zdroj údajov."]
    ]),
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
    ] },
    "6.3": H("6.2", "Pripojenie do siete", [
      ["Čo je SSID?", K([["📶", "Skola_ziaci"], ["📶", "Doma_5G"]]), ["názov siete Wi-Fi", "heslo siete Wi-Fi", "adresa počítača", "rýchlosť internetu"], "Podľa názvu vyberieš tú správnu sieť."],
      ["Kto pridelí mobilu IP adresu, keď sa pripojí doma?", K([["📱", "mobil"], ["🔢", "IP adresa"], ["?"]], "-"), ["DHCP server v routeri", "výrobca mobilu", "predavač v obchode", "operačný systém televízora"], "Pridelenie je automatické, nič nenastavuješ."],
      ["Pri sieti v kaviarni nie je zámok. Čo to znamená?", K([["☕", "kaviareň"], ["📶", "bez zámku"]], "-"), ["prenos nie je šifrovaný", "sieť je najrýchlejšia", "heslo je veľmi silné", "sieť nemá internet"], "Na takej sieti nezadávaj citlivé údaje."],
      ["Internet doma nejde na žiadnom zariadení. Čo skúsiš najskôr?", K([["📱", "❌"], ["💻", "❌"], ["📺", "❌"]]), ["reštart routera", "novú klávesnicu", "zväčšenie písma", "preinštalovanie hry"], "Ak nepomôže, môže ísť o výpadok u poskytovateľa."],
      ["Mobil má v izbe na konci bytu slabý signál. Prečo?", K([["📡", "router"], ["🧱"], ["🧱"], ["📱", "mobil"]], "-"), ["oslabili ho steny a vzdialenosť", "mobil má priveľa fotiek", "heslo siete je príliš dlhé", "router má veľa farieb"], "Pomôže kábel, zosilňovač alebo mesh sieť."],
      ["Prídu hostia a chcú Wi-Fi. Čo je bezpečné?", K([["👨‍👩‍👧", "hostia"], ["📶", "?"]], "-"), ["sieť pre hostí", "dať im heslo k routeru", "vypnúť šifrovanie", "požičať im môj účet"], "Hostia majú internet, ale nevidia tvoje zariadenia."],
      ["Notebook zapojíš do siete káblom. Čo musíš zadať?", K([["💻", "notebook"], ["🔌", "RJ-45"], ["📡", "router"]], "-"), ["väčšinou nič", "heslo Wi-Fi", "SSID siete", "PIN mobilu"], "Adresu pridelí DHCP a internet hneď ide."]
    ]),
    "6.4": H("6.3", "Sieťové disky a cloud", [
      ["Čo je cloud?", K([["💻"], ["☁️", "cloud"], ["📱"]], "-"), ["servery dostupné cez internet", "pevný disk zapojený v počítači", "sieťový kábel v škole", "program na mraky"], "Súbory sú u poskytovateľa a otvoríš ich odkiaľkoľvek."],
      ["Zmazal si fotku v synchronizovanom priečinku na notebooku. Čo sa stane v mobile?", K([["💻", "🗑️"], ["☁️"], ["📱", "?"]], "-"), ["zmizne aj tam", "zostane tam navždy", "zväčší sa", "uloží sa dvakrát"], "Synchronizácia prenáša každú zmenu, preto nie je zálohou."],
      ["Celá škola používa spoločný priečinok v budove. Kde asi je?", K([["🏫", "škola"], ["📁", "spoločný"], ["?"]], "-"), ["na sieťovom disku", "na USB kľúči", "v pamäti RAM", "v tlačiarni"], "Sieťový disk je na serveri v miestnej sieti."],
      ["Ideš na chatu bez internetu a potrebuješ prezentáciu. Kam si ju uložíš?", K([["🏕️", "chata"], ["📵", "bez internetu"], ["?"]], "-"), ["na USB kľúč", "iba do cloudu", "na školský server", "do e-mailu"], "Bez siete funguje iba lokálne úložisko."],
      ["Čo znamená dvojka v pravidle 3-2-1?", T("3 - 2 - 1", "💾"), ["dva rôzne druhy médií", "dve rôzne heslá k účtu", "dva roky zálohovania", "dvaja správcovia"], "3 kópie, 2 rôzne médiá, 1 kópia mimo domu."],
      ["Ako najlepšie ochrániš účet v cloude?", K([["☁️", "účet"], ["🔐", "?"]], "-"), ["dvojstupňovým overením", "krátkym heslom", "verejným odkazom", "heslom na papieriku"], "K silnému heslu pridaj aj kód v mobile."],
      ["Čo je nevýhoda cloudu?", K([["☁️", "cloud"], ["👎"]], "-"), ["bez internetu sa k nemu nedostanem", "súbory sa nedajú nikomu ďalej zdieľať", "funguje iba na jednom počítači", "stratím ho spolu s mobilom"], "Obmedzená je aj kapacita a údaje sú u cudzej firmy."]
    ]),
    "6.5": H("6.4", "Google Disk a iCloud", [
      ["Učiteľka ti má k referátu písať poznámky, nie meniť text. Aké oprávnenie jej dáš?", K([["📄", "referát"], ["🔐", "?"], ["👩‍🏫", "učiteľka"]], "-"), ["môže komentovať", "môže upravovať", "môže zobraziť", "vlastník"], "Pri Môže zobraziť by poznámku nepridala."],
      ["Kde na Google Disku nájdeš súbor, ktorý ti poslal spolužiak odkazom?", K([["👦", "spolužiak"], ["🔗", "odkaz"], ["?"]], "-"), ["v časti Zdieľané so mnou", "v časti Kôš naspodku", "v nastavení Google účtu", "v histórii verzií súboru"], "Tvoje vlastné súbory sú v časti Môj disk."],
      ["Ako dlho čaká zmazaný súbor v Koši Google Disku?", K([["🗑️", "Kôš"], ["📅", "?"]], "-"), ["30 dní", "1 deň", "1 rok", "navždy"], "Dovtedy ho môžeš obnoviť, potom sa zmaže natrvalo."],
      ["Spolužiak omylom prepísal polovicu spoločného dokumentu. Čo použiješ?", K([["📄", "dokument"], ["😱", "prepísaný"], ["?"]], "-"), ["históriu verzií", "nový účet", "hľadanie na webe", "vysypanie Koša"], "Vidno v nej aj to, kto a kedy text zmenil."],
      ["Čo umožní služba Nájsť od Apple?", K([["📱", "stratený"], ["🗺️", "?"]], "-"), ["zistiť, kde je zariadenie", "nájsť pesničku podľa textu", "vyhľadať stránku na webe", "obnoviť zmazaný e-mail"], "Pomôže aj stratený iPhone na diaľku zamknúť."],
      ["Koľko miesta zadarmo má Google účet?", K([["☁️", "Google Disk"], ["💾", "?"]], "-"), ["15 GB", "5 GB", "1 TB", "500 MB"], "iCloud má zadarmo 5 GB."],
      ["Prišiel ti neznámy odkaz na dokument a pýta prihlásenie. Čo urobíš najprv?", K([["📧", "odkaz"], ["🔑", "prihlásenie?"]], "-"), ["overím si odosielateľa", "prihlásim sa svojím heslom", "pošlem odkaz ďalej", "zadám heslo spolužiaka"], "Môže to byť phishing, teda falošná prihlasovacia stránka."]
    ]),
    "7.1": H("6.5", "Lokálne a sieťové súbory", [
      ["Kde je uložený súbor C:\\Skola\\plan.docx?", T("C:\\Skola\\plan.docx", "📄"), ["na disku tohto počítača", "na školskom serveri", "v cloude Google", "na webovej stránke"], "Lokálna cesta sa začína písmenom disku."],
      ["Čím sa začína cesta k priečinku na serveri?", K([["🖥️", "server"], ["📁", "zdieľanie"]], "-"), ["dvoma spätnými lomkami", "písmenom C a dvojbodkou", "skratkou https", "bodkou a príponou"], "Za lomkami je meno servera a názov zdieľania."],
      ["Priečinok na serveri vidíš ako disk Z:. Ako sa to volá?", K([["🖥️", "server"], ["➡️"], ["💽", "Z:"]]), ["namapovaná jednotka", "záložný disk", "koreňový súbor", "webová adresa"], "Nemusíš potom písať celú sieťovú cestu."],
      ["Súbor na serveri otvoríš, ale zmenu neuložíš. Prečo?", K([["📄", "súbor"], ["✏️", "zmena"], ["⛔"]], "-"), ["mám iba právo na čítanie", "súbor je príliš malý", "monitor je vypnutý", "server je v cloude"], "Na zmeny treba oprávnenie Čítanie a zápis."],
      ["Spolužiačka nemôže upraviť dokument, lebo ho máš otvorený ty. Čo sa stalo?", K([["👦", "ty"], ["📄", "🔒"], ["👧", "spolužiačka"]], "-"), ["súbor je zamknutý", "súbor je vymazaný", "server sa pokazil", "dokument je zálohovaný"], "Po práci ho zavri, aby ho mohli upraviť aj ostatní."],
      ["Chceš strihať veľké video zo školského servera. Ako postupuješ?", K([["🖥️", "server"], ["🎬", "video"], ["💻", "počítač"]], "-"), ["skopírujem ho a hotové vrátim", "strihám ho priamo na serveri", "pošlem si ho e-mailom", "odfotím ho z obrazovky"], "Lokálny disk je oveľa rýchlejší ako sieť."],
      ["Súbor má 100 MB. Koľko je to megabitov?", K([["📄", "100 MB"], ["➡️"], ["?"]]), ["800 Mb", "100 Mb", "108 Mb", "12,5 Mb"], "1 bajt = 8 bitov, preto 100 · 8 = 800."]
    ]),
    "7.2": H("7.1", "Základy HTML", [
      ["Na čo slúži HTML?", K([["📝", "HTML"], ["➡️"], ["🌐", "stránka"]]), ["na zápis webovej stránky", "na výpočty v tabuľke", "na úpravu fotografií", "na posielanie e-mailov"], "Značky hovoria prehliadaču, čo je nadpis, odsek či obrázok."],
      ["Ktorý odsek je správne ukončený?", K([["🅰️"], ["🅱️"], ["❔"], ["❔"]]), ["&lt;p&gt;Ahoj&lt;/p&gt;", "&lt;p&gt;Ahoj&lt;p&gt;", "&lt;p&gt;Ahoj&lt;p/&gt;", "p Ahoj /p"], "Koncová značka má lomku hneď za prvou zátvorkou."],
      ["Kam patrí text, ktorý má čitateľ vidieť na stránke?", K([["🧠", "head"], ["🧍", "body"]]), ["do body", "do head", "do title", "do DOCTYPE"], "V head sú iba informácie o stránke."],
      ["Kde uvidíš text zo značky title?", W("www.moja-stranka.sk", "🌐"), ["na karte prehliadača", "v strede stránky", "v adresnom riadku", "v zdrojoch obrázkov"], "Title je názov stránky, nie nadpis v texte."],
      ["Ktorá značka je nepárová?", K([["🔚", "bez konca"], ["?"]], "-"), ["br", "p", "h1", "b"], "Značka br urobí nový riadok a nič neuzatvára."],
      ["Do kódu si dal medzi slová päť medzier. Koľko ich zobrazí prehliadač?", T("pes\u00a0\u00a0\u00a0\u00a0\u00a0mačka", "⌨️"), ["jednu", "päť", "žiadnu", "dve"], "Viac medzier za sebou prehliadač spojí do jednej."],
      ["Zabudol si ukončiť značku b. Čo sa stane?", K([["🅱️", "začiatok"], ["🚫", "bez konca"]], "-"), ["tučný bude aj ďalší text", "stránka sa neotvorí", "text úplne zmizne", "stránka sa vymaže"], "Prehliadač nevie, kde má tučné písmo skončiť."]
    ]),
    "7.3": H("7.2", "Tvorba HTML dokumentu", [
      ["Recept má kroky, ktoré idú za sebou. Ktorý zoznam použiješ?", K([["🥚", "rozbiť"], ["🥣", "miešať"], ["🍳", "piecť"]], "-"), ["číslovaný ol", "odrážkový ul", "tabuľku table", "nadpis h1"], "Pri ul na poradí nezáleží, napríklad pri nákupe."],
      ["Čo zapíšeš do atribútu href?", K([["🔗", "odkaz"], ["❔", "href"]], "-"), ["adresu, kam odkaz vedie", "farbu textu odkazu", "popis obrázka", "počet riadkov"], "Značka odkazu je a, jeho cieľ je v href."],
      ["Na čo je atribút alt pri obrázku?", K([["🖼️", "obrázok"], ["🏷️", "alt"]], "-"), ["opíše obrázok slovami", "zväčší obrázok na dvojnásobok", "zmení formát obrázka", "otočí obrázok doprava"], "Prečíta ho čítačka pre nevidiacich a zobrazí sa, keď sa obrázok nenačíta."],
      ["Ktorá značka vytvorí riadok tabuľky?", K([["➡️"], ["➡️"], ["➡️"]]), ["tr", "td", "th", "li"], "V riadku tr sú bunky td alebo záhlavia th."],
      ["Ktorá adresa je relatívna?", K([["🔗"], ["🔗"], ["🔗"], ["🔗"]]), ["obrazky/pes.jpg", "https://pes.sk", "https://web.sk/pes.jpg", "http://psy.sk/foto"], "Relatívna sa počíta od priečinka, v ktorom je stránka."],
      ["Ktorý názov súboru je vhodný pre web?", K([["📄"], ["📄"], ["📄"], ["📄"]]), ["moja-macka.jpg", "Moja mačka.jpg", "mačka č. 1.jpg", "moja macka!.jpg"], "Bez medzier, diakritiky a zvláštnych znakov."],
      ["Ktorý nadpis je najväčší?", K([["🔠", "nadpis"], ["🔡", "nadpis"]]), ["h1", "h6", "h3", "h2"], "Úrovne idú od h1 po h6, h1 je hlavný nadpis."]
    ]),
    "7.4": H("7.3", "Editory WYSIWYG", [
      ["Čo robíš vo WYSIWYG editore?", K([["🖱️", "tlačidlá"], ["➡️"], ["🌐", "stránka"]]), ["klikám a kód vzniká sám", "píšem každú značku ručne", "iba čítam hotové weby", "kreslím logo z pixelov"], "Skratka znamená: čo vidíš, to dostaneš."],
      ["Ktorý program je kódový editor?", K([["⌨️", "kód"], ["?"]], "-"), ["VS Code", "Wix", "Google Sites", "Canva"], "Vo VS Code píšeš HTML sám."],
      ["Akú výhodu má písanie kódu?", K([["⌨️", "kód"], ["👍"]], "-"), ["mám plnú kontrolu", "nemusím poznať značky", "je to vždy rýchlejšie", "mám hotové šablóny"], "Kód je čistejší a lepšie pochopíš, ako web funguje."],
      ["Trieda chce rýchlo urobiť spoločný web o výlete a kód nepozná. Čo použije?", K([["👥", "trieda"], ["🏔️", "výlet"], ["?"]], "-"), ["Google Sites", "Notepad++", "Poznámkový blok", "VS Code"], "Viacerí na ňom môžu pracovať naraz."],
      ["Ako si pozrieš kód cudzej webovej stránky?", W("www.stranka.sk", "🔍", "kde je kód?"), ["Ctrl + U", "Ctrl + P", "Ctrl + S", "Ctrl + Z"], "Podrobnejšie nástroje otvorí kláves F12."],
      ["Označil si text a klikol na tlačidlo Tučné. Čo pribudlo v kóde?", K([["🔤", "text"], ["🅱️", "klik"], ["?"]], "-"), ["značka b", "značka h1", "značka ul", "značka img"], "Každé tlačidlo editora vloží príslušnú značku."],
      ["Čo býva nevýhodou WYSIWYG editorov?", K([["🖱️", "editor"], ["👎"]], "-"), ["pridávajú zbytočný kód", "nedajú sa v nich meniť farby", "výsledok nevidno", "fungujú iba bez myši"], "Stránka potom môže byť väčšia a pomalšia."]
    ]),
    "8.1": H("7.4", "Projekt: vlastná stránka", [
      ["Ako sa má volať hlavná stránka webu?", K([["📄", "?"], ["🌐", "web"]], "-"), ["index.html", "hlavna.docx", "stranka1.pdf", "web.txt"], "Server ju otvorí sám, keď zadáš iba adresu webu."],
      ["Ktorý text odkazu je najlepší?", K([["🔗"], ["🔗"], ["🔗"], ["🔗"]]), ["Rozvrh súťaže", "klikni sem", "tu", "odkaz"], "Text má povedať, kam odkaz vedie."],
      ["Čo na verejnú stránku o svojom koníčku nedáš?", K([["🌐", "web"], ["🚫", "?"]], "-"), ["svoju adresu a telefón", "obrázok, ktorý som nakreslil", "zoznam použitých zdrojov", "nadpis a úvodný text"], "Verejnú stránku vidí ktokoľvek."],
      ["Obrázok sa po presunutí stránky na USB kľúč nezobrazil. Prečo?", K([["📄", "stránka"], ["➡️"], ["💾", "USB"]]), ["neskopíroval som aj obrázok", "USB kľúč nevie farby", "stránka je príliš krátka", "chýba nadpis h1"], "Obrázok je samostatný súbor, stránka naň iba odkazuje."],
      ["Čo patrí do päty stránky?", K([["⬆️", "hlavička"], ["📄", "obsah"], ["⬇️", "?"]], "-"), ["autor a zdroje", "hlavný nadpis", "úvodný obrázok", "celý obsah"], "Hlavný nadpis a úvod sú v hlavičke."],
      ["Text na stránke sa zle číta na fotke v pozadí. Čo zmeníš?", K([["🖼️", "pozadie"], ["🔤", "text"], ["😵"]]), ["pozadie na jednofarebné", "písmo na menšie a tenšie", "jazyk celej stránky", "názov súboru s fotkou"], "Text musí mať od pozadia dostatočný kontrast."],
      ["Celý zvyšok stránky je zrazu nadpis. Čo je najpravdepodobnejšia chyba?", K([["🔠"], ["🔠"], ["🔠"], ["😱"]]), ["neukončená značka nadpisu", "príliš veľa obrázkov", "chýbajúca päta stránky", "slabý internet"], "Skontroluj, či má každá párová značka svoj koniec."]
    ]),
    "8.2": H("8.1", "Zásady tvorby webu", [
      ["Na najviac koľko kliknutí má návštevník nájsť dôležitú informáciu?", K([["🖱️", "kliknutia"], ["?"], ["📰", "informácia"]], "-"), ["na 3", "na 10", "na 7", "na 15"], "Keď hľadá pridlho, odíde inam."],
      ["Čo znamená responzívna stránka?", K([["🖥️"], ["💻"], ["📱"]]), ["prispôsobí sa šírke obrazovky", "odpovedá na otázky návštevníka", "je preložená do viacerých jazykov", "načíta sa iba na počítači"], "Viac ako polovica návštev je z mobilu."],
      ["Stránka sa načítava veľmi dlho. Čo býva najčastejšou príčinou?", K([["🐌", "pomalá"], ["🌐", "stránka"]], "-"), ["veľké obrázky", "krátke odseky", "malé menu", "bezpätkové písmo"], "Pred vložením ich zmenši a ulož ako JPEG."],
      ["Kde má byť menu na podstránkach?", K([["📄", "1"], ["📄", "2"], ["📄", "3"]]), ["vždy na rovnakom mieste", "na každej stránke inde", "iba na hlavnej stránke", "v päte za zdrojmi"], "Návštevník sa tak nestratí."],
      ["Povinné polia sú označené iba červenou farbou. Kto s tým bude mať problém?", K([["🟥", "povinné"], ["⬜", "nepovinné"]]), ["človek, čo zle vidí farby", "človek s veľkým monitorom", "človek s novým mobilom", "človek, čo píše rýchlo"], "Informáciu nikdy nedávaj iba farbou, pridaj aj text alebo hviezdičku."],
      ["Čo si ujasníš skôr, ako začneš stránku tvoriť?", K([["?"], ["🎨", "vzhľad"], ["⌨️", "kód"]], "-"), ["cieľ a pre koho je", "farbu tlačidiel", "veľkosť päty", "počet animácií"], "Stránka pre babky bude vyzerať inak ako stránka pre hráčov."],
      ["Stránka má 2 MB a pripojenie 8 Mb/s. Ako dlho sa načítava?", K([["🌐", "2 MB"], ["📶", "8 Mb/s"]]), ["2 sekundy", "4 sekundy", "16 sekúnd", "0,25 sekundy"], "2 MB = 16 Mb a 16 : 8 = 2 sekundy."]
    ]),
    "8.3": H("8.2", "Autorské práva", [
      ["Napísal si báseň do zošita. Je chránená autorským právom?", K([["✍️", "báseň"], ["©️", "?"]], "-"), ["áno, automaticky", "nie, treba ju zapísať na úrade", "nie, som príliš mladý", "áno, až po zverejnení"], "Ochrana vzniká vytvorením diela, nič neregistruješ."],
      ["Čo znamená skratka SA v licencii?", T("CC BY-SA", "🖼️"), ["zdieľaj s rovnakou licenciou", "iba pre školské použitie", "bez akýchkoľvek úprav", "zákaz uviesť autora"], "Keď dielo upravíš, musíš ho zverejniť pod rovnakou licenciou."],
      ["Ktorá licencia dovolí obrázok upraviť a použiť aj v reklame?", K([["🖼️", "úprava"], ["💶", "reklama"]]), ["CC BY", "CC BY-NC", "CC BY-ND", "CC BY-NC-ND"], "NC zakazuje zarábanie, ND úpravy. Pri BY stačí uviesť autora."],
      ["Čo nie je chránené dielo?", K([["🎵"], ["🖼️"], ["📖"], ["?"]]), ["fakt, že Dunaj tečie Bratislavou", "fotka Dunaja od tvojho suseda", "pesnička o Dunaji z rádia", "román, ktorý sa odohráva pri Dunaji"], "Samotné fakty nepatria nikomu, ich spracovanie už áno."],
      ["Ako dlho po smrti autora trvajú majetkové práva?", K([["🧓", "autor"], ["📅", "?"]], "-"), ["70 rokov", "10 rokov", "1 rok", "navždy"], "Potom je dielo voľné, napríklad diela starých maliarov."],
      ["Do referátu si opísal odsek z webu bez zdroja. Čo si urobil?", K([["🌐", "web"], ["📋"], ["📝", "referát"]], "-"), ["plagiát", "citáciu", "licenciu", "preklad"], "Stačili by úvodzovky, autor a zdroj."],
      ["Pri fotke na webe nevieš nájsť licenciu. Čo urobíš?", K([["🖼️", "fotka"], ["❔", "licencia"]], "-"), ["radšej použijem inú", "použijem ju, je zadarmo", "zmažem z nej meno autora", "použijem ju, ale menšiu"], "Voľné fotky nájdeš na Pixabay, Unsplash alebo Wikimedia Commons."]
    ]),
    "9.1": H("8.3", "Publikovanie stránky", [
      ["Čo je hosting?", K([["📁", "súbory webu"], ["➡️"], ["🖥️", "hosting"]]), ["miesto na serveri pre web", "názov webovej stránky", "program na kreslenie loga", "heslo k prehliadaču"], "Server je stále zapnutý, preto je web dostupný aj v noci."],
      ["Čo robí DNS?", K([["🔤", "adresa webu"], ["?"], ["🔢", "IP adresa"]], "-"), ["preloží doménu na IP adresu", "zašifruje heslo na stránke", "nahrá súbory na server", "zmenší obrázky na webe"], "Je to ako telefónny zoznam internetu."],
      ["Kde zverejníš školský projekt zadarmo?", K([["🌐", "projekt"], ["🆓", "?"]], "-"), ["na GitHub Pages", "iba na platenom hostingu", "v programe Excel", "v e-mailovom Koši"], "Zadarmo sú aj Google Sites a Netlify."],
      ["Čo zabezpečuje HTTPS?", T("https://", "🔒"), ["šifrované spojenie", "rýchlejší mobil", "pravdivý obsah stránky", "viac návštevníkov"], "Zašifrovaný prenos však ešte neznamená, že stránka hovorí pravdu."],
      ["V počítači sa obrázok zobrazil, na serveri nie. Kód má Pes.jpg, súbor je pes.jpg. V čom je chyba?", K([["⌨️", "Pes.jpg"], ["📄", "pes.jpg"]]), ["server rozlišuje veľkosť písmen", "obrázok psa je príliš veľký", "formát JPG sa na web nedáva", "server nemá rád zvieratá"], "Píš názvy súborov vždy malými písmenami."],
      ["Opravil si chybu na stránke. Ako ju dostaneš na web?", K([["✏️", "oprava"], ["?"], ["🌐", "web"]], "-"), ["nahrám súbor znova", "zmením doménu", "reštartujem monitor", "počkám do rána"], "Súbor musí mať rovnaký názov, aby sa starý prepísal."],
      ["Čo z toho je doména?", K([["🌐"], ["?"]], "-"), ["gymrs.sk", "index.html", "192.168.1.1", "FileZilla"], "Doména je adresa webu, ktorú si ľudia ľahko zapamätajú."]
    ]),
    "9.2": H("9.1", "Heslá", [
      ["Ktoré heslo je najsilnejšie?", K([["🔑"], ["🔑"], ["🔑"], ["🔑"]]), ["Kaktus-pije7-modry-caj", "hesloheslohesloheslo123", "peter-maly-15-05-2013", "12345678901234567890"], "Dlhá fráza z viacerých slov sa ťažko uhádne a ľahko pamätá."],
      ["Koľko možností má PIN zo 4 číslic?", T("_ _ _ _", "🔢"), ["10 000", "40", "1 000", "9 999 999"], "Na každom mieste je 10 číslic: 10 · 10 · 10 · 10."],
      ["Čo robí správca hesiel?", K([["🔑"], ["🔑"], ["🔑"], ["🔐", "správca"]], "-"), ["bezpečne uloží všetky heslá", "uhádne zabudnuté heslo", "zruší potrebu mať heslá", "pošle heslá kamarátovi"], "Stačí ti pamätať si jedno silné hlavné heslo."],
      ["Uniklo ti heslo z hry a máš ho aj v e-maile. Čo urobíš?", K([["🎮", "únik"], ["📧", "rovnaké heslo"]]), ["zmením ho na oboch miestach", "zmením ho iba v hre", "nič, e-mail je bezpečný", "odinštalujem hru"], "Útočníci skúšajú uniknuté heslo aj na iných stránkach."],
      ["Prečo pridanie jedného znaku heslo veľmi posilní?", K([["🔑", "8 znakov"], ["➕"], ["🔑", "9 znakov"]]), ["znásobí počet možností", "heslo sa horšie číta", "počítač ho zašifruje dvakrát", "zmení jazyk klávesnice"], "Útočník musí skúsiť mnohonásobne viac kombinácií."],
      ["Správca siete ti píše, že potrebuje tvoje heslo. Čo urobíš?", K([["📧", "správca?"], ["🔑", "heslo?"]], "-"), ["heslo mu nepošlem", "pošlem mu iba polovicu", "pošlem ho cez chat", "zmením ho na 1234"], "Skutočný správca heslo nepotrebuje."],
      ["Čo je druhý krok pri dvojstupňovom overení?", K([["🔑", "heslo"], ["➕"], ["?"]]), ["kód alebo potvrdenie v mobile", "to isté heslo napísané ešte raz", "meno domáceho zvieraťa", "otázka na obľúbenú farbu"], "Zlodejovi nestačí poznať iba heslo."]
    ]),
    "9.3": H("9.2", "Ochrana osobných údajov", [
      ["Ktorý z týchto údajov je osobný?", K([["👤", "človek"], ["?"]], "-"), ["rodné číslo Jany Malej", "výška Kriváňa", "počet žiakov na Slovensku", "cena autobusového lístka"], "Osobný údaj sa týka konkrétneho človeka."],
      ["Čo je GDPR?", T("GDPR", "🇪🇺"), ["pravidlá ochrany osobných údajov", "program na šifrovanie súborov", "formát digitálnej fotografie", "sociálna sieť pre školy"], "Platí v celej Európskej únii."],
      ["Ktorý údaj patrí medzi obzvlášť citlivé?", K([["🗂️", "údaje"], ["🔒", "?"]], "-"), ["údaj o zdraví", "meno triedy", "obľúbená farba", "názov školy"], "Osobitné kategórie sú aj odtlačok prsta, náboženstvo či politické názory."],
      ["E-shop má tvoju starú adresu. Ktoré právo použiješ?", K([["🏬", "e-shop"], ["🏠", "stará adresa"]], "-"), ["právo na opravu", "právo na reklamáciu tovaru", "autorské právo", "právo na zľavu"], "Môžeš žiadať aj o prístup k údajom alebo ich vymazanie."],
      ["Aplikácia na počasie chce tvoje rodné číslo. Čo si o tom myslíš?", K([["🌦️", "počasie"], ["🪪", "rodné číslo?"]], "-"), ["údaj je pre ňu zbytočný", "údaj potrebuje na predpoveď", "je to bežná požiadavka", "zadám číslo spolužiaka"], "Údaje dávaj iba tam, kde sú naozaj potrebné."],
      ["Od koľkých rokov môžeš dať súhlas online službe sám?", K([["🌐", "služba"], ["🎂", "vek"]], "-"), ["od 16", "od 10", "od 6", "od 21"], "Dovtedy s tebou rozhodujú rodičia."],
      ["Firma nereaguje a zneužíva tvoje údaje. Kam sa obrátiš?", K([["🏢", "firma"], ["🙉"], ["?"]], "-"), ["na Úrad na ochranu osobných údajov", "na Úrad priemyselného vlastníctva", "na výrobcu svojho mobilu", "na autora webového prehliadača"], "Najprv napíš firme, potom podaj návrh na Úrad."]
    ]),
    "10.1": H("9.3", "Zabezpečenie PC a mobilu", [
      ["Prečo má mať počítač viac vrstiev ochrany?", K([["🔒", "zámok"], ["🛡️", "antivírus"], ["💾", "záloha"]]), ["keď jedna zlyhá, pomôže ďalšia", "počítač potom rýchlejšie štartuje", "netreba si pamätať heslo", "stačí ich zapnúť raz za rok"], "Zámok, aktualizácie, antivírus, firewall aj záloha chránia pred rôznymi vecami."],
      ["Pred čím ochráni šifrovanie disku v notebooku?", K([["💻", "ukradnutý"], ["💽", "šifrovaný disk"]], "-"), ["pred prečítaním súborov zlodejom", "pred pádom notebooku zo stola", "pred vybitím batérie na cestách", "pred zmazaním súborov omylom"], "Bez hesla alebo kľúča sú údaje na disku nečitateľné."],
      ["Editor fotiek chce prístup k tvojim SMS. Čo urobíš?", K([["🖼️", "editor"], ["💬", "SMS?"]], "-"), ["prístup nepovolím", "prístup povolím natrvalo", "pošlem mu iba jednu SMS", "vypnem si aktualizácie"], "Aplikácii daj iba oprávnenia, ktoré na svoju prácu naozaj potrebuje."],
      ["Mobil si zabudol v autobuse. Čo urobíš ako prvé?", K([["🚌", "autobus"], ["📱", "stratený"], ["?"]], "-"), ["zamknem ho cez Nájsť zariadenie", "kúpim si hneď nový mobil", "počkám týždeň, či sa neozve", "odinštalujem z neho aplikácie"], "Potom zmeň heslá a nechaj operátorovi zablokovať SIM kartu."],
      ["Čo robí firewall?", K([["🌐", "internet"], ["🧱", "firewall"], ["💻", "počítač"]], "-"), ["stráži sieťové spojenia", "zálohuje fotky do cloudu", "maže staré e-maily", "zrýchľuje procesor"], "Nežiaduce spojenia zablokuje."],
      ["Čo býva najslabším článkom bezpečnosti?", K([["⛓️"], ["⛓️"], ["❔"], ["⛓️"]], "-"), ["človek, ktorý bez rozmyslu klikne", "antivírus, ktorý sa sám aktualizuje", "zámok obrazovky s dlhým heslom", "záloha uložená na inom mieste"], "Aj najlepšiu ochranu obíde podvodník, ktorému uveríš."],
      ["Mobil sa už nenájde. Čo urobíš na diaľku nakoniec?", K([["📱", "stratený"], ["🔒", "zamknutý"], ["?"]], "-"), ["vymažem z neho údaje", "zväčším na ňom písmo", "zapnem na ňom hudbu", "nahrám doň fotky"], "Preto je dôležité mať zálohu, z ktorej údaje obnovíš."]
    ]),
    "10.2": H("10.1", "Licencie a upgrade", [
      ["Čo si vlastne kúpiš, keď zaplatíš za program?", K([["💶", "platba"], ["💿", "program"], ["?"]], "-"), ["právo používať ho", "jeho zdrojový kód", "autorské práva k nemu", "firmu, ktorá ho vyrobila"], "Volá sa to licencia. Program ostáva dielom autora."],
      ["Program 5.2.1 sa zmenil na 5.2.2. Čo to bolo?", K([["💿", "5.2.1"], ["➡️"], ["💿", "5.2.2"]]), ["update, oprava chýb", "upgrade na novú verziu", "zmena licencie", "odinštalovanie"], "Zmenilo sa iba posledné číslo. Pri upgrade sa mení hlavná verzia."],
      ["Čím sa freeware líši od open source?", K([["🆓", "freeware"], ["🔓", "open source"]]), ["nemá verejný kód", "treba zaň zaplatiť", "je vždy nelegálny", "funguje iba mesiac"], "Oba bývajú zadarmo, ale iba pri open source si môžeš pozrieť a upraviť kód."],
      ["Čo urobíš pred veľkým upgradom systému?", K([["?"], ["⬆️", "upgrade"]], "-"), ["zálohujem si súbory", "vymažem všetky fotky", "vypnem monitor", "zmením si meno"], "Over si aj to, či počítač spĺňa požiadavky novej verzie."],
      ["Čo je EULA, s ktorou pri inštalácii súhlasíš?", K([["📜", "EULA"], ["✅", "Súhlasím"]], "-"), ["licenčná zmluva", "produktový kľúč", "návod na použitie", "zoznam chýb"], "Je v nej napísané, čo s programom smieš a čo nie."],
      ["Licencia platí na 1 zariadenie. Smieš program dať aj trom kamarátom?", K([["💻", "1 zariadenie"], ["👦"], ["👧"], ["👦"]]), ["nie, porušil by som licenciu", "áno, ak sme z jednej triedy", "áno, ak mi kamaráti zaplatia", "nie, iba ak je program drahý"], "Zadarmo a legálne si môžete nainštalovať napríklad open source program."],
      ["Prečo je riziko používať program, ktorý už nemá podporu?", K([["💿", "starý program"], ["⛔", "bez podpory"]], "-"), ["nedostáva bezpečnostné opravy", "nedá sa vypnúť ani zavrieť", "zmaže sa po týždni sám", "nemôže otvoriť žiadny súbor"], "Nové chyby v ňom už nikto neopraví a útočníci ich môžu zneužiť."]
    ]),
    "11.1": H("10.2", "Elektronická dokumentácia", [
      ["Kde zistíš, čo je nové v poslednej aktualizácii programu?", K([["🔄", "aktualizácia"], ["🆕", "?"]], "-"), ["v poznámkach k vydaniu", "v licenčnej zmluve", "v názve súboru", "v adresnom riadku"], "Po anglicky sa volajú release notes."],
      ["Čo znamená skratka FAQ?", T("FAQ", "❓"), ["často kladené otázky", "chybová hláška programu", "formát súboru s návodom", "tlačidlo na aktualizáciu"], "Nájdeš v nej odpovede na to, čo sa ľudia pýtajú najčastejšie."],
      ["Program ukázal chybu 0x80070057. Čo urobíš najprv?", T("Chyba 0x80070057", "⚠️"), ["hlášku si presne odfotím", "počítač hneď preinštalujem", "nainštalujem opravný program", "hlášku zavriem a zabudnem"], "Presný text hlášky potom vyhľadáš spolu s názvom programu."],
      ["Ako vyhľadáš presné znenie chybovej hlášky?", K([["⚠️", "hláška"], ["🔍", "?"]], "-"), ["dám ju do úvodzoviek", "napíšem ju odzadu", "napíšem iba prvé písmeno", "preložím ju do latinčiny"], "Pridaj aj názov programu a jeho verziu."],
      ["Ktorý krok v návode je napísaný najlepšie?", K([["1️⃣"], ["2️⃣"], ["3️⃣"]], "-"), ["Klikni na Súbor › Tlačiť.", "Nejako to vytlač.", "Vytlač to a potom ulož a zavri.", "Tlačenie je jednoduché."], "Jeden krok = jedna činnosť a presný názov tlačidla."],
      ["Potrebuješ úplný návod k novej tlačiarni. Kde ho nájdeš?", K([["🖨️", "tlačiareň"], ["📘", "návod"], ["?"]], "-"), ["na stránke výrobcu", "v komentároch pod videom", "v obchode s papierom", "v nastavení monitora"], "Príručka býva na stiahnutie ako PDF."],
      ["Akú výhodu má elektronická príručka oproti papierovej?", K([["📱", "elektronická"], ["📖", "papierová"]]), ["dá sa v nej rýchlo hľadať", "netreba na ňu žiadne zariadenie", "nedá sa nikdy aktualizovať", "má vždy iba jednu stranu"], "Stačí Ctrl + F a hľadané slovo."]
    ]),
    "11.2": H("11.1", "Digitálne bankovníctvo", [
      ["Aký je rozdiel medzi debetnou a kreditnou kartou?", K([["💳", "debetná"], ["💳", "kreditná"]]), ["kreditnou míňam peniaze banky", "debetnou míňam peniaze banky", "kreditnou sa nedá platiť na webe", "debetná nemá žiadny PIN kód"], "Pri kreditnej karte si peniaze požičiavaš a musíš ich vrátiť."],
      ["Ktorými písmenami sa začína slovenský IBAN?", T("? ? 31 1200 …", "🏦"), ["SK", "SL", "EU", "IB"], "Prvé dve písmená sú kód krajiny. Slovenský IBAN má 24 znakov."],
      ["Volá ti banka a chce PIN, aby zachránila tvoje peniaze. Čo urobíš?", K([["📞", "banka?"], ["🔢", "PIN?"]], "-"), ["zložím a banke zavolám sám", "PIN rýchlo nadiktujem", "pošlem PIN radšej cez SMS", "poviem iba prvé dve čísla"], "Banka PIN nikdy nepýta. Podvodný telefonát sa volá vishing."],
      ["Čo ti uľahčí QR kód na faktúre?", K([["🧾", "faktúra"], ["🔳", "QR"], ["📱", "banka"]], "-"), ["údaje platby netreba prepisovať", "faktúru netreba vôbec zaplatiť", "platba je potom o polovicu lacnejšia", "banka pošle tovar domov"], "Mobil z neho načíta IBAN, sumu aj variabilný symbol."],
      ["Ktorá technológia umožní zaplatiť priložením mobilu?", K([["📱", "mobil"], ["📶", "?"], ["💶", "terminál"]], "-"), ["NFC", "GPS", "HDMI", "USB"], "NFC funguje iba na pár centimetrov."],
      ["Stratil si platobnú kartu. Čo urobíš hneď?", K([["💳", "stratená"], ["⏱️", "hneď"], ["?"]], "-"), ["zablokujem ju v aplikácii", "počkám, či ju niekto vráti", "napíšem jej číslo na sieť", "zmením si heslo na e-mail"], "Čím skôr ju zablokuješ, tým menej môže zlodej minúť."],
      ["Reklama sľubuje, že z 50 € budeš mať za týždeň 5 000 €. Čo to je?", K([["💶", "50 €"], ["🚀"], ["💰", "5 000 €?"]]), ["takmer určite podvod", "výhodné sporenie v banke", "bežný úrok z účtu", "darček od štátu"], "Rýchle a isté zbohatnutie neexistuje."]
    ])
  };
})();
