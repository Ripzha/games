// ======================================================================
// Einladungen
//
//    Wer an einem Rätsel steht, sieht alle sechs Gäste und lädt ein, wer
//    gerade frei ist. Die Einladung kommt beim anderen an, egal wo er im
//    Haus steht. Nimmt er an, wechseln beide in den Warteraum dieses
//    Rätsels (Abschnitt 12), haben einander dort schon gewählt, und die
//    Aufgabe geht auf. Losgespielt wird erst, wenn beide bereit sind.
//
//    Was jeder gerade tut, steht in der Anwesenheit im Haus:
//      tut    { a: Rätsel, m: Name }  spielt, { w: Rätsel }  sucht jemanden
//      zu     0 kein Türcode, 1 Türcode, 2 Tür offen
//      funde  welche Rätsel er schon kennt. Keine Hinweise, keine Rollen.
//
//    Gesendet wird über den Kanal des Hauses, Ereignis "einladung":
//      frage, zurueck       vom Einladenden
//      absage, vergeben, beschaeftigt, zugang      vom Eingeladenen
// ======================================================================
"use strict";
const EINL_GILT = 45000;                 // so lange steht eine Einladung offen
let einlMein = null;                     // { an, id, name, seit }  von mir
let einlDa = [];                         // { von, id, name, seit }  an mich
let einlBau = null, partnerSpielt = null;
let partnerLust = false;                 // «Für ein Rätsel verfügbar», freiwillig

const partnerImSpiel = () => klavierOffen || ttOffen || automatOffen || aufgabeOffen || labyrinthOffen;
const partnerRaetsel = (id) => id === "tischtennis" || !!FUNDE[id];
const partnerTitel = (id) => (FUNDE[id] ? FUNDE[id].name : "Die Tischtennisplatte");
const partnerPunkt = (p, id) => p.aufgabe === id || (id === "klavier" && p.klavier) || (id === "tischtennis" && p.tischtennis);
const partnerRaum = (id) => RAEUME.find((r) => (r.punkte || []).some((p) => partnerPunkt(p, id)));

function partnerStand() {
  if (partnerImSpiel()) partnerLust = false;               // hat jemanden gefunden
  return {
    lust: partnerLust, stufe: raetselStufe(),
    tut: partnerImSpiel() ? { a: partnerSpielt && partnerSpielt.id || "", m: partnerSpielt && partnerSpielt.name || "" }
      : lobbyOffen && lobbyZustand ? { w: lobbyZustand.raum } : null,
    zu: hatFund("tuer") ? 2 : hatFund("tuercode") ? 1 : 0,
    funde: Object.keys(FUNDE).filter(hatFund).join(",")
  };
}
// Darf jemand mit diesem Zugang an dieses Rätsel? Gibt den Grund zurück oder "".
function partnerZugang(id, zu, name, stufe, kennt) {
  if (!kennt && RAETSEL_AKT[id] > (stufe || 1)) return name + " holt gerade noch Akt " + (stufe || 1) + " nach und kann hier noch nicht mitspielen.";
  const r = partnerRaum(id);
  if (r && r.geheim && zu < 2) return name + " hat diesen Teil des Hauses noch nicht freigeschaltet.";
  if (id === "tuer" && zu < 1) return name + " hat den Zifferncode noch nicht.";
  return "";
}
const partnerKennt = (a, id) => String(a && a.funde || "").split(",").includes(id);
function partnerWoran(a) {
  if (!a.tut || a.tut.a === undefined) return "";
  return a.name + " spielt gerade" + (a.tut.a && partnerRaetsel(a.tut.a) && !(partnerRaum(a.tut.a) || {}).geheim ? " «" + partnerTitel(a.tut.a) + "»" : " ein Rätsel") + (a.tut.m ? " mit " + a.tut.m : "") + ".";
}

function einlSenden(art, an, id) {
  if (!netzAn || !netzKanal) return;
  try { netzKanal.send({ type: "broadcast", event: "einladung", payload: { art, an, von: netzIch, id, name: meinName() } }); } catch (e) {}
}

// ---------- Der Einladende ----------
function einladen(ziel) {
  einlZurueck();
  einlMein = { an: ziel.id, id: lobbyZustand.raum, name: ziel.name, seit: Date.now() };
  einlSenden("frage", ziel.id, einlMein.id);
}
function einlZurueck() {
  if (!einlMein) return;
  einlSenden("zurueck", einlMein.an, einlMein.id);
  einlMein = null;
}
function einlVorbei(text) {
  einlMein = null;
  if (!lobbyZustand) return;
  LOBBY_QUELLE.partnerSetzen(null);
  lobbyZustand.meldung = text;
  lobbyMalen();
}

