// ======================================================================
// Figuren ohne Spieler
//
//    Wer gerade von niemandem gespielt wird, läuft trotzdem im Haus herum.
//    Eine Figur gilt als frei, wenn niemand sie hat oder wenn ihr Besitzer
//    länger als GAST_NACH Sekunden weg ist. Kommt er zurück, gehört sie
//    sofort wieder ihm.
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
const GAST_NACH = 120, ABSCHNITT = 600;          // Sekunden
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
const gastStart = (saat, f, e) => gastOrt(gastZufall(saat + f + e + "start"));

// Der ganze Plan eines Abschnitts: [ab, bis, raum, x von, x bis]
const gastPlaene = {};
function gastPlan(saat, f, e) {
  const k = saat + f + e; if (gastPlaene[k]) return gastPlaene[k];
  const z = gastZufall(k + "weg"), plan = [], ziel = gastStart(saat, f, e + 1); let [r, x] = gastStart(saat, f, e), t = 0;
  const warten = (n) => { plan.push([t, t + n, r, x, x]); t += n; };
  const gehen = (s) => s.forEach(([a, von, bis]) => { const n = gastDauer([[a, von, bis]]); plan.push([t, t + n, a, von, bis]); t += n; r = a; x = bis; });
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
  Object.keys(gastPlaene).forEach((q) => { if (!q.endsWith(String(e)) && !q.endsWith(String(e + 1))) delete gastPlaene[q]; });
  return (gastPlaene[k] = plan);
}

function gastStand(saat, f, sek) {
  const e = Math.floor(sek / ABSCHNITT), t = sek - e * ABSCHNITT, p = gastPlan(saat, f, e);
  let i = p.findIndex((q) => t < q[1]); if (i < 0) i = p.length - 1;
  const [ab, bis, raum, von, nach] = p[i], geht = von !== nach, u = Math.max(0, Math.min(1, (t - ab) / Math.max(.01, bis - ab)));
  let blickt = 1; for (let j = i; j >= 0; j--) if (p[j][3] !== p[j][4]) { blickt = p[j][4] > p[j][3] ? 1 : -1; break; }
  return { raum, x: von + (nach - von) * u, blickt, geht: geht && u < 1, schritt: geht ? u * Math.abs(nach - von) / 100 * gastBreite(raum) * 30 : 0 };
}

function gastFrei(f) {
  if (!HAUS || f === MEINE_FIGUR && netzDarf()) return false;
  if (Object.values(netzAndere).some((a) => a.figur === f)) return false;
  const weg = HAUS.figuren[f];
  return weg === undefined || weg + (Date.now() - HAUS.geholt) / 1000 > GAST_NACH;
}

const gastBild = {};                             // merkt sich je Figur, was die Zeichnung braucht
function gaesteImRaum(raum) {
  if (!HAUS || editModus || umrissModus) return;
  const nr = RAEUME.indexOf(raum), sek = (Date.now() + hausVersatz) / 1000;
  Object.keys(FIGUREN).forEach((f) => {
    if (!gastFrei(f)) return;
    const s = gastStand(HAUS.saat, f, sek);
    if (s.raum !== nr) return;
    netzFigurMalen(Object.assign(gastBild[f] || (gastBild[f] = {}), { figur: f, name: FIGUREN[f].name, raum: nr, x: s.x, blickt: s.blickt, schritt: s.geht ? s.schritt : gastBild[f].schrittVorher || 0, hoch: 0 }), raum);
  });
}
hausHolen();
