// ======================================================================
// Die Szenen nach dem Schlusstext
//
//    Beide richtig   Rückblende im Salon: zweimal ein Fläschchen, dann die
//                    gemeinsame Runde und Mitternacht.
//    Keine richtig   Die beiden Verantwortlichen stossen nachts auf der
//                    Dachterrasse an. Man sieht, wer es war, aber nicht warum.
//    Eine richtig    kommt noch, dafür fehlt das Bild der Zelle.
//
//    Zeiten, Farben des Punschs und der Platz der Schale stehen so in den
//    Erinnerungen und Funden. Wer hier etwas ändert, muss dort nachsehen.
//
//    Zum Ansehen: ?film=rueckblende,logan,figur3 und ?film=anstossen,logan,figur3
// ======================================================================
"use strict";
const SCHLUSS_FACH = "valentin_schluss", SCHLUSS_KNOPF = ["Wo die beiden wirklich sind", "", "Was gestern wirklich geschah"];
let schlussGesehen = null;
try { schlussGesehen = localStorage.getItem(SCHLUSS_FACH); } catch (e) {}
const schlussDa = () => !!RUNDE && !!RUNDE.ende && !!RUNDE.ende.a && !!SCHLUSS_KNOPF[RUNDE.ende.treffer];
const schlussWar = () => schlussDa() && schlussGesehen === String(RUNDE.runde);
function schlussZeigen() {
  const e = RUNDE.ende, nr = String(RUNDE.runde);
  rundeZu();
  (e.treffer === 2 ? filmRueckblende : filmAnstossen)([e.a, e.b], () => { schlussGesehen = nr; try { localStorage.setItem(SCHLUSS_FACH, nr); } catch (x) {} rundeAuf(); });
}

// ----------------------------------------------------------------------
// Haltungen und was man in der Hand hat. Masse in Bildpunkten der 378 x 640
// grossen Figurenbilder, HAND ist die Mitte der Faust.
// ----------------------------------------------------------------------
const HAND = { haelt: [86, 456], hebt: [78, 406] };
const schlussSatz = (f, wie) => { const s = FIGUREN[f], b = s.stehen.replace("-stehen", "-" + wie); return Object.assign({}, s, { stehen: b, gehen: s.gehen, zu: b }); };
function schlussHalten(p, wie, ding) { p.satzBild = wie ? schlussSatz(p.figur, wie) : undefined; p.haelt = wie ? { wie, ding } : null; }
// Zeichnet ein Ding in die Hand. In ding(c) ist die Faust der Nullpunkt, vorn ist links.
function schlussHand(p, raum) {
  const s = FIGUREN[p.figur], f = bereich(raum), k = f.h * FIGURHOEHE / 100 * s.groesse / 640, [hx, hy] = HAND[p.haelt.wie];
  stift.save();
  stift.translate(f.x + f.b * p.x / 100, f.y + f.h * (raum.boden - (p.hinten || 0)) / 100);
  if (p.blickt > 0) stift.scale(-1, 1);
  stift.scale(k, k); stift.translate(hx - s.anker * 378, hy - 640);
  stift.lineJoin = stift.lineCap = "round";
  p.haelt.ding(stift);
  stift.restore();
}
const umriss = (c, farbe, w) => { c.fillStyle = farbe; c.fill(); c.strokeStyle = "#15100c"; c.lineWidth = w || 4; c.stroke(); };