// ---------- Der Eingeladene ----------
function einlAuf(p) {
  if (!p || p.an !== netzIch || p.von === netzIch) return;
  const name = nameSauber(p.name);
  if (p.art === "frage") {
    if (!partnerRaetsel(p.id) || !netzDarf()) return;
    if (partnerImSpiel()) { einlSenden("beschaeftigt", p.von, p.id); return; }
    if (partnerZugang(p.id, partnerStand().zu, "x", raetselStufe(), hatFund(p.id))) { einlSenden("zugang", p.von, p.id); return; }
    einlDa = einlDa.filter((e) => e.von !== p.von).concat({ von: p.von, id: p.id, name, seit: Date.now() });
    einlMalen();
    return;
  }
  if (p.art === "zurueck") { einlDa = einlDa.filter((e) => e.von !== p.von); einlMalen(); return; }
  if (!einlMein || einlMein.an !== p.von || einlMein.id !== p.id) return;
  einlVorbei(p.art === "absage" ? name + " hat die Einladung abgelehnt. Du kannst jemand anderen fragen."
    : p.art === "vergeben" ? name + " hat inzwischen eine andere Einladung angenommen. Wähle jemanden, der gerade frei ist."
    : p.art === "zugang" ? name + " kann bei diesem Rätsel noch nicht mitspielen."
    : name + " spielt gerade ein Rätsel. Frag nachher oder lade jemand anderen ein.");
}
function einlAblehnen(e) {
  einlDa = einlDa.filter((x) => x !== e);
  einlSenden("absage", e.von, e.id);
  einlMalen();
}
// Alle anderen Einladungen lösen sich auf, sobald man mit jemandem spielt
function einlAufloesen(ausser) {
  einlDa.forEach((e) => { if (e.von !== ausser) einlSenden("vergeben", e.von, e.id); });
  einlDa = [];
  einlMalen();
}
function einlAnnehmen(e) {
  einlAufloesen(e.von);
  if (lobbyOffen) lobbySchliessen();
  if (typeof notizOffen === "function" && notizOffen()) { notizDannWahl = false; notizZu(); }
  rundeZu();
  if (wahlOffen) figurWahlSchliessen();
  fensterZu();
  offenerPunkt = { eingeladen: true };
  // Kurz warten: der eigene letzte Warteraum meldet sich noch ab
  if (e.id === "klavier") klavierStarten(); else if (e.id === "tischtennis") ttStarten(); else aufgabeLobby(e.id);
  if (!lobbyZustand) return;
  lobbyZustand.angenommen = e.name;
  lobbyZustand.meinBereit = true;
  LOBBY_QUELLE.partnerSetzen(e.von);
  lobbyMalen();
  lobbyPruefen();
}

function einlMalen(auch) {
  if (!einlBau && !einlDa.length && !auch) return;
  if (!einlBau) {
    const s = document.createElement("style");
    s.textContent = `
    #einladung { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); z-index: 11; width: min(440px, 92%); box-sizing: border-box; display: none;
      padding: 14px 18px; background: rgba(20,17,12,.98); border: 1px solid #f0c173; border-radius: 12px; box-shadow: 0 10px 30px rgba(0,0,0,.6); color: #ded6c2; font-size: 15px; line-height: 1.45; }
    #einladung.auf { display: block; } #einladung p { margin: 0 0 6px; } #einladung .leise { font-size: 13px; color: #a39b8a; }
    #einladung button { padding: 8px 16px; margin: 6px 6px 0 0; background: #f0c173; color: #1a1510; border: 1px solid #ffe2a0; border-radius: 7px; font: inherit; cursor: pointer; }
    #einladung button.still { background: transparent; color: #a39b8a; border-color: #4a4335; }
    #hinweisbox { position: absolute; left: 50%; top: 12px; transform: translateX(-50%); z-index: 5; width: min(520px, 90%); box-sizing: border-box; display: none; padding: 12px 40px 12px 16px;
      background: rgba(16,14,11,.94); border: 1px solid #5a4a1c; border-radius: 10px; color: #ded6c2; font-size: 14px; line-height: 1.5; }
    #hinweisbox.auf { display: block; } #hinweisbox b { color: #f0c173; font-weight: 500; }
    #hinweisbox button { position: absolute; right: 8px; top: 8px; width: 26px; height: 26px; border: 0; background: none; color: #a39b8a; font-size: 18px; cursor: pointer; }`;
    document.head.appendChild(s);
    einlBau = document.createElement("div");
    einlBau.id = "einladung"; einlBau.role = "alert";
    document.getElementById("buehne").appendChild(einlBau);
  }
  const e = einlDa[0];
  einlBau.classList.toggle("auf", !!e);
  einlBau.innerHTML = "";
  if (!e) return;
  const r = partnerRaum(e.id), a = netzAndere[e.von];
  einlBau.innerHTML = "<p></p><p class='leise'></p>";
  einlBau.children[0].textContent = e.name + " möchte mit dir «" + partnerTitel(e.id) + "» lösen" + (r ? " (" + r.name + ")." : ".");
  einlBau.children[1].textContent = (hatFund(e.id) ? (partnerKennt(a, e.id) ? "Ihr kennt es beide schon, es gibt also keine neuen Hinweise. " : "Du kennst es schon und hilfst, die Belohnung bekommt " + e.name + ". ") : "") +
    "Wenn du annimmst, wechselt ihr direkt zum Rätsel. Dort lest ihr eure Aufgaben, los geht es erst, wenn beide bereit sind.";
  [["Annehmen", () => einlAnnehmen(e)], ["Ablehnen", () => einlAblehnen(e), true]].forEach(([t, tun, still]) => {
    const b = document.createElement("button"); b.textContent = t; if (still) b.className = "still"; b.onclick = tun; einlBau.appendChild(b);
  });
}

