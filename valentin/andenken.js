// ======================================================================
// Andenken und Sprüche
//
//    Neun kleine Gegenstände zum Anklicken, höchstens einer je Raum. Sie
//    zählen nicht als Fund und verraten nichts über die Nacht. Wer einen
//    anklickt, hat ihn danach hinten im Notizbuch (andenken.sql).
//      figur    nur wer sie spielt, liest dazu noch den eigenen Gedanken
//      x, y     Mitte und Unterkante in Prozent des Raumbilds
//      hoch     Höhe in Prozent, dreh in Grad
//      vorn     steht auf etwas, das vor den Figuren gemalt wird
//
//    Wer gerade von niemandem gespielt wird, sagt etwas, wenn man ihn
//    anklickt. Das sieht nur, wer geklickt hat, und es steht nicht im Chat.
//    Jede Figur hat acht Sätze von Knox. Sie hängen nicht an der Auslosung
//    und verraten nichts.
// ======================================================================
"use strict";
const ANDENKEN = [
  { bild: "programm", raum: "Salon", x: 17.6, y: 88.6, hoch: 11, dreh: -4, vorn: true, titel: "Ein altes Programm", text: "Ein altes Programm einer Silvesterfeier. Lilly Nebeljäger spielte damals hier Klavier." },
  { bild: "boutique", raum: "Bad", x: 56.6, y: 60, hoch: 7, dreh: 3, titel: "Eine Karte", text: "Eine Erinnerung an die Eröffnung von Veronikas Boutique in San Sequoia.",
    figur: { figur4: "Das Schleppen beim Einrichten war eigentlich genug Arbeit für den Rest des Jahres." } },
  { bild: "pleasant-journey", raum: "Spielzimmer", x: 41.4, y: 47, hoch: 14, dreh: -2, titel: "Ein Konzertflyer", text: "Ein Konzertflyer der Band Pleasant Journey.",
    figur: { logan: "Die spielen wenigstens Musik, bei der einem nicht nach fünf Minuten die Augen zufallen." } },
  { bild: "modeentwurf", raum: "Schlafzimmer", x: 62.9, y: 70.6, hoch: 12.5, dreh: -3, titel: "Eine Skizze", text: "Eine Skizze für ein Kleidungsstück mit einer schwarz-weissen Stoffprobe.",
    figur: { figur6: "Schätzchen, da würde ich den Schnitt aber noch etwas ändern." } },
  { bild: "farbmuster", raum: "Rotes Zimmer", x: 44, y: 60.6, hoch: 6.5, dreh: 0, titel: "Farbmuster und eine Leiste", text: "Eine kleine Musterleiste und Farbmuster, wie aus einem Renovierungsprojekt.",
    figur: { figur3: "Endlich mal eine Leiste, die nicht erst auf Gehrung gesägt werden muss." } },
  { bild: "camp-firefly", raum: "Dachterrasse", x: 40.3, y: 63.6, hoch: 8, dreh: -8, titel: "Ein Aufnäher", text: "Ein Abzeichen des Pfadfinderlagers Camp Firefly in Granite Falls.",
    figur: { chase: "Ich sollte für die nächste Schnitzeljagd wirklich wieder mehr Kompasse einpacken.", figur5: "Und ich sollte vielleicht endlich das mit dem Kompass üben." } },
  { bild: "green-fingers", raum: "Bambusbad", x: 76, y: 73.5, hoch: 14, dreh: 0, titel: "Ein Pflanzschild", text: "Ein Pflanzschild von Green Fingers: Löwenzahn. Jemand hat ihm einen eigenen Platz gelassen.",
    figur: { figur5: "Zum Glück hat hier niemand beschlossen, dass alles, was von selbst wächst, wegmuss." } },
  { bild: "werbeschild", raum: "Garten", x: 22.7, y: 27, hoch: 5, dreh: 0, titel: "Ein altes Schild", text: "Das Château war früher für private Feierlichkeiten buchbar." },
  { bild: "hochzeitspaare", raum: "Küche", x: 62.2, y: 59, hoch: 6.4, dreh: -2, vorn: true, titel: "Eine alte Hausinformation", text: "Eine alte Hausinformation für Hochzeitspaare. Die Küche wurde nachträglich eingebaut, damit Paare nach ihrer Feier im Château übernachten konnten." }
];
const SPRUCH = {
  chase: [
    "Na, wie läuft die Suche?",
    "Erst mal einen Kaffee. Danach sehen wir weiter.",
    "Die Pfadfinder hätten ihren Spass an diesem Haus.",
    "Ich hätte nichts gegen ein bisschen frische Luft.",
    "Für meinen Geschmack hat das Haus ein paar Zimmer zu viel.",
    "Stresst euch nicht. Wir haben Zeit.",
    "Ein Wochenende im Zelt wäre unkomplizierter gewesen.",
    "Hat eigentlich schon jemand gefrühstückt?"
  ],
  logan: [
    "Was gibt's?",
    "Scheiss Gedächtnis.",
    "Ich hätte mein Schlagzeug mitbringen sollen.",
    "Na, Sherlock? Schon was rausgefunden?",
    "Die Akustik hier ist gar nich übel.",
    "Gibt's hier vernünftigen Kaffee?",
    "Was für ein bekloppter Morgen.",
    "Dude, ich bin genauso schlau wie du."
  ],
  figur3: [
    "Na du, alles in Ordnung?",
    "Die Einrichtung hier ist ja mal interessant.",
    "So ein Schloss zu renovieren wäre schon reizvoll.",
    "Ein ordentliches Frühstück würde uns allen guttun.",
    "Hast du schon jemanden zum Rätseln gefunden?",
    "Ein paar frische Blumen würden hier nicht schaden.",
    "Ich bin gespannt, was wir hier noch alles entdecken.",
    "Na, das nenne ich mal einen aussergewöhnlichen Valentinstag."
  ],
  figur4: [
    "Na, schon Sehnsucht nach mir?",
    "So ein Schloss würde mir auch stehen.",
    "Wenn es hier einen Rätselgewinn gibt, bin ich dabei.",
    "Sehe ich wenigstens noch gut aus?",
    "Ausgerechnet am Valentinstag. Dabei ist das doch mein Tag!",
    "Du darfst mich gerne länger ansehen.",
    "Was kostet wohl so ein Château?",
    "Ein bisschen mehr Romantik hätte ich mir schon erhofft."
  ],
  figur5: [
    "Hey! Kommst du gut voran?",
    "Ich würde jetzt lieber im Garten sitzen.",
    "Browneye hätte hier einiges zu erschnüffeln.",
    "Hoffentlich stellt zu Hause Bungee nicht wieder alles auf den Kopf.",
    "Ein bisschen Bewegung würde uns allen guttun.",
    "Was hältst du von der Einrichtung hier?",
    "Ich hätte nicht gedacht, dass unser Valentinstag so endet.",
    "Mir wäre eine Tasse Tee gerade ganz recht."
  ],
  figur6: [
    "Na, Schätzchen?",
    "Ist mein Make-up noch in Ordnung?",
    "Über manche Einrichtungsentscheidungen könnte man diskutieren.",
    "Schade, dass ich mich nicht ans Tanzen erinnern kann.",
    "In meiner Boutique wäre das hier wesentlich stilvoller.",
    "Ach, Schätzchen, mach nicht so ein ernstes Gesicht.",
    "Snow hätte sich längst das bequemste Sofa ausgesucht.",
    "Ein Valentinstag ohne vernünftigen Flirt. Wie enttäuschend."
  ]
};
const SPRUCH_PAUSE = 3000;               // so lange sagt eine Figur nichts Neues
const spruchZuletzt = {};                // figur -> { nr, zeit }
function spruchVon(f) {
  const v = spruchZuletzt[f], l = SPRUCH[f];
  if (!l || v && Date.now() - v.zeit < SPRUCH_PAUSE) return null;
  let nr = Math.floor(Math.random() * (v ? l.length - 1 : l.length));
  if (v && nr >= v.nr) nr++;             // nie zweimal hintereinander derselbe
  spruchZuletzt[f] = { nr, zeit: Date.now() };
  return l[nr];
}
let andenkenDa = null;                   // worauf die Maus gerade zeigt

