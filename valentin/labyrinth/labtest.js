// Prüflauf für das Heckenlabyrinth, ohne Browser.
// Baut dieselben Labyrinthe wie die Seite und prüft, ob sie lösbar sind —
// auch dann noch, wenn man jede Falle umgehen muss.
//
// Aufruf:  node labtest.js

const fs = require("fs");
const vm = require("vm");

const html = fs.readFileSync("zwei.html", "utf8");
const skript = html.slice(html.indexOf("<script>") + 8, html.lastIndexOf("</script>"));

let fehler = 0;
function pruefe(gut, text) {
  if (gut) console.log("  ok    " + text);
  else { console.log("  FEHLT " + text); fehler++; }
}

// ---------- Syntax ----------
console.log("Syntax");
let syntaxGut = true;
try { new Function(skript); } catch (e) { syntaxGut = false; console.log("        " + e.message); }
pruefe(syntaxGut, "zwei.html ist fehlerfrei");

// ---------- Die Werte aus der Seite holen ----------
const zahl = (name) => {
  const m = skript.match(new RegExp("const\\s+" + name + "\\s*=\\s*([0-9.]+)"));
  return m ? parseFloat(m[1]) : null;
};
const FELDER = zahl("FELDER"), FALLEN = zahl("FALLEN"), SCHLEIFEN = zahl("SCHLEIFEN");
const SICHT = zahl("SICHT");

console.log("Masse");
pruefe(FELDER >= 8 && FELDER <= 20, "die Kantenlänge ist brauchbar (" + FELDER + ")");
pruefe(FALLEN > 0 && FALLEN < FELDER * FELDER * 0.2,
       FALLEN + " Fallen auf " + FELDER * FELDER + " Felder");
pruefe(SCHLEIFEN > 0, "es gibt zusätzliche Öffnungen (" + SCHLEIFEN + ") — ohne die " +
       "liesse sich keine Falle umgehen");
pruefe(SICHT >= 1 && SICHT <= 3,
       "die Sichtweite zwingt zum F\u00fchren (" + SICHT + " Felder)");

// ---------- Die Bauteile aus der Seite herausziehen ----------
const kasten = vm.createContext({ console, Math });
let teile = skript.slice(skript.indexOf("const FELDER"), skript.indexOf("// ------", skript.indexOf("function wandDa")));
// Der Figurenblock braucht den Browser (Image, URLSearchParams) — hier raus
const figVon = teile.indexOf("// Wer im Labyrinth l");
const figBis = teile.indexOf("})();", figVon);
if (figVon >= 0 && figBis > figVon) teile = teile.slice(0, figVon) + teile.slice(figBis + 5);
const sichtTeil = skript.slice(skript.indexOf("function sichtTiefe"),
                               skript.indexOf("function spurMalen"));
vm.runInContext(teile + "\n" + sichtTeil +
  "\nglobalThis.__aus = { labyrinthBauen, wandDa, DX, DY, FELDER, sichtTiefe," +
  " zielErreichbarVon, heckeSetzen, SCHNITT_OFFEN, SCHNITT_JEDER };", kasten);
const { labyrinthBauen, wandDa, DX, DY, sichtTiefe, zielErreichbarVon,
        heckeSetzen } = kasten.__aus;

// ---------- Erreichbarkeit ----------
// Einmal ohne Ruecksicht auf Fallen, einmal mit: wer jede Falle umgehen
// muss, darf trotzdem nicht eingesperrt sein.
function erreichbar(lab, meideFallen) {
  const gesehen = [];
  for (let y = 0; y < FELDER; y++) gesehen[y] = new Array(FELDER).fill(false);
  const warte = [[0, 0]];
  gesehen[0][0] = true;
  while (warte.length) {
    const [x, y] = warte.shift();
    for (let r = 0; r < 4; r++) {
      if (wandDa(lab, x, y, r)) continue;
      const nx = x + DX[r], ny = y + DY[r];
      if (nx < 0 || ny < 0 || nx >= FELDER || ny >= FELDER) continue;
      if (gesehen[ny][nx]) continue;
      if (meideFallen && lab.falle[ny][nx]) continue;
      gesehen[ny][nx] = true;
      warte.push([nx, ny]);
    }
  }
  return gesehen;
}

