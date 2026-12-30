// ======================================================================
// Die Szenen nach dem Schlusstext
//
//    Beide richtig   Rückblende im Salon, ohne Worte: zweimal ein Fläschchen,
//                    dann die gemeinsame Runde und Mitternacht.
//    Eine richtig    Zwei Anrufe vom Polizeirevier, danach die Person, die
//                    davongekommen ist, auf der Dachterrasse. Zu beiden
//                    Verantwortlichen gibt es einen kurzen Rückblick.
//    Keine richtig   Die zwei Unschuldigen in der Zelle, dann stossen die
//                    beiden Verantwortlichen auf der Dachterrasse an.
//
//    Regeln: Niemand gesteht, und die Figuren erfahren nichts voneinander.
//    Nur wer zuschaut, sieht in den kurzen Rückblicken, wer es war. Warum
//    jemand es getan hat, zeigt keine Szene.
//
//    Zeiten, Farben des Punschs und der Platz der Schale stehen so in den
//    Erinnerungen und Funden. Wer hier etwas ändert, muss dort nachsehen.
//
//    Zum Ansehen: ?film=ende,Täter1,Täter2,Beschuldigt1,Beschuldigt2
//    Welche Szene kommt, ergibt sich daraus. Im Adminbereich gibt es Knöpfe.
// ======================================================================
"use strict";
const SCHLUSS_FACH = "valentin_schluss";
let schlussGesehen = null;
try { schlussGesehen = localStorage.getItem(SCHLUSS_FACH); } catch (e) {}
const schlussDa = () => !!RUNDE && !!RUNDE.ende && !!RUNDE.ende.a;
const schlussWar = () => schlussDa() && schlussGesehen === String(RUNDE.runde);
function schlussZeigen() {
  const e = RUNDE.ende, nr = String(RUNDE.runde);
  rundeZu();
  schlussFilm(e.a, e.b, e.beschuldigt, () => { schlussGesehen = nr; try { localStorage.setItem(SCHLUSS_FACH, nr); } catch (x) {} rundeAuf(); });
}
// a hat die erste Portion hineingegeben, b die zweite
function schlussFilm(a, b, beschuldigt, danach) {
  const frei = beschuldigt.filter((f) => f !== a && f !== b), fest = beschuldigt.filter((f) => f === a || f === b);
  if (!frei.length) return filmRueckblende([a, b], danach);
  if (fest.length) return filmTelefon(a, b, frei[0], fest[0], danach);
  return filmAnstossen([a, b], frei, danach);
}

