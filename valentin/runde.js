// ======================================================================
// Die Runde
//
//    Akt, Abstimmungen und Ende. Alles, was hier steht, kommt fertig aus
//    der Datenbank (valentin_stand) und ist schon auf die eigene Figur
//    zugeschnitten. Was man nicht wissen darf, kommt gar nicht erst an.
//
//    Umgeschaltet wird von der Spielleitung in der Ansicht ?admin.
// ======================================================================
"use strict";
var RUNDE = null;                     // der letzte Stand aus der Datenbank

const AKT_FRAGE = ["", "Was haben wir gestern überhaupt gemacht?", "Was war im Punsch?", "Wer war zu welchem Zeitpunkt am Punsch?"];
const PHASE_NAME = { akt1: "Akt 1", akt2: "Akt 2", wahl1: "Erste Abstimmung", akt3: "Akt 3", wahl2: "Schlussabstimmung", stich: "Stichwahl", ende: "Das Ende" };
const WEITER = { akt1: "Akt 2 öffnen", akt2: "Erste Abstimmung öffnen", wahl1: "Abstimmung schliessen und Akt 3 öffnen", akt3: "Schlussabstimmung öffnen", wahl2: "Schlussabstimmung auszählen", stich: "Stichwahl auszählen" };

// In Akt 1 weiss noch niemand, dass jemand etwas verbockt hat. Von Schuld,
// Verdacht und Abstimmungen ist darum erst ab Akt 2 die Rede.
const abAkt2 = () => !!RUNDE && RUNDE.akt > 1;
const ZIEL_AKT2 = "Jemand hat gestern etwas verbockt. Vielleicht war es sogar mehr als eine Person. Findet heraus, wer dahintersteckt, und sorge dafür, dass am Ende nicht du beschuldigt wirst.";
const ANFANG = [
  ["Was ist gestern passiert?", () => "<p>Gestern war Valentinsfeier im Château Le Baux. Du bist heute Morgen im Salon aufgewacht. Auf den Tischen stehen leere Gläser, der Barkeeper räumt bereits auf. Du weisst, wer du bist, aber an die Feier selbst kannst du dich nicht erinnern. Den anderen Gästen geht es offenbar genauso.</p>" +
    (abAkt2() ? "<p>Irgendetwas ist gestern schiefgelaufen. Findet gemeinsam heraus, was es war. Überleg dir aber gut, was du den anderen erzählst. Vielleicht hast du selbst etwas angestellt, von dem du lieber nichts mehr wissen würdest.</p>"
      : "<p>Findet gemeinsam heraus, was gestern los war. Was du den anderen erzählst, entscheidest du selbst. Vielleicht kommt etwas zum Vorschein, das du lieber für dich behältst.</p>")],
  ["Dein Ziel", () => '<p class="ziel"><b>' + (abAkt2() ? ZIEL_AKT2 : "Findet heraus, was gestern passiert ist.") + '</b></p>' +
    "<p>Ihr sucht gemeinsam nach Spuren im Haus. Wer ein Rätsel zu zweit löst, erhält einen Fund über die Feier. Ausserdem erfährst du nach und nach, was du und andere Gäste gestern getan haben.</p>" +
    "<p>Was du über dich oder die anderen erfährst, musst du nicht preisgeben. Du darfst Fragen stellen, Hinweise austauschen, etwas für dich behalten" + (abAkt2() ? " oder deinen Verdacht äussern" : "") + ". Du musst dafür keine Rolle ausspielen.</p>" +
    (!abAkt2() ? "" : "<p>Am Ende stimmt ihr darüber ab, wer verantwortlich ist. Du erreichst dein persönliches Spielziel, wenn du dabei nicht beschuldigt wirst – egal, was du gestern getan hast.</p>")],
  ["So spielst du mit anderen", () => "<ul><li>Klick im Haus auf ein Zeichen. Es zeigt dir, was du dort machen kannst. Auch der Barkeeper und manche kleinen Dinge lassen sich anklicken.</li>" +
    "<li>Lade einen anderen echten Spieler ein. Sobald ihr beide bereit seid, beginnt das Rätsel. Ihr bekommt unterschiedliche Aufgaben oder Hinweise. Sprecht euch im Chat ab.</li>" +
    "<li>Ihr müsst keine festen Teams bilden. Frag jemanden, der gerade Zeit hat, und löst ein Rätsel zu zweit. Auch wer die Aufgabe schon kennt, darf dir helfen. Deine eigenen Funde und Erinnerungen erhältst du trotzdem. Seid ihr zu dritt, wechselt euch ab, damit jeder mal dran ist.</li>" +
    "<li>Figuren, die gerade von niemandem gespielt werden, laufen trotzdem im Haus herum. Sie gehören zur Geschichte, können aber keine Rätsel mit dir lösen. Klick sie an, wenn du sie ansprechen willst.</li></ul>" +
    '<p class="tasten"><kbd>A</kbd> <kbd>D</kbd> laufen, auch in den nächsten Raum · <kbd>W</kbd> <kbd>S</kbd> Treppe hinauf und hinunter · <kbd>Leertaste</kbd> hüpfen · <kbd>Enter</kbd> schreiben · <kbd>N</kbd> Notizbuch · <kbd>F</kbd> Figur</p>' + rundeSpaeter()]
];
// Wer erst nach Akt 1 dazukommt
function rundeSpaeter() {
  if (!RUNDE || RUNDE.phase === "akt1" || RUNDE.phase === "ende") return "";
  return '<p class="spaeter">Du bist mitten in einer laufenden Runde eingestiegen. Die anderen suchen bereits nach Hinweisen. Du kannst jederzeit mit ihnen spielen und die eigenen Erinnerungen von Anfang an nachholen. Frag den Barkeeper, wenn du nicht weisst, wo du beginnen sollst.<br><span class="leise">' +
    "Akt " + RUNDE.akt + " von 3 · Deine Erinnerungen: " + RUNDE.akte.length + "/9 · " + rundeNaechste() + "</span></p>";
}
function rundeNaechste() {
  const r = RUNDE;
  return r.phase === "akt1" ? "Akt 2 öffnet die Spielleitung" : r.wahl ? "Abstimmung ist offen" : r.phase === "akt3" ? "Schlussabstimmung nach diesem Akt, die Spielleitung kündigt sie an"
    : r.phase === "ende" ? "Die Runde ist zu Ende" : "Erste Abstimmung nach Akt 2, die Spielleitung kündigt sie an";
}
function rundeFortschritt() {
  const r = RUNDE;
  if (!r) return "";
  return "Eigene Erinnerungen " + r.akte.length + "/9 · Persönliche Hinweise " + r.beob.length + "/9 · Akt " + r.akt + ": " + Math.max(0, Math.min(3, r.akte.length - 3 * (r.akt - 1))) + "/3";
}

