// ======================================================================
// Der Abspann, wie im Osterspiel
//
//    Der Text läuft hoch, dahinter wechseln Bilder aus der Entstehung,
//    der Reihe nach vom ersten Klotz im Salon bis zum fertigen Haus. Dazu
//    läuft der Kanon aus dem Klavierspiel in grosser Besetzung: Lilly fängt
//    allein am Flügel an, am Schluss spielt ein ganzes Orchester.
//
//    Den Text ändert man in ABSPANN: gross, abteilung, titel, zeile, klein
//    und luft. Die Bilder liegen nummeriert in bilder/abspann, die
//    bewegten heissen film-….mp4.
//    Nur den Abspann ansehen: ?abspann
// ======================================================================
"use strict";
const ABSPANN = [
  ["gross", "Château Le Baux"], ["klein", "Ein Spiel für simsforumrpg.de"], ["luft"],

  ["abteilung", "Leitung"],
  ["titel", "Game Director"], ["zeile", "Knox"],
  ["titel", "Creative Director"], ["zeile", "Knox"],
  ["titel", "Producer"], ["zeile", "Knox"],
  ["titel", "Technical Director"], ["zeile", "Claude"],

  ["abteilung", "Game Design"],
  ["titel", "Lead Game Designer"], ["zeile", "Knox"],
  ["titel", "Puzzle Design"], ["zeile", "Knox"], ["zeile", "Claude"],
  ["titel", "Level Design"], ["zeile", "Knox"],
  ["titel", "Systems Design"], ["zeile", "Claude"],
  ["titel", "Game Balancing"], ["zeile", "Knox"], ["klein", "«Das ist extrem schwer»"],

  ["abteilung", "Geschichte"],
  ["titel", "Narrative Director"], ["zeile", "Knox"],
  ["titel", "Texte und Dialoge"], ["zeile", "Knox"], ["zeile", "ChatGPT"], ["zeile", "Claude"],
  ["titel", "Character Design"], ["zeile", "Knox"],

  ["abteilung", "Bild"],
  ["titel", "Art Director"], ["zeile", "Knox"],
  ["titel", "Räume und Requisiten"], ["zeile", "Knox"], ["zeile", "ChatGPT"],
  ["titel", "Figuren und Animation"], ["zeile", "Claude"], ["klein", "nach Sims von Knox"],
  ["titel", "Porträts"], ["zeile", "Knox"], ["zeile", "ChatGPT"],
  ["titel", "Notizbuch und Kritzeleien"], ["zeile", "Claude"],

  ["abteilung", "Film"],
  ["titel", "Regie"], ["zeile", "Knox"],
  ["titel", "Kamera, Licht und Schnitt"], ["zeile", "Claude"],

  ["abteilung", "Technik"],
  ["titel", "Programmierung"], ["zeile", "Claude"],
  ["titel", "Mehrspieler und Datenbank"], ["zeile", "Claude"],
  ["titel", "Spielleitung"], ["zeile", "Knox"],

  ["abteilung", "Ton"],
  ["titel", "Audio Director"], ["zeile", "Knox"],
  ["titel", "Stimmen und Geräusche"], ["zeile", "Claude"], ["klein", "gerechnet, nicht gesprochen"],

  ["abteilung", "Qualität"],
  ["titel", "QA Lead"], ["zeile", "Knox"],
  ["titel", "Playtesting"], ["zeile", "Knox"], ["zeile", "Sonja"],
  ["titel", "Final Pass"], ["zeile", "Knox"],

  ["abteilung", "Besetzung"],
  ["titel", "Delsyn"], ["titel", "Logan"], ["titel", "Gerda"], ["titel", "Valentin"], ["titel", "Maryama"], ["titel", "Veronika"],
  ["klein", "zwei davon waren es"],
  ["titel", "Der Barkeeper"], ["klein", "kam erst am nächsten Morgen"],
  ["titel", "Lilly Nebeljäger"], ["klein", "am Flügel, ging rechtzeitig"],
  ["titel", "Zero und Secco"], ["klein", "San Myshuno Police Department"],
  ["titel", "Der Pfau"], ["klein", "stand im Weg"],
  ["titel", "Browneye und Bungee"], ["klein", "nur am Telefon erwähnt"],

  ["abteilung", "Musik"],
  ["titel", "Morning After at Le Baux"], ["klein", "das Lied des Hauses"],
  ["titel", "Kanon in D"], ["klein", "Johann Pachelbel, gespielt von Lilly und von euch"],

  ["abteilung", "Gebaut mit"],
  ["zeile", "HTML, CSS, JavaScript und Canvas"], ["klein", "keine Spiele-Engine"],
  ["zeile", "Supabase"], ["klein", "damit ihr euch im Haus seht"],
  ["zeile", "GitHub Pages"], ["klein", "Hosting"],
  ["zeile", "Die Sims 4"], ["klein", "Vorlagen der Figuren"],

  ["abteilung", "In Zahlen"],
  ["zeile", "12 Räume und ein Labyrinth"],
  ["zeile", "28 Rätsel zu zweit"],
  ["zeile", "48 Sprüche und 30 Paardialoge"],
  ["zeile", "über 150 Fassungen in zwei Monaten"],
  ["zeile", "2 Fläschchen zu viel"],

  ["abteilung", "Dank"],
  ["titel", "An die Community"], ["zeile", "simsforumrpg.de"],
  ["titel", "An alle, die mitgerätselt haben"], ["klein", "und an die, die etwas verheimlicht haben"],
  ["luft"],
  ["klein", "Beim Dreh wurde kein Pfau gestört."],
  ["klein", "Trinkt Wasser."],
  ["luft"],
  ["klein", "2026"], ["luft"]
];
const ABSPANN_BILDER = ["klotz", "leere-kaesten", "klotz-gross", "haus-mit-burg", "raeume1", "raeume2", "raeume3", "raeume4", "erste-figur", "zaun", "labyrinth-nackt", "labyrinth-kaputt", "labyrinth", "figurenwahl-kloetze",
  "barkeeper", "barkeeper-im-salon", "quiz", "raster", "drauf", "augen", "logan", "gerda", "valentin", "maryama", "veronika", "delsyn", "alle-im-spielzimmer", "raetsel1", "raetsel2", "treppen", "notizbuch",
  "zero-secco", "aufwachen", "souvenirs", "revier", "lilly", "lilly-spielt", "schluss"]
  .map((n, i) => String(i + 1).padStart(2, "0") + "-" + n);
