// Prüflauf für das Valentinsspiel, ohne Browser.
// Lädt das Skript aus der HTML-Datei mit Attrappen und prüft:
//  - läuft das Skript überhaupt durch
//  - stehen alle Noten der Melodie auf der Klaviatur
//  - liegt jede Taste nur einmal
//  - wechseln sich die Phrasen wirklich ab
//  - überschneiden sich zwei Noten derselben Taste im Trefferfenster
//
// Aufruf:  node prueflauf.js index.html

const fs = require("fs");
const vm = require("vm");
const path0 = require("path");

const datei = process.argv[2] || "index.html";
const html = fs.readFileSync(datei, "utf8");
const skript = html.slice(html.indexOf("<script>") + 8, html.indexOf("</script>", html.indexOf("<script>")));

// ---------- Attrappen ----------
function attrappe(name) {
  const el = {
    _name: name, id: "", className: "", textContent: "", innerHTML: "",
    style: new Proxy({}, { get: () => "", set: () => true }),
    classList: { add() {}, remove() {}, contains() { return false; } },
    children: [], offsetWidth: 100, clientHeight: 300, clientWidth: 800,
    appendChild(k) { this.children.push(k); return k; },
    removeChild() {}, remove() {},
    addEventListener() {}, removeEventListener() {},
    querySelector() { return attrappe("q"); },
    querySelectorAll() { return []; },
    getBoundingClientRect() {
      return { left: 0, top: 0, right: 60, bottom: 80, width: 60, height: 80 };
    },
    getContext() { return stift; },
    focus() {}, blur() {}, closest() { return null; }
  };
  return el;
}
const stift = new Proxy({}, {
  get: (z, k) => (k === "canvas" ? attrappe("canvas") : () => {}),
  set: () => true
});
const document = {
  head: attrappe("head"), body: attrappe("body"),
  activeElement: null,
  getElementById: (id) => attrappe(id),
  createElement: (t) => attrappe(t),
  querySelector: () => attrappe("q"),
  querySelectorAll: () => [],
  addEventListener() {}
};
const umgebung = {
  document, console,
  location: { search: "" },
  Image: function () { this.src = ""; this.width = 1600; this.height = 900; this.complete = true; },
  addEventListener() {}, removeEventListener() {},
  requestAnimationFrame() { return 1; }, cancelAnimationFrame() {},
  setTimeout() { return 1; }, clearTimeout() {}, setInterval() { return 1; },
  performance: { now: () => umgebung.__uhr },
  __uhr: 0,
  matchMedia: () => ({ matches: false, addEventListener() {} }),
  AudioContext: function () {
    this.state = "running"; this.currentTime = 0;
    this.createBiquadFilter = () => ({ frequency: {}, Q: {}, connect() {} });
    this.createOscillator = () => ({ frequency: {}, connect: () => ({ connect() {} }), start() {}, stop() {} });
    this.createGain = () => ({ gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect: () => ({ connect() {} }) });
    this.resume = () => {};
  },
  devicePixelRatio: 1,
  URLSearchParams, URL, Math, Date, JSON, Set, Map, Promise, Proxy
};
umgebung.window = umgebung;
umgebung.globalThis = umgebung;

// const-Namen landen nicht auf dem Kontext — deshalb am Ende einsammeln
const einsammeln = `
globalThis.__aus = { RAEUME, klavierStarten, klavierGeloest, KLAVIER_SEITE,
                     FIGUREN, MEINE_FIGUR, figurMalen,
                     springt, sprungAnteil, SPRUNG_DAUER, SPRUNG_HOEHE,
                     starteSprung: () => { sprungStart = performance.now(); },
                     TT_SEITE, ttStarten,
                     AUTOMAT_SPIEL, automatStarten, figurWahlOeffnen,
                     LABYRINTH_SEITE, labyrinthStarten,
                     MERK_SCHLUESSEL, standSichern, standLesen,
                     GEGENSTAENDE, hat, AUFGABEN, FUNDE,
                     SPIELER_TABELLE, SITZUNG_FACH, figurRegistrieren, figurAnmelden,
                     figurAbmelden, figurAbgeben, belegungLaden, nachreichen,
                     NETZ_URL, NETZ_SCHLUESSEL, NETZ_TAKT, HOERWEITE,
                     netzStarten, netzSenden, netzAndereImRaum, netzVergeben,
                     LOBBY_QUELLE, lobbyOeffnen, lobbyWaehlen, lobbySchliessen, lobbyLosgehen,
                     lobbyIstOffen: () => lobbyOffen, lobbyKarte: () => lobbyBau.karte.innerHTML,
                     setzeMeinX: (v) => { ttMeinX = v; }, holeMeinX: () => ttMeinX,
                     holeTreffer: () => ttTreffer, holeServiert: () => ttServiert };
`;
const kasten = vm.createContext(umgebung);
vm.runInContext(fs.readFileSync(path0.join(path0.dirname(datei), "chat.js"), "utf8"), kasten);
const fundeDatei = path0.join(path0.dirname(datei), "aufgaben/funde.js");
if (fs.existsSync(fundeDatei)) vm.runInContext(fs.readFileSync(fundeDatei, "utf8"), kasten);
try {
  vm.runInContext(skript + einsammeln, kasten, { filename: datei });
  vm.runInContext(fs.readFileSync(path0.join(path0.dirname(datei), "partner.js"), "utf8"), kasten, { filename: "partner.js" });
} catch (e) {
  console.error("FEHLER beim Laden des Skripts: " + e.message);
  process.exit(1);
}

