// ======================================================================
// Das Chatfeld, überall gleich
//
//    Das Haus, alle Rätsel, Klavier, Tischtennis und Labyrinth benutzen
//    diese Datei. Enter öffnet das Feld, Enter schickt ab, danach gehören
//    die Tasten wieder dem Spiel. Escape bricht ab.
//
//    Abgeschickt wird ein Formular. So geht auch die Senden-Taste am
//    Handy, selbst wenn deren Tastatur keinen Tastennamen meldet.
//
//    Eine Zeichengrenze gibt es nicht. Wird ein Satz für eine Sprechblase
//    zu lang, endet er dort mit … und steht ganz im Verlauf.
// ======================================================================
"use strict";

// o.felder      Eingabefelder. Enter nimmt das erste, das zu sehen ist
// o.schicken    schickt das Feld ab und leert es
// o.loslassen   vergisst gehaltene Tasten, sonst läuft beim Tippen jemand weiter
// o.gesperrt    true, solange Enter nichts öffnen soll, zum Beispiel bei einer Tafel
// Gibt die Funktion zurück, die das Feld öffnet.
function chatFeld(o) {
  const zurueck = (feld) => { feld.blur(); window.focus(); };
  o.felder.forEach((feld) => {
    feld.removeAttribute("maxlength");
    feld.setAttribute("enterkeyhint", "send");
    feld.autocomplete = "off";
    let form = feld.form;
    if (!form) {
      form = document.createElement("form");
      form.action = "#"; form.style.display = "contents";
      feld.before(form); form.appendChild(feld);
    }
    form.addEventListener("submit", (e) => { e.preventDefault(); o.schicken(feld); zurueck(feld); });
    feld.addEventListener("focus", () => { if (o.loslassen) o.loslassen(); });
    feld.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault(); e.stopPropagation();
      feld.value = ""; zurueck(feld);
    });
  });
  const oeffnen = () => {
    const feld = o.felder.find((f) => f.offsetWidth > 0);
    if (!feld || feld.disabled || o.gesperrt && o.gesperrt()) return false;
    feld.focus();
    try { feld.setSelectionRange(feld.value.length, feld.value.length); } catch (e) {}
    return true;
  };
  // Im Abfangen (capture), damit kein Spiel und kein angeklickter Knopf Enter vorher nimmt
  addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.keyCode !== 13) return;
    const wo = document.activeElement;
    if (wo && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(wo.tagName)) return;
    if (o.gesperrt && o.gesperrt()) return;
    if (e.repeat || oeffnen()) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  return oeffnen;
}

// Ans Ende rollen. Ist die neueste Nachricht höher als die Liste, sieht man ihren Anfang.
function chatRollen(liste) {
  const l = liste.lastElementChild;
  liste.scrollTop = l && l.offsetHeight > liste.clientHeight
    ? liste.scrollTop + l.getBoundingClientRect().top - liste.getBoundingClientRect().top : liste.scrollHeight;
}

// Wie lange eine Sprechblase stehen bleibt: lange Sätze länger
const chatDauer = (t) => Math.min(20000, 5000 + Math.max(0, String(t).length - 60) * 55);

// Einen Satz für eine Zeichenfläche umbrechen, auch mitten in überlangen Wörtern
function chatZeilen(stift, text, breit, hoechstens) {
  const zeilen = [""], passt = (t) => stift.measureText(t).width <= breit;
  String(text).split(/\s+/).forEach((wort) => {
    let z = zeilen[zeilen.length - 1];
    if (passt(z ? z + " " + wort : wort)) { zeilen[zeilen.length - 1] = z ? z + " " + wort : wort; return; }
    if (z) zeilen.push("");
    for (const b of wort) {
      z = zeilen[zeilen.length - 1];
      if (z && !passt(z + b)) zeilen.push(b); else zeilen[zeilen.length - 1] = z + b;
      if (zeilen.length > hoechstens) break;
    }
  });
  if (zeilen.length <= hoechstens) return zeilen;
  const kurz = zeilen.slice(0, hoechstens);
  let l = kurz[hoechstens - 1];
  while (l && !passt(l + " …")) l = l.slice(0, -1);
  kurz[hoechstens - 1] = l + " …";
  return kurz;
}
