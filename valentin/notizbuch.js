// ======================================================================
// Das Notizbuch
//
//    Jede Figur hat eines. Taste N oder der Knopf unten links schlägt es
//    auf, überall im Haus. Darin steht nur, was man selbst gefunden hat.
//    Was noch offen ist, verrät es nicht, dafür gibt es den Barkeeper.
//
//    SKIZZE   die Zeichnung zu jedem Fund, auf 120 x 100, nur Striche
//    RAND     die Bemerkung am Rand. Sie darf nicht mehr verraten als
//             der Fund selbst, und nie jemanden nennen.
//
//    Die eigenen Hinweise und die Beobachtungen kommen aus RUNDE, siehe
//    runde.js. Beobachtungen kann man einzeln ankreuzen (Ja geht an alle), die eigene
//    Akte nicht. Geteiltes steht bei allen, ohne Namen dabei.
// ======================================================================
"use strict";
const SKIZZE = {
  klavier: "M12 60h92v24H12z M27 60v24 M42 60v24 M57 60v24 M72 60v24 M87 60v24 M23 60v14h8v-14 M53 60v14h8v-14 M68 60v14h8v-14 M34 42a6 5 0 1 0 .1 0 M40 46V16l22 -5v28 M56 42a6 5 0 1 0 .1 0 M80 34a5 4 0 1 0 .1 0 M85 38V14l9 6",
  kochen: "M18 46h84l-8 40q-34 10 -68 0z M12 46h96 M8 52q-6 10 8 12 M112 52q6 10 -8 12 M42 36q-8 -9 0 -16t0 -14 M60 36q-8 -9 0 -16t0 -14 M78 36q-8 -9 0 -16t0 -14",
  traenke: "M60 28q-22 -14 -48 -6v58q26 -8 48 6q22 -14 48 -6V22q-26 -8 -48 6z M60 28v58 M22 36h26 M22 46h24 M22 56h26 M84 66c-26 -18 -12 -32 0 -20c12 -12 26 2 0 20z",
  toilette: "M8 20h52q22 0 22 22v50 M8 46h44q6 0 6 6v40 M16 27h18l8 4v4l-8 4H16z M42 31h8v8h-8 M66 70l4 8 M74 60l-2 9",
  angeln: "M16 84L78 30 M20 88L82 34 M78 30q4 -22 22 -20q18 6 6 22q-10 10 -24 2 M8 90q12 -8 24 0t24 0t24 0t24 0",
  sauna: "M14 10h92v80H14z M60 10v80 M14 50h92 M22 24l4 14l5 -10l5 10l4 -14 M48 24v14 M68 38V24q9 0 9 4t-9 4l9 6 M86 24h14 M93 24v14 M26 62v16 M36 62l6 16 M76 60l3 22h14l3 -22z M78 70h16",
  tv: "M12 28h96v58H12z M20 35h66v44H20z M94 42h6 M94 52h6 M46 10l14 18l16 -20 M44 50q2 -9 11 -8t7 9q-1 5 -8 8v5 M54 71v2",
  raetsel: "M20 12h72v72H20z M38 12v72 M56 12v72 M74 12v72 M20 30h72 M20 48h72 M20 66h72 M41 33l12 12 M53 33l-12 12 M59 51l12 12 M71 51l-12 12 M84 92l26 -40l6 4l-26 40l-8 4z",
  pinnwand: "M10 24l36 -6l6 46l-36 6z M16 28l26 -4l4 26l-26 4z M58 16h38v50H58z M63 21h28v28H63z M26 52l40 6l-6 36l-40 -6z M77 10a4 4 0 1 0 .1 0 M27 16a4 4 0 1 0 .1 0",
  truhe: "M26 62V50a34 34 0 0 1 68 0v12 M18 58h14v26H18q-6 -13 0 -26z M88 58h14q6 13 0 26H88z M94 84q-4 12 -18 8q-16 -6 -26 2 M42 86h18v14H42z M46 91h10 M46 95h7",
  uhr: "M60 8a42 42 0 1 0 .1 0 M60 50L44 32 M60 50L34 40 M60 14v6 M96 50h-6 M60 86v6 M24 50h6 M98 8l10 -6 M104 20l12 -2 M88 94l6 8 M22 92l-6 8",
  buecher: "M16 16h18v72H16z M38 22h16v66H38z M58 12h20v76H58z M82 26l16 -4l14 62l-16 4z M22 16V4l6 0v12 M66 12V2l5 3l5 -3v10 M16 30h18 M58 28h20",
  funk: "M12 22h96v62H12z M38 40a11 11 0 1 0 .1 0 M82 40a11 11 0 1 0 .1 0 M49 51h22 M30 84l6 -14h48l6 14 M20 28h80 M34 47l8 8 M78 47l8 8",
  fenster: "M60 92V50 M60 50q-14 -4 -12 -18q12 0 12 18q0 -18 12 -18q2 14 -12 18 M60 46q-20 4 -24 -10q14 -8 24 10q10 -18 24 -10q-4 14 -24 10 M60 74q-16 -4 -20 -16q16 0 20 16 M60 82q16 -4 18 -18q-14 2 -18 18 M94 60q8 12 0 16t0 -16",
  globus: "M60 10a34 34 0 1 0 .1 0 M30 20l60 50 M26 34l48 42 M40 14l54 44 M34 90h52 M60 78v12 M100 20l3 8l8 1l-6 5l2 8l-7 -4",
  pfau: "M22 18l40 -8l34 6l-4 30l6 34l-38 10l-36 -6l4 -30z M36 34l42 -4 M35 46l46 -2 M36 58l28 -1 M84 70q10 12 0 14t0 -14",
  duft: "M32 44h54v44H32z M50 44V30h18v14 M46 30h26V18H46z M72 22q16 -4 18 8 M94 24l6 -6 M96 32h8 M94 40l6 5 M42 58h34v18H42z",
  bett: "M14 18h82v66H14z M22 32h50 M22 42h60 M22 52h22 M92 90l-24 -24l6 -6l24 24l2 8z M50 50l10 6",
  becher: "M12 30h26l-5 50H17z M47 30h26l-5 50H52z M82 30h26l-5 50H87z M12 30q13 6 26 0 M47 30q13 6 26 0 M82 30q13 6 26 0 M24 12q18 -10 34 2 M56 8l3 7l-8 0",
  tuer: "M30 8h54v84H30z M68 48a5 5 0 1 0 .1 0 M57 32a6 6 0 1 0 .1 0 M54 43l-3 12h13l-3 -12 M38 16h38 M92 40l12 -4 M92 52h14 M92 64l12 5",
  spiegel: "M60 6q30 4 30 42t-30 42q-30 -4 -30 -42t30 -42z M60 14q22 4 22 34t-22 34q-22 -4 -22 -34t22 -34z M46 34l10 -10 M48 48l20 -22 M66 66l8 -8 M54 92h12v6H54z",
  kissen: "M14 26q46 -10 92 0q8 30 0 58q-46 10 -92 0q-8 -28 0 -58z M44 26l4 6l-6 5l8 5l-5 6l8 5 M70 48h12v4l6 5v18H64V57l6 -5z M14 12l6 8 M100 10l-6 9 M56 8v8",
  loewen: "M60 14q34 0 36 36q0 34 -36 40q-36 -6 -36 -40q2 -36 36 -36z M46 44a3 3 0 1 0 .1 0 M74 44a3 3 0 1 0 .1 0 M53 56h14l-7 8z M60 64v6q-8 8 -16 2 M60 70q8 8 16 2 M30 30l-12 -8 M90 30l12 -8 M24 52H10 M96 52h14 M54 80h12v14H54z",
  loewen2: "M40 34h36l-5 46H45z M37 22h42v13H37z M44 22q14 -8 28 0 M50 50l4 3 M62 60l3 4 M54 70l5 -1 M92 30l12 -8 M94 50h14 M92 68l12 6 M26 30l-12 -8",
  kerzen: "M30 40h20v50H30z M40 40v-8 M40 32q-12 -10 0 -26q12 16 0 26 M66 40l40 -6l-3 14l5 8l-6 10l3 12l-32 10z M74 50l22 -3 M75 59l18 -2 M76 68l14 -2",
  sterne: "M12 34h96v52H12z M12 34l10 -16h76l10 16 M40 48a13 13 0 1 0 .1 0 M80 48a13 13 0 1 0 .1 0 M30 66l20 -10 M70 66l20 -10 M56 6l2 5l5 0l-4 4l2 5l-5 -3",
  schaltpult: "M10 12h100v60H10z M18 20h84v44H18z M44 88h32 M52 72v16 M68 72v16 M28 34q8 -6 8 2t-9 14h10 M44 33q8 -2 5 7q8 2 0 10h-6 M58 38v2 M58 46v2 M70 32v18 M82 32q8 0 7 9t-7 9q-7 0 -6 -9t6 -9",
  labyrinth: "M30 8h52l12 14v74H30z M82 8v14h12 M38 34h46 M38 41h46 M38 48h46 M38 68h46 M38 75h46 M38 82h46 M50 48v-16l14 -4v16 M46 48a4 3 0 1 0 .1 0 M60 44a4 3 0 1 0 .1 0 M70 82v-16 M66 82a4 3 0 1 0 .1 0",
  malen: "M22 12h76v52H22z M34 64L20 96 M86 64l14 32 M60 64v24 M32 52q8 -22 16 -6q8 -20 16 0 M74 34a8 6 0 1 0 .1 0 M68 52h20"
};
const RAND = {
  pfau: "höchstens EINS. wovon??",
  klavier: "23:00 + 23:30 merken!",
  spiegel: "wir beide?!",
  toilette: "wer spült so was runter??",
  uhr: "23:50 – RUMMS",
  tv: "da war noch alles normal",
  kissen: "wie kommt DAS da rein?",
  duft: "alle drei?! puh.",
  loewen: "woran passt der?",
  loewen2: "komischer kleiner Kerl",
  sauna: "wer ist WIR?",
  angeln: "rosa. warum ROSA?",
  becher: "alle leer. hm.",
  raetsel: "wem gehört die Schrift??",
  fenster: "die Rose sieht gut aus",
  kochen: "dunkelrot! merken!",
  buecher: "ohoh.",
  bett: "an WEN denn??",
  kerzen: "nicht gründlich verbrannt",
  tuer: "einfach zugefallen",
  funk: "plopp … plopp",
  pinnwand: "die Farbe!!",
  schaltpult: "WESSEN Hand??",
  malen: "typisch, der Pfau im Weg",
  globus: "Punkt zwölf also",
  truhe: "im SARG?!",
  traenke: "da steht nicht, was es TUT",
  sterne: "zwei leere Plätze",
  labyrinth: "Lilly war noch wach!"
};
const HERZ = "M60 86c-60 -40 -40 -78 -14 -70q10 4 14 16q4 -12 14 -16c26 -8 46 30 -14 70z", FRAGE = "M40 34q2 -24 22 -24t20 20q0 12 -14 20q-8 5 -8 16 M60 78v5", GLAS = "M34 12h52l-10 40q-16 12 -32 0z M60 58v28 M42 88h36 M38 28q22 8 44 0";