function andenkenMalen(raum, vorn) {
  if (typeof film !== "undefined" && film && film.gestern) return;           // am Vorabend lag davon noch nichts da
  if (ADMIN || film) return;
  const f = bereich(raum);
  ANDENKEN.forEach((a) => {
    if (a.raum !== raum.name || !!a.vorn !== vorn) return;
    const b = bildHolen("bilder/andenken/" + a.bild + ".webp");
    if (!b.complete || !b.naturalWidth) return;
    const h = f.h * a.hoch / 100, w = h * b.naturalWidth / b.naturalHeight;
    stift.save();
    stift.translate(f.x + f.b * a.x / 100, f.y + f.h * a.y / 100 - h / 2);
    stift.rotate(a.dreh * Math.PI / 180);
    stift.shadowColor = a === andenkenDa ? "rgba(255,226,160,.95)" : "rgba(0,0,0,.6)";
    stift.shadowBlur = h * (a === andenkenDa ? .22 : .08);
    stift.shadowOffsetY = a === andenkenDa ? 0 : h * .04;
    if (a !== andenkenDa) stift.filter = "brightness(.86)";
    stift.drawImage(b, -w / 2, -h / 2, w, h);
    stift.restore();
  });
}

function andenkenZeigen(a) {
  offenerPunkt = { andenken: true };
  Object.keys(tasten).forEach((t) => (tasten[t] = false));
  const t = document.getElementById("tafel"), eigen = a.figur && a.figur[MEINE_FIGUR];
  t.innerHTML = '<h2>' + a.titel + '</h2><img class="andenken" src="bilder/andenken/' + a.bild + '.webp" alt=""><p>' + a.text + "</p>" +
    (eigen ? '<p class="gedanke"><small>' + FIGUREN[MEINE_FIGUR].name + " denkt</small>«" + eigen + "»</p>" : "") + '<p class="kein">Souvenir</p>';
  const b = document.createElement("button"); b.textContent = "Zurück"; b.onclick = fensterZu; t.appendChild(b);
  document.getElementById("fenster").classList.add("auf");
  const was = "andenken-" + a.bild;
  if (hat(was)) return;
  FRISCH[was] = Date.now();
  eintragen(was);
  document.getElementById("notiz-knopf").classList.add("neu");
}

