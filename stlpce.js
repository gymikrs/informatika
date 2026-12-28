/* Pevné stĺpce v prehľade triedy (gymrs.eu/ucitel) a v chýbajúcich úlohách (gymrs.eu/student).
   Hodiny a DÚ, ktoré skupina robila, zobrazia sa aj keď ich ešte nikto neodovzdal.
   skupina = názov skupiny presne ako v hárku „Triedy“ (veľkosť písmen a diakritika nevadí)
   polrok  = "2026-1" → 1. polrok 2026/27 (1. 9. 2026 – 31. 1. 2027), "2026-2" → 2. polrok 2026/27 (1. 2. – 30. 6. 2027)
   hodiny / du = čísla hodín a domácich úloh, napr. "2.1"                                                        */
/* POZOR: hodiny a DÚ v zozname pre polrok "2026-1" sa berú ako zadané pred 1. 1. 2027, preto za ne nie je automatická 5.
   Nové hodiny od januára 2027 sem nepridávaj, stĺpec sa ukáže sám, keď ich žiaci odovzdajú. */
window.STLPCE = [
  { skupina: "Sekunda", polrok: "2026-1",
    hodiny: ["1.8", "1.9", "2.1", "2.2", "2.3", "2.4", "3.1", "3.2"],
    du:     ["1.7", "1.8", "2.1", "3.1"] },
  { skupina: "Tercia 1", polrok: "2026-1",
    hodiny: ["2.2", "3.1", "4.1", "4.2"],
    du:     ["3.3", "4.1", "4.2", "5.1", "5.2", "5.3", "5.4"] },
  { skupina: "Tercia 2", polrok: "2026-1",
    hodiny: ["2.1", "3.1", "3.2", "3.3", "4.1", "4.2", "5.1", "5.2", "5.3"],
    du:     ["3.2", "3.3", "4.1", "4.2", "5.1", "5.2"] },
  { skupina: "Kvarta 1", polrok: "2026-1",
    hodiny: ["1.2", "1.3", "2.1", "2.2", "2.3", "2.5", "2.6", "2.7"],
    du:     ["2.3", "2.4", "2.5", "2.6", "2.7"] },
  { skupina: "Kvinta 1", polrok: "2026-1",
    hodiny: ["1.2", "1.3", "1.4", "1.5", "2.3", "2.4", "3.1", "3.2", "3.3", "3.4"],
    du:     ["2.2", "2.3", "2.4", "3.1", "3.2", "3.3", "3.4"] },
  { skupina: "Kvinta 2", polrok: "2026-1",
    hodiny: ["1.5", "1.6", "1.7", "2.1", "2.2", "2.3", "2.4"],
    du:     ["2.1", "2.2", "2.3"] },
  { skupina: "I.A", polrok: "2026-1",
    hodiny: ["1.5", "1.6", "2.1", "2.2", "2.3", "2.4", "3.1", "3.2", "3.3", "3.4"],
    du:     ["2.3", "2.4", "3.1", "3.2", "3.3", "3.4"] },
  { skupina: "I.B", polrok: "2026-1",
    hodiny: ["1.5", "1.6", "2.1", "2.2", "2.3", "2.4", "3.1", "3.2", "3.3", "3.4"],
    du:     ["2.3", "2.4", "3.1", "3.2", "3.4"] },
  { skupina: "Sexta 1", polrok: "2026-1",
    hodiny: ["1.4", "1.5", "1.6", "2.1", "2.2", "2.3", "2.4", "2.5"],
    du:     ["1.6", "2.1", "2.2", "2.3", "2.4", "2.5"] },
  { skupina: "Sexta 2", polrok: "2026-1",
    hodiny: ["1.3", "1.4", "1.5", "1.6", "2.2", "2.3", "2.4", "2.5", "2.6", "3.1", "3.2"],
    du:     ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "3.1"] },
  { skupina: "II.A", polrok: "2026-1",
    hodiny: ["1.3", "1.4", "1.5", "1.7", "2.1", "2.2", "2.3", "2.4", "2.5"],
    du:     ["1.6", "2.1", "2.2", "2.3", "2.4", "2.5"] },
  { skupina: "Septima 1", polrok: "2026-1",
    hodiny: ["2.6", "2.7", "2.8"],
    du:     ["2.6", "2.7", "2.8"] },
  { skupina: "Septima 2", polrok: "2026-1",
    hodiny: ["2.6", "2.7", "2.8", "2.9"],
    du:     ["2.7"] },
  { skupina: "III.A", polrok: "2026-1",
    hodiny: ["2.6", "2.7", "2.8"],
    du:     ["2.6"] },
  { skupina: "III.A/III.B", polrok: "2026-1",
    hodiny: ["2.6", "2.7", "2.8", "2.9"],
    du:     ["2.6"] }
];