// ----------------------------------------------------------------------
// Was sie sagen. Die Sätze gehören fest zur Figur und zur Rolle.
// ----------------------------------------------------------------------
const SCHLUSS_TEXT = {
  // Am Telefon, zu Unrecht beschuldigt
  unschuldig: {
    chase: "Hey, hier ist Del. Nein, mir geht’s gut. Ich sitze auf dem Polizeirevier. Offenbar hält man mich für einen der Verantwortlichen. Könntest du vorbeikommen und mir helfen, das zu klären?",
    logan: "Fuck, hör mir doch erst mal zu! Ich hab nichts in den scheiss Punsch gekippt. Meinst du, ich würde dich sonst anrufen? Kannst du bitte herkommen?",
    figur3: "Also, halt dich fest! Die Valentinsfeier ist vorbei und ich sitze auf einem Polizeirevier. Ich hab denen jetzt dreimal erklärt, dass ich’s nicht war. Kannst du mich bitte unterstützen, bevor mir hier der Kragen platzt?",
    figur4: "Du wirst es nicht glauben. Die haben mich verhaftet! Mich! Kannst du mir nicht irgendeinen Anwalt organisieren? Einen aus deinem Bekanntenkreis vielleicht? Der macht mir bestimmt einen Freundschaftspreis.",
    figur5: "Du, ich bin auf dem Polizeirevier. Kein Witz! Die glauben ernsthaft, ich hätte allen was ins Getränk gemischt. Ich bin gerade ziemlich sauer. Kannst du bitte vorbeikommen?",
    figur6: "Schätzchen, du musst mir einen Anwalt besorgen! Die unterstellen mir, ich hätte den Punsch versetzt. Als hätte ich es nötig, mit irgendwelchen Zaubertränken nachzuhelfen!" },
  // Am Telefon, zu Recht beschuldigt. Kein Geständnis.
  schuldig: {
    chase: "Hey. Ich wollte nur kurz Bescheid geben, dass es bei mir später wird. Ich bin auf dem Revier. Mach dir keine Sorgen, ich komme zurecht.",
    logan: "Hey. Bin auf’m Revier. Ja, schon gut, spar dir den Kommentar. Ich meld mich, wenn ich wieder draussen bin.",
    figur3: "Du, ich wollte mich kurz melden, bevor du dir womöglich Gedanken machst. Ich bin noch auf dem Polizeirevier. Frag lieber nicht. Ich regel das schon.",
    figur4: "Sag mal, du kennst nicht zufällig jemanden bei der Polizei? Ich hab da ein kleines Problem. Das lässt sich doch bestimmt auf dem kurzen Dienstweg regeln, oder?",
    figur5: "Du, könntest du mir einen Gefallen tun und nach Browneye und Bungee schauen? Ich sitze auf dem Polizeirevier. Ach Mensch, das erklär ich dir später.",
    figur6: "Schätzchen, ich brauche jemanden, der sich mit dem Gesetz auskennt. Ich sitze auf dem Polizeirevier. Und glaub mir, länger als unbedingt nötig möchte ich hier nicht bleiben." },
  // Allein auf der Dachterrasse
  allein: { chase: "Was für ein Abend.", logan: "Fuck. Ich brauch erst mal frische Luft.", figur3: "Na, das war ja mal eine Valentinsfeier.", figur4: "Immerhin bin ich noch hier.", figur5: "Oh Mann. Was für ein Chaos.", figur6: "Ein denkwürdiger Abend, würde ich sagen." },
  // In der Zelle: wer anfängt und wer antwortet
  zelle: {
    chase: ["Na, so hatte ich mir den Abend auch nicht vorgestellt.", "Wir kriegen das schon geklärt. Irgendwie."],
    logan: ["Geil. Eingesperrt für etwas, das ich nicht mal gemacht hab.", "Ja, super. Das macht den Scheiss hier auch nicht besser."],
    figur3: ["Also irgendwann hört der Spass auch auf. Die können uns doch nicht einfach hierbehalten!", "Wenn wir hier schon übernachten müssen, möchte ich wenigstens eine vernünftige Matratze."],
    figur4: ["Die können einen Typen wie mich doch nicht einfach einsperren!", "Na toll. Und wer bezahlt mir jetzt den versauten Abend?"],
    figur5: ["Das ist doch nicht euer Ernst! Irgendjemand muss hier mal vernünftig zuhören!", "Ach Mensch. Ich wollte einfach nur einen schönen Abend verbringen."],
    figur6: ["Also wirklich! Das ist eine Unverschämtheit. Und die Einrichtung erst!", "Schätzchen, wenn ich hier übernachten soll, möchte ich wenigstens frische Bettwäsche."] },
  // Zu zweit auf der Dachterrasse
  terrasse: {
    chase: ["Was für ein Abend. Noch ein Glas?", "Gerne. Aber diesmal nur Wasser."],
    logan: ["Was für ein beschissener Valentinstag.", "Komm, prost."],
    figur3: ["Na, auf einen etwas ruhigeren nächsten Valentinstag.", "Das wäre mir sehr recht!"],
    figur4: ["Immerhin ist die Bar noch offen.", "Na dann, lass uns das ausnutzen!"],
    figur5: ["Hoffentlich klärt sich das alles noch.", "Das hoffe ich auch. Prost."],
    figur6: ["Schätzchen, wir lassen uns doch nicht den ganzen Abend verderben!", "Na dann, ein Gläschen geht noch!"] }
};
// Die Bilder, die es im Haus nicht gibt
const KULISSE = {
  telefon: { name: "Polizeirevier", bild: "bilder/telefone.jpg", boden: 93 },
  zelle: { name: "Zelle", bild: "bilder/zelle.jpg", vordergrundbild: "bilder/zelle-gitter.webp", boden: 93 }
};