console.log("Lösbarkeit");
let alleOffen = 0, ohneFallen = 0, schnitt = 0;
const proben = 300;
for (let i = 0; i < proben; i++) {
  const lab = labyrinthBauen(i * 7919 + 13);
  const a = erreichbar(lab, false);
  const b = erreichbar(lab, true);
  if (a[FELDER - 1][FELDER - 1]) alleOffen++;
  if (b[FELDER - 1][FELDER - 1]) ohneFallen++;
  let zahlFallen = 0;
  for (let y = 0; y < FELDER; y++) for (let x = 0; x < FELDER; x++) if (lab.falle[y][x]) zahlFallen++;
  schnitt += zahlFallen;
}
pruefe(alleOffen === proben, "jedes der " + proben + " Labyrinthe ist durchgängig");
pruefe(ohneFallen / proben > 0.9,
       Math.round((ohneFallen / proben) * 100) + " von 100 lassen sich lösen, " +
       "ohne eine einzige Falle zu betreten");
pruefe(Math.abs(schnitt / proben - FALLEN) < 0.5,
       "im Schnitt werden " + (schnitt / proben).toFixed(1) + " Fallen gestreut");

// Start und Ziel muessen frei bleiben
let belegt = 0;
for (let i = 0; i < proben; i++) {
  const lab = labyrinthBauen(i * 104729 + 5);
  if (lab.falle[0][0] || lab.falle[FELDER - 1][FELDER - 1]) belegt++;
}
pruefe(belegt === 0, "weder Eingang noch Ziel tragen je eine Falle");

// Gleicher Startwert, gleiches Labyrinth — sonst sehen die beiden
// Haelften verschiedene Waende.
const l1 = labyrinthBauen(4242), l2 = labyrinthBauen(4242);
pruefe(JSON.stringify(l1) === JSON.stringify(l2),
       "derselbe Startwert ergibt dasselbe Labyrinth");
const l3 = labyrinthBauen(4243);
pruefe(JSON.stringify(l1) !== JSON.stringify(l3),
       "ein anderer Startwert ergibt ein anderes");

// ---------- Wie lang ist der Weg? ----------
function weglaenge(lab) {
  const d = [];
  for (let y = 0; y < FELDER; y++) d[y] = new Array(FELDER).fill(-1);
  d[0][0] = 0;
  const warte = [[0, 0]];
  while (warte.length) {
    const [x, y] = warte.shift();
    for (let r = 0; r < 4; r++) {
      if (wandDa(lab, x, y, r)) continue;
      const nx = x + DX[r], ny = y + DY[r];
      if (nx < 0 || ny < 0 || nx >= FELDER || ny >= FELDER) continue;
      if (d[ny][nx] >= 0 || lab.falle[ny][nx]) continue;
      d[ny][nx] = d[y][x] + 1;
      warte.push([nx, ny]);
    }
  }
  return d[FELDER - 1][FELDER - 1];
}
let summe = 0, kuerzeste = 999, laengste = 0;
for (let i = 0; i < proben; i++) {
  const l = weglaenge(labyrinthBauen(i * 7919 + 13));
  if (l < 0) continue;
  summe += l; kuerzeste = Math.min(kuerzeste, l); laengste = Math.max(laengste, l);
}
console.log("Weglänge (kürzester Weg ohne Fallen, in Feldern)");
console.log("  Schnitt " + Math.round(summe / ohneFallen) +
            ", kürzester " + kuerzeste + ", längster " + laengste);
pruefe(summe / ohneFallen > FELDER,
       "der Weg ist länger als eine Kante — man läuft nicht geradeaus durch");

// ---------- Sichtweite ----------
// Wer durch eine Hecke sieht, kann den Weg allein finden — dann braucht
// es den F\u00fchrenden nicht mehr.
console.log("Sichtweite");
let durchblick = 0, gepr\u00fcft = 0, summeTiefe = 0;
for (let i = 0; i < 60; i++) {
  const lab = labyrinthBauen(i * 2089 + 3);
  for (let y = 0; y < FELDER; y++) {
    for (let x = 0; x < FELDER; x++) {
      for (let r = 0; r < 4; r++) {
        const t = sichtTiefe(lab, x, y, r);
        gepr\u00fcft++; summeTiefe += t;
        // Jedes sichtbare Feld muss ohne Hecke dazwischen erreichbar sein
        for (let k = 0; k < t; k++) {
          const cx = x + DX[r] * k, cy = y + DY[r] * k;
          if (wandDa(lab, cx, cy, r)) { durchblick++; k = t; }
        }
        if (t > SICHT) durchblick++;
      }
    }
  }
}
pruefe(durchblick === 0,
       gepr\u00fcft + " Blickrichtungen gepr\u00fcft, kein einziger Blick durch eine Hecke");