// ---------- Prüfungen ----------
let fehler = 0;
function pruefe(bedingung, text) {
  if (bedingung) console.log("  ok    " + text);
  else { console.log("  FEHLT " + text); fehler++; }
}

const aus = kasten.__aus;
const { RAEUME } = aus;

console.log("Anbindung");
const salon = RAEUME[0];
const klavierpunkt = (salon.punkte || []).filter((p) => p.klavier);
pruefe(klavierpunkt.length === 1, "der Salon hat genau einen Klavierpunkt");
pruefe(typeof aus.klavierStarten === "function", "klavierStarten ist erreichbar");
pruefe(typeof aus.klavierGeloest === "boolean", "klavierGeloest ist angelegt");

// Punkte mit derselben Taste im selben Raum — die alte Falle
console.log("Punkte je Raum");
RAEUME.forEach((r, i) => {
  const t = (r.punkte || []).map((p) => p.taste);
  // Nur melden, wenn zwei Punkte mit derselben Taste auch nah beieinander
  // liegen — nur dann waehlt das Spiel den falschen.
  const ps = r.punkte || [];
  ps.forEach((a, j) => ps.slice(j + 1).forEach((b) => {
    if (a.taste !== b.taste) return;
    const mitte = (p) => (p.von !== undefined ? (p.von + p.bis) / 2 : p.x);
    if (Math.abs(mitte(a) - mitte(b)) < 12)
      console.log("  achtung " + i + " " + r.name + ": \"" + a.titel + "\" und \"" +
                  b.titel + "\" liegen beide auf " + a.taste);
  }));
});

// ---------- Die Figuren ----------
const path = require("path");
console.log("Figuren");
const FIGUREN = aus.FIGUREN, MEINE = aus.MEINE_FIGUR;
pruefe(FIGUREN && FIGUREN[MEINE], "die eingestellte Figur \"" + MEINE + "\" ist angelegt");