// ----------------------------------------------------------------------
// Haltungen und was man in der Hand hat. Masse in Bildpunkten der 378 x 640
// grossen Figurenbilder, HAND ist die Mitte der Faust.
// ----------------------------------------------------------------------
const HAND = { haelt: [86, 456], hebt: [78, 406] };
const schlussSatz = (f, wie) => { const s = FIGUREN[f], b = s.stehen.replace("-stehen", "-" + wie); return Object.assign({}, s, { stehen: b, gehen: s.gehen, zu: b }); };
function schlussHalten(p, wie, ding) { p.satzBild = wie ? schlussSatz(p.figur, wie) : undefined; p.haelt = wie ? { wie, ding } : null; }
// Zeichnet ein Ding in die Hand. In ding(c) ist die Faust der Nullpunkt, vorn ist links.
function schlussHand(p, raum) {
  const s = FIGUREN[p.figur], f = bereich(raum), k = f.h * FIGURHOEHE / 100 * s.groesse * (film && film.gross || 1) / 640, [hx, hy] = HAND[p.haelt.wie];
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
function lichtWarm(raum, farbe) {
  const f = bereich(raum), m = stift.getTransform(), x = (leinwand.width / 2 - m.e) / m.a, y = (leinwand.height / 2 - m.f) / m.a, R = Math.max(leinwand.width, leinwand.height) * .62 / m.a;
  stift.save(); stift.globalCompositeOperation = "multiply"; stift.fillStyle = farbe || "#f3d3b0"; stift.fillRect(f.x, f.y, f.b, f.h); stift.globalCompositeOperation = "source-over";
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
// Töne. Alle gerechnet und sehr leise, sie hängen am Regler «Töne in
// Rätseln». Im ruhigen Modus bleibt es still.
// ----------------------------------------------------------------------
const SCHLUSS_LAUT = .05;
let schlussKlang = null;
function schlussTon(art) {
  if (RUHIG || typeof musikWahl === "undefined") return;
  try {
    const k = schlussKlang = schlussKlang || new (window.AudioContext || window.webkitAudioContext)(), t = k.currentTime + .02, laut = SCHLUSS_LAUT * musikWahl.raetsel / 100;
    if (k.state === "suspended") k.resume().catch(() => {});
    const ton = (ab, von, bis, dauer, wie) => { const o = k.createOscillator(), g = k.createGain(); o.frequency.setValueAtTime(von, t + ab); o.frequency.exponentialRampToValueAtTime(bis, t + ab + dauer); g.gain.setValueAtTime(.00001, t + ab); g.gain.exponentialRampToValueAtTime(Math.max(.00002, laut * wie), t + ab + .006); g.gain.exponentialRampToValueAtTime(.00001, t + ab + dauer); o.connect(g); g.connect(k.destination); o.start(t + ab); o.stop(t + ab + dauer + .02); };
    if (art === "glas") [[2350, .9, .7], [3720, .6, .45], [5480, .4, .25]].forEach(([h, d, w]) => ton(0, h, h * .998, d, w));
    if (art === "korken") ton(0, 260, 620, .06, 1);
    if (art === "giessen") for (let i = 0; i < 7; i++) ton(i * .19, 300 + i % 3 * 60, 520 + i % 3 * 70, .1, .45);
    if (art === "abheben") { ton(0, 190, 120, .06, 1); ton(.09, 900, 700, .03, .35); }
    if (art === "waehlen") for (let n = 0, ab = 0; n < 3; n++, ab += .14) for (let i = 0; i < [4, 6, 3][n]; i++, ab += .055) ton(ab, 520, 430, .025, .4);
    if (art === "gitter") [[1180, .35, .5], [1790, .22, .3], [2660, .14, .18]].forEach(([h, d, w]) => { ton(0, h, h * .99, d, w); ton(.13, h * 1.03, h, d * .7, w * .6); });
    if (art === "pritsche") for (let i = 0; i < 5; i++) ton(i * .07, 340 + i * 38, 372 + i * 38, .075, .3);
    if (art === "nacht") for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) ton(i * .9 + j * .07, 4300 + i * 60, 4250 + i * 60, .045, .1);
  } catch (e) {}
}

// ----------------------------------------------------------------------
// Bausteine für die Abläufe
// ----------------------------------------------------------------------
function schlussHilfe(f) {
  const h = { schwarz: filmBau.querySelector(".schwarz"), titel: filmBau.querySelector(".titel") };
  h.pause = (n) => { const bis = f.uhr + n; return () => f.uhr >= bis; };
  h.da = (...l) => () => l.every((p) => Math.abs(p.ziel - p.x) < .01);
  h.bereit = () => () => f.uhr > .4 && (f.uhr > 6 || f.bilder.every((b) => bildHolen(b).complete));
  // Etwas über eine Zeit verändern: wie(0..1) bei jedem Bild
  h.ueber = (dauer, wie) => { const ab = f.uhr; return () => { const u = Math.min(1, (f.uhr - ab) / dauer); wie(u); return u >= 1; }; };
  // Die Zeitangabe oben. Beim Ausblenden bleibt der Text stehen, sonst schrumpft das Feld sichtbar.
  h.schrift = (t) => { if (t) h.titel.textContent = t; h.titel.classList.toggle("da", !!t); };
  // Einen Text sprechen, in Stücken und nacheinander. Vorher verschwindet die
  // Zeitangabe, auf dem Handy lägen die beiden sonst übereinander.
  h.sagt = function* (p, text, luft) {
    if (h.titel.classList.contains("da")) { h.schrift(""); yield h.pause(.55); }
    for (const t of schlussStuecke(text)) { filmSagt(p, t); yield h.pause(Math.max(1.7, .8 + t.length * .052, stimmDauer(p, t) + .9)); filmSagt(null, ""); yield h.pause(luft || .3); }
  };
  h.dunkel = function* (o) { h.schwarz.classList.remove("weg"); h.schrift(""); yield h.pause(.8); if (o) { filmOrt(f, o); yield h.pause(.15); h.schwarz.classList.add("weg"); } };
  // Kurz in Altrosa aufgehen und woanders sein: so beginnt und endet jeder Rückblick
  h.blitz = function* (o) { h.schwarz.classList.add("rosa"); h.schwarz.classList.remove("weg"); h.schrift(""); yield h.pause(.3); filmOrt(f, o); yield h.pause(.1); h.schwarz.classList.add("weg"); yield h.pause(.3); h.schwarz.classList.remove("rosa"); };
  return h;
}
// Ganze Sätze, kurze zusammengefasst
function schlussStuecke(text) {
  return (text.match(/[^.!?]+[.!?]+/g) || [text]).map((t) => t.trim()).reduce((l, t) => { const v = l.length - 1; if (v >= 0 && l[v].length + t.length < 62) l[v] += " " + t; else l.push(t); return l; }, []);
}
const schlussBilder = (leute, wie) => leute.flatMap((f) => wie.map((w) => FIGUREN[f].stehen.replace("-stehen", "-" + w)));
const SCHLUSS_NACHT = "bilder/salon-nacht.webp";
const schlussUhr = () => film ? film.uhr : 0;
const nachtFenster = () => schlussDing(0, (raum) => { const q = bildHolen(SCHLUSS_NACHT), f = bereich(raum); if (q.naturalWidth) stift.drawImage(q, f.x, f.y, f.b, f.h); });
function schaleNeu(farbe) { const s = Object.assign(schlussDing(0), { x: 43.5, ziel: 43.5, farbe, glanz: 0 }); s.malt = schaleMalen(s, schlussUhr); return s; }

// Der kurze Rückblick: eine Person am Punsch, sonst nichts. zweite: bei der Zugabe
function* schlussRueckblick(f, h, figur0, zweite) {
  const s = schaleNeu(zweite ? 1 : 0), seite = zweite ? -1 : 1, p = filmPerson(figur0, s.x - seite * 4.6, seite), z = { kipp: 1, voll: 1, offen: true };
  schlussHalten(p, "haelt", dingFlasche(z)); s.strahl = [-seite * 52, -206];
  yield* h.blitz({ raum: 0, leute: [nachtFenster(), p, s], kamera: s.x, nah: 1.75, zoom: 1.9, gestern: true, licht: (r) => lichtWarm(r, "#f2b6c0") });
  h.schrift("Gestern Abend, " + (zweite ? "23:40" : "23:10")); schlussTon("giessen");
  yield h.ueber(1.5, (u) => { z.voll = 1 - u; s.glanz = Math.min(1, u * 1.6); s.farbe = (zweite ? 1 : 0) + sanft(u); });
  s.strahl = null; yield h.pause(.35);
}

// ----------------------------------------------------------------------
// Beide richtig: die Rückblende
// ----------------------------------------------------------------------
function filmRueckblende(paar, danach) {
  const [a, b] = paar, rest = Object.keys(FIGUREN).filter((f) => !paar.includes(f));
  // Alle kommen zum Klavier. Wer gleich an den Punsch geht, steht aussen.
  const alle = Object.fromEntries([rest[3], rest[2], b, rest[0], rest[1], a].map((f, i) => [f, Object.assign(filmPerson(f, 18 + i * 6.4, -1), { platz: 10.5 + i * 5 }, paar.includes(f) ? {} : { name: "" })]));
  const schale = schaleNeu(0), musik = { spielt: true };
  filmAn({ leute: [nachtFenster(), ...Object.values(alle), schale, schlussDing(0, notenMalen(musik, schlussUhr))], alle, A: alle[a], B: alle[b], rest: rest.map((f) => alle[f]), schale, musik, licht: lichtWarm, gestern: true, musikAn: true,
    bilder: schlussBilder(Object.keys(FIGUREN), ["haelt", "hebt", "beine", "schlaeft", "sitzt"]).concat(SCHLUSS_NACHT), kamera: 27, zoom: 1.15, nah: 1.15, ablauf: filmAblaufRueckblende, fertig: danach || (() => {}) });
}
function* schuetten(f, h, p) {
  const s = f.schale, seite = Math.sign(s.x - p.x), z = { kipp: 0, voll: 1, offen: false }, von = s.farbe;
  schlussHalten(p, "haelt", dingFlasche(z));
  yield h.pause(.5);
  p.blickt = -seite; yield h.pause(.6);                                      // schaut noch einmal über die Schulter
  p.blickt = seite; yield h.pause(.3);
  z.offen = true; schlussTon("korken"); yield h.pause(.3);
  yield h.ueber(.45, (u) => { z.kipp = sanft(u); });
  s.strahl = [-seite * 52, -206]; schlussTon("giessen");
  yield h.ueber(1.5, (u) => { z.voll = 1 - u; s.glanz = Math.min(1, u * 1.6); s.farbe = von + sanft(u); });
  s.strahl = null;
  yield h.ueber(.35, (u) => { z.kipp = 1 - sanft(u); });
  yield h.pause(.3); schlussHalten(p, null);
  yield h.ueber(.35, (u) => { s.glanz = 1 - u * .75; });
}
function* filmAblaufRueckblende(f) {
  const h = schlussHilfe(f), { A, B, schale, musik, rest, alle } = f;
  yield h.bereit();
  h.schrift("Gestern Abend, 23:10 · Kanon zu vier Händen"); h.schwarz.classList.add("weg");
  Object.values(alle).forEach((p) => { p.ziel = p.platz; });
  yield h.da(...Object.values(alle)); rest[3].blickt = 1; yield h.pause(1.2);
  A.blickt = 1; f.kamera = 40; f.zoom = 1.75; yield h.pause(.4);
  A.ziel = schale.x - 4.6; yield h.da(A);
  yield* schuetten(f, h, A);
  A.ziel = A.platz; yield h.pause(.5);
  yield* h.dunkel();
  // Eine halbe Stunde später. Die andere Person weiss nichts davon, darum tauschen die beiden den Platz.
  schale.glanz = 0; A.x = A.ziel = B.platz; B.x = B.ziel = A.platz; A.blickt = B.blickt = -1; f.kamera = figur.x = 34; f.zoom = f.nah = 1.3;
  h.schrift("23:40 · Zugabe"); h.schwarz.classList.add("weg"); yield h.pause(1.5);
  B.ziel = schale.x + 4.6; f.kamera = 45; f.zoom = 1.75; yield h.da(B); B.blickt = -1;
  yield* schuetten(f, h, B);
  B.ziel = 55; yield h.pause(.5);
  yield* h.dunkel();
  // Alle trinken davon, auch die beiden
  schale.glanz = .25;
  const reihe = [rest[3], rest[2], A, B, rest[0], rest[1]], platz = [22, 28.5, 35.5, 51.5, 58.5, 65], glaeser = reihe.map(() => ({ voll: .85, kipp: 0, farbe: punschFarbe(2) }));
  reihe.forEach((p, i) => { p.x = p.ziel = platz[i]; p.blickt = i < 3 ? 1 : -1; schlussHalten(p, "haelt", dingGlas(glaeser[i])); });
  f.kamera = figur.x = 43.5; f.zoom = f.nah = 1.25;
  h.schrift("Kurz vor Mitternacht"); h.schwarz.classList.add("weg"); yield h.pause(1.3);
  reihe.forEach((p, i) => schlussHalten(p, "hebt", dingGlas(glaeser[i]))); schlussTon("glas"); yield h.pause(1);
  yield h.ueber(1.5, (u) => glaeser.forEach((g, i) => { const v = Math.max(0, Math.min(1, u * 1.35 - i * .05)); g.kipp = Math.sin(Math.PI * Math.min(1, v * .75 + .02)); g.voll = .85 * (1 - v); }));
  reihe.forEach((p, i) => { glaeser[i].kipp = 0; schlussHalten(p, "haelt", dingGlas(glaeser[i])); });
  yield h.pause(.7);
  // Die Musik bricht ab, und einer nach dem anderen fällt um
  musik.spielt = f.musikAn = false; musikTakt();
  h.schrift("Mitternacht"); yield h.pause(.9); f.zoom = 1.1;
  reihe.forEach((p, i) => { p.faellt = f.uhr + [.9, .2, 1.5, .5, 1.9, 1.2][i]; });
  yield () => reihe.every((p) => f.uhr - p.faellt > 2.6);
  yield h.pause(1.5);
  yield* h.dunkel();
}
// Umgekehrtes Aufwachen: in die Knie, kurz sitzen, umkippen
function schlussFallen(p, uhr) {
  const t = uhr - p.faellt; if (t < 0) return;
  schlussHalten(p, null);
  p.wach = t < .7 ? wachHaltung(3.94 - t / .7 * .94, 0) : t < 1.4 ? wachHaltung(2.2, 0) : wachHaltung(t < 2.4 ? 1.09 * (1 - sanft(t - 1.4)) : -1, uhr + p.x);
}

// ----------------------------------------------------------------------
// Eine richtig: zwei Anrufe, danach die Dachterrasse
// ----------------------------------------------------------------------
// Die beiden Apparate im Bild, in Prozent: Mitte und wo die Schnur ansetzt
const TELEFON = [{ x: 30.4, schnur: [28.9, 64], steht: 37, blickt: -1 }, { x: 70.7, schnur: [69.2, 64], steht: 64, blickt: 1 }];
function filmTelefon(a, b, frei, fest, danach) {
  const leute = [frei, fest].map((f, i) => Object.assign(filmPerson(f, TELEFON[i].steht, TELEFON[i].blickt), { nr: i, satzBild: schlussSatz(f, "stehen") }));
  // Wer abgehoben hat, dessen Hörer hängt nicht mehr am Apparat
  const wand = schlussDing(0, (raum) => { const q = bildHolen("bilder/telefone-ab.jpg"), f = bereich(raum); if (q.naturalWidth) leute.forEach((p, i) => { if (p.ruft) stift.drawImage(q, q.naturalWidth / 2 * i, 0, q.naturalWidth / 2, q.naturalHeight, f.x + f.b / 2 * i, f.y, f.b / 2, f.h); }); });
  const schnur = schlussDing(0, (raum) => leute.forEach((p, i) => { if (p.ruft) schnurMalen(raum, p, TELEFON[i].schnur); }));
  filmAn({ raum: 0, leute: [wand, ...leute, schnur], frei: leute[0], fest: leute[1], weg: fest === a ? b : a, zweite: fest === a, kulisse: KULISSE.telefon, gross: 1.6, kamera: 50.5, nah: 1, zoom: 1.02,
    bilder: ["bilder/telefone.jpg", "bilder/telefone-ab.jpg", SCHLUSS_NACHT].concat(schlussBilder([frei, fest], ["ruft"]), schlussBilder([a, b], ["haelt", "hebt"])), ablauf: filmAblaufTelefon, fertig: danach || (() => {}) });
}
function schnurMalen(raum, p, von) {
  const s = FIGUREN[p.figur], f = bereich(raum), k = f.h * FIGURHOEHE / 100 * s.groesse * (film && film.gross || 1) / 640, c = stift;
  const x0 = f.x + f.b * von[0] / 100, y0 = f.y + f.h * von[1] / 100, x1 = f.x + f.b * p.x / 100 + (p.blickt > 0 ? -1 : 1) * (104 - s.anker * 378) * k, y1 = f.y + f.h * raum.boden / 100 + (394 - 640) * k, w = Math.sin(schlussUhr() * 1.6) * f.h * .004;
  c.save(); c.lineCap = "round"; c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + w, y0 + f.h * .13, x1 - (x1 - x0) * .25 + w, y1 + f.h * .16, x1, y1);
  c.strokeStyle = "#120d0a"; c.lineWidth = f.h * .009; c.stroke(); c.setLineDash([f.h * .004, f.h * .005]); c.strokeStyle = "#7a5a35"; c.lineWidth = f.h * .004; c.stroke(); c.restore();
}
function* anrufen(f, h, p, text) {
  p.satzBild = schlussSatz(p.figur, "ruft"); p.ruft = true; schlussTon("abheben"); yield h.pause(.5);
  schlussTon("waehlen"); yield h.pause(1.3);
  yield* h.sagt(p, text, .4);
}
function* filmAblaufTelefon(f) {
  const h = schlussHilfe(f);
  yield h.bereit();
  h.schrift(SPAETER); h.schwarz.classList.add("weg"); yield h.pause(1.8);
  f.kamera = 35; f.zoom = 1.25;
  yield* anrufen(f, h, f.frei, SCHLUSS_TEXT.unschuldig[f.frei.figur]);
  f.kamera = 66; yield h.pause(.9);
  yield* anrufen(f, h, f.fest, SCHLUSS_TEXT.schuldig[f.fest.figur]);
  yield* schlussRueckblick(f, h, f.fest.figur, !f.zweite);
  // Schnitt aufs Dach: Dort steht, wer davongekommen ist
  const p = Object.assign(filmPerson(f.weg, 74, 1), { hinten: 6.5 }), g = { voll: .7, kipp: 0, farbe: WASSER };
  schlussHalten(p, "haelt", dingGlas(g));
  const dach = dachterrasse([p], 74, 1.25);
  yield* h.dunkel(dach); schlussTon("nacht");
  h.schrift(SPAETER); yield h.pause(2);
  yield* schlussRueckblick(f, h, f.weg, f.zweite);
  yield* h.blitz(Object.assign(dach, { nah: 1.4, zoom: 1.45 }));
  yield h.pause(.3); yield* h.sagt(p, SCHLUSS_TEXT.allein[f.weg]);
  schlussHalten(p, "hebt", dingGlas(g)); yield h.ueber(1.4, (u) => trinken(g, u)); g.kipp = 0; schlussHalten(p, "haelt", dingGlas(g));
  f.zoom = 1.15; schlussTon("nacht"); yield h.pause(1.6);
  yield* h.dunkel();
}
const SPAETER = "Später am Abend";
const WASSER = "rgba(190,226,248,.75)";
const trinken = (g, u) => { g.kipp = Math.sin(Math.PI * Math.min(1, u * .85)); g.voll = .7 * (1 - u * .8); };
const dachterrasse = (leute, kamera, zoom) => ({ raum: RAEUME.findIndex((r) => r.name === "Dachterrasse"), leute, kamera, zoom, nah: zoom, licht: lichtNacht, himmel: schlussHimmel });