pruefe(summeTiefe / gepr\u00fcft > 0.5,
       "im Schnitt sieht man " + (summeTiefe / gepr\u00fcft).toFixed(2) +
       " Felder weit — es ist nicht alles zugemauert");

// Steht direkt eine Hecke vor einem, sieht man nur das eigene Feld
let blind = 0, blindRichtig = 0;
for (let i = 0; i < 40; i++) {
  const lab = labyrinthBauen(i * 311 + 17);
  for (let y = 0; y < FELDER; y++) for (let x = 0; x < FELDER; x++) for (let r = 0; r < 4; r++) {
    if (!wandDa(lab, x, y, r)) continue;
    blind++;
    if (sichtTiefe(lab, x, y, r) === 0) blindRichtig++;
  }
}
pruefe(blind === blindRichtig,
       "vor einer Hecke endet die Sicht sofort (" + blindRichtig + " von " + blind + ")");

// ---------- Der G\u00e4rtner schneidet ----------
// Alle Zeiten m\u00fcssen l\u00e4nger sein als eine getippte Ansage braucht.
console.log("Ein Labyrinth f\u00fcr beide");
pruefe(skript.includes("const FUEHREND = ROLLE !== 'monitor';"),
       "der L\u00e4ufer f\u00fchrt die Welt, der Turm sieht zu");
pruefe(skript.includes("if (laeuft && FUEHREND) {"),
       "nur der F\u00fchrende rechnet G\u00e4rtner, Schnitte und Verschiebungen");
pruefe(skript.includes("function wandCode()") && skript.includes("function wandLesen("),
       "die Hecken werden als Zeichenkette \u00fcbertragen");