// Das kleine Fläschchen. kipp 0 aufrecht bis 1 ausgegossen, voll 1 bis 0
function dingFlasche(z) {
  return (c) => {
    c.save(); c.translate(-12, -6); c.rotate(-z.kipp * 2.15); c.translate(0, -26);
    c.beginPath(); c.roundRect(-15, -18, 30, 42, 11); umriss(c, "rgba(236,240,238,.55)");
    if (z.voll > .03) { c.beginPath(); c.roundRect(-11, 20 - 34 * z.voll, 22, 34 * z.voll, 8); c.fillStyle = "#ff7fb4"; c.fill(); }
    c.beginPath(); c.rect(-7, -32, 14, 14); umriss(c, "rgba(236,240,238,.7)", 3.4);
    if (!z.offen) { c.beginPath(); c.roundRect(-9, -44, 18, 15, 4); umriss(c, "#c0263a", 3.4); }
    c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(-9, -11, 4, 20);
    c.restore();
  };
}
// Ein Glas. voll 0 bis 1, kipp beim Trinken
function dingGlas(z) {
  return (c) => {
    c.save(); c.translate(-10, 2); c.rotate((z.kipp || 0) * .9);
    c.beginPath(); c.moveTo(-19, -52); c.lineTo(19, -52); c.lineTo(14, 4); c.lineTo(-14, 4); c.closePath(); c.fillStyle = "rgba(230,240,245,.28)"; c.fill();
    if (z.voll > .02) { const o = 1 - 42 * z.voll, b = 14 + 5 * 42 * z.voll / 56; c.beginPath(); c.moveTo(-b, o); c.lineTo(b, o); c.lineTo(13, 1); c.lineTo(-13, 1); c.closePath(); c.fillStyle = z.farbe; c.fill(); }
    c.beginPath(); c.moveTo(-19, -52); c.lineTo(19, -52); c.lineTo(14, 4); c.lineTo(-14, 4); c.closePath(); c.strokeStyle = "#15100c"; c.lineWidth = 4; c.stroke();
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 3; c.beginPath(); c.moveTo(-11, -42); c.lineTo(-8, -14); c.stroke();
    c.restore();
  };
}

// Etwas, das keine Figur ist, aber in derselben Reihenfolge gemalt wird
const schlussDing = (raum, malt) => ({ figur: "", name: "", raum, x: 50, ziel: 50, blickt: 1, schritt: 0, malt });
const mische = (a, b, u) => "rgb(" + a.map((v, i) => Math.round(v + (b[i] - v) * u)).join(",") + ")";
const PUNSCH = [[112, 16, 30], [214, 78, 122], [255, 172, 200]];          // dunkelrot, rosa, hellrosa
const punschFarbe = (n) => mische(PUNSCH[Math.floor(Math.min(1.999, n))], PUNSCH[Math.floor(Math.min(1.999, n)) + 1], Math.min(2, n) - Math.floor(Math.min(1.999, n)));

