// ======================================================================
// Die Runde
//
//    Akt, Abstimmungen und Ende. Alles, was hier steht, kommt fertig aus
//    der Datenbank (valentin_stand) und ist schon auf die eigene Figur
//    zugeschnitten. Was man nicht wissen darf, kommt gar nicht erst an.
//
//    Umgeschaltet wird von der Spielleitung, das ist, wer Delsyn spielt.
//    Sie sieht dabei nichts, was die anderen nicht auch sehen.
// ======================================================================
"use strict";
var RUNDE = null;                     // der letzte Stand aus der Datenbank

const AKT_FRAGE = ["", "Was haben wir gestern überhaupt gemacht?", "Was war im Punsch?", "Wer war zu welchem Zeitpunkt am Punsch?"];
const PHASE_NAME = { akt1: "Akt 1", akt2: "Akt 2", wahl1: "Erste Abstimmung", akt3: "Akt 3", wahl2: "Schlussabstimmung", stich: "Stichwahl", ende: "Das Ende" };
const WEITER = { akt1: "Akt 2 öffnen", akt2: "Erste Abstimmung öffnen", wahl1: "Abstimmung schliessen und Akt 3 öffnen", akt3: "Schlussabstimmung öffnen", wahl2: "Schlussabstimmung auszählen", stich: "Stichwahl auszählen" };

const ANFANG = [
  ["Der Morgen danach", ["<p>Als du die Augen öffnest, liegst du im Salon des Château Le Baux. Auf den Tischen stehen leere Gläser, einige der anderen Gäste liegen auf den Sofas. Hinter der Bar räumt jemand das Geschirr zusammen.</p>", "<p>Gestern war Valentinsfeier. Das weisst du noch. Nur an die Feier selbst kannst du dich beim besten Willen nicht erinnern. Und offenbar geht es den anderen genauso.</p>", "<p>Irgendetwas ist gestern passiert. Findet gemeinsam heraus, was es war. Aber überleg dir dabei gut, was du den anderen erzählst. Vielleicht hast du selbst etwas getan, das du lieber für dich behalten würdest.</p>"]],
  ["So funktioniert das Spiel", ["<p class=\"ziel\"><b>Finde heraus, was gestern passiert ist. Sorge dafür, dass am Ende nicht du beschuldigt wirst.</b></p>", "<ol><li><b>Suche dir einen Partner.</b> Alle Rätsel werden zu zweit gelöst. Ihr habt oft unterschiedliche Aufgaben oder Informationen und müsst euch deshalb absprechen. Für die nächste Aufgabe kannst du dir einen anderen Partner suchen.</li><li><b>Sammle Hinweise.</b> Nach einem gelösten Rätsel bekommt ihr beide denselben Fund. Zusätzlich kannst du zwei private Hinweise erhalten: eine Erinnerung an etwas, das dein eigener Charakter erlebt hat, und eine Beobachtung über einen anderen Gast. Die beiden privaten Hinweise deines Partners sind nicht automatisch dieselben wie deine.</li><li><b>Entscheide, wem du vertraust.</b> Deine persönlichen Hinweise kann niemand ausser dir sehen. Du entscheidest selbst, welche Informationen du jemandem erzählen möchtest und welche du für dich behältst.</li><li><b>Bilde dir einen Verdacht.</b> In drei Akten erfährst du mehr über die Feier und über dich selbst. Nach dem zweiten Akt gibt es eine erste Abstimmung, bei der sich noch nichts entscheidet.</li><li><b>Vermeide die Beschuldigung.</b> Am Ende des dritten Aktes stimmt ihr über zwei verdächtige Figuren ab. Die zwei Figuren mit den meisten Stimmen werden beschuldigt. Dein persönliches Ziel ist erreicht, wenn dein Charakter nicht darunter ist – egal, was du gestern getan hast. Versucht gleichzeitig als Gruppe, die richtigen Verantwortlichen zu finden.</li></ol>", "<p>Du musst niemandem etwas vorspielen oder dich vor den anderen rechtfertigen. Du kannst schweigen, Fragen stellen, Hinweise vergleichen oder deinen Verdacht äussern. Auch nach einer ersten Beschuldigung darfst du weiterspielen.</p>"]]
];

