// ======================================================================
// Figuren ohne Spieler
//
//    Wer gerade von niemandem gespielt wird, läuft trotzdem im Haus herum.
//    Eine Figur gilt als frei, wenn niemand sie hat oder wenn ihr Besitzer
//    sich abgemeldet hat oder offline ist. Dann bleibt sie GNADE lang
//    stehen, falls er nur neu lädt, und läuft danach von dort aus los, wo
//    er sie verlassen hat. Kommt er zurück, gehört sie sofort wieder ihm
//    und steht wieder an seinem letzten Ort, auch auf einem anderen Gerät.
//
//    Es gibt keinen Rechner, der die Wege vorgibt. Alle rechnen sie aus
//    derselben Zahl (saat) und derselben Uhr aus und kommen deshalb auf
//    dasselbe. Die Zeit ist in Abschnitte geteilt. Jeder beginnt an einem
//    ausgelosten Ort, und das Ende des vorherigen führt dorthin.
//
//    Sie benutzen die Durchgänge und Treppen wie alle anderen, bleiben aus
//    dem verschlossenen Teil heraus, spielen nicht mit und stimmen nicht ab.
//    Ihre Wege sagen nichts über die Nacht.
// ======================================================================
"use strict";
const GAST_NACH = 120, ABSCHNITT = 600;          // Sekunden. GAST_NACH gilt nur, wenn das Netz fehlt
const GNADE = 6000;                              // Millisekunden
const GAST_TEMPO = 0.3;                          // Bildhöhen pro Sekunde, gemütlicher als die Spieler
// Breite der Raumbilder im Verhältnis zur Höhe, fest, damit alle gleich rechnen
const RAUM_BREITE = { "bilder/salon.jpg": 2.98, "bilder/bad.jpg": 2.544, "bilder/spielzimmer.jpg": 3.153, "bilder/schlafzimmer.jpg": 2.669, "bilder/sauna.jpg": 2.71,
  "bilder/bambusbad.jpg": 2.929, "bilder/garten.jpg": 2.87, "bilder/kueche.jpg": 2.196, "bilder/rotes-zimmer.jpg": 2.217 };
const gastBreite = (i) => RAUM_BREITE[RAEUME[i].bild] || (RAEUME[i].treppenhaus ? 0.32 : 2.4);

let HAUS = null, hausVersatz = 0;                // Uhr der Datenbank minus eigene Uhr
async function hausHolen() {
  if (!inventarKlient) return;
  try {
    const vor = Date.now(), { data, error } = await inventarKlient.rpc("valentin_haus");
    if (error || !data) return;
    hausVersatz = data.zeit - (vor + Date.now()) / 2;
    HAUS = Object.assign(data, { geholt: Date.now() });
  } catch (e) {}
}
setInterval(() => { if (document.visibilityState === "visible") hausHolen(); }, 25000);