// ----------------------------------------------------------------------
// Keine richtig: die Zelle, dann das Anstossen auf der Dachterrasse
// ----------------------------------------------------------------------
function filmAnstossen(paar, frei, danach) {
  const [A, B] = paar.map((f, i) => Object.assign(filmPerson(f, i ? 56 : 78, 1), { hinten: 6.5 })), zelle = frei.length > 1;
  // Wer anfängt, geht auf und ab, wer antwortet, sitzt auf der Pritsche. Die Plätze liegen so, dass kein Stab vor einem Gesicht steht.
  const Z = zelle ? [Object.assign(filmPerson(frei[0], 44.9, 1), { satzBild: schlussSatz(frei[0], "ernst") }), Object.assign(filmPerson(frei[1], 20.4, 1), { sitzt: true, hinten: 26, wach: { dreh: -3, steht: 0 } })] : [], dach = dachterrasse([A, B], 74, 1.12);
  filmAn(Object.assign({ A, B, Z, dach, bilder: schlussBilder(paar.concat(frei), ["haelt", "hebt"]).concat(schlussBilder(frei, ["beine", "sitzt", "schlaeft", "ernst", "klagt"]), SCHLUSS_NACHT, KULISSE.zelle.bild, KULISSE.zelle.vordergrundbild), ablauf: filmAblaufAnstossen, fertig: danach || (() => {}) },
    zelle ? { raum: 0, leute: Z, kulisse: KULISSE.zelle, gross: 1.35, kamera: 42, nah: 1, zoom: 1.04 } : dach));
}
function* filmAblaufAnstossen(f) {
  const h = schlussHilfe(f), { A, B, Z } = f, ga = { voll: .7, farbe: WASSER }, gb = { voll: .7, farbe: WASSER };
  yield h.bereit();
  if (Z.length) {
    h.schrift(SPAETER); h.schwarz.classList.add("weg"); yield h.pause(1.8);
    const [geht, sitzt] = Z;
    geht.ziel = 58; yield h.da(geht); schlussTon("gitter"); yield h.pause(.5);
    geht.ziel = 44.9; f.kamera = 34; f.zoom = 1.08; yield h.da(geht); yield h.pause(.3);
    geht.satzBild = schlussSatz(geht.figur, "klagt"); yield* h.sagt(geht, SCHLUSS_TEXT.zelle[geht.figur][0]); geht.satzBild = schlussSatz(geht.figur, "ernst");
    schlussTon("pritsche"); yield h.pause(.4);
    yield* h.sagt(sitzt, SCHLUSS_TEXT.zelle[sitzt.figur][1]);
    geht.ziel = 51.5; yield h.pause(1.1); yield* h.dunkel(f.dach);
  }
  h.schrift(SPAETER); h.schwarz.classList.add("weg"); schlussTon("nacht");
  schlussHalten(A, "haelt", dingGlas(ga));
  yield h.pause(1.2);
  B.ziel = 70; yield h.da(B); A.blickt = -1; schlussHalten(B, "haelt", dingGlas(gb)); f.zoom = 1.4; yield h.pause(.5);
  // Ein unverfängliches Gespräch. Keiner weiss, dass der andere auch beteiligt war.
  yield* h.sagt(B, SCHLUSS_TEXT.terrasse[B.figur][0]);
  yield* h.sagt(A, SCHLUSS_TEXT.terrasse[A.figur][1]);
  schlussHalten(A, "hebt", dingGlas(ga)); schlussHalten(B, "hebt", dingGlas(gb)); yield h.pause(.5);
  yield* schlussRueckblick(f, h, A.figur, false);
  yield* schlussRueckblick(f, h, B.figur, true);
  yield* h.blitz(Object.assign(f.dach, { nah: 1.45, zoom: 1.45 }));
  A.ziel = 77.2; B.ziel = 70.8; yield h.da(A, B); A.blickt = -1; B.blickt = 1; f.kling = f.uhr; schlussTon("glas");
  yield h.pause(1.1);
  yield h.ueber(1.5, (u) => [ga, gb].forEach((g) => trinken(g, u)));
  ga.kipp = gb.kipp = 0; schlussHalten(A, "haelt", dingGlas(ga)); schlussHalten(B, "haelt", dingGlas(gb));
  f.zoom = 1.15; yield h.pause(1.8);
  yield* h.dunkel();
}
// Der kleine Stern, wenn die Gläser sich berühren
function klingMalen(raum) {
  const t = film.uhr - film.kling; if (!(t >= 0 && t < .7)) return;
  const f = bereich(raum), h = f.h * FIGURHOEHE / 100, x = f.x + f.b * (film.A.x + film.B.x) / 200, y = f.y + f.h * (raum.boden - film.A.hinten) / 100 - h * .52, r = h * .2 * sanft(t / .3), c = stift;
  c.save(); c.globalAlpha = 1 - t / .7; c.strokeStyle = "#fff6cf"; c.lineWidth = h * .014; c.lineCap = "round";
  for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, q = i % 2 ? .7 : 1; c.beginPath(); c.moveTo(x + Math.cos(w) * r * .4, y + Math.sin(w) * r * .4); c.lineTo(x + Math.cos(w) * r * q, y + Math.sin(w) * r * q); c.stroke(); } c.restore();
}