let rundeBau = null, rundeWahl = [], rundeSagt = "", rundeSicher = "", rundeSeite = -1, rundeMerk = null;
let rundeLohn = null, lohnWarte = [];      // was gerade neu dazukam, und was noch gezeigt werden will
let rundeZiel = null, zielHolt = false;    // das persönliche Ergebnis am Ende
const LOHN_HINWEIS = "Pro Akt kannst du drei eigene Erinnerungen und drei private Beobachtungen freispielen. Weitere erstmals gelöste Rätsel zählen bereits für den nächsten Akt. Deine privaten Hinweise sind nur für dich sichtbar.";

function rundeStil() {
  const s = document.createElement("style");
  s.textContent = `
  #runde-knopf { position: absolute; left: 200px; bottom: 10px; z-index: 4; height: 38px; padding: 0 12px; background: rgba(16,14,11,.82);
    color: #ded6c2; border: 1px solid #332f24; border-radius: 9px; font: 13px sans-serif; cursor: pointer; display: none; }
  #runde-knopf.da { display: block; } #runde-knopf.ruft { color: #1a1510; background: #f0c173; border-color: #ffe2a0; font-weight: 600; }
  #runde { position: absolute; inset: 0; z-index: 7; display: none; overflow-y: auto; padding: 16px; background: rgba(8,7,6,.94); }
  #runde.auf { display: flex; }
  #runde-karte { margin: auto; max-width: 620px; width: 100%; background: rgba(16,14,11,.98); border: 1px solid #5a4a1c; border-radius: 12px; padding: 20px 24px; color: #ded6c2; }
  #runde-karte h2 { margin: 0 0 4px; font-size: 20px; font-weight: 500; color: #f0c173; }
  #runde-karte p { margin: 0 0 12px; font-size: 15px; line-height: 1.5; } #runde-karte .leise { font-size: 13px; color: #a39b8a; }
  #runde-karte button { padding: 8px 16px; margin: 4px 6px 0 0; background: #3a2f12; color: #f0c173; border: 1px solid #5a4a1c; border-radius: 6px; font: inherit; font-size: 15px; cursor: pointer; }
  #runde-karte button.still { background: transparent; color: #a39b8a; border-color: #332f24; } #runde-karte button:disabled { opacity: .45; cursor: default; }
  #runde-karte .leute { display: grid; grid-template-columns: repeat(auto-fit, minmax(84px, 1fr)); gap: 8px; margin: 0 0 12px; }
  #runde-karte .leute button { margin: 0; padding: 8px 4px; background: #131210; border-color: #262218; color: #ded6c2; font-size: 14px; }
  #runde-karte .leute button.an { border-color: #f0c173; background: #2a2210; } #runde-karte .leute img { display: block; height: 84px; margin: 0 auto 4px; }
  #runde-karte .balken { display: grid; grid-template-columns: 76px 1fr 20px; gap: 4px 10px; align-items: center; margin: 0 0 14px; font-size: 14px; }
  #runde-karte .balken i { display: block; height: 10px; border-radius: 5px; background: #c9a06a; min-width: 2px; }
  #runde-karte .leitung { margin-top: 16px; padding-top: 12px; border-top: 1px solid #332f24; }
  #runde-karte .ziel { font-size: 17px; color: #f3e3bd; } #runde-karte ol { margin: 0 0 12px; padding-left: 22px; font-size: 15px; line-height: 1.5; }
  #runde-karte li { margin-bottom: 7px; } #runde-karte li b { color: #f0c173; font-weight: 500; }
  #runde-karte .lohn { margin: 0 0 12px; padding: 8px 14px; border-left: 3px solid #c9a06a; background: #131210; border-radius: 0 8px 8px 0; }
  #runde-karte .lohn.privat { border-color: #b0566a; } #runde-karte .lohn p { margin: 0 0 4px; }
  #runde-karte .lohn small { display: block; margin-bottom: 3px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #a39b8a; }
  #runde-karte .eigen { margin: 14px 0 12px; padding: 10px 14px; border: 1px solid #b0566a; border-radius: 8px; }
  #runde-karte .eigen small { display: block; margin-bottom: 4px; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: #e8a0ae; }
  #runde-karte .eigen p { margin: 0 0 6px; } #runde-karte .eigen p:last-child { margin: 0; }
  #runde-karte .ergebnis { border-left: 3px solid #c9a06a; padding-left: 14px; }`;
  document.head.appendChild(s);
}