// ---------- Die Liste im Warteraum ----------
const fzeichen = (t) => String(t).replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]);
function partnerListe(z) {
  const meiner = LOBBY_QUELLE.meinPartner(), online = {};
  Object.keys(netzAndere).forEach((id) => { const a = netzAndere[id]; if (FIGUREN[a.figur]) online[a.figur] = Object.assign({ id }, a); });
  z.andere.forEach((a) => { if (FIGUREN[a.figur]) online[a.figur] = Object.assign({}, online[a.figur], { id: a.id, figur: a.figur, name: a.name, hier: true, will: a.partner === netzIch }); });
  let frei = 0, da = 0;
  const zeilen = Object.keys(FIGUREN).filter((f) => f !== MEINE_FIGUR).map((f) => {
    const a = online[f], rolle = FIGUREN[f].name, name = !a || a.name === rolle ? rolle : a.name + " · " + rolle;
    if (!a) return { rang: 9, html: '<li class="weg"><span>' + name + '</span><span class="stand">' + (belegt[f] ? "offline" : "wird nicht gespielt") + "</span></li>" };
    da++;
    const woran = a.hier ? "" : partnerWoran(a), zugang = partnerZugang(z.raum, a.zu || 0, a.name, a.stufe, partnerKennt(a, z.raum)), grund = woran || zugang;
    if (grund) return { rang: 5, html: '<li class="weg"><span>' + name + "<small>" + fzeichen(grund) + '</small></span><span class="stand">' + (woran ? "im Rätsel" : "gesperrt") + "</span></li>" };
    frei++;
    const wahl = meiner === a.id, lust = a.lust ? "<small style='color:#8fd49a'>möchte gerade ein Rätsel spielen</small>" : "", kennt = partnerKennt(a, z.raum) ? "<small>kennt es schon und kann dir helfen</small>" : "";
    return { rang: a.will ? 0 : a.hier ? 1 : a.lust ? 1.5 : 2, html: '<li data-id="' + a.id + '" class="waehlbar' + (wahl ? " ich" : "") + '"><span>' + name + lust + kennt +
      '</span><span class="stand ja">' + (wahl ? "eingeladen · zurückziehen" : a.will ? "will mit dir · annehmen" : a.hier ? "wartet hier · auswählen" : "frei · einladen") + "</span></li>" };
  });
  return { html: zeilen.sort((a, b) => a.rang - b.rang).map((q) => q.html).join(""), frei, da };
}

// Alle paar Hundert Millisekunden nachsehen, was sich geändert hat
let standZuletzt = "";
setInterval(() => {
  const jetzt = Date.now(), s = JSON.stringify([raumNr, partnerStand()]);
  if (netzAn && netzDarf() && !film && s !== standZuletzt) { standZuletzt = s; netzAnmelden(); }
  if (einlMein && jetzt - einlMein.seit > EINL_GILT) { einlZurueck(); einlVorbei("Die Einladung ist nicht mehr offen. Du kannst eine neue verschicken."); }
  const n = einlDa.length;
  einlDa = einlDa.filter((e) => jetzt - e.seit < EINL_GILT + 3000 && netzAndere[e.von]);
  if (einlDa.length !== n) einlMalen();
  if (lobbyOffen) lobbyMalen();
}, 700);

// ---------- Ein kleiner Hinweis unten, den man wegklickt ----------
let hinweisUhr = 0;
function hinweisZeigen(html, sekunden) {
  if (!einlBau) einlMalen(true);
  let h = document.getElementById("hinweisbox");
  if (!h) { h = document.createElement("div"); h.id = "hinweisbox"; document.getElementById("buehne").appendChild(h); }
  h.innerHTML = html + '<button title="Schliessen">×</button>';
  h.querySelector("button").onclick = () => h.classList.remove("auf");
  h.classList.add("auf");
  clearTimeout(hinweisUhr);
  hinweisUhr = setTimeout(() => h.classList.remove("auf"), (sekunden || 20) * 1000);
}
