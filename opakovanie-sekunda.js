/* ===== OPAKOVANIE – otázky pre Sekundu (gymrs.eu/opakovanie-sekunda.js) =====
   Kľúč = hodina, v ktorej sa opakovanie zobrazí; z = hodina, z ktorej sú otázky.
   Otázka: [text, obrázok, [možnosti], vysvetlenie]. Správna odpoveď je vždy PRVÁ (žiakovi sa poradie premieša). */
window.OPAKOVANIE = (() => {
  const { K, W, T } = DURINA.H;
  const H = (z, nazov, L) => ({ z, nazov, min: 5, qs: L.map(([q, pic, o, why], i) => ({ id: "o" + (i + 1), q, pic, o, why })) });
  return {
    "1.3": H("1.2", "Informácia a súbor", [
      ["Na papieriku je napísané iba číslo 17. Čo to je?", T("17", "📄"), ["údaj", "informácia", "prípona", "program"], "Samé číslo nič nehovorí. Informáciou sa stane, keď vieme, čo znamená, napríklad 17 žiakov."],
      ["Aké hodnoty môže mať jeden bit?", K([["💡", "žiarovka"], ["?"]], "-"), ["0 alebo 1", "0 až 7", "0 až 9", "A až Z"], "Bit má iba dva stavy, ako zhasnutá a rozsvietená žiarovka."],
      ["Koľko bitov má jeden bajt?", K([["🔲", "bit"], ["🔲", "bit"], ["🔲", "bit"], ["?"]]), ["8", "2", "10", "1024"], "Bajt je 8 bitov. Zmestí sa doň jeden znak, napríklad písmeno."],
      ["Fotka má 3 MB. Koľko je to kilobajtov?", K([["📸", "3 MB"], ["?"]], "-"), ["3 · 1024 kB", "3 · 8 kB", "3 : 1024 kB", "3 + 1024 kB"], "1 MB = 1024 kB. Na menšiu jednotku násobíme."],
      ["Z ktorých častí sa skladá meno súboru?", T("vylet.jpg", "📄"), ["názov, bodka a prípona", "disk, priečinok a cesta", "dátum, autor a veľkosť", "ikona, farba a písmo"], "V mene vylet.jpg je vylet názov a jpg prípona."],
      ["Ktorý znak v mene súboru Windows nepovolí?", K([["📄", "meno súboru"], ["🚫", "zakázané"]], "-"), ["otáznik ?", "pomlčka -", "číslica 7", "podčiarkovník _"], "Zakázané sú znaky \\ / : * ? a ďalšie. Vo Windows majú iný význam."],
      ["Prišiel ti súbor hra.exe od neznámeho človeka. Prečo ho nespustíš?", T("hra.exe", "📩"), ["je to program a môže škodiť", "je to iba obrázok bez farieb", "je to pesnička, nemá obraz", "je to text, nedá sa čítať"], "Prípona .exe znamená program. Spúšťaj iba tie, o ktorých vieš, odkiaľ sú."]
    ]),
    "1.4": H("1.3", "Priečinky a strom", [
      ["Čo je koreňový priečinok disku?", K([["💽", "disk"], ["?"]], "-"), ["najvyšší, napríklad C:\\", "posledný v zozname", "priečinok s hrami", "priečinok Kôš"], "Od koreňa sa celý strom priečinkov rozvetvuje."],
      ["Priečinok Hudba je vnútri priečinka Jana. Čo je Jana pre Hudbu?", K([["📁", "Jana"], ["📁", "Hudba"]], "-"), ["nadradený priečinok", "podradený priečinok", "koreňový priečinok", "prázdny priečinok"], "Priečinok, v ktorom je iný priečinok, je nadradený."],
      ["Ktorým znakom sú v ceste oddelené priečinky?", K([["📁"], ["?"], ["📁"], ["?"], ["📄"]]), ["spätnou lomkou \\", "bodkou .", "pomlčkou -", "otáznikom ?"], "Príklad cesty: C:\\Skola\\Dejepis\\hrad.docx."],
      ["Čo sa stane s originálom, keď súbor skopíruješ?", K([["📄", "originál"], ["📋", "Ctrl + C"], ["?"]], "-"), ["zostane na svojom mieste", "presunie sa na nové miesto", "vymaže sa do Koša", "zmení sa mu prípona"], "Pri kopírovaní vznikne kópia. Pri presúvaní (Ctrl + X) súbor z pôvodného miesta zmizne."],
      ["Ktorou skratkou otvoríš Prieskumníka?", K([["⌨️", "skratka"], ["🗂️", "Prieskumník"]], "-"), ["Win + E", "Win + L", "Ctrl + V", "Ctrl + X"], "E je z anglického File Explorer."],
      ["Ktorým klávesom premenuješ označený súbor?", K([["📄", "novy.docx"], ["?"], ["📄", "referat.docx"]], "-"), ["F2", "F5", "Esc", "Tab"], "Označ súbor, stlač F2 a napíš nový názov. Príponu nemeň."],
      ["Ktorý názov priečinka je najlepší?", K([["📁"], ["📁"], ["📁"], ["📁"]]), ["Recepty babka", "Nový priečinok (2)", "asdfgh", "Rôzne veci"], "Podľa názvu máš aj o rok vedieť, čo je vnútri."]
    ]),
    "1.5": H("1.4", "Operačný systém", [
      ["Prečo operačný systém prirovnávame k dirigentovi?", K([["🎻"], ["🎺"], ["🧑‍🏫", "dirigent"], ["🥁"]]), ["riadi prácu celého počítača", "prehráva v počítači hudbu", "pripája sa na internet", "kreslí obrázky na plochu"], "Dirigent sám nehrá, ale vďaka nemu všetci hrajú spolu. OS riadi hardvér aj programy."],
      ["Word chce vytlačiť dokument. Koho požiada?", K([["📝", "Word"], ["?"], ["🖨️", "tlačiareň"]], "-"), ["operačný systém", "inú aplikáciu", "klávesnicu", "internet"], "Aplikácie neovládajú hardvér priamo, vždy o to žiadajú operačný systém."],
      ["Ktorý systém nájdeš na väčšine mobilov?", K([["📱"], ["📱"], ["📱"], ["?"]]), ["Android", "Linux Mint", "macOS", "Windows 11"], "Android vyrába Google a je postavený na Linuxe."],
      ["Čo znamená, že je Linux open source?", K([["🐧", "Linux"], ["🔓", "open source"]], "-"), ["jeho zdrojový kód je verejný", "je v ňom otvorené Wi-Fi", "funguje iba v škole", "nedá sa v ňom písať"], "Kód si môže ktokoľvek prezrieť aj upraviť."],
      ["Program zamrzol a nedá sa zavrieť. Kde ho ukončíš?", K([["🥶", "zamrznutý program"], ["?"]], "-"), ["v Správcovi úloh", "v Koši", "v Kalkulačke", "v Prehrávači médií"], "Správcu úloh otvoríš skratkou Ctrl + Shift + Esc."],
      ["Aký program prekladá povely systému pre tlačiareň?", K([["💻", "systém"], ["?"], ["🖨️", "tlačiareň"]], "-"), ["ovládač (driver)", "prehliadač", "textový editor", "antivírus"], "Každé zariadenie potrebuje svoj ovládač."],
      ["Kde vidíš spustené a pripnuté programy?", K([["🖥️", "plocha"], ["?"]], "-"), ["na paneli úloh", "v Koši", "v pozadí plochy", "v názve súboru"], "Panel úloh je pás, na ktorom je aj tlačidlo Štart."]
    ]),
    "1.6": H("1.5", "Nastavenie Windows", [
      ["Ktorou skratkou otvoríš Nastavenia?", K([["⌨️", "skratka"], ["⚙️", "Nastavenia"]], "-"), ["Win + I", "Win + D", "Alt + Tab", "Ctrl + P"], "Druhá cesta je Štart a ozubené koliesko."],
      ["Odchádzaš na chvíľu od počítača. Ako ho rýchlo zamkneš?", K([["🚶", "odchádzaš"], ["💻", "počítač"], ["?"]], "-"), ["Win + L", "Win + E", "Ctrl + Z", "Win + medzerník"], "L je z anglického lock, zamknúť."],
      ["Píšeš a namiesto Z sa objavuje Y. Čo sa stalo?", K([["⌨️", "Z"], ["🖥️", "Y"]], "-"), ["prepla sa klávesnica", "pokazil sa monitor", "vybila sa myš", "vypol sa internet"], "Slovenská klávesnica je QWERTZ, anglická QWERTY. Prepneš ich cez Win + medzerník."],
      ["Texty aj ikony sú primalé. Čo zväčšíš?", K([["🔍", "malé písmo"], ["?"]], "-"), ["mierku", "jas", "hlasitosť", "časové pásmo"], "Mierku 125 % alebo 150 % nastavíš v časti Systém › Obrazovka."],
      ["Večer ťa z obrazovky bolia oči. Čo ti pomôže?", K([["🌙", "večer"], ["👀", "unavené oči"], ["?"]], "-"), ["nočné svetlo", "vyššie rozlíšenie", "druhý monitor", "silnejší zvuk"], "Nočné svetlo uberie modrú farbu a obraz je teplejší."],
      ["Prečo neodkladáš Windows Update?", K([["🔄", "aktualizácia"], ["💻", "počítač"]], "-"), ["opravuje bezpečnostné diery", "pridáva na plochu nové hry", "maže staré dokumenty", "zväčšuje obrazovku"], "Cez neopravenú chybu by sa do počítača mohol dostať útočník."],
      ["Píšeš úlohu a stále ťa rušia správy z aplikácií. Čo zapneš?", K([["📝", "úloha"], ["🔔"], ["🔔"], ["🔔"]]), ["režim Nerušiť", "tmavý režim", "nočné svetlo", "režim v lietadle"], "Režim Nerušiť skryje oznámenia, internet pritom funguje ďalej."]
    ]),
    "1.7": H("1.6", "Prostredie OS", [
      ["Čo je distribúcia Linuxu?", K([["🐧", "jadro Linuxu"], ["➕"], ["📦", "programy"]]), ["jedna z verzií systému Linux", "obchod s linuxovými hrami", "kábel na pripojenie servera", "zoznam chýb v systéme"], "Ubuntu, Linux Mint či Fedora sú rôzne distribúcie."],
      ["Ako sa ovláda mobil s iOS, keď nemá tlačidlo Domov?", K([["📱", "iPhone"], ["?"]], "-"), ["gestami prstov", "myšou", "klávesmi F1 až F12", "príkazovým riadkom"], "iPhone sa ovláda potiahnutím a ťuknutím."],
      ["Odkiaľ najbezpečnejšie nainštaluješ aplikáciu do mobilu s Androidom?", K([["📱", "Android"], ["?"]], "-"), ["z Google Play", "z App Store", "z odkazu v chate", "z reklamy na webe"], "Google Play je oficiálny obchod Androidu. App Store je pre zariadenia Apple."],
      ["Windows prestal dostávať podporu. Čo mu bude chýbať?", K([["🪟", "starý Windows"], ["⛔", "koniec podpory"]], "-"), ["bezpečnostné opravy", "klávesnica a myš", "pracovná plocha", "tlačidlo Štart"], "Počítač ďalej funguje, ale nové bezpečnostné chyby už nikto neopraví."],
      ["Ktorá verzia Windows má ikony na paneli úloh predvolene v strede?", K([["🪟"], ["🪟"], ["🪟"], ["🪟"]]), ["Windows 11", "Windows 7", "Windows XP", "Windows 95"], "Windows 11 posunul ikony aj tlačidlo Štart do stredu."],
      ["Čo robí tlačidlo ○ (Domov) na mobile s Androidom?", T("◁   ○   □", "📱"), ["vráti ťa na plochu", "vypne mobil", "zväčší písmo", "otvorí fotoaparát"], "◁ je Späť, ○ Domov a □ prehľad spustených aplikácií."],
      ["Čo majú Windows, Linux, Android aj iOS spoločné?", K([["🪟"], ["🐧"], ["🤖"], ["🍏"]]), ["spúšťajú aplikácie", "sú všetky zadarmo", "vyrába ich Google", "ovládajú sa iba myšou"], "Všetky systémy spúšťajú aplikácie a spravujú súbory aj zariadenia."]
    ]),
    "1.8": H("1.7", "Kancelárske balíky", [
      ["V ktorom programe spočítaš výdavky na výlet a nakreslíš graf?", K([["🚌", "výlet"], ["💶", "výdavky"], ["📊", "graf"]]), ["Excel", "Word", "Outlook", "PowerPoint"], "Tabuľkový procesor počíta a kreslí grafy. V LibreOffice je to Calc."],
      ["Chceš kancelársky balík zadarmo a bez internetu. Ktorý vyberieš?", K([["💶", "0 €"], ["📴", "bez internetu"], ["?"]], "-"), ["LibreOffice", "Microsoft 365", "Google Dokumenty", "Photoshop"], "Google Dokumenty sú tiež zadarmo, ale bežia v prehliadači online."],
      ["Čo je v súbore s príponou .pptx?", T("vulkany.pptx", "📁"), ["prezentácia", "tabuľka", "textový dokument", "zvuková nahrávka"], ".docx je text, .xlsx tabuľka a .pptx prezentácia."],
      ["Ktorý program je v LibreOffice na písanie textu?", K([["📝", "text"], ["?"]], "-"), ["Writer", "Calc", "Impress", "Excel"], "Writer = text, Calc = tabuľky, Impress = prezentácie."],
      ["Posielaš hotový plagát do tlačiarne. Prečo zvolíš PDF?", K([["🖼️", "plagát"], ["📕", "PDF"], ["🖨️", "tlačiareň"]], "-"), ["vyzerá všade rovnako", "dá sa ľahko prepísať", "prehrá sa ako video", "nedá sa otvoriť"], "V PDF sa písmo ani rozloženie na inom počítači nezmenia."],
      ["Na čo slúži lupa dole v okne Wordu?", K([["🔍", "lupa"], ["📄", "strana"]], "-"), ["mení iba zobrazenie", "zväčší písmo v tlači", "hľadá chyby v texte", "zmení veľkosť papiera"], "Priblížiš si stranu, dokument sa tým nezmení."],
      ["Stránka ponúka Office zadarmo s tajným kľúčom. Čo si o tom myslíš?", W("office-kluc-free.xyz", "🔑", "Office zadarmo!"), ["je to nelegálne a nebezpečné", "je to darček od Microsoftu", "je to školská verzia balíka", "je to bežná aktualizácia"], "Takéto súbory často obsahujú vírus. Zadarmo a legálne je napríklad LibreOffice."]
    ]),
    "2.1": H("1.8", "Aplikačný softvér", [
      ["Ktorý z týchto programov je aplikačný softvér?", K([["🖥️"], ["?"]], "-"), ["prehrávač hudby", "operačný systém", "ovládač tlačiarne", "nástroj na opravu disku"], "Aplikačný softvér slúži na konkrétnu prácu, systémový zabezpečuje chod počítača."],
      ["Čo je shareware?", K([["💿", "program"], ["⏳", "30 dní"]], "-"), ["skúšobná verzia programu", "program s verejným kódom", "program navždy zadarmo", "program iba pre školy"], "Po skončení skúšky treba za program zaplatiť."],
      ["Obrázok si veľmi zväčšil a vidno štvorčeky. Aká je to grafika?", K([["🖼️", "obrázok"], ["🔍", "zväčšenie"], ["🟦", "štvorčeky"]], "-"), ["rastrová", "vektorová", "zvuková", "textová"], "Rastrový obrázok tvoria pixely. Vektorový ostane pri zväčšení ostrý."],
      ["V ktorom programe upravíš fotku?", K([["📸", "fotka"], ["?"]], "-"), ["GIMP", "VLC", "Spotify", "Acrobat Reader"], "GIMP je bezplatný rastrový editor."],
      ["Prečo je súbor MP3 menší ako WAV?", K([["🎵", "WAV"], ["➡️"], ["🎵", "MP3"]]), ["vynechá takmer nepočuteľné zvuky", "prehráva sa oveľa rýchlejšie", "je v ňom iba text piesne", "nemá v sebe žiadnu hudbu"], "Je to stratová kompresia. Rozdiel väčšinou nepočuješ."],
      ["Ako otvoríš obrázok v inom programe ako zvyčajne?", K([["🖼️", "obrázok"], ["🖱️", "pravé tlačidlo"], ["?"]], "-"), ["cez Otvoriť pomocou", "cez Vysypať Kôš", "cez Vypnúť počítač", "cez Nový priečinok"], "Klikni pravým tlačidlom a vyber iný program."],
      ["Čo robí služba Spotify?", K([["🌐", "internet"], ["🎧", "Spotify"]], "-"), ["posiela hudbu cez internet", "upravuje obrázky a fotky", "píše a tlačí dokumenty", "chráni počítač pred vírusmi"], "Hovorí sa tomu streamovanie. Skladbu nemusíš mať uloženú."]
    ]),
    "2.2": H("2.1", "Prostredie Wordu", [
      ["Na ktorej karte zmeníš písmo a farbu textu?", K([["🔤", "písmo"], ["🎨", "farba"], ["?"]], "-"), ["Domov", "Revízia", "Zobraziť", "Referencie"], "Na karte Domov sú skupiny Písmo, Odsek a Štýly."],
      ["Čo ukazuje blikajúca čiara na strane?", K([["📄", "strana"], ["❘", "bliká"]], "-"), ["kam sa bude písať", "kde sa končí strana", "že sa dokument tlačí", "že je v slove chyba"], "Volá sa kurzor. Presunieš ho kliknutím alebo šípkami."],
      ["Omylom si zmazal odsek. Ktorá skratka ho vráti?", K([["📝", "odsek"], ["🗑️", "zmazaný"], ["?"]], "-"), ["Ctrl + Z", "Ctrl + S", "Ctrl + B", "Ctrl + P"], "Ctrl + Z vráti posledný krok, aj viackrát za sebou."],
      ["Chceš, aby bolo slovo tučné. Čo stlačíš?", K([["🔤", "slovo"], ["⌨️", "skratka"], ["🅱️", "tučné"]], "-"), ["Ctrl + B", "Ctrl + I", "Ctrl + U", "Ctrl + C"], "B tučné, I kurzíva, U podčiarknuté."],
      ["Kde vo Worde skontroluješ pravopis?", K([["📝", "referát"], ["🔎", "chyby"], ["?"]], "-"), ["na karte Revízia", "na karte Vložiť", "na karte Návrh", "v názve súboru"], "Pravopis spustíš aj klávesom F7."],
      ["Klikol si na obrázok a pribudla karta Formát obrázka. Ako sa také karty volajú?", K([["🖼️", "obrázok"], ["🖱️", "klik"], ["🗂️", "nová karta"]], "-"), ["kontextové", "stavové", "systémové", "tlačové"], "Ukážu sa, iba keď pracuješ s obrázkom alebo tabuľkou."],
      ["Prečo sa dokument v OneDrive uloží aj bez Ctrl + S?", K([["📄", "dokument"], ["☁️", "OneDrive"]], "-"), ["má Automatické ukladanie", "uloží ho spolužiak", "je uložený na papieri", "Word sa nedá zavrieť"], "Prepínač nájdeš vľavo hore. V počítači ukladaj sám cez Ctrl + S."]
    ]),
    "2.3": H("2.2", "Práca s dokumentom", [
      ["Chceš zachovať starú verziu referátu a pokračovať v novej. Čo použiješ?", K([["📄", "stará verzia"], ["?"], ["📄", "nová verzia"]], "-"), ["Uložiť ako", "Uložiť", "Zavrieť", "Tlačiť"], "Uložiť ako vytvorí nový súbor, pôvodný zostane."],
      ["Čo urobí Ctrl + S v dokumente, ktorý už má meno?", K([["📄", "referat.docx"], ["⌨️", "Ctrl + S"]], "-"), ["zapíše zmeny do súboru", "vytvorí druhý súbor", "vytlačí celý dokument", "otvorí nový dokument"], "Pri prvom uložení sa Word spýta na miesto a názov, potom už iba zapisuje zmeny."],
      ["Ktorý formát uchová iba čistý text bez formátovania?", K([["🔤", "iba text"], ["?"]], "-"), [".txt", ".docx", ".pdf", ".odt"], "V .txt nie je tučné písmo, farby ani obrázky."],
      ["Word spadol a referát nebol uložený. Čo skúsiš?", K([["📝", "referát"], ["💥", "pád Wordu"], ["?"]], "-"), ["obnoviť neuložený dokument", "preinštalovať celý Windows", "vypnúť klávesnicu a myš", "premenovať starý súbor"], "Word pri novom spustení často ponúkne Obnovenie dokumentov."],
      ["Ktorá skratka otvorí okno na výber uloženého dokumentu?", K([["⌨️", "skratka"], ["📂", "Otvoriť"]], "-"), ["Ctrl + O", "Ctrl + N", "Ctrl + S", "Ctrl + Z"], "O ako otvoriť (open), N ako nový."],
      ["Prečo je lepší názov referat_vlk_Ema.docx ako Dokument1.docx?", K([["📄"], ["📄"]]), ["povie, čo a koho to je", "zaberie menej miesta", "otvorí sa rýchlejšie", "nedá sa vymazať"], "Výstižný názov pomôže tebe aj učiteľovi."],
      ["Triedna učiteľka používa na pozvánky stále rovnaký vzor. V akom formáte ho uloží?", K([["📋", "vzor"], ["📄"], ["📄"], ["📄"]]), [".dotx (šablóna)", ".txt (čistý text)", ".pdf (na tlač)", ".jpg (obrázok)"], "Zo šablóny vznikne vždy nový dokument, vzor sa neprepíše."]
    ]),
    "2.4": H("2.3", "Formátovanie dokumentu", [
      ["Ako sa volá prázdne miesto medzi textom a krajom papiera?", K([["📄", "strana"], ["↔️", "?"]], "-"), ["okraj", "odsek", "riadkovanie", "tabulátor"], "Normálne okraje majú 2,5 cm. Zmeníš ich na karte Rozloženie."],
      ["Tabuľka má veľa stĺpcov a nezmestí sa na šírku. Čo pomôže?", K([["📊", "široká tabuľka"], ["📄", "A4"], ["?"]], "-"), ["orientácia na šírku", "väčšie písmo", "širšie okraje", "väčšie riadkovanie"], "Na šírku má A4 až 29,7 cm. Pomôžu aj užšie okraje."],
      ["Čo ukončí odsek vo Worde?", K([["📝", "odsek"], ["⌨️", "?"]], "-"), ["Enter", "medzerník", "Shift + Enter", "Tab"], "Shift + Enter urobí iba nový riadok v tom istom odseku."],
      ["Čím zarovnáš ceny v jedálnom lístku presne pod seba?", K([["🍕", "pizza 6 €"], ["🥗", "šalát 4 €"], ["?"]]), ["tabulátorom", "medzerami", "Enterom", "podčiarknutím"], "Medzery sa pri inom písme posunú, zarážka tabulátora drží."],
      ["Čo znamená riadkovanie 1,5?", K([["📝", "riadok"], ["↕️", "1,5"], ["📝", "riadok"]]), ["väčší rozostup riadkov", "väčšie písmená v texte", "dve strany na jeden list", "užšie okraje na strane"], "Čím väčšie číslo, tým ďalej sú riadky od seba."],
      ["Ktorým nástrojom prenesieš vzhľad jedného nadpisu na druhý?", K([["🅰️", "nadpis 1"], ["?"], ["🅰️", "nadpis 2"]], "-"), ["Kopírovať formát (štetec)", "Nájsť a nahradiť v texte", "Vložiť novú tabuľku", "Automatické ukladanie"], "Štetec prenesie písmo, farbu aj veľkosť, text nezmení."],
      ["V texte vidíš značky ¶. Vytlačia sa?", T("Koniec odseku.¶", "📝"), ["nie, sú to skryté znaky", "áno, na každej strane", "áno, ale iba sivou", "nie, je to chyba tlačiarne"], "Ukazujú, kde si stlačil Enter. Zapneš ich na karte Domov."]
    ]),
    "3.1": H("2.4", "Objekty a schránka", [
      ["Kam sa uloží text po stlačení Ctrl + C?", K([["📝", "text"], ["⌨️", "Ctrl + C"], ["?"]], "-"), ["do schránky", "do Koša", "na plochu", "do tlačiarne"], "Zo schránky ho vložíš cez Ctrl + V aj viackrát."],
      ["Ako rýchlo označíš jedno celé slovo?", K([["🔤", "slovo"], ["🖱️", "?"]], "-"), ["dvojklikom", "jedným klikom", "pravým tlačidlom", "kolieskom myši"], "Dvojklik označí slovo, trojklik celý odsek."],
      ["Zväčšuješ obrázok a nechceš ho zdeformovať. Za čo ho ťaháš?", K([["🖼️", "obrázok"], ["🖱️", "ťahanie"], ["?"]], "-"), ["za rohový úchyt", "za bočný úchyt", "za horný úchyt", "za jeho stred"], "Roh mení šírku aj výšku naraz, takže pomer strán zostane."],
      ["Chceš, aby text pekne tiekol okolo obrázka. Čo nastavíš?", K([["📝", "text"], ["🖼️", "obrázok"], ["📝", "text"]]), ["štvorcové obtekanie", "obrázok pred textom", "obrázok za textom", "v riadku s textom"], "Pred textom by obrázok slová zakryl, za textom by bol pozadím."],
      ["Potrebuješ znak €, ktorý nevieš nájsť na klávesnici. Kde ho vložíš?", K([["⌨️", "chýba znak"], ["?"]], "-"), ["Vložiť › Symbol", "Domov › Písmo", "Súbor › Tlačiť", "Zobraziť › Lupa"], "V okne Symbol sú aj šípky, grécke písmená a značky."],
      ["Smieš dať do referátu hocijaký obrázok z internetu?", K([["🌐", "internet"], ["🖼️", "obrázok"], ["📝", "referát"]], "-"), ["iba ak to dovoľuje licencia", "áno, internet je pre všetkých", "áno, ak ho zmenším", "iba ak je čiernobiely"], "Vyber obrázok s vhodnou licenciou a uveď zdroj, alebo použi Stock obrázky."],
      ["Text skopírovaný z webu má čudné farby. Ako ho vložíš bez nich?", K([["🌈", "farebný text"], ["?"], ["📝", "čistý text"]], "-"), ["Ponechať iba text", "Vložiť ako obrázok", "Vystrihnúť a prilepiť", "Zväčšiť písmo"], "Možnosť nájdeš pri tlačidle Prilepiť."]
    ]),
    "3.2": H("3.1", "Logo školy v Skicári", [
      ["Aké má byť dobré logo?", K([["🏫", "škola"], ["🎨", "logo"]], "-"), ["jednoduché a čitateľné", "farebné a veľmi zložité", "plné dlhých viet", "rovnaké ako iné logo"], "Musí byť rozpoznateľné aj ako malá ikona či pečiatka."],
      ["Ako nakreslíš v Skicári presný kruh?", K([["⚪", "elipsa"], ["➕"], ["⌨️", "?"]]), ["elipsa so Shift", "elipsa s Delete", "ceruzka s Enter", "guma s Tab"], "Shift drží rovnakú šírku a výšku. Pri obdĺžniku tak vznikne štvorec."],
      ["Vyfarbil si kruh a farba vytiekla na celé plátno. Prečo?", K([["⭕", "kruh"], ["🪣", "výplň"], ["😱", "vytieklo"]], "-"), ["v obryse bola medzera", "kruh bol príliš malý", "farba bola príliš tmavá", "plátno bolo prázdne"], "Výplň sa zastaví iba na uzavretej čiare."],
      ["Ktorý nástroj zistí presnú farbu z obrázka?", K([["🖼️", "obrázok"], ["?"], ["🎨", "rovnaká farba"]], "-"), ["kvapkadlo", "guma", "lupa", "text"], "Kvapkadlom klikneš na farbu a môžeš ňou ďalej kresliť."],
      ["Ktorý obrázok zostane ostrý aj po veľkom zväčšení?", K([["🖼️", "malý"], ["➡️"], ["🖼️", "obrovský"]]), ["vektorový", "rastrový", "odfotený", "čiernobiely"], "Vektor tvoria tvary, nie pixely."],
      ["Čo urobíš skôr, ako začneš logo kresliť v počítači?", K([["?"], ["💻", "kreslenie"], ["💾", "uloženie"]], "-"), ["náčrty na papier", "vytlačím ho", "uložím ho ako PNG", "vyfarbím pozadie"], "Z viacerých náčrtov potom vyberieš najlepší."],
      ["V akom formáte uložíš logo zo Skicára, aby ostalo ostré?", K([["🎨", "logo"], ["💾", "?"]], "-"), ["PNG", "JPEG", "MP3", "TXT"], "PNG ukladá bez strát. JPEG okolo hrán vytvára šmuhy."]
    ]),
    "3.3": H("3.2", "Logo firmy", [
      ["Logo má iba nápis zvláštnym písmom, bez obrázka. Aké je?", T("Pekáreň", ""), ["textové (logotyp)", "obrazové (symbol)", "emblém v tvare", "kombinované"], "Kombinované logo má symbol aj názov."],
      ["Prečo má banka často modré logo?", K([["🏦", "banka"], ["🟦", "modrá"]], "-"), ["pôsobí dôveryhodne", "pripomína jedlo", "je najlacnejšia", "láka na výpredaj"], "Modrá vyvoláva dôveru a pokoj, červená energiu, zelená prírodu."],
      ["Čo znamená značka ® pri logu?", T("LOGO ®", ""), ["registrovaná ochranná známka", "logo je voľne na použitie", "logo je ešte rozpracované", "firma už neexistuje"], "Takú značku na Slovensku registruje Úrad priemyselného vlastníctva."],
      ["V akom formáte má grafik odovzdať logo na veľký billboard?", K([["🎨", "logo"], ["?"], ["🛣️", "billboard"]], "-"), ["SVG", "JPEG", "GIF", "MP4"], "Vektorové SVG sa dá zväčšiť bez straty kvality."],
      ["Koľko druhov písma sa odporúča v jednom logu?", K([["🔤"], ["🔠"], ["?"]]), ["jedno až dve", "tri až štyri", "päť až šesť", "čo najviac"], "Veľa písiem pôsobí neporiadne a horšie sa číta."],
      ["Kamarát predáva tričká s logom Nike, ktoré si sám vytlačil. Smie to?", K([["👕", "tričko"], ["✔️", "cudzie logo"], ["💶", "predaj"]], "-"), ["nie, logo je chránené", "áno, tričko je jeho", "áno, ak je tričko nové", "nie, iba ak je drahé"], "Cudzie logo môžeš použiť iba so súhlasom firmy."],
      ["Čím sa začína práca grafika na novom logu?", K([["?"], ["✏️", "náčrty"], ["💻", "návrh"]], "-"), ["rozhovorom s klientom", "tlačou letákov", "výberom drahého mobilu", "predajom loga"], "Zo zadania sa dozvie, čo firma robí a aký dojem chce vyvolať."]
    ]),
    "3.4": H("3.3", "Logo na tlač a web", [
      ["Z akých farieb skladá obraz monitor?", K([["🖥️", "monitor"], ["🔴"], ["?"], ["🔵"]]), ["červená, zelená, modrá", "červená, žltá, modrá", "azúrová, žltá, čierna", "biela, sivá, čierna"], "Je to model RGB (red, green, blue)."],
      ["Aký farebný model používa tlačiareň?", K([["🖨️", "tlačiareň"], ["🎨", "atramenty"]], "-"), ["CMYK", "RGB", "DPI", "SVG"], "Azúrová, purpurová, žltá a čierna. Farby sa miešajú na papieri."],
      ["Čo vznikne, keď na obrazovke svietia všetky tri farby naplno?", K([["🔴"], ["🟢"], ["🔵"], ["?"]]), ["biela", "čierna", "hnedá", "sivá"], "Svetlo sa sčítava. Pri atramentoch je to naopak, farba tmavne."],
      ["Aké rozlíšenie potrebuje kvalitná tlač?", K([["🖨️", "tlač"], ["🔬", "? DPI"]], "-"), ["300 DPI", "72 DPI", "30 DPI", "3 DPI"], "DPI je počet bodov na palec. Pri malom čísle vidno štvorčeky."],
      ["Logo s bielym obdĺžnikom okolo dávaš na modrý plagát. Čo si mal zvoliť?", K([["🟦", "plagát"], ["⬜", "biely okraj"]]), ["PNG s priehľadnosťou", "JPEG v lepšej kvalite", "JPEG vo väčšej veľkosti", "PNG s bielym pozadím"], "JPEG priehľadnosť nepozná, PNG áno."],
      ["Čo je ochranná zóna loga?", K([["⬜"], ["🎨", "logo"], ["⬜"]]), ["voľné miesto okolo neho", "heslo k súboru s logom", "tieň, ktorý má za sebou", "fólia na vytlačenom logu"], "Určuje ju logomanuál, aby logo nesplývalo s textom."],
      ["Logo je po zmene veľkosti sploštené. Čo sa nezachovalo?", K([["🎨", "pôvodné"], ["➡️"], ["🫓", "sploštené"]]), ["pomer strán", "farebný model", "názov súboru", "počet farieb"], "Pri zmene šírky sa musí rovnako zmeniť aj výška."]
    ]),
    "4.1": H("3.4", "Hlavičkový papier", [
      ["Na čo firma používa hlavičkový papier?", K([["🏢", "firma"], ["📄", "hlavičkový papier"]], "-"), ["na oficiálne listy", "na balenie tovaru", "na poznámky z telefónu", "na kreslenie náčrtov"], "Vďaka nemu vyzerajú všetky listy firmy jednotne."],
      ["Čo zvyčajne patrí do hlavičky hore?", K([["📄", "list"], ["⬆️", "?"]], "-"), ["logo a názov firmy", "bankové spojenie", "podpis riaditeľa", "text celého listu"], "Kontakty, IČO a banka bývajú dole v päte."],
      ["Napísal si adresu do päty. Na ktorých stranách bude?", K([["📄", "1"], ["📄", "2"], ["📄", "3"]]), ["na každej", "iba na prvej", "iba na poslednej", "na žiadnej"], "Hlavička a päta sa opakujú na všetkých stranách."],
      ["Ako rýchlo otvoríš hlavičku na úpravu?", K([["📄", "strana"], ["🖱️", "?"]], "-"), ["dvojklikom do horného okraja", "klávesom Delete v texte", "zväčšením okna Wordu", "zatvorením dokumentu"], "Druhá cesta je Vložiť › Hlavička › Upraviť hlavičku."],
      ["Titulná strana má mať inú hlavičku ako ostatné. Čo zaškrtneš?", K([["📕", "titulná"], ["📄"], ["📄"]]), ["Iná prvá strana", "Automatické ukladanie", "Na šírku", "Zobraziť pravítko"], "Voľbu nájdeš na karte Hlavička a päta."],
      ["Čo sa stane po dvojkliku na šablónu .dotx?", K([["📋", "list.dotx"], ["🖱️", "dvojklik"], ["?"]], "-"), ["vznikne nový dokument", "šablóna sa vymaže", "šablóna sa vytlačí", "otvorí sa prehliadač"], "Šablóna zostane nezmenená, píšeš do nového dokumentu."],
      ["Čo z toho na hlavičkový papier nepatrí?", K([["📄", "papier"], ["🚫", "?"]], "-"), ["heslo k e-mailu", "webová stránka", "telefónne číslo", "IČO firmy"], "Papier vidí každý, preto naň heslá ani tajné údaje nepatria."]
    ]),
    "4.2": H("4.1", "Inštalácia programu", [
      ["Čo znamená licencia freeware?", K([["💿", "program"], ["🏷️", "freeware"]], "-"), ["program je zadarmo", "program je na mesiac", "program je nelegálny", "program je iba online"], "Trial je skúška na pár dní, pri predplatnom platíš pravidelne."],
      ["Prvý výsledok hľadania má označenie Sponzorované. Čo to znamená?", W("hľadať: gimp stiahnuť", "📢", "Sponzorované"), ["je to platená reklama", "je to oficiálna stránka", "je to najnovšia verzia", "je to školská stránka"], "Reklama môže viesť na cudziu stránku. Pozri si celú adresu."],
      ["Ktorá časť adresy rozhoduje, komu stránka patrí?", T("www.program.org/stiahnut", "🔎"), ["tesne pred prvou lomkou", "úplne na konci adresy", "hneď za prvou lomkou", "iba slovo stiahnuť"], "V tomto príklade je to program.org."],
      ["Prečo vyberieš vlastnú inštaláciu namiesto expresnej?", K([["⚡", "expresná"], ["🛠️", "vlastná"]]), ["môžem odmietnuť doplnky", "program bude zadarmo", "počítač sa reštartuje", "súbor bude väčší"], "Expresná nainštaluje aj pribalené programy bez pýtania."],
      ["Windows sa pýta, či môže program robiť zmeny. Čo si overíš?", K([["🛡️", "okno Windows"], ["?"], ["✅", "Áno"]], "-"), ["overeného vydavateľa", "veľkosť monitora", "farbu okna", "čas inštalácie"], "Ak vydavateľ nesedí alebo je neznámy, klikni na Nie."],
      ["Vymazal si ikonu programu z plochy. Je program odinštalovaný?", K([["🖥️", "plocha"], ["🗑️", "ikona"], ["?"]], "-"), ["nie, zmizol iba odkaz", "áno, je úplne preč", "áno, po vysypaní Koša", "nie, je iba vypnutý"], "Odinštaluješ ho cez Nastavenia › Aplikácie."],
      ["Čo je na programoch s crackom nebezpečné?", K([["🏴‍☠️", "crack"], ["💻", "počítač"]], "-"), ["často obsahujú malvér", "zaberajú málo miesta", "sú iba v angličtine", "majú veľkú ikonu"], "Okrem toho sú nelegálne."]
    ]),
    "4.3": H("4.2", "Jas, kontrast, farby", [
      ["Celá fotka je príliš tmavá. Ktorý posuvník použiješ?", K([["🌑", "tmavá fotka"], ["?"]], "-"), ["jas", "sýtosť", "teplotu", "otočenie"], "Jas zosvetlí alebo stmaví celú fotku."],
      ["Čo sa stane, keď dáš sýtosť na minimum?", K([["🌈", "sýtosť"], ["0️⃣", "minimum"]], "-"), ["fotka bude čiernobiela", "fotka bude rozmazaná", "fotka bude väčšia", "fotka bude modrá"], "Sýtosť je sila farieb. Bez nej ostanú iba odtiene sivej."],
      ["Oslava pri sviečkach je na fotke celá oranžová. Kam posunieš teplotu?", K([["🕯️", "sviečky"], ["🟧", "oranžová fotka"], ["?"]], "-"), ["k modrej", "k žltej", "k červenej", "k zelenej"], "Nádych opravíš posunom na opačnú stranu."],
      ["Čo ukazuje pravá strana histogramu?", K([["⬅️", "tiene"], ["📊", "histogram"], ["➡️", "?"]]), ["svetlé miesta fotky", "veľkosť súboru", "dátum odfotenia", "počet ľudí na fotke"], "Vľavo sú tiene, vpravo svetlá."],
      ["Podľa pravidla tretín dáš dôležitú vec na fotke…", K([["📸", "fotka"], ["#️⃣", "mriežka"], ["?"]], "-"), ["na priesečník čiar", "presne do stredu", "na úplný okraj", "mimo záberu"], "Fotka potom pôsobí zaujímavejšie."],
      ["Čo urobíš skôr, ako začneš fotku upravovať?", K([["?"], ["🎨", "úpravy"], ["💾", "uloženie"]], "-"), ["kópiu originálu", "zmením jej farby", "vytlačím ju", "pošlem ju kamarátovi"], "Keď sa úprava nepodarí, originál máš stále v poriadku."],
      ["Fotka z hmly je sivá a bez rozdielov. Čo zvýšiš?", K([["🌫️", "hmla"], ["?"], ["🏔️", "jasné hory"]], "-"), ["kontrast", "veľkosť", "sépiu", "počet pixelov"], "Kontrast zväčší rozdiel medzi svetlom a tieňom."]
    ]),
    "4.4": H("4.3", "Fotky na internet", [
      ["Prečo fotku pred vložením na web zmenšíš?", K([["📸", "8 MB"], ["?"], ["🌐", "web"]], "-"), ["stránka sa načíta rýchlejšie", "fotka bude mať viac farieb", "fotka sa už nedá uložiť", "stránka bude mať heslo"], "Na web stačí šírka 1200 až 2000 px."],
      ["Fotka má 4000 × 2000 px. Koľko má megapixelov?", T("4000 × 2000 px", "📷"), ["8 Mpx", "6 Mpx", "2 Mpx", "80 Mpx"], "4000 · 2000 = 8 000 000 pixelov, teda 8 Mpx."],
      ["Aký pomer strán má štvorcová profilovka?", K([["👤", "profilovka"], ["🟦", "štvorec"]], "-"), ["1 : 1", "16 : 9", "9 : 16", "4 : 5"], "16 : 9 je na šírku, 9 : 16 na výšku."],
      ["Z obdĺžnikovej fotky potrebuješ štvorec. Ako ho urobíš?", K([["🖼️", "obdĺžnik"], ["?"], ["🟦", "štvorec"]], "-"), ["orezaním", "natiahnutím", "stlačením", "otočením"], "Natiahnutím by sa ľudia na fotke zdeformovali."],
      ["Fotka po silnej kompresii má štvorčeky a šmuhy. Ako sa volajú?", K([["📸", "fotka"], ["🗜️", "kompresia"], ["🟫", "štvorčeky"]], "-"), ["artefakty", "metaúdaje", "vodoznaky", "vrstvy"], "Na web preto stačí JPEG s kvalitou asi 70 až 85."],
      ["Chceš zverejniť fotku zo spolužiakovej oslavy. Čo potrebuješ?", K([["🎂", "oslava"], ["?"], ["🌐", "internet"]], "-"), ["súhlas ľudí na fotke", "súhlas predavača mobilu", "aspoň sto sledovateľov", "drahší fotoaparát"], "Pri deťoch majú súhlasiť aj rodičia."],
      ["Prečo z fotky pred zverejnením odstrániš GPS polohu?", K([["📸", "fotka"], ["📍", "poloha"]], "-"), ["prezradila by, kde bývam", "fotka by bola tmavá", "súbor by sa neotvoril", "zmenila by farby"], "Poloha je uložená v metaúdajoch a ktokoľvek si ju môže prečítať."]
    ]),
    "5.1": H("4.4", "Archív fotiek", [
      ["Ktorý názov priečinka sa sám zoradí podľa času?", K([["📁"], ["📁"], ["📁"], ["📁"]]), ["2026-03 Lyžovačka", "Lyžovačka marec", "marec 2026 lyže", "3-26 Lyžovačka"], "Najprv rok, potom mesiac dvoma číslicami."],
      ["Čo sú metaúdaje (EXIF) fotky?", K([["📸", "fotka"], ["ℹ️", "EXIF"]], "-"), ["údaje uložené vo fotke", "chyby, ktoré vidno na fotke", "farby použité na fotke", "ľudia odfotení na fotke"], "Je v nich dátum, model mobilu a často aj poloha."],
      ["Čo znamená prvá trojka v pravidle 3-2-1?", T("3 - 2 - 1", "💾"), ["tri kópie súborov", "tri roky zálohovania", "tri priečinky v mobile", "tri heslá k cloudu"], "3 kópie, 2 rôzne úložiská, 1 mimo domu."],
      ["Fotky máš iba v mobile. Čo hrozí, keď sa rozbije?", K([["📱", "mobil"], ["💥", "rozbitý"], ["?"]], "-"), ["prídem o všetky fotky", "fotky budú čiernobiele", "fotky sa samy vytlačia", "fotky sa len premiešajú"], "Preto fotky pravidelne zálohuj do cloudu alebo na iný disk."],
      ["Ktoré fotky pri upratovaní zmažeš?", K([["📸"], ["📸"], ["📸"], ["🗑️"]]), ["rozmazané a duplicitné", "z rodinnej oslavy", "najnovšie z výletu", "s prírodou"], "Ušetríš miesto a pekné fotky rýchlejšie nájdeš."],
      ["Ako premenuješ naraz 50 označených fotiek?", K([["📸", "50 fotiek"], ["⌨️", "?"]], "-"), ["stlačím F2", "stlačím Delete", "stlačím Ctrl + P", "stlačím Esc"], "Napíšeš jeden názov a Windows pridá číslo (1), (2), (3)…"],
      ["Ktorá záloha je mimo domu?", K([["🏠", "dom"], ["🌍", "mimo domu"]]), ["OneDrive v cloude", "USB kľúč v zásuvke", "disk pri počítači", "druhý mobil na stole"], "Pri požiari alebo krádeži by veci doma nepomohli."]
    ]),
    "5.2": H("5.1", "Zásady tvorby prezentácie", [
      ["Koľko bodov má mať snímka podľa pravidla 6 × 6?", T("6 × 6", "📊"), ["najviac 6", "presne 36", "aspoň 6", "najviac 12"], "Najviac 6 bodov a v každom najviac 6 slov."],
      ["Na snímke je celý odsek z učebnice. Ako ju opravíš?", K([["📄", "veľa textu"], ["?"], ["📊", "dobrá snímka"]], "-"), ["nechám kľúčové slová", "zmenším písmo", "pridám ďalší odsek", "prečítam ju potichu"], "Zvyšok povieš vlastnými slovami."],
      ["Ktorá kombinácia sa na plátne číta najlepšie?", K([["📽️", "plátno"], ["🔤", "text"]], "-"), ["tmavomodrý text na bielej", "žltý text na bielej", "sivý text na čiernej", "červený text na zelenej"], "Text a pozadie musia mať silný kontrast."],
      ["Aké veľké má byť písmo textu na snímke?", K([["🔤", "text"], ["📏", "?"]], "-"), ["aspoň 24 bodov", "najviac 12 bodov", "presne 10 bodov", "asi 16 bodov"], "Prečítať ho musia aj žiaci v poslednej lavici. Nadpis má 36 a viac."],
      ["Ktorý kláves spustí prezentáciu od začiatku?", K([["⌨️", "kláves"], ["📽️", "prezentácia"]], "-"), ["F5", "F2", "F7", "Esc"], "Esc ju, naopak, ukončí."],
      ["Čo patrí na titulnú snímku?", K([["1️⃣", "prvá snímka"], ["?"]], "-"), ["téma, autor a trieda", "zoznam všetkých zdrojov", "zhrnutie prezentácie", "poďakovanie za pozornosť"], "Zhrnutie a zdroje sú na konci."],
      ["Koľko snímok si pripravíš na 8 minút?", K([["⏱️", "8 minút"], ["?"]], "-"), ["asi 8", "asi 2", "asi 25", "asi 40"], "Počítaj približne jednu snímku na minútu."]
    ]),
    "5.3": H("5.2", "Ako prezentovať", [
      ["Kam sa pozeráš pri prezentovaní?", K([["🧑‍🏫", "ty"], ["👀", "?"]], "-"), ["na ľudí v celej triede", "na plátno za sebou", "do svojho papiera", "na podlahu"], "Očný kontakt udrží pozornosť publika."],
      ["Čo si napíšeš do poznámok pre rečníka?", K([["🗒️", "poznámky"], ["?"]], "-"), ["iba kľúčové slová", "celý text po vetách", "mená spolužiakov", "nič, iba obrázky"], "Z celých viet by si čítal. Kľúčové slová ti iba pomôžu spomenúť si."],
      ["Čo vidíš v prezentačnom zobrazení ty, ale publikum nie?", K([["💻", "notebook"], ["📽️", "plátno"]], "-"), ["poznámky a čas", "aktuálnu snímku", "nadpis snímky", "obrázky na snímke"], "Na plátne je iba snímka."],
      ["Spolužiak sa pýta niečo, čo nevieš. Čo povieš?", K([["🙋", "otázka"], ["🤔", "neviem"], ["?"]], "-"), ["priznám to a zistím odpoveď", "vymyslím si nejakú odpoveď", "budem sa tváriť, že nepočujem", "poviem, že je hlúpa"], "Úprimnosť pôsobí lepšie ako vymyslená odpoveď."],
      ["Projektor prestal fungovať uprostred prezentácie. Čo urobíš?", K([["📽️", "projektor"], ["⚫", "nesvieti"], ["?"]], "-"), ["pokojne hovorím ďalej", "ukončím to a sadnem si", "začnem od začiatku", "budem mlčať"], "Preto sa oplatí mať poznámky a poznať tému."],
      ["Ktorá časť prezentácie má trvať najdlhšie?", K([["▶️", "úvod"], ["⏺️", "jadro"], ["⏹️", "záver"]], "-"), ["jadro", "úvod", "záver", "otázky"], "V jadre povieš 3 až 5 hlavných myšlienok s príkladmi."],
      ["Čo pomáha proti tréme?", K([["😰", "tréma"], ["?"], ["🙂", "pokoj"]], "-"), ["nacvičený začiatok", "rýchle čítanie", "ruky vo vreckách", "žiadna príprava"], "Pomáha aj pomalé dýchanie a skúška nahlas doma."]
    ]),
    "6.1": H("5.3", "Moja prezentácia", [
      ["Ktorá téma je vhodná na 6-minútovú prezentáciu?", K([["⏱️", "6 minút"], ["?"]], "-"), ["Ako vzniká dúha", "Celé dejiny sveta", "Všetky zvieratá", "Vesmír a príroda"], "Úzku tému stihneš vysvetliť poriadne."],
      ["Čo je osnova prezentácie?", K([["💡", "téma"], ["?"], ["📊", "snímky"]], "-"), ["plán, čo bude na snímkach", "obrázok na titulnej snímke", "zoznam použitých písiem", "poznámky učiteľa"], "Osnova je kostra: titulná snímka, obsah, jadro, zhrnutie, zdroje."],
      ["Ktorý zdroj je najdôveryhodnejší?", K([["📚"], ["💬"], ["📢"], ["🎬"]]), ["článok s autorom a dátumom", "komentár bez mena a podpisu", "reklama na nový výrobok", "video bez uvedeného zdroja"], "Pri zdroji sa pýtaj: kto, kedy a prečo to napísal."],
      ["Čo uvedieš na poslednej snímke?", K([["📊"], ["📊"], ["📊"], ["🔚", "?"]]), ["zdroje textov a obrázkov", "obsah prezentácie", "nadpis a svoju triedu", "nové informácie"], "Ukážeš tým, odkiaľ máš informácie."],
      ["Našiel si dobrý text na webe. Ako ho použiješ na snímke?", K([["🌐", "web"], ["?"], ["📊", "snímka"]], "-"), ["heslovito vlastnými slovami", "skopírujem ho celý", "odfotím ho a vložím", "preložím ho do angličtiny"], "Potom téme naozaj rozumieš a nie je to opisovanie."],
      ["Koľko motívov použiješ v jednej prezentácii?", K([["🎨"], ["🎨"], ["?"]]), ["jeden", "dva", "na každú snímku iný", "aspoň päť"], "Jednotný vzhľad pôsobí usporiadane."],
      ["Prečo si prezentáciu pred odovzdaním prejdeš snímku po snímke?", K([["📊", "snímky"], ["🔍", "kontrola"]], "-"), ["aby som našiel chyby", "aby bola dlhšia", "aby sa zmenili farby", "aby sa zmenšil súbor"], "Kontroluj pravopis, kontrast, autora aj zdroje."]
    ]),
    "6.2": H("6.1", "Myšlienkové mapy", [
      ["Čo je v strede myšlienkovej mapy?", K([["🌿"], ["?"], ["🌿"]], "-"), ["hlavná téma", "zoznam zdrojov", "meno autora", "najmenší detail"], "Od stredu idú hlavné vetvy a z nich podvetvy."],
      ["Čo napíšeš na vetvu?", K([["🌿", "vetva"], ["✏️", "?"]], "-"), ["kľúčové slovo", "celú vetu", "dlhý odsek", "nič, iba číslo"], "Jedno až tri slová, ktoré ti pripomenú celú myšlienku."],
      ["Ako položíš papier, keď ideš kresliť mapu?", K([["📄", "papier"], ["?"]], "-"), ["na šírku", "na výšku", "zložený na štvrtiny", "na tom nezáleží"], "Na šírku je viac miesta na vetvy na obe strany."],
      ["Prečo má každá hlavná vetva inú farbu?", K([["🟥"], ["🟩"], ["🟦"], ["🟨"]]), ["ľahšie sa to pamätá", "ušetrí sa papier", "mapa je potom kratšia", "farby určuje norma"], "Farby pomáhajú odlíšiť časti témy."],
      ["Ktoré vetvy sú najhrubšie?", K([["🌳", "stred"], ["?"], ["🌱", "detaily"]], "-"), ["hlavné", "posledné", "najkratšie", "všetky rovnako"], "Podľa hrúbky hneď vidíš, čo je dôležitejšie."],
      ["Čo je brainstorming?", K([["🧑‍🤝‍🧑", "skupina"], ["💡"], ["💡"], ["💡"]]), ["zbieranie nápadov v skupine", "test zo starého učiva", "program na kreslenie máp", "písanie dlhého slohu"], "Najprv zapíšete všetky nápady, hodnotíte ich až potom."],
      ["Z vety Mlieko obsahuje vápnik chceš kľúčové slovo na vetvu Mlieko. Ktoré?", K([["🥛", "Mlieko"], ["?"]], "-"), ["vápnik", "obsahuje", "a preto", "je tam"], "Kľúčové slovo nesie hlavný význam, sloveso tu nestačí."]
    ]),
    "6.3": H("6.2", "Programy na mapy", [
      ["Kedy je lepší online nástroj ako inštalovaný program?", K([["🌐", "online"], ["💻", "inštalovaný"]]), ["keď mapu tvoríme viacerí", "keď nemám internet", "keď nechcem mať konto", "keď mám pomalé pripojenie"], "Online môžete mapu upravovať naraz. Inštalovaný program funguje bez internetu."],
      ["Ktorý program na mapy je zadarmo a s verejným kódom?", K([["🆓", "zadarmo"], ["🔓", "open source"], ["?"]], "-"), ["Freeplane", "PowerPoint", "Photoshop", "Excel"], "Freeplane beží vo Windows, macOS aj v Linuxe."],
      ["Mapu chceš vložiť ako obrázok do prezentácie. Aký formát zvolíš?", K([["🧠", "mapa"], ["?"], ["📊", "prezentácia"]], "-"), ["PNG", "PDF", "TXT", "MP3"], "PDF sa hodí skôr na tlač."],
      ["Spolužiaci majú mapu iba vidieť, nie meniť. Aký odkaz im pošleš?", K([["🧠", "mapa"], ["🔗", "odkaz"], ["👥", "trieda"]], "-"), ["iba na čítanie", "na úpravy", "so svojím heslom", "na stiahnutie programu"], "Pri odkaze na úpravy by mapu mohol niekto pokaziť."],
      ["Čo urobí kláves Enter v editore máp?", K([["🟦", "uzol"], ["⌨️", "Enter"]], "-"), ["pridá uzol na rovnakej úrovni", "pridá uzol o úroveň nižšie", "zmaže celú mapu naraz", "zmení farbu pozadia"], "O úroveň nižšie pridáva kláves Tab."],
      ["Prečo hotovú mapu uložíš aj vo formáte programu?", K([["🖼️", "PNG"], ["🧠", "formát programu"]]), ["aby som ju mohol upravovať", "aby bola mapa farebnejšia", "aby ju nikto iný nevidel", "aby sa dala lepšie vytlačiť"], "Obrázok PNG sa už po vetvách upraviť nedá."],
      ["Čo si overíš, keď vyberáš bezplatný nástroj na mapy?", K([["🆓", "zadarmo"], ["🔍", "?"]], "-"), ["obmedzenia a export", "počet reklám v televízii", "farbu loga výrobcu", "vek autora programu"], "Bezplatná verzia môže dovoliť napríklad iba tri mapy."]
    ]),
    "6.4": H("6.3", "Tvoríme mapu", [
      ["Chceš pridať detail k vybranej vetve. Ktorý kláves stlačíš?", K([["🌿", "vetva"], ["⌨️", "?"], ["🌱", "detail"]], "-"), ["Tab", "Enter", "Delete", "Esc"], "Tab pridá podtému, teda uzol o úroveň hlbšie."],
      ["Čo zmizne, keď zmažeš hlavnú vetvu?", K([["🌿", "vetva"], ["🗑️", "zmazať"]], "-"), ["vetva aj jej podtémy", "iba nápis na vetve", "celá mapa aj so stredom", "iba farba vetvy"], "Podtémy na vetve visia, preto zmiznú spolu s ňou."],
      ["Koľko hlavných vetiev je ideálnych?", K([["🧠", "stred"], ["🌿", "?"]], "-"), ["4 až 7", "1 až 2", "15 až 20", "presne 10"], "Priveľa vetiev je neprehľadných, primálo tému nerozdelí."],
      ["Do ktorej kategórie patrí mikrofón?", K([["🎤", "mikrofón"], ["?"]], "-"), ["vstupné zariadenia", "výstupné zariadenia", "úložiská", "programy"], "Mikrofón posiela zvuk do počítača."],
      ["Ktorá dvojica je správne: hlavná vetva a jej podvetva?", K([["🌿", "hlavná"], ["🌱", "podvetva"]], "-"), ["Ovocie – jablko", "jablko – Ovocie", "jablko – hruška", "Ovocie – Zelenina"], "Hlavná vetva je kategória, podvetva konkrétny príklad."],
      ["Uzol má text: Procesor je časť, ktorá počíta. Ako ho opravíš?", K([["📜", "dlhý text"], ["?"], ["🏷️", "krátky"]], "-"), ["nechám iba slovo procesor", "zmenším na ňom písmo", "rozdelím ho na dve vety", "dám mu inú farbu"], "Na vetvy patria kľúčové slová, najviac tri."],
      ["Čo urobíš najprv, keď chceš uzol upraviť?", K([["?"], ["✏️", "úprava"]], "-"), ["kliknem naň", "uložím mapu", "stlačím Esc", "zmením stred"], "Úprava sa vždy týka vybraného uzla."]
    ]),
    "7.1": H("6.4", "Moja mapa", [
      ["Prečo si mapu na učenie nakreslíš radšej sám, ako by si čítal hotovú?", K([["✏️", "kreslím"], ["🧠", "pamäť"]], "-"), ["lepšie si učivo zapamätám", "hotové mapy sú zakázané", "nemusím poznať učivo", "ušetrím elektrinu"], "Pri tvorbe premýšľaš, čo je dôležité a čo s čím súvisí."],
      ["Odkiaľ zoberieš obsah mapy z dejepisu?", K([["?"], ["🗺️", "mapa"]], "-"), ["z učebnice a poznámok", "z názvu predmetu", "z reklamy na webe", "z farebných pasteliek"], "Vyberáš z nich hlavné časti a kľúčové slová."],
      ["Téma je Rastlina. Čo je vhodná hlavná vetva?", K([["🌱", "Rastlina"], ["?"]], "-"), ["časti rastliny", "zelená farba", "kvet ruže doma", "je to pekné"], "Hlavná vetva je väčšia časť témy, detaily patria pod ňu."],
      ["Koľko úrovní má mať mapa, z ktorej sa učíš?", K([["1️⃣", "stred"], ["2️⃣", "vetvy"], ["?"]], "-"), ["aspoň 3", "iba 1", "presne 2", "aspoň 10"], "Stred, hlavné vetvy a podrobnosti."],
      ["V hotovej mape je uzol s textom Podtéma. Čo to znamená?", K([["🧠", "mapa"], ["🏷️", "Podtéma"]], "-"), ["zabudol som ho vyplniť", "mapa je chránená", "je to hlavná téma", "mapa je dokončená"], "Doplň kľúčové slovo alebo uzol zmaž."],
      ["Ako si overíš, že sa z mapy vieš učivo?", K([["🗺️", "mapa"], ["🙈", "zakrytá"], ["?"]], "-"), ["nakreslím ju spamäti", "zmením jej farby", "vytlačím ju dvakrát", "pošlem ju kamarátovi"], "Porovnaj ju s originálom. Čo chýba, to si zopakuj."],
      ["Čo robíš až na konci tvorby mapy?", K([["🧠", "stred"], ["🌿", "vetvy"], ["🌱", "detaily"], ["?"]], "-"), ["farby, ikonky a export", "hlavnú tému v strede", "plán hlavných vetiev", "výber učiva"], "Najprv obsah, potom vzhľad."]
    ]),
    "7.2": H("7.1", "Edukačné programy", [
      ["Čo je simulácia?", K([["🌋", "sopka"], ["➡️"], ["💻", "model"]]), ["pokus v počítači", "kvíz s bodmi", "elektronická kniha", "program na písanie"], "Skúšaš, čo sa stane, keď zmeníš podmienky. Je to bezpečné a dá sa opakovať."],
      ["Chceš vidieť hviezdnu oblohu nad svojím mestom. Ktorý program otvoríš?", K([["🌌", "obloha"], ["?"]], "-"), ["Stellarium", "Duolingo", "Kahoot", "Scratch"], "Stellarium ukáže hviezdy a planéty v ktorýkoľvek deň."],
      ["Aplikácia pri chybe napíše iba Zle! Čo jej chýba?", T("❌ Zle!", ""), ["vysvetlenie chyby", "veselá hudba", "viac reklám", "väčšie písmo"], "Dobrá spätná väzba povie aj prečo."],
      ["Ktoré nesprávne odpovede sú v kvíze najlepšie?", K([["🅰️"], ["🅱️"], ["❔"], ["❔"]]), ["podobné tej správnej", "úplne nezmyselné", "oveľa kratšie", "všetky rovnaké"], "Inak sa dá správna odpoveď uhádnuť bez učenia."],
      ["Ako sa najlepšie učiť slovíčka v aplikácii?", K([["📱", "aplikácia"], ["🇬🇧", "slovíčka"]], "-"), ["každý deň desať minút", "raz za mesiac tri hodiny", "iba v noci pred testom", "stále dookola v jeden deň"], "Pamäti pomáha krátke a pravidelné opakovanie."],
      ["Na čo použiješ GeoGebru?", K([["📐", "GeoGebra"], ["?"]], "-"), ["na geometriu a grafy", "na úpravu fotiek", "na písanie e-mailov", "na strihanie videa"], "GeoGebra je program na matematiku."],
      ["Čo skutočný pokus naučí lepšie ako simulácia?", K([["🧪", "pokus"], ["💻", "simulácia"]]), ["zručnosť pri práci", "rýchle opakovanie", "bezpečnosť pri výbuchu", "pohľad na atómy"], "V skutočnom pokuse pracuješ rukami a zapájaš zmysly. Atómy zas ukáže simulácia."]
    ]),
    "8.1": H("7.2", "Informačný systém školy", [
      ["Čo ráno skontroluješ v EduPage, aby si vedel o zmenách?", K([["🌅", "ráno"], ["📱", "EduPage"], ["?"]], "-"), ["suplovanie", "jedálny lístok", "fotoalbum", "triednu knihu"], "Suplovanie prepisuje bežný rozvrh. Všímaj si aj zmenu učebne."],
      ["Známka z písomky má váhu 3, z aktivity váhu 1. Čo to znamená?", K([["📝", "váha 3"], ["🙋", "váha 1"]]), ["písomka ovplyvní priemer viac", "aktivita ovplyvní priemer viac", "písomka sa píše trikrát", "obe ovplyvnia priemer rovnako"], "Známka sa pri výpočte násobí svojou váhou."],
      ["Žiak zameškal 5 hodín zo 100 odučených. Koľko je to percent?", K([["📅", "100 hodín"], ["🤒", "5 zameškaných"]]), ["5 %", "20 %", "50 %", "95 %"], "5 : 100 · 100 = 5 %."],
      ["Kto ospravedlní tvoju neprítomnosť?", K([["🤒", "chorý žiak"], ["?"], ["🏫", "škola"]], "-"), ["rodič", "spolužiak", "školník", "ja sám"], "Rodič pošle cez systém elektronickú ospravedlnenku."],
      ["Prečo nevidíš známky svojich spolužiakov?", K([["👤", "ty"], ["🔒"], ["📊", "cudzie známky"]], "-"), ["sú to ich osobné údaje", "ešte nie sú zapísané", "systém je pokazený", "majú slabý internet"], "Každý vidí iba údaje, na ktoré má oprávnenie."],
      ["Píšeš v školskej učebni a hodina sa končí. Čo urobíš s EduPage?", K([["🏫", "učebňa"], ["💻", "EduPage"], ["🔔", "zvoní"]], "-"), ["odhlásim sa", "nechám ho otvorené", "vypnem iba monitor", "uložím heslo do prehliadača"], "Inak by tvoje známky a správy videl ďalší žiak."],
      ["Prišiel e-mail: EduPage zruší tvoj účet, napíš heslo. Čo to je?", T("Napíš heslo, inak účet zrušíme!", "📧"), ["phishing", "suplovanie", "ospravedlnenka", "aktualizácia"], "Škola heslo e-mailom nikdy nepýta. Povedz to učiteľovi."]
    ]),
    "8.2": H("8.1", "Elektronická kancelária", [
      ["Traja spolužiaci píšu referát v cloude. Aká je výhoda?", K([["👩"], ["👦"], ["👧"], ["☁️", "dokument"]]), ["píšu naraz do jednej verzie", "každý má inú verziu súboru", "netreba žiadny internet", "referát sa napíše sám"], "Netreba si posielať súbory a hľadať, ktorý je najnovší."],
      ["Niekto v spoločnom dokumente zmazal pol strany. Čo pomôže?", K([["📄", "dokument"], ["🗑️", "zmazané"], ["?"]], "-"), ["história verzií", "nový monitor", "väčšie písmo", "tmavý režim"], "Vráti dokument do staršej podoby."],
      ["Spolužiaci si majú dokument iba prečítať. Aké oprávnenie im dáš?", K([["📄", "dokument"], ["🔐", "?"], ["👥", "trieda"]], "-"), ["zobraziť", "upravovať", "vlastniť", "vymazať"], "Dávaj vždy najnižšie oprávnenie, ktoré stačí."],
      ["Čo platí rovnako ako vlastnoručný podpis?", K([["✍️", "podpis"], ["🟰"], ["?"]]), ["kvalifikovaný elektronický podpis", "meno a priezvisko na konci e-mailu", "odfotený podpis na obrázku", "prezývka v školskom chate"], "Vytvoríš ho občianskym preukazom s čipom."],
      ["Na ktorej stránke vybavíš veci s úradmi elektronicky?", K([["🏛️", "úrad"], ["💻", "?"]], "-"), ["slovensko.sk", "scratch.mit.edu", "edupage.org", "freeplane.org"], "Každý občan tam má aj elektronickú schránku."],
      ["Ako nájdeš čas na stretnutie, ktorý vyhovuje všetkým?", K([["👥", "štyria ľudia"], ["🗓️", "?"]], "-"), ["v zdieľanom kalendári", "v histórii verzií", "v nastavení myši", "v poštovom Koši"], "Vidno v ňom, kedy majú ostatní obsadené."],
      ["Aké riziko má práca v cloude?", K([["☁️", "cloud"], ["⚠️", "riziko"]], "-"), ["únik údajov pri zlom zdieľaní", "papiera sa minie oveľa viac ako inak", "dokument sa nedá nájsť", "text vidí iba jeden človek"], "Pomáha silné heslo, dvojfaktorové overenie a správne oprávnenia."]
    ]),
    "8.3": H("8.2", "Technológie v športe a umení", [
      ["Čo robí VAR vo futbale?", K([["⚽", "zápas"], ["📺", "VAR"], ["🧑‍⚖️", "rozhodca"]], "-"), ["pomáha rozhodcovi videom", "meria tep všetkých hráčov", "počíta divákov na štadióne", "zavlažuje trávnik"], "Rozhodca si môže spornú situáciu pozrieť znova."],
      ["Bežec prebehol 5 km za 30 minút. Aké mal tempo?", K([["🏃", "5 km"], ["⏱️", "30 min"]]), ["6 min/km", "5 min/km", "10 min/km", "35 min/km"], "30 : 5 = 6 minút na kilometer."],
      ["Aký je odhad maximálneho tepu 20-ročného športovca?", T("220 − vek", "❤️"), ["200", "220", "240", "180"], "220 − 20 = 200 úderov za minútu. Je to iba odhad."],
      ["Aký údaj o tebe nemá športová aplikácia zverejňovať?", K([["⌚", "hodinky"], ["🌐", "internet"]], "-"), ["kde behávam a bývam", "aký šport mám rád", "akú farbu majú tenisky", "ako sa volá aplikácia"], "Z trasy behu by cudzí človek zistil tvoju adresu."],
      ["Ako vie 3D tlačiareň pomôcť sochárovi?", K([["💻", "3D model"], ["🖨️", "3D tlačiareň"], ["?"]], "-"), ["vytlačí model sochy", "vymyslí názov sochy", "predá sochu na webe", "vyčistí starú sochu"], "Najprv vznikne 3D model v počítači, potom sa tlačí po vrstvách."],
      ["Chceš vidieť obrazy z galérie v Paríži a ostať doma. Čo použiješ?", K([["🏠", "doma"], ["?"], ["🖼️", "galéria"]], "-"), ["virtuálnu galériu", "cieľovú fotografiu", "krokomer", "jastrabie oko"], "Digitalizované diela si pozrieš cez internet."],
      ["O čom sa ľudia sporia pri obrázkoch, ktoré vytvorila umelá inteligencia?", K([["🤖", "AI"], ["🎨", "obrázok"], ["❔"]], "-"), ["kto je autorom diela", "či majú správny papier", "či svietia v tme", "koľko vážia"], "AI sa učila z diel iných ľudí, preto vznikajú otázky o autorských právach."]
    ])
  };
})();
