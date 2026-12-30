// ======================================================================
// Die beiden Szenen: das Aufwachen und die Verhaftung
//
//    Aufwachen   wenn man eine Figur neu übernimmt, vor dem Einstiegstext.
//                Alle sechs liegen im Salon und stehen nacheinander auf.
//    Verhaftung  kommt einmal je Runde, sobald die Beschuldigten feststehen,
//                vor der Karte «Das Ende». Detective Zero und Detective
//                Secco vom San Myshuno Police Department holen die beiden
//                im Salon ab. Ob sie es wirklich waren, sagt sie nicht.
//
//    Gespielt wird im Haus selbst: Solange film gesetzt ist, zeichnet das
//    Haus statt der Mitspieler die Leute aus film.leute, und die Kamera
//    folgt figur.x. Danach steht man wieder da, wo man war.
//
//    Was nach dem Schlusstext kommt, steht in schluss.js.
//    Zum Ansehen: ?film=logan,figur3 und ?film=aufwachen
// ======================================================================
"use strict";
const FILM_TEMPO = 0.44;                     // Bildhöhen pro Sekunde
const FILM_PLATZ = [27, 34.5, 42, 49.5];         // die vier, die bleiben
const FILM_VORN = [70, 59];                  // die Beschuldigten, zuerst der vordere

function filmSatz(datei, stehen, gehen, zu, oben) {
  const p = (w) => "bilder/figuren/" + datei + "-" + w + ".webp";
  return Object.assign({}, FIGUREN.chase, { name: datei, stehen: p(stehen), gehen: gehen.map(p), sprung: p(stehen), zu: p(zu), oben });
}
// Secco hat zwei verschiedene Augen. Darum gibt es ihn für beide Richtungen.
const DETECTIVES = {
  zero: { name: "Zero", links: filmSatz("zero", "stehen", ["gehen1", "gehen2"], "zu", .8), rechts: filmSatz("zero", "stehen", ["gehen1", "gehen2"], "zu", .8),
    fuehrt: filmSatz("zero", "fuehren", ["fuehren1", "fuehren2"], "fuehren", .8) },
  secco: { name: "Secco", links: filmSatz("secco-l", "stehen", ["gehen1", "gehen2"], "zu", .86), rechts: filmSatz("secco-r", "stehen", ["gehen1", "gehen2"], "zu", .86),
    fuehrt: filmSatz("secco-r", "fuehren", ["fuehren1", "fuehren2"], "fuehren", .86) }
};
function filmFest(f) {
  const datei = FIGUREN[f].stehen.replace(/^.*\/|-stehen\.webp$/g, "");
  return filmSatz(datei, "fest", ["fest1", "fest2"], "fest", FIGUREN[f].oben);
}

let filmBau = null, filmGesehen = null;
try { filmGesehen = localStorage.getItem("valentin_film"); } catch (e) {}
const filmFaellig = () => !film && !!RUNDE && RUNDE.phase === "ende" && !!RUNDE.ende && RUNDE.ende.beschuldigt.length > 0 && filmGesehen !== String(RUNDE.runde);