function bildMass(d) {
  if (!fs.existsSync(d)) return null;
  const b = fs.readFileSync(d);
  if (b.slice(0,4).toString() === "RIFF" && b.slice(8,12).toString() === "WEBP") {
    const art = b.slice(12,16).toString();
    if (art === "VP8X") return [1 + b.readUIntLE(24,3), 1 + b.readUIntLE(27,3)];
    if (art === "VP8L") { const v = b.readUInt32LE(21);
      return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
    if (art === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  }
  if (b.slice(1,4).toString() === "PNG") return [b.readUInt32BE(16), b.readUInt32BE(20)];
  return null;
}

const wurzel = path.dirname(path.resolve(datei));
Object.keys(FIGUREN || {}).forEach((name) => {
  const satz = FIGUREN[name];
  const pfade = satz.stehen ? [satz.stehen, ...satz.gehen, satz.sprung, satz.zu] : [];
  console.log("  " + name + (name === MEINE ? "  (eingestellt)" : "") +
              (pfade.length ? "" : "  — noch ohne Bilder"));
  if (!pfade.length) {
    pruefe(typeof satz.name === "string" && satz.name.length > 0,
           "  die Figur hat einen Namen (" + satz.name + ")");
    return;
  }
  const fehlend = pfade.filter((p) => !fs.existsSync(path.join(wurzel, p)));
  pruefe(fehlend.length === 0, "  " + pfade.length + " Bilder liegen am richtigen Ort" +
         (fehlend.length ? " — fehlt: " + fehlend.join(", ") : ""));
  const masse = pfade.map((p) => bildMass(path.join(wurzel, p)));
  const echte = masse.filter(Boolean);
  pruefe(echte.length === pfade.length, "  alle Bilder lesbar");
  const gleich = echte.length > 0 &&
        echte.every((g) => g[0] === echte[0][0] && g[1] === echte[0][1]);
  pruefe(gleich, "  alle Bilder gleich gross" +
         (echte.length ? " (" + echte[0].join("x") + ")" : ""));
  if (gleich) {
    const soll = echte[0][0] / echte[0][1];
    pruefe(Math.abs(soll - satz.seiten) < 0.01,
           "  seiten stimmt mit den Bildern (" + soll.toFixed(4) +
           " gegen " + satz.seiten.toFixed(4) + ")");
  }
  pruefe(satz.anker > 0 && satz.anker < 1, "  anker liegt im Bild (" + satz.anker + ")");
  pruefe(typeof satz.name === "string" && satz.name.length > 0,
         "  die Figur hat einen Namen (" + satz.name + ")");
  pruefe(!!satz.sprung && !!satz.zu, "  es gibt ein Bild zum Springen und eines zum Blinzeln");
});

// ---------- Hüpfen ----------
console.log("Hüpfen");
umgebung.__uhr = 100000;
pruefe(aus.sprungAnteil() === 0 && !aus.springt(), "am Boden ist die Höhe null");
aus.starteSprung();
const D = aus.SPRUNG_DAUER;
const mitte = (() => { umgebung.__uhr = 100000 + D / 2; return aus.sprungAnteil(); })();
pruefe(Math.abs(mitte - 1) < 0.001, "in der Mitte ist der höchste Punkt (" + mitte.toFixed(3) + ")");
umgebung.__uhr = 100000 + D * 0.02;
const frueh = aus.sprungAnteil();
umgebung.__uhr = 100000 + D * 0.98;
const spaet = aus.sprungAnteil();
pruefe(frueh < 0.1 && spaet < 0.1, "Abflug und Landung liegen am Boden");
umgebung.__uhr = 100000 + D + 1;
pruefe(aus.sprungAnteil() === 0 && !aus.springt(), "nach der Dauer steht sie wieder");

// ---------- Lobby ----------
console.log("Lobby");
let gestartet = null, zurueck = 0, melden = null;
const echtesBetreten = aus.LOBBY_QUELLE.betreten;
aus.LOBBY_QUELLE.betreten = function (raum, seite, m) { melden = m; m([]); };

aus.lobbyOeffnen("Probe", "Text", (uebung) => { gestartet = uebung; },
                 () => { zurueck++; }, "probe", "laeufer");
pruefe(aus.lobbyIstOffen(), "die Lobby geht auf");
pruefe(gestartet === null, "allein startet nichts");

melden([{ id: "fremd", name: "Zweiter", seite: "monitor", bereit: false, partner: null }]);
pruefe(gestartet === null, "ein Zweiter allein startet nichts");

aus.lobbyWaehlen("fremd");
pruefe(gestartet === null, "nur ich habe gew\u00e4hlt — das reicht nicht");

const karte = aus.lobbyKarte();
pruefe(karte.indexOf("oben auf dem Dach") >= 0,
       "bei zwei Seiten steht dabei, wer wo wartet");
pruefe(html.includes('uebungErlaubt() ? \'<button id="lobby-uebung"'), "den Übungspartner gibt es nur in der Proberunde und mit ?frei");
pruefe(!/Allein anfangen|Allein weiter/.test(fs.readFileSync(path0.join(path0.dirname(datei), "aufgaben/gemeinsam.js"), "utf8")), "die Aufgaben bieten kein Alleinspielen an");
pruefe(karte.indexOf("lobby-bereit") < 0,
       "statt eines Bereit-Knopfes w\u00e4hlt man jemanden aus");
// Beide Seiten müssen starten, nicht nur die, die das Paar zuerst sieht
pruefe(typeof aus.lobbyLosgehen === "function", "beide Seiten k\u00f6nnen starten");
aus.lobbyLosgehen("fremd");
pruefe(gestartet === false, "die Nachricht des anderen startet auch mich");
gestartet = null;
aus.lobbyLosgehen("fremd");
pruefe(gestartet === null, "zweimal starten geht nicht");

aus.lobbySchliessen();
aus.LOBBY_QUELLE.betreten = echtesBetreten;
console.log("Automat");
const roh = fs.readFileSync(datei, "utf8");
let automatPunkte = 0;
RAEUME.forEach((r) => (r.punkte || []).forEach((p) => { if (p.automat) automatPunkte++; }));
pruefe(automatPunkte === 1, "es gibt genau einen Automatenpunkt");
pruefe(typeof aus.automatStarten === "function", "automatStarten ist erreichbar");
const spielPfad = path.join(path.dirname(path.resolve(datei)), aus.AUTOMAT_SPIEL);
pruefe(fs.existsSync(spielPfad), "das Spiel liegt da, wo der Automat es sucht (" +
       aus.AUTOMAT_SPIEL + ")");
pruefe(roh.includes('AUTOMAT_SPIEL + "?oben="'),
       "der Automat gibt den Namen der Figur mit");
const zweiHtml = fs.readFileSync(spielPfad, "utf8");
pruefe(zweiHtml.includes("nameLesen('oben'"),
       "die Schlittenseite liest den Namen aus der Adresse");
["klavierOffen", "ttOffen", "lobbyOffen", "automatOffen"].forEach((f) =>
  pruefe(roh.indexOf(f + " || ") >= 0 || roh.indexOf("|| " + f) >= 0,
         f + " sperrt die Haustasten mit"));

// ---------- Figurenauswahl ----------
console.log("Figurenauswahl");
const namen = Object.keys(FIGUREN).map((k) => FIGUREN[k].name);
pruefe(Object.keys(FIGUREN).length === 6, Object.keys(FIGUREN).length + " Figuren sind angelegt");
pruefe(new Set(namen).size === namen.length, "kein Name doppelt (" + namen.join(", ") + ")");
pruefe(Object.keys(FIGUREN).every((k) => FIGUREN[k].farbe),
       "jede Figur hat eine Farbe f\u00fcr den Platzhalter");
pruefe(typeof aus.figurWahlOeffnen === "function", "die Auswahl ist erreichbar");
pruefe(roh.includes("localStorage.setItem(\"valentin_figur\""), "die Wahl wird gemerkt");
pruefe(roh.includes("wahlOffen) return"), "w\u00e4hrend der Auswahl h\u00f6rt das Haus nicht auf Tasten");
const ohneBild = Object.keys(FIGUREN).filter((k) => !FIGUREN[k].stehen);
pruefe(!ohneBild.length, "alle Figuren haben Bilder " + ohneBild.join(", "));

// ---------- Die Verbindung ----------
console.log("Verbindung");
pruefe(/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(aus.NETZ_URL),
       "die Projektadresse sieht richtig aus (" + aus.NETZ_URL + ")");
if (!aus.NETZ_SCHLUESSEL) {
  console.log("  ----  kein Schl\u00fcssel eingetragen — das Spiel l\u00e4uft allein");
} else {
  pruefe(!/^eyJ.*service_role/.test(aus.NETZ_SCHLUESSEL) &&
         aus.NETZ_SCHLUESSEL.indexOf("service_role") < 0,
         "es ist nicht der service_role-Schl\u00fcssel");
  pruefe(aus.NETZ_SCHLUESSEL.startsWith("sb_publishable_") ||
         aus.NETZ_SCHLUESSEL.startsWith("eyJ"),
         "der Schl\u00fcssel hat die erwartete Form");
}
pruefe(roh.includes("supabase-js@2.45.4"), "die Bibliothek ist auf eine Fassung festgenagelt");
pruefe(typeof aus.netzStarten === "function" && typeof aus.netzAndereImRaum === "function",
       "die Netzfunktionen sind da");
pruefe(aus.NETZ_TAKT >= 50 && aus.NETZ_TAKT <= 250,
       "der Sendetakt liegt im Rahmen (" + aus.NETZ_TAKT + " ms)");
pruefe(aus.HOERWEITE > 0 && aus.HOERWEITE < 100,
       "die H\u00f6rweite ist ein Teil des Raums (" + aus.HOERWEITE + " %)");

// Gesendete und empfangene Rundruf-Namen muessen zusammenpassen
const gesendet = [...roh.matchAll(/event: "([a-z]+)",\s*\n?\s*payload/g)].map((m) => m[1]);
const gehoert  = [...roh.matchAll(/"broadcast", \{ event: "([a-z]+)" \}/g)].map((m) => m[1]);
[...new Set(gesendet)].forEach((e) =>
  pruefe(gehoert.includes(e), "was als \"" + e + "\" gesendet wird, wird auch geh\u00f6rt"));
pruefe(gehoert.length >= 2, gehoert.length + " Arten von Rundruf (" + gehoert.join(", ") + ")");
pruefe(roh.includes("const malenAllein = malen;") && roh.includes("const sagenAllein = sagen;"),
       "Zeichnen und Sprechen sind eingehängt, ohne das Bestehende zu \u00e4ndern");
pruefe(roh.includes("  netzAndereImRaum(raum);\n  vordergrundAllein(raum);"),
       "die anderen werden im Raum gezeichnet, nicht auf dem Bildschirm");
pruefe(roh.includes("function netzFigurMalen(a, raum, schrittDazu)"),
       "die fremde Figur bekommt den Raum mitgegeben");
pruefe(roh.includes("if (!NETZ_SCHLUESSEL ||"),
       "ohne Schl\u00fcssel startet nichts und das Spiel l\u00e4uft allein weiter");
pruefe(roh.includes('sessionStorage.getItem(NETZ_ICH_FACH)'),
       "die eigene Kennung bleibt \u00fcber das Neuladen hinweg dieselbe");
pruefe(roh.includes("if (d.figur && d.figur === MEINE_FIGUR && !ADMIN) return;"),
       "wer dieselbe Figur spielt wie ich, wird nicht als Fremder gezeichnet");

// ---------- Wiederkommen ----------
console.log("Wiederkommen");
pruefe(typeof aus.standLesen === "function" && typeof aus.standSichern === "function",
       "Standort merken und lesen sind da");
pruefe(roh.includes('addEventListener("pagehide", standSichern)'),
       "beim Weggehen wird gesichert");
pruefe(/function ortPruefen\(\) \{\s+if \(film \|\| blendZiel \|\| !verschlossen/.test(fs.readFileSync(path0.join(path0.dirname(datei), "gaeste.js"), "utf8")) && roh.includes("ortPruefen()"),
       "im Geheimraum wacht niemand hinter verschlossener T\u00fcr auf");
pruefe(roh.includes("Math.max(raum.links, Math.min(raum.rechts"),
       "der gemerkte Platz wird auf die Anschl\u00e4ge des Raums begrenzt");
pruefe(roh.includes("if (standAlt && wahlOffen) figurWahlSchliessen();"),
       "wer schon gew\u00e4hlt hat, wird nicht nochmal gefragt");
pruefe(roh.includes("spielt gerade deine Figur"),
       "ist die eigene Figur vergeben, wird neu gew\u00e4hlt");
pruefe(aus.MERK_SCHLUESSEL && aus.MERK_SCHLUESSEL.indexOf("valentin") === 0,
       "der Speicherplatz heisst nach dem Spiel (" + aus.MERK_SCHLUESSEL + ")");

// ---------- Chatten ----------
console.log("Chatten");
pruefe(roh.includes('if (e.key !== "Enter" && e.keyCode !== 13) return;'),
       "Enter \u00f6ffnet das Feld");
pruefe(roh.includes("Object.keys(tasten).forEach((k) => (tasten[k] = false));"),
       "gedr\u00fcckte Tasten werden beim \u00d6ffnen vergessen");
pruefe(roh.includes('if (editModus || umrissModus) return;'),
       "im Einricht- und Umrissmodus bleibt Enter, was es war");
pruefe(roh.includes('satzfeld.value = ""; satzfeld.blur();'),
       "Escape bricht ab, ohne zu schicken");
pruefe(/satzfeld\.focus\(\);[\s\S]{0,400}\}, true\);/.test(roh),
       "der Zuh\u00f6rer ist im Abfangen angemeldet und kommt vor allen anderen");
pruefe(roh.includes('wo.tagName === "INPUT"'),
       "in anderen Eingabefeldern funkt Enter nicht dazwischen");
pruefe(!html.includes('id="sagen"') && /<form id="eingabe"/.test(html) && roh.includes('addEventListener("submit"'), "abgeschickt wird mit Enter, auch auf dem Handy, einen Knopf gibt es nicht");
pruefe(roh.includes("#satzfeld.wach"), "das Feld leuchtet kurz auf, wenn es wach wird");
["klavierOffen", "ttOffen", "lobbyOffen", "automatOffen", "wahlOffen"].forEach((f) => {
  const stelle = roh.indexOf('if (e.key !== "Enter" && e.keyCode !== 13) return;');
  pruefe(roh.slice(stelle, stelle + 1500).indexOf(f) >= 0,
         "bei offenem " + f + " \u00f6ffnet Enter nichts");
});

// ---------- Der Gespraechsverlauf ----------
console.log("Verlauf");
pruefe(roh.includes("const VERLAUF_LAENGE = 20;"), "der Verlauf beh\u00e4lt 20 Zeilen");
pruefe(roh.includes("function verlaufGehoert(a, text)"),
       "mitgeschrieben wird auch, was andere sagen");
pruefe(roh.includes("if (Math.abs(a.x - figur.x) >= HOERWEITE) return;"),
       "nur was man h\u00f6rt — Nebenraum und Entfernung stehen nicht drin");
pruefe(roh.includes("if (a.raum !== raumNr) return;"),
       "und nur aus dem eigenen Raum");
pruefe(roh.includes('verlaufEintragen("ich"'), "das eigene Gesagte auch");
pruefe(roh.includes("verlauf.length > VERLAUF_LAENGE) verlauf.shift()"),
       "\u00e4ltere Zeilen fallen hinten raus");
pruefe(roh.includes("verlaufText(z.name)") && roh.includes("verlaufText(z.text)"),
       "Namen und Text werden entsch\u00e4rft — niemand schreibt HTML hinein");

// ---------- Ruhiger Modus ----------
// Eine Absicherung, kein Normalfall: Standard muss aus sein.
console.log("Ruhiger Modus");
pruefe(roh.includes('let RUHIG = false;'), "er ist von Haus aus aus");
pruefe(roh.includes('localStorage.getItem(RUHIG_FACH) === "1"'),
       "einmal gesetzt bleibt er im Browser");
pruefe(roh.includes("function ruhigAnhang()"),
       "er wird an die Aufgabenseiten weitergereicht");
const anhaenge = (roh.match(/ruhigAnhang\(\)/g) || []).length;
pruefe(anhaenge >= 5, "alle vier Aufgaben bekommen ihn mit (" + (anhaenge - 1) + ")");
pruefe(roh.includes('ruhigZeile.id = "wahl-ruhig";'),
       "umstellen geht in der Figurenauswahl");
["klavier/zwei.html", "labyrinth/zwei.html"].forEach((d) => {
  const pf = path.join(wurzel, d);
  if (!fs.existsSync(pf)) return;
  const t = fs.readFileSync(pf, "utf8");
  pruefe(t.includes("adresse.get('ruhig') === '1'") ||
         t.includes('adresse.get("ruhig") === "1"'),
         d + " liest ihn aus der Adresse");
});
const klv = path.join(wurzel, "klavier/zwei.html");
if (fs.existsSync(klv)) {
  const k = fs.readFileSync(klv, "utf8");
  pruefe(k.includes("if (RUHIG) return;          // keine aufblitzenden Tasten"),
         "am Klavier blitzt dann nichts");
  pruefe(k.includes("if (RUHIG) return;          // ohne Begleitung"),
         "und die Begleitung bleibt stumm");
  pruefe(k.includes("if (RUHIG) return;          // der Text steht da"),
         "die Wertung steht still, statt aufzupoppen");
  pruefe(/klPunkte \+= gut \? 100 : 80;/.test(k),
         "gewertet wird trotzdem weiter");
}

// ---------- Chat in den Aufgaben ----------
// Gelesen wird immer, geschrieben nur ausserhalb des laufenden Spiels.
console.log("Chat in den Aufgaben");
pruefe(roh.includes("function namensAnhang()"),
       "das Haus gibt den Anzeigenamen der Figur mit");
const namensAnhaenge = (roh.match(/namensAnhang\(\)/g) || []).length;
pruefe(namensAnhaenge >= 3, "Klavier und Tischtennis bekommen ihn (" + (namensAnhaenge - 1) + ")");

[["klavier/zwei.html", "kl", "klLaeuft"],
 ["tischtennis/zwei.html", "tt", "ttLaeuft"]].forEach(([d, k, flagge]) => {
  const pf = path.join(wurzel, d);
  if (!fs.existsSync(pf)) { pruefe(false, d + " fehlt"); return; }
  const t = fs.readFileSync(pf, "utf8");
  pruefe(t.includes('id="' + k + '-gespraech"'), d + ": der Verlauf steht da");
  pruefe(t.includes('id="' + k + '-eingabe"'), d + ": es gibt ein Eingabefeld");
  pruefe(t.includes('event: "sagt"') && t.includes("chatEintragen(\"er\""),
         d + ": Nachrichten des anderen kommen an");
  pruefe(t.includes("chatKanal.send"), d + ": eigene Nachrichten gehen hinaus");
  pruefe(t.includes("const zu = " + flagge + ";") || t.includes("const zu = " + flagge + " && ttServiert;"),
         d + ": während des Spiels ist das Feld zu");
  pruefe((t.match(/chatSperre\(\);/g) || []).length >= 4,
         d + ": die Sperre wird bei jedem Wechsel nachgezogen");
  pruefe(t.includes('e.target.id === "' + k + '-eingabe"'),
         d + ": Tippen im Chat löst keine Spieltaste aus");
  pruefe(t.includes("chatSicher(z.text)"),
         d + ": fremder Text wird entschärft");
  pruefe(t.includes('#' + k + '-chat { flex: none; height: var(--chat-hoehe);'),
         d + ': der Chatstreifen hat eine feste Höhe');
  pruefe(t.includes('#' + k + '-tafel { position: absolute; inset: 0 0 var(--chat-hoehe) 0;'),
         d + ': die Tafel hört über dem Chat auf, statt ihn zu verdecken');
});

// ---------- Vordergruende ----------
console.log("Vordergr\u00fcnde");
RAEUME.forEach((r, i) => {
  if (r.vordergrundbild) {
    const d = path.join(wurzel, r.vordergrundbild);
    pruefe(fs.existsSync(d), "  " + r.name + ": " + r.vordergrundbild + " liegt da");
    const bild = bildMass(d);
    const raumbild = r.bild ? bildMass(path.join(wurzel, r.bild)) : null;
    if (bild && raumbild) {
      pruefe(Math.abs(bild[0] / bild[1] - raumbild[0] / raumbild[1]) < 0.01,
             "  " + r.name + ": Vordergrund hat dasselbe Seitenverh\u00e4ltnis wie der Raum (" +
             bild.join("x") + " gegen " + raumbild.join("x") + ")");
    }
  }
  (r.vorne || []).forEach((v, j) => {
    const u = v.umriss || [];
    pruefe(u.length >= 3, "  " + r.name + ": Umriss " + j + " hat " + u.length + " Punkte");
    const drin = u.every(([x, y]) => x >= 0 && x <= 100 && y >= 0 && y <= 100);
    pruefe(drin, "  " + r.name + ": Umriss " + j + " liegt im Bild");
  });
});

{ const an = fs.readFileSync(path0.join(path0.dirname(datei), "andenken.js"), "utf8"), sq = fs.readFileSync(path0.join(path0.dirname(datei), "andenken.sql"), "utf8");
  const l = [...an.matchAll(/bild: "([^"]+)", raum: "([^"]+)"/g)];
  pruefe(l.length === 9 && new Set(l.map((k) => k[2])).size === 9 && l.every((k) => sq.includes("'andenken-" + k[1] + "'")), "neun Souvenirs in neun Räumen, und die Datenbank kennt alle"); }
{ const fu = fs.readFileSync(fundeDatei, "utf8"), l = [...fu.matchAll(/zahl: (\d),\n    ziffer: "([^"]+)"/g)];
  pruefe(l.length === 4 && l.every((k) => k[2].includes(" " + k[1] + " ")), "zu jeder der vier Ziffern gibt es einen Satz mit der richtigen Zahl"); }
pruefe((roh.match(/presence: \{ key: netzIch, enabled: true \}/g) || []).length === 2 && !/presence: \{ key: netzIch \}/.test(roh), "die Anwesenheit ist an beiden Kanälen eingeschaltet");
pruefe(roh.includes("TEMPO * vergangen") && roh.includes("blenden += 5 * vergangen"),
       "die Figur läuft nach Zeit, auf jedem Bildschirm gleich schnell");

// ---------- Aufgaben aus dem Ordner aufgaben/ ----------
console.log("Aufgaben");
const imHaus = new Set();
RAEUME.forEach((r) => (r.punkte || []).forEach((p) => { if (p.aufgabe) imHaus.add(p.aufgabe); }));
Object.keys(aus.AUFGABEN).forEach((id) => {
  const pf = path.join(wurzel, "aufgaben", id + ".html");
  const t = fs.existsSync(pf) ? fs.readFileSync(pf, "utf8") : "";
  const f = aus.FUNDE[id] || {};
  pruefe(imHaus.has(id), id + ": steht irgendwo im Haus");
  pruefe(t.includes('id: "' + id + '"'), id + ": die Seite ist da und meldet sich richtig");
  pruefe(["name", "haus", "lobby", "start", "gut", "titel", "text", "hilfe", "bar"].every((k) => f[k]), id + ": alle Texte sind geschrieben");
  try { new vm.Script((t.match(/<script>\n([\s\S]*?)\n<\/script>/) || [])[1] || "("); pruefe(true, id + ": das Skript ist lesbar"); }
  catch (e) { pruefe(false, id + ": " + e.message); }
});
const notiz = fs.readFileSync(path.join(wurzel, "notizbuch.js"), "utf8");
try { new vm.Script(notiz); pruefe(true, "das Notizbuch ist lesbar"); } catch (e) { pruefe(false, "Notizbuch: " + e.message); }
["SKIZZE", "RAND"].forEach((was) => {
  const teil = notiz.slice(notiz.indexOf("const " + was + " = {"), notiz.indexOf("};", notiz.indexOf("const " + was + " = {")));
  const fehlt = Object.keys(aus.FUNDE).filter((id) => !new RegExp("[ {,]" + id + ": \"").test(teil));
  pruefe(!fehlt.length, "zu jedem Fund steht im Notizbuch etwas unter " + was + " " + fehlt.join(", "));
});
imHaus.forEach((id) => pruefe(!!aus.AUFGABEN[id], "der Punkt \"" + id + "\" führt zu einer Aufgabe"));
pruefe(aus.FUNDE.klavier && aus.FUNDE.klavier.bar && aus.FUNDE.klavier.hilfe &&
       roh.includes('geloestMelden("klavier"'), "auch das Klavier wirft einen Fund aus");
pruefe(fs.existsSync(path.join(wurzel, "bilder/figuren/barkeeper.webp")) &&
       RAEUME.some((r) => r.wirt) && !roh.includes("p.bar)"),
       "der Barkeeper steht im Salon und wird angeklickt");
const nahe = [];
RAEUME.forEach((r) => (r.punkte || []).forEach((a, i) => r.punkte.slice(i + 1).forEach((b) => {
  const sp = (p) => (p.von !== undefined ? [p.von, p.bis] : [p.x, p.x]);
  const [a1, a2] = sp(a), [b1, b2] = sp(b);
  if (a.taste === b.taste && a1 <= b2 && b1 <= a2) nahe.push(r.name + ": " + a.titel + " / " + b.titel);
})));
pruefe(!nahe.length, "keine zwei Punkte liegen mit derselben Taste übereinander " + nahe.join("; "));

// ---------- Inventar ----------
console.log("Inventar");
const dinge = Object.keys(aus.GEGENSTAENDE || {});
pruefe(dinge.length > 0, dinge.length + " Gegenstand/Gegenst\u00e4nde angelegt (" + dinge.join(", ") + ")");
dinge.forEach((g) => {
  const d = aus.GEGENSTAENDE[g];
  pruefe(d.name && d.zeichen && d.text, "  " + g + " hat Name, Zeichen und Text");
});
pruefe(!/"gibt":/.test(roh) && roh.includes('was === "headset" ? "fund-tv" : was'), "das Headset gibt es nur bei der Quizshow");
pruefe(roh.includes('return LABYRINTH_FREI || hat("headset");') &&
       roh.includes("if (!labyrinthDarf()) { labyrinthOhneHeadset(laeufer); return; }"),
       "ins Labyrinth kommt auf beiden Seiten nur, wer ein Headset hat");
pruefe(roh.includes('location.search).has("frei")'), "mit ?frei geht es zum Testen auch ohne");
pruefe(fs.existsSync(path.join(wurzel, "inventar.sql")), "das SQL zum Anlegen liegt dabei");
if (fs.existsSync(path.join(wurzel, "inventar.sql"))) {
  const sql = fs.readFileSync(path.join(wurzel, "inventar.sql"), "utf8");
  pruefe(sql.includes("enable row level security"), "die Tabelle ist gesch\u00fctzt");
  pruefe(!/for update|for delete/.test(sql), "\u00e4ndern und l\u00f6schen sind niemandem erlaubt");
}

// ---------- Anmeldung ----------
console.log("Anmeldung");
{
  const sql = fs.readFileSync(path.join(wurzel, "anmeldung.sql"), "utf8");
  const rufe = [...new Set([...roh.matchAll(/"(valentin_[a-z]+)"/g)].map((m) => m[1]))]
    .filter((n) => ["valentin_registrieren", "valentin_anmelden", "valentin_abmelden", "valentin_stand",
                    "valentin_eintragen", "valentin_freigeben"].includes(n));
  pruefe(rufe.length === 6, "das Spiel ruft alle sechs Funktionen der Anmeldung auf");
  rufe.forEach((n) => pruefe(new RegExp("grant execute[^;]*public\\." + n + "\\(").test(sql), "  " + n + " ist freigegeben"));
  pruefe(!/\.from\("?(valentin_inventar|INVENTAR)/.test(roh), "das Inventar wird nie direkt gelesen");
  pruefe(/revoke all on public\.valentin_inventar/.test(sql) && /revoke all on public\.valentin_sitzungen/.test(sql),
         "an die Tabellen kommt niemand direkt");
  pruefe(sql.includes("extensions.crypt(") && !/localStorage[^;]*passwort/i.test(roh),
         "das Passwort liegt nirgends im Klartext");
  const namen = sql.match(/p_figur not in \(([^)]*)\)/)[1].replace(/[' ]/g, "").split(",").sort().join();
  pruefe(namen === Object.keys(aus.FIGUREN).sort().join(), "SQL und Spiel kennen dieselben Figuren");
  const muster = new RegExp(sql.match(/!~ '([^']+)'/)[1]);
  pruefe(Object.keys(aus.FUNDE).concat("tuercode").map((f) => "fund-" + f).concat(Object.keys(aus.GEGENSTAENDE)).every((g) => muster.test(g)),
         "jeder Fund und jeder Gegenstand lässt sich eintragen");
}

// ---------- Die Platte ----------
console.log("Tischtennis");
const ttPfad = path.join(wurzel, aus.TT_SEITE || "tischtennis/zwei.html");
pruefe(fs.existsSync(ttPfad), "die Seite liegt da, wo das Haus sie sucht (" +
       (aus.TT_SEITE || "?") + ")");
pruefe(roh.includes('"tt-" + [netzIch, partnerId].sort().join("-")'),
       "das Paar bekommt einen gemeinsamen Kanal");
pruefe(roh.includes('if (d.art === "rekord" && inventarKlient'),
       "das Haus erf\u00e4hrt, wenn das Ziel erreicht ist");
pruefe(!/TT_SCHLAEGER_B|ttBallSchritt|TT_PARTNER/.test(roh),
       "das Spiel selbst steckt nicht mehr im Haus");
pruefe(roh.includes("(uebung, mit) => ttDirekt(mit)"),
       "der Partner aus der Lobby wird mitgenommen");

// ---------- Das Klavier ----------
console.log("Klavier");
const klPfad = path.join(wurzel, aus.KLAVIER_SEITE || "klavier/zwei.html");
pruefe(fs.existsSync(klPfad), "die Seite liegt da, wo das Haus sie sucht (" +
       (aus.KLAVIER_SEITE || "?") + ")");
pruefe(roh.includes('"kl-" + [netzIch, partnerId].sort().join("-")'),
       "das Paar bekommt einen gemeinsamen Kanal");
pruefe(roh.includes('if (d.art === "geloest") { klavierGeloest = true;'),
       "das Haus erf\u00e4hrt, wenn das St\u00fcck geschafft ist");
pruefe(roh.includes('if (d.art === "fertig") klavierSchliessen();'),
       "und macht zu, wenn die Seite es sagt");
pruefe(!/KL_WEISS|klSongBauen|KL_PHRASEN/.test(roh),
       "das Klavierspiel selbst steckt nicht mehr im Haus");
pruefe(roh.includes("(uebung, mit) => klavierDirekt(mit)"),
       "der Partner aus der Lobby wird mitgenommen");

// ---------- Das Labyrinth ----------
console.log("Labyrinth");
const tore = [];
RAEUME.forEach((r) => (r.punkte || []).forEach((p) => {
  if (p.labyrinth) tore.push(r.name + " / " + p.titel + " -> " + p.labyrinth);
}));
pruefe(tore.length === 2, "zwei Zug\u00e4nge: " + tore.join("; "));
pruefe(tore.some((t) => t.endsWith("laeufer")) && tore.some((t) => t.endsWith("monitor")),
       "einer f\u00fcr den L\u00e4ufer, einer f\u00fcr den F\u00fchrenden");
pruefe(tore.some((t) => t.indexOf("Dachterrasse") === 0 && t.endsWith("monitor")),
       "von der Dachterrasse sieht man das Labyrinth — das ist der Hinweis");
const labPfad = path.join(wurzel, aus.LABYRINTH_SEITE);
pruefe(fs.existsSync(labPfad), "die Seite liegt da, wo das Haus sie sucht (" +
       aus.LABYRINTH_SEITE + ")");
if (fs.existsSync(labPfad)) {
  const lab = fs.readFileSync(labPfad, "utf8");
  pruefe(lab.includes("['laeufer', 'monitor'].includes(adresse.get('rolle'))"),
         "die Seite kennt beide Rollen");
}
pruefe(roh.includes('"?rolle=" + rolle'), "das Haus gibt die Rolle mit");
pruefe(roh.includes("function labyrinthLobby(rolle)") && roh.includes("labyrinthLobby(p.labyrinth);"),
       "hinein geht es \u00fcber die Lobby, nicht direkt");
pruefe(roh.includes('inventarKlient.channel("lobby-" + raum'),
       "die Lobby h\u00e4ngt an einem Kanal je Aufgabe");
pruefe(roh.includes("if (!er || er.partner !== netzIch) return;"),
       "es geht erst los, wenn zwei einander gew\u00e4hlt haben");
pruefe(roh.includes("LOBBY_QUELLE.losSagen(meiner);"),
       "wer das Paar zuerst sieht, sagt es dem anderen ausdr\u00fccklich");
pruefe(roh.includes("if (kanal) setTimeout(() => { try { kanal.unsubscribe(); } catch (e) {} }, 400);"),
       "abgemeldet wird erst danach, damit die Nachricht noch hinausgeht");
pruefe(roh.includes('"lab-" + [netzIch, partnerId].sort().join("-")'),
       "das Paar bekommt einen gemeinsamen Kanal, auf dessen Namen beide kommen");
pruefe(roh.includes('"&kanal=" + encodeURIComponent(kanal)'),
       "der Kanalname geht in der Adresse an die Labyrinthseite");
pruefe(roh.includes('(uebung, mit) => labyrinthStarten(rolle, mit)'),
       "der Partner aus der Lobby wird ins Labyrinth mitgenommen");
pruefe(roh.includes('"&partner=" + encodeURIComponent(andereFigur)'),
       "die Figur des Partners geht mit, damit oben sein Kopf steht");
if (fs.existsSync(labPfad)) {
  const lab3 = fs.readFileSync(labPfad, "utf8");
  pruefe(lab3.includes("const VERLAUF_LAENGE = 20;"), "der Chat beh\u00e4lt 20 Zeilen");
  pruefe(lab3.includes("kanal.send({ type: 'broadcast', event: 'sagt'"),
         "die Seite schickt selbst, ohne Umweg \u00fcber das Haus");
  pruefe(lab3.includes("if (!KANAL_NAME || typeof supabase === 'undefined') return;"),
         "ohne Kanalnamen bleibt die Testseite benutzbar");
  pruefe(lab3.includes("if (!payload || payload.von === ICH) return;"),
         "die eigenen Zeilen kommen nicht doppelt zur\u00fcck");
  pruefe(lab3.includes("eintragen('ereignis'"),
         "auch Fallen und der G\u00e4rtner stehen im Verlauf");
}
["klavier", "tischtennis", "labyrinth"].forEach((raum) =>
  pruefe(roh.indexOf('"' + raum + '"') >= 0, "die Aufgabe \"" + raum + "\" hat einen eigenen Raum"));
pruefe(roh.includes('"labyrinth",\n    rolle'),
       "beim Labyrinth wird die Seite mitgemeldet");
if (fs.existsSync(labPfad)) {
  const lab2 = fs.readFileSync(labPfad, "utf8");
  pruefe(lab2.includes("if (ROLLE === 'monitor') return;"),
         "wer am Monitor sitzt, kann nicht laufen — er sieht zu");
  pruefe(lab2.includes("if (ROLLE === 'laeufer') return;             // der L\u00e4ufer markiert nicht"),
         "und der L\u00e4ufer markiert nichts auf dem Plan");
}
pruefe(roh.includes("labyrinthOffen"), "solange es offen ist, h\u00f6rt das Haus nicht auf Tasten");

console.log(fehler === 0 ? "\nAlles in Ordnung." : "\n" + fehler + " Fehler.");
process.exit(fehler === 0 ? 0 : 1);