const notizZahl = (t) => [...String(t)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);   // gleicher Fund, gleiche Schräglage
const kritzel = (d, farbe, klasse) => '<svg class="kritzel ' + (klasse || "") + '" viewBox="-4 -4 128 112" fill="none" stroke="' + (farbe || "#2d3b66") + '" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="' + d + '" stroke-width="2.6" filter="url(#zittern-a)"/><path d="' + d + '" stroke-width="1.3" opacity=".65" filter="url(#zittern-b)"/></svg>';

function notizFund(id) {
  const f = FUNDE[id] || EXTRAFUND[id], z = notizZahl(id), schraeg = (z % 5 - 2) * .7;
  return '<div class="eintrag' + (z % 2 ? " rechts" : "") + '" style="transform:rotate(' + schraeg + 'deg)">' +
    kritzel(SKIZZE[id] || FRAGE) + '<small class="art">' + WISSEN.fund[0] + '</small><h3>' + f.titel + "</h3><p>" + f.text + "</p>" +
    '<span class="rand r' + z % 3 + '">' + (RAND[id] || "") + "</span>" +
    (f.zahl === undefined ? "" : '<span class="ziffer"><i>' + f.zeichen + "</i><b>" + f.zahl + "</b></span>") + "</div>";
}
const notizZeile = (t, i) => '<li class="z' + (i % 3) + '">' + t + "</li>";