function filmBauen() {
  if (filmBau) return;
  const s = document.createElement("style");
  s.textContent = `
  #buehne.film > *:not(canvas):not(#film) { visibility: hidden !important; }
  #film { position: absolute; inset: 0; z-index: 12; display: none; }
  #buehne.film > #film { display: block; }
  #film .oben { position: absolute; left: 0; right: 0; top: 0; height: 5%; background: #050404; }
  #film .unten { position: absolute; left: 0; right: 0; bottom: 0; height: 3.5%; background: #050404; }
  #film .schwarz { position: absolute; inset: 0; background: #050404; opacity: 1; transition: opacity .7s; pointer-events: none; }
  #film .schwarz.weg { opacity: 0; }
  #film .schwarz.rosa { background: #a85d73; transition: opacity .28s; }
  #film .titel { position: absolute; left: 50%; top: 8%; transform: translateX(-50%); box-sizing: border-box; width: max-content; max-width: 94%; padding: 7px 18px; background: rgba(10,7,5,.72); color: #ffe2a0; border-radius: 6px; font: 17px Georgia, serif; text-align: center; opacity: 0; transition: opacity .5s; pointer-events: none; }
  #film .titel.da { opacity: 1; }
  #film .karte { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-50%); padding: 0 8%; text-align: center; color: #f3ead6; text-shadow: 0 0 14px #000, 0 2px 6px #000, 0 0 3px #000; opacity: 0; transition: opacity .45s; pointer-events: none; }
  #film .karte.da { opacity: 1; }
  #film .karte b { display: block; font: 700 clamp(22px, 4.6vw, 52px)/1.15 Georgia, serif; letter-spacing: .09em; text-transform: uppercase; color: #ffe2a0; }
  #film .karte span { display: block; max-width: 34em; margin: .7em auto 0; font: clamp(15px, 2vw, 24px)/1.4 Georgia, serif; }
  #film .schwarz.weg ~ .karte { top: 17%; }
  #film .ort { position: absolute; left: 14px; bottom: 6%; padding: 5px 12px; background: rgba(10,7,5,.78); color: #ffe2a0; border-radius: 6px; font: 14px Georgia, serif; opacity: 0; transition: opacity .4s; pointer-events: none; }
  #film .ort.da { opacity: 1; }
  #film .rahmen { position: absolute; left: 1.2%; right: 1.2%; top: 6.5%; bottom: 5%; border: 2px solid rgba(255,214,222,.75); outline: 1px solid rgba(255,214,222,.35); outline-offset: 5px; border-radius: 14px; box-shadow: inset 0 0 90px 24px rgba(60,12,28,.8); opacity: 0; pointer-events: none; }
  #film.rueck .schwarz.weg ~ .rahmen { opacity: 1; }
  #film button { position: absolute; right: 14px; top: 12px; padding: 8px 14px; background: rgba(16,14,11,.82); color: #ded6c2; border: 1px solid #5a4a1c; border-radius: 8px; font: 14px sans-serif; cursor: pointer; }
  @media (max-width: 640px) { #film button { right: 4px; top: auto; bottom: 9%; padding: 3px 7px; font-size: 11px; } #film .titel { top: 12%; padding: 4px 10px; font-size: 13px; } #film .ort { left: 6px; padding: 3px 7px; font-size: 11px; max-width: 62%; } #film .karte span { margin-top: .4em; } }`;
  document.head.appendChild(s);
  filmBau = document.createElement("div");
  filmBau.id = "film";
  filmBau.innerHTML = '<div class="oben"></div><div class="unten"></div><div class="schwarz"></div><div class="titel"></div><div class="rahmen"></div><div class="ort"></div><div class="karte" role="status"></div><button type="button">Überspringen</button>';
  filmBau.querySelector("button").onclick = filmEnde;
  document.getElementById("buehne").appendChild(filmBau);
}

const filmPerson = (f, x, blickt) => ({ figur: f, name: FIGUREN[f].name, raum: 0, x, ziel: x, blickt: blickt || 1, schritt: 0, schrittVorher: 0, hoch: 0 });

// Nimmt eine Szene und lässt sie im Salon laufen. bilder müssen da sein,
// bevor es hell wird. fertig kommt am Schluss, auch nach dem Überspringen.
function filmAn(f) {
  if (film) return;
  filmBauen();
  film = Object.assign(f, { uhr: 0, vorher: f.vorher || { raumNr, x: figur.x, blickt: figur.blickt } });
  f.bilder.forEach(bildHolen);
  f.lauf = f.ablauf(f);
  f.warten = f.lauf.next().value;
  Object.keys(tasten).forEach((t) => (tasten[t] = false));
  offenerPunkt = { film: true };
  filmSagt(null, "");
  const s = filmBau.querySelector(".schwarz");
  s.style.transition = "none"; s.classList.remove("weg", "rosa"); filmBau.classList.remove("rueck"); filmBau.querySelectorAll(".karte, .ort").forEach((e) => e.classList.remove("da")); void s.offsetWidth; s.style.transition = "";
  document.getElementById("buehne").classList.add("film");
  blendZiel = null; blenden = 0; weite = 0;
  filmOrt(f, { raum: f.raum || 0, kulisse: f.kulisse });
  filmBau.querySelector(".titel").classList.remove("da");
}