let rundeErstmals = false;
let rundeBau = null, rundeWahl = [], rundeSagt = "", rundeSeite = -1, rundeMerk = null;
let rundeLohn = null, lohnWarte = [];      // was gerade neu dazukam, und was noch gezeigt werden will
let rundeZiel = null, zielHolt = false;    // das persönliche Ergebnis am Ende
// Wer weiss was? Diese Namen stehen überall gleich, auch im Notizbuch. Die
// vierte Ebene ist die Rückblende am Schluss, siehe schluss.js.
const WISSEN = {
  erinnerung: ["Deine Erinnerung", "Nur deine Figur erinnert sich daran."],
  hinweis: ["Persönlicher Hinweis", "Nur deine Figur hat das erfahren, die andere weiss nichts davon."],
  gemeinsam: ["Gemeinsame Erkenntnis", "Alle können das nachlesen."],
  fund: ["Fund zu zweit", "Den habt ihr beide."]
};
const LOHN_HINWEIS = "<h3>Dein Notizbuch</h3><p>Hier findest du die Dinge, die du im Haus entdeckt hast, und Erinnerungen an den gestrigen Abend. Es gibt drei Arten von Hinweisen:</p><ul><li><b>Funde</b> habt ihr bei gemeinsam gelösten Rätseln entdeckt. Ihr beide bekommt denselben.</li><li><b>Deine Erinnerungen</b> sind, was dein eigener Charakter gestern erlebt hat.</li><li><b>Persönliche Hinweise</b> verraten etwas über einen anderen Gast. Nur du hast sie erfahren, der andere weiss nichts davon. Du entscheidest, ob du sie weitergibst.</li></ul><p>Was du an alle weitergibst, wird zur <b>gemeinsamen Erkenntnis</b>. Die können alle im Notizbuch nachlesen.</p>" +
  "<p>Die Erinnerungen und persönlichen Hinweise deines Partners sind nicht dieselben wie deine. Du kannst selbst entscheiden, was du jemandem erzählst. Ein Fleck oder eine merkwürdige Erinnerung kann vieles bedeuten.</p>" +
  "<p>Pro Akt kannst du drei eigene Erinnerungen und drei persönliche Hinweise freispielen. Insgesamt sind es neun von jeder Art. Dafür genügen drei Rätsel aus jedem Akt; du musst nicht alle 28 lösen. Mit jedem neuen Akt kommen neue Rätsel dazu.</p>";

