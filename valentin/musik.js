// ======================================================================
// Die Musik im Haus und die Einstellungen
//
//    Läuft beim Herumlaufen und in allen Fenstern des Hauses. In ruhigen
//    Rätseln ist sie leiser. Wo es eigene Musik gibt, wo man hinhören muss
//    oder wo die Zeit drängt, blendet sie aus und setzt nachher dort fort,
//    wo sie war. Im ruhigen Modus ist sie aus.
//
//    Zwei Abspieler lösen sich ab: Am Ende des Stücks beginnt der andere
//    leise von vorn, so hört man keine Naht.
// ======================================================================
"use strict";
const MUSIK_DATEI = "ton/morgen-danach.mp3", MUSIK_FACH = "valentin_musik";
const MUSIK_BLENDE = 5;                  // Sekunden, in denen Ende und Anfang ineinander übergehen
const MUSIK_RAETSEL = 0.55;              // Anteil in ruhigen Rätseln
const MUSIK_STILL = ["toilette", "tv", "duft", "sauna", "angeln", "kochen", "malen", "truhe", "kissen", "pfau", "funk"];
let musikWahl = { an: true, laut: 40, schritte: 100, raetsel: 100, bewegt: true };
try { musikWahl = Object.assign(musikWahl, JSON.parse(localStorage.getItem(MUSIK_FACH) || "{}")); } catch (e) {}
let musik = null;                        // { k, summe, spieler: [{ ton, g }], jetzt }

function musikZiel() {
  if (!musikWahl.an || RUHIG || ADMIN || document.visibilityState === "hidden") return 0;
  if (typeof abspannOffen !== "undefined" && abspannOffen) return 0;      // da läuft das Lied einzeln
  if (film && film.kulisse || film && film.himmel || film && film.musikAn === false) return 0;      // Revier, Nacht und Mitternacht
  if (klavierOffen || ttOffen || automatOffen || labyrinthOffen) return 0;
  if (aufgabeOffen && MUSIK_STILL.includes(aufgabeWelche)) return 0;
  return Math.pow(musikWahl.laut / 100, 2) * (aufgabeOffen ? MUSIK_RAETSEL : 1);
}

// Browser lassen Ton erst zu, wenn man einmal geklickt oder getippt hat
function musikAn() {
  if (musik || ADMIN) return;
  try {
    const k = new (window.AudioContext || window.webkitAudioContext)(), summe = k.createGain();
    summe.gain.value = 0; summe.connect(k.destination);
    musik = { k, summe, jetzt: 0, spieler: [0, 1].map((i) => {
      const ton = new Audio(), g = k.createGain();
      ton.preload = i ? "none" : "auto"; ton.src = MUSIK_DATEI; g.gain.value = i ? 0 : 1;
      k.createMediaElementSource(ton).connect(g); g.connect(summe);
      return { ton, g };
    }) };
    musikTakt();
  } catch (e) { musik = null; }
}

function musikTakt() {
  if (!musik) return;
  const m = musik, ziel = musikZiel(), da = m.spieler[m.jetzt], t = m.k.currentTime;
  if (m.k.state === "suspended" && ziel) m.k.resume().catch(() => {});
  if (m.ziel !== ziel) {
    m.ziel = ziel;
    m.summe.gain.cancelScheduledValues(t);
    m.summe.gain.setTargetAtTime(ziel, t, ziel ? .5 : .22);
    m.stillAb = Date.now() + 1500;
  }
  if (!ziel) { if (Date.now() > m.stillAb) m.spieler.forEach((s) => { if (!s.ton.paused) { s.ton.pause(); s.warAn = true; } }); return; }
  m.spieler.forEach((s, i) => { if (s.ton.paused && (i === m.jetzt || s.warAn) && !s.ton.ended) s.ton.play().catch(() => {}); s.warAn = false; });
  if (da.ton.duration && da.ton.duration - da.ton.currentTime < MUSIK_BLENDE) {
    const neu = m.spieler[1 - m.jetzt];
    neu.ton.currentTime = 0; neu.ton.play().catch(() => {});
    [[da, 1, 0], [neu, 0, 1]].forEach(([s, von, bis]) => {
      s.g.gain.cancelScheduledValues(t);
      s.g.gain.setValueCurveAtTime(Float32Array.from({ length: 33 }, (_, i) => Math.sqrt(von + (bis - von) * i / 32)), t, MUSIK_BLENDE - .4);
    });
    m.jetzt = 1 - m.jetzt;
  }
}
setInterval(musikTakt, 250);
["pointerdown", "keydown"].forEach((art) => addEventListener(art, musikAn, true));