// Beistelltisch mit der Punschschale. p.farbe 0 bis 2, p.glanz 0 bis 1
function schaleMalen(p, uhr) {
  return (raum) => {
    const f = bereich(raum), k = f.h * FIGURHOEHE / 100 * 1.184 / 640, c = stift;
    c.save(); c.translate(f.x + f.b * p.x / 100, f.y + f.h * raum.boden / 100); c.scale(k, k); c.lineJoin = c.lineCap = "round";
    c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(0, -4, 110, 13, 0, 0, 7); c.fill();
    [-66, 66].forEach((x) => { c.beginPath(); c.moveTo(x - 7, -78); c.lineTo(x + 7, -78); c.lineTo(x * 1.12 + 5, -4); c.lineTo(x * 1.12 - 5, -4); c.closePath(); umriss(c, "#c8933c"); });
    c.beginPath(); c.roundRect(-98, -92, 196, 17, 7); umriss(c, "#1d1a1c"); c.fillStyle = "#d9a94e"; c.fillRect(-92, -80, 184, 3);
    const rand = -168, farbe = punschFarbe(p.farbe);
    if (p.glanz > 0) { const g = c.createRadialGradient(0, rand, 6, 0, rand, 150); g.addColorStop(0, "rgba(255,150,205," + .75 * p.glanz + ")"); g.addColorStop(1, "rgba(255,150,205,0)"); c.fillStyle = g; c.fillRect(-160, rand - 150, 320, 300); }
    c.beginPath(); c.moveTo(-26, -92); c.lineTo(26, -92); c.lineTo(14, -106); c.lineTo(-14, -106); c.closePath(); umriss(c, "rgba(214,226,232,.9)");
    c.beginPath(); c.moveTo(-68, rand); c.bezierCurveTo(-66, -122, -40, -104, 0, -104); c.bezierCurveTo(40, -104, 66, -122, 68, rand); c.closePath(); c.fillStyle = "rgba(222,232,238,.55)"; c.fill();
    c.save(); c.clip(); c.fillStyle = farbe; c.fillRect(-70, rand + 11, 140, 80); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(-52, rand + 14, 12, 40); c.restore();
    c.beginPath(); c.moveTo(-68, rand); c.bezierCurveTo(-66, -122, -40, -104, 0, -104); c.bezierCurveTo(40, -104, 66, -122, 68, rand); c.strokeStyle = "#15100c"; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.ellipse(0, rand + 11, 65, 8, 0, 0, 7); c.fillStyle = farbe; c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2; c.stroke();
    [[-30, 0], [18, 2], [40, -2]].forEach(([x, y]) => { c.beginPath(); c.arc(x, rand + 10 + y, 7, 0, 7); umriss(c, "#f2a33c", 2); });
    c.beginPath(); c.ellipse(0, rand, 68, 10, 0, 0, 7); c.strokeStyle = "#15100c"; c.lineWidth = 4; c.stroke();
    // Funken über der Schale, solange sie glänzt
    for (let i = 0; i < 12 && p.glanz > 0; i++) { const u = (uhr() * .55 + i * .37) % 1, x = Math.sin(i * 2.4) * 54, y = rand - u * 120, g = 7 * (1 - u); c.save(); c.globalAlpha = p.glanz * (1 - u); c.translate(x + Math.sin(uhr() * 3 + i) * 6, y); c.fillStyle = i % 3 ? "#ffd0e4" : "#fff3c4"; c.beginPath(); c.moveTo(0, -g); c.quadraticCurveTo(0, 0, g, 0); c.quadraticCurveTo(0, 0, 0, g); c.quadraticCurveTo(0, 0, -g, 0); c.quadraticCurveTo(0, 0, 0, -g); c.fill(); c.restore(); }
    // Der Strahl aus dem Fläschchen
    if (p.strahl) { c.strokeStyle = "#ff8fbe"; c.lineWidth = 7; c.beginPath(); c.moveTo(p.strahl[0], p.strahl[1]); c.quadraticCurveTo(p.strahl[0] * .8, p.strahl[1] + 14, p.strahl[0] * .72, rand + 8); c.stroke(); }
    c.restore();
  };
}
// Noten, die vom Klavier aufsteigen
function notenMalen(z, uhr) {
  return (raum) => {
    if (!z.spielt) return;
    const f = bereich(raum), h = f.h, c = stift;
    for (let i = 0; i < 6; i++) {
      const u = (uhr() * .28 + i / 6) % 1, x = f.x + f.b * .145 + Math.sin(u * 7 + i * 2) * h * .03 + i % 3 * h * .06, y = f.y + h * (.62 - u * .34), g = h * .016;
      c.save(); c.globalAlpha = Math.sin(Math.PI * u) * .9; c.translate(x, y); c.rotate(Math.sin(u * 6 + i) * .25); c.fillStyle = c.strokeStyle = "#ffe2a0"; c.lineWidth = g * .32;
      c.beginPath(); c.ellipse(0, 0, g, g * .72, -.35, 0, 7); c.fill(); c.beginPath(); c.moveTo(g * .9, -g * .2); c.lineTo(g * .9, -g * 3.4); c.quadraticCurveTo(g * 1.4, -g * 2.4, g * 2.1, -g * 2); c.stroke(); c.restore();
    }
  };
}
// Über allem, vor den Sprechblasen: Licht der Szene
function lichtWarm(raum) {
  const f = bereich(raum), m = stift.getTransform(), x = (leinwand.width / 2 - m.e) / m.a, y = (leinwand.height / 2 - m.f) / m.a, R = Math.max(leinwand.width, leinwand.height) * .62 / m.a;
  stift.save(); stift.globalCompositeOperation = "multiply"; stift.fillStyle = "#f3d3b0"; stift.fillRect(f.x, f.y, f.b, f.h); stift.globalCompositeOperation = "source-over";
  const g = stift.createRadialGradient(x, y, R * .42, x, y, R); g.addColorStop(0, "rgba(26,10,6,0)"); g.addColorStop(1, "rgba(26,10,6,.82)"); stift.fillStyle = g; stift.fillRect(x - R * 2, f.y, R * 4, f.h); stift.restore();
}
function lichtNacht(raum) {
  const f = bereich(raum); stift.save(); stift.globalCompositeOperation = "multiply"; stift.fillStyle = "#7f8ed2"; stift.fillRect(f.x - f.b, f.y - f.h, f.b * 3, f.h * 3); stift.restore();
  mondMalen();                               // der Mond selbst leuchtet
}
// Himmel der Nacht: über das Landschaftsbild, bevor das Haus gemalt wird
function schlussHimmel() {
  const B = leinwand.width, H = leinwand.height, c = stift; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "multiply"; c.fillStyle = "#2a3778"; c.fillRect(0, 0, B, H); c.globalCompositeOperation = "source-over";
  for (let i = 0; i < 46; i++) { c.globalAlpha = .45 + .45 * Math.sin(film.uhr * 1.3 + i * 2.1); c.fillStyle = "#eef2ff"; c.beginPath(); c.arc((i * 193.7) % B, (i * 71.3) % (H * .36), H * (.0014 + i % 3 * .0007), 0, 7); c.fill(); }
  c.restore();
  mondMalen();
}
function mondMalen() {
  const B = leinwand.width, H = leinwand.height, c = stift; c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1; const x = B * .8, y = H * .17, r = H * .05, g = c.createRadialGradient(x, y, r * .6, x, y, r * 4); g.addColorStop(0, "rgba(255,246,214,.5)"); g.addColorStop(1, "rgba(255,246,214,0)"); c.fillStyle = g; c.fillRect(x - r * 4, y - r * 4, r * 8, r * 8);
  c.fillStyle = "#fdf4d2"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = "rgba(214,200,160,.5)"; [[-.3, -.2, .2], [.25, .3, .26], [.3, -.35, .13]].forEach(([a, b, q]) => { c.beginPath(); c.arc(x + a * r, y + b * r, q * r, 0, 7); c.fill(); }); c.restore();
}