function rundeStil() {
  const s = document.createElement("style");
  s.textContent = `
  #runde-knopf { position: absolute; left: 200px; bottom: 10px; z-index: 4; height: 38px; padding: 0 12px; background: rgba(16,14,11,.82);
    color: #ded6c2; border: 1px solid #332f24; border-radius: 9px; font: 13px sans-serif; cursor: pointer; display: none; }
  #runde-knopf.da { display: block; } #runde-knopf.ruft { color: #1a1510; background: #f0c173; border-color: #ffe2a0; font-weight: 600; }
  #runde { position: absolute; inset: 0; z-index: 7; display: none; overflow-y: auto; padding: 16px; background: rgba(8,7,6,.94); }
  #runde.auf { display: flex; }
  #runde-karte { margin: auto; max-width: 620px; width: 100%; background: rgba(16,14,11,.98); border: 1px solid #5a4a1c; border-radius: 12px; padding: 20px 24px; color: #ded6c2; }
  #runde-karte h2 { margin: 0 0 4px; font-size: 20px; font-weight: 500; color: #f0c173; }
  #runde-karte p { margin: 0 0 12px; font-size: 15px; line-height: 1.5; } #runde-karte .leise { font-size: 13px; color: #a39b8a; }
  #runde-karte button { padding: 8px 16px; margin: 4px 6px 0 0; background: #3a2f12; color: #f0c173; border: 1px solid #5a4a1c; border-radius: 6px; font: inherit; font-size: 15px; cursor: pointer; }
  #runde-karte button.still { background: transparent; color: #a39b8a; border-color: #332f24; } #runde-karte button:disabled { opacity: .45; cursor: default; }
  #runde-karte .leute { display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 8px; margin: 0 0 12px; }
  #runde-karte .leute button { margin: 0; padding: 8px 4px; background: #131210; border-color: #262218; color: #ded6c2; font-size: 14px; }
  #runde-karte .leute button.an { border-color: #f0c173; background: #2a2210; } #runde-karte .leute img { display: block; height: 84px; margin: 0 auto 4px; }
  #runde-karte .balken { display: grid; grid-template-columns: 76px 1fr 20px; gap: 4px 10px; align-items: center; margin: 0 0 14px; font-size: 14px; }
  #runde-karte .balken i { display: block; height: 10px; border-radius: 5px; background: #c9a06a; min-width: 2px; }
  #runde-karte .ziel { font-size: 17px; color: #f3e3bd; } #runde-karte ol { margin: 0 0 12px; padding-left: 22px; font-size: 15px; line-height: 1.5; }
  #runde-karte ul { margin: 0 0 12px; padding-left: 20px; font-size: 15px; line-height: 1.5; } #runde-karte h3 { margin: 16px 0 4px; font-size: 16px; font-weight: 500; color: #f0c173; }
  #runde-karte kbd { display: inline-block; padding: 0 7px; border: 1px solid #5a4a1c; border-radius: 5px; background: #0c0b09; color: #f0c173; font: 13px/20px sans-serif; }
  #runde-karte .tasten { font-size: 13px; line-height: 2; color: #b9b09c; } #runde-karte .spaeter { padding: 10px 14px; border: 1px solid #5a4a1c; border-radius: 8px; font-size: 14px; }
  #runde-karte table { width: 100%; margin: 4px 0 12px; border-collapse: collapse; font-size: 13px; line-height: 1.4; color: #a39b8a; } #runde-karte td { padding: 6px 8px; border-top: 1px solid #332f24; vertical-align: top; } #runde-karte tr.jetzt td { color: #ded6c2; } #runde-karte td:first-child { color: #f0c173; white-space: nowrap; }
  #runde-karte li { margin-bottom: 7px; } #runde-karte li b { color: #f0c173; font-weight: 500; }
  #runde-karte .lohn { margin: 0 0 12px; padding: 8px 14px; border-left: 3px solid #c9a06a; background: #131210; border-radius: 0 8px 8px 0; }
  #runde-karte .lohn.w-erinnerung { border: 1px dashed #8f7fc0; border-left: 5px double #a996dd; background: #17141f; } #runde-karte .lohn.w-erinnerung small { color: #c3b4ee; }
  #runde-karte .lohn.w-hinweis { border-left: 3px dotted #d0738a; } #runde-karte .lohn.w-hinweis small { color: #e79aad; } #runde-karte .lohn p { margin: 0 0 4px; }
  #runde-karte .lohn small { display: block; margin-bottom: 3px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #a39b8a; }
  #runde-karte .eigen { margin: 14px 0 12px; padding: 10px 14px; border: 1px solid #b0566a; border-radius: 8px; }
  #runde-karte .eigen { overflow: hidden; } #runde-karte .eigen .bild { float: left; width: 92px; height: 92px; margin: 2px 14px 4px 0; border-radius: 8px; }
  #runde-karte .eigen small { display: block; margin-bottom: 4px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #e8a0ae; }
  #runde-karte .eigen p { margin: 0 0 6px; } #runde-karte .eigen p:last-child { margin: 0; }
  #runde-karte .ergebnis { border-left: 3px solid #c9a06a; padding-left: 14px; }`;
  document.head.appendChild(s);
}