function rundeBauen() {
  if (rundeBau) return;
  rundeStil();
  const b = document.getElementById("buehne"), k = document.createElement("button"), w = document.createElement("div");
  k.id = "runde-knopf"; k.onclick = () => { k.blur(); rundeAuf(); };
  w.id = "runde"; w.innerHTML = '<div id="runde-karte"></div>';
  b.append(k, w);
  rundeBau = { knopf: k, wurzel: w, karte: w.firstChild };
}
const rundeOffen = () => !!rundeBau && rundeBau.wurzel.classList.contains("auf");
const nameVon = (f) => (FIGUREN[f] || {}).name || "";
const rSicher = (t) => String(t).replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]);
const absaetze = (t) => String(t).split(/\n+/).map((z) => "<p>" + rSicher(z) + "</p>").join("");

// Das Haus ruft das bei jedem neuen Stand auf
function rundeBekommen(d) {
  rundeBauen();
  const vorher = RUNDE;
  RUNDE = d;
  if (!vorher || vorher.phase !== d.phase || vorher.runde !== d.runde) { rundeWahl = d.wahl && d.wahl.meine || []; rundeSicher = ""; rundeSagt = ""; }
  const offeneWahl = d.wahl && !d.wahl.meine, neuesEnde = d.phase === "ende" && rundeMerk !== d.runde + "ende";
  rundeBau.knopf.textContent = offeneWahl ? "Jetzt abstimmen" : PHASE_NAME[d.phase];
  rundeBau.knopf.classList.add("da");
  rundeBau.knopf.classList.toggle("ruft", !!(offeneWahl || neuesEnde));
  if (vorher && vorher.figur === d.figur && vorher.runde === d.runde) {
    const funde = d.sachen.filter((g) => g.startsWith("fund-") && g !== "fund-tuercode" && !vorher.sachen.includes(g)).map((g) => g.slice(5)).filter((id) => FUNDE[id]);
    const akte = d.akte.slice(vorher.akte.length), beob = d.beob.slice(vorher.beob.length).map((b) => b.text);
    if (funde.length || akte.length || beob.length)
      lohnWarte.push({ funde, akte, beob, erste: !vorher.akte.length && akte.length > 0, voll: funde.length && !akte.length && d.akte.length < 9 });
  }
  if (d.phase === "ende" && !zielHolt && (!rundeZiel || rundeZiel.runde !== d.runde)) {
    zielHolt = true;
    rundeRuf("valentin_ergebnis", {}).then((e) => {
      zielHolt = false;
      if (!e || e === "offline") return;
      rundeZiel = Object.assign({ runde: d.runde }, e);
      if (rundeOffen() && rundeSeite < 0) rundeMalen();
    });
  }
  // Im Notizbuch melden, wenn etwas dazugekommen ist
  if (typeof notizNeu === "function") notizNeu(vorher, d);
  if (rundeOffen() && rundeSeite < 0) { if (filmFaellig()) rundeAuf(); else rundeMalen(); }
}