// Wechselt mitten in einer Szene den Ort. o kann alles enthalten, was filmAn
// kennt. Eine Kulisse ist ein Bild, das es im Haus nicht gibt: Sie steht so
// lange an der Stelle des Raums und verschwindet mit dem nächsten Wechsel.
function filmOrt(f, o) {
  filmKulisseWeg(f);
  if (o.leute) Object.assign(f, { licht: null, himmel: null, gestern: false, gross: 1, davor: null });
  Object.assign(f, o);
  if (o.kulisse) { f.statt = [f.raum, RAEUME[f.raum]]; RAEUME[f.raum] = Object.assign({ etage: RAEUME[f.raum].etage, spalte: RAEUME[f.raum].spalte, punkte: [] }, o.kulisse); }
  f.leute.forEach((p) => { p.raum = f.raum; });
  raumNr = f.raum; figur.x = f.kamera;
}
function filmKulisseWeg(f) { if (f.statt) { RAEUME[f.statt[0]] = f.statt[1]; f.statt = null; } }

function filmVerhaftung(beschuldigt, danach) {
  const paar = beschuldigt.filter((f) => FIGUREN[f]).slice(0, 2), rest = Object.keys(FIGUREN).filter((f) => !paar.includes(f));
  const leute = rest.slice(0, 5).map((f, i) => filmPerson(f, FILM_PLATZ[i] || 20)), fest = paar.map((f, i) => filmPerson(f, FILM_VORN[i]));
  const polizei = ["zero", "secco"].map((k, i) => Object.assign(filmPerson("chase", 106 + i * 9, -1), { detective: k, name: DETECTIVES[k].name }));
  const bilder = [], dazu = (s) => bilder.push(s.stehen, ...s.gehen);
  paar.forEach((f) => dazu(filmFest(f)));
  Object.values(DETECTIVES).forEach((d) => [d.links, d.rechts, d.fuehrt].forEach(dazu));
  filmAn({ leute: leute.concat(fest, polizei), fest, polizei, bilder, kamera: 45, ablauf: filmAblauf, fertig: () => {
    if (RUNDE && RUNDE.phase === "ende") { filmGesehen = String(RUNDE.runde); try { localStorage.setItem("valentin_film", filmGesehen); } catch (e) {} }
    if (danach) danach();
  } });
}

function filmEnde() {
  if (!film) return;
  const f = film;
  filmKulisseWeg(f);
  if (f.lied) f.lied.pause();
  film = null;
  raumNr = f.vorher.raumNr; figur.x = f.vorher.x; figur.blickt = f.vorher.blickt;
  document.getElementById("buehne").classList.remove("film");
  if (offenerPunkt && offenerPunkt.film) offenerPunkt = null;
  letzteBewegung = Date.now();
  f.fertig();
}
// Sprechblasen wie bei den Spielern. Es redet immer nur einer.
function filmSagt(wer, satz) { film.leute.forEach((p) => { p.satz = p === wer ? satz : ""; p.satzBis = Infinity; p.tippt = 0; p.tippAb = film.uhr; }); }

