// Prüflauf für die Klavierseite. Ohne Browser: Die Datei wird gelesen,
// der Teil zwischen den Script-Marken in einem Kasten ausgeführt und die
// Melodie durchgerechnet.
//
//   cd ~/Projekte/games/valentin/klavier && node klaviertest.js
//
// Geprüft wird, was man beim Spielen nicht sieht: ob die Melodie auf der
// Klaviatur liegt, ob die Aufteilung zwischen den beiden stimmt, ob zwei
// gleiche Noten zu dicht beieinanderliegen, und ob die Seite ohne Haus
// und ohne Verbindung läuft.

const fs = require("fs");
const vm = require("vm");

const datei = process.argv[2] || "zwei.html";
const roh = fs.readFileSync(datei, "utf8");

let fehler = 0;
function pruefe(gut, text) {
  if (!gut) fehler++;
  console.log((gut ? "  ok    " : "  FEHLT ") + text);
}

// ---------- Attrappen ----------
// Die Seite baut beim Laden ihre Oberfläche auf. Hier gibt es kein DOM,
// also wird so viel vorgetäuscht, wie zum Durchlaufen nötig ist.
const nichts = () => {};
function element() {
  const el = {
    style: {}, classList: { add: nichts, remove: nichts, contains: () => false },
    children: [], textContent: "", innerHTML: "",
    appendChild(k) { this.children.push(k); return k; },
    removeChild: nichts, remove: nichts,
    addEventListener: nichts, removeEventListener: nichts,
    querySelector: () => element(), querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 800, height: 600 }),
    setAttribute: nichts, removeAttribute: nichts, before: nichts, getAttribute: () => null,
    getContext: () => ({
      save: nichts, restore: nichts, clearRect: nichts, fillRect: nichts,
      beginPath: nichts, closePath: nichts, moveTo: nichts, lineTo: nichts,
      arc: nichts, ellipse: nichts, fill: nichts, stroke: nichts,
      drawImage: nichts, measureText: () => ({ width: 10 }), fillText: nichts,
      translate: nichts, rotate: nichts, scale: nichts, clip: nichts,
      createLinearGradient: () => ({ addColorStop: nichts })
    })
  };
  return el;
}

const kasten = {
  console, Math, Date, JSON, Object, Array, String, Number, Boolean,
  isNaN, parseInt, parseFloat, Set, Map, Infinity, RegExp, Error,
  setTimeout: () => 0, clearTimeout: nichts, setInterval: () => 0,
  clearInterval: nichts, requestAnimationFrame: () => 0,
  cancelAnimationFrame: nichts, performance: { now: () => 0 },
  location: { search: "" },
  URLSearchParams: function () { this.get = () => null; },
  addEventListener: nichts,
  document: {
    head: element(), body: element(),
    getElementById: () => element(),
    createElement: () => element(),
    querySelector: () => element(), querySelectorAll: () => [],
    activeElement: null, addEventListener: nichts
  },
  Image: function () { this.addEventListener = nichts; },
  localStorage: { getItem: () => null, setItem: nichts }
};
kasten.window = kasten;
kasten.globalThis = kasten;
vm.createContext(kasten);
vm.runInContext(require("fs").readFileSync(require("path").join(__dirname, "../chat.js"), "utf8"), kasten);