function rundeAuf() {
  rundeBauen();
  if (!RUNDE && rundeSeite < 0) return;
  // Vor dem Ende kommt einmal die Verhaftung
  if (rundeSeite < 0 && filmFaellig()) { rundeZu(); filmVerhaftung(RUNDE.ende.beschuldigt, rundeAuf); return; }
  rundeLohn = null;
  rundeBau.wurzel.classList.add("auf");
  offenerPunkt = offenerPunkt || { runde: true };
  if (RUNDE && RUNDE.phase === "ende") { rundeMerk = RUNDE.runde + "ende"; rundeBau.knopf.classList.remove("ruft"); }
  rundeMalen();
}
// Zeigt, was gerade dazugekommen ist, sobald man wieder im Haus steht
setInterval(() => {
  if (!lohnWarte.length || typeof notizGesperrt !== "function" || notizGesperrt()) return;
  rundeLohn = { funde: [], akte: [], beob: [], erste: false, voll: false };
  lohnWarte.splice(0).forEach((l) => {
    ["funde", "akte", "beob"].forEach((k) => l[k].forEach((x) => { if (!rundeLohn[k].includes(x)) rundeLohn[k].push(x); }));
    rundeLohn.erste = rundeLohn.erste || l.erste; rundeLohn.voll = rundeLohn.voll || l.voll;
  });
  rundeLohn.voll = rundeLohn.voll && !rundeLohn.akte.length;
  rundeSeite = -1;
  rundeBau.wurzel.classList.add("auf");
  offenerPunkt = offenerPunkt || { runde: true };
  Object.keys(tasten).forEach((t) => (tasten[t] = false));
  rundeMalen();
}, 700);

function rundeZu() {
  if (!rundeOffen()) return;
  rundeBau.wurzel.classList.remove("auf");
  rundeSeite = -1;
  rundeLohn = null;
  if (offenerPunkt && offenerPunkt.runde) offenerPunkt = null;
  letzteBewegung = Date.now();
}

// Während einer Abstimmung nachschlagen. Schliesst man das Notizbuch, steht
// man wieder vor der Abstimmung, und die Auswahl ist noch da.
let notizDannWahl = false;
const wahlSteht = () => rundeOffen() && rundeSeite < 0 && !rundeLohn && !!RUNDE && !!RUNDE.wahl;
function rundeNachschlagen() {
  if (!wahlSteht()) return;
  rundeZu();
  notizAuf();
  if (notizOffen()) notizDannWahl = true; else rundeAuf();
}
function rundeNachNotiz() { if (notizDannWahl) { notizDannWahl = false; rundeAuf(); } }

// Der Einstieg: aufwachen, dann die Erklärung. Danach geht das Notizbuch auf.
function rundeAnfang() { filmAufwachen(() => { rundeSeite = 0; rundeAuf(); }); }

function rundeKnoepfe(l) {
  const d = document.createElement("div");
  l.filter(Boolean).forEach(([t, tun, still, aus]) => { const b = document.createElement("button"); b.textContent = t; if (still) b.className = "still"; b.disabled = !!aus; b.onclick = tun; d.appendChild(b); });
  rundeBau.karte.appendChild(d);
  return d;
}