// ----------------------------------------------------------------------
// Die Stimmen, wie im Osterspiel: Der Satz erscheint Buchstabe für
// Buchstabe, und jeder Buchstabe ist ein kurzer Ton. hoehe ist der Grundton
// in Hertz, streu die zufällige Abweichung, tempo die Sekunden je Buchstabe.
// ----------------------------------------------------------------------
const STIMMEN = {
  chase: { hoehe: 165, streu: 30, tempo: .03, form: "triangle", laenge: .06 },
  logan: { hoehe: 118, streu: 24, tempo: .031, form: "sawtooth", laenge: .07 },
  figur3: { hoehe: 330, streu: 60, tempo: .026, form: "triangle", laenge: .055 },
  figur4: { hoehe: 196, streu: 48, tempo: .027, form: "triangle", laenge: .055 },
  figur5: { hoehe: 288, streu: 46, tempo: .029, form: "triangle", laenge: .06 },
  figur6: { hoehe: 246, streu: 34, tempo: .032, form: "sawtooth", laenge: .07 },
  zero: { hoehe: 132, streu: 16, tempo: .03, form: "triangle", laenge: .06 },
  secco: { hoehe: 178, streu: 22, tempo: .028, form: "square", laenge: .045 }
};
const STIMME_LAUT = .06;
let stimmKlang = null;
function stimmTon(s) {
  if (RUHIG || typeof musikWahl === "undefined") return;
  try {
    const k = stimmKlang = stimmKlang || new (window.AudioContext || window.webkitAudioContext)();
    if (k.state !== "running") { k.resume().catch(() => {}); return; }          // sonst käme später alles auf einmal
    const o = k.createOscillator(), g = k.createGain(), f = k.createBiquadFilter(), t = k.currentTime;
    f.type = "lowpass"; f.frequency.value = 1500; o.type = s.form; o.frequency.value = s.hoehe + (Math.random() * 2 - 1) * s.streu;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, STIMME_LAUT * musikWahl.raetsel / 100 * (s.form === "triangle" ? 1 : .55)), t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + s.laenge);
    o.connect(f); f.connect(g); g.connect(k.destination); o.start(t); o.stop(t + s.laenge + .02);
  } catch (e) {}
}
const stimmeVon = (p) => STIMMEN[p.detective || p.figur] || STIMMEN.chase;
const stimmPause = (s, c) => s.tempo * (/[.,!?…]/.test(c) ? 5 : /\s/.test(c) ? .6 : 1);
const stimmDauer = (p, text) => [...text].reduce((n, c) => n + stimmPause(stimmeVon(p), c), 0);
function stimmSchritt(p, uhr) {
  if (!p.satz || p.tippt >= p.satz.length) return;
  const s = stimmeVon(p); let klingt = false;
  while (p.tippt < p.satz.length && p.tippAb <= uhr) { const c = p.satz[p.tippt++]; p.tippAb += stimmPause(s, c); if (/[^\s.,!?…’'«»]/.test(c)) klingt = true; }
  if (klingt) stimmTon(s);
}

// Der Ablauf. Jedes yield sagt, worauf gewartet wird.
function* filmAblauf(f) {
  const [zero, secco] = f.polizei, schwarz = filmBau.querySelector(".schwarz"), namen = f.fest.map((p) => p.name).join(" und ");
  const pause = (n) => { const bis = f.uhr + n; return () => f.uhr >= bis; };
  const da = (...l) => () => l.every((p) => Math.abs(p.ziel - p.x) < .01);
  const anfang = f.uhr;
  yield () => f.uhr > anfang + .4 && (f.uhr > anfang + 5 || f.bilder.every((b) => bildHolen(b).complete));
  schwarz.classList.add("weg");
  yield pause(1.6);
  f.kamera = 74;
  zero.ziel = 81; secco.ziel = 90;
  yield da(zero, secco);
  yield pause(.4);
  filmSagt(zero, "San Myshuno Police Department. Ich bin Detective Zero, das ist Detective Secco.");
  yield pause(4);
  filmSagt(secco, namen + (f.fest.length > 1 ? ", ihr kommt mit uns." : ", du kommst mit uns."));
  f.kamera = 65;
  yield pause(3);
  // Jeder geht zu seiner Person und stellt sich dahinter
  const paare = f.fest.map((p, i) => [p, f.polizei[i]]);
  paare.forEach(([p, d]) => { d.ziel = p.x - 5.2; });
  yield da(zero, secco);
  paare.forEach(([, d]) => { d.blickt = 1; });
  yield pause(.5);
  for (const [p, d] of paare) { p.satzBild = filmFest(p.figur); d.fuehrt = true; yield pause(.7); }
  filmSagt(zero, "Alles Weitere klären wir auf dem Revier.");
  yield pause(2.4);
  // Abführen: die Person vorn, der Detective dahinter. Die Kamera bleibt bei ihnen, bis sie draussen sind.
  f.kamera = 80;
  paare.forEach(([p, d]) => { p.ziel = p.x + 56; d.ziel = d.x + 56; });
  yield () => paare.every(([p]) => p.x > 98);
  filmSagt(null, "");
  f.kamera = 36;
  yield da(...f.leute);
  yield pause(1.8);
  schwarz.classList.remove("weg");
  yield pause(.8);
}

// Läuft bei jedem Bild, bevor gezeichnet wird
function filmSchritt(zeit) {
  const f = film, breite = bereich(RAEUME[f.raum || 0]).b / leinwand.height;
  f.uhr += zeit;
  f.leute.forEach((p) => {
    const weg = p.ziel - p.x, n = FILM_TEMPO * zeit / breite * 100;
    if (Math.abs(weg) > .001) { p.blickt = weg > 0 ? 1 : -1; p.x += Math.abs(weg) <= n ? weg : n * p.blickt; p.schritt += 15 * zeit; }
    stimmSchritt(p, f.uhr);
    if (p.faellt) schlussFallen(p, f.uhr);
    else if (p.sitzt) p.wach = { dreh: -3 + Math.sin(f.uhr * 1.3) * .8 + (p.satz && p.tippt < p.satz.length ? Math.sin(f.uhr * 7) * 1.2 : 0), steht: 0, zu: f.uhr % 3.7 < .13 };
    else if (p.wach) p.wach = wachHaltung(p.regt === undefined ? -1 : f.uhr - p.regt, f.uhr + p.x);
    if (p.detective) { const d = DETECTIVES[p.detective]; p.satzBild = p.fuehrt ? d.fuehrt : p.blickt > 0 ? d.rechts : d.links; }
  });
  if (f.zoom) f.nah = (f.nah || 1) + (f.zoom - (f.nah || 1)) * (1 - Math.exp(-1.8 * zeit));
  figur.x += (f.kamera - figur.x) * (1 - Math.exp(-1.8 * zeit));
  while (film === f && f.warten()) {
    const n = f.lauf.next();
    if (n.done) { filmEnde(); break; }
    f.warten = n.value;
  }
  return f.leute;
}

addEventListener("keydown", (e) => {
  if (!film) return;
  if (e.key === "Escape") { filmEnde(); e.preventDefault(); }
  e.stopImmediatePropagation();
}, true);
// Sobald man im Haus steht und nichts offen ist, geht es von selbst los
setInterval(() => { if (filmFaellig() && !notizGesperrt()) rundeAuf(); }, 700);

// ----------------------------------------------------------------------
// Aufwachen
//
//    Oberkörper und Beine sind getrennt gezeichnet. Der Oberkörper dreht
//    sich um die Hüfte, die Beine kommen aus einem Streifen mit fünfzehn
//    Haltungen vom Sitzen bis zum Stehen. Alle Masse sind in Körpermass,
//    MASS rechnet sie in Bildpunkte der 378 x 640 grossen Figurenbilder um.
// ----------------------------------------------------------------------
const WACH_MASS = 1.1982, WACH_X = 31.34, WACH_Y = 64.8;
const WACH_BEINE = { x: -6, y: 352, breit: 225, hoch: 161, zahl: 15 };
const WACH_HUEFTE = [[142, 452], [143, 452], [144, 451], [143, 446], [136, 430], [126, 412], [117, 396], [111, 384]];
const WACH_LIEGT = 86, WACH_HEBT = 50;       // Grad, und wie viel höher sie liegend sind, damit der Kopf auf dem Boden ruht
const wachPfad = (f, was) => FIGUREN[f].stehen.replace("-stehen", "-" + was);
const sanft = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };

// t: Sekunden, seit sich diese Figur regt. Davor liegt sie.
function wachHaltung(t, uhr) {
  if (t < 0) return { dreh: WACH_LIEGT + Math.sin(uhr * 1.7) * .5, steht: 0, zu: true };
  if (t < 1.1) return { dreh: WACH_LIEGT * (1 - sanft(t / 1.1)) - 7 * sanft((t - .6) / .5), steht: 0, zu: true };
  if (t < 3) return { dreh: -7 + 5 * sanft((t - 1.3) / .8), steht: 0, zu: t < 1.6 || t > 1.85 && t < 1.99 || t > 2.3 && t < 2.42 };
  const u = (t - 3) / .95;
  return u >= 1 ? null : { dreh: -2 - 20 * Math.sin(Math.PI * Math.min(1, u * 1.05)), steht: sanft(u), zu: false };
}

function wachMalen(a, raum) {
  const satz = FIGUREN[a.figur], f = bereich(raum), h = f.h * (FIGURHOEHE / 100) * satz.groesse * (film && film.gross || 1), k = h / 640, w = a.wach;
  const beine = bildHolen(wachPfad(a.figur, "beine")), oben = bildHolen(wachPfad(a.figur, w.zu ? "schlaeft" : "sitzt"));
  if (!beine.naturalWidth || !oben.naturalWidth) return;
  const x = f.x + f.b * (a.x / 100), y = f.y + f.h * ((raum.boden - (a.hinten || 0)) / 100), liegt = Math.sin(Math.max(0, w.dreh) * Math.PI / 180);
  const q = w.steht * (WACH_HUEFTE.length - 1), i = Math.min(Math.floor(q), WACH_HUEFTE.length - 2), u = q - i;
  const hx = WACH_HUEFTE[i][0] + (WACH_HUEFTE[i + 1][0] - WACH_HUEFTE[i][0]) * u, hy = WACH_HUEFTE[i][1] + (WACH_HUEFTE[i + 1][1] - WACH_HUEFTE[i][1]) * u;
  const px = (v) => WACH_X + WACH_MASS * v, py = (v) => WACH_Y + WACH_MASS * v;
  stift.save();
  stift.translate(x, y);
  if (a.blickt > 0) stift.scale(-1, 1);
  stift.fillStyle = "rgba(0,0,0,.4)";
  stift.beginPath(); stift.ellipse(h * (.04 + .17 * liegt), -h * (.012 - .02 * liegt), h * (.14 + .27 * liegt), h * (.024 + .02 * liegt), 0, 0, Math.PI * 2); stift.fill();
  stift.scale(k, k);
  stift.translate(-satz.anker * 378, -640 - WACH_HEBT * liegt * WACH_MASS);
  const n = Math.round(w.steht * (WACH_BEINE.zahl - 1));
  stift.drawImage(beine, n * WACH_BEINE.breit, 0, WACH_BEINE.breit, WACH_BEINE.hoch, px(WACH_BEINE.x), py(WACH_BEINE.y), WACH_BEINE.breit, WACH_BEINE.hoch);
  stift.translate(px(hx), py(hy));
  stift.rotate(w.dreh * Math.PI / 180);
  stift.drawImage(seitenBild(oben, a.blickt), -px(111), -py(384), 378, 640);
  stift.restore();
}

// Die eigene Figur liegt in der Mitte und wacht als erste auf
function filmAufwachen(danach) {
  const reihe = Object.keys(FIGUREN).filter((f) => f !== MEINE_FIGUR);
  reihe.splice(2, 0, MEINE_FIGUR);
  const platz = [31, 42, 53, 63.5, 74, 84.5], ab = [1.6, 2.7, 0, 1.1, 2.2, 3.1];
  const leute = reihe.map((f, i) => Object.assign(filmPerson(f, platz[i], i < 3 ? 1 : -1), { ab: 2.6 + ab[i], wach: wachHaltung(-1, 0) }));
  const bilder = reihe.flatMap((f) => ["beine", "schlaeft", "sitzt"].map((w) => wachPfad(f, w)));
  filmAn({ leute, bilder, kamera: 70, vorher: { raumNr: 0, x: 53, blickt: 1 }, ablauf: filmAblaufAufwachen, fertig: danach || (() => {}) });
}
function* filmAblaufAufwachen(f) {
  const schwarz = filmBau.querySelector(".schwarz"), pause = (n) => { const bis = f.uhr + n; return () => f.uhr >= bis; };
  yield () => f.uhr > .4 && (f.uhr > 5 || f.bilder.every((b) => bildHolen(b).complete));
  schwarz.classList.add("weg");
  const an = f.uhr;
  f.leute.forEach((p) => { p.regt = an + p.ab; });
  const ich = f.leute[2];
  yield pause(1.3);
  f.kamera = 53;                           // einmal über alle, dann zur eigenen Figur
  yield () => f.leute.every((p) => !p.wach);
  yield pause(.5);
  ich.blickt = -1;
  yield pause(.9);
  ich.blickt = 1;
  yield pause(.9);
}

(function filmProbe() {
  const p = new URLSearchParams(location.search).get("film");
  if (p) setTimeout(() => (p === "aufwachen" ? filmAufwachen() : p.startsWith("ende,") ? schlussFilm(...p.split(",").slice(1, 3), p.split(",").slice(3)) : filmVerhaftung(p.split(","))), 800);
})();