// Bewegte Bilder: Sie ersetzen ein Standbild oder kommen direkt danach. film-<name>.webp ist das erste Bild, es bleibt stehen, falls das Video nicht geht.
for (const [nach, name, statt] of [["klotz-gross", "klotz-gross", 1], ["erste-figur", "erste-figur", 1], ["labyrinth", "labyrinth", 1], ["barkeeper-im-salon", "barkeeper-im-salon", 1], ["alle-im-spielzimmer", "alle-im-spielzimmer", 1],
  ["zero-secco", "verhaftung"], ["aufwachen", "aufwachen-szene"], ["revier", "zelle"], ["lilly-spielt", "lilly-spielt", 1]]) { const i = ABSPANN_BILDER.findIndex((b) => b.slice(3) === nach); ABSPANN_BILDER.splice(statt ? i : i + 1, statt ? 1 : 0, "film-" + name); }
const abspannPfad = (b, art) => "bilder/abspann/" + b + (art || ".webp");
const ABSPANN_DAUER = 238, ABSPANN_SCHLUSS = 16;         // Sekunden: das Stück dauert 236, so lange steht das letzte Bild mindestens
let abspannBau = null, abspannOffen = false, abspannUhren = [], abspannTon = null, abspannDanach = null;

function abspannAuf(danach) {
  if (abspannOffen) return;
  if (!abspannBau) {
    const s = document.createElement("style");
    s.textContent = `
  #abspann { position: absolute; inset: 0; z-index: 14; overflow: hidden; background: #050404; display: none; } #abspann.auf { display: block; }
  #abspann .bild { position: absolute; inset: 0; background: center / cover no-repeat; opacity: 0; transition: opacity 1.6s; }
  #abspann .bild video { display: block; width: 100%; height: 100%; object-fit: cover; }
  #abspann .schleier { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(5,4,4,.25), rgba(5,4,4,.74) 34%, rgba(5,4,4,.74) 66%, rgba(5,4,4,.25)); } #abspann .nacht { position: absolute; inset: 0; background: #050404; opacity: 0; transition: opacity 6s ease-in; } #abspann .nacht.da { opacity: 1; }
  #abspann .rolle { position: absolute; left: 50%; top: 0; width: min(560px, 90%); margin-left: calc(min(560px, 90%) / -2); text-align: center; color: #f3ead6; font: 17px/1.5 Georgia, serif; text-shadow: 0 1px 5px #000, 0 0 12px #000; will-change: transform; }
  #abspann h2 { margin: 0 0 8px; font-size: 40px; font-weight: 700; color: #ffe2a0; letter-spacing: .04em; } #abspann h4 { margin: 74px 0 6px; font-size: 21px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; color: #f0c173; }
  #abspann h3 { margin: 24px 0 0; font-size: 15px; font-weight: 400; letter-spacing: .05em; color: #d8cdb4; } #abspann p { margin: 0; font-size: 20px; } #abspann p.klein { font-size: 14px; font-style: italic; color: #cbbf9f; } #abspann .luft { height: 220px; }
  #abspann h3.wer { margin: 20px 0 0; font-size: 20px; color: #f3ead6; }
  #abspann button { position: absolute; right: 14px; bottom: 14px; padding: 8px 14px; background: rgba(16,14,11,.82); color: #ded6c2; border: 1px solid #5a4a1c; border-radius: 8px; font: 14px sans-serif; cursor: pointer; }
  #abspann .start { display: none; position: absolute; inset: 0; background: #050404; } #abspann.wartet .start { display: grid; place-items: center; } #abspann .start button { position: static; padding: 14px 26px; font-size: 18px; color: #f0c173; border-color: #c9a06a; }
  @media (min-width: 641px) { #abspann .rolle { left: 1.5%; margin: 0; width: 28%; } #abspann .bild { left: 31%; right: 1.6%; top: 4%; bottom: 4%; background-size: contain; } #abspann .bild video { object-fit: contain; } #abspann .schleier { background: linear-gradient(90deg, #050404 29%, rgba(5,4,4,0) 33%); }
    #abspann h2 { font-size: clamp(22px, 2.7vw, 40px); } #abspann h4 { font-size: clamp(14px, 1.5vw, 21px); letter-spacing: .12em; } #abspann p, #abspann h3.wer { font-size: clamp(14px, 1.45vw, 20px); } #abspann h3 { font-size: clamp(12px, 1.1vw, 15px); } #abspann p.klein { font-size: clamp(11px, 1.05vw, 14px); } }
  @media (max-width: 640px) { #abspann .rolle { font-size: 14px; } #abspann h2 { font-size: 26px; } #abspann h4 { margin-top: 44px; font-size: 15px; } #abspann h3 { margin-top: 14px; font-size: 12px; } #abspann p, #abspann h3.wer { font-size: 15px; } #abspann p.klein { font-size: 11px; } #abspann .luft { height: 110px; } #abspann button { right: 6px; bottom: 6px; padding: 3px 8px; font-size: 11px; } }`;
    document.head.appendChild(s);
    abspannBau = document.createElement("div"); abspannBau.id = "abspann";
    abspannBau.innerHTML = '<div class="bild"></div><div class="bild"></div><div class="schleier"></div><div class="rolle"></div><div class="nacht"></div><div class="start"><button type="button">Abspann mit Musik starten</button></div><button type="button" class="weiter">Überspringen</button>';
    document.getElementById("buehne").appendChild(abspannBau);
    abspannBau.querySelector(".weiter").onclick = abspannZu;
    abspannBau.querySelector(".start button").onclick = () => { const d = abspannDanach; abspannDanach = null; abspannZu(); abspannAuf(d); };
  }
  const rolle = abspannBau.querySelector(".rolle"), art = { gross: "h2", abteilung: "h4", titel: "h3" };
  rolle.replaceChildren(...ABSPANN.map(([was, text], i) => {
    // Namen ohne eigene Zeile darunter, also die Besetzung, stehen gross
    const e = document.createElement(art[was] || (was === "luft" ? "div" : "p")), folgt = (ABSPANN[i + 1] || [])[0];
    if (was === "titel" && (folgt === "titel" || folgt === "klein")) e.className = "wer"; else if (!art[was] && was !== "zeile") e.className = was;
    e.textContent = text || ""; return e;
  }));
  abspannOffen = true; abspannDanach = danach || null; abspannBau.classList.add("auf"); abspannBau.classList.remove("wartet"); abspannBau.querySelector(".nacht").classList.remove("da");
  Object.keys(tasten).forEach((t) => (tasten[t] = false)); if (document.activeElement) document.activeElement.blur();
  if (typeof musikTakt === "function") musikTakt();
  // Bilder: zwei Ebenen, die sich abwechseln
  const ebenen = [...abspannBau.querySelectorAll(".bild")]; ebenen.forEach((e) => { e.style.opacity = 0; e.replaceChildren(); });
  const takt = (ABSPANN_DAUER - ABSPANN_SCHLUSS) / (ABSPANN_BILDER.length - 1) * 1000;
  let n = 0, bereit = null;
  // Ein bewegtes Bild wird schon beim Bild davor geladen. Es läuft einmal und bleibt am Ende stehen.
  const laden = (b) => {
    if (!b) return null;
    new Image().src = abspannPfad(b);
    if (RUHIG || !b.startsWith("film-")) return null;
    const v = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = abspannPfad(b, ".mp4"); v.onerror = () => v.remove(); return v;
  };
  const zeigen = () => {
    const e = ebenen[n % 2], q = new Image(), jetzt = n, film = bereit; q.src = abspannPfad(ABSPANN_BILDER[n]);
    const da = () => {
      if (!abspannOffen || jetzt !== n - 1) return;
      e.style.backgroundImage = 'url("' + abspannPfad(ABSPANN_BILDER[jetzt]) + '")'; e.replaceChildren(...(film && !film.error ? [film] : [])); if (film) film.play().catch(() => film.remove());
      e.style.opacity = 1; ebenen[(jetzt + 1) % 2].style.opacity = 0;
    };
    n++; q.decode ? q.decode().then(da, () => {}) : (q.onload = da);
    bereit = laden(ABSPANN_BILDER[n]);
    if (n >= ABSPANN_BILDER.length) clearInterval(uhr);
  };
  const uhr = setInterval(zeigen, takt); zeigen();
  // Die Rolle läuft so lange wie das Stück
  const hoehe = abspannBau.clientHeight;
  rolle.style.transition = "none"; rolle.style.transform = "translateY(" + hoehe * .4 + "px)"; void rolle.offsetHeight;
  rolle.style.transition = "transform " + (ABSPANN_DAUER - 6) + "s linear"; rolle.style.transform = "translateY(" + -rolle.scrollHeight + "px)";
  abspannUhren = [uhr, setTimeout(() => { abspannBau.querySelector(".nacht").classList.add("da"); abspannLeiser(6); }, (ABSPANN_DAUER - 7) * 1000), setTimeout(abspannZu, ABSPANN_DAUER * 1000)];
  // Der grosse Kanon, einmal von vorn. Er hängt am Regler «Musik».
  if (musikWahl.an && !RUHIG) {
    const t = abspannTon = new Audio("ton/kanon-gross.mp3"), ziel = Math.min(1, musikWahl.laut / 100 * .9);
    t.volume = ziel;
    // Über den direkten Link hat noch niemand geklickt, dann sperrt der Browser den Ton. Der Knopf startet alles von vorn, damit Musik und Text zusammenpassen.
    t.play().catch((e) => { if (abspannTon === t && e.name === "NotAllowedError") abspannBau.classList.add("wartet"); });
  }
}
function abspannLeiser(sekunden) {
  const t = abspannTon; if (!t) return; abspannTon = null;
  const von = t.volume, ab = Date.now(), i = setInterval(() => { const u = (Date.now() - ab) / sekunden / 1000; t.volume = Math.max(0, von * (1 - u)); if (u >= 1) { clearInterval(i); t.pause(); } }, 50);
}
function abspannZu() {
  if (!abspannOffen) return;
  abspannOffen = false; abspannUhren.forEach((u) => { clearInterval(u); clearTimeout(u); }); abspannLeiser(.8);
  abspannBau.classList.remove("auf"); abspannBau.querySelectorAll("video").forEach((v) => v.remove()); const d = abspannDanach; abspannDanach = null; if (d) d();
}
addEventListener("keydown", (e) => { if (!abspannOffen) return; e.stopImmediatePropagation(); if (e.key === "Escape") abspannZu(); else if (e.key !== "Tab" && e.key !== "Enter" && !e.metaKey && !e.ctrlKey) e.preventDefault(); }, true);
if (new URLSearchParams(location.search).has("abspann")) addEventListener("load", () => setTimeout(abspannAuf, 300));
