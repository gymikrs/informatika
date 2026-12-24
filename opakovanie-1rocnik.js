/* ===== OPAKOVANIE – otázky pre 1. ročník (gymrs.eu/opakovanie-1rocnik.js) =====
   Kľúč = hodina, v ktorej sa opakovanie zobrazí; z = hodina, z ktorej sú otázky.
   Otázka: [text, obrázok, [možnosti], vysvetlenie]. Správna odpoveď je vždy PRVÁ (žiakovi sa poradie premieša). */
window.OPAKOVANIE = (() => {
  const { K, W, T } = DURINA.H;
  const H = (z, nazov, L) => ({ z, nazov, min: 5, qs: L.map(([q, pic, o, why], i) => ({ id: "o" + (i + 1), q, pic, o, why })) });
  return {
    "1.3": H("1.2", "Informatika a šifry", [
      ["Čím sa šifrovanie líši od kódovania?", K([["🔤", "kódovanie"], ["🔐", "šifrovanie"]]), ["treba k nemu tajný kľúč", "má verejne známe pravidlá", "používa iba čísla", "nedá sa vrátiť späť"], "Kód, napríklad Morseovku, si môže prečítať každý, kto pozná jeho pravidlá. Šifra skrýva obsah."],
      ["Ktorý údaj je pre teba zároveň informáciou?", K([["🔢", "údaj"], ["➡️"], ["💡", "informácia"]]), ["autobus dnes mešká 10 minút", "číslo 10 na papieriku", "postupnosť znakov X7Q", "zvuk v neznámom jazyku"], "Informácia je údaj, ktorému rozumieš a ktorý ti povie niečo nové."],
      ["Caesarova šifra s posunom 1 zmení slovo HAD na…", T("HAD → ? (posun 1)", "🔐"), ["IBE", "GZC", "DAH", "JCF"], "Každé písmeno sa posunie o jedno ďalej: H na I, A na B, D na E."],
      ["Prečo sa Caesarova šifra dá ľahko prelomiť?", K([["🔐", "šifra"], ["🔨", "útok"], ["🔓"]], "-"), ["má iba 25 možných kľúčov", "nepoužíva žiadny kľúč", "jej kľúč je na internete", "funguje len pre krátke slová"], "Útočník ich hrubou silou vyskúša všetky za chvíľu."],
      ["Zámok pri adrese stránky zaručuje, že…", W("https://vyhodny-eshop.sk", "🔒"), ["spojenie je šifrované", "obchod je poctivý", "stránka nemá reklamy", "heslo je dosť silné"], "Aj podvodná stránka môže mať HTTPS. Vždy si over aj samotnú adresu."],
      ["Čo znamená end-to-end šifrovanie v chate?", K([["👩", "Ema"], ["🔐"], ["👨", "Adam"]], "-"), ["správu prečítajú iba Ema a Adam", "správu si prečíta aj prevádzkovateľ", "správa sa po prečítaní vymaže", "správu treba podpísať heslom"], "Ani server, cez ktorý správa prechádza, jej obsah nepozná."],
      ["Ako má stránka správne ukladať tvoje heslo?", K([["🔑", "heslo"], ["➡️"], ["🗄️", "databáza"]]), ["ako hash", "ako bežný text", "ako obrázok", "v Morseovke"], "Hash je jednosmerný odtlačok. Z uniknutej databázy sa heslo nedá priamo prečítať."]
    ]),
    "1.4": H("1.3", "Číselné sústavy", [
      ["Koľko rôznych cifier používa sústava so základom 7?", K([["7️⃣", "základ"], ["?"]], "-"), ["7", "6", "8", "10"], "Sú to cifry 0 až 6. Najväčšia je vždy o 1 menšia ako základ."],
      ["Prečo je rímska sústava nepozičná?", T("XII", "🏛️"), ["znak má všade rovnakú hodnotu", "hodnota znaku závisí od miesta", "používa písmená namiesto čísel", "nedajú sa v nej sčítať čísla"], "X je vždy 10, nech stojí kdekoľvek. V pozičnej sústave závisí hodnota cifry od miesta."],
      ["Akú hodnotu má rímske číslo XC?", T("XC", "🏛️"), ["90", "110", "60", "40"], "Menší znak pred väčším sa odčíta: 100 − 10 = 90."],
      ["V čísle 4 725 má cifra 7 váhu…", T("4 725", "🔢"), ["100", "7", "1 000", "10"], "Váhy sprava sú 1, 10, 100, 1 000. Cifra 7 tu znamená 700."],
      ["Akému číslu zodpovedá šestnástková cifra C?", T("C", "🔡"), ["12", "13", "3", "100"], "A = 10, B = 11, C = 12, D = 13, E = 14, F = 15."],
      ["Prečo pozičná sústava potrebuje nulu?", K([["🔢", "47"], ["🔢", "407"]]), ["aby označila prázdne miesto", "aby sa číslo lepšie čítalo", "aby mala párny počet cifier", "aby sa dalo deliť dvoma"], "Bez nuly by si nerozlíšil 47 od 407."],
      ["Ktorú sústavu pripomína delenie hodiny na 60 minút?", K([["🕐", "60 minút"], ["?"]], "-"), ["babylonskú", "rímsku", "mayskú", "dvojkovú"], "Babylončania používali základ 60. Mayovia mali základ 20."]
    ]),
    "1.5": H("1.4", "Binárna a hexadecimálna sústava", [
      ["Prečo počítač používa práve dvojkovú sústavu?", K([["⚡", "prúd ide"], ["⭕", "nejde"]]), ["ľahko rozlíši dva stavy", "zápisy sú najkratšie", "vymyslel ju Bill Gates", "má viac cifier ako desiatková"], "Dva stavy sa v elektronike odlíšia spoľahlivo."],
      ["Aké číslo je 101<sub>2</sub>?", T("101 (dvojkovo)", "🔢"), ["5", "3", "101", "6"], "Váhy sú 4, 2, 1. Sčítaj tie, kde je jednotka: 4 + 1 = 5."],
      ["Koľko rôznych hodnôt zapíšeš na 4 bity?", K([["🔲"], ["🔲"], ["🔲"], ["🔲"]]), ["16", "8", "4", "15"], "2 · 2 · 2 · 2 = 16 hodnôt, teda čísla 0 až 15."],
      ["Koľko je dvojkovo 1 + 1?", T("1 + 1 = ?", "➕"), ["10", "2", "11", "1"], "Cifra 2 v dvojkovej sústave nie je. Píšeš 0 a prenášaš 1."],
      ["Koľko šestnástkových cifier treba na zápis jedného bajtu?", K([["🔲", "8 bitov"], ["➡️"], ["?"]]), ["2", "4", "8", "1"], "Jedna šestnástková cifra nahradí 4 bity."],
      ["Najväčšie číslo v 8 bitoch je 255. Čo sa stane, keď k nemu pripočítaš 1?", T("1111 1111 + 1", "💥"), ["nastane pretečenie", "vznikne číslo 256", "pribudne deviaty bit", "počítač sa vypne"], "Výsledok sa do 8 bitov nezmestí a zostanú samé nuly."],
      ["Kde sa bežne stretneš so šestnástkovým zápisom?", K([["🔡", "3F A0"], ["?"]], "-"), ["v kóde farby na webe", "na cenovke v obchode", "v čísle autobusu", "v dátume na papieri"], "Napríklad #FF0000 je červená. Šestnástkovo sa píšu aj MAC adresy."]
    ]),
    "1.6": H("1.5", "Prevody medzi sústavami", [
      ["Preveď 1011<sub>2</sub> do desiatkovej sústavy.", T("1011 (dvojkovo)", "🔢"), ["11", "13", "7", "10"], "8 + 0 + 2 + 1 = 11."],
      ["Číslo z desiatkovej do dvojkovej prevedieš tak, že ho…", K([["🔟", "desiatkovo"], ["➡️"], ["2️⃣", "dvojkovo"]]), ["opakovane delíš dvoma", "opakovane násobíš dvoma", "rozdelíš na štvorice cifier", "zapíšeš odzadu"], "Zapisuješ zvyšky, kým nevyjde podiel 0."],
      ["V akom poradí čítaš zvyšky po delení?", K([["➗"], ["➗"], ["➗"], ["?"]], "-"), ["odspodu nahor", "zhora nadol", "od najväčšieho", "na poradí nezáleží"], "Posledný zvyšok je najvyššia cifra výsledku."],
      ["Ako prevedieš dvojkové číslo do šestnástkovej?", T("1010 0111", "🔢"), ["po štvoriciach bitov sprava", "po trojiciach bitov sprava", "po štvoriciach bitov zľava", "po dvojiciach bitov zľava"], "16 = 2 na štvrtú, preto jedna cifra nahradí 4 bity."],
      ["Aké desiatkové číslo je 1A<sub>16</sub>?", T("1A (šestnástkovo)", "🔡"), ["26", "11", "110", "17"], "1 · 16 + 10 = 26."],
      ["Ktoré číslo nemôže byť zapísané v osmičkovej sústave?", K([["🔢"], ["🔢"], ["🔢"], ["🔢"]]), ["185", "177", "506", "20"], "Osmičková má iba cifry 0 až 7, osmička v nej nie je."],
      ["Akou váhou vynásobíš prvú cifru čísla 325<sub>8</sub>?", T("3 2 5 (osmičkovo)", "🔢"), ["64", "100", "8", "256"], "Váhy v osmičkovej sústave sú sprava 1, 8, 64."]
    ]),
    "2.1": H("1.6", "Znaky v počítači", [
      ["Čo je kódová tabuľka?", K([["🔤", "znak"], ["🔁"], ["🔢", "číslo"]]), ["dohoda, ktoré číslo je ktorý znak", "zoznam hesiel uložených v počítači", "tabuľka klávesových skratiek", "program na šifrovanie textov"], "Počítač ukladá iba čísla, preto sa na význame treba dohodnúť."],
      ["Písmeno A má v ASCII kód 65. Aký kód má C?", T("A = 65, C = ?", "🔤"), ["67", "66", "97", "68"], "Písmená idú za sebou: A 65, B 66, C 67."],
      ["Prečo ASCII nestačí na slovenčinu?", T("čučoriedka", "🫐"), ["nemá písmená s diakritikou", "nemá veľké písmená", "nemá číslice ani medzeru", "je to iba pre obrázky"], "Pozná iba 128 znakov, najmä anglickú abecedu, číslice a interpunkciu."],
      ["V texte vidíš namiesto č, š a ž zhluk čudných znakov. Čo sa stalo?", T("Å¡kola", "😵"), ["text je otvorený v zlom kódovaní", "súbor je zašifrovaný vírusom", "klávesnica je prepnutá na anglickú", "monitor má pokazené pixely"], "Pomôže otvoriť súbor so správnym kódovaním, dnes väčšinou UTF-8."],
      ["Čo určuje Unicode?", K([["🔤"], ["🈶"], ["😀"], ["U+", "?"]]), ["číslo pre každý znak sveta", "veľkosť písma na obrazovke", "jazyk operačného systému", "poradie kláves na klávesnici"], "Kódovanie UTF-8 potom určuje, ako sa to číslo zapíše do bajtov."],
      ["Koľko bajtov zaberie v UTF-8 slovo čaj?", T("čaj", "🍵"), ["4", "3", "6", "1"], "Písmeno č má 2 bajty, a aj j po jednom."],
      ["Čo zaberie v UTF-8 najviac bajtov?", K([["🔤"], ["🔤"], ["🔤"], ["?"]]), ["emoji 🙂", "písmeno A", "písmeno ž", "číslica 5"], "Emoji má 4 bajty, ž dva, A aj 5 po jednom."]
    ]),
    "2.2": H("2.1", "Digitalizácia obrazu", [
      ["Čo je vzorkovanie pri digitalizácii obrazu?", K([["🏞️", "skutočnosť"], ["➡️"], ["▦", "mriežka"]]), ["rozdelenie obrazu na pixely", "zaokrúhlenie farby pixelu", "zmenšenie veľkosti súboru", "vytlačenie obrázka na papier"], "Zaokrúhlenie farby na jednu z konečného počtu je kvantovanie."],
      ["Fotka má 4 000 × 3 000 px. Koľko má megapixelov?", T("4 000 × 3 000 px", "📷"), ["12", "7", "1,2", "120"], "4 000 · 3 000 = 12 000 000 pixelov, teda 12 MP."],
      ["Koľko farieb umožní farebná hĺbka 4 bity?", K([["🎨", "4 bity"], ["?"]], "-"), ["16", "4", "8", "256"], "2 na štvrtú = 16 farieb."],
      ["Koľko bajtov má nekomprimovaný obrázok 10 × 10 px s hĺbkou 24 bitov?", K([["🖼️", "10 × 10"], ["🎨", "24 bitov"]]), ["300 B", "2 400 B", "100 B", "240 B"], "100 pixelov · 24 bitov = 2 400 bitov, a to je 300 bajtov."],
      ["Aká farba vznikne spojením červeného a zeleného svetla?", K([["🔴"], ["➕"], ["🟢"], ["?"]]), ["žltá", "hnedá", "modrá", "čierna"], "V modeli RGB sa sčítava svetlo, nie farbivo."],
      ["Ako RLE zapíše pixely WWWWWB?", T("WWWWWB", "▦"), ["5W1B", "W5B1", "6WB", "5B1W"], "Zapíše počet a farbu každého súvislého úseku."],
      ["Ktorá kompresia zachová každý pixel presne?", K([["🖼️", "originál"], ["🗜️"], ["🖼️", "rovnaký"]]), ["bezstratová", "stratová", "každá", "žiadna"], "Bezstratovo komprimuje napríklad PNG, stratovo JPEG."]
    ]),
    "2.3": H("2.2", "Kódovanie farieb", [
      ["Aká farba je rgb(0, 0, 0)?", T("rgb(0, 0, 0)", "🎨"), ["čierna", "biela", "sivá", "priehľadná"], "Žiadne svetlo znamená čiernu. Biela je rgb(255, 255, 255)."],
      ["Aká farba je #808080?", T("#808080", "🎨"), ["sivá", "červená", "biela", "zelená"], "Všetky tri zložky sú rovnaké, preto vznikne odtieň sivej."],
      ["Prečo má tlačiareň okrem C, M a Y aj čiernu K?", K([["🟦", "C"], ["🟪", "M"], ["🟨", "Y"], ["⬛", "K"]]), ["zmes troch dá iba tmavohnedú", "čierna sa nedá miešať so žltou", "bez nej by papier zostal modrý", "čierny atrament je najdrahší"], "Samostatná čierna je sýta a šetrí farebné atramenty."],
      ["Čo určuje H v modeli HSL?", K([["🌈", "H"], ["💧", "S"], ["💡", "L"]]), ["odtieň farby", "sýtosť farby", "svetlosť farby", "priehľadnosť"], "Odtieň je uhol 0° až 360° na farebnom kruhu."],
      ["Koľko hodnôt môže mať jedna zložka v 24-bitovej farbe?", K([["🔴", "8 bitov"], ["🟢", "8 bitov"], ["🔵", "8 bitov"]]), ["256", "255", "100", "24"], "8 bitov dá 256 hodnôt, od 0 po 255."],
      ["Ktorý kód je čistá modrá?", K([["🎨"], ["🎨"], ["🎨"], ["🎨"]]), ["#0000FF", "#FF0000", "#00FF00", "#FFFF00"], "Poradie zložiek je červená, zelená, modrá."],
      ["Na čo slúži kanál alfa v 32-bitovej farbe?", K([["🔴"], ["🟢"], ["🔵"], ["❔", "alfa"]]), ["na priehľadnosť", "na jas monitora", "na tlač čiernej", "na kompresiu"], "Zvyšných 24 bitov patrí zložkám R, G, B."]
    ]),
    "2.4": H("2.3", "Grafické formáty", [
      ["Fotku z dovolenky vkladáš na web. Ktorý formát je najvhodnejší?", K([["🏖️", "fotka"], ["➡️"], ["🌐", "web"]]), ["JPEG", "BMP", "TIFF", "GIF"], "JPEG fotku výrazne zmenší a stratu detailov si takmer nevšimneš."],
      ["Logo má mať priehľadné pozadie. Ktorý formát ho nedokáže uložiť?", K([["🦊", "logo"], ["▦", "priehľadné"]]), ["JPEG", "PNG", "SVG", "WebP"], "JPEG priehľadnosť nemá, okolo loga by ostal biely obdĺžnik."],
      ["Čo sú artefakty v JPEG?", K([["🔠", "text"], ["🗜️", "JPEG"], ["😵‍💫"]], "-"), ["škvrny a štvorčeky po kompresii", "údaje o mieste a čase odfotenia", "vrstvy, z ktorých je fotka zložená", "body, ktoré ohýbajú krivku"], "Najviac ich vidno okolo ostrých hrán a písmen."],
      ["Prečo je BMP taký veľký?", T("obrazok.bmp", "🐘"), ["ukladá pixely bez kompresie", "obsahuje aj zvuk a titulky", "uloží každý obrázok dvakrát", "ukladá iba vektorové tvary"], "Jeho veľkosť závisí iba od rozlíšenia a farebnej hĺbky."],
      ["Ktorý obrázok sa bezstratovo skomprimuje najlepšie?", K([["🖼️"], ["🖼️"], ["🖼️"], ["🖼️"]]), ["jednofarebná ikona", "fotka lesa", "fotka mora", "sken starej maľby"], "Kompresia hľadá opakovania a jednofarebná plocha je samé opakovanie."],
      ["Obrázok má 5 MB, po uložení 500 kB. Koľkokrát je menší?", K([["🖼️", "5 MB"], ["➡️"], ["🖼️", "500 kB"]]), ["10-krát", "100-krát", "5-krát", "50-krát"], "5 MB = 5 000 kB a 5 000 : 500 = 10."],
      ["Ikona musí byť ostrá na hodinkách aj na billboarde. V čom ju uložíš?", K([["⌚", "malá"], ["🛣️", "obrovská"]]), ["SVG", "PNG", "GIF", "JPEG"], "SVG je vektorový, tvary sa vykreslia v každej veľkosti nanovo."]
    ]),
    "3.1": H("2.4", "Správa obrázkov", [
      ["Prečo dátum v názve píšeš ako 2026-08-15?", K([["📁", "2026-08-15"], ["📁", "2026-09-02"]]), ["priečinky sa zoradia podľa času", "Windows iný tvar nepovolí", "súbor potom zaberie menej miesta", "fotka získa lepšiu kvalitu"], "Abecedné radenie potom sedí s časovým."],
      ["Ktorý údaj z EXIF môže prezradiť, kde bývaš?", K([["📸", "fotka"], ["ℹ️", "EXIF"]], "-"), ["GPS poloha", "hodnota ISO", "rozlíšenie", "clona"], "Pred zdieľaním polohu odstráň alebo jej ukladanie vypni."],
      ["Fotky máš v notebooku a na USB kľúči v tej istej taške. Čo pravidlu 3-2-1 chýba?", K([["💻", "notebook"], ["💾", "USB"], ["🎒", "taška"]]), ["tretia kópia mimo domu", "druhý druh média", "originál fotiek", "heslo na USB kľúči"], "Taška sa môže stratiť aj s oboma kópiami."],
      ["Ktorý program je bezplatný editor s vrstvami?", K([["🎨", "úprava"], ["🆓", "zadarmo"], ["?"]], "-"), ["GIMP", "Photoshop", "IrfanView", "OneDrive"], "Photoshop je platený, IrfanView je najmä prehliadač a OneDrive úložisko."],
      ["100 fotiek JPEG zbalíš do ZIP. Čo získaš?", K([["📸", "100 fotiek"], ["🗜️", "ZIP"]], "-"), ["jeden súbor na poslanie", "polovičnú veľkosť", "lepšiu kvalitu fotiek", "fotky bez polohy GPS"], "JPEG je už skomprimovaný, ZIP ho takmer nezmenší."],
      ["Ako rýchlo premenuješ 200 súborov IMG_…jpg?", K([["📸", "IMG_5521"], ["➡️"], ["📸", "2026-07_001"]]), ["hromadným premenovaním", "zmenou prípony", "novým prehliadačom", "vysypaním Koša"], "Program doplní dátum aj poradové číslo sám."],
      ["Čím sa album líši od priečinka?", K([["📔", "album"], ["📁", "priečinok"]]), ["je to iba výber fotiek", "je to miesto na disku", "zaberie dvojnásobok miesta", "fotky v ňom sú menšie"], "Jedna fotka môže byť vo viacerých albumoch a na disku je iba raz."]
    ]),
    "3.2": H("3.1", "Vektorová grafika", [
      ["Čo je uložené vo vektorovom obrázku?", K([["📐", "vektor"], ["?"]], "-"), ["opis tvarov a ich vlastností", "farba každého pixelu", "fotka v zmenšenej podobe", "iba text bez farieb"], "Preto je súbor malý a pri zväčšení ostrý."],
      ["Na čo sa vektorová grafika nehodí?", K([["🗺️"], ["🔣"], ["🏷️"], ["❔"]]), ["na portrétnu fotografiu", "na firemné logo", "na mapu mesta", "na ikonu aplikácie"], "Fotka má priveľa odtieňov na to, aby sa opísala tvarmi."],
      ["Kde je v SVG bod [0, 0]?", K([["📐", "SVG"], ["📍", "[0, 0]"]], "-"), ["vľavo hore", "vľavo dole", "v strede", "vpravo hore"], "Súradnica y rastie smerom nadol, naopak ako v matematike."],
      ["Čo určuje atribút r v prvku circle?", T("circle cx cy r", "⭕"), ["polomer kruhu", "červenú farbu", "otočenie kruhu", "hrúbku obrysu"], "Stred kruhu určujú cx a cy, hrúbku obrysu stroke-width."],
      ["Čo robia riadiace body Bézierovej krivky?", K([["⚫", "začiatok"], ["🧲", "?"], ["🧲", "?"], ["⚫", "koniec"]]), ["ohýbajú krivku", "začínajú a končia krivku", "menia farbu krivky", "počítajú dĺžku krivky"], "Koncové body určujú, kde krivka začína a kde končí."],
      ["Ktorý atribút zmení farbu výplne?", T("?=\"orange\"", "🎨"), ["fill", "stroke", "width", "path"], "stroke je farba obrysu."],
      ["Čo urobí príkaz Z v prvku path?", T("M 10 80 L 50 10 L 90 80 Z", "📐"), ["uzavrie tvar", "zmaže tvar", "zväčší tvar", "presunie pero"], "Spojí posledný bod so začiatkom. M presunie pero a L nakreslí úsečku."]
    ]),
    "3.3": H("3.2", "DPI a PPI", [
      ["Obrázok má 600 px a tlačíš ho pri 300 DPI. Aký široký bude výtlačok?", K([["🖼️", "600 px"], ["🖨️", "300 DPI"]], "-"), ["5,08 cm", "2 cm", "0,5 cm", "18 cm"], "600 : 300 = 2 palce a 2 · 2,54 = 5,08 cm."],
      ["Aký je rozdiel medzi PPI a DPI?", K([["🖥️", "PPI"], ["🖨️", "DPI"]]), ["PPI je displej, DPI tlač", "PPI je tlač, DPI displej", "PPI je farba, DPI veľkosť", "nie je medzi nimi rozdiel"], "PPI sú pixely na palec, DPI body na palec."],
      ["Prečo je malý obrázok z webu na plagáte kockatý?", K([["🖼️", "300 px"], ["➡️"], ["🪧", "plagát"]]), ["má na danú veľkosť málo pixelov", "tlačiareň nemá dosť atramentu", "web používa iné farby ako tlač", "papier je príliš hladký"], "Každý pixel sa vytlačí ako veľký štvorček."],
      ["Prepíšeš v programe 72 DPI na 300 DPI. Čo sa stane s pixelmi?", T("72 → 300 DPI", "🔧"), ["ich počet sa nezmení", "pribudne ich štyrikrát viac", "ich počet klesne", "zmenia farbu"], "Zmení sa iba veľkosť výtlačku, detaily nepribudnú."],
      ["Aké DPI zvolíš na sken textu, ktorý chceš upravovať vo Worde?", K([["📄", "papier"], ["🔤", "OCR"], ["📝", "Word"]], "-"), ["300", "72", "2 400", "30"], "300 DPI stačí na rozpoznanie písmen. 2 400 je pre negatívy."],
      ["Sken pri 600 DPI má oproti 300 DPI…", K([["▦", "300"], ["▦", "600"]]), ["4-krát viac pixelov", "2-krát viac pixelov", "8-krát viac pixelov", "rovnako pixelov"], "Dvojnásobok je na šírku aj na výšku: 2 · 2 = 4."],
      ["Prečo na mobile nevidíš jednotlivé pixely, na veľkom televízore zblízka áno?", K([["📱", "mobil"], ["📺", "televízor"]]), ["mobil má vyššie PPI", "mobil má nižšie PPI", "mobil nemá pixely", "televízor má viac farieb"], "Pixely mobilu sú oveľa hustejšie vedľa seba."]
    ]),
    "3.4": H("3.3", "Princíp animácie", [
      ["Prečo rýchlo sa striedajúce snímky vnímame ako pohyb?", K([["🖼️"], ["🖼️"], ["🖼️"], ["🧠"]], "-"), ["mozog ich spojí do celku", "snímky sa naozaj hýbu", "oko vidí iba každú druhú", "monitor ich rozmaže"], "Oko si obraz krátko pamätá a podobné snímky splynú."],
      ["Koľko snímok má 8-sekundová animácia pri 12 fps?", K([["⏱️", "8 s"], ["🎞️", "12 fps"]]), ["96", "20", "4", "108"], "8 · 12 = 96 snímok."],
      ["Kto vytvorí medzisnímky medzi dvoma kľúčovými snímkami?", K([["🔑", "začiatok"], ["?"], ["🔑", "koniec"]], "-"), ["počítač, dopočíta ich", "animátor, nakreslí ich", "divák, domyslí si ich", "kamera, odfotí ich"], "Hovorí sa tomu interpolácia, po anglicky tweening."],
      ["Loptička na konci pohybu plynulo spomalí. Ako sa volá toto nastavenie?", K([["⚽", "rýchlo"], ["➡️"], ["⚽", "pomaly"]]), ["easing", "onion skin", "rendering", "motion capture"], "Easing určuje priebeh rýchlosti medzi kľúčovými snímkami."],
      ["Ako nasníma štúdio pohyb herca pre digitálnu postavu?", K([["🕺", "herec"], ["📹", "kamery"], ["🤖", "postava"]], "-"), ["cez motion capture", "cez cibuľový pohľad", "cez animovaný GIF", "cez listovaciu knižku"], "Kamery sledujú značky na tele herca."],
      ["GIF má 20 snímok a každá trvá 100 ms. Ako dlho trvá jedno prehratie?", K([["🎞️", "20 snímok"], ["⏱️", "100 ms"]]), ["2 s", "20 s", "0,2 s", "5 s"], "20 · 100 ms = 2 000 ms = 2 s."],
      ["Animácia vyzerá trhane. Čo pomôže?", K([["😵", "trhaný pohyb"], ["?"]], "-"), ["viac snímok za sekundu", "menej farieb v obrázku", "väčší posun medzi snímkami", "kratší názov súboru"], "Menšie rozdiely medzi snímkami a vyššie fps pohyb vyhladia."]
    ]),
    "4.1": H("3.4", "Banner a logo", [
      ["Prečo má logo fungovať aj čiernobielo?", K([["🎨", "farebné"], ["⬛", "čiernobiele"]]), ["môže byť na pečiatke či kópii", "čiernobiele logá sú zo zákona", "farby sa na webe nezobrazia", "zmenší sa tým počet písmen"], "Dobré logo rozoznáš podľa tvaru, nielen podľa farby."],
      ["Čo je CTA na banneri?", K([["🖼️", "banner"], ["👆", "CTA"]], "-"), ["tlačidlo s výzvou", "názov firmy", "rozmer bannera", "pozadie bannera"], "Call to action, napríklad Kúp lístok."],
      ["Banner videlo 2 000 ľudí a 40 naň kliklo. Aké je CTR?", K([["👀", "2 000"], ["👆", "40"]]), ["2 %", "20 %", "0,5 %", "40 %"], "40 : 2 000 · 100 = 2 %."],
      ["Čo znamená 10 v pravidle 60-30-10?", T("60 - 30 - 10", "🎨"), ["podiel zvýrazňujúcej farby", "podiel hlavnej farby", "počet použitých farieb", "veľkosť písma nadpisu"], "Zvýrazňujúcou farbou býva napríklad tlačidlo."],
      ["Ktorý kontrast textu a pozadia je pre bežný text dostatočný?", K([["🔤", "text"], ["⬜", "pozadie"]]), ["7 : 1", "2 : 1", "1 : 1", "3 : 1"], "Podľa WCAG treba pri bežnom texte aspoň 4,5 : 1."],
      ["Prečo dôležitý údaj neodlíšiš iba červenou a zelenou?", K([["🔴"], ["🟢"], ["👁️", "?"]]), ["niektorí ľudia ich nerozlíšia", "monitor ich nevie zobraziť", "sú to najdrahšie farby", "v tlači obe zmiznú"], "Je to častá porucha farbocitu. Pomôže ikona alebo text."],
      ["Čo robí A/B test bannera?", K([["🅰️", "verzia 1"], ["🅱️", "verzia 2"]]), ["porovná dve verzie", "skontroluje pravopis", "zmenší súbor na polovicu", "preloží text do angličtiny"], "Ponechá sa tá, na ktorú ľudia klikajú viac."]
    ]),
    "4.2": H("4.1", "Digitalizácia zvuku", [
      ["Čo určuje výšku tónu?", K([["🎵", "nízky"], ["🎵", "vysoký"]]), ["frekvencia", "amplitúda", "bitová hĺbka", "počet kanálov"], "Amplitúda určuje hlasitosť."],
      ["Najvyššia frekvencia v nahrávke je 10 kHz. Akú vzorkovaciu frekvenciu treba aspoň?", K([["〰️", "10 kHz"], ["📏", "?"]], "-"), ["20 kHz", "10 kHz", "5 kHz", "100 kHz"], "Podľa Nyquistovej–Shannonovej vety aspoň dvojnásobok."],
      ["Čo sa deje pri kvantovaní vzorky?", K([["📏", "3,27"], ["➡️"], ["🔢", "3"]]), ["zaokrúhli sa na pevnú úroveň", "zmeria sa čas jej vzniku", "prehrá sa cez reproduktor", "vymaže sa z nahrávky"], "Chyba zaokrúhlenia sa prejaví ako kvantizačný šum."],
      ["Akú súčiastku potrebuješ medzi mikrofónom a diskom?", K([["🎤", "mikrofón"], ["?"], ["💽", "disk"]], "-"), ["A/D prevodník", "D/A prevodník", "reproduktor", "ekvalizér"], "Mení analógový signál na čísla. D/A robí opak pri prehrávaní."],
      ["Zmeníš nahrávku zo sterea na mono. Čo sa stane s veľkosťou WAV?", K([["🔈🔈", "stereo"], ["➡️"], ["🔈", "mono"]]), ["klesne na polovicu", "zdvojnásobí sa", "nezmení sa", "klesne na štvrtinu"], "Namiesto dvoch kanálov sa ukladá jeden."],
      ["Koľko úrovní má 16-bitová vzorka?", T("16 bitov", "🎚️"), ["65 536", "256", "16", "32"], "2 na šestnástu = 65 536 úrovní."],
      ["Prečo telefónu stačí vzorkovanie 8 kHz?", K([["📞", "telefón"], ["🗣️", "reč"]], "-"), ["reč má hlavné frekvencie do 3,4 kHz", "telefón prenáša iba hudbu", "ucho nepočuje viac ako 8 kHz", "mobil má iba jeden reproduktor"], "8 kHz zachytí frekvencie do 4 kHz, a to na zrozumiteľnosť stačí."]
    ]),
    "5.1": H("4.2", "Spracovanie zvuku", [
      ["Čo je DAW?", K([["🎹"], ["🥁"], ["🎤"], ["💻", "DAW"]]), ["program na skladanie hudby", "formát zvukového súboru", "druh mikrofónu do štúdia", "jednotka hlasitosti zvuku"], "Príkladom je GarageBand, BandLab alebo FL Studio."],
      ["Ktorý formát zmenší nahrávku a pritom nestratí nič?", K([["🎵", "WAV"], ["🗜️"], ["🎵", "?"]]), ["FLAC", "MP3", "AAC", "OGG"], "FLAC je bezstratový, ostatné tri časť zvuku zahodia."],
      ["Po zosilnení má vlna ploché vrcholy a zvuk praská. Čo to je?", K([["🔊", "zosilnenie"], ["▬", "ploché vrcholy"]], "-"), ["clipping", "fade out", "normalizácia", "dozvuk"], "Vrcholy sa orezali, lebo prekročili maximum."],
      ["Nahrávka má stály šum z ventilátora. Ktorý efekt pomôže?", K([["🌀", "šum"], ["🎙️", "hlas"], ["?"]], "-"), ["redukcia šumu", "ozvena", "zmena tempa", "fade in"], "Program sa šum najprv naučí z tichého miesta a potom ho odčíta."],
      ["Hudba má slabé basy. Čo použiješ?", K([["🎵", "hudba"], ["🔉", "slabé basy"], ["?"]], "-"), ["ekvalizér", "normalizáciu", "strih", "kompresor"], "Ekvalizér mení hlasitosť jednotlivých pásiem frekvencií."],
      ["MP3 má bitrate 128 kbit/s. Koľko zaberie 10 sekúnd?", K([["🎵", "128 kbit/s"], ["⏱️", "10 s"]]), ["160 kB", "1 280 kB", "128 kB", "16 kB"], "128 · 10 = 1 280 kbit a 1 280 : 8 = 160 kB."],
      ["Ako MP3 zmenší súbor bez toho, aby si si to všimol?", K([["👂", "ucho"], ["🗜️", "MP3"]], "-"), ["vynechá takmer nepočuteľné zvuky", "prehráva skladbu o niečo rýchlejšie", "ukladá iba spev a hudbu vynechá", "zníži hlasitosť celej nahrávky"], "Využíva psychoakustiku, teda vlastnosti ľudského sluchu."]
    ]),
    "5.2": H("5.1", "Digitálne video", [
      ["Aké rozlíšenie má Full HD?", K([["🖥️", "Full HD"], ["?"]], "-"), ["1920 × 1080", "1280 × 720", "3840 × 2160", "1080 × 720"], "1280 × 720 je HD a 3840 × 2160 je 4K."],
      ["Čím sa líši I-snímka od P-snímky?", K([["🎞️", "I"], ["🎞️", "P"], ["🎞️", "P"]], "-"), ["je uložená celá", "obsahuje iba zmeny", "nemá žiadny zvuk", "je čiernobiela"], "P-snímka ukladá iba rozdiely oproti predchádzajúcim snímkam."],
      ["Ktoré video sa pri rovnakej kvalite skomprimuje najviac?", K([["🎬"], ["🎬"], ["🎬"], ["🎬"]]), ["rozhovor pred bielou stenou", "zápas v hokeji", "jazda na horskej dráhe", "ohňostroj nad mestom"], "V pokojnom zábere sa medzi snímkami mení iba málo."],
      ["Čo je MKV?", T("film.mkv", "🎬"), ["kontajner na stopy", "kodek na kompresiu", "rozlíšenie videa", "strihový program"], "Kontajner je obal na obraz, zvuk a titulky. Kodek je napríklad H.264."],
      ["Video má dátový tok 16 Mbit/s. Koľko zaberie minúta?", K([["🎬", "16 Mbit/s"], ["⏱️", "60 s"]]), ["120 MB", "960 MB", "16 MB", "2 MB"], "16 · 60 : 8 = 120 MB."],
      ["Prečo sa video takmer nikdy neukladá bez kompresie?", K([["🎬", "bez kompresie"], ["🐘"]], "-"), ["zabralo by obrovské miesto", "nemalo by žiadne farby", "nedalo by sa prehrať so zvukom", "bolo by veľmi pomalé"], "Full HD pri 25 fps má bez kompresie asi 155 MB za sekundu."],
      ["Ktorá kombinácia sa prehrá takmer na každom zariadení?", K([["📱"], ["💻"], ["📺"]]), ["MP4 s H.264", "MKV s AV1", "WebM s VP9", "MOV bez kompresie"], "Novšie kodeky sú úspornejšie, ale staršie zariadenia ich nepoznajú."]
    ]),
    "6.1": H("5.2", "Strih videa", [
      ["Čo obsahuje projekt strihového programu?", K([["🎛️", "projekt"], ["?"]], "-"), ["odkazy na zábery a úpravy", "hotové video pripravené na web", "kópiu všetkých záberov v 4K", "iba názov a dátum videa"], "Preto po presunutí záberov program nevie, kde ich nájsť."],
      ["Čo robí orezanie (trim)?", K([["✂️"], ["🎞️", "záber"], ["✂️"]], "-"), ["skráti začiatok alebo koniec", "zmení pomer strán obrazu", "spojí dva zábery prechodom", "odstráni zvuk zo záberu"], "Pôvodný súbor ostane celý."],
      ["Ktorý program je pokročilý a pritom zadarmo?", K([["🎬", "strih"], ["🆓", "zadarmo"], ["?"]], "-"), ["DaVinci Resolve", "Premiere Pro", "Final Cut Pro", "Filmora"], "Zadarmo je aj Shotcut, ostatné tri sú platené."],
      ["Čo je export (render)?", K([["🎛️", "projekt"], ["⚙️"], ["🎬", "?"]]), ["výpočet výsledného videa", "nahratie záberov z mobilu", "uloženie projektu do cloudu", "vymazanie nepoužitých záberov"], "Robí sa až na konci, keď je strih hotový."],
      ["Moderátor hovorí a hudba ho prehlušuje. Čo urobíš?", K([["🗣️", "slovo"], ["🎵", "hudba"]]), ["hudbu pod slovom stíšim", "moderátora stíšim", "pridám ešte jednu skladbu", "vypnem titulky"], "Na konci hudbu plynulo stlm (fade out)."],
      ["Odkiaľ zoberieš hudbu do videa na YouTube?", K([["🎵", "?"], ["▶️", "YouTube"]], "-"), ["z knižnice bez poplatkov", "z obľúbeného albumu", "z filmu, ktorý mám kúpený", "z videa iného tvorcu"], "Kúpa skladby ti nedáva právo zverejniť ju vo videu."],
      ["Video trvá 80 s a má dátový tok 10 Mbit/s. Aký bude veľký súbor?", K([["⏱️", "80 s"], ["📶", "10 Mbit/s"]]), ["100 MB", "800 MB", "80 MB", "8 MB"], "10 · 80 : 8 = 100 MB."]
    ]),
    "6.2": H("6.1", "Členenie dokumentu", [
      ["Čo je štýl vo Worde?", K([["🅰️", "Nadpis 1"], ["🅰️", "Normálny"]]), ["pomenované formátovanie", "druh písma v tlačiarni", "farba okna programu", "spôsob uloženia súboru"], "Jedným klikom použiješ písmo, veľkosť, farbu aj medzery."],
      ["Chceš všetkým nadpisom kapitol zmeniť farbu naraz. Ako?", K([["🔵"], ["🔵"], ["🔵"], ["➡️🟢"]]), ["upravím štýl Nadpis 1", "označím a prefarbím každý", "zmením farbu papiera", "zmením štýl Normálny"], "Zmena štýlu sa prejaví všade, kde je použitý."],
      ["Ktorá skratka začne novú stranu?", K([["📄"], ["⌨️", "?"], ["📄"]], "-"), ["Ctrl + Enter", "Shift + Enter", "Ctrl + N", "Alt + Tab"], "Vloží zalomenie strany. Shift + Enter je iba nový riadok."],
      ["Prečo nezačínaš kapitolu na novej strane viacerými Entermi?", K([["↵"], ["↵"], ["↵"], ["↵"]]), ["po úprave textu sa všetko posunie", "Word povolí najviac päť Enterov", "prázdne riadky sa vytlačia sivo", "súbor sa potom nedá uložiť"], "Zalomenie strany drží, nech pred ním pribudne koľkokoľvek textu."],
      ["Akým štýlom označíš nadpis 3.2 Metódy?", T("3.2 Metódy", "📄"), ["Nadpis 2", "Nadpis 3", "Nadpis 1", "Normálny"], "Dve čísla znamenajú druhú úroveň, teda podkapitolu."],
      ["Kde vidíš osnovu dokumentu a môžeš na ňu klikať?", K([["📄", "dokument"], ["🧭", "?"]], "-"), ["v navigačnej table", "v stavovom riadku", "v okne Tlač", "v schránke"], "Ukáže všetky nadpisy so štýlmi."],
      ["Čo patrí na koniec odbornej práce?", K([["📖", "úvod"], ["📖", "jadro"], ["📖", "záver"], ["?"]], "-"), ["literatúra a prílohy", "titulná strana", "obsah s kapitolami", "úvod do témy"], "Titulná strana, obsah a úvod sú na začiatku."]
    ]),
    "6.3": H("6.2", "Poznámky a komentáre", [
      ["Kde sa zobrazí text poznámky pod čiarou?", K([["📄", "text¹"], ["⬇️", "?"]], "-"), ["dole na tej istej strane", "na konci celého dokumentu", "na pravom okraji strany", "v názve uloženého súboru"], "Na konci dokumentu je vysvetlivka, na okraji komentár."],
      ["Odstránil si číslo poznámky v texte. Čo sa stane?", K([["¹", "zmazané"], ["📄", "?"]], "-"), ["zmizne aj text poznámky", "text poznámky zostane sám", "Word vypíše chybu", "zmizne celý odsek"], "Ostatné poznámky sa samé prečíslujú."],
      ["Učiteľ chce pripísať radu, ale nezasiahnuť do tvojho textu. Čo použije?", K([["👩‍🏫", "učiteľ"], ["💬", "?"], ["📄", "text"]], "-"), ["komentár", "nadpis", "citáciu", "nový odsek"], "Komentár je na okraji a dá sa naň odpovedať."],
      ["Pri sledovaní zmien vidíš prečiarknuté slovo. Čo to znamená?", T("Dnes je p̶e̶k̶n̶ý̶ krásny deň.", "✏️"), ["niekto ho navrhuje zmazať", "je napísané s chybou", "niekto ho práve vložil", "je to názov zdroja"], "Vložený text je podčiarknutý. Zmenu prijmeš alebo odmietneš."],
      ["Čo je prvé v citácii knihy?", T("? Názov. Vydanie. Miesto: Vydavateľ, rok.", "📚"), ["priezvisko autora", "rok, keď kniha vyšla", "počet strán knihy", "cena knihy"], "Priezvisko sa píše veľkými písmenami, za ním meno."],
      ["Do práce si skopíroval odsek a neuviedol zdroj. Čo si urobil?", K([["🌐", "web"], ["📋"], ["📄", "práca"]], "-"), ["plagiát", "citáciu", "revíziu", "vysvetlivku"], "Cudzí text treba odlíšiť a uviesť jeho zdroj."],
      ["Na ktorej karte Wordu vložíš poznámku pod čiarou?", K([["🗂️", "karta"], ["¹", "poznámka"]], "-"), ["Referencie", "Vložiť", "Revízia", "Rozloženie"], "Na tejto karte je aj obsah, citácie a popis obrázka."]
    ]),
    "6.4": H("6.3", "Objekty v dokumente", [
      ["Vložil si obrázok a správa sa ako jedno veľké písmeno. Aké má zalomenie?", K([["🔤"], ["🖼️"], ["🔤"]]), ["v súlade s textom", "štvorcové zalomenie", "za textom", "pred textom"], "Je to predvolené nastavenie po vložení."],
      ["Potrebuješ zobraziť vedenie školy: riaditeľ, zástupcovia, učitelia. Čo vložíš?", K([["👤"], ["👥"], ["👥👥"]], "-"), ["SmartArt", "rovnicu", "graf", "symbol"], "SmartArt má hotové schémy na hierarchiu aj postup."],
      ["Načo je obrázku alternatívny text?", K([["🖼️", "obrázok"], ["🗣️", "čítačka"]], "-"), ["opíše ho nevidiacemu", "vytlačí sa pod obrázkom", "zmenší veľkosť súboru", "uzamkne pomer strán"], "Prečíta ho čítačka obrazovky."],
      ["Obrázok má 8 × 6 cm. Zmenšíš šírku na 4 cm so zamknutým pomerom. Aká bude výška?", K([["🖼️", "8 × 6"], ["➡️"], ["🖼️", "4 × ?"]]), ["3 cm", "6 cm", "2 cm", "4 cm"], "Šírka klesla na polovicu, preto aj výška."],
      ["Pred obrázok 1 si vložil nový. Čísla popisov nesedia. Čo stlačíš?", K([["🖼️", "Obrázok 1"], ["🖼️", "Obrázok 1?"]]), ["F9", "F1", "F5", "Esc"], "Označ text a F9 aktualizuje polia vrátane popisov."],
      ["Dokument s fotkami má 80 MB a nedá sa poslať. Čo pomôže?", K([["📄", "80 MB"], ["📧", "❌"]], "-"), ["Komprimovať obrázky", "zmenšiť písmo", "zmazať komentáre", "pridať zalomenie strany"], "Funkcia zníži rozlíšenie fotiek na to, čo dokument potrebuje."],
      ["Čo ukazuje kotva pri obrázku?", K([["⚓", "kotva"], ["🖼️", "obrázok"]], "-"), ["ku ktorému odseku patrí", "že sa nedá zmazať", "kde sa končí strana", "že má popis"], "Keď sa odsek presunie, obrázok ide s ním."]
    ]),
    "7.1": H("6.4", "Generovanie obsahu", [
      ["Z čoho Word vytvorí automatický obsah?", K([["📄", "dokument"], ["➡️"], ["📑", "obsah"]]), ["z nadpisov so štýlmi", "z tučného textu", "z názvov obrázkov", "z prvých viet odsekov"], "Tučný text bez štýlu nadpisu sa do obsahu nedostane."],
      ["Pridal si dve strany a čísla v obsahu nesedia. Čo urobíš?", K([["📑", "obsah"], ["❌", "čísla strán"]], "-"), ["aktualizujem ho", "prepíšem čísla ručne", "zmažem nové strany", "vypnem číslovanie"], "Klikni na Aktualizovať tabuľku alebo stlač F9."],
      ["Kapitola v obsahu chýba. Aká je najčastejšia príčina?", K([["📑", "obsah"], ["❔", "chýba"]], "-"), ["nemá štýl nadpisu", "je príliš krátka", "nemá obrázok", "začína na novej strane"], "Prirad jej štýl a obsah aktualizuj."],
      ["Titulná strana nemá mať číslo. Čo zapneš?", K([["📕", "titulná"], ["📄", "2"], ["📄", "3"]]), ["Iná prvá strana", "Orientácia na šírku", "Vodiace znaky", "Sledovať zmeny"], "Titulná strana sa počíta, ale číslo na nej nevidno."],
      ["Ako sa dostaneš z obsahu rovno na kapitolu?", K([["📑", "obsah"], ["🖱️", "?"], ["📄", "kapitola"]], "-"), ["Ctrl a kliknutie", "Alt a kliknutie", "dvojklik na pätu", "Shift a Delete"], "Položky obsahu fungujú ako odkazy."],
      ["Ako sa volajú bodky medzi názvom kapitoly a číslom strany?", T("Úvod ............ 3", "📑"), ["vodiace znaky", "zalomenie strany", "odrážky", "tabulátory"], "Vedú oko od názvu k číslu strany."],
      ["V obsahu chceš iba hlavné kapitoly bez podkapitol. Čo zmeníš?", K([["📑", "1"], ["📑", "1.1"], ["📑", "1.1.1"]]), ["počet úrovní", "veľkosť písma", "okraje strany", "číslo strany"], "Nastavíš to vo Vlastnom obsahu."]
    ]),
    "7.2": H("7.1", "Prostredie Excelu", [
      ["V bunke vidíš 12, v riadku vzorcov =A1*3. Čo je v bunke uložené?", K([["🔢", "12"], ["🧮", "=A1*3"]]), ["vzorec", "číslo 12", "text", "dátum"], "Bunka zobrazuje výsledok, riadok vzorcov skutočný obsah."],
      ["Koľko buniek má oblasť B2:D5?", T("B2:D5", "▦"), ["12", "9", "6", "8"], "3 stĺpce (B, C, D) krát 4 riadky (2 až 5)."],
      ["V bunke svieti ####. Čo urobíš?", T("####", "😕"), ["rozšírim stĺpec", "zmením vzorec", "zmažem bunku", "reštartujem Excel"], "Číslo je v poriadku, iba sa nezmestí."],
      ["Napísal si 0905123456 a nula zmizla. Ako ju zachováš?", K([["📞", "0905…"], ["➡️"], ["🔢", "905…"]]), ["uložím číslo ako text", "napíšem dve nuly", "zväčším písmo", "použijem funkciu SUM"], "Stačí začať apostrofom. S telefónnym číslom sa aj tak nepočíta."],
      ["Číslo 0.75 s bodkou sa v bunke zarovnalo doľava. Čo to naznačuje?", T("0.75", "⬅️"), ["Excel ho berie ako text", "bunka je uzamknutá", "je to výsledok vzorca", "číslo je záporné"], "V slovenskom Exceli píš desatinnú čiarku: 0,75."],
      ["Čo je hárok?", K([["📗", "zošit"], ["📄", "Hárok1"], ["📄", "Hárok2"]]), ["jedna strana tabuľky v zošite", "celý súbor s príponou xlsx", "jeden riadok tabuľky", "tlačidlo na paneli kariet"], "Zošit môže mať viac hárkov, prepínaš ich dole."],
      ["Čo ukazuje pole názvov?", K([["▦", "bunka"], ["🏷️", "pole názvov"]], "-"), ["adresu vybranej bunky", "názov uloženého súboru", "meno autora tabuľky", "názov použitej funkcie"], "Je vľavo od riadka vzorcov."]
    ]),
    "7.3": H("7.2", "Odkazy na bunky", [
      ["Vzorec =B2*$F$1 skopíruješ o riadok nižšie. Čo vznikne?", K([["🧮", "=B2*$F$1"], ["⬇️"], ["?"]]), ["=B3*$F$1", "=B3*$F$2", "=B2*$F$1", "=C2*$F$1"], "Relatívny odkaz B2 sa posunie, absolútny $F$1 nie."],
      ["Kedy použiješ absolútny odkaz?", K([["💶", "ceny"], ["🏷️", "jedna zľava"]]), ["keď všetky riadky čítajú tú istú bunku", "keď má každý riadok inú hodnotu", "keď chceš vzorec iba raz použiť", "keď je v bunke text namiesto čísla"], "Príkladom je jedna zľava alebo kurz pre celú tabuľku."],
      ["Ktorým klávesom pridáš do odkazu znaky $?", K([["🧮", "B2"], ["⌨️", "?"], ["🧮", "$B$2"]], "-"), ["F4", "F2", "F9", "F5"], "Opakovaným stláčaním prepínaš všetky štyri druhy odkazu."],
      ["Ktorý odkaz berie hodnotu z hárka Sklad?", K([["📄", "Sklad"], ["➡️"], ["📄", "Súhrn"]]), ["=Sklad!A5", "=Sklad:A5", "=[Sklad]A5", "=$Sklad$A5"], "Názov hárka a adresu oddeľuje výkričník."],
      ["Čo znamenajú hranaté zátvorky v odkaze?", T("=[Ceny.xlsx]Hárok1!B2", "🧮"), ["údaj je v inom zošite", "údaj je v inom stĺpci", "bunka je uzamknutá", "vzorec má chybu"], "V zátvorkách je názov súboru."],
      ["V bunke sa objavilo #ODKAZ!. Čo sa pravdepodobne stalo?", T("#ODKAZ!", "⚠️"), ["zmazal sa odkazovaný hárok", "stĺpec je príliš úzky", "v bunke je text", "delil si nulou"], "Vzorec už nemá odkiaľ čítať hodnotu."],
      ["Čo je pri kopírovaní odkazu G$1 uzamknuté?", T("G$1", "🔒"), ["riadok 1", "stĺpec G", "riadok aj stĺpec", "nič"], "Znak $ uzamkne to, čo stojí za ním."]
    ]),
    "7.4": H("7.3", "Funkcie a graf", [
      ["Čo vráti =IF(A1>10;\"áno\";\"nie\"), keď je v A1 číslo 10?", T("A1 = 10", "🧮"), ["nie", "áno", "10", "chybu"], "Desať nie je väčšie ako desať, podmienka neplatí."],
      ["Čím oddeľuješ argumenty funkcie?", T("=IF( ? ? ? )", "🧮"), ["bodkočiarkou", "dvojbodkou", "medzerou", "lomkou"], "Dvojbodka vyjadruje oblasť, napríklad B2:B9."],
      ["Priemer z buniek 4, prázdna, 8 je podľa AVERAGE…", K([["4️⃣"], ["⬜", "prázdna"], ["8️⃣"]]), ["6", "4", "12", "chyba"], "Prázdnu bunku vynechá: (4 + 8) : 2 = 6."],
      ["Chceš ukázať, ako sa menila cena benzínu za rok. Ktorý graf?", K([["⛽", "cena"], ["📅", "12 mesiacov"]]), ["čiarový", "koláčový", "pruhový", "bodový XY"], "Vývoj v čase najlepšie ukáže čiara."],
      ["Ktorý zápis má chybu?", K([["🧮"], ["🧮"], ["🧮"], ["🧮"]]), ["=IF(B2>5;áno;nie)", "=SUM(B2:B5)", "=MAX(B2:B5)", "=AVERAGE(B2:B5)"], "Text vo vzorci musí byť v úvodzovkách."],
      ["Akým znakom zapíšeš v podmienke nerovná sa?", T("A1 ? 0", "🧮"), ["&lt;&gt;", "!=", "≠", "=/="], "Excel používa dvojicu znakov menší a väčší."],
      ["Kedy je vhodný koláčový graf?", K([["🥧", "?"]]), ["pri častiach jedného celku", "pri vývoji počas roka", "pri závislosti dvoch veličín", "pri 30 kategóriách naraz"], "Spolu dávajú 100 % a dielov má byť iba niekoľko."]
    ]),
    "8.1": H("7.4", "Formátovanie, triedenie, filter", [
      ["Chceš, aby sa známky 5 samy zafarbili na červeno. Čo použiješ?", K([["5️⃣"], ["➡️"], ["🟥"]]), ["podmienené formátovanie", "filter", "triedenie zostupne", "zlúčenie buniek"], "Keď sa známka zmení, zmení sa aj farba."],
      ["Čo urobí filter s riadkami, ktoré nevyhovujú?", K([["📋", "20 riadkov"], ["🔽", "filter"], ["📋", "6 riadkov"]], "-"), ["dočasne ich skryje", "natrvalo ich vymaže", "presunie ich nakoniec", "zafarbí ich na sivo"], "Po zrušení filtra sa všetky vrátia."],
      ["Ako zoradíš výsledky, aby bol najlepší s najviac bodmi hore?", K([["🥇", "98"], ["🥈", "91"], ["🥉", "85"]]), ["zostupne", "vzostupne", "podľa farby", "podľa abecedy"], "Zostupne znamená od najväčšieho po najmenšie."],
      ["Ktoré priezvisko bude v slovenskej abecede posledné?", K([["👤"], ["👤"], ["👤"], ["👤"]]), ["Chovanec", "Cibula", "Horák", "Hudák"], "Ch je samostatné písmeno a nasleduje až po h."],
      ["Prečo pri triedení neoznačíš iba stĺpec s menami?", K([["👤", "mená"], ["🔢", "body"]]), ["mená by sa odtrhli od bodov", "Excel by zmazal ostatné stĺpce", "triedenie by trvalo pridlho", "mená by sa zmenili na čísla"], "Klikni do tabuľky, vtedy sa presunú celé riadky."],
      ["Filter má Trieda = 1.A a Body väčšie ako 80. Koho uvidíš?", K([["🔽", "1.A"], ["🔽", "> 80"]]), ["žiakov 1.A s viac ako 80 bodmi", "všetkých žiakov 1.A", "všetkých s viac ako 80 bodmi", "žiakov 1.A alebo nad 80 bodov"], "Filtre na viacerých stĺpcoch musia platiť naraz."],
      ["Čo robia údajové pruhy?", K([["▇▇▇", "90"], ["▇▇", "60"], ["▇", "30"]]), ["ukážu veľkosť čísla dĺžkou", "oddelia riadky tabuľky", "vypočítajú priemer stĺpca", "zobrazia skryté bunky"], "Patria k podmienenému formátovaniu."]
    ]),
    "9.1": H("8.1", "Hromadná korešpondencia", [
      ["Kedy sa oplatí hromadná korešpondencia?", K([["📄", "1 text"], ["👥", "120 ľudí"]], "-"), ["rovnaký list pre veľa ľudí", "jeden list pre riaditeľa", "dlhá seminárna práca", "tabuľka s výpočtami"], "Mení sa iba meno, adresa či iný údaj."],
      ["Čo je zdroj údajov?", K([["📊", "?"], ["➡️"], ["📄", "listy"]]), ["tabuľka s príjemcami", "text pozvánky", "hotové vytlačené listy", "šablóna obálky"], "Najčastejšie je to hárok v Exceli."],
      ["Tabuľka má riadok s názvami stĺpcov a 25 ďalších riadkov. Koľko listov vznikne?", K([["🏷️", "1 riadok"], ["👥", "25 riadkov"]]), ["25", "26", "1", "24"], "Prvý riadok sú názvy polí, nie príjemca."],
      ["Čo sa vytlačí na mieste «Mesto»?", T("«Mesto»", "📄"), ["mesto daného príjemcu", "slovo Mesto v úvodzovkách", "mesto odosielateľa", "zoznam všetkých miest"], "Je to zlučovacie pole, dopĺňa sa z tabuľky."],
      ["Chlapcom má byť Milý, dievčatám Milá. Čo použiješ?", K([["👦", "Milý"], ["👧", "Milá"]]), ["pravidlo Ak…Potom…Inak", "dva rôzne dokumenty", "funkciu SUM", "podmienené formátovanie"], "Rozhodne podľa stĺpca, v ktorom je pohlavie."],
      ["Čo urobíš tesne pred zlúčením?", K([["📄", "list"], ["👁️", "?"], ["🖨️", "zlúčiť"]], "-"), ["pozriem Ukážku výsledkov", "vymažem tabuľku", "zmením príponu súboru", "vypnem zlučovacie polia"], "Chybu lepšie nájdeš v ukážke ako na 120 papieroch."],
      ["Na obálky treba veľa malých nálepiek s adresami. Aký typ zvolíš?", K([["🏷️"], ["🏷️"], ["🏷️"], ["🏷️"]]), ["štítky", "listy", "adresár", "e-maily"], "Na jeden hárok sa zmestí veľa adries."]
    ]),
    "9.2": H("9.1", "Kriminalita a malvér", [
      ["Čím sa červ líši od vírusu?", K([["🪱", "červ"], ["🦠", "vírus"]]), ["šíri sa sám cez sieť", "potrebuje hostiteľský program", "nikdy neškodí", "napáda iba mobily"], "Vírus sa pripojí k programu a čaká, kým ho spustíš."],
      ["Čo zaznamenáva keylogger?", K([["⌨️", "klávesnica"], ["🕵️", "keylogger"]], "-"), ["čo píšeš na klávesnici", "kde sa pohybuješ po meste", "koľko máš uložených fotiek", "aký máš jas obrazovky"], "Útočník tak získa heslá aj správy."],
      ["Čo je cieľom útoku DDoS?", K([["💻"], ["💻"], ["💻"], ["🗄️", "server"]], "-"), ["zahltiť server požiadavkami", "zašifrovať súbory v počítači", "ukradnúť telefón z tašky", "zrýchliť načítanie stránky"], "Stránka potom nestíha odpovedať bežným návštevníkom."],
      ["Ransomvér zašifroval školský počítač. Čo je prvé?", K([["🔒", "súbory"], ["💰", "výkupné?"], ["?"]], "-"), ["odpojiť ho od siete", "zaplatiť výkupné", "skúšať náhodné heslá", "poslať súbory kolegovi"], "Zastavíš tým šírenie na ďalšie počítače."],
      ["Spolužiak sa bez dovolenia prihlásil do cudzieho Instagramu. Čo to je?", K([["🔑", "cudzie heslo"], ["📱", "cudzí účet"]], "-"), ["trestný čin", "iba neslušnosť", "povolený žart", "testovanie bezpečnosti"], "Neoprávnený prístup je trestný, aj keď nič nezmenil."],
      ["Hra stiahnutá zadarmo tajne otvorila útočníkovi prístup. Aký malvér to je?", K([["🎮", "hra"], ["?"], ["🕵️", "útočník"]], "-"), ["trójsky kôň", "červ", "ransomvér", "DDoS"], "Tvári sa užitočne a škodí na pozadí."],
      ["Prečo aktualizácie bránia šíreniu červov?", K([["🔄", "aktualizácia"], ["🪱", "červ"]]), ["zatvoria chybu, ktorú červ využíva", "zmenia adresu počítača v sieti", "vypnú na čas aktualizácie internet", "vymažú staré súbory z disku"], "Červ sa šíri cez neopravené chyby systému."]
    ]),
    "9.3": H("9.2", "Ochrana pred malvérom", [
      ["Čo zachytí heuristika antivírusu?", K([["🛡️", "antivírus"], ["❔", "neznámy súbor"]], "-"), ["podozrivé správanie programu", "iba vírusy zo známeho zoznamu", "zabudnuté heslo k účtu", "nízku kapacitu disku"], "Známe vírusy hľadá podľa signatúr, nové podľa správania."],
      ["Prečo je bezpečnejšie pracovať pod účtom bez práv správcu?", K([["👤", "bežný účet"], ["👑", "správca"]]), ["malvér nezíska plný prístup", "počítač rýchlejšie štartuje", "netreba potom antivírus", "heslo môže byť kratšie"], "Škodlivý program má iba také práva ako prihlásený používateľ."],
      ["Ktoré heslo je najsilnejšie?", K([["🔑"], ["🔑"], ["🔑"], ["🔑"]]), ["Tri7Ježe!hrajú-karty", "Informatika2026", "0905123456789", "asdfghjklqwertz"], "Je dlhé, mieša druhy znakov a nie je to jedno bežné slovo ani rad kláves."],
      ["Útočník získal tvoje heslo. Čo ho stále zastaví?", K([["🕵️", "má heslo"], ["🚧", "?"], ["📧", "účet"]], "-"), ["dvojstupňové overenie", "tmavý režim obrazovky", "dlhšie meno používateľa", "vysypaný Kôš"], "Bez kódu z tvojho mobilu sa neprihlási."],
      ["Ktorý znak v e-maile najviac pripomína phishing?", K([["📧"], ["❔"]], "-"), ["súrna výzva zadať heslo", "podpis s menom triednej", "pozvánka od známeho", "príloha, ktorú si čakal"], "Naliehavosť má spôsobiť, že nebudeš rozmýšľať."],
      ["Pred čím ťa zachráni záloha 3-2-1?", K([["💾"], ["💾"], ["☁️"]]), ["pred stratou údajov", "pred krádežou hesla", "pred phishingom", "pred pomalým internetom"], "3 kópie, 2 rôzne médiá, 1 mimo domu."],
      ["Čo robí firewall?", K([["🌐", "sieť"], ["🧱", "firewall"], ["💻"]], "-"), ["stráži sieťové pripojenia", "hľadá vírusy v súboroch", "ukladá heslá do trezora", "zálohuje dokumenty"], "Súbory kontroluje antivírus."]
    ]),
    "10.1": H("9.3", "Licencie softvéru", [
      ["Čo získaš kúpou komerčného programu?", K([["💶"], ["➡️"], ["💿", "?"]]), ["právo program používať", "vlastníctvo programu", "zdrojový kód programu", "právo program predávať"], "Podmienky určuje licencia."],
      ["Upravíš program s licenciou GNU GPL a zverejníš ho. Čo musíš dodržať?", K([["🔓", "GPL"], ["✏️", "úprava"], ["🌐"]], "-"), ["kód musí ostať otvorený", "musím ho predávať", "musím zmeniť jeho názov", "kód musím zašifrovať"], "Tejto podmienke sa hovorí copyleft."],
      ["Program je zadarmo, ale kód nevidno. Aká je to licencia?", K([["🆓", "zadarmo"], ["🔒", "kód"]]), ["freeware", "open source", "shareware", "multilicencia"], "Pri open source je zdrojový kód verejný."],
      ["Shareware ti po 30 dňoch prestal fungovať. Prečo?", K([["💿"], ["📅", "30 dní"], ["⛔"]], "-"), ["skončila sa skúšobná doba", "napadol ho vírus", "zanikla firma výrobcu", "treba nový počítač"], "Na ďalšie používanie si treba licenciu kúpiť."],
      ["Čo si v EULA overíš, keď chceš program použiť vo firme?", K([["📜", "EULA"], ["🏢", "firma"]], "-"), ["či dovoľuje komerčné použitie", "akú farbu má logo programu", "koľko strán má zmluva", "v akom jazyku je program napísaný"], "Niektoré programy sú zadarmo iba na osobné použitie."],
      ["Škola potrebuje program na 30 počítačov. Čo je najvýhodnejšie?", K([["🏫", "škola"], ["💻", "30×"]]), ["multilicencia", "jedna licencia pre všetky", "30 skúšobných verzií", "crack z internetu"], "Jednu licenciu nemožno použiť na 30 počítačov, bolo by to pirátstvo."],
      ["Kedy si prijal licenčnú zmluvu?", K([["📜", "EULA"], ["🖱️", "?"]], "-"), ["kliknutím na Súhlasím", "stiahnutím inštalátora", "prvým reštartom", "až po podpise na papieri"], "Klik má rovnaký význam ako podpis zmluvy."]
    ]),
    "10.2": H("10.1", "Internet: história a URL", [
      ["Aký je vzťah medzi internetom a webom?", K([["🌐", "internet"], ["📄", "web"]]), ["web je jedna zo služieb internetu", "internet je jedna zo služieb webu", "sú to dva názvy tej istej veci", "web vznikol skôr ako internet"], "Cez internet funguje aj e-mail, chat či prenos súborov."],
      ["Ktorá sieť bola v roku 1969 predchodcom internetu?", T("1969", "📡"), ["ARPANET", "WWW", "Ethernet", "Wi-Fi"], "WWW vznikol až v roku 1991, navrhol ho Tim Berners-Lee."],
      ["Čo je v adrese https://mapy.obec.sk/ulice subdoména?", T("https://mapy.obec.sk/ulice", "🔗"), ["mapy", "obec", "sk", "ulice"], "Doménu čítaj sprava: .sk, obec, mapy. Za lomkou je cesta."],
      ["Ktorý port používa HTTPS?", T("https://…:?", "🔌"), ["443", "80", "25", "21"], "Port 80 patrí nešifrovanému HTTP."],
      ["Pripojenie má 80 Mb/s. Ako dlho sťahuješ 100 MB?", K([["📶", "80 Mb/s"], ["💾", "100 MB"]]), ["10 s", "1,25 s", "80 s", "8 s"], "100 MB = 800 Mb a 800 : 80 = 10 sekúnd."],
      ["Čo je ISP?", K([["🏠", "domácnosť"], ["?"], ["🌐", "internet"]], "-"), ["poskytovateľ pripojenia", "adresa počítača v sieti", "protokol na posielanie pošty", "hlavná stránka webu"], "Internet Service Provider, firma, ktorej platíš za internet."],
      ["Posielaš video na YouTube. Ktorá rýchlosť rozhoduje?", K([["💻", "počítač"], ["🎬", "video"], ["▶️", "YouTube"]], "-"), ["upload", "download", "PPI", "bitová hĺbka"], "Upload je odosielanie, download sťahovanie."]
    ])
  };
})();