function rundeBauen() {
  if (rundeBau) return;
  rundeStil();
  const b = document.getElementById("buehne"), k = document.createElement("button"), w = document.createElement("div");
  k.id = "runde-knopf"; k.onclick = () => { k.blur(); rundeAuf(); };
  w.id = "runde"; w.innerHTML = '<div id="runde-karte"></div>';
  b.append(k, w);
  rundeBau = { knopf: k, wurzel: w, karte: w.firstChild };
}
const rundeOffen = () => !!rundeBau && rundeBau.wurzel.classList.contains("auf");
const nameVon = (f) => (FIGUREN[f] || {}).name || "";
const rSicher = (t) => String(t).replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]);
const absaetze = (t) => String(t).split(/\n+/).map((z) => "<p>" + rSicher(z) + "</p>").join("");

// Was sich seit dem letzten Besuch getan hat. Nur, was man ohnehin sehen darf.
const BESUCH_FACH = "valentin_besuch";
function rundeBesuch(d) { try { localStorage.setItem(BESUCH_FACH, JSON.stringify({ f: d.figur, r: d.runde, p: d.phase, g: d.geteilt.length })); } catch (e) {} }
function rundeSeither(d) {
  let v = null; try { v = JSON.parse(localStorage.getItem(BESUCH_FACH)); } catch (e) {}
  if (!v || v.f !== d.figur || v.r !== d.runde) return "Deine Funde und Erinnerungen sind noch da. ";
  const n = d.geteilt.length - v.g;
  return (v.p !== d.phase ? "Seit deinem letzten Besuch ist etwas passiert, jetzt läuft: " + PHASE_NAME[d.phase] + ". " + (v.p === "akt1" ? ZIEL_AKT2 + " " : "") : "") +
    (n > 0 ? (n === 1 ? "Eine gemeinsame Erkenntnis ist" : n + " gemeinsame Erkenntnisse sind") + " neu dazugekommen, du findest sie im Notizbuch. " : v.p === d.phase ? "Seit deinem letzten Besuch hat sich nichts Neues ergeben. " : "");
}

// Das Haus ruft das bei jedem neuen Stand auf
function rundeBekommen(d) {
  rundeBauen();
  const vorher = RUNDE;
  RUNDE = d;
  if (!vorher || vorher.phase !== d.phase || vorher.runde !== d.runde || (vorher.wahl || {}).stich !== (d.wahl || {}).stich) { rundeWahl = d.wahl && d.wahl.meine || []; rundeSagt = ""; }
  const offeneWahl = d.wahl && !d.wahl.meine, neuesEnde = d.phase === "ende" && rundeMerk !== d.runde + "ende";
  rundeBau.knopf.textContent = offeneWahl ? "Jetzt abstimmen" : PHASE_NAME[d.phase];
  rundeBau.knopf.classList.add("da");
  rundeBau.knopf.classList.toggle("ruft", !!(offeneWahl || neuesEnde));
  if (vorher && vorher.figur === d.figur && vorher.runde === d.runde) {
    const funde = d.sachen.filter((g) => g.startsWith("fund-") && g !== "fund-tuercode" && !vorher.sachen.includes(g)).map((g) => g.slice(5)).filter((id) => FUNDE[id]);
    const akte = d.akte.slice(vorher.akte.length), beob = d.beob.slice(vorher.beob.length).map((b) => b.text);
    if (funde.length || akte.length || beob.length)
      lohnWarte.push({ funde, akte, beob, erste: !vorher.akte.length && akte.length > 0, voll: funde.length && !akte.length && d.akte.length < 9 });
  }
  if (d.phase === "ende" && !zielHolt && (!rundeZiel || rundeZiel.runde !== d.runde)) {
    zielHolt = true;
    rundeRuf("valentin_ergebnis", {}).then((e) => {
      zielHolt = false;
      if (!e || e === "offline") return;
      rundeZiel = Object.assign({ runde: d.runde }, e);
      if (rundeOffen() && rundeSeite < 0) rundeMalen();
    });
  }
  // Ein neuer Akt: was das für einen selbst heisst
  if (vorher && vorher.runde === d.runde && d.akt > vorher.akt)
    hinweisZeigen("<b>Akt " + d.akt + " hat begonnen.</b> " + (d.akt === 2 ? ZIEL_AKT2 + " " : "") + (d.akte.length >= 3 * (d.akt - 1) ? "Weitere Rätsel sind jetzt im Château verfügbar. Schau in der Hausübersicht nach offenen Aufgaben."
      : "Du kannst frühere Erinnerungen noch nachholen. Such dir für jedes Rätsel einen Partner."), 40);
  // Wer wiederkommt, sieht, dass noch alles da ist
  if (!vorher && !film && !rundeErstmals && d.phase !== "ende" && d.sachen.some((g) => g.startsWith("fund-")))
    hinweisZeigen("<b>Willkommen zurück.</b> " + rundeSeither(d) + rundeFortschritt() + ". " + rundeNaechste() + ".", 25);
  rundeBesuch(d);
  // Im Notizbuch melden, wenn etwas dazugekommen ist
  if (typeof notizNeu === "function") notizNeu(vorher, d);
  if (rundeOffen() && rundeSeite < 0) { if (filmFaellig()) rundeAuf(); else rundeMalen(); }
}