// ---------- Die Einstellungen ----------
function einstellungen() {
  if (notizGesperrt()) return;
  offenerPunkt = { einstellungen: true };
  Object.keys(tasten).forEach((t) => (tasten[t] = false));
  const t = document.getElementById("tafel"), regler = (k, name, min) => '<label class="regler"><span>' + name + '</span><input type="range" data-k="' + k + '" min="' + min + '" max="100" step="5"><b></b></label>';
  t.innerHTML = '<h2>Einstellungen</h2><p class="tag">Dein Gamertag <b></b> <button type="button">Ändern</button></p><div class="musik"><label><input type="checkbox"> Musik im Haus</label>' +
    regler("laut", "Musik", 5) + regler("schritte", "Schritte", 0) + regler("raetsel", "Rätsel und Stimmen", 20) +
    '<label><input type="checkbox" class="bewegt"> Licht, Feuer und Blätter bewegen sich</label></div><p class="leise"></p>';
  const an = t.querySelector("[type=checkbox]"), alle = [...t.querySelectorAll("[type=range]")], bewegt = t.querySelector(".bewegt"), sagt = t.querySelector(".leise");
  t.querySelector(".tag b").textContent = meinName();
  t.querySelector(".tag button").onclick = () => { fensterZu(); tagFragen(true); };
  an.checked = musikWahl.an; bewegt.checked = musikWahl.bewegt; alle.forEach((r) => { r.value = musikWahl[r.dataset.k]; });
  const zeigen = () => {
    alle.forEach((r) => { r.nextSibling.textContent = r.value + " %"; }); alle[0].disabled = !an.checked;
    sagt.textContent = RUHIG ? "Der ruhige Modus ist an, darum bleibt die Musik aus. Du schaltest ihn in der Figurenauswahl um (Taste F)."
      : "Am Klavier und bei Rätseln, die eigenen Ton haben oder gegen die Zeit laufen, ist die Musik von selbst still. Die Töne in Rätseln lassen sich nur leiser stellen, weil du sie manchmal zum Lösen brauchst.";
  };
  an.onchange = bewegt.onchange = t.querySelector(".musik").oninput = () => {
    musikWahl = { an: an.checked, bewegt: bewegt.checked };
    alle.forEach((r) => { musikWahl[r.dataset.k] = Number(r.value); });
    try { localStorage.setItem(MUSIK_FACH, JSON.stringify(musikWahl)); } catch (e) {}
    zeigen(); musikAn(); musikTakt();
  };
  zeigen();
  const b = document.createElement("button"); b.textContent = "Fertig"; b.onclick = fensterZu; t.appendChild(b);
  document.getElementById("fenster").classList.add("auf");
}
(function einstellungenKnopf() {
  const s = document.createElement("style"), k = document.createElement("button");
  s.textContent = `
  #einstellungen { position: absolute; left: 14px; top: 48px; z-index: 4; width: 38px; height: 38px; padding: 8px; background: rgba(16,14,11,.82); color: #c9a06a;
    border: 1px solid #332f24; border-radius: 9px; cursor: pointer; } #einstellungen:hover { color: #f0c173; border-color: #5a4a1c; } #einstellungen svg { display: block; width: 20px; height: 20px; }
  #tafel .tag b { margin: 0 10px 0 6px; font-weight: 500; color: #f0c173; } #tafel .tag button { padding: 5px 12px; font-size: 13px; }
  #tafel .musik { margin: 4px 0 14px; } #tafel .musik label { display: flex; align-items: center; gap: 10px; margin: 0 0 14px; font-size: 15px; color: #ded6c2; cursor: pointer; }
  #tafel .musik .regler span { width: 142px; }
  #tafel .musik input { accent-color: #f0c173; } #tafel .musik [type=checkbox] { width: 18px; height: 18px; } #tafel .musik [type=range] { flex: 1; min-width: 0; height: 26px; }
  #tafel .musik b { width: 48px; text-align: right; font-weight: 500; color: #f0c173; } #tafel .leise { font-size: 13px; color: #a39b8a; }`;
  document.head.appendChild(s);
  k.id = "einstellungen"; k.type = "button"; k.title = "Einstellungen"; k.setAttribute("aria-label", "Einstellungen");
  k.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/></svg>';
  k.onclick = () => { k.blur(); einstellungen(); };
  document.getElementById("buehne").appendChild(k);
})();
