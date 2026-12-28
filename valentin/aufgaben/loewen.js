"use strict";
// Die Rohre hinter den beiden Löwen, gemeinsam für loewen.html (linker
// Löwe im Schlafzimmer) und loewen2.html (rechter Löwe).
// Ein Rohrnetz aus 8 x 5 Feldern. Die linke Hälfte dreht Blau, die rechte
// Gelb.
//   art 0  Ein Wasser, beide Löwen.
//   art 1  Zwei Wasser. Der linke Löwe will kaltes, der rechte heisses,
//            und die Zuleitungen sitzen verkehrt herum. Die Wege müssen
//            sich kreuzen. Das geht nur über die Brücken, dort laufen
//            beide Leitungen übereinander, ohne sich zu mischen.
// Ein Feld ist eine Liste von Strängen, jeder Strang eine Maske aus
// Richtungen. Nur Brücken haben zwei Stränge.
const BR = 8, HO = 5, FELD = 74, X0 = 204, Y0 = 112, REIHE = 2;
const OBEN = 1, RECHTS = 2, UNTEN = 4, LINKS = 8, KALT = 1, HEISS = 2;
const NACH = [[OBEN, 0, -1, UNTEN], [RECHTS, 1, 0, LINKS], [UNTEN, 0, 1, OBEN], [LINKS, -1, 0, RECHTS]];
const QUELLEN = [[[3, KALT]], [[5, KALT], [2, HEISS]]], WILL = [[KALT, KALT], [KALT, HEISS]];
const FARBE = ["#7a6238", "#4fa3d1", "#d9603c", "#9a62b8"], HELL = ["rgba(255,230,170,.25)", "rgba(200,235,255,.6)", "rgba(255,215,180,.6)", "rgba(235,205,250,.6)"];
const drehe = (m, n) => { for (let i = 0; i < n % 4; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
const drin = (x, y) => x >= 0 && x < BR && y >= 0 && y < HO, halb = (i) => (i % BR < BR / 2 ? 0 : 1);

function netzEins() {
  for (;;) {
    const q = 3, f = Array(BR * HO).fill(0), von = Array(BR * HO).fill(-2), stapel = [q]; von[q] = -1;
    while (stapel.length) {
      const i = stapel[stapel.length - 1], x = i % BR, y = (i / BR) | 0;
      const frei = NACH.filter(([, dx, dy]) => drin(x + dx, y + dy) && von[i + dx + dy * BR] === -2);
      if (!frei.length) { stapel.pop(); continue; }
      const [a, dx, dy, b] = eine(frei), j = i + dx + dy * BR; f[i] |= a; f[j] |= b; von[j] = i; stapel.push(j);
    }
    const weg = (z) => { const w = []; for (; z >= 0; z = von[z]) w.push(halb(z)); return w; };
    if (weg(REIHE * BR).filter((s) => s === 1).length < 3 || weg(REIHE * BR + BR - 1).filter((s) => s === 0).length < 3) continue;
    f[q] |= OBEN; f[REIHE * BR] |= LINKS; f[REIHE * BR + BR - 1] |= RECHTS; return f.map((m) => [m]);
  }
}
const eine = (l) => l[A.zufall(l.length)];
// Ein zufälliger Weg von oben zum Ausgang. Belegte Felder darf er nur
// gerade überqueren, und nur dort, wo der andere Weg quer dazu läuft.
function wegSuchen(spalte, zielX, aus, belegt) {
  let x = spalte, y = 0, her = OBEN; const w = {};
  for (let n = 0; n < 26; n++) {
    const i = y * BR + x; if (w[i]) return null;
    const quer = belegt[i], gegen = { [OBEN]: UNTEN, [UNTEN]: OBEN, [LINKS]: RECHTS, [RECHTS]: LINKS }[her];
    if (quer && (quer !== (her & (OBEN | UNTEN) ? LINKS | RECHTS : OBEN | UNTEN))) return null;
    if (x === zielX && y === REIHE && !quer && her !== aus) { w[i] = her | aus; return Object.keys(w).length > 7 ? w : null; }
    const l = NACH.filter(([a, dx, dy]) => a !== her && drin(x + dx, y + dy) && (!quer || a === gegen)); if (!l.length) return null;
    const [a, dx, dy, b] = eine(l); w[i] = her | a; x += dx; y += dy; her = b;
  }
  return null;
}
function netzZwei() {
  for (;;) {
    let a = null, b = null; while (!a) a = wegSuchen(5, 0, LINKS, {});
    for (let n = 0; n < 300 && !b; n++) b = wegSuchen(2, BR - 1, RECHTS, a); if (!b) continue;
    const ka = Object.keys(a), kb = Object.keys(b); if (kb.filter((i) => a[i]).length > 3) continue;
    if (ka.filter((i) => halb(i) === 1).length < 3 || kb.filter((i) => halb(i) === 0).length < 3) continue;
    return Array.from({ length: BR * HO }, (_, i) => a[i] && b[i] ? [OBEN | UNTEN, LINKS | RECHTS] : a[i] ? [a[i]] : b[i] ? [b[i]] : Math.random() < .12 ? [OBEN | UNTEN, LINKS | RECHTS] : [eine([5, 10, 3, 6, 12, 9, 7, 14])]);
  }
}
function fluss(s) {
  const m = s.f.map((l, i) => l.map((v) => drehe(v, s.r[i]))), da = m.map((l) => l.map(() => 0));
  QUELLEN[s.art].forEach(([sp, farbe]) => {
    const k = m[sp].findIndex((v) => v & OBEN); if (k < 0) return; const l = [[sp, k]]; da[sp][k] |= farbe;
    while (l.length) {
      const [i, k] = l.pop(), x = i % BR, y = (i / BR) | 0;
      NACH.forEach(([a, dx, dy, b]) => { if (!(m[i][k] & a) || !drin(x + dx, y + dy)) return; const j = i + dx + dy * BR, n = m[j].findIndex((v) => v & b); if (n >= 0 && !(da[j][n] & farbe)) { da[j][n] |= farbe; l.push([j, n]); } });
    }
  });
  const aus = (i, a) => { const k = m[i].findIndex((v) => v & a); return k < 0 ? 0 : da[i][k]; }, l = aus(REIHE * BR, LINKS), r = aus(REIHE * BR + BR - 1, RECHTS);
  return { da, l, r, gut: l === WILL[s.art][0] && r === WILL[s.art][1] };
}
function netz(nr) { let s; do { const f = nr ? netzZwei() : netzEins(); s = { f, r: f.map(() => A.zufall(4)), art: nr, voll: 0 }; } while (fluss(s).l || fluss(s).r); return s; }
const WAS = ["trocken", "kalt", "heiss", "lauwarm"];
let winkel = [], welche = "";
// d bringt id, titel, geschafft, art und den ersten Absatz der Starttafel mit
const loewenSpiel = (d) => ({
  chatImmer: true, bild: ["schlafzimmer.jpg", 18, 15, 72, 80], ...d,
  text: (s) => "<p>" + d.was + "</p><p>" +
    (A.allein ? "Du drehst beide Hälften." : "Dir gehört die " + (s ? '<b class="warm">rechte</b>' : '<b class="blau">linke</b>') + " Hälfte, " + A.sicher(A.er) + " die andere. Dein Löwe hängt an Rohren, die du nicht drehen kannst. Redet miteinander.") + "</p>",
  neu: () => netz(d.art), anfang() { winkel = []; },
  schritt(s, dt) {
    if (!fluss(s).gut) return; s.voll += dt; if (s.voll > 2) s.fertig = "gut";
  },
  tu(s, wer, z) { if (s.voll || !(z.i >= 0 && z.i < BR * HO)) return; if (A.allein || halb(z.i) === wer) s.r[z.i]++; },
  druck(x, y) {
    const sx = Math.floor((x - X0) / FELD), sy = Math.floor((y - Y0) / FELD); if (!drin(sx, sy)) return;
    if (!A.darf(sx < BR / 2 ? 0 : 1)) { A.ton(110, .12, "square", .04); return; } A.tu({ i: sy * BR + sx }); A.ton(300, .07, "triangle", .08);
  },
  kopf(s) { const n = fluss(s); return "Linker Löwe <b>" + WAS[n.l] + "</b> · rechter Löwe <b>" + WAS[n.r] + "</b>"; },
  malen(c, s, t) {
    const n = fluss(s), wand = A.lade("../bilder/schlafzimmer.jpg"), w = WILL[s.art];
    [n.l, n.r].forEach((v, i) => A.wenn("l" + i, v, (x) => x && (x === w[i] ? A.ton(500, .5, "sine", .12, 900) : A.ton(240, .6, "sawtooth", .06, 90)))); 
    [[18, n.l], [832, n.r]].forEach(([x, an], i) => {
      if (wand) { c.save(); c.beginPath(); c.roundRect(x, 176, 150, 251, [70, 70, 24, 24]); c.clip(); c.drawImage(wand, 300 + i * 976, 221, 130, 218, x, 176, 150, 251); c.restore(); }
      c.beginPath(); c.roundRect(x, 176, 150, 251, [70, 70, 24, 24]); c.strokeStyle = FARBE[an] === FARBE[0] ? "#8a6a30" : FARBE[an]; c.lineWidth = 3; c.stroke();
      if (an) for (let k = 0; k < 3; k++) A.strich([[x + 65 + k * 10, 282], [x + 65 + k * 10 + Math.sin(t * 9 + k) * 2, 372]], FARBE[an], 7);
      const ja = an === w[i]; A.text(ja ? "zufrieden" : an ? (an === 3 ? "Igitt, lauwarm!" : i ? "Zu kalt!" : "Zu heiss!") : s.art ? (i ? "will heisses" : "will kaltes") : "hat Durst", x + 75, 156, 17, ja ? "#8fd49a" : an ? "#ef9a86" : s.art ? FARBE[w[i]] : "#cdbb8a", "center", true);
    });
    const rohr = (ps, v) => { A.strich(ps, "#15130f", 26); A.strich(ps, FARBE[v], 18); A.strich(ps, HELL[v], 4); };
    QUELLEN[s.art].forEach(([sp, f]) => { const x = X0 + (sp + .5) * FELD; rohr([[x, 72], [x, Y0]], f); A.kasten(x - 48, 42, 96, 32, 8, f === KALT ? "#2b4a5c" : "#5c2b1f", FARBE[f]); A.text(s.art ? (f === KALT ? "kalt" : "heiss") : "Wasser", x, 59, 16, "#fff"); });
    rohr([[X0 - 40, Y0 + 2.5 * FELD], [X0, Y0 + 2.5 * FELD]], n.l); rohr([[X0 + BR * FELD, Y0 + 2.5 * FELD], [X0 + BR * FELD + 40, Y0 + 2.5 * FELD]], n.r);
    s.f.forEach((l, i) => {
      const x = i % BR, y = (i / BR) | 0, mein = A.darf(halb(i)), px = X0 + x * FELD, py = Y0 + y * FELD, ueber = mein && A.maus && A.maus[0] > px && A.maus[0] < px + FELD && A.maus[1] > py && A.maus[1] < py + FELD;
      A.kasten(px + 2, py + 2, FELD - 4, FELD - 4, 7, halb(i) ? (ueber ? "#4d3e20" : "#2a2214") : (ueber ? "#2a4252" : "#17242d"), halb(i) ? "#554521" : "#2e4a5b", 1);
      if (winkel[i] === undefined || A.RUHIG) winkel[i] = s.r[i]; winkel[i] += (s.r[i] - winkel[i]) * .3;
      c.save(); c.beginPath(); c.rect(px, py, FELD, FELD); c.clip(); c.translate(px + FELD / 2, py + FELD / 2); c.rotate(winkel[i] * Math.PI / 2);
      l.forEach((v, k) => { const an = n.da[i][k]; if (l.length > 1 && k) A.kasten(-FELD / 2, -17, FELD, 34, 0, "rgba(0,0,0,.45)"); [["#15130f", 26], [FARBE[an], 18], [HELL[an], 4]].forEach(([f, d]) => NACH.forEach(([a, dx, dy]) => { if (v & a) A.strich([[0, 0], [dx * FELD / 2, dy * FELD / 2]], f, d); })); if (l.length < 2) A.kreis(0, 0, 13, FARBE[an], "#15130f", 2); });
      c.restore();
    });
    A.text(A.allein ? "Blau" : A.seite === 0 ? "deine Hälfte" : A.er, X0 + 2 * FELD, Y0 + HO * FELD + 22, 16, A.FARBE[0]); A.text(A.allein ? "Gelb" : A.seite === 1 ? "deine Hälfte" : A.er, X0 + 6 * FELD, Y0 + HO * FELD + 22, 16, A.FARBE[1]);
  }
});