function rundeMalen() {
  const k = rundeBau.karte, r = RUNDE;
  if (rundeSeite >= 0) {
    const [t, a] = ANFANG[rundeSeite], letzte = rundeSeite === ANFANG.length - 1;
    k.innerHTML = "<h2>" + t + "</h2>" + a.join("");
    rundeKnoepfe([letzte ? ["Notizbuch aufschlagen", () => { rundeZu(); if (typeof notizAuf === "function") notizAuf(); }] : ["Weiter", () => { rundeSeite++; rundeMalen(); rundeBau.wurzel.scrollTop = 0; }]]);
    return;
  }
  if (rundeLohn) {
    const l = rundeLohn, kasten = (art, privat, texte, zusatz) => texte.length ? '<div class="lohn' + (privat ? " privat" : "") + '"><small>' + art + "</small>" +
      texte.map((t) => "<p>" + t + "</p>").join("") + (zusatz ? '<p class="leise">' + zusatz + "</p>" : "") + "</div>" : "";
    k.innerHTML = "<h2>Neu in deinem Notizbuch</h2>" +
      kasten("Gemeinsamer Fund", false, l.funde.map((id) => "<b>" + FUNDE[id].titel + "</b>"), "Dein Partner hat denselben Fund.") +
      kasten("Deine Erinnerung", true, l.akte.map(rSicher), "Nur du siehst sie.") +
      kasten("Private Beobachtung", true, l.beob.map(rSicher), "Nur du siehst sie. Im Notizbuch kannst du sie mit der Gruppe teilen.") +
      (l.erste ? "<p>" + LOHN_HINWEIS + "</p>" : "") +
      (l.voll ? '<p class="leise">Deine drei Erinnerungen für diesen Akt hast du schon. Dieses Rätsel zählt für den nächsten Akt.</p>' : "");
    rundeKnoepfe([["Weiter", rundeZu], ["Notizbuch aufschlagen", () => { rundeZu(); if (typeof notizAuf === "function") notizAuf(); }, true]]);
    return;
  }
  let h = "<h2>" + PHASE_NAME[r.phase] + "</h2>";
  if (r.phase.startsWith("akt")) {
    const imAkt = Math.max(0, r.akte.length - 3 * (r.akt - 1));
    h += "<p>" + AKT_FRAGE[r.akt] + "</p><p class='leise'>" +
      (r.akte.length < 3 * (r.akt - 1) ? "Du holst noch frühere Hinweise nach. Bisher hast du " + r.akte.length + " von " + 3 * r.akt + "."
        : "In diesem Akt hast du " + imAkt + " von 3 eigenen Hinweisen.") +
      (r.wartet > 0 ? " " + (r.wartet === 1 ? "Ein gelöstes Rätsel ist" : r.wartet + " gelöste Rätsel sind") + " für den nächsten Akt vorgemerkt." : "") + "</p>";
    if (r.akt === 3 && r.stimmung && Object.keys(r.stimmung).length) {
      const m = Math.max(...Object.values(r.stimmung));
      h += "<p>So sah euer erster Verdacht aus:</p><div class='balken'>" + Object.keys(FIGUREN).map((f) => { const n = r.stimmung[f] || 0; return "<span>" + nameVon(f) + "</span><i style='width:" + n / m * 100 + "%'></i><span>" + n + "</span>"; }).join("") + "</div>";
    }
  }
  if (r.wahl) {
    const w = r.wahl, wort = w.plaetze === 1 ? "eine Person" : "zwei verschiedene Personen";
    h += "<p>" + (r.phase === "wahl1" ? "Wen verdächtigst du bisher? Du kannst jetzt zwei Figuren auswählen. Die erste Abstimmung ist unverbindlich. Auch wenn andere dich verdächtigen, spielst du weiter und kannst noch neue Hinweise finden."
      : r.phase === "wahl2" ? "Jetzt entscheidet ihr, wer beschuldigt wird. Wähle zwei verschiedene Figuren aus. Die beiden mit den meisten Stimmen werden beschuldigt. Du kannst vorher mit anderen sprechen und Hinweise vergleichen, musst aber nichts aus deiner eigenen Akte verraten. Versuch, selbst nicht unter den zwei Beschuldigten zu sein."
      : "Einige lagen gleichauf." + (w.sicher.length ? " " + w.sicher.map(nameVon).join(" und ") + " steht schon fest." : "") + " Stimmt noch einmal ab, nur zwischen diesen.") + "</p>" +
      (r.phase === "wahl1" ? "" : "<p class='leise'>" + (r.phase === "wahl2" ? "Bei Gleichstand gibt es eine Stichwahl. Steht es danach wieder gleich, entscheidet das Los." : "Steht es danach wieder gleich, entscheidet das Los.") + "</p>") +
      "<div class='leute'></div><p class='leise'>" + (r.phase === "stich" ? "Wähl " + wort + ". " : "") + w.da + " von " + w.von + " haben abgestimmt." + (w.meine ? " Deine Stimme ist drin, du kannst sie noch ändern." : "") + "</p>";
  }
  if (r.ende) {
    h += "<p>Beschuldigt: <b>" + r.ende.beschuldigt.map(nameVon).join("</b> und <b>") + "</b></p><div class='ergebnis'>" + absaetze(r.ende.text) + "</div>" +
      (r.ende.a ? "<p>Beim ersten Stück war es <b>" + nameVon(r.ende.a) + "</b>, bei der Zugabe <b>" + nameVon(r.ende.b) + "</b>.</p>" : "") +
      "<p class='leise'>Gemeinsam habt ihr " + ["keinen", "einen", "beide"][r.ende.treffer] + " der Verantwortlichen gefunden.</p>" +
      (rundeZiel && rundeZiel.runde === r.runde ? "<div class='eigen'><small>Dein persönliches Ergebnis · nur für dich</small><p><b>" +
        (rundeZiel.erreicht ? "Ziel erreicht." : "Ziel nicht erreicht.") + "</b> " + rSicher(rundeZiel.text) + "</p>" +
        (r.ende.privat ? "<p>" + rSicher(r.ende.privat) + "</p>" : "") + "</div>" : "") +
      "<p>Der Barkeeper: «" + rSicher(r.ende.bar) + "»</p>";
  }
  k.innerHTML = h + (rundeSagt ? "<p><b>" + rundeSagt + "</b></p>" : "");
  if (r.wahl) {
    const g = k.querySelector(".leute");
    r.wahl.kandidaten.forEach((f) => {
      const b = document.createElement("button"), an = rundeWahl.includes(f);
      b.innerHTML = (FIGUREN[f].stehen ? '<img src="' + FIGUREN[f].stehen + '" alt="">' : "") + nameVon(f);
      b.className = an ? "an" : ""; b.setAttribute("aria-pressed", an);
      b.onclick = () => { rundeWahl = an ? rundeWahl.filter((x) => x !== f) : rundeWahl.concat(f).slice(-r.wahl.plaetze); rundeSagt = ""; rundeMalen(); };
      g.appendChild(b);
    });
  }
  rundeKnoepfe([
    r.wahl && ["Stimme abgeben", rundeStimme, false, rundeWahl.length !== r.wahl.plaetze],
    r.wahl && ["Notizbuch · N", rundeNachschlagen, true],
    ["Spielanleitung", () => { rundeSeite = 0; rundeLohn = null; rundeMalen(); }, true],
    ["Zurück", rundeZu, true]]);
  if (r.leitung) {
    const l = document.createElement("div");
    l.className = "leitung";
    l.innerHTML = "<p class='leise'>Spielleitung. " + (r.phase === "ende" ? "Eine neue Runde lost neu aus, und alle fangen ohne Funde an."
      : "Das gilt sofort für alle und lässt sich nicht zurücknehmen.") + "</p>";
    k.appendChild(l);
    const knopf = (was, t, still) => { const b = document.createElement("button"); b.textContent = rundeSicher === was ? "Wirklich? " + t : t; if (still) b.className = "still"; b.onclick = () => rundeLeiten(was); l.appendChild(b); };
    if (WEITER[r.phase]) knopf("weiter", WEITER[r.phase]);
    knopf("neu", "Neue Runde starten", r.phase !== "ende");
  }
}