const notizText = (t) => String(t).replace(/[&<>]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[z]);
// Verteilt eine Liste auf so viele Seiten, wie sie braucht
function notizListe(s, titel, zeilen, rand, ebene) {
  let seite = [], platz = 0;
  const ab = () => { if (seite.length) s.push('<div class="liste' + (ebene ? " w-" + ebene : "") + '"><h3>' + titel + "</h3>" + (ebene ? '<p class="ebene"><b>' + WISSEN[ebene][0] + "</b> " + WISSEN[ebene][1] + "</p>" : "") + "<ul>" + seite.join("") + '</ul><span class="rand r1">' + rand + "</span></div>"); seite = []; platz = 0; };
  zeilen.forEach((t, i) => { const n = Math.ceil(t.replace(/<[^>]*>/g, "").length / 40) + .8 + (t.includes("kreuze") ? .6 : 0); if (platz + n > (ebene ? 12.6 : 14.5)) ab(); seite.push(notizZeile(t, i)); platz += n; });
  ab();
}
// Kam etwas Neues dazu, leuchtet der Knopf, bis man nachsieht
function notizNeu(vorher, d) {
  const n = (q) => q.runde + "/" + q.akte.length + "/" + q.beob.length + "/" + q.zeugen.length;
  if (vorher && vorher.figur === d.figur && n(vorher) !== n(d) && d.akte.length) document.getElementById("notiz-knopf").classList.add("neu");
  if (notizOffen() && (!vorher || n(vorher) !== n(d) || vorher.geteilt.length !== d.geteilt.length)) notizMalen();
}