const marken = [...roh.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const skript = marken.map((m) => m[1]).join("\n");

// Die äussere Klammer öffnen, damit die Innereien erreichbar werden
const innen = skript
  .replace(/^\s*\(function \(\) \{\s*"use strict";/, "")
  .replace(/\}\)\(\);\s*$/, "");

try {
  vm.runInContext(innen +
    "\nglobalThis.__aus = { KL_WEISS, KL_SCHWARZ, KL_ALLE, KL_VON_TASTE," +
    " KL_OBEN, KL_UNTEN, KL_GUT, KL_SCHWELLE, klSongBauen, klSeiteBestimmen," +
    " klavierStarten };", kasten);
} catch (e) {
  console.error("FEHLER beim Laden der Seite: " + e.message);
  process.exit(1);
}

const aus = kasten.__aus;
const { KL_WEISS, KL_SCHWARZ, KL_ALLE, KL_VON_TASTE, KL_OBEN, KL_UNTEN,
        KL_GUT, klSongBauen } = aus;

console.log("Klaviatur");
pruefe(KL_WEISS.length + KL_SCHWARZ.length === Object.keys(KL_ALLE).length,
       "keine Note doppelt (" + Object.keys(KL_ALLE).length + " Tasten)");
const kuerzel = [...KL_WEISS, ...KL_SCHWARZ].map((t) => t.kuerzel.toLowerCase());
pruefe(new Set(kuerzel).size === kuerzel.length, "jede Rechnertaste nur einmal vergeben");
pruefe(Object.keys(KL_VON_TASTE).length === kuerzel.length,
       "Zuordnung Taste zu Note vollst\u00e4ndig");

console.log("Melodie");
const song = klSongBauen();
const unbekannt = song.noten.filter((n) => !KL_ALLE[n.note]).map((n) => n.note);
pruefe(unbekannt.length === 0, "alle Noten liegen auf der Klaviatur" +
       (unbekannt.length ? " — fehlt: " + [...new Set(unbekannt)].join(", ") : ""));
pruefe(song.noten.length > 20, song.noten.length + " Noten, L\u00e4nge " +
       Math.round(song.laenge / 1000) + " Sekunden");

console.log("Beide gleich schwer");
const einer = song.noten.filter((n) => n.wer === 0);
const anderer = song.noten.filter((n) => n.wer === 1);
pruefe(einer.length === anderer.length,
       "gleich viele Noten: " + einer.length + " zu " + anderer.length);

// Gleich viele Noten allein reicht nicht. Der Bass ist ein Pulsschlag,
// die Melodie ein Stueck — beide muessen beides spielen.
const tausch = (skript.match(/KL_TAUSCH = (\d+)/) || [])[1];
pruefe(tausch, "es gibt einen Stimmentausch (nach " + tausch + " Z\u00e4hlzeiten)");
pruefe(skript.includes("const wessen = t < KL_TAUSCH ? wer : (wer === 0 ? 1 : 0);"),
       "nach dem Tausch geh\u00f6rt die Stimme dem anderen");

const zaehler = +(skript.match(/KL_ZAEHLER = (\d+)/) || [])[1];
const vorher = song.noten.filter((n) => n.zeit < tausch * zaehler);
const nachher = song.noten.filter((n) => n.zeit >= tausch * zaehler);
[0, 1].forEach((w) => {
  pruefe(vorher.some((n) => n.wer === w) && nachher.some((n) => n.wer === w),
         "Spieler " + (w + 1) + " spielt vor und nach dem Tausch");
});

pruefe(Math.min(einer[0].zeit, anderer[0].zeit) === 0, "beide beginnen zur selben Zeit");
const endeA = Math.max(...einer.map((n) => n.zeit + n.dauer));
const endeB = Math.max(...anderer.map((n) => n.zeit + n.dauer));
pruefe(Math.abs(endeA - endeB) < 1500,
       "beide enden ungef\u00e4hr zusammen (" + Math.round(Math.abs(endeA - endeB)) +
       " ms auseinander)");

// Die Stimmen duerfen sich nie auf derselben Taste treffen
const kollision = [];
einer.forEach((a) => anderer.forEach((b) => {
  if (a.note === b.note && Math.abs(a.zeit - b.zeit) < KL_GUT * 2)
    kollision.push(a.note + " bei " + Math.round(a.zeit) + " ms");
}));
pruefe(kollision.length === 0,
       "die beiden kommen sich auf keiner Taste in die Quere" +
       (kollision.length ? " — " + kollision.join("; ") : ""));


console.log("Die H\u00e4nde bleiben, wo sie sind");
// Auf einer Rechnertastatur spielt man nur, wenn die Hand nicht wandern
// muss. Links A S D F mit T dar\u00fcber, rechts H J K L \u00d6 mit O dar\u00fcber.
const LINKE = ["A", "S", "D", "F"];
const RECHTE = ["G", "H", "J", "K"];
const erlaubt = LINKE.concat(RECHTE);
const gebraucht = [...new Set(song.noten.map((n) => KL_ALLE[n.note].kuerzel))];
const daneben = gebraucht.filter((k) => !erlaubt.includes(k));
pruefe(daneben.length === 0,
       gebraucht.length + " Tasten, alle auf A S D F G H J K" +
       (daneben.length ? " — ausser " + daneben.join(", ") : ""));
pruefe(gebraucht.length <= 8, "nicht mehr als acht Tasten im ganzen St\u00fcck");
const schwarz = gebraucht.filter((k) => KL_SCHWARZ.some((t) => t.kuerzel === k));
pruefe(schwarz.length === 0, "keine einzige schwarze Taste");

// Jede Stimme spannt \u00fcber beide Handgruppen — eine Hand reicht nicht
[["die obere Stimme", KL_OBEN], ["die untere Stimme", KL_UNTEN]].forEach(
  ([name, stimme]) => {
    const toene = stimme.filter(([x]) => x).reduce((a, [x]) =>
      a.concat(Array.isArray(x) ? x : [x]), []);
    const k = [...new Set(toene.map((t) => KL_ALLE[t].kuerzel))];
    pruefe(k.some((x) => LINKE.includes(x)) && k.some((x) => RECHTE.includes(x)),
           name + " liegt auf " + k.sort().join(" ") + " — beide H\u00e4nde");
  });

console.log("Begleitung und Farben");
pruefe(skript.includes("const KL_AKKORDE = ["),
       "unter den beiden Stimmen l\u00e4uft eine Begleitung mit");
pruefe(skript.includes("function klBegleitung(t)"), "sie l\u00e4uft von selbst");
pruefe(!/KL_AKKORDE[\s\S]{0,400}klPunkte/.test(skript),
       "sie wird nicht gewertet — man dr\u00fcckt daf\u00fcr nichts");
const akk = (skript.match(/\[T\.[A-H]\d/g) || []).length;
pruefe(akk >= 8, akk + " Akkordt\u00f6ne — die Folge des Kanons");
pruefe(skript.includes("const KL_HAND = {"), "die Tasten sind nach Hand eingef\u00e4rbt");
const links = (skript.match(/C4: "links"/) || []).length;
pruefe(links === 1 && skript.includes('G4: "rechts"'),
       "A S D F geh\u00f6ren links, G H J K rechts");
pruefe(skript.includes('(KL_HAND[t.note] || "aus")'),
       "was im St\u00fcck nicht vorkommt, wird blass dargestellt");

console.log("Anfang und Ende");
const vor = +(skript.match(/KL_VORTAKTE = (\d+)/) || [])[1];
const nach = +(skript.match(/KL_NACHTAKTE = (\d+)/) || [])[1];
pruefe(vor >= 2, vor + " Akkorde Vorspiel, bevor die beiden einsetzen");
pruefe(nach >= 2, nach + " Akkorde Nachspiel, w\u00e4hrend die Tafel dasteht");
pruefe(skript.includes("const KL_VORLAUF  = KL_VORTAKTE * 4 * KL_ZAEHLER;"),
       "der Vorlauf ist genau so lang wie das Vorspiel — sonst setzt es schief ein");
pruefe(skript.includes("function klAusklang()"), "nach dem letzten Ton klingt es weiter");
pruefe(skript.includes("klAusklang();                 // klingt weiter"),
       "das Nachspiel startet beim Beenden, nicht erst beim Schliessen");
pruefe(skript.includes("klNachUhren.forEach(clearTimeout);"),
       "beim Abbrechen h\u00f6rt auch das Nachspiel auf");
pruefe(skript.includes("(dran + KL_VORTAKTE) % KL_AKKORDE.length"),
       "die Vortakte m\u00fcnden auf den Akkord, mit dem die beiden einsetzen");

console.log("Zwei H\u00e4nde");
// Eine Stimme aus lauter Einzelnoten kann man mit einem Finger
// abarbeiten. Griffe sind der Grund, zwei H\u00e4nde zu brauchen.
function griffe(noten) {
  const proZeit = {};
  noten.forEach((n) => { proZeit[n.zeit] = (proZeit[n.zeit] || 0) + 1; });
  return Object.values(proZeit).filter((v) => v > 1).length;
}
[0, 1].forEach((w) => {
  const seine = song.noten.filter((n) => n.wer === w);
  pruefe(griffe(seine) >= 1,
         "Spieler " + (w + 1) + " hat " + griffe(seine) +
         " Griffe — daf\u00fcr braucht er beide H\u00e4nde");
});
pruefe(KL_UNTEN.some(([n]) => n === null),
       "die untere Stimme ist versetzt — sonst tr\u00e4fen sich beide auf einer Taste");
pruefe(skript.includes("t += laenge;                        // null ist eine Pause"),
       "eine Pause r\u00fcckt die Zeit vor, ohne eine Note zu setzen");

console.log("Melodie, Feinheiten");
// Zwei gleiche Noten zu dicht beieinander: die Trefferfenster überlappen,
// dann wertet ein Tastendruck die falsche.
const eng = [];
song.noten.forEach((a, i) => {
  song.noten.slice(i + 1).forEach((b) => {
    if (a.note === b.note && Math.abs(a.zeit - b.zeit) < KL_GUT * 2 && a.wer === b.wer)
      eng.push(a.note + " bei " + Math.round(a.zeit) + " und " + Math.round(b.zeit) + " ms");
  });
});
pruefe(eng.length === 0, "keine zwei gleichen Noten im selben Trefferfenster" +
       (eng.length ? " — " + eng.join("; ") : ""));

console.log("Wer spielt welche H\u00e4lfte");
pruefe(skript.includes("function klSeiteBestimmen(partnerId)"),
       "die Seite wird aus den beiden Kennungen bestimmt");
pruefe(skript.includes('klIchBin = partnerId && String(ICH) > String(partnerId) ? 1 : 0;'),
       "die kleinere Kennung spielt die erste H\u00e4lfte — beide rechnen dasselbe aus");
pruefe(!/n\.wer === 0/.test(skript) && !/n\.wer !== 0/.test(skript),
       "nirgends steht fest, dass ich die erste H\u00e4lfte spiele");
pruefe(skript.includes("const klAnderer = () => (klIchBin === 0 ? 1 : 0);"),
       "der \u00dcbungspartner \u00fcbernimmt die andere H\u00e4lfte");

console.log("Beide Seiten \u00fcben");
pruefe(skript.includes("function klSeiteWechseln()"),
       "allein kann man die Seite wechseln");
pruefe(skript.includes("const klDarfWaehlen = () => !PARTNER_ID;"),
       "nur allein — mit einem Mitspieler entscheiden die Kennungen");
pruefe(skript.includes('if (!klDarfWaehlen()) return;'),
       "mit Mitspieler l\u00e4uft der Wechsel ins Leere");
pruefe(skript.includes('klIchBin === 0 ? "Lieber die Melodie" : "Lieber den Bass"'),
       "der Knopf sagt, worauf man wechselt");

console.log("Allein und ohne Haus");
pruefe(skript.includes('if (!KANAL_NAME || typeof supabase === "undefined") return;'),
       "ohne Kanal bleibt der \u00dcbungspartner — die Seite l\u00e4uft allein");
pruefe(skript.includes("if (!window.parent || window.parent === window) return;"),
       "ohne Haus wird nichts gemeldet und nichts bricht");
pruefe(!/\bfensterZu\b|\bsatzfeld\b|\bMEINE_FIGUR\b|\bnetzIch\b/.test(skript),
       "keine Reste aus dem Haus mehr drin");

console.log("Was die Seite dem Haus sagt");
pruefe(skript.includes('melden({ art: "fertig" })'), "sie sagt, wenn zugemacht werden soll");
pruefe(skript.includes('melden({ art: "geloest" })'), "und wenn das St\u00fcck geschafft ist");

console.log("Draufhauen lohnt sich nicht");
const abzug = +(skript.match(/KL_ABZUG = (\d+)/) || [])[1];
pruefe(abzug > 0, "ein Fehlgriff kostet " + abzug + " Punkte");
pruefe(skript.includes("klPunkte = Math.max(0, klPunkte - KL_ABZUG);"),
       "abgezogen wird, aber nie unter null");
pruefe(skript.includes('klUrteil("Daneben", "#e8705a");'),
       "man sieht den Fehlgriff auch");
// Wer alle Tasten drueckt, trifft einmal und zahlt fuer den Rest
const tasten = Object.keys(KL_ALLE).length;
const beiAllen = 100 - (tasten - 1) * abzug;
pruefe(beiAllen < 0,
       "alle " + tasten + " Tasten zu dr\u00fccken bringt " + beiAllen +
       " statt 100 Punkte — schlechter als gar nichts");
// Und es darf nicht so hart sein, dass ein ehrlicher Fehler alles kostet
pruefe(abzug < 100, "ein einzelner Fehlgriff kostet weniger als ein Treffer bringt");

console.log("Zeitverz\u00f6gerung");
pruefe(!/klTon\(KL_ALLE\[n\.note\]\.freq, n\.dauer\);[\s\S]{0,80}klPunkte \+= gut/.test(skript),
       "der Ton des anderen kommt nicht aus seiner Nachricht — sonst steckt " +
       "die Netzverz\u00f6gerung in der Musik");
pruefe(skript.includes("if (n.wer !== klIchBin && !n.getoent && dt <= 0) {"),
       "die fremde Stimme klingt \u00f6rtlich zu ihrer eigenen Zeit");
// dt ist die Zeit BIS zum Treffpunkt. Bei dt >= 0 klaenge im ersten Bild
// das ganze Stueck auf einmal — der Fehler, den Knox gehoert hat.
pruefe(/const dt = n\.zeit - t;/.test(skript),
       "dt ist die Zeit bis zum Treffpunkt, vor der Note also positiv");
pruefe(skript.includes("KL_PARTNER.abstimmen = function (beiLos)"),
       "es gibt einen gemeinsamen Start");
pruefe(skript.includes('const ichGebeDasZeichen = String(ICH) < String(PARTNER_ID);'),
       "wer das Zeichen gibt, steht durch die Kennungen fest");
pruefe(skript.includes("anfangen(RUHIG), 60000);"),
       "meldet sich niemand, geht es nach einer Minute allein los");
pruefe(skript.includes("if (!KL_PARTNER.abstimmen) { losgehen(RUHIG); return; }"),
       "der Übungspartner fängt weiterhin sofort an");
pruefe(!/beenden = function \(\) \{[^}]*bereitDa = false/.test(skript),
       "wer zuerst bereit war, wird nicht vergessen");
pruefe(skript.includes("const ruhig = RUHIG || erRuhig;"),
       "hat es einer ruhig, spielen beide im langsamen Tempo");
pruefe(!/anhören/.test(roh), "das Vorspielen ist weg");
pruefe(skript.includes("function klUebenStarten()"), "man kann die Tasten vorher üben");

console.log("Was \u00fcber die Leitung geht");
pruefe(skript.includes('kanal.send({ type: "broadcast", event: "note"'),
       "je Note ein Ergebnis, nicht der Tastendruck selbst");
pruefe(!/event: "taste"/.test(skript),
       "der Tastendruck geht nie hinaus — sonst entscheidet die Verz\u00f6gerung");
pruefe(skript.includes("window.klNoteMelden(klSong.noten.indexOf(beste)"),
       "ein Treffer wird gemeldet");
pruefe(skript.includes("window.klNoteMelden(klSong.noten.indexOf(n), null)"),
       "eine verpasste Note auch");

console.log(fehler === 0 ? "\nAlles in Ordnung." : "\n" + fehler + " Fehler.");
process.exit(fehler === 0 ? 0 : 1);