function rundeAuf() {
  rundeBauen();
  if (!RUNDE && rundeSeite < 0) return;
  // Vor dem Ende kommt einmal die Verhaftung
  if (rundeSeite < 0 && filmFaellig()) { rundeZu(); filmVerhaftung(RUNDE.ende.beschuldigt, rundeAuf); return; }
  rundeLohn = null;
  rundeBau.wurzel.classList.add("auf");
  offenerPunkt = offenerPunkt || { runde: true };
  if (RUNDE && RUNDE.phase === "ende") { rundeMerk = RUNDE.runde + "ende"; rundeBau.knopf.classList.remove("ruft"); }
  rundeMalen();
}
// Zeigt, was gerade dazugekommen ist, sobald man wieder im Haus steht
setInterval(() => {
  if (!lohnWarte.length || typeof notizGesperrt !== "function" || notizGesperrt()) return;
  rundeLohn = { funde: [], akte: [], beob: [], erste: false, voll: false };
  lohnWarte.splice(0).forEach((l) => {
    ["funde", "akte", "beob"].forEach((k) => l[k].forEach((x) => { if (!rundeLohn[k].includes(x)) rundeLohn[k].push(x); }));
    rundeLohn.erste = rundeLohn.erste || l.erste; rundeLohn.voll = rundeLohn.voll || l.voll;
  });
  rundeLohn.voll = rundeLohn.voll && !rundeLohn.akte.length;
  rundeSeite = -1;
  rundeBau.wurzel.classList.add("auf");
  offenerPunkt = offenerPunkt || { runde: true };
  Object.keys(tasten).forEach((t) => (tasten[t] = false));
  rundeMalen();
}, 700);

function rundeZu() {
  if (!rundeOffen()) return;
  rundeBau.wurzel.classList.remove("auf");
  rundeSeite = -1;
  rundeLohn = null;
  if (offenerPunkt && offenerPunkt.runde) offenerPunkt = null;
  letzteBewegung = Date.now();
}

// Während einer Abstimmung nachschlagen. Schliesst man das Notizbuch, steht
// man wieder vor der Abstimmung, und die Auswahl ist noch da.
let notizDannWahl = false;
const wahlSteht = () => rundeOffen() && rundeSeite < 0 && !rundeLohn && !!RUNDE && !!RUNDE.wahl;
function rundeNachschlagen() {
  if (!wahlSteht()) return;
  rundeZu();
  notizAuf();
  if (notizOffen()) notizDannWahl = true; else rundeAuf();
}
function rundeNachNotiz() { if (notizDannWahl) { notizDannWahl = false; rundeAuf(); } }

