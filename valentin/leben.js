// ======================================================================
// Was sich in den Räumen bewegt
//
//    Die Raumbilder bleiben, wie sie sind. Darüber liegen nur kleine
//    durchsichtige Ebenen: Licht, das atmet, Flammen, Dampf, Blätter.
//    Nichts davon ist ein Hinweis, es läuft immer gleich, egal was
//    jemand gelöst hat. Klickbar ist davon nichts.
//
//    Gerechnet wird nur für Räume, die gross im Bild sind. In der Übersicht,
//    im ruhigen Modus, bei reduzierter Bewegung im System und wenn man es
//    in den Einstellungen ausschaltet, steht alles still.
//
//    Alle Angaben in Prozent des Raumbilds, r und h in Prozent der Höhe.
// ======================================================================
"use strict";
const LEBEN = {
  "Salon": { licht: [[26.2, 24, 34, .3], [58.6, 24, 34, .3], [84, 24, 34, .3], [59.3, 46, 17, .24], [91.4, 46, 17, .24]],
    birne: [[31.1, 25.5], [34.2, 28.5], [37.8, 30], [42.1, 29], [45.9, 25]] },
  "Spielzimmer": { licht: [[29.7, 55, 20, .2], [3.9, 73, 13, .3], [13.6, 56, 13, .16], [97, 65, 20, .3]], feuer: [71.2, 78, 4.6, 12], schirm: [[86.6, 47.5], [95.3, 48.8], [94, 67], [85.9, 63.5]] },
  "Schlafzimmer": { licht: [[51.6, 11, 40, .24]], flamme: [[46.6, 8.3, 4.6], [49.35, 7.5, 4.8], [53.7, 7.5, 4.8], [56.4, 8.3, 4.6], [47.6, 11.4, 3.2], [54.3, 11.4, 3.2]] },
  "Rotes Zimmer": { licht: [[57.8, 15, 30, .24]], flamme: [[53.7, 14.9, 3], [56, 12.6, 3], [59.9, 12.6, 3], [62, 15.1, 3]] },
  "Küche": { licht: [[88, 26, 20, .24]], flamme: [[87.4, 26.5, 2.6], [88.55, 25, 3]] },
  "Sauna": { dampf: [50, 78, 11, 1] },
  "Bambusbad": { dampf: [72, 72, 17, .55], wasser: [62.5, 72, 20, 2.4] },
  "Garten": { laub: [25, 12, 40, 34], licht: [[21.9, 48, 13, .2]], schatten: true }
};
const lebenRuhe = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)");
const lebenAn = () => !RUHIG && !(lebenRuhe && lebenRuhe.matches) && (typeof musikWahl === "undefined" || musikWahl.bewegt !== false);
// Unruhe wie bei einer Kerze: mehrere langsame Wellen, die sich nie genau wiederholen. 0 bis 1
const lebenZittern = (t, k) => .5 + .2 * Math.sin(t * 2.1 + k * 5) + .17 * Math.sin(t * 5.3 + k * 9) + .13 * Math.sin(t * 9.7 + k * 3);
let lebenLaub = null;