// Unter jedem persönlichen Hinweis zwei Kästchen. Ja schickt sie an alle und
// bleibt, Nein ist nur für einen selbst und lässt sich wieder ändern.
const notizFrage = (b) => '<span class="kreuze' + (b.geteilt ? " fest" : "") + '" data-id="' + b.id + '">' + (b.geteilt ? "Gemeinsame Erkenntnis" : "Erzähl ichs der Gruppe?") + ' <button class="ja' + (b.geteilt ? ' an" disabled' : '"') + '>Ja</button> <button class="nein' + (!b.geteilt && b.behalten ? " an" : "") + '"' + (b.geteilt ? " disabled" : "") + ">Nein</button></span>";
function notizKreuze(zeile) {
  const b = ((RUNDE || {}).beob || []).find((q) => String(q.id) === zeile.dataset.id), ja = zeile.querySelector(".ja"), nein = zeile.querySelector(".nein");
  if (!b || b.geteilt) return;
  ja.onclick = async () => {
    if (!ja.dataset.sicher) { ja.dataset.sicher = 1; ja.textContent = "sicher? dann lesen es alle"; return; }
    ja.disabled = nein.disabled = true;
    if (await rundeRuf("valentin_teilen", { p_karte: b.id }) === true) await inventarLaden();
    notizMalen();
  };
  nein.onclick = async () => {
    delete ja.dataset.sicher; ja.textContent = "Ja";
    b.behalten = !b.behalten; nein.classList.toggle("an", b.behalten);
    if (await rundeRuf("valentin_behalten", { p_karte: b.id, p_behalten: b.behalten }) !== true) { b.behalten = !b.behalten; nein.classList.toggle("an", b.behalten); }
  };
}