// ----------------------------------------------------------------------
// Bausteine für die Abläufe
// ----------------------------------------------------------------------
function schlussHilfe(f) {
  const h = { schwarz: filmBau.querySelector(".schwarz"), titel: filmBau.querySelector(".titel") };
  h.pause = (n) => { const bis = f.uhr + n; return () => f.uhr >= bis; };
  h.da = (...l) => () => l.every((p) => Math.abs(p.ziel - p.x) < .01);
  h.lesen = (t) => h.pause(Math.max(2.3, 1.1 + t.length * .062));
  // Etwas über eine Zeit verändern: wie(0..1) bei jedem Bild
  h.ueber = (dauer, wie) => { const ab = f.uhr; return () => { const u = Math.min(1, (f.uhr - ab) / dauer); wie(u); return u >= 1; }; };
  h.schrift = (t) => { h.titel.textContent = t; h.titel.classList.toggle("da", !!t); };
  return h;
}
const schlussBilder = (leute, wie) => leute.flatMap((f) => wie.map((w) => FIGUREN[f].stehen.replace("-stehen", "-" + w)));

// ----------------------------------------------------------------------
// Beide richtig: die Rückblende
// ----------------------------------------------------------------------
function filmRueckblende(paar, danach) {
  const [a, b] = paar, rest = Object.keys(FIGUREN).filter((f) => !paar.includes(f));
  const leute = rest.map((f, i) => Object.assign(filmPerson(f, [25, 30, 19.5, 13][i], i === 3 ? 1 : -1), { name: "" })), A = filmPerson(a, 35.5, -1), B = filmPerson(b, 66, 1);
  const schale = Object.assign(schlussDing(0), { x: 43.5, farbe: 0, glanz: 0 }), musik = { spielt: true }, uhr = () => film ? film.uhr : 0;
  schale.ziel = schale.x; schale.malt = schaleMalen(schale, uhr);
  const nacht = schlussDing(0, (raum) => { const q = bildHolen("bilder/salon-nacht.webp"), f = bereich(raum); if (q.naturalWidth) stift.drawImage(q, f.x, f.y, f.b, f.h); });
  filmAn({ leute: [nacht, ...leute, A, B, schale, schlussDing(0, notenMalen(musik, uhr))], A, B, rest: leute, schale, musik, licht: lichtWarm,
    bilder: schlussBilder(Object.keys(FIGUREN), ["haelt", "hebt", "beine", "schlaeft", "sitzt"]).concat("bilder/salon-nacht.webp"), kamera: 27, zoom: 1.15, nah: 1.15, ablauf: filmAblaufRueckblende, fertig: danach || (() => {}) });
}
function* schuetten(f, h, p, satz) {
  const s = f.schale, seite = Math.sign(s.x - p.x), z = { kipp: 0, voll: 1, offen: false }, von = s.farbe;
  schlussHalten(p, "haelt", dingFlasche(z));
  yield h.pause(.8);
  p.blickt = -seite; yield h.pause(.7);                                      // schaut noch einmal über die Schulter
  p.blickt = seite; yield h.pause(.4);
  z.offen = true; yield h.pause(.35);
  yield h.ueber(.5, (u) => { z.kipp = sanft(u); });
  s.strahl = [-seite * 52, -206];
  yield h.ueber(1.5, (u) => { z.voll = 1 - u; s.glanz = Math.min(1, u * 1.6); s.farbe = von + sanft(u); });
  s.strahl = null;
  yield h.ueber(.4, (u) => { z.kipp = 1 - sanft(u); });
  filmSagt(p, satz); yield h.lesen(satz);
  filmSagt(null, ""); schlussHalten(p, null);
  yield h.ueber(.5, (u) => { s.glanz = 1 - u * .75; });
}
function* filmAblaufRueckblende(f) {
  const h = schlussHilfe(f), { A, B, schale, musik, rest } = f;
  yield () => f.uhr > .4 && (f.uhr > 6 || f.bilder.every((b) => bildHolen(b).complete));
  h.schrift("Gestern Abend, 23:10 · Kanon zu vier Händen"); h.schwarz.classList.add("weg");
  yield h.pause(2.6);
  A.blickt = 1; f.kamera = 40; f.zoom = 1.75; yield h.pause(.6);
  A.ziel = schale.x - 4.6; yield h.da(A); A.blickt = 1;
  yield* schuetten(f, h, A, "Ein bisschen Zauber schadet nie.");
  A.ziel = 35.5; yield h.da(A); A.blickt = -1;
  h.schwarz.classList.remove("weg"); h.schrift(""); yield h.pause(1);
  // Eine halbe Stunde später. Die andere Person weiss nichts davon.
  schale.glanz = 0; f.kamera = figur.x = 51; f.zoom = f.nah = 1.3; B.x = B.ziel = 61; B.blickt = -1;
  h.schrift("23:40 · Zugabe"); h.schwarz.classList.add("weg"); yield h.pause(1.8);
  B.ziel = schale.x + 4.6; f.kamera = 45; f.zoom = 1.75; yield h.da(B); B.blickt = -1;
  yield* schuetten(f, h, B, "Eine einzige Portion. Was soll da schon passieren?");
  B.ziel = 52; yield h.da(B); B.blickt = -1; yield h.pause(.4);
  h.schwarz.classList.remove("weg"); h.schrift(""); yield h.pause(1);
  // Die gemeinsame Runde
  musik.spielt = false; schale.glanz = .25;
  const alle = [rest[3], rest[2], A, B, rest[0], rest[1]], platz = [22, 28.5, 35.5, 51.5, 58.5, 65], glaeser = alle.map(() => ({ voll: .85, kipp: 0, farbe: punschFarbe(2) }));
  alle.forEach((p, i) => { p.x = p.ziel = platz[i]; p.blickt = i < 3 ? 1 : -1; schlussHalten(p, "haelt", dingGlas(glaeser[i])); });
  f.kamera = figur.x = 43.5; f.zoom = f.nah = 1.25;
  h.schrift("Kurz vor Mitternacht"); h.schwarz.classList.add("weg"); yield h.pause(1.5);
  alle.forEach((p, i) => schlussHalten(p, "hebt", dingGlas(glaeser[i])));
  filmSagt(rest[0], "Auf den Valentinstag!"); yield h.pause(2.2); filmSagt(null, "");
  yield h.ueber(1.5, (u) => glaeser.forEach((g, i) => { const v = Math.max(0, Math.min(1, u * 1.35 - i * .05)); g.kipp = Math.sin(Math.PI * Math.min(1, v * .75 + .02)); g.voll = .85 * (1 - v); }));
  alle.forEach((p, i) => { glaeser[i].kipp = 0; schlussHalten(p, "haelt", dingGlas(glaeser[i])); });
  yield h.pause(1);
  h.schrift("Mitternacht"); yield h.pause(1.1); f.zoom = 1.1;
  alle.forEach((p, i) => { p.faellt = f.uhr + [.9, .2, 1.5, .5, 1.9, 1.2][i]; });
  yield () => alle.every((p) => f.uhr - p.faellt > 2.6);
  yield h.pause(1.6);
  h.schrift("Und dann nichts mehr."); yield h.pause(2.4);
  h.schwarz.classList.remove("weg"); h.schrift(""); yield h.pause(.8);
}
// Umgekehrtes Aufwachen: in die Knie, kurz sitzen, umkippen
function schlussFallen(p, uhr) {
  const t = uhr - p.faellt; if (t < 0) return;
  schlussHalten(p, null);
  p.wach = t < .7 ? wachHaltung(3.94 - t / .7 * .94, 0) : t < 1.4 ? wachHaltung(2.2, 0) : wachHaltung(t < 2.4 ? 1.09 * (1 - sanft(t - 1.4)) : -1, uhr + p.x);
}

