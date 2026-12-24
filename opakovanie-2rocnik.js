/* ===== OPAKOVANIE – otázky pre 2. ročník (gymrs.eu/opakovanie-2rocnik.js) =====
   Kľúč = hodina, v ktorej sa opakovanie zobrazí; z = hodina, z ktorej sú otázky.
   Otázka: [text, obrázok, [možnosti], vysvetlenie]. Správna odpoveď je vždy PRVÁ (žiakovi sa poradie premieša). */
window.OPAKOVANIE = (() => {
  const { K, W, T } = DURINA.H;
  const H = (z, nazov, L) => ({ z, nazov, min: 5, qs: L.map(([q, pic, o, why], i) => ({ id: "o" + (i + 1), q, pic, o, why })) });
  return {
    "1.4": H("1.3", "Základná doska a BIOS", [
      ["Čo sa spustí ako prvé po zapnutí počítača?", K([["🔌", "zapnutie"], ["?"], ["🪟", "systém"]], "-"), ["firmvér BIOS/UEFI", "operačný systém", "prehliadač webu", "antivírus"], "Firmvér urobí test hardvéru a potom nájde a spustí operačný systém."],
      ["Kam zasunieš samostatnú grafickú kartu?", K([["🎮", "grafická karta"], ["?"]], "-"), ["do slotu PCIe x16", "do slotu DIMM", "do pätice (socketu)", "do konektora SATA"], "DIMM je pre RAM, pätica pre procesor a SATA pre disky."],
      ["Hodiny v počítači sa po každom vypnutí vynulujú. Čo je asi vybité?", K([["🕐", "00:00"], ["🔋", "?"]], "-"), ["batéria CMOS", "batéria v myši", "zdroj počítača", "pamäť RAM"], "Batéria na základnej doske drží čas a nastavenia aj bez elektriny."],
      ["Prečo sa pred montážou dotkneš kovovej skrinky?", K([["✋", "ruka"], ["⚡"], ["🗄️", "skrinka"]], "-"), ["odvediem statickú elektrinu", "zistím teplotu procesora", "overím, či je počítač zapnutý", "zahrejem si prsty na montáž"], "Výboj, ktorý ani necítiš, môže zničiť čip."],
      ["Počítač má samostatnú grafiku. Kam zapojíš monitor?", K([["🖥️", "monitor"], ["🔌", "?"]], "-"), ["do portu grafickej karty", "do portu základnej dosky", "do konektora RJ-45", "do ľubovoľného portu USB-A"], "Inak by si používal pomalšiu integrovanú grafiku alebo by si nevidel nič."],
      ["Ktoré zariadenie je z pohľadu počítača vstupno-výstupné?", K([["➡️"], ["💻"], ["➡️"]]), ["externý disk", "čítačka kódov", "plotter", "gamepad"], "Na disk zapisuješ a zároveň z neho čítaš."],
      ["Chceš raz spustiť počítač z USB kľúča. Čo použiješ?", K([["💾", "USB kľúč"], ["?"], ["💻", "štart"]], "-"), ["jednorazové boot menu", "Správcu úloh vo Windows", "Prieskumníka súborov", "batériu CMOS"], "Otvoríš ho hneď po zapnutí, napríklad klávesom F12 alebo F11."]
    ]),
    "1.5": H("1.4", "Pamäte, procesor, RAM", [
      ["Ktorá pamäť je najrýchlejšia?", K([["🏎️"], ["?"]], "-"), ["registre procesora", "operačná pamäť RAM", "disk SSD NVMe", "vyrovnávacia pamäť cache"], "Poradie je registre, cache, RAM, SSD, HDD."],
      ["Čo robí v procesore ALU?", K([["🧠", "procesor"], ["🧮", "ALU"]], "-"), ["počíta a porovnáva", "ukladá súbory natrvalo", "chladí jadrá procesora", "pripája počítač k sieti"], "Je to aritmeticko-logická jednotka."],
      ["Vypadol prúd a nemal si uložený referát. Prečo zmizol?", K([["📝", "referát"], ["⚡", "výpadok"], ["❌"]], "-"), ["bol iba v stratovej pamäti RAM", "bol uložený iba na disku SSD", "vymazala ho cache procesora", "zmazal ho firmvér dosky"], "RAM bez napájania obsah stratí."],
      ["Čo znamená, že procesor má 8 jadier?", K([["🧠"], ["🧠"], ["🧠"], ["…"]]), ["má 8 častí pracujúcich naraz", "má takt presne 8 GHz", "má pamäť 8 GB RAM", "vykoná 8 inštrukcií denne"], "Takt v GHz je niečo iné, udáva počet taktov za sekundu."],
      ["Pri strihu videa je procesor na 100 %, RAM na 40 %. Čo pomôže?", K([["🧠", "100 %"], ["📏", "RAM 40 %"]]), ["výkonnejší procesor", "viac pamäte RAM", "väčší monitor", "druhý disk HDD"], "Úzkym hrdlom je časť, ktorá je vyťažená naplno."],
      ["Prečo sa program pred spustením načíta z disku do RAM?", K([["💽", "disk"], ["➡️"], ["🧩", "RAM"]]), ["RAM je oveľa rýchlejšia", "disk sa potom vypne", "RAM má väčšiu kapacitu", "na disku by sa zmazal"], "Procesor by na pomalý disk stále čakal."],
      ["Modul DDR5 nejde zasunúť do dosky s DDR4. Prečo?", K([["🧩", "DDR5"], ["❌"], ["🟩", "doska DDR4"]]), ["typy nie sú zameniteľné", "treba na neho viac zatlačiť", "modul je otočený opačne", "chýba mu ovládač"], "Zárez je na inom mieste a líši sa aj napätie."]
    ]),
    "1.6": H("1.5", "Pevný disk a pamäťové karty", [
      ["Prečo nemáš hýbať notebookom, keď pracuje jeho HDD?", K([["💻", "otras"], ["💽", "HDD"]], "-"), ["hlava môže poškodiť platňu", "disk sa rýchlejšie vybije", "súbory sa samy premiestnia", "zníži sa kapacita disku"], "Hlava sa vznáša tesne nad rotujúcou platňou."],
      ["Čo je fragmentácia?", K([["🧩"], ["⬜"], ["🧩"], ["⬜"], ["🧩"]]), ["súbor je rozdelený na viac miestach", "disk je rozdelený na oddiely C: a D:", "súbor je zašifrovaný po častiach", "súbor je uložený v dvoch kópiách"], "Hlava HDD potom musí skákať a čítanie trvá dlhšie."],
      ["Prečo SSD nepotrebuje klasickú defragmentáciu?", K([["💾", "SSD"], ["🚫", "hlava"]]), ["nemá pohyblivú hlavu", "nedá sa naň zapisovať", "súbory delí na polovicu", "má menšiu kapacitu"], "K častiam súboru sa dostane rovnako rýchlo, nech sú kdekoľvek."],
      ["Kamera nahráva 4K video. Podľa čoho vyberieš kartu?", K([["📹", "4K"], ["💳", "karta"]], "-"), ["podľa rýchlosti zápisu, napr. V30", "iba podľa kapacity, napr. 128 GB", "podľa farby a značky karty", "podľa veľkosti adaptéra na karte"], "Pomalá karta by nestíhala a nahrávanie by sa prerušilo."],
      ["Kúpil si disk 1 TB a Windows ukazuje asi 931 GB. Prečo?", K([["📦", "1 TB"], ["🪟", "931 GB"]]), ["Windows počíta po 1024", "disk je poškodený", "zvyšok zabral vírus", "predajca predal iný disk"], "Výrobca počíta po 1000, preto vyjde iné číslo."],
      ["Fotka má 4 MB. Koľko ich približne zmestíš na kartu 32 GB?", K([["📸", "4 MB"], ["💳", "32 GB"]]), ["asi 8 000", "asi 800", "asi 80 000", "asi 128"], "32 · 1024 : 4 = 8 192 fotiek."],
      ["Čo je výhoda M.2 NVMe oproti 2,5\" SATA SSD?", K([["💾", "M.2 NVMe"], ["💾", "SATA"]]), ["je rýchlejší a bez káblov", "je lacnejší a väčší", "má otáčajúce sa platne", "funguje aj bez napájania"], "Zasúva sa priamo do základnej dosky."]
    ]),
    "2.1": H("1.6", "Periférne zariadenia", [
      ["Čo je ovládač (driver)?", K([["🪟", "systém"], ["?"], ["🖨️", "tlačiareň"]], "-"), ["program na ovládanie zariadenia", "kábel medzi počítačom a tlačiarňou", "tlačidlo na zapnutie počítača", "ovládací panel na monitore"], "Systém cez neho so zariadením komunikuje."],
      ["V Správcovi zariadení svieti pri zvukovej karte žltý trojuholník. Čo skúsiš?", K([["🔊", "zvuk"], ["⚠️"]], "-"), ["preinštalovať ovládač", "vymeniť monitor", "vyčistiť klávesnicu", "zväčšiť rozlíšenie"], "Žltý trojuholník znamená problém s ovládačom."],
      ["Čo urobí OCR?", K([["📄", "sken"], ["➡️"], ["🔤", "text"]]), ["z obrázka rozpozná text", "vytlačí text na obe strany", "preloží text do angličtiny", "zväčší naskenovaný obrázok"], "Naskenovaný text potom môžeš upravovať."],
      ["Čím sa OLED líši od LCD?", K([["📺", "OLED"], ["📺", "LCD"]]), ["jeho pixely svietia samy", "má silnejšie podsvietenie", "nemá žiadne subpixely", "zobrazí iba čiernu a bielu"], "Preto vie zobraziť dokonale čiernu, pixel jednoducho zhasne."],
      ["USB prenáša 5 Gb/s. Koľko je to v bajtoch za sekundu?", K([["🔌", "5 Gb/s"], ["➡️"], ["?"]]), ["625 MB/s", "5 000 MB/s", "40 000 MB/s", "50 MB/s"], "5 Gb = 5 000 Mb a 5 000 : 8 = 625 MB."],
      ["Firma tlačí tisíce strán textu mesačne. Aká tlačiareň je vhodná?", K([["🏢", "firma"], ["📄", "tisíce strán"], ["?"]], "-"), ["laserová", "atramentová", "termotlačiareň", "3D tlačiareň"], "Tlačí rýchlo a cena za stranu je nízka."],
      ["Čo udáva pri myši hodnota DPI?", K([["🖱️", "myš"], ["📏", "DPI"]], "-"), ["jej citlivosť", "počet tlačidiel", "dĺžku kábla", "jej hmotnosť"], "Pri vyššom DPI prejde kurzor pri rovnakom pohybe väčšiu vzdialenosť."]
    ]),
    "2.2": H("2.1", "Súbory a priečinky", [
      ["Prišla ti príloha faktura.pdf.exe. Čo to je?", T("faktura.pdf.exe", "📎"), ["program", "dokument PDF", "archív", "obrázok"], "Rozhoduje posledná prípona. Takýto súbor nespúšťaj."],
      ["Premenuješ foto.jpg na foto.docx. Čo sa stane s obsahom?", K([["🖼️", "foto.jpg"], ["➡️"], ["📄", "foto.docx"]]), ["nezmení sa", "zmení sa na text", "vymaže sa", "zašifruje sa"], "Zmení sa iba to, akým programom ho Windows skúsi otvoriť."],
      ["Ktorá cesta je relatívna?", K([["📁"], ["➡️"], ["📄"]]), ["..\\Hudba\\hit.mp3", "C:\\Hudba\\hit.mp3", "D:\\hit.mp3", "C:\\Používatelia\\Eva"], "Absolútna cesta sa začína diskom, relatívna aktuálnym priečinkom."],
      ["Súbor potiahneš myšou z disku C: na USB kľúč. Čo sa stane?", K([["💽", "C:"], ["🖱️"], ["💾", "USB"]], "-"), ["vznikne kópia", "súbor sa presunie", "vznikne iba odkaz", "súbor sa zmaže"], "Na inom disku ťahanie kopíruje, na tom istom presúva."],
      ["Čo nájde hľadanie test?.txt?", T("test?.txt", "🔍"), ["test1.txt aj testA.txt", "test.txt aj test1.txt", "test12.txt aj testy.txt", "iba súbor test?.txt"], "Otáznik nahradí práve jeden znak, hviezdička ľubovoľný počet."],
      ["Súbor stlačením Shift + Delete…", K([["📄"], ["⌨️", "Shift + Del"], ["?"]], "-"), ["zmažeš natrvalo", "presunieš do Koša", "premenuješ", "skryješ"], "Kôš sa vynechá, preto s touto skratkou opatrne."],
      ["Súbor má 100 bajtov, na disku však zaberá 4 096. Prečo?", K([["📄", "100 B"], ["💽", "4 096 B"]]), ["disk prideľuje celé klastre", "súbor má na disku skrytú kópiu", "pripočítal sa aj obsah Koša", "disk je fragmentovaný"], "Aj najmenší súbor zaberie aspoň jeden klaster."]
    ]),
    "2.3": H("2.2", "Operačný systém", [
      ["Ktorá časť systému smie ako jediná priamo ovládať hardvér?", K([["📱", "aplikácie"], ["?"], ["⚙️", "hardvér"]], "-"), ["jadro (kernel)", "webový prehliadač", "grafické rozhranie", "správca súborov"], "Aplikácie ho o to žiadajú cez systémové volania."],
      ["Ako môže jedno jadro procesora zdanlivo vykonávať viac programov naraz?", K([["🎵"], ["🌐"], ["📝"], ["🧠", "1 jadro"]]), ["systém ich rýchlo strieda", "programy sa spoja do jedného", "každý má vlastný procesor", "bežia všetky v cloude"], "Prideľuje im krátke úseky času. Hovorí sa tomu multitasking."],
      ["RAM sa zaplnila. Čo systém použije, aby programy bežali ďalej?", K([["🧩", "RAM plná"], ["➡️"], ["💽", "?"]]), ["virtuálnu pamäť na disku", "pamäť grafickej karty", "súbory z Koša", "pamäť v myši"], "Časť obsahu odloží do stránkovacieho súboru, je to však pomalšie."],
      ["Film má 6 GB a na kľúč s FAT32 sa neskopíruje. Prečo?", K([["🎬", "6 GB"], ["❌"], ["💾", "FAT32"]]), ["súbor smie mať najviac 4 GB", "FAT32 nepodporuje video", "kľúč musí mať 32 GB", "film je chránený heslom"], "Pomôže formátovanie na exFAT, vymaže však obsah kľúča."],
      ["Na čo je v súborovom systéme žurnál?", K([["📓", "žurnál"], ["⚡", "výpadok"]], "-"), ["pomôže opraviť disk po výpadku", "zapisuje, aké weby si navštívil", "zrýchľuje pripojenie na internet", "ukladá heslá používateľov"], "Je to denník zmien, napríklad v NTFS alebo ext4."],
      ["Ktorý systém potrebuje riadiaca jednotka airbagu?", K([["🚗", "airbag"], ["⏱️", "milisekundy"]], "-"), ["real-time", "serverový", "jednoúlohový textový", "mobilný dotykový"], "Musí zaručiť reakciu v presne danom čase."],
      ["Čo znamená, že je systém proprietárny?", K([["🔒", "kód"], ["🏢", "výrobca"]]), ["kód patrí výrobcovi a je tajný", "kód si môže každý upraviť", "systém nemá grafické rozhranie", "systém je vždy zadarmo"], "Príkladom je Windows alebo macOS. Linux je open source."]
    ]),
    "2.4": H("2.3", "Prostredie Windows", [
      ["Čím sa zástupca na ploche líši od súboru?", K([["📄", "súbor"], ["↗️", "zástupca"]]), ["je to iba odkaz naň", "je to jeho kópia", "je to jeho záloha", "je to skrytý súbor"], "Spoznáš ho podľa malej šípky. Keď ho zmažeš, súbor ostane."],
      ["Čo ukazuje stavový riadok okna Prieskumníka?", K([["🗂️", "Prieskumník"], ["⬇️", "?"]], "-"), ["počet položiek", "hodiny a dnešný dátum", "silu signálu Wi-Fi", "spustené programy"], "Je na spodku okna. Hodiny a sieť sú na paneli úloh."],
      ["Ktorá skratka odfotí iba časť obrazovky?", K([["⌨️", "skratka"], ["✂️", "výrez"]], "-"), ["Win + Shift + S", "Ctrl + Shift + Esc", "Alt + F4", "Win + Tab"], "Výrez sa uloží do schránky a vložíš ho cez Ctrl + V."],
      ["Chceš mať vedľa seba dva dokumenty. Čo je najrýchlejšie?", K([["📄"], ["📄"]]), ["Win + šípka vľavo a vpravo", "zmenšiť písmo v oboch", "Win + L v prvom okne", "zatvoriť jeden z nich"], "Okno sa prichytí na polovicu obrazovky (Snap)."],
      ["Čo otvorí Win + X?", K([["⌨️", "Win + X"], ["?"]], "-"), ["ponuku pre pokročilých", "Prieskumníka súborov", "rýchle nastavenia zvuku", "históriu schránky"], "Nájdeš v nej Správcu zariadení, Správu diskov či Terminál."],
      ["Ikona antivírusu nie je na paneli úloh vidno. Kde ju hľadáš?", K([["🛡️", "ikona"], ["^", "?"]], "-"), ["pod šípkou v oblasti oznámení", "v Koši na pracovnej ploche", "v názve otvoreného okna", "v ponuke Vložiť vo Worde"], "Tam sú skryté programy bežiace na pozadí."],
      ["Čím sa minimalizované okno líši od zavretého?", K([["➖", "minimalizovať"], ["✖️", "zavrieť"]]), ["program beží ďalej", "program sa ukončil", "súbor sa uložil", "okno sa zmazalo"], "Vrátiš ho klikom na jeho ikonu na paneli úloh."]
    ]),
    "2.5": H("2.4", "Systémové nástroje", [
      ["Po inštalácii ovládača začal počítač padať. Ktorý nástroj ho vráti do stavu predtým?", K([["💿", "ovládač"], ["💥"], ["⏪", "?"]], "-"), ["Obnovovanie systému", "Vyčistenie disku", "Prehliadač udalostí", "Správa diskov"], "Použije bod obnovenia, tvoje dokumenty ostanú."],
      ["Čo urobí Windows s diskom SSD pri optimalizácii?", K([["💾", "SSD"], ["⚙️"]], "-"), ["pošle mu príkaz TRIM", "poukladá časti súborov za seba", "vymaže z neho dokumenty", "zmenší jeho kapacitu"], "Poukladanie častí, teda defragmentácia, sa robí iba na HDD."],
      ["Ako správne odstrániš program?", K([["💿", "program"], ["🗑️", "?"]], "-"), ["Nastavenia › Aplikácie › Odinštalovať", "zmažem jeho priečinok v Program Files", "zmažem jeho ikonu z pracovnej plochy", "vysypem Kôš a reštartujem počítač"], "Zmazaním priečinka by v systéme ostali zvyšky."],
      ["Počítač štartuje päť minút. Čo skontroluješ najskôr?", K([["🐌", "štart"], ["?"]], "-"), ["aplikácie pri spustení", "rozlíšenie monitora", "veľkosť Koša", "jazyk klávesnice"], "Zbytočné vypneš v Správcovi úloh, antivírus nechaj zapnutý."],
      ["Ktorý príkaz v okne Spustiť otvorí Správcu zariadení?", T("Win + R", "⌨️"), ["devmgmt.msc", "diskmgmt.msc", "msinfo32", "cleanmgr"], "dev je od device, zariadenie. diskmgmt.msc je Správa diskov."],
      ["Koľko voľného miesta je dobré nechať na systémovom disku?", K([["💽", "disk C:"], ["⬜", "?"]], "-"), ["aspoň 10 až 15 %", "stačí 1 %", "aspoň 60 %", "žiadne netreba"], "Bez neho sa systém spomalí a nevie sa aktualizovať."],
      ["Kde nájdeš záznamy o chybách systému?", K([["⚠️"], ["📓", "?"]], "-"), ["v Prehliadači udalostí", "v Správcovi súborov", "v Senzore úložiska", "v ponuke Prispôsobenie"], "Pomôže zistiť, kedy a prečo sa chyba stala."]
    ]),
    "2.6": H("2.5", "Linux", [
      ["Čo presne je Linux?", K([["🐧", "Linux"], ["?"]], "-"), ["jadro operačného systému", "kancelársky balík", "grafické prostredie", "programovací jazyk"], "Jadro spolu s programami a prostredím tvorí distribúciu, napríklad Ubuntu."],
      ["Ako vyskúšaš Linux bez toho, aby si menil disk?", K([["💻", "Windows"], ["🐧", "Linux?"]]), ["cez Live USB", "cez Kôš", "cez súbor .exe", "cez obnovu systému"], "Systém sa spustí priamo z kľúča."],
      ["Ktorý príkaz vypíše obsah aktuálneho adresára?", T("$ _", "⌨️"), ["ls", "pwd", "cd", "mkdir"], "pwd ukáže, kde si, cd ťa presunie a mkdir vytvorí adresár."],
      ["Prečo si pri príkaze rm dávaš pozor?", T("$ rm subor.txt", "⚠️"), ["maže natrvalo, bez Koša", "zašifruje celý disk", "premenuje všetky súbory", "vypne počítač"], "Súbor sa už nedá jednoducho vrátiť."],
      ["Čo robí slovo sudo pred príkazom?", T("$ sudo apt upgrade", "🔑"), ["dá dočasné práva správcu", "spustí príkaz potichu", "zopakuje posledný príkaz", "ukončí terminál"], "Trvalý správca systému sa volá root."],
      ["Kde sú v Linuxe osobné súbory používateľa Eva?", K([["👩", "Eva"], ["📁", "?"]], "-"), ["/home/eva", "C:\\Eva", "/etc/eva", "/tmp/eva"], "V /etc sú nastavenia, v /tmp dočasné súbory. Disk C: Linux nemá."],
      ["V adresári sú súbory Plan.txt a plan.txt. Je to možné?", K([["📄", "Plan.txt"], ["📄", "plan.txt"]]), ["áno, rozlišuje veľkosť písmen", "nie, sú to rovnaké mená", "áno, ale jeden je skrytý", "nie, bodka je zakázaná"], "Windows by také dve mená v jednom priečinku nedovolil."]
    ]),
    "3.1": H("2.6", "Android a iOS", [
      ["Ktoré jadro používa Android?", K([["🤖", "Android"], ["?"]], "-"), ["Linux", "Windows NT", "XNU", "MS-DOS"], "XNU je jadro systémov od Apple."],
      ["Prečo iPhony dostanú aktualizáciu naraz, ale telefóny s Androidom nie?", K([["🍏", "iOS"], ["🤖", "Android"]]), ["Android upravuje každý výrobca", "Android sa nedá aktualizovať", "iOS má menej používateľov", "Android nemá pripojenie na internet"], "Výrobca musí novú verziu najprv prispôsobiť svojmu modelu."],
      ["Baterka žiada prístup ku kontaktom. Čo urobíš?", K([["🔦", "baterka"], ["📇", "kontakty?"]], "-"), ["nepovolím, nepotrebuje ich", "povolím, inak nesvieti", "povolím iba cez víkend", "pošlem jej iba jeden kontakt"], "Povoľ iba to, čo aplikácia potrebuje na svoju činnosť."],
      ["Kedy má mapa dostať prístup k polohe?", K([["🗺️", "mapa"], ["📍", "poloha"]], "-"), ["iba pri používaní", "stále, aj na pozadí", "nikdy", "iba v noci"], "Navigácia ju potrebuje, sledovať ťa celý deň však nemusí."],
      ["Ako spoznáš falošnú aplikáciu banky v obchode?", K([["🏦", "app 1"], ["🏦", "app 2"]]), ["neznámy vývojár, málo stiahnutí", "má veľa recenzií a stiahnutí", "vydala ju priamo tvoja banka", "odkaz na ňu je na webe banky"], "Názov aj ikonu môže podvodník napodobniť."],
      ["Čo je smishing?", K([["📱", "SMS"], ["🔗", "odkaz"]], "-"), ["podvodná SMS s odkazom", "zámok obrazovky tvárou", "záloha do cloudu", "úsporný režim batérie"], "Názov vznikol zo slov SMS a phishing."],
      ["Výrobca ukončil podporu telefónu. Čo je najväčšie riziko?", K([["📱", "starý"], ["⛔", "podpora"]], "-"), ["nedostane bezpečnostné opravy", "nedá sa s ním telefonovať", "stratí všetky fotky", "zmení sa mu operátor"], "Nové diery v systéme už nikto neopraví."]
    ]),
    "3.2": H("3.1", "Zásady prezentácie", [
      ["Čo ti v PowerPointe naraz zmení farby, písma aj pozadie?", K([["🎨"], ["🔤"], ["🖼️"], ["?"]]), ["motív", "prechod", "rozloženie", "poznámky"], "Nájdeš ho na karte Návrh."],
      ["Ktorý kláves počas prezentácie zobrazí čiernu obrazovku?", K([["📽️"], ["⌨️", "?"], ["⬛"]], "-"), ["B", "F5", "Esc", "Tab"], "Hodí sa, keď chceš, aby sa publikum pozeralo na teba."],
      ["Aký kontrast má mať text a pozadie?", K([["🔤", "text"], ["⬜", "pozadie"]]), ["aspoň 4,5 : 1", "aspoň 1 : 1", "presne 2 : 1", "najviac 3 : 1"], "Čierny text na bielej má 21 : 1."],
      ["Publikum nemá vidieť tvoje poznámky, ty áno. Čo zapneš?", K([["💻", "poznámky"], ["📽️", "snímka"]]), ["prezentačné zobrazenie", "radič snímok", "tablu animácií", "normálne zobrazenie"], "Spustíš ho aj skratkou Alt + F5."],
      ["Prečo na snímku nedáš celý text, ktorý chceš povedať?", K([["📄", "veľa textu"], ["👥", "publikum"]], "-"), ["ľudia čítajú a nepočúvajú", "PowerPoint ho nedovolí vložiť", "projektor by sa prehrial", "text by zmenil motív"], "Na snímke stačia kľúčové slová."],
      ["Obrázok na snímke je roztiahnutý do šírky. Aká je to chyba?", K([["🖼️"], ["↔️"], ["🖼️🖼️"]]), ["zdeformovaný obrázok", "slabý kontrast", "priveľa písiem", "chýbajúci zdroj"], "Veľkosť meň za roh, aby ostal pomer strán."],
      ["Kde rýchlo zmeníš poradie všetkých snímok?", K([["1️⃣"], ["3️⃣"], ["2️⃣"]], "-"), ["v radiči snímok", "v poznámkach", "na karte Návrh", "v režime prezentácie"], "Vidíš tam všetky snímky ako miniatúry a môžeš ich ťahať."]
    ]),
    "3.3": H("3.2", "Animácie a odkazy", [
      ["Čím sa líši prechod od animácie?", K([["📄➡️📄", "prechod"], ["⭐", "animácia"]]), ["prechod je medzi snímkami", "prechod hýbe jedným objektom", "animácia mení celú snímku", "animácia funguje iba so zvukom"], "Animácia je efekt jedného objektu na snímke."],
      ["Text sa má objaviť presne vtedy, keď o ňom začneš hovoriť. Aké spustenie zvolíš?", K([["🗣️"], ["🖱️", "?"], ["🔤"]], "-"), ["Pri kliknutí", "S predchádzajúcou", "Po predchádzajúcej", "Automaticky po 1 s"], "Tempo tak určuješ ty."],
      ["Obrázok a jeho popis majú vletieť naraz. Čo nastavíš popisu?", K([["🖼️"], ["➕"], ["🔤"]]), ["S predchádzajúcou", "Pri kliknutí", "Po predchádzajúcej", "Bez animácie"], "Spustí sa v tom istom okamihu ako animácia pred ním."],
      ["Kde zmeníš poradie animácií na snímke?", K([["1️⃣", "nadpis"], ["2️⃣", "graf"], ["3️⃣", "text"]]), ["v Table animácií", "v radiči snímok", "v poznámkach", "na karte Prechody"], "Je na karte Animácie."],
      ["Klikáš na odkaz pri úprave snímky a nič sa nedeje. Prečo?", K([["🔗", "odkaz"], ["🖱️", "klik"], ["❔"]], "-"), ["funguje až v režime prezentácie", "odkaz môže byť iba na obrázku", "odkazy sú v PowerPointe platené", "treba najprv zmeniť motív"], "Prezentáciu spusti klávesom F5."],
      ["Robíš menu s kapitolami. Kam má viesť tlačidlo Domov v každej kapitole?", K([["🏠", "Domov"], ["➡️"], ["?"]]), ["na snímku s menu", "na poslednú snímku", "na webovú stránku školy", "na nasledujúcu snímku"], "Poslucháč sa tak vždy vráti na rozcestník."],
      ["Ktorá skupina animácií nechá objekt zmiznúť?", K([["⭐"], ["➡️"], ["💨"]]), ["ukončovacia", "vstupná", "zvýraznenie", "dráha pohybu"], "Vstupná ho naopak zobrazí."]
    ]),
    "4.1": H("3.3", "Moja prezentácia", [
      ["Koľko snímok je primeraných na 7 minút?", K([["⏱️", "7 minút"], ["📊", "?"]], "-"), ["6 až 10", "2 až 3", "20 až 25", "aspoň 40"], "Počítaj približne jednu snímku na minútu."],
      ["Kedy si zapisuješ zdroje?", K([["🔎", "hľadanie"], ["📝", "?"]], "-"), ["hneď, keď z nich čerpám", "až po odprezentovaní", "iba keď sa opýta učiteľ", "zdroje netreba uvádzať"], "Neskôr by si ich už ťažko dohľadal."],
      ["Čo patrí do zhrnutia?", K([["📊", "jadro"], ["📌", "zhrnutie"], ["📚", "zdroje"]], "-"), ["hlavné myšlienky prezentácie", "nové informácie k téme", "meno autora a trieda", "zoznam použitých obrázkov"], "Nič nové tam už nepridávaj."],
      ["Ktorý bod je napísaný heslovite?", K([["📌"], ["📌"], ["📌"], ["📌"]]), ["sopka: magma, kráter, láva", "Sopka je miesto, kde vychádza magma.", "Láva sa tvorí vtedy, keď magma vytečie.", "Teraz vám porozprávam o kráteri."], "Celé vety povieš, na snímke stačia slová."],
      ["Obrázok k téme Delfíny je západ slnka nad morom. Čo je zle?", K([["🐬", "téma"], ["🌅", "obrázok"]]), ["nesúvisí s témou", "je príliš farebný", "nemá animáciu", "je v zlom formáte"], "Obrázok má tému vysvetľovať, nie iba zdobiť."],
      ["Čo ti dá nácvik so stopkami?", K([["🗣️", "nácvik"], ["⏱️"]], "-"), ["viem, či sa zmestím do času", "prezentácia bude mať menej chýb", "snímky sa samy posunú", "netreba potom poznámky"], "Podľa výsledku niečo skrátiš alebo doplníš."],
      ["Čo je dobré sebahodnotenie?", K([["🪞"], ["📝", "?"]], "-"), ["čo sa podarilo a čo zlepším", "že to bolo celkom fajn", "akú známku chcem dostať", "kto mal horšiu prezentáciu"], "Konkrétne body ti pomôžu nabudúce."]
    ]),
    "4.2": H("4.1", "Komprimácia dát", [
      ["Kedy smieš použiť iba bezstratovú kompresiu?", K([["📄", "zmluva"], ["🖼️", "fotka"], ["🎵", "hudba"]]), ["pri textovom dokumente", "pri fotke z dovolenky", "pri hudbe do mobilu", "pri videu na web"], "V texte nesmie zmiznúť ani jediný znak."],
      ["RLE zápis 3X2Y1Z znamená…", T("3X2Y1Z", "🗜️"), ["XXXYYZ", "XYZXYX", "XXYYYZ", "XXXYYZZ"], "Číslo udáva, koľkokrát sa znak opakuje."],
      ["Ktorý reťazec RLE predĺži?", K([["🔤"], ["🔤"], ["🔤"], ["🔤"]]), ["ABCDEF", "AAAAAA", "BBBBCC", "AAABBB"], "Bez opakovania pridá ku každému znaku číslo 1: 1A1B1C1D1E1F."],
      ["Ako Huffmanovo kódovanie šetrí miesto?", K([["🔤", "častý"], ["🔤", "zriedkavý"]]), ["častým znakom dá kratší kód", "zriedkavé znaky úplne vynechá", "všetkým znakom dá rovnaký kód", "nahradí slová obrázkami"], "Zriedkavé znaky majú dlhší kód, ale vyskytujú sa málo."],
      ["Čo použije slovníková metóda, keď sa text zopakuje?", T("mám ťa rád, mám ťa rád", "📖"), ["odkaz na jeho prvý výskyt", "jeho kópiu zapísanú odzadu", "farebné označenie opakovania", "skratku z prvých písmen"], "Odkaz hovorí, o koľko sa vrátiť a koľko znakov prevziať."],
      ["Súbor zo 60 MB klesol na 15 MB. Aký je kompresný pomer?", K([["📁", "60 MB"], ["🗜️", "15 MB"]], "-"), ["4 : 1", "1 : 4", "45 : 1", "6 : 1"], "Pôvodná veľkosť : nová veľkosť = 60 : 15."],
      ["Fotku JPEG si 20-krát otvoril, upravil a uložil. Čo sa stalo?", K([["🖼️"], ["🔁", "20×"], ["🖼️", "?"]], "-"), ["kvalita sa postupne zhoršila", "kvalita sa postupne zlepšila", "súbor má 20-krát viac pixelov", "fotka sa zmenila na PNG"], "Pri každom uložení sa časť údajov znova zahodí."]
    ]),
    "5.1": H("4.2", "Komprimačné programy", [
      ["Čo je archív SFX?", T("projekt.exe", "🗜️"), ["archív, ktorý sa rozbalí sám", "archív rozdelený na viac častí", "archív chránený heslom", "archív iba pre Linux"], "Príjemca nepotrebuje žiadny komprimačný program."],
      ["E-mail dovolí prílohu 20 MB, archív má 50 MB. Čo v 7-Zip nastavíš?", K([["🗜️", "50 MB"], ["📧", "limit 20 MB"]]), ["rozdelenie na zväzky", "zašifrovanie názvov", "nižšiu kompresiu", "formát SFX"], "Vzniknú menšie časti, ktoré pošleš postupne."],
      ["Ako pošleš heslo k zašifrovanému archívu?", K([["🗜️", "e-mailom"], ["🔑", "?"]]), ["inou cestou, napríklad SMS", "v tom istom e-maile pod prílohou", "v názve archívu", "v textovom súbore v archíve"], "Kto získa e-mail, nezíska tak zároveň aj heslo."],
      ["Ktorý súbor sa v ZIP zmenší najviac?", K([["📄"], ["🖼️"], ["🎬"], ["🎵"]]), ["dlhý textový súbor", "fotka JPEG z mobilu", "video MP4", "skladba vo formáte MP3"], "Ostatné tri sú už skomprimované."],
      ["Čo robí v Linuxe program tar?", T("zaloha.tar.gz", "🐧"), ["spojí súbory do jedného", "zašifruje súbory heslom", "nájde stratené súbory", "stiahne súbory z internetu"], "Skomprimuje ich až gzip."],
      ["Prečo zašifruješ aj názvy súborov v archíve?", K([["🗜️", "archív"], ["👀", "zoznam"]]), ["aj názov môže prezradiť obsah", "archív bude oveľa menší", "rozbalenie bude rýchlejšie", "bez toho sa heslo nepoužije"], "Napríklad názov lekarska-sprava-Novak.pdf povie dosť."],
      ["Čo urobíš s archívom pred odoslaním dôležitého projektu?", K([["🗜️"], ["?"], ["📧"]], "-"), ["otestujem, či sa rozbalí", "zmením mu príponu", "zbalím ho ešte raz", "vymažem pôvodné súbory"], "Poškodený archív by príjemca neotvoril."]
    ]),
    "5.2": H("5.1", "Typy sietí", [
      ["Mesto prepojí svoje úrady do jednej siete. Aký typ to je?", K([["🏛️"], ["🏛️"], ["🏛️"], ["🏙️", "mesto"]], "-"), ["MAN", "PAN", "LAN", "WLAN"], "PAN má pár metrov, LAN jednu budovu, WAN štáty a kontinenty."],
      ["Kábel jedného počítača v hviezde sa prerušil. Kto stratí spojenie?", K([["💻"], ["💻"], ["🔀", "switch"], ["💻"]], "-"), ["iba tento počítač", "všetky počítače", "iba susedné počítače", "nikto"], "Celú hviezdu vyradí až porucha switchu."],
      ["Čo je slabinou zbernice?", K([["💻"], ["💻"], ["💻"]], "-"), ["prerušený kábel vyradí celú sieť", "potrebuje najviac káblov zo všetkých", "každý počítač musí byť serverom", "funguje iba cez Wi-Fi"], "Všetci zdieľajú jeden spoločný kábel."],
      ["Prečo má internet štruktúru podobnú mriežke?", K([["🔀"], ["🔀"], ["🔀"]], "-"), ["pri poruche existuje iná cesta", "je to najlacnejšie riešenie", "stačí naň jeden dlhý kábel", "netreba žiadne smerovače"], "Viac ciest znamená väčšiu odolnosť."],
      ["Dvaja spolužiaci si priamo zdieľajú súbory bez servera. Aký je to model?", K([["💻"], ["🔁"], ["💻"]], "-"), ["peer-to-peer", "klient – server", "extranet", "intranet"], "Obaja sú rovnocenní, každý ponúka aj prijíma."],
      ["Školský web EduPage a tvoj mobil. Kto je klient?", K([["📱", "mobil"], ["🗄️", "EduPage"]], "-"), ["mobil", "EduPage", "obaja", "nikto"], "Klient o službu žiada, server ju poskytuje."],
      ["Čo je extranet?", K([["🏢", "firma"], ["🤝", "partner"]], "-"), ["časť intranetu pre partnerov", "druhý názov pre internet", "sieť iba medzi satelitmi", "bezdrôtová sieť v byte"], "Intranet je naopak len pre ľudí z organizácie."]
    ]),
    "5.3": H("5.2", "Káble UTP a RJ-45", [
      ["Prečo sú žily v UTP krútené do párov?", K([["🧵", "pár"], ["📻", "rušenie"]]), ["znižuje to rušenie", "kábel je potom lacnejší", "kábel sa dá dlhšie natiahnuť", "ľahšie sa farebne odlíšia"], "Rušenie sa v oboch žilách páru navzájom vyruší."],
      ["Potrebuješ spojiť budovy vzdialené 800 m. Aký kábel zvolíš?", K([["🏢"], ["📏", "800 m"], ["🏢"]], "-"), ["optický", "UTP Cat5e", "UTP Cat6a", "FTP"], "Krútená dvojlinka má najdlhší úsek 100 m."],
      ["Jeden koniec kábla je T568B aj druhý T568B. Aký je to kábel?", K([["🔌", "T568B"], ["🔌", "T568B"]], "-"), ["priamy", "krížený", "koaxiálny", "optický"], "Krížený má jeden koniec A a druhý B."],
      ["Čím sa STP líši od UTP?", K([["🛡️", "STP"], ["🧵", "UTP"]]), ["má tienenie", "má menej žíl", "prenáša svetlo", "nemá konektor"], "Hodí sa tam, kde je silné rušenie, napríklad vo výrobe."],
      ["Koľko žíl musíš zasunúť do konektora RJ-45?", K([["🔌", "RJ-45"], ["?"]], "-"), ["8", "4", "6", "2"], "Sú to 4 páry, každá žila má svoj pin."],
      ["Čo prenáša optický kábel?", K([["🧵", "optika"], ["?"]], "-"), ["svetlo", "elektrický prúd", "rádiové vlny", "zvuk"], "Preto ho elektrické rušenie neovplyvní."],
      ["Nakrimpoval si kábel. Čo urobíš skôr, ako ho použiješ?", K([["🔧", "krimpovanie"], ["?"], ["💻"]], "-"), ["overím ho testerom", "skrátim ho o jeden meter", "omotám ho páskou", "ponorím ho do vody"], "Tester odhalí prerušenú alebo prehodenú žilu."]
    ]),
    "5.4": H("5.3", "NIC, hub, switch", [
      ["Akú dĺžku má MAC adresa?", T("3C-52-82-1A-7F-09", "🏷️"), ["48 bitov", "32 bitov", "128 bitov", "8 bitov"], "Je to 6 bajtov zapísaných šestnástkovo. 32 bitov má IPv4."],
      ["Prečo je switch lepší ako hub?", K([["🔀", "switch"], ["📢", "hub"]]), ["pošle rámec iba príjemcovi", "pošle rámec na všetky porty", "nepotrebuje elektrinu", "prideľuje IP adresy"], "Pri hube všetci dostávajú všetko a vznikajú kolízie."],
      ["Ako sa switch naučí, kde je ktoré zariadenie?", K([["💻", "rámec"], ["🔀", "MAC tabuľka"]], "-"), ["zapíše si zdrojovú MAC adresu", "opýta sa poskytovateľa internetu", "správca ich zadá ručne", "prečíta si názov počítača"], "K adrese si pridá port, z ktorého rámec prišiel."],
      ["Switch cieľovú MAC adresu nepozná. Čo urobí?", K([["🔀", "switch"], ["❔", "cieľ"]], "-"), ["pošle rámec na ostatné porty", "rámec hneď zahodí", "vypne sa a reštartuje", "vráti rámec odosielateľovi"], "Hovorí sa tomu zaplavenie. Po odpovedi sa už cieľ naučí."],
      ["Čo prezradia prvé 3 bajty MAC adresy?", T("3C-52-82 | 1A-7F-09", "🏷️"), ["výrobcu karty", "mesto používateľa", "rýchlosť siete", "heslo Wi-Fi"], "Zvyšné 3 bajty odlišujú jednotlivé karty."],
      ["Ktorý príkaz vo Windows ukáže MAC adresu?", T("C:\\> ?", "⌨️"), ["ipconfig /all", "ping", "tracert", "nslookup"], "Hľadaj riadok Fyzická adresa."],
      ["Čo pripojí mobily a notebooky k sieti bezdrôtovo?", K([["📱"], ["💻"], ["📡", "?"]], "-"), ["prístupový bod", "hub", "tester káblov", "zdroj napájania"], "Doma býva súčasťou routera."]
    ]),
    "5.5": H("5.4", "IP, maska, brána, DNS", [
      ["Čo robí DNS?", K([["🔤", "www.skola.sk"], ["?"], ["🔢", "IP"]], "-"), ["preloží meno na IP adresu", "pridelí počítaču IP adresu", "zašifruje prenos údajov", "meria rýchlosť pripojenia"], "Prideľovanie adries má na starosti DHCP."],
      ["Ktorá adresa nemôže byť platná IPv4?", K([["🔢"], ["🔢"], ["🔢"], ["🔢"]]), ["192.168.300.5", "10.0.0.1", "172.16.4.9", "8.8.8.8"], "Každý oktet môže mať hodnotu iba 0 až 255."],
      ["Koľko počítačov sa zmestí do siete /24?", T("192.168.5.0/24", "🌐"), ["254", "256", "24", "255"], "Na hostiteľa ostáva 8 bitov: 256 − 2 = 254. Adresu siete a broadcast nepridelíš."],
      ["Počítač má adresu 169.254.10.3. Čo to znamená?", T("169.254.10.3", "⚠️"), ["nedostal adresu z DHCP", "je priamo na internete", "je to adresa routera", "má vírus"], "Pridelil si ju sám. Skontroluj kábel a DHCP server."],
      ["Môžu spolu počítače 192.168.1.10/24 a 192.168.2.10/24 komunikovať priamo?", K([["💻", "…1.10"], ["💻", "…2.10"]]), ["nie, sú v rôznych sieťach", "áno, majú rovnakú masku", "áno, líšia sa iba o jedna", "nie, adresy sú neplatné"], "Potrebujú medzi sebou router."],
      ["Ping na 8.8.8.8 ide, www.sme.sk sa neotvorí. Kde je asi chyba?", K([["✅", "8.8.8.8"], ["❌", "www.sme.sk"]]), ["v nastavení DNS", "v sieťovom kábli", "v bráne", "v maske"], "Spojenie funguje, iba meno sa nepreloží na adresu."],
      ["Akú úlohu má predvolená brána?", K([["💻", "počítač"], ["🚪", "brána"], ["🌐", "internet"]], "-"), ["posiela dáta do iných sietí", "prekladá mená na adresy", "ukladá heslá k Wi-Fi", "prideľuje MAC adresy"], "Bránou je zvyčajne domáci alebo školský router."]
    ]),
    "5.6": H("5.5", "Smerovač (router)", [
      ["Na čo slúži NAT?", K([["💻"], ["📱"], ["📡", "NAT"], ["🌐"]], "-"), ["viac zariadení má jednu verejnú IP", "prekladá názvy webov na IP adresy", "zosilňuje signál Wi-Fi v byte", "blokuje reklamy na stránkach"], "Súkromné adresy sa na internete nesmerujú, router ich preto preloží."],
      ["Podľa čoho router vyberie, kam pošle paket?", K([["📦", "paket"], ["📡", "?"], ["➡️"]], "-"), ["podľa smerovacej tabuľky", "podľa MAC tabuľky", "podľa mena súboru", "podľa veľkosti paketu"], "MAC tabuľku používa switch."],
      ["Čo zabráni tomu, aby paket blúdil sieťou donekonečna?", K([["📦"], ["📡"], ["📡"], ["📡"]], "-"), ["hodnota TTL", "maska siete", "heslo Wi-Fi", "protokol DHCP"], "Každý router ju zníži o 1, pri nule paket zahodí."],
      ["Čo na novom domácom routeri zmeníš ako prvé?", K([["📡", "nový router"], ["🔧", "?"]], "-"), ["heslo administrátora", "farbu kontroliek", "jeho umiestnenie", "dĺžku kábla"], "Predvolené heslá sú verejne známe."],
      ["Ktoré zabezpečenie Wi-Fi zvolíš?", K([["📶", "Wi-Fi"], ["🔒", "?"]], "-"), ["WPA3", "WEP", "WPS", "žiadne"], "WEP je prelomené a WPS treba vypnúť."],
      ["Ktorá adresa je súkromná?", K([["🔢"], ["🔢"], ["🔢"], ["🔢"]]), ["192.168.1.20", "8.8.8.8", "195.12.40.7", "1.1.1.1"], "Adresy 192.168.x.x sa používajú iba vo vnútornej sieti."],
      ["Router nenájde cieľovú sieť v tabuľke. Kam paket pošle?", T("0.0.0.0/0", "📡"), ["na predvolenú cestu", "späť odosielateľovi", "na všetky porty", "do Koša"], "Predvolená cesta zvyčajne vedie k poskytovateľovi."]
    ]),
    "6.1": H("5.6", "Realizácia siete", [
      ["Prečo má tlačiareň dostať statickú adresu?", K([["🖨️", "tlačiareň"], ["📌", "adresa"]], "-"), ["počítače ju vždy nájdu na nej", "tlačí potom rýchlejšie", "nepotrebuje sieťový kábel", "šetrí sa tak toner"], "Adresa z DHCP by sa mohla časom zmeniť."],
      ["DHCP prideľuje .100 až .200. Ktorú adresu dáš tlačiarni?", T("DHCP: .100 – .200", "🖨️"), [".50", ".150", ".100", ".200"], "Statická adresa má byť mimo rozsahu, aby ju nedostal niekto iný."],
      ["Do ktorého portu routera ide kábel od poskytovateľa?", K([["🌐", "poskytovateľ"], ["🔌", "?"], ["📡", "router"]], "-"), ["WAN", "LAN 1", "USB", "HDMI"], "Do portov LAN sa zapája switch a počítače."],
      ["Čo spravíš skôr, ako začneš ťahať káble?", K([["?"], ["🧵", "káble"], ["✅", "test"]], "-"), ["návrh a adresný plán", "test spojenia", "dokumentáciu siete", "heslo pre hostí"], "Plán ukáže, koľko portov, káblov a adries treba."],
      ["V učebni ide tlačiareň, internet nie. Kde hľadáš chybu?", K([["🖨️", "✅"], ["🌐", "❌"]]), ["v bráne alebo porte WAN", "v sieťovej karte počítača", "v kábli k tlačiarni", "v klávesnici počítača"], "Vnútorná sieť funguje, problém je na ceste von."],
      ["Ako overíš, že počítač vidí tlačiareň 192.168.10.50?", K([["💻"], ["❔"], ["🖨️", ".50"]], "-"), ["ping 192.168.10.50", "ipconfig 192.168.10.50", "nslookup tlačiareň", "print 192.168.10.50"], "Ak príde odpoveď, spojenie funguje."],
      ["Čo vznikne na konci, aby sa v sieti vyznal aj ďalší správca?", K([["🔧", "zapojené"], ["✅", "otestované"], ["?"]], "-"), ["dokumentácia", "záloha hier", "nová topológia", "druhý router"], "Patrí do nej schéma, adresy a nastavenia, heslá ulož bezpečne."]
    ]),
    "6.2": H("6.1", "Elektronická pošta", [
      ["Ktorý protokol odosiela poštu?", K([["💻"], ["📤", "?"], ["🗄️", "server"]], "-"), ["SMTP", "IMAP", "POP3", "HTTP"], "IMAP a POP3 sa používajú na čítanie pošty."],
      ["Čítaš poštu v mobile aj v notebooku a chceš všade rovnaký stav. Čo použiješ?", K([["📱"], ["🗄️"], ["💻"]], "-"), ["IMAP", "POP3", "SMTP", "MX"], "Pošta ostáva na serveri a zariadenia sa synchronizujú."],
      ["Podľa čoho odosielajúci server nájde server príjemcu?", T("eva@firma.sk", "📧"), ["podľa záznamu MX v DNS", "podľa hesla príjemcu", "podľa prílohy správy", "podľa predmetu správy"], "Záznam MX hovorí, ktorý server prijíma poštu domény."],
      ["Posielaš oznam 40 rodičom, ktorí sa nepoznajú. Kam dáš adresy?", K([["👥", "40 rodičov"], ["📧", "?"]], "-"), ["do skrytej kópie", "do poľa Komu", "do kópie", "do predmetu"], "Ich adresy sú osobné údaje a ostatní ich nemajú vidieť."],
      ["Prečo sa 15 MB príloha nemusí zmestiť do limitu 18 MB?", K([["📎", "15 MB"], ["📧", "limit 18 MB"]]), ["pri odoslaní narastie o tretinu", "limit platí iba pre obrázky a video", "server ju odošle dvakrát", "k prílohe sa pridá heslo"], "15 MB sa prekóduje na približne 20 MB."],
      ["Kamarát má vypnutý počítač. Kde čaká tvoj e-mail?", K([["📧"], ["❔"], ["💻", "vypnutý"]], "-"), ["na serveri príjemcu", "v tvojom počítači", "v sieťovom kábli", "v routeri príjemcu"], "Stiahne si ho, keď sa pripojí."],
      ["Na čo je v nastaveniach IMAP port 993?", T("IMAP : 993", "🔒"), ["na šifrované spojenie", "na odosielanie pošty", "na mazanie spamu", "na veľké prílohy"], "Používa SSL/TLS. Na odosielanie je SMTP, port 587."]
    ]),
    "7.1": H("6.2", "IP telefónia a digitálna TV", [
      ["Čo je VoIP?", K([["🗣️"], ["📦"], ["🌐"], ["👂"]], "-"), ["hlas prenášaný cez dátovú sieť", "televízia prijímaná anténou", "šifrovanie e-mailových správ", "ukladanie hudby do cloudu"], "Príkladom je hovor cez Teams alebo WhatsApp."],
      ["Hlas druhej strany prichádza s oneskorením. Čo je vysoké?", K([["🗣️"], ["⏳"], ["👂"]], "-"), ["latencia", "rozlíšenie", "frekvencia obrazu", "hlasitosť"], "Do 150 ms je hovor príjemný."],
      ["Čo je jitter?", K([["📦"], ["📦"], ["📦", "…"], ["📦"]]), ["kolísanie oneskorenia", "strata celého hovoru", "šírka pásma", "druh kodeku"], "Pakety neprichádzajú pravidelne a zvuk je trhaný."],
      ["Prečo sa zvuk hovoru posiela cez UDP a nie cez TCP?", K([["📦", "UDP"], ["📦", "TCP"]]), ["na opakovanie paketov nie je čas", "UDP zaručí doručenie každého paketu", "TCP nevie prenášať žiadny zvuk", "UDP hovor automaticky nahrá"], "Radšej vypadne kúsok zvuku, ako keby sa hovor zastavil."],
      ["Ktorá norma je pre príjem televízie cez anténu?", K([["📡", "anténa"], ["📺", "TV"]], "-"), ["DVB-T2", "DVB-S2", "DVB-C", "IPTV"], "T je terestriálna, S satelitná a C káblová."],
      ["Čo je multiplex?", K([["📺"], ["📺"], ["📺"], ["📶", "1 kanál"]]), ["viac programov v jednom kanáli", "televízor s viacerými obrazovkami", "nahrávka dvoch filmov naraz", "diaľkové ovládanie viacerých TV"], "Umožnila to kompresia obrazu a zvuku."],
      ["Netflix sleduješ cez internet. Ako sa taká služba volá?", K([["🌐", "internet"], ["🎬", "Netflix"]], "-"), ["OTT", "DVB-T2", "VoIP", "SIP"], "Beží nad bežným pripojením, netreba anténu ani satelit."]
    ]),
    "7.2": H("7.1", "Komunikácia na internete", [
      ["Ktorý predmet e-mailu učiteľovi je najlepší?", K([["📧"], ["📧"], ["📧"], ["📧"]]), ["Referát z biológie, 2.A", "DÔLEŽITÉ!!! Prečítajte", "Ahoj, posielam to", "(bez predmetu)"], "Učiteľ hneď vie, o čo ide a od koho to je."],
      ["Spolužiaka v skupine niekto opakovane ponižuje. Čo urobíš najskôr?", K([["😢"], ["💬"], ["?"]], "-"), ["uložím dôkazy a nahlásim to", "odpoviem rovnakými urážkami", "správy vymažem a zabudnem", "pridám sa, aby som nevyčnieval"], "Snímky pomôžu správcovi aj škole konať."],
      ["Čo je digitálna stopa?", K([["👣"], ["🌐"]], "-"), ["všetko, čo o tebe na internete ostalo", "počet krokov v športovej aplikácii", "história súborov v počítači", "odtlačok prsta na mobile"], "Patria tam aj staré komentáre a lajky."],
      ["Zmazal si trápnu fotku po hodine. Môže ešte niekde byť?", K([["🖼️"], ["🗑️"], ["❔"]], "-"), ["áno, niekto si ju mohol uložiť", "nie, zmizla zo všetkých zariadení", "nie, chráni ju zákon", "áno, ale iba v tvojom Koši"], "Preto rozmýšľaj skôr, ako ju zverejníš."],
      ["Na online hodine nehovoríš a doma beží vysávač. Čo spravíš?", K([["🎤"], ["🌀", "vysávač"]]), ["stlmím mikrofón", "stlmím reproduktor", "odpojím sa z hodiny", "poviem ostatným, nech počkajú"], "Keď chceš hovoriť, zdvihni ruku a zapni ho."],
      ["Smieš si online hodinu potajomky nahrať?", K([["💻", "hodina"], ["⏺️", "nahrávanie"]], "-"), ["nie, treba súhlas", "áno, som jej účastník", "áno, ak ju nezverejním", "nie, je to technicky nemožné"], "Na nahrávke sú hlas a tvár iných ľudí."],
      ["Ktorú vec riešiš e-mailom a nie cez chat?", K([["📧", "e-mail"], ["💬", "chat"]]), ["žiadosť o uvoľnenie z hodiny", "otázku, čo bolo na obed", "vtip pre spolužiaka", "správu, že meškáš na bus"], "Úradná vec potrebuje slušnú formu a podpis."]
    ]),
    "8.1": H("7.2", "Bezpečnosť na internete", [
      ["Čo je sociálne inžinierstvo?", K([["🎭"], ["🧠"], ["🔑"]], "-"), ["manipulácia človeka s cieľom podvodu", "návrh stránok pre sociálne siete", "programovanie bezpečných aplikácií", "štúdium vzťahov v spoločnosti"], "Útočník neprelomí systém, ale presvedčí teba."],
      ["Ktorá adresa je falošná?", K([["🔗"], ["🔗"], ["🔗"], ["🔗"]]), ["www.paypaI-login.com", "www.paypal.com", "www.gymrs.sk", "www.slovensko.sk"], "Namiesto malého l je tam veľké I a pridané slovo login."],
      ["Kamarátka z nového čísla súrne pýta 200 €. Čo urobíš?", K([["📱", "nové číslo"], ["💶", "200 €"]], "-"), ["zavolám jej na staré číslo", "pošlem jej iba polovicu", "pošlem jej číslo karty", "pošlem jej kód z SMS"], "Je to častý podvod, preto si totožnosť over inou cestou."],
      ["Prišiel ti overovací kód a niekto ho od teba žiada. Komu ho dáš?", K([["📱", "kód 482 913"], ["🙋", "?"]], "-"), ["nikomu", "pracovníkovi banky", "kamarátovi", "správcovi hry"], "Kód je určený iba tebe na prihlásenie alebo potvrdenie platby."],
      ["E-shop predáva nové iPhony za 99 € a chce platbu vopred. Čo skontroluješ?", K([["📱", "99 €"], ["🏪", "e-shop?"]], "-"), ["IČO, sídlo a recenzie firmy", "či má web tmavý režim", "koľko fotiek má telefón", "či má stránka zámok v adrese"], "Zámok môže mať aj podvodná stránka."],
      ["Zadal si údaje z karty na podvodnej stránke. Čo urobíš prvé?", K([["💳"], ["🎣"], ["?"]], "-"), ["zavolám do banky", "vymažem históriu", "počkám, či niečo zmizne", "reštartujem počítač"], "Banka kartu zablokuje skôr, ako ju podvodník použije."],
      ["Čo je vishing?", K([["📞"], ["🎭"]], "-"), ["podvodný telefonát", "podvodná SMS", "podvodný e-shop", "škodlivá príloha"], "Podvodná SMS je smishing a e-mail phishing."]
    ]),
    "8.2": H("8.1", "HTML", [
      ["Čo má na stránke na starosti CSS?", K([["📄", "HTML"], ["🎨", "CSS"], ["⚙️", "JS"]]), ["vzhľad", "obsah", "správanie", "databázu"], "HTML je obsah a JavaScript správanie."],
      ["Kedy je stránka dynamická?", K([["🗄️", "databáza"], ["⚙️"], ["📄"]], "-"), ["keď ju server skladá pre teba", "keď je na nej animovaný GIF", "keď sa dá čítať v mobile", "keď má viac ako jednu farbu"], "Napríklad EduPage ukáže každému iné známky."],
      ["Ktorý zápis je správne vnorený?", K([["🅰️"], ["🅱️"], ["❔"], ["❔"]]), ["&lt;p&gt;&lt;b&gt;text&lt;/b&gt;&lt;/p&gt;", "&lt;p&gt;&lt;b&gt;text&lt;/p&gt;&lt;/b&gt;", "&lt;b&gt;&lt;p&gt;text&lt;/b&gt;&lt;/p&gt;", "&lt;p&gt;text&lt;b&gt;&lt;/p&gt;"], "Čo otvoríš posledné, zatvoríš prvé."],
      ["Čo je v značke img src?", T("img src=\"pes.jpg\" alt=\"Pes\"", "🖼️"), ["atribút s adresou obrázka", "popis obrázka pre nevidiacich", "párová značka obrázka", "text odkazu na obrázok"], "Popis pre nevidiacich je v atribúte alt."],
      ["Ktorá značka vytvorí odkaz?", K([["🔗", "odkaz"], ["?"]], "-"), ["a", "p", "li", "h1"], "Cieľ odkazu zapíšeš do atribútu href."],
      ["Kde sa zobrazí obsah časti head?", K([["🧠", "head"], ["❔"]], "-"), ["na stránke ho nevidno", "hore na stránke veľkým písmom", "dole v päte stránky", "v strede stránky"], "Je v nej napríklad titulok karty a znaková sada."],
      ["Ako spolu súvisia značky ul a li?", K([["📋", "ul"], ["•", "li"]]), ["li je položka zoznamu ul", "ul je položka zoznamu li", "li je nadpis zoznamu ul", "vôbec spolu nesúvisia"], "Pri číslovanom zozname je namiesto ul značka ol."]
    ]),
    "9.1": H("8.2", "Editory WYSIWYG", [
      ["Kto vo WYSIWYG editore píše kód HTML?", K([["🖱️", "klikám"], ["➡️"], ["⌨️", "kód"]]), ["editor za mňa", "ja, riadok po riadku", "návštevník stránky", "poskytovateľ internetu"], "Ty vidíš rovno výsledok."],
      ["Ktorý z nástrojov je WYSIWYG?", K([["🛠️"], ["🛠️"], ["🛠️"], ["🛠️"]]), ["Wix", "Poznámkový blok", "VS Code", "Notepad++"], "V ostatných píšeš kód ručne."],
      ["Ktorú značku zapíše tlačidlo I (kurzíva)?", T("I", "✏️"), ["i", "b", "h1", "ol"], "Tlačidlo B zapíše b."],
      ["Čo potrebuje editor, aby vytvoril odkaz?", K([["🔤", "?"], ["🔗", "?"]]), ["označený text a adresu", "obrázok a jeho popis alt", "iba farbu textu", "heslo k stránke"], "Vznikne značka a s atribútom href."],
      ["Prečo býva stránka z editora väčšia, ako treba?", K([["🖱️", "editor"], ["🐘", "kód"]], "-"), ["editor pridá zbytočný kód", "editor vloží všetko dvakrát", "editor nepozná odseky", "editor ukladá aj históriu webu"], "To je cena za pohodlie."],
      ["Kedy sa oplatí písať kód ručne?", K([["⌨️", "kód"], ["🖱️", "editor"]]), ["keď chcem úplnú kontrolu", "keď sa veľmi ponáhľam", "keď nepoznám značky HTML", "keď chcem hotovú šablónu"], "V praxi sa oba spôsoby často kombinujú."],
      ["Vložil si obrázok cez editor. Čo ešte doplníš pre nevidiacich?", K([["🖼️"], ["🗣️", "?"]], "-"), ["popis do atribútu alt", "väčšie rozlíšenie", "zvukový súbor", "druhý obrázok"], "Čítačka obrazovky popis prečíta nahlas."]
    ]),
    "9.2": H("9.1", "Elektronická kancelária", [
      ["Tabuľka s adresami žiakov má byť zdieľaná. Čo je najbezpečnejšie?", K([["📊", "adresy"], ["🔗", "?"]], "-"), ["iba konkrétnym ľuďom", "komukoľvek s odkazom", "celej organizácii na úpravy", "verejne na webe školy"], "Prístup má mať len ten, kto ho na prácu potrebuje."],
      ["Čo nahrádza KEP?", K([["✍️"], ["➡️"], ["💻", "KEP"]]), ["vlastnoručný podpis", "občiansky preukaz", "heslo do e-mailu", "poštovú známku"], "Kvalifikovaný elektronický podpis má rovnakú právnu váhu."],
      ["Kam ti úrad doručí elektronické rozhodnutie?", K([["🏛️", "úrad"], ["📬", "?"]], "-"), ["do elektronickej schránky", "do súkromného Gmailu", "do skupiny na WhatsApp", "na školský OneDrive"], "Nájdeš ju na slovensko.sk."],
      ["Škola spracúva tvoje známky bez súhlasu. Je to v poriadku?", K([["🏫"], ["📊", "známky"]], "-"), ["áno, ukladá jej to zákon", "nie, súhlas treba vždy", "áno, škola nemá povinnosti GDPR", "nie, známky sú tajné"], "Právnym dôvodom je zákon, zmluva alebo súhlas."],
      ["Fotku z výletu chce škola dať na svoj web. Čo potrebuje?", K([["📸", "fotka"], ["🌐", "web"]], "-"), ["súhlas ľudí na fotke", "iba lepší fotoaparát", "elektronický podpis", "nič, je to jej výlet"], "Zverejnenie fotky nevyplýva zo zákona ani zo zmluvy."],
      ["Kolega omylom zmazal polovicu spoločného dokumentu. Čo použiješ?", K([["📄"], ["🗑️"], ["⏪", "?"]], "-"), ["históriu verzií", "elektronickú schránku", "kalendár", "nový účet"], "Dokument vrátiš do staršieho stavu."],
      ["V ktorej službe naplánuješ online poradu?", K([["👥"], ["📹"], ["?"]], "-"), ["Teams", "Excel", "OneDrive", "Word"], "Pozvánka sa zobrazí aj v kalendári Outlooku."]
    ]),
    "9.3": H("9.2", "IKT v športe, umení, zábave", [
      ["Bežal si 6 km za 36 minút. Aké je tvoje tempo?", K([["🏃", "6 km"], ["⏱️", "36 min"]]), ["6 min/km", "10 min/km", "36 min/km", "0,6 min/km"], "36 : 6 = 6 minút na kilometer."],
      ["Aká je to rýchlosť v km/h, keď 6 km trvá 36 minút?", K([["🏃", "6 km"], ["⏱️", "0,6 h"]]), ["10 km/h", "6 km/h", "3,6 km/h", "21,6 km/h"], "36 minút = 0,6 hodiny a 6 : 0,6 = 10."],
      ["Máš 17 rokov. Aký je odhad tvojho maximálneho tepu?", T("220 − vek", "❤️"), ["203", "237", "220", "170"], "220 − 17 = 203 úderov za minútu."],
      ["Čo rozhodne, či tenisová loptička dopadla na čiaru?", K([["🎾"], ["➖", "čiara"], ["?"]], "-"), ["Hawk-Eye", "čip v čísle", "VAR", "krokomer"], "Kamery vypočítajú presnú dráhu loptičky."],
      ["Čo ti radí pravidlo 20-20-20?", T("20 - 20 - 20", "👀"), ["dať očiam pravidelnú prestávku", "cvičiť 20 minút trikrát denne", "mať monitor 20 cm od očí", "spať 20 hodín za víkend"], "Každých 20 minút sa pozri na 20 sekúnd do diaľky, asi 20 stôp (6 metrov)."],
      ["Na čo filmári použijú CGI?", K([["🎬"], ["💻", "CGI"], ["🐉"]], "-"), ["na počítačové efekty a postavy", "na meranie dĺžky filmu", "na predaj lístkov do kina", "na nahrávanie dialógov"], "Pohyb postave často dodá herec cez motion capture."],
      ["Hra ponúka platenú krabicu s náhodným obsahom. Prečo si dať pozor?", K([["🎁", "loot box"], ["💶"]], "-"), ["podobá sa hazardu", "spomalí počítač", "zmení PEGI hry", "vymaže postup v hre"], "Platíš a nevieš, čo dostaneš."]
    ])
  };
})();