pruefe(!/payload: \{[\s\S]{0,200}falle/.test(skript),
       "die Fallen gehen nicht mit — der Turm darf sie nicht sehen");
pruefe(skript.includes("lab.falle[y] = new Array(FELDER).fill(false);"),
       "der Turm legt auch keine eigenen Fallen an");
pruefe(skript.includes("Noch niemand unten im Labyrinth"),
       "solange nichts ankommt, steht das auf dem Plan");
const wt = (skript.match(/WELT_TAKT = (\d+)/) || [])[1];
pruefe(wt && +wt <= 500, "die Welt geht alle " + wt + " ms hinaus");

console.log("Tippbare Zeiten");
const zahl2=(n)=>{const m=skript.match(new RegExp("const\\s+"+n+"\\s*=\\s*([0-9.]+)"));return m?parseFloat(m[1]):null;};
const GT=zahl2("GEGNER_TAKT"), SO=zahl2("SCHNITT_OFFEN"), SJ=zahl2("SCHNITT_JEDER");
const ANSAGE = 10000;   // so lange dauert tippen, lesen, umsetzen
pruefe(GT >= 2500, "ein Schritt des G\u00e4rtners dauert " + (GT/1000) +
       " s — bei einer Sekunde ist jede Warnung falsch, sobald sie ankommt");
pruefe(SO >= ANSAGE * 3, "ein Schnitt bleibt " + (SO/1000) +
       " s offen, eine Ansage braucht rund " + (ANSAGE/1000) + " s");
pruefe(SJ >= 2, "er schneidet bei jedem " + SJ + ". Schritt");
pruefe(skript.includes("return;                      // dieser Schritt war das Schneiden"),
       "beim Schneiden bleibt er stehen — solange ist er berechenbar");
pruefe(skript.includes("if (gegnerAufFeld(s.x, s.y)) return true;"),
       "ein Schnitt w\u00e4chst nicht zu, solange der G\u00e4rtner darauf steht");
pruefe(skript.includes("if (!heckeSetzen(lab, s.x, s.y, s.r, true, laeufer.x, laeufer.y)) return true;"),
       "er w\u00e4chst auch nicht zu, wenn das jemanden einsperren w\u00fcrde");
const WT=zahl2("WANDEL_TAKT");
pruefe(WT === 0 || WT >= ANSAGE * 3,
       "die Heckenverschiebung kommt alle " + (WT/1000) + " s — selten genug, " +
       "dass eine Ansage dazwischen ankommt");
pruefe(skript.includes("WANDEL_TAKT auf 0 schaltet es ab"),
       "sie l\u00e4sst sich mit einer Zahl abschalten");
pruefe(skript.includes("if (!heckeSetzen(lab, wx, wy, wr, schliessen, laeufer.x, laeufer.y)) continue;"),
       "auch sie wird gepr\u00fcft, bevor sie bleibt");

console.log("Der G\u00e4rtner");
const GZ=zahl2("GEGNER_ZAHL"), GH=zahl2("GEGNER_HOERT");
pruefe(GZ >= 1, GZ + " G\u00e4rtner im Labyrinth");
pruefe(GH >= 1, "man h\u00f6rt ihn ab " + GH + " Feldern");
pruefe(skript.includes("if (nx === 0 && ny === 0) continue;"),
       "den Eingang betritt er nie — sonst steht er beim Neustart davor");
pruefe(skript.includes("if (gegnerAufFeld(nx, ny)) { erwischt(); return; }"),
       "wer in ihn hineinl\u00e4uft, steht wieder am Eingang");
pruefe(skript.includes("if (gegnerAufFeld(laeufer.x, laeufer.y)) erwischt();"),
       "auch wenn er selbst auf den L\u00e4ufer tritt");
pruefe(skript.includes("if (gegnerAufFeld(x, y)) gegnerMalen(a, b, dunkel);"),
       "der L\u00e4ufer sieht ihn nur im Gang vor sich");
const planTeil = skript.slice(skript.indexOf("function planMalen"), skript.indexOf("function gegnerSetzen"));
pruefe(planTeil.indexOf("gegner.forEach") >= 0, "der F\u00fchrende sieht ihn auf dem Plan");
pruefe(planTeil.indexOf("lab.falle") < 0, "Fallen bleiben auf dem Plan unsichtbar");
pruefe(skript.includes("gezeigt.push({ x: g.x, y: g.y, bis: jetzt + WANDEL_ZEIGT });"),
       "ein frischer Schnitt blinkt auf dem Plan auf");
const wz = zahl2("WANDEL_ZEIGT");
pruefe(wz >= 3000, "das Aufblinken h\u00e4lt " + (wz/1000) + " Sekunden");

console.log("Standpunkt");
pruefe(skript.includes("rahmen(t - 0.5, B, H), b = rahmen(t + 0.5, B, H)"),
       "man steht in der Mitte des Feldes, nicht an seinem Rand");
pruefe(!/rahmen\(t, B, H\), b = rahmen\(t \+ 1, B, H\)/.test(skript),
       "die alte Fassung ist weg");

console.log("Durchg\u00e4nge");
pruefe(skript.includes("[[links, -1], [rechts, 1]].forEach"),
       "offene Seiten werden ausgebaut statt leer gelassen");
pruefe(skript.includes("if (wandDa(lab, gx, gy, seite)) {"),
       "die Aussenhecke des Gangs wird gezeichnet");
pruefe(skript.includes("if (k > 0 && wandDa(lab, gx, gy, (seite + 2) % 4)) {"),
       "ab dem zweiten Feld auch die Hecke zum Korridor hin");
pruefe(skript.includes("// Hecke, die im Gang quer steht"),
       "auch die Hecke, die im Seitengang quer steht, wird gezeichnet");
pruefe(skript.includes("const GANG_TIEFE"), "der Seitengang wird mehrere Felder tief gezeichnet");
const tiefe = parseInt((skript.match(/GANG_TIEFE\s*=\s*(\d+)/) || [])[1], 10);
pruefe(tiefe === 1, "er reicht ein Feld weit — tiefer erfundene Fl\u00e4chen schneiden " +
       "als Keile in Boden und Hecke");
pruefe(skript.includes("s2.fillStyle = 'rgba(6,10,7,0.92)';"),
       "geht der Gang weiter, steht dort Dunkelheit statt eines Lochs");
pruefe(skript.includes("for (let k = gTiefe; k >= 0; k--) {"),
       "der Seitengang wird von hinten nach vorne gezeichnet — andersherum " +
       "malt der hintere Abschnitt \u00fcber den vorderen");
pruefe(skript.includes("if (wandDa(lab, cx, cy, r)) break;"),
       "hinter einer Querhecke wird nicht weitergezeichnet");
pruefe(skript.includes("rahmen(t + k - 0.5, B, H)") && skript.includes("rahmen(t + k + 0.5, B, H)"),
       "jeder Gangabschnitt bekommt seine eigene Tiefe");
pruefe(skript.indexOf("[[links, -1], [rechts, 1]].forEach") <
       skript.indexOf("// Boden des Abschnitts"),
       "der Durchgang wird vor dem Korridorboden gezeichnet");

console.log("Hecken");
pruefe(skript.includes("const HECKE_DATEI"), "die Textur kommt aus einer Datei");
const datei = (skript.match(/HECKE_DATEI = '([^']+)'/) || [])[1];
pruefe(datei && fs.existsSync(datei), "die Textur liegt daneben (" + datei + ")");
pruefe(skript.includes("heckeErsatz = heckeWuerfeln()"),
       "solange sie nicht geladen ist, wird eine gew\u00fcrfelt — nie eine leere Wand");
pruefe(/for \(let xx = sx0; xx < x1; xx \+= kb\) s2\.drawImage\(bild/.test(skript),
       "sie wird gekachelt, nicht gestreckt — sonst verzerren die Bl\u00e4tter");
pruefe(skript.includes("const HECKE_DICKE"), "die Hecken haben eine Wandst\u00e4rke");
const dicke = parseFloat((skript.match(/HECKE_DICKE = ([0-9.]+)/) || [])[1]);
pruefe(dicke > 0.05 && dicke < 0.4,
       "die St\u00e4rke ist plausibel (" + dicke + " der Gangbreite)");
pruefe(skript.includes("Die Stirnseiten der Hecken"),
       "an jedem Durchgang werden die Stirnseiten gezeichnet");
const tafel = skript.slice(skript.indexOf("function anfangsTafel"),
                           skript.indexOf("function geschafft"));
pruefe((tafel.match(/<p>/g) || []).length === 0,
       "die Starttafel erkl\u00e4rt nichts mehr — nur Titel, Tasten und Knopf");
pruefe((skript.match(/heckenFlaeche\(/g) || []).length >= 6,
       (skript.match(/heckenFlaeche\(/g) || []).length + " Heckenfl\u00e4chen");
pruefe(skript.includes("const kachel = H * HECKE_KACHEL;") &&
       skript.includes("const ka = H * HECKE_KACHEL;"),
       "alle Heckenfl\u00e4chen haben dieselbe Kachelgr\u00f6sse — gestaffelt sieht " +
       "es nach Bruchstellen aus, nicht nach Perspektive");
pruefe(!/KACHEL[\s\S]{0,40}nah\.u|nah\.u - nah\.o\) \* [HB]|a\.u - a\.o\) \* [HB]/.test(skript),
       "keine Kachelgr\u00f6sse h\u00e4ngt mehr an der Tiefe");
pruefe(skript.includes("Math.floor(x0 / kb) * kb"),
       "das Kachelraster ist am Bildschirm ausgerichtet, nicht an jeder Fl\u00e4che");
const hell = [...skript.matchAll(/d[ku]n?k?e?l? \* (0\.\d+), \[/g)].map((m) => parseFloat(m[1]));
pruefe(hell.every((v) => v >= 0.8),
       "keine gro\u00dfe Fl\u00e4che ist mehr als ein F\u00fcnftel dunkler als ihre Nachbarn");
const stirn = [...skript.matchAll(/dk \* (0\.\d+), null, 0, ka\)/g)].map((m) => parseFloat(m[1]));
pruefe(stirn.length === 2 && stirn.every((v) => v <= 0.7),
       "die Stirnseiten sind deutlich dunkler — daran sieht man, dass die Hecke dick ist (" +
       stirn.join(", ") + ")");

console.log("Boden");
pruefe(skript.includes("const BODEN_DATEI"), "der Boden hat eine Textur");
const bd = (skript.match(/BODEN_DATEI = '([^']+)'/) || [])[1];
pruefe(bd && fs.existsSync(bd), "sie liegt daneben (" + bd + ")");
pruefe(/for \(let xx = sx0; xx < x1; xx \+= kb\) s2\.drawImage\(bodenBild/.test(skript),
       "auch der Boden wird gekachelt, nicht gestreckt");
pruefe(skript.includes("if (!bodenFlaeche(bodenPunkte"),
       "ohne Textur bleibt die alte Farbe — nie ein Loch im Bild");
pruefe((skript.match(/bodenFlaeche\(/g) || []).length >= 3,
       "Korridor und Seiteng\u00e4nge bekommen sie beide");

console.log("Fallen");
pruefe(skript.includes("lab.falle[y][x] && t <= 1"),
       "die Spur einer Falle sieht man erst direkt davor");
pruefe(!/falle[\s\S]{0,400}e88a8a/.test(skript),
       "sie ist kein rotes Warnzeichen mehr");
pruefe(skript.includes("function spurMalen"), "sie wird als Bodenspur gezeichnet");
pruefe(skript.slice(skript.indexOf("function planMalen"),
       skript.indexOf("function gegnerSetzen")).indexOf("lab.falle") < 0,
       "auf dem Monitor taucht keine Falle auf");

// ---------- Der Kopf auf dem Plan ----------
console.log("Kopf auf dem Plan");
const figBlock = skript.slice(skript.indexOf("const FIGUREN = {"),
                              skript.indexOf("const adresse"));
const koepfe = [...figBlock.matchAll(/(\w+): \{ name: '([^']+)', bild: '([^']+)',\s*kopf: \[([^\]]+)\]/g)];
pruefe(koepfe.length >= 2, koepfe.length + " Figuren mit Kopfausschnitt");
const path = require("path");
koepfe.forEach(([, schluessel, name, bild, masse]) => {
  const d = path.resolve(path.dirname("zwei.html"), bild);
  pruefe(fs.existsSync(d), "  " + name + ": " + bild + " liegt da");
  const teile = masse.split(",").map((t) => eval(t));
  pruefe(teile.length === 4, "  " + name + ": der Ausschnitt hat vier Werte");
  pruefe(teile.every((t) => t >= 0 && t <= 1), "  " + name + ": alle Werte sind Anteile");
  pruefe(teile[0] + teile[2] <= 1.001 && teile[1] + teile[3] <= 1.001,
         "  " + name + ": der Ausschnitt liegt im Bild");
  // quadratisch in Bildpunkten, sonst wird das Gesicht im Kreis verzogen
  const kopf = fs.readFileSync(d);           // Masse aus dem Kopf der webp-Datei
  const [breite, hoehe] = kopf.toString("latin1", 12, 16) === "VP8X"
    ? [kopf.readUIntLE(24, 3) + 1, kopf.readUIntLE(27, 3) + 1] : [0, 0];
  pruefe(breite > 0, "  " + name + ": die Bildmasse sind lesbar (" + breite + "x" + hoehe + ")");
  const px = [teile[2] * breite, teile[3] * hoehe];
  pruefe(Math.abs(px[0] - px[1]) < 2,
         "  " + name + ": quadratisch (" + Math.round(px[0]) + " zu " + Math.round(px[1]) + ")");
});
pruefe(skript.includes("const KOPF_FIGUR = (ROLLE === 'monitor' && PARTNER) ? PARTNER : WER;"),
       "wer oben zusieht, sieht den Kopf seines Partners");
pruefe(skript.includes("const [kx, ky, kb, kh] = FIGUREN[KOPF_FIGUR].kopf;"),
       "auch der Ausschnitt kommt von der richtigen Figur");
pruefe(skript.includes("if (!satz) return;"),
       "kennt die Seite die Figur nicht, bleibt der goldene Punkt");
pruefe(skript.includes("if (laeufer.r === 1) p2.scale(-1, 1);"),
       "nach Osten wird der Kopf gespiegelt");
pruefe(skript.includes("p2.clip();"), "der Kopf sitzt in einem runden Rahmen");

console.log(fehler === 0 ? "\nAlles in Ordnung." : "\n" + fehler + " Fehler.");
process.exit(fehler === 0 ? 0 : 1);