// ----------------------------------------------------------------------
// Keine richtig: das Anstossen auf der Dachterrasse
// ----------------------------------------------------------------------
function filmAnstossen(paar, danach) {
  const nr = RAEUME.findIndex((r) => r.name === "Dachterrasse"), [A, B] = paar.map((f, i) => Object.assign(filmPerson(f, i ? 56 : 78, 1), { raum: nr, hinten: 6.5 }));
  filmAn({ raum: nr, leute: [A, B], A, B, licht: lichtNacht, himmel: schlussHimmel, bilder: schlussBilder(paar, ["haelt", "hebt"]), kamera: 74, zoom: 1.3, nah: 1.12, ablauf: filmAblaufAnstossen, fertig: danach || (() => {}) });
}
function* filmAblaufAnstossen(f) {
  const h = schlussHilfe(f), { A, B } = f, wasser = "rgba(190,226,248,.75)", ga = { voll: .7, farbe: wasser }, gb = { voll: .7, farbe: wasser };
  const sagt = function* (p, t) { filmSagt(p, t); yield h.lesen(t); filmSagt(null, ""); yield h.pause(.35); };
  yield () => f.uhr > .4 && (f.uhr > 6 || f.bilder.every((b) => bildHolen(b).complete));
  h.schrift("Am selben Abend, auf der Dachterrasse"); h.schwarz.classList.add("weg");
  yield h.pause(2.4);
  B.ziel = 70; yield h.da(B); h.schrift("");
  yield h.pause(.5); A.blickt = -1; yield h.pause(.6);
  yield* sagt(B, "Sie haben die Falschen mitgenommen.");
  yield* sagt(A, "Ich weiss.");
  yield h.pause(.5);
  yield* sagt(A, "Wirst du etwas sagen?");
  yield* sagt(B, "Was denn? Ich kann mich an nichts erinnern.");
  f.zoom = 1.45;
  schlussHalten(A, "haelt", dingGlas(ga)); yield h.pause(.5); schlussHalten(B, "haelt", dingGlas(gb)); yield h.pause(.6);
  yield* sagt(A, "Ist das Punsch?");
  yield* sagt(B, "Wasser. Sicher ist sicher.");
  schlussHalten(A, "hebt", dingGlas(ga)); schlussHalten(B, "hebt", dingGlas(gb));
  A.ziel = 77.2; B.ziel = 70.8; yield h.da(A, B); A.blickt = -1; B.blickt = 1; f.kling = f.uhr;
  yield h.pause(1.2);
  yield h.ueber(1.6, (u) => [ga, gb].forEach((g) => { g.kipp = Math.sin(Math.PI * Math.min(1, u * .85)); g.voll = .7 * (1 - u * .8); }));
  ga.kipp = gb.kipp = 0; schlussHalten(A, "haelt", dingGlas(ga)); schlussHalten(B, "haelt", dingGlas(gb));
  yield h.pause(.8);
  f.zoom = 1.15; A.blickt = 1; yield h.pause(2.6);
  h.schwarz.classList.remove("weg"); yield h.pause(.9);
}
// Der kleine Stern, wenn die Gläser sich berühren
function klingMalen(raum) {
  const t = film.uhr - film.kling; if (!(t >= 0 && t < .7)) return;
  const f = bereich(raum), h = f.h * FIGURHOEHE / 100, x = f.x + f.b * (film.A.x + film.B.x) / 200, y = f.y + f.h * (raum.boden - film.A.hinten) / 100 - h * .52, r = h * .2 * sanft(t / .3), c = stift;
  c.save(); c.globalAlpha = 1 - t / .7; c.strokeStyle = "#fff6cf"; c.lineWidth = h * .014; c.lineCap = "round";
  for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, q = i % 2 ? .7 : 1; c.beginPath(); c.moveTo(x + Math.cos(w) * r * .4, y + Math.sin(w) * r * .4); c.lineTo(x + Math.cos(w) * r * q, y + Math.sin(w) * r * q); c.stroke(); } c.restore();
}