// Aufgewacht wird einmal je Runde und Figur, auch wenn man bei einer neuen
// Runde schon angemeldet ist. Wer bereits etwas gelöst hat, schläft nicht mehr.
const WACH_FACH = "valentin_wach";
let wachJetzt = false, wachFuer = null;
try { wachFuer = localStorage.getItem(WACH_FACH); } catch (e) {}
setInterval(() => {
  if (!RUNDE || ADMIN || RUNDE.figur !== MEINE_FIGUR) return;
  const k = RUNDE.figur + "/" + RUNDE.runde;
  if (wachJetzt) { wachJetzt = false; wachFuer = k; try { localStorage.setItem(WACH_FACH, k); } catch (e) {} return; }
  if (wachFuer === k || RUNDE.phase !== "akt1" || RUNDE.sachen.some((g) => g.startsWith("fund-"))) return;
  if (film || !HAUS || !tagDa() || notizGesperrt() || document.activeElement === satzfeld) return;
  rundeAnfang();
}, 500);
// Der Einstieg: aufwachen, dann die Erklärung. Danach steht man im Salon.
function rundeAnfang() { wachJetzt = true; filmAufwachen(() => { rundeErstmals = true; rundeSeite = 0; rundeAuf(); }); }
function rundeAnleitung() { rundeErstmals = false; rundeLohn = null; rundeSeite = 0; rundeAuf(); }
function rundeErsterSchritt() {
  rundeErstmals = false;
  hinweisZeigen("Klick den <b>Barkeeper</b> an, wenn du Hilfe brauchst. Oder geh nach rechts durchs Treppenhaus ins Bad zum <b>Spiegel</b>, klick auf das Zeichen und lade jemanden zu einem Rätsel ein. Unten links liegt dein Notizbuch.", 40);
}

function rundeKnoepfe(l) {
  const d = document.createElement("div");
  l.filter(Boolean).forEach(([t, tun, still, aus]) => { const b = document.createElement("button"); b.textContent = t; if (still) b.className = "still"; b.disabled = !!aus; b.onclick = tun; d.appendChild(b); });
  rundeBau.karte.appendChild(d);
  return d;
}

