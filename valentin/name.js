// ======================================================================
// Der Gamertag
//
//    Über der Figur, im Chat und bei Einladungen steht, wer spielt, nicht
//    wen er spielt. Der Name gehört zur Figur in der Datenbank und gilt
//    darum auf jedem Gerät. Gefragt wird einmal, gleich nachdem man eine
//    Figur genommen hat. Ändern geht in den Einstellungen.
//    Figuren ohne Spieler heissen weiter wie die Figur.
// ======================================================================
"use strict";
const TAG_LANG = 16;
const TAG_GRUND = {
  laenge: "Bitte zwei bis " + TAG_LANG + " Zeichen.",
  zeichen: "Diese Zeichen gehen nicht: < > & \" ' ` \\",
  vergeben: "So heisst hier schon jemand.",
  figur: "Das ist der Name einer anderen Figur, das gäbe ein Durcheinander.",
  offline: "Keine Verbindung. Versuch es gleich nochmals."
};
const tagDa = () => !!(HAUS && HAUS.namen && HAUS.namen[MEINE_FIGUR]);
let tagBau = null;

function tagFragen(freiwillig) {
  if (tagBau || ADMIN) return Promise.resolve();
  if (!document.getElementById("tag-stil")) {
    const s = document.createElement("style"); s.id = "tag-stil";
    s.textContent = `
    #gamertag { position: absolute; inset: 0; z-index: 11; display: flex; overflow-y: auto; padding: 20px; background: rgba(8,7,6,.94); }
    #gamertag form { margin: auto; width: 100%; max-width: 400px; padding: 22px 24px; background: rgba(16,14,11,.98); border: 1px solid #5a4a1c; border-radius: 12px; }
    #gamertag h2 { margin: 0 0 6px; font-size: 19px; font-weight: 500; color: #f0c173; } #gamertag p { margin: 0 0 14px; font-size: 14px; line-height: 1.55; color: #ded6c2; }
    #gamertag input { display: block; width: 100%; padding: 9px 11px; background: #0c0b09; color: #ded6c2; border: 1px solid #3a352c; border-radius: 7px; font: 16px sans-serif; } #gamertag input:focus { outline: none; border-color: #f0c173; }
    #gamertag .sagt { min-height: 20px; margin: 8px 0; font-size: 13px; color: #e8907a; }
    #gamertag button { padding: 9px 18px; margin-right: 8px; background: #3a2f12; color: #f0c173; border: 1px solid #5a4a1c; border-radius: 6px; font: inherit; font-size: 15px; cursor: pointer; } #gamertag button.still { background: transparent; color: #a39b8a; border-color: #332f24; }`;
    document.head.appendChild(s);
  }
  return new Promise((fertig) => {
    const w = tagBau = document.createElement("div"), da = tagDa() ? HAUS.namen[MEINE_FIGUR] : "";
    w.id = "gamertag";
    w.innerHTML = '<form autocomplete="off"><h2>Dein Gamertag</h2><p>Er steht über deiner Figur und im Chat, damit die anderen wissen, wer spielt. Am besten der Name, unter dem man dich im Forum kennt.</p>' +
      '<input type="text" maxlength="' + TAG_LANG + '" aria-label="Gamertag" placeholder="Gamertag" spellcheck="false"><div class="sagt" role="alert"></div><button type="submit">Speichern</button></form>';
    const feld = w.querySelector("input"), sagt = w.querySelector(".sagt"), los = w.querySelector("button");
    feld.value = da;
    offenerPunkt = { gamertag: true };
    Object.keys(tasten).forEach((t) => (tasten[t] = false));
    const zu = () => {
      w.remove(); tagBau = null;
      if (offenerPunkt && offenerPunkt.gamertag) offenerPunkt = null;
      netzAnmelden(); fertig();
    };
    if (freiwillig) { const b = document.createElement("button"); b.type = "button"; b.className = "still"; b.textContent = "Abbrechen"; b.onclick = zu; w.firstChild.appendChild(b); }
    w.firstChild.onsubmit = async (e) => {
      e.preventDefault();
      if (los.disabled) return;
      const name = feld.value.trim().replace(/\s+/g, " ");
      los.disabled = true;
      const wie = await rundeRuf("valentin_name", { p_name: name });
      los.disabled = false;
      if (wie !== "ok") { sagt.textContent = TAG_GRUND[wie] || TAG_GRUND.offline; feld.select(); return; }
      if (HAUS) HAUS.namen = Object.assign({}, HAUS.namen, { [MEINE_FIGUR]: name });
      zu();
    };
    document.getElementById("buehne").appendChild(w);
    setTimeout(() => feld.focus(), 50);
  });
}
// Tippen soll die Figur nicht laufen lassen und nichts im Haus öffnen
["keydown", "keyup"].forEach((art) => addEventListener(art, (e) => {
  if (!tagBau) return;
  if (!tagBau.contains(e.target)) e.preventDefault();
  e.stopImmediatePropagation();
}, true));