function notizSeiten() {
  const name = (FIGUREN[MEINE_FIGUR] || {}).name || "", da = Object.keys(inventar).filter((k) => k.startsWith("fund-")).map((k) => k.slice(5)).filter((id) => FUNDE[id]);
  const s = ['<div class="deckel">' + (FIGUREN[MEINE_FIGUR] ? '<img class="foto" src="' + FIGUREN[MEINE_FIGUR].portrait + '" alt="">' : "") + kritzel(HERZ, "#a5283a", "herz") + "<small>gehört</small><h2>" + name + '</h2><em>Finger weg!!</em>' + kritzel(GLAS, "#2d3b66", "glas") + "</div>",
    '<div class="anfang"><h3>Was ich noch weiss</h3><ul><li>Valentinsparty. Château Le Baux.</li><li>es gab Punsch</li><li><s>zwei</s> <s>drei</s> ??? Gläser</li><li><s>getanzt mit</s> &nbsp;keine Ahnung</li><li class="dick">und dann NICHTS mehr.</li></ul>' + kritzel(FRAGE, "#a5283a", "frage") +
      '<p class="stand">' + (da.length ? "bis jetzt gefunden: " + '<b>' + "<span>||||</span>".repeat(Math.floor(da.length / 5)) + "|".repeat(da.length % 5) + "</b>" : "bis jetzt gefunden: nichts. Umschauen!") + "</p></div>"];
  const r = RUNDE || {}, zeugen = r.zeugen || [];
  if (r.akte) notizListe(s, "Wo ich stehe", ["Akt " + r.akt + " von 3", "eigene Erinnerungen: " + r.akte.length + " von 9", "persönliche Hinweise: " + r.beob.length + " von 9"]
    .concat(hatFund("tuer") || raetselStufe() < 2 ? [] : ["Zeichen an der Tür: " + TUERCODE.map((id) => FUNDE[id].zeichen + " " + (hatFund(id) ? FUNDE[id].zahl : "?")).join(", ")]), "drei pro Akt reichen!");
  notizListe(s, "Meine Erinnerungen", (r.akte || []).map(notizText), "behalten? erzählen?", "erinnerung");
  notizListe(s, "Persönliche Hinweise", (r.beob || []).map((b) => notizText(b.text) + notizFrage(b)), "sagen oder behalten?", "hinweis");
  notizListe(s, "Was erzählt wird", (r.geteilt || []).filter((t) => !(r.beob || []).some((b) => b.text === t)).map(notizText), "stimmt das alles?", "gemeinsam");
  [2, 3].forEach((akt) => notizListe(s, "Zeugennotizen, " + (akt === 2 ? "erstes Stück" : "Zugabe"),
    zeugen.filter((z) => z.akt === akt).map((z) => z.texte.map(notizText).join(" ")), "hängt im Salon aus", "gemeinsam"));
  // Zwei Funde auf eine Seite, lange allein
  let offen = "", laenge = 0;
  da.concat(Object.keys(EXTRAFUND).filter((id) => hat("extra-" + id))).forEach((id) => {
    const n = (FUNDE[id] || EXTRAFUND[id]).text.length + 110;
    if (offen && laenge + n > 700) { s.push(offen); offen = ""; laenge = 0; }
    offen += notizFund(id); laenge += n;
    if (laenge > 520) { s.push(offen); offen = ""; laenge = 0; }
  });
  if (offen) s.push(offen);
  // Zuhinterst, was man an Souvenirs angeschaut hat, drei auf einer Seite
  const mit = ANDENKEN.filter((a) => hat("andenken-" + a.bild));
  for (let i = 0; i < mit.length; i += 3) s.push('<div class="souvenirs"><h3>Souvenirs</h3>' + mit.slice(i, i + 3).map((a, k) =>
    '<div class="' + (k % 2 ? "rechts" : "") + '"><img src="bilder/andenken/' + a.bild + '.webp" alt=""><p><b>' + a.titel + "</b>" + a.text + "</p></div>").join("") + "</div>");
  return s;
}