function raumLeben(raum) {
  const l = LEBEN[raum.name];
  if (!l || weite > .25 || !lebenAn()) return;
  const f = bereich(raum), t = performance.now() / 1000, X = (x) => f.x + f.b * x / 100, Y = (y) => f.y + f.h * y / 100, H = f.h / 100;
  stift.save();
  if (l.laub) laubMalen(raum, l.laub, f, t);
  stift.globalCompositeOperation = "lighter";
  const schein = (x, y, r, a, farbe) => {
    const g = stift.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(" + farbe + "," + a.toFixed(3) + ")"); g.addColorStop(.35, "rgba(" + farbe + "," + (a * .38).toFixed(3) + ")"); g.addColorStop(1, "rgba(" + farbe + ",0)");
    stift.fillStyle = g; stift.fillRect(x - r, y - r, r * 2, r * 2);
  };
  (l.licht || []).forEach(([x, y, r, a], i) => schein(X(x), Y(y), r * H, a * (.25 + .75 * lebenZittern(t * .8, i + 1)), "255,176,92"));
  (l.birne || []).forEach(([x, y], i) => schein(X(x), Y(y), 7 * H, .34 * lebenZittern(t * .6, i + 4), "255,196,110"));
  (l.flamme || []).forEach(([x, y, h], i) => {
    const z = lebenZittern(t * 1.5, i), neig = Math.sin(t * 2.3 + i * 4) * .16;
    schein(X(x), Y(y), h * 1.6 * H, .2 + .3 * z, "255,170,70");
    flamme(X(x), Y(y) + h * .55 * H, h * (.95 + .4 * z) * H, h * .3 * H, neig * h * H, .75);
  });
  if (l.feuer) {
    const [x, y, b, h] = l.feuer, w = f.b * b / 100;
    schein(X(x), Y(y) - 3 * H, 30 * H, .2 + .16 * lebenZittern(t, 1), "255,120,40");
    stift.save(); stift.beginPath(); stift.rect(X(x) - w / 2, Y(y) - 14 * H, w, 14.4 * H); stift.clip();
    schein(X(x), Y(y), 11 * H, .75, "255,84,20");
    for (let i = 0; i < 9; i++) {
      const u = (i + .5) / 9 - .5, z = lebenZittern(t * 1.7, i * 1.7), gross = 1 - Math.abs(u) * 1.15;
      flamme(X(x) + u * w * .86, Y(y) + .4 * H, h * gross * (.45 + .8 * z) * H, w * .1, Math.sin(t * 2.7 + i * 2) * 1.3 * H, .55);
    }
    for (let i = 0; i < 6; i++) {                       // Funken
      const p = (t * .45 + i / 6 + i * .13) % 1;
      stift.fillStyle = "rgba(255,190,90," + (.9 * (1 - p)).toFixed(2) + ")";
      stift.fillRect(X(x) + Math.sin(i * 7 + p * 5) * w * .3, Y(y) - p * 13 * H, .32 * H, .32 * H);
    }
    stift.restore();
  }
  if (l.schirm) {
    stift.save(); stift.beginPath(); l.schirm.forEach(([x, y], i) => (i ? stift.lineTo(X(x), Y(y)) : stift.moveTo(X(x), Y(y)))); stift.closePath(); stift.clip();
    for (let i = 0; i < 4; i++) schein(X(90.6 + 5 * Math.sin(t * .5 + i * 2.1)), Y(57 + 9 * Math.cos(t * .37 + i * 1.7)), 13 * H, .26, i % 2 ? "120,220,255" : "210,120,255");
    stift.restore();
  }
  if (l.dampf) {
    const [x, y, breit, stark] = l.dampf;
    for (let i = 0; i < 9; i++) {
      const p = (t * .075 + i / 9) % 1, auf = Math.sin(Math.PI * Math.min(1, p * 1.05));
      schein(X(x) + (Math.sin(i * 4.1) * breit * .42 + Math.sin(t * .5 + i * 2) * 2.2 * p) * f.b / 100, Y(y) - p * 46 * H, (8 + 15 * p) * H, .15 * auf * stark, "226,222,214");
    }
  }
  if (l.wasser) {
    const [x, y, breit, h] = l.wasser;
    stift.save(); stift.beginPath(); stift.ellipse(X(x + breit / 2), Y(y + h / 2), f.b * breit / 200, h * H * .6, 0, 0, 7); stift.clip();
    for (let i = 0; i < 6; i++) {
      const p = (i / 6 + t * .03) % 1;
      stift.fillStyle = "rgba(190,215,235," + (.2 * Math.sin(Math.PI * p) * lebenZittern(t, i)).toFixed(3) + ")";
      stift.beginPath(); stift.ellipse(X(x + breit * p), Y(y + h * (.3 + .4 * (i % 2))), 5 * H, .28 * H, 0, 0, 7); stift.fill();
    }
    stift.restore();
  }
  if (l.schatten) {                                     // Sonnenflecken, die mit den Ästen wandern
    for (let i = 0; i < 7; i++) schein(X(24 + i * 9.4 + Math.sin(t * .45 + i) * .6), Y(84 + Math.sin(i * 3) * 4), 6.5 * H, .1 + .1 * lebenZittern(t * .5, i), "255,236,150");
  }
  stift.restore();
}

function flamme(x, y, h, b, neig, a) {
  const g = stift.createLinearGradient(x, y, x, y - h);
  g.addColorStop(0, "rgba(255,110,24," + a * .5 + ")"); g.addColorStop(.35, "rgba(255,176,60," + a + ")"); g.addColorStop(1, "rgba(255,214,120,0)");
  stift.fillStyle = g;
  stift.beginPath(); stift.moveTo(x, y);
  stift.bezierCurveTo(x - b * 1.3, y - h * .22, x - b * .5 + neig * .4, y - h * .6, x + neig, y - h);
  stift.bezierCurveTo(x + b * .6 + neig * .4, y - h * .55, x + b * 1.3, y - h * .22, x, y);
  stift.fill();
}

// Die Baumkrone wiegt sich: ein weich ausgeschnittenes Stück des Bildes,
// in Streifen leicht verschoben. Zum Stamm hin wird es ruhig.
function laubMalen(raum, [x, y, b, h], f, t) {
  const bild = bildHolen(raum.bild);
  if (!bild.complete || !bild.naturalWidth) return;
  const w = Math.round(f.b * b / 100), hh = Math.round(f.h * h / 100);
  if (!lebenLaub) lebenLaub = document.createElement("canvas");
  if (lebenLaub.width !== w || lebenLaub.height !== hh) { lebenLaub.width = w; lebenLaub.height = hh; }
  const c = lebenLaub.getContext("2d"), n = 26, sx = bild.naturalWidth / 100, sy = bild.naturalHeight / 100;
  c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, w, hh);
  for (let i = 0; i < n; i++) {
    const u = i / n, weg = (Math.sin(t * .9 + u * 3.2) + .5 * Math.sin(t * 1.7 + u * 6)) * f.h * .0034;
    c.drawImage(bild, x * sx, (y + h * u) * sy, b * sx, h / n * sy, weg, Math.floor(hh * u), w, Math.ceil(hh / n) + 1);
  }
  c.globalCompositeOperation = "destination-in";
  c.save(); c.translate(w / 2, hh * .42); c.scale(w / 2, hh * .58);
  const g = c.createRadialGradient(0, 0, .55, 0, 0, 1); g.addColorStop(0, "#000"); g.addColorStop(1, "transparent");
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  stift.drawImage(lebenLaub, f.x + f.b * x / 100, f.y + f.h * y / 100);
}