// Was liegt im eigenen Raum unter dieser Stelle?
function andenkenUnter(e) {
  if (ADMIN || film || editModus || umrissModus || weite > .05 || blendZiel || notizGesperrt()) return null;
  const r = leinwand.getBoundingClientRect(), d = leinwand.width / r.width, raum = RAEUME[raumNr], f = bereich(raum);
  const x = (e.clientX - r.left) * d - leinwand.width / 2 + kameraMerk - weltX(raumNr) - f.x, y = (e.clientY - r.top) * d - f.y;
  // Rätsel und alles andere mit einem Zeichen. Offene Treppen und Leitern geht man mit W und S.
  const punkt = (raum.punkte || []).filter((p) => !p.treppe || p.aufgabe && !hatFund(p.aufgabe))
    .map((p) => { const o = zeichenOrt(raum, p); return { p, weg: Math.hypot(o[0] - f.x - x, o[1] - f.y - y) }; }).sort((a, b) => a.weg - b.weg)[0];
  if (punkt && punkt.weg < leinwand.height * .045) return { punkt: punkt.p };
  const h = f.h * FIGURHOEHE / 100, boden = f.h * raum.boden / 100;
  const gast = andereJetzt.find((a) => a.raum === raumNr && !a.weg && gastFrei(a.figur) && !(netzWeg[a.figur] && Date.now() - netzWeg[a.figur].seit < GNADE) &&
    Math.abs(f.b * a.x / 100 - x) < h * .28 && y > boden - h && y < boden + h * .05);
  if (gast) return { gast };
  if (raum.wirt) {
    const w = raum.wirt, b = bildHolen(WIRT_BILD), br = f.h * w.hoehe / 100 * (b && b.naturalWidth / b.naturalHeight || .5);
    if (Math.abs(f.b * w.x / 100 - x) < br * .5 && y > f.h * (w.kopf - 11) / 100 && y < f.h * w.theke / 100) return { wirt: true };
  }
  const rand = 6 * d;
  const a = ANDENKEN.find((k) => { if (k.raum !== raum.name) return false;
    const b = bildHolen("bilder/andenken/" + k.bild + ".webp"), kh = f.h * k.hoch / 100, w = kh * (b.naturalWidth / b.naturalHeight || 1), u = f.h * k.y / 100;
    return Math.abs(f.b * k.x / 100 - x) < w / 2 + rand && y > u - kh - rand && y < u + rand; });
  return a ? { a } : null;
}
if (!ADMIN) {
  leinwand.addEventListener("pointermove", (e) => {
    const u = andenkenUnter(e); andenkenDa = u && u.a || null; wirtDa = !!(u && u.wirt); punktDa = u && u.punkt || null;
    leinwand.style.cursor = u ? "pointer" : "";
  });
  leinwand.addEventListener("click", (e) => {
    const u = andenkenUnter(e);
    if (!u) return;
    letzteBewegung = Date.now();
    if (u.punkt) { punktDa = null; Object.keys(tasten).forEach((t) => (tasten[t] = false)); punktOeffnen(u.punkt); return; }
    if (u.wirt) { wirtDa = false; offenerPunkt = { bar: true }; Object.keys(tasten).forEach((t) => (tasten[t] = false)); barOeffnen(); return; }
    if (u.a) { andenkenDa = null; andenkenZeigen(u.a); return; }
    const satz = spruchVon(u.gast.figur);
    if (satz) Object.assign(u.gast, { satz, satzBis: Date.now() + 5000, fuerMich: true });
  });
  const s = document.createElement("style");
  s.textContent = `#tafel .andenken { display: block; max-width: 100%; height: 240px; margin: 4px auto 16px; object-fit: contain; filter: drop-shadow(0 6px 14px rgba(0,0,0,.6)); }
  @media (max-height: 600px), (max-width: 640px) { #tafel .andenken { height: 120px; margin-bottom: 8px; } }
  #tafel .gedanke { padding-left: 14px; border-left: 3px solid #b0566a; } #tafel .gedanke small { display: block; font-size: 12px; color: #e8a0ae; } #tafel .kein { font-size: 13px; color: #a39b8a; }`;
  document.head.appendChild(s);
}