let notizBau = null, notizBlatt = 0;
function notizStil() {
  const s = document.createElement("style");
  s.textContent = `
  @font-face { font-family: Kritzel; src: url(schrift/caveat-500.woff2) format("woff2"); font-weight: 500; }
  @font-face { font-family: Kritzel; src: url(schrift/caveat-700.woff2) format("woff2"); font-weight: 700; }
  @font-face { font-family: Randnotiz; src: url(schrift/gochi.woff2) format("woff2"); }
  #notiz-knopf { position: absolute; left: 58px; bottom: 10px; z-index: 4; height: 38px; padding: 0 12px 0 9px; display: flex;
    align-items: center; gap: 7px; background: rgba(16,14,11,.82); color: #f0c173; border: 1px solid #5a4a1c; border-radius: 9px; font: 13px sans-serif; cursor: pointer; }
  #notiz-knopf svg { width: 20px; height: 20px; }
  #notizbuch { position: absolute; inset: 0; z-index: 7; display: none; align-items: center; justify-content: center; background: rgba(8,7,6,.78); container-type: size; }
  #notizbuch.auf { display: flex; }
  #notizbuch .buch { position: relative; display: flex; width: min(94cqw, 152cqh); aspect-ratio: 1.55; padding: 1.4cqh; border-radius: 1.6cqh; font-size: min(1.95cqw, 3.15cqh);
    background: linear-gradient(90deg, #4b2418, #6d3524 48%, #3a1a11 50%, #6d3524 52%, #4b2418); box-shadow: 0 3cqh 7cqh rgba(0,0,0,.7), inset 0 0 0 .25cqh #8a4a34; }
  #notizbuch .seite { position: relative; flex: 1; min-width: 0; padding: 1.5em 1.6em 1em 2em; overflow: hidden; color: #2d3b66; font-family: Kritzel, cursive; font-weight: 500; line-height: 1.02;
    background: repeating-linear-gradient(transparent 0 1.32em, rgba(70,110,160,.17) 1.32em 1.38em), linear-gradient(90deg, #efe3c4, #f8f0da 30%, #f6edd4 80%, #dccfa9); }
  #notizbuch .seite::before { content: ""; position: absolute; top: 0; bottom: 0; left: 1.5em; width: .07em; background: rgba(190,60,60,.35); }
  #notizbuch .seite.l { border-radius: 1cqh 0 0 1cqh; background: repeating-linear-gradient(transparent 0 1.32em, rgba(70,110,160,.17) 1.32em 1.38em), linear-gradient(270deg, #d8caa3, #f6edd4 18%, #f8f0da 70%, #ebdfbf); }
  #notizbuch .seite.r { border-radius: 0 1cqh 1cqh 0; }
  #notizbuch .fleck { position: absolute; width: 7em; height: 7em; border-radius: 50%; border: .35em solid rgba(120,70,25,.16); box-shadow: inset 0 0 .4em rgba(120,70,25,.16); filter: url(#zittern-a); }
  #notizbuch .blatt { position: relative; height: 100%; display: flex; flex-direction: column; justify-content: space-evenly; }
  #notizbuch.wende .blatt { animation: blatt .28s ease-out; }
  @keyframes blatt { from { opacity: 0; transform: translateX(.6em) rotate(.6deg); } to { opacity: 1; transform: none; } }
  #notizbuch.ruhe .blatt { animation: none; }
  #notizbuch .kritzel { overflow: visible; }
  #notizbuch h3 { margin: 0 0 .15em; font-size: 1.6em; line-height: .95; font-weight: 700; text-decoration: underline wavy rgba(165,40,58,.65) .06em; text-underline-offset: .18em; }
  #notizbuch .art { display: block; font: .78em Randnotiz, cursive; color: #7a6a4a; }
  #notizbuch .eintrag { position: relative; padding-bottom: 2.1em; }
  #notizbuch .eintrag .kritzel { float: left; width: 7.6em; margin: 0 .7em .1em 0; }
  #notizbuch .eintrag.rechts .kritzel { float: right; margin: 0 0 .1em .7em; }
  #notizbuch .eintrag p { margin: .3em 0 0; font-size: 1.17em; line-height: 1; } #notizbuch .eintrag p i { color: #6b2130; font-style: normal; font-weight: 700; }
  #notizbuch .rand { position: absolute; right: .4em; bottom: 0; font-family: Randnotiz, cursive; font-size: 1.12em; color: #b02a3c; transform: rotate(-3deg); white-space: nowrap; }
  #notizbuch .rand::before { content: "→ "; } #notizbuch .rand.r1 { transform: rotate(2deg); right: 1.6em; } #notizbuch .rand.r2 { color: #2c7a55; transform: rotate(-1.5deg); }
  #notizbuch .ziffer { position: absolute; left: 0; bottom: -.35em; display: flex; align-items: center; gap: .35em; font-family: Randnotiz, cursive; color: #2d3b66; }
  #notizbuch .ziffer i { font-style: normal; } #notizbuch .ziffer b { display: inline-block; min-width: 1.5em; line-height: 1.35em; text-align: center; font-size: 1.3em; border: .1em solid #b02a3c; border-radius: 48% 52% 45% 55% / 55% 46% 54% 45%; transform: rotate(-6deg); }
  #notizbuch .deckel { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; transform: rotate(-2deg); }
  #notizbuch .deckel h2 { margin: .05em 0 .1em; font-size: 3.6em; line-height: .9; font-weight: 700; } #notizbuch .deckel small { font-size: 1.3em; } #notizbuch .deckel em { font: 1.5em Randnotiz, cursive; color: #b02a3c; border-bottom: .12em solid; }
  #notizbuch .foto { width: 8.6em; height: 8.6em; margin-bottom: .5em; border: .45em solid #fbf7ea; border-bottom-width: 1.1em; box-shadow: 0 .2em .7em rgba(60,30,10,.45); transform: rotate(3.5deg); } #notizbuch .herz { width: 3em; margin: -1.6em 0 0 8em; } #notizbuch .glas { width: 5em; margin-top: 1.1em; transform: rotate(14deg); }
  #notizbuch .anfang { position: relative; height: 100%; padding-top: .6em; font-size: 1.12em; } #notizbuch ul { list-style: none; margin: .9em 0 0; padding: 0; }
  #notizbuch li { margin: 0 0 .62em; padding-left: 1.1em; position: relative; } #notizbuch li::before { content: "–"; position: absolute; left: 0; } #notizbuch li.dick { font-weight: 700; font-size: 1.25em; transform: rotate(-1.5deg); }
  #notizbuch s { text-decoration-color: #b02a3c; text-decoration-thickness: .13em; } #notizbuch .frage { position: absolute; right: .2em; bottom: 3.4em; width: 7em; transform: rotate(12deg); opacity: .85; }
  #notizbuch .stand { position: absolute; left: 0; bottom: .2em; margin: 0; font-weight: 700; } #notizbuch .stand b { letter-spacing: .1em; font-size: 1.2em; } #notizbuch .stand span { text-decoration: line-through; margin-right: .35em; }
  #notizbuch .liste { position: relative; height: 100%; padding-top: .4em; } #notizbuch .liste .rand { right: 3.6em; } #notizbuch .liste li { font-size: 1.3em; line-height: 1; margin-bottom: .8em; } #notizbuch .liste .z1 { transform: rotate(-.8deg); margin-left: .5em; } #notizbuch .liste .z2 { transform: rotate(.7deg); }
  #notizbuch button { position: absolute; z-index: 2; border: 0; background: none; color: #6d3524; cursor: pointer; font: 1.5em Randnotiz, cursive; padding: .2em .5em; }
  #notizbuch .ebene { display: inline-block; margin: .35em 0 0; padding: .15em .6em; font: .86em/1.15 Randnotiz, cursive; border-radius: .4em; } #notizbuch .ebene b { display: block; font-size: 1.15em; font-weight: 400; } #notizbuch .ebene + ul { margin-top: .55em; }
  #notizbuch .w-erinnerung .ebene { color: #55418f; border: .11em dashed #7a66b5; background: rgba(122,102,181,.12); } #notizbuch .w-hinweis .ebene { color: #a02a40; border: .13em dotted #b8455a; background: rgba(184,69,90,.1); } #notizbuch .w-gemeinsam .ebene { color: #22593f; border: .1em solid #2c7a55; background: rgba(44,122,85,.1); }
  #notizbuch .w-erinnerung li { color: #44366f; }
  #notizbuch .souvenirs { height: 100%; padding-top: .4em; } #notizbuch .souvenirs div { display: flex; align-items: center; gap: 1em; margin: .7em 0 0; } #notizbuch .souvenirs .rechts { flex-direction: row-reverse; }
  #notizbuch .souvenirs img { flex: none; width: 7.4em; height: 7.4em; object-fit: contain; transform: rotate(-4deg); filter: drop-shadow(0 .15em .3em rgba(60,30,10,.45)); } #notizbuch .souvenirs .rechts img { transform: rotate(3deg); }
  #notizbuch .souvenirs p { margin: 0; font-size: 1.17em; line-height: 1; } #notizbuch .souvenirs p b { display: block; font-weight: 700; }
  #notizbuch .kreuze { display: block; margin: .1em 0 .25em; font: .74em/1.3 Randnotiz, cursive; color: #6d3524; }
  #notizbuch .kreuze button { position: static; padding: 0 .3em; font: inherit; color: #2d3b66; }
  #notizbuch .kreuze button::before { content: ""; display: inline-block; box-sizing: border-box; width: .95em; height: .95em; margin-right: .3em; vertical-align: -.12em; border: .09em solid currentColor; border-radius: 12% 18% 10% 20%; transform: rotate(-3deg); }
  #notizbuch .kreuze button.an::before { background: linear-gradient(43deg, transparent 44%, #b02a3c 45%, #b02a3c 56%, transparent 57%), linear-gradient(-48deg, transparent 44%, #b02a3c 45%, #b02a3c 56%, transparent 57%); }
  #notizbuch .kreuze button:disabled { visibility: visible; cursor: default; } #notizbuch .kreuze.fest .nein { opacity: .35; } #notizbuch .kreuze .ja[data-sicher] { color: #b02a3c; }
  #notiz-knopf.neu { color: #1a1510; background: #f0c173; }
  #notizbuch .zurueck { left: 1.2em; bottom: .5em; } #notizbuch .weiter { right: 1.2em; bottom: .5em; } #notizbuch .zu { right: .4em; top: .3em; } #notizbuch button:disabled { visibility: hidden; }
  @media (max-width: 640px) { #notizbuch .buch { width: 96cqw; aspect-ratio: auto; height: 94cqh; font-size: min(4.4cqw, 4.2cqh); } #notizbuch .seite { overflow: auto; } #notizbuch .seite.l { display: none; } #notizbuch.links .seite.l { display: block; } #notizbuch.links .seite.r { display: none; } #notiz-knopf span { display: none; } }`;
  document.head.appendChild(s);
}
const NOTIZ_SCHMAL = () => matchMedia("(max-width: 640px)").matches;
function notizMalen() {
  const s = notizSeiten(), schritt = NOTIZ_SCHMAL() ? 1 : 2; notizBlatt = Math.max(0, Math.min(notizBlatt, s.length - 1)); if (schritt === 2) notizBlatt -= notizBlatt % 2;
  const l = notizBlatt - notizBlatt % 2; notizBau.classList.toggle("links", !(notizBlatt % 2)); notizBau.classList.toggle("ruhe", RUHIG);
  notizBau.querySelector(".l .blatt").innerHTML = s[l] || ""; notizBau.querySelector(".r .blatt").innerHTML = s[l + 1] || "";
  notizBau.querySelectorAll(".kreuze").forEach(notizKreuze);
  notizBau.querySelector(".zurueck").disabled = notizBlatt === 0; notizBau.querySelector(".weiter").disabled = notizBlatt + schritt >= s.length;
  // Kaffeeflecken, auf jeder Doppelseite woanders und manchmal keiner
  notizBau.querySelectorAll(".fleck").forEach((f, i) => { const z = notizZahl("fleck" + l + i); f.style.display = z % 3 ? "" : "none"; f.style.left = 6 + z % 70 + "%"; f.style.top = (z >> 3) % 2 ? -9 - z % 5 + "%" : 78 + z % 12 + "%"; });
  notizBau.classList.remove("wende"); void notizBau.offsetWidth; notizBau.classList.add("wende");
}
function notizBlaettern(r) { const v = notizBlatt; notizBlatt += r * (NOTIZ_SCHMAL() ? 1 : 2); if (notizBlatt < 0 || notizBlatt >= notizSeiten().length) { notizBlatt = v; return; } notizMalen(); }
function notizZu() { notizBau.classList.remove("auf"); if (offenerPunkt && offenerPunkt.notizbuch) offenerPunkt = null; rundeNachNotiz(); }
const notizOffen = () => !!notizBau && notizBau.classList.contains("auf");
const notizGesperrt = () => offenerPunkt || klavierOffen || ttOffen || lobbyOffen || automatOffen || wahlOffen || aufgabeOffen || labyrinthOffen || rundeOffen();
function notizAuf() {
  if (notizGesperrt()) return;
  offenerPunkt = { notizbuch: true };          // solange läuft die Figur nicht
  Object.keys(tasten).forEach((t) => (tasten[t] = false)); notizMalen(); notizBau.classList.add("auf");
  document.getElementById("notiz-knopf").classList.remove("neu");
}
(function notizEinrichten() {
  notizStil();
  const b = document.getElementById("buehne"), k = document.createElement("button"); k.id = "notiz-knopf"; k.title = "Notizbuch";
  k.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6q-4 -3 -9 -2v14q5 -1 9 2q4 -3 9 -2V4q-5 -1 -9 2zM12 6v14M6 9h3M6 12h3M15 9h3"/></svg><span>Notizbuch · N</span>';
  k.onclick = () => { k.blur(); notizAuf(); }; b.appendChild(k);
  notizBau = document.createElement("div"); notizBau.id = "notizbuch";
  notizBau.innerHTML = '<svg width="0" height="0" style="position:absolute"><filter id="zittern-a"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="4"/></filter><filter id="zittern-b"><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="6.5"/></filter></svg>' +
    '<div class="buch"><div class="seite l"><div class="fleck" ></div><div class="blatt"></div></div><div class="seite r"><div class="fleck" ></div><div class="blatt"></div></div><button class="zurueck" title="Zurück">←</button><button class="weiter" title="Weiter">→</button><button class="zu" title="Zuklappen">x</button></div>';
  b.appendChild(notizBau);
  notizBau.querySelector(".zurueck").onclick = () => notizBlaettern(-1); notizBau.querySelector(".weiter").onclick = () => notizBlaettern(1); notizBau.querySelector(".zu").onclick = notizZu;
  notizBau.addEventListener("pointerdown", (e) => { if (e.target === notizBau) notizZu(); });
  addEventListener("keydown", (e) => {
    const t = e.key.toLowerCase(), ziel = document.activeElement;
    if (ziel && /^(INPUT|TEXTAREA)$/.test(ziel.tagName)) return;
    if (!notizOffen()) { if (t === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && !notizGesperrt()) { e.preventDefault(); notizAuf(); } return; }
    e.stopImmediatePropagation(); if (e.metaKey || e.ctrlKey) return; e.preventDefault();
    if (t === "n" || t === "escape") notizZu(); if (t === "a" || t === "arrowleft") notizBlaettern(-1); if (t === "d" || t === "arrowright") notizBlaettern(1);
  }, true);
})();