function rundeMalen() {
  const k = rundeBau.karte, r = RUNDE;
  if (rundeSeite >= 0) {
    const [t, a] = ANFANG[rundeSeite], letzte = rundeSeite === ANFANG.length - 1;
    k.innerHTML = "<h2>" + t + "</h2>" + a();
const blaettern = (n) => () => { rundeSeite += n; rundeMalen(); rundeBau.wurzel.scrollTop = 0; };
    rundeKnoepfe([letzte ? [rundeErstmals ? "Ins Château" : "Fertig", () => { const neu = rundeErstmals; rundeZu(); if (neu) rundeErsterSchritt(); }] : ["Weiter", blaettern(1)],
      rundeSeite > 0 && ["Zurück", blaettern(-1), true]]);
    return;
  }
  if (rundeLohn) {
    const l = rundeLohn, kasten = (ebene, texte, zusatz, art) => texte.length ? '<div class="lohn w-' + ebene + '"><small>' + (art || WISSEN[ebene][0]) + "</small>" +
      texte.map((t) => "<p>" + t + "</p>").join("") + (zusatz ? '<p class="leise">' + zusatz + "</p>" : "") + "</div>" : "";
    k.innerHTML = "<h2>Neu in deinem Notizbuch</h2>" +
      kasten("fund", l.funde.map((id) => "<b>" + FUNDE[id].titel + "</b>"), "Dein Partner hat denselben Fund.") +
      (l.funde.includes("tv") ? kasten("fund", ["<b>" + GEGENSTAENDE.headset.zeichen + " Zwei Headsets, für jeden von euch eines</b>", GEGENSTAENDE.headset.text], "", "Euer Gewinn") : "") +
      kasten("erinnerung", l.akte.map(rSicher), WISSEN.erinnerung[1] + " Du entscheidest, ob du davon erzählst.") +
      kasten("hinweis", l.beob.map(rSicher), WISSEN.hinweis[1] + " Im Notizbuch kannst du ankreuzen, ob du ihn der Gruppe erzählst.") +
      (l.erste ? LOHN_HINWEIS : "") + "<p class='leise'>" + rundeFortschritt() + "</p>" +
      (l.voll ? '<p class="leise">' + (r.akte.length >= 3 * r.akt && r.akt < 3 ? "Du hast alle Erinnerungen für diesen Akt gesammelt. Du kannst weitere Funde suchen oder anderen Gästen bei ihren Rätseln helfen. Neue Erinnerungen gibt es im nächsten Akt." : "Aus diesem Akt hast du deine drei Erinnerungen schon. Neue gibt es mit den Rätseln aus dem nächsten.") + "</p>"
        : r.akte.length >= 9 ? '<p class="leise">Du hast alle neun Erinnerungen und neun persönlichen Hinweise erhalten. Weitere Rätsel bringen dir weiterhin Funde und können anderen helfen.</p>' : "");
    rundeKnoepfe([["Weiter", rundeZu], ["Notizbuch aufschlagen", () => { rundeZu(); if (typeof notizAuf === "function") notizAuf(); }, true]]);
    return;
  }
  let h = "<h2>" + PHASE_NAME[r.phase] + "</h2>";
  if (r.phase.startsWith("akt")) {
    h += "<p>" + AKT_FRAGE[r.akt] + "</p>" + (r.akt > 1 ? "<p>" + ZIEL_AKT2 + "</p>" : "") + "<p>" + rundeFortschritt() + "</p>" +
      (r.akte.length < 3 * (r.akt - 1) ? "<p class='leise'>Du hast noch nicht alle Erinnerungen aus dem vorherigen Akt. Kein Problem: Du kannst sie nachholen. Such dir für jedes Rätsel einen Partner. Danach stehen dir auch die Rätsel dieses Aktes offen.</p>" : "") +
      "<table>" + [["Akt 1", "Erkunde die Räume, löse Rätsel, sammle erste Erinnerungen und Funde.", "Danach wird der nächste Akt freigeschaltet."],
        ["Akt 2", "Neue Rätsel sind da. Finde weitere Hinweise und vergleiche, was du und andere erlebt haben.", "Danach erste, unverbindliche Abstimmung."],
        ["Akt 3", "Die letzten Rätsel öffnen sich. Setze die Funde zusammen, kläre deinen Verdacht und entscheide, was du preisgeben willst.", "Danach letzte Abstimmung. Dort entscheidet ihr, wer beschuldigt wird."]]
        .map((z, i) => r.akt === 1 && i ? [z[0], i === 1 ? "Neue Rätsel kommen dazu." : "Die letzten Rätsel öffnen sich.", ""] : z)
        .map((z, i) => "<tr" + (i + 1 === r.akt ? " class='jetzt'" : "") + ">" + z.map((t) => "<td>" + t + "</td>").join("") + "</tr>").join("") + "</table>" +
      (r.akte.length >= 3 * r.akt ? "<p>" + (r.akt < 3 ? "Du hast alle Erinnerungen für diesen Akt gesammelt. Du kannst weitere Funde suchen oder anderen Gästen bei ihren Rätseln helfen. Neue Erinnerungen gibt es im nächsten Akt." : "Du hast alle deine Erinnerungen gesammelt. Du kannst weitere Funde suchen, anderen helfen und die Spuren miteinander vergleichen.") + "</p>" : "") +
      "<p class='leise'>" + rundeNaechste() + "." + (r.akt > 1 ? " Niemand scheidet vor dem Ende aus." : "") + "</p>";
    if (r.akt === 3 && r.stimmung && Object.keys(r.stimmung).length) {
      const m = Math.max(...Object.values(r.stimmung));
      h += "<p>So sah euer erster Verdacht aus:</p><div class='balken'>" + Object.keys(FIGUREN).map((f) => { const n = r.stimmung[f] || 0; return "<span>" + nameVon(f) + "</span><i style='width:" + n / m * 100 + "%'></i><span>" + n + "</span>"; }).join("") + "</div>";
    }
  }
  if (r.wahl) {
    const w = r.wahl;
    h += "<p>" + (r.phase === "wahl1" ? "Wen verdächtigst du bisher? Du kannst jetzt zwei andere Figuren auswählen. Die erste Abstimmung ist unverbindlich. Auch wenn andere dich verdächtigen, spielst du weiter und kannst noch neue Hinweise finden. Vergleicht vorher ruhig eure Funde und redet miteinander. Ihr müsst dafür nicht alle gleichzeitig da sein, und niemand muss etwas Persönliches verraten."
      : r.phase === "wahl2" ? "Jetzt entscheidet ihr, wer beschuldigt wird. Wähle zwei verschiedene andere Figuren aus. Die beiden mit den meisten Stimmen werden beschuldigt. Du kannst vorher mit anderen sprechen und Hinweise vergleichen, musst aber nichts aus deiner eigenen Akte verraten. Versuch, selbst nicht unter den zwei Beschuldigten zu sein."
      : (w.stich > 1 ? "Es stand wieder gleich." : "Einige lagen gleichauf.") + (w.sicher.length ? " " + w.sicher.map(nameVon).join(" und ") + " steht schon fest." : "") + " Stimmt noch einmal ab, nur zwischen diesen.") + "</p>" +
      (r.phase === "wahl1" ? "" : "<p class='leise'>" + (r.phase === "wahl2" ? "Bei Gleichstand gibt es eine Stichwahl." : "Steht es danach wieder gleich, stimmt ihr nochmals ab.") + "</p>") +
      "<div class='leute'></div><p>" + rundeWahl.length + " von " + w.plaetze + " gewählt" + (rundeWahl.length < w.plaetze && rundeWahl.length ? ". Wähle noch einen anderen Gast." : ".") + "</p><p class='leise'>Auch eine gerade nicht gespielte Figur kann verantwortlich sein. " + w.da + " von " + w.von + " haben abgestimmt." + (w.meine ? " Deine Stimmen wurden abgegeben. Bis die Abstimmung schliesst, kannst du sie noch ändern." : "") + "</p>";
  }
  if (r.ende) {
    h += "<p>Beschuldigt: <b>" + r.ende.beschuldigt.map(nameVon).join("</b> und <b>") + "</b></p><div class='ergebnis'>" + absaetze(r.ende.text) + "</div>" +
      (schlussWar() && r.ende.treffer < 2 ? "<p>Verantwortlich waren <b>" + nameVon(r.ende.a) + "</b> und <b>" + nameVon(r.ende.b) + "</b>.</p>" : "") +
      (schlussWar() && r.ende.treffer === 2 ? "<p>Beim ersten Stück war es <b>" + nameVon(r.ende.a) + "</b>, bei der Zugabe <b>" + nameVon(r.ende.b) + "</b>.</p>" : "") +
      "<p class='leise'>Gemeinsam habt ihr " + ["keinen", "einen", "beide"][r.ende.treffer] + " der Verantwortlichen gefunden.</p>" +
      (rundeZiel && rundeZiel.runde === r.runde ? "<div class='eigen'><img class='bild' src='" + FIGUREN[r.figur].portrait + "' alt=''><small>Dein persönliches Ergebnis</small><p><b>" +
        (rundeZiel.erreicht ? "Ziel erreicht." : "Ziel nicht erreicht.") + "</b> " + rSicher(rundeZiel.text) + "</p>" +
        (r.ende.privat ? "<p>" + rSicher(r.ende.privat) + "</p>" : "") + "</div>" : "") +
      "<p>Der Barkeeper: «" + rSicher(r.ende.bar) + "»</p>";
  }
  k.innerHTML = h + (rundeSagt ? "<p><b>" + rundeSagt + "</b></p>" : "");
  if (r.wahl) {
    const g = k.querySelector(".leute");
    r.wahl.kandidaten.filter((f) => f !== r.figur).forEach((f) => {        // sich selbst wählt niemand
      const b = document.createElement("button"), an = rundeWahl.includes(f);
      b.innerHTML = (FIGUREN[f].stehen ? '<img src="' + FIGUREN[f].stehen + '" alt="">' : "") + nameVon(f);
      b.className = an ? "an" : ""; b.setAttribute("aria-pressed", an);
      b.onclick = () => { rundeWahl = an ? rundeWahl.filter((x) => x !== f) : rundeWahl.concat(f).slice(-r.wahl.plaetze); rundeSagt = ""; rundeMalen(); };
      g.appendChild(b);
    });
  }
  rundeKnoepfe([
    schlussDa() && [schlussWar() ? "Szene nochmals ansehen" : "Weiter", schlussZeigen, schlussWar()],
    schlussWar() && ["Abspann", () => { rundeZu(); abspannAuf(rundeAuf); }],
    r.wahl && [r.wahl.plaetze === 1 ? "Stimme abgeben" : "Stimmen abgeben", rundeStimme, false, rundeWahl.length !== r.wahl.plaetze],
    r.wahl && ["Notizbuch · N", rundeNachschlagen, true],
    r.phase !== "ende" && [partnerLust ? "Für ein Rätsel verfügbar ✓" : "Ich bin für ein Rätsel verfügbar", () => { partnerLust = !partnerLust; rundeMalen(); }, true],
    ["Spielanleitung", rundeAnleitung, true],
    ["Zurück", rundeZu, true]]);
}

async function rundeRuf(wie, angaben) {
  try {
    const { data, error } = await inventarKlient.rpc(wie, Object.assign({ p_sitzung: meineSchluessel[MEINE_FIGUR] }, angaben));
    return error ? "offline" : data;
  } catch (e) { return "offline"; }
}
async function rundeStimme() {
  const wie = await rundeRuf("valentin_stimme", { p_figuren: rundeWahl });
  rundeSagt = wie === "ok" ? "Danke, das ist gezählt." : wie === "zu" ? "Die Abstimmung ist schon geschlossen." : "Das hat gerade nicht geklappt. Versuch es nochmals.";
  await inventarLaden();
  rundeMalen();
}

addEventListener("keydown", (e) => {
  if (!rundeOffen()) return;
  if (e.key === "Escape" && rundeSeite < 0) { rundeZu(); e.preventDefault(); }
  if (e.key.toLowerCase() === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && wahlSteht()) { rundeNachschlagen(); e.preventDefault(); }
  e.stopImmediatePropagation();
}, true);