// Zufall, der bei gleichem Anfang immer gleich herauskommt
function gastZufall(text) {
  let a = 2166136261;
  for (const z of text) a = Math.imul(a ^ z.charCodeAt(0), 16777619);
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Verbindungen: [von, x dort, nach, x drüben]
const GAST_WEGE = (() => {
  const offen = (i) => i >= 0 && !RAEUME[i].geheim, w = RAEUME.map(() => []);
  RAEUME.forEach((r, i) => {
    if (r.geheim) return;
    const re = nachbar(i, 1);
    if (offen(re)) { w[i].push([r.rechts, re, RAEUME[re].links + 3]); w[re].push([RAEUME[re].links, i, r.rechts - 3]); }
    (r.punkte || []).forEach((p) => { if (p.treppe && !p.aufgabe && offen(p.treppe.raum)) w[i].push([punktMitte(p), p.treppe.raum, p.treppe.x]); });
  });
  return w;
})();
const GAST_ZIMMER = RAEUME.map((r, i) => i).filter((i) => !RAEUME[i].geheim && !RAEUME[i].treppenhaus && GAST_WEGE[i].length);

// Der Weg von einem Ort zum anderen als Liste von Strecken [raum, von, bis]
function gastWeg(ri, xi, rz, xz) {
  const her = { [ri]: null }, reihe = [ri];
  while (reihe.length && !(rz in her)) { const i = reihe.shift(); GAST_WEGE[i].forEach((k) => { if (!(k[1] in her)) { her[k[1]] = [i, k]; reihe.push(k[1]); } }); }
  if (!(rz in her)) return null;
  const kanten = []; for (let i = rz; her[i]; i = her[i][0]) kanten.unshift(her[i][1]);
  const s = []; let r = ri, x = xi;
  kanten.forEach(([ab, nach, an]) => { s.push([r, x, ab]); r = nach; x = an; });
  s.push([r, x, xz]);
  return s;
}
const gastDauer = (s) => s.reduce((a, [r, x, y]) => a + Math.abs(y - x) / 100 * gastBreite(r) / GAST_TEMPO + .4, 0);

function gastOrt(z, zimmer) {
  const i = zimmer === undefined ? GAST_ZIMMER[Math.floor(z() * GAST_ZIMMER.length)] : zimmer, r = RAEUME[i], p = (r.punkte || []).filter((q) => !q.treppe);
  const x = p.length && z() < .55 ? punktMitte(p[Math.floor(z() * p.length)]) + (z() - .5) * 6 : r.links + 5 + z() * (r.rechts - r.links - 10);
  return [i, Math.max(r.links + 2, Math.min(r.rechts - 2, x))];
}
// Wer weggegangen ist, fängt dort an, wo er zuletzt stand. ort hat dann
// raum, x und ab, die Sekunde, seit der er weg ist. Sonst ist ort leer.
const gastStart = (saat, f, e, ort) => (ort && !e ? [ort.raum, ort.x] : gastOrt(gastZufall(saat + f + e + (ort ? "@" + ort.ab : "") + "start")));
function gastOrtVon(f) {
  const o = HAUS.orte && HAUS.orte[f];
  return o && o.ab && RAEUME[o.raum] && GAST_WEGE[o.raum].length ? o : null;
}

// Der ganze Plan eines Abschnitts: [ab, bis, raum, x von, x bis]
const gastPlaene = {};
function gastPlan(saat, f, e, ort) {
  const k = saat + f + e + (ort ? "@" + ort.ab : ""); if (gastPlaene[f] && gastPlaene[f].k === k) return gastPlaene[f].plan;
  const z = gastZufall(k + "weg"), plan = [], ziel = gastStart(saat, f, e + 1, ort); let [r, x] = gastStart(saat, f, e, ort), t = 0;
  const warten = (n) => { plan.push([t, t + n, r, x, x]); t += n; };
  const gehen = (s) => s.forEach(([a, von, bis]) => { const n = gastDauer([[a, von, bis]]); plan.push([t, t + n, a, von, bis]); t += n; r = a; x = bis; });
  if (ort && !e) warten(GNADE / 1000);
  for (;;) {
    warten(3 + z() * 9);
    const nah = GAST_ZIMMER.filter((i) => i !== r), [nr, nx] = gastOrt(z, z() < .55 ? r : nah[Math.floor(z() * nah.length)]);
    if (t + gastDauer(gastWeg(r, x, ...ziel)) + 26 > ABSCHNITT) break;
    if (nr === r && Math.abs(nx - x) < 6) continue;
    const s = gastWeg(r, x, nr, nx), heim = gastWeg(nr, nx, ...ziel);
    if (!s || !heim || t + gastDauer(s) + gastDauer(heim) + 14 > ABSCHNITT) break;
    gehen(s);
  }
  gehen(gastWeg(r, x, ...ziel));
  if (t < ABSCHNITT) warten(ABSCHNITT - t);
  gastPlaene[f] = { k, plan };
  return plan;
}

function gastStand(saat, f, sek) {
  const ort = gastOrtVon(f), seit = Math.max(0, sek - (ort ? ort.ab : 0));
  const e = Math.floor(seit / ABSCHNITT), t = seit - e * ABSCHNITT, p = gastPlan(saat, f, e, ort);
  let i = p.findIndex((q) => t < q[1]); if (i < 0) i = p.length - 1;
  const [ab, bis, raum, von, nach] = p[i], geht = von !== nach, u = Math.max(0, Math.min(1, (t - ab) / Math.max(.01, bis - ab)));
  let blickt = ort && !e && ort.blickt || 1; for (let j = i; j >= 0; j--) if (p[j][3] !== p[j][4]) { blickt = p[j][4] > p[j][3] ? 1 : -1; break; }
  return { raum, x: von + (nach - von) * u, blickt, geht: geht && u < 1, schritt: geht ? u * Math.abs(nach - von) / 100 * gastBreite(raum) * 30 : 0 };
}

// Das Haus ruft das bei jeder Änderung der Anwesenheit auf
const netzWeg = {};                              // figur -> { seit, a }, wer gerade gegangen ist
let netzSeit = 0;                                // seit wann man weiss, wer da ist
function netzGeaendert(alt, neu) {
  if (!netzSeit) netzSeit = Date.now();
  const da = {}; Object.values(neu).forEach((a) => { da[a.figur] = true; });
  Object.values(alt).forEach((a) => {
    if (!FIGUREN[a.figur] || da[a.figur]) return;
    netzWeg[a.figur] = { seit: Date.now(), a };
    [1200, 4500].forEach((ms) => setTimeout(hausHolen, ms));          // wo genau er stehen geblieben ist
  });
  Object.keys(da).forEach((f) => delete netzWeg[f]);
}

function gastFrei(f) {
  if (!HAUS || f === MEINE_FIGUR && netzDarf()) return false;
  if (Object.values(netzAndere).some((a) => a.figur === f)) return false;
  if (netzAn && netzSeit && Date.now() - netzSeit > 3000) return true;
  const weg = HAUS.figuren[f];
  return weg === undefined || weg + (Date.now() - HAUS.geholt) / 1000 > GAST_NACH;
}

const gastBild = {};                             // merkt sich je Figur, was die Zeichnung braucht
function gaesteJetzt() {
  if (!HAUS || editModus || umrissModus) return [];
  const sek = (Date.now() + hausVersatz) / 1000;
  return Object.keys(FIGUREN).filter(gastFrei).map((f) => {
    const b = gastBild[f] || (gastBild[f] = {}), w = netzWeg[f];
    if (w && Date.now() - w.seit < GNADE)        // eben erst weg, noch steht er da
      return Object.assign(b, { figur: f, name: w.a.name, raum: w.a.raum, x: w.a.x, blickt: w.a.blickt, hoch: 0 });
    const s = gastStand(HAUS.saat, f, sek);
    return Object.assign(b, { figur: f, name: FIGUREN[f].name, raum: s.raum, x: s.x, blickt: s.blickt, schritt: s.geht ? s.schritt : b.schrittVorher || 0, hoch: 0 });
  });
}
hausHolen();

// ----------------------------------------------------------------------
// Der eigene letzte Ort. Er liegt in der Datenbank, damit die Figur von
// dort weiterläuft und man auf jedem Gerät wieder dort steht.
// ----------------------------------------------------------------------
var ortBereit = false;                           // erst holen, dann schreiben
let ortZuletzt = "";
async function ortSenden(sicher) {
  const sitzung = meineSchluessel[MEINE_FIGUR];
  if (!ortBereit || !sitzung || !netzDarf() || film || !inventarKlient) return;
  const jetzt = MEINE_FIGUR + raumNr + "|" + Math.round(figur.x);
  if (!sicher && jetzt === ortZuletzt) return;
  ortZuletzt = jetzt;
  const was = { p_sitzung: sitzung, p_raum: raumNr, p_x: Math.max(0, Math.min(100, figur.x)), p_blickt: figur.blickt, p_von: netzIch };
  try {
    if (sicher !== "weg") { await inventarKlient.rpc("valentin_ort", was); return; }
    // Das Fenster geht zu: So kommt es trotzdem noch an
    fetch(NETZ_URL + "/rest/v1/rpc/valentin_ort", { method: "POST", keepalive: true,
      headers: { apikey: NETZ_SCHLUESSEL, "Content-Type": "application/json" }, body: JSON.stringify(was) }).catch(() => {});
  } catch (e) {}
}
setInterval(ortSenden, 5000);
addEventListener("pagehide", () => ortSenden("weg"));
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") ortSenden("weg"); });

// immer: nach dem Anmelden. Sonst nur, wenn zuletzt ein anderes Gerät spielte,
// denn der eigene Browser weiss es selbst genauer.
async function ortHolen(immer) {
  const f = MEINE_FIGUR;
  await hausHolen();
  const o = HAUS && HAUS.orte && HAUS.orte[f];
  if (f !== MEINE_FIGUR) return;
  if (o && RAEUME[o.raum] && (immer || o.von !== netzIch)) {
    const r = RAEUME[o.raum];
    raumNr = o.raum; figur.x = Math.max(r.links, Math.min(r.rechts, o.x)); figur.blickt = o.blickt; blendZiel = null; blenden = 0;
  }
  ortBereit = true;
}
// Wer hinter einer Tür stand, die für ihn wieder zu ist, kommt in den Salon
function ortPruefen() {
  if (film || blendZiel || !verschlossen(RAEUME[raumNr])) return;
  raumNr = 0; figur.x = 52; figur.blickt = -1;
}