async function rundeRuf(wie, angaben) {
  try {
    const { data, error } = await inventarKlient.rpc(wie, Object.assign({ p_sitzung: meineSchluessel[MEINE_FIGUR] }, angaben));
    return error ? "offline" : data;
  } catch (e) { return "offline"; }
}
async function rundeStimme() {
  const wie = await rundeRuf("valentin_stimme", { p_figuren: rundeWahl });
  rundeSagt = wie === "ok" ? "Danke, deine Stimme ist gezählt." : wie === "zu" ? "Die Abstimmung ist schon geschlossen." : "Das hat gerade nicht geklappt. Versuch es nochmals.";
  await inventarLaden();
  rundeMalen();
}
async function rundeLeiten(was) {
  if (rundeSicher !== was) { rundeSicher = was; rundeMalen(); return; }
  rundeSicher = "";
  const wie = await rundeRuf("valentin_leitung", { p_was: was, p_von: RUNDE.phase });
  await inventarLaden();
  rundeSagt = wie === "ok" ? "" : wie === "leer" ? "Es hat noch niemand abgestimmt." : wie === "veraltet" ? "Es war schon weitergeschaltet." : "Das hat gerade nicht geklappt.";
  if (wie === "ok" && netzKanal) { try { netzKanal.send({ type: "broadcast", event: "runde", payload: {} }); } catch (e) {} }
  rundeMalen();
}

addEventListener("keydown", (e) => {
  if (!rundeOffen()) return;
  if (e.key === "Escape" && rundeSeite < 0) { rundeZu(); e.preventDefault(); }
  if (e.key.toLowerCase() === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && wahlSteht()) { rundeNachschlagen(); e.preventDefault(); }
  e.stopImmediatePropagation();
}, true);
