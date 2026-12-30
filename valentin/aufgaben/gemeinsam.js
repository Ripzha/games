// ======================================================================
// Die gemeinsame Grundlage aller Aufgaben in diesem Ordner
//
//    Eine Aufgabe beschreibt nur noch sich selbst: wie der Stand am
//    Anfang aussieht, was ein Zug bewirkt und wie man ihn zeichnet.
//    Verbindung, Chat, Tafeln und das Alleinspielen stehen hier.
//
//    Wer die kleinere Kennung hat, führt den Stand (host). Der andere
//    schickt seine Züge und bekommt den Stand zurück. Gespielt wird immer
//    zu zweit. Geht einer ins Haus, ist der Versuch für beide vorbei.
//    Bricht nur die Verbindung ab, steht alles still, bis der andere
//    zurück ist, höchstens WARTEN Sekunden.
//    Nur zum Testen (Haus mit ?frei) läuft eine Seite ohne Kanal allein.
//
//    In der Adresse:
//      ?ich= &partner= &kanal=       wie bei Klavier und Tischtennis
//      &name= &figur=                wer ich bin
//      &partnername= &partnerfigur=  wer der andere ist
//
//    A.starten({
//      id        Name der Aufgabe, zugleich Schlüssel in funde.js
//      titel                         Überschrift. Einladung, Starttafel, Fund und
//                                    der Text nach dem Lösen stehen in funde.js
//      bild      [Datei, x, y, b, h] Ausschnitt in Prozent, als Hintergrund
//      chatImmer true, wenn man sich während des Spiels absprechen muss
//      neu()                         -> Stand am Anfang
//      schritt(s, dt)                läuft nur beim Führenden
//      bot(s, dt, seite)             spielt mit, wenn man allein ist
//      tu(s, wer, zug)               ein Zug, ebenfalls nur beim Führenden
//      malen(c, s, zeit)             zeichnet auf 1000 x 560
//      druck, zieh, los (x, y)       Maus und Finger
//      taste(k, an)                  Tastatur
//      kopf(s)                       Text oben
//      sagt(s, wer, text)            hört beim Chat mit
//      verloren(s)                   Text, wenn es schiefging und in funde.js
//                                    bei "fehl" nichts steht
//    })
//    Beendet wird mit s.fertig = "gut" oder "schlecht".
// ======================================================================
"use strict";
var A = (function () {
  const NETZ_URL = "https://uvnffzypgtrzgqtthdrn.supabase.co";
  const NETZ_SCHLUESSEL = "sb_publishable_3q0OPU3U_DgYMcqSbacRqg_OVv7FofY";
  const q = new URLSearchParams(location.search);
  const ICH = q.get("ich") || "x" + Math.random().toString(36).slice(2, 8);
  const PARTNER = q.get("partner") || "";
  const KANAL = q.get("kanal") || "";
  const NAME = (q.get("name") || "").slice(0, 20);
  const B = 1000, H = 560, TAKT = 100, WEG_NACH = 8000, WARTEN = 60;

  const A = {
    B, H, s: null, allein: !KANAL, laeuft: false, pause: false,
    host: !KANAL || String(ICH) < String(PARTNER),
    seite: !KANAL || String(ICH) < String(PARTNER) ? 0 : 1,
    FARBE: ["#8cc3e6", "#f0c173"],
    RUHIG: q.get("ruhig") === "1", LAUT: Math.max(.2, Math.min(1, Number(q.get("toene") || 100) / 100)),
    figur: [], er: (q.get("partnername") || "der andere").slice(0, 20)
  };
  A.figur[A.seite] = q.get("figur") || "chase";
  A.figur[1 - A.seite] = q.get("partnerfigur") || (A.figur[A.seite] === "logan" ? "chase" : "logan");
  A.darf = (seite) => A.allein || seite === A.seite;
  // Wie die Seite in Texten heisst
  A.werIst = (seite) => A.allein ? (seite ? "Gelb" : "Blau") : seite === A.seite ? "du" : A.er;

  let hab = q.get("hab") === "1";      // den Fund hat diese Figur schon
  const erHat = q.get("erhat") === "1";  // und der andere auch
  let gegangen = false;                // der andere ist mit Absicht hinaus
  let pauseSeit = 0, weiterIch = false, weiterEr = false;
  A.geht = () => A.laeuft && !!A.s && !A.pause;     // gerade darf gespielt werden
  let def, bild, c, runde = 0, bereit = false, erBereit = false, dreckig = false;
  let zuletztGesendet = 0, letzteSicht = 0, erDa = false, kanal = null, hinter = null, beendet = -1;
  const $ = (id) => document.getElementById(id);
  const sicher = (t) => String(t).replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[z]);
  A.sicher = sicher;

  function melden(was) {
    if (!window.parent || window.parent === window) return;
    try { window.parent.postMessage(Object.assign({ aufgabe: def.id }, was), "*"); } catch (e) {}
  }

  // ---------- Leitung ----------
  A.senden = function (art, nutz) {
    if (!kanal || A.allein) return;
    try { kanal.send({ type: "broadcast", event: art, payload: Object.assign({ von: ICH }, nutz) }); } catch (e) {}
  };
  const hoerer = {};
  A.auf = (art, tun) => { hoerer[art] = tun; };
  function verbinden() {
    if (!KANAL || typeof supabase === "undefined") return;
    try {
      kanal = supabase.createClient(NETZ_URL, NETZ_SCHLUESSEL).channel(KANAL);
      const an = (art, tun) => kanal.on("broadcast", { event: art }, ({ payload }) => {
        if (!payload || payload.von === ICH || A.allein) return;
        if (art !== "weg") {
          letzteSicht = Date.now();
          if (!erDa) { erDa = true; gegangen = false; startText(); }
        }
        tun(payload);
      });
      an("hallo", (p) => {
        erBereit = p.bereit === runde + 1; startText(); vielleichtLos();
        weiterEr = !!p.weiter || (A.pause && !p.pause);
        if (p.pause && !p.weiter && A.laeuft && !A.pause && p.runde === runde) pausieren();
        if (A.pause) vielleichtWeiter();
      });
      an("stand", standBekommen);
      an("tu", (p) => { if (A.host && A.geht() && p.runde === runde) { def.tu(A.s, 1 - A.seite, p.zug); dreckig = true; } });
      an("sagt", (p) => gesagt("er", String(p.text), p.name));
      an("weg", (p) => {
        letzteSicht = 1; erDa = erBereit = false;
        if (!p.absicht) return;                         // Fenster zu oder neu geladen
        gegangen = true;
        if (A.laeuft) abbruch(A.er + " hat das Rätsel verlassen", "Der Versuch ist beendet. Deine bisherigen Funde bleiben im Notizbuch.");
        else startText();
      });
      an("frei", (p) => { if (hoerer[p.art]) hoerer[p.art](p.nutz); });
      kanal.subscribe();
      setInterval(hallo, 1000);
      addEventListener("pagehide", () => A.senden("weg", {}));
    } catch (e) { kanal = null; }
  }
  function hallo() { A.senden("hallo", { bereit: bereit ? runde + 1 : 0, runde, pause: A.pause, weiter: weiterIch }); }
  A.frei = (art, nutz) => A.senden("frei", { art, nutz });

  function standBekommen(p) {
    if (A.host || p.runde <= beendet) return;
    if (!A.laeuft) { if (p.s.fertig) return; losgehen(p.runde); }
    A.s = p.s;
    if (p.s.fertig) ende();
  }

  // Ein Zug. Der Führende wendet ihn an, der andere schickt ihn hin.
  A.tu = function (zug) {
    if (!A.geht() || A.s.fertig) return;
    if (A.host) { def.tu(A.s, zug.als === undefined || !A.allein ? A.seite : zug.als, zug); dreckig = true; }
    else A.senden("tu", { zug, runde });
  };

  // ---------- Ablauf ----------
  function losgehen(nr) {
    runde = nr; A.pause = false; dialogZu(); bereit = erBereit = false; A.laeuft = true;
    if (A.host) { A.s = def.neu(); dreckig = true; }
    if (def.anfang) def.anfang();
    $("tafel").classList.add("weg");
    chatSperre();
    try { $("bild").focus(); } catch (e) {}
  }
  function vielleichtLos() {
    if (A.host && bereit && !A.laeuft && (A.allein || erBereit)) losgehen(runde + 1);
  }
  function klar() {
    bereit = A.allein || !bereit; tonAn();
    hallo();
    if (!A.allein) startText();
    vielleichtLos();
  }
  // Der andere ist weg. Kein Fund, aber auch nichts verloren.
  function abbruch(titel, text) {
    A.laeuft = A.pause = false; beendet = runde; bereit = erBereit = false;
    dialogZu(); chatSperre();
    tafel("<h2>" + sicher(titel) + "</h2><p>" + sicher(text) + "</p>", [["Zurück ins Haus", hinaus]]);
  }
  // Die Verbindung ist unterbrochen: Uhr und Eingaben stehen auf beiden Seiten
  function pausieren() {
    A.pause = true; pauseSeit = Date.now(); weiterIch = weiterEr = false;
    if (def.loslassen) def.loslassen();
    hallo();
    dialog('<h2 id="pt"></h2><p id="pp"></p>', [["Bereit", () => { weiterIch = true; hallo(); vielleichtWeiter(); }], ["Rätsel verlassen", hinaus]], true);
    pauseText();
  }
  function pauseText() {
    if (!A.pause || !$("pt")) return;
    const da = letzteSicht > 1 && Date.now() - letzteSicht < 3000, rest = Math.max(0, WARTEN - Math.floor((Date.now() - pauseSeit) / 1000));
    if (!da && !rest) { abbruch("Die Verbindung ist weg", "Die Verbindung zu " + A.er + " konnte nicht wiederhergestellt werden. Ihr müsst den Versuch neu starten. Frühere Funde sind nicht verloren."); return; }
    if (da) pauseSeit = Date.now();
    $("pt").textContent = da ? A.er + " ist zurück" : "Die Verbindung zu " + A.er + " ist unterbrochen";
    $("pp").textContent = !da ? "Wir warten auf die Rückkehr, noch " + rest + " Sekunden. Das Rätsel steht so lange still."
      : weiterIch ? "Du bist bereit. Wir warten noch auf " + A.er + "." : "Sobald ihr beide bereit seid, geht es weiter.";
    $("dialog").querySelector("button").disabled = !da || weiterIch;
  }
  function vielleichtWeiter() {
    pauseText();
    if (!A.pause || !weiterIch || !weiterEr) return;
    A.pause = false; hallo(); weiterIch = false; dreckig = true; dialogZu();
  }
  // Ein Fenster über dem Spiel. Es hält die Uhr nicht an.
  let dialogFest = false;
  function dialog(html, knoepfe, fest) {
    const f = $("dialog"); dialogFest = !!fest;
    f.innerHTML = '<div class="karte">' + html + "</div>"; const l = document.createElement("div");
    knoepfe.forEach(([t, tun]) => { const b = document.createElement("button"); b.textContent = t; b.onclick = tun; l.appendChild(b); });
    f.firstChild.appendChild(l); f.classList.add("auf");
  }
  function dialogZu() { const f = $("dialog"); if (f) { f.classList.remove("auf"); f.innerHTML = ""; } dialogFest = false; try { $("bild").focus(); } catch (e) {} }
  const dialogOffen = () => $("dialog").classList.contains("auf");
  function hinaus() { A.senden("weg", { absicht: true }); melden({ art: "fertig" }); }
  function verlassen() {
    if (!A.laeuft || A.allein) { hinaus(); return; }
    if (dialogFest) return;                              // da steht der Knopf schon
    dialog("<h2>Möchtest du das Rätsel verlassen?</h2><p>Der aktuelle Versuch endet für euch beide. Bereits verdiente Funde bleiben erhalten.</p>" + uhrLaeuft(),
      [["Verlassen", hinaus], ["Weiterspielen", dialogZu]]);
  }
  const uhrLaeuft = () => A.laeuft ? '<p class="klein">Das Spiel läuft im Hintergrund weiter.</p>' : "";
  // Nur die eigene Hälfte: Was der andere sieht, steht hier nicht
  function hilfe() {
    if (dialogOffen()) { if (!dialogFest) dialogZu(); return; }
    const f = FUNDE[def.id];
    if (def.loslassen) def.loslassen();
    dialog("<h2>" + def.titel + "</h2>" + startTafel(def.id) + '<p class="rat"><small>Der Barkeeper</small>«' + sicher(f.hilfe) + "»</p>" + uhrLaeuft(), [["Weiter", dialogZu]]);
  }
  function ende() {
    if (!A.laeuft) return;
    dialogZu(); A.pause = false;
    A.laeuft = false; beendet = runde;
    if (A.host) { zuletztGesendet = 0; A.senden("stand", { s: A.s, runde }); }
    chatSperre();
    const gut = A.s.fertig === "gut", f = typeof FUNDE !== "undefined" && FUNDE[def.id];
    const hatte = hab; if (gut) hab = true;
    if (gut) { melden({ art: "geloest", schluessel: KANAL ? KANAL + "#" + runde : "" }); A.klang([523, 659, 784, 1047], .11); }
    else A.klang([220, 196, 165], .16);
    tafel("<h2>" + (gut ? (f && f.gut || "Geschafft") : "Das hat nicht geklappt") + "</h2>" +
      (gut ? (!f ? "" : hatte ? "<p>Den Fund von hier hast du schon: <b class=\"warm\">" + f.titel + "</b>. Der Barkeeper sagt dir gern etwas dazu." + fundZahl(def.id) + "</p>"
                 : '<p class="fund"><small>Gemeinsamer Fund</small><b>' + f.titel + "</b>" + f.text + fundZahl(def.id) + "</p><p>Der Fund steht jetzt in deinem Notizbuch, zusammen mit allem, was sonst noch dazukommt.</p>")
           : "<p>" + (f && f.fehl || def.verloren(A.s)) + '</p><p class="klein">Euer bisheriger Fortschritt im Haus bleibt erhalten.</p>') + '<p class="klein" id="wartet"></p>',
      gut ? [["Zurück ins Haus", hinaus], ["Nochmals spielen", klar, true]] : [["Nochmals versuchen", klar, true], ["Zurück ins Haus", hinaus]]);
  }
  function tafel(html, knoepfe) {
    $("karte").innerHTML = html;
    const l = document.createElement("div");
    knoepfe.forEach(([t, tun, los]) => {
      const b = document.createElement("button"); b.textContent = t; b.onclick = tun; if (los) { b.id = "los"; b.dataset.t = t; } l.appendChild(b);
    });
    $("karte").appendChild(l);
    $("tafel").classList.remove("weg");
    startText();
  }
  // Starttafel aus funde.js, mit dem Namen des Mitspielers und der eigenen Rolle
  function startTafel(id) {
    const f = FUNDE[id], mit = (t) => sicher(t).replace(/\[Partner\]/g, "<b>" + sicher(A.er) + "</b>");
    const rolle = (n) => (f[n ? "gelb" : "blau"] ? '<p class="rolle ' + (n ? "warm" : "blau") + '">' + mit(f[n ? "gelb" : "blau"]) + "</p>" : "");
    const farbe = (n) => '<b class="' + (n ? "warm" : "blau") + '">' + (n ? "Gelb" : "Blau") + "</b>";
    return "<p>" + mit(f.start) + "</p>" + (A.allein ? rolle(0) + rolle(1) : '<p class="wer">Du bist ' + farbe(A.seite) + ", " + sicher(A.er) + " ist " + farbe(1 - A.seite) + ".</p>" + rolle(A.seite)) +
      (f.regel ? '<p class="regel"><small>Gut zu wissen</small>' + sicher(f.regel) + "</p>" : "");
  }
  // Wer bekommt hier überhaupt noch etwas
  function belohnung() {
    const t = A.allein ? "" : hab && erHat ? "Ihr habt das Rätsel beide bereits gelöst. Ihr könnt es nochmals spielen, aber dafür gibt es keine neuen Funde oder Erinnerungen."
      : hab ? "Du hast den Fund bereits in deinem Notizbuch. Du hilfst " + A.er + ", die Belohnung ist diesmal nicht für dich."
      : erHat ? A.er + " kennt das Rätsel bereits und hilft dir. Neue Hinweise bekommst nur du." : "";
    return t ? '<p class="klein">' + sicher(t) + "</p>" : "";
  }
  function startText() {
    const w = $("wartet"); if (!w || A.laeuft) return;
    const los = $("los"); if (los) { los.disabled = gegangen; los.textContent = bereit && !A.allein ? "Nicht mehr bereit" : los.dataset.t; }
    w.textContent = A.allein ? "Du spielst allein."
      : gegangen ? A.er + " ist zurück ins Haus gegangen."
      : !erDa ? "Warte auf " + A.er + " …"
      : bereit ? "Du bist bereit. Wir warten noch auf " + A.er + "."
      : erBereit ? A.er + " ist bereit und wartet auf dich." : A.er + " ist da, aber noch nicht bereit.";
  }

  // ---------- Chat ----------
  function gesagt(wer, t, name) {
    const d = document.createElement("div"); d.className = wer;
    d.innerHTML = (wer === "spiel" ? "" : "<b>" + sicher(wer === "ich" ? "Du" : name || A.er) + "</b>") + sicher(t);
    $("verlauf").appendChild(d);
    while ($("verlauf").children.length > 20) $("verlauf").firstChild.remove();
    chatRollen($("verlauf"));
    if (def.sagt && A.host && A.geht()) { def.sagt(A.s, wer === "ich" ? A.seite : 1 - A.seite, t); dreckig = true; }
  }
  A.notiz = (t) => gesagt("spiel", t);
  function schicken() {
    const e = $("eingabe"), t = e.value.trim();
    if (!t || e.disabled) return;
    if (chatPruefen()) return false;               // bleibt stehen, damit man es umschreiben kann
    e.value = ""; A.senden("sagt", { text: t, name: NAME }); gesagt("ich", t);
  }
  // Verbietet ein Rätsel Wörter, geht der Satz nicht hinaus. Schon beim Tippen steht da, welches stört.
  function chatPruefen() {
    const wort = def.verboten && A.geht() && def.verboten(A.s, $("eingabe").value) || "";
    $("reden").classList.toggle("nein", !!wort); $("sperrwort").textContent = wort ? "«" + wort + "» ist verboten. Umschreib es anders." : "";
    return wort;
  }
  let sperrGrund = null;
  function chatSperre() {
    const zu = A.laeuft && (!def.chatImmer || (def.stumm && A.s && def.stumm(A.s)));
    if (sperrGrund === zu) return; sperrGrund = zu;
    $("eingabe").disabled = $("schick").disabled = zu;
    $("eingabe").placeholder = zu ? (def.chatImmer ? "Gerade darfst du nichts verraten" : "Während des Spiels gesperrt")
                                  : (def.chatText || "Schreiben und Enter");
  }

  // ---------- Töne ----------
  let ac = null;
  function tonAn() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {} }
  A.ton = function (f, dauer, art, laut, bis) {
    if (!ac) return;
    try {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = art || "sine"; o.frequency.setValueAtTime(f, t);
      if (bis) o.frequency.exponentialRampToValueAtTime(bis, t + dauer);
      g.gain.setValueAtTime((laut || .12) * (A.RUHIG ? .4 : 1) * A.LAUT, t); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + dauer);
    } catch (e) {}
  };
  A.klang = (fs, ab) => fs.forEach((f, i) => setTimeout(() => A.ton(f, .35, "triangle", .1), i * ab * 1000));
  // Einmal reagieren, sobald sich ein Wert im Stand ändert — auf beiden Seiten
  const gemerkt = {};
  A.wenn = function (name, wert, tun) {
    const v = gemerkt[name]; gemerkt[name] = wert;
    if (v !== undefined && v !== wert) tun(wert, v);
  };

  // ---------- Zeichenhilfen ----------
  A.text = function (t, x, y, gr, farbe, wo, fett) {
    c.font = (fett ? "600 " : "") + gr + "px -apple-system, 'Segoe UI', sans-serif";
    c.fillStyle = farbe || "#ded6c2"; c.textAlign = wo || "center"; c.textBaseline = "middle"; c.fillText(t, x, y);
  };
  A.absatz = function (t, x, y, breit, gr, farbe, abstand) {
    c.font = gr + "px -apple-system, 'Segoe UI', sans-serif"; let z = "";
    t.split(" ").forEach((w) => {
      if (z && c.measureText(z + " " + w).width > breit) { A.text(z, x, y, gr, farbe, "left"); y += abstand || gr * 1.35; z = w; }
      else z = z ? z + " " + w : w;
    });
    A.text(z, x, y, gr, farbe, "left"); return y + (abstand || gr * 1.35);
  };
  A.kasten = function (x, y, b, h, r, voll, rand, dick) {
    c.beginPath(); c.roundRect(x, y, b, h, r);
    if (voll) { c.fillStyle = voll; c.fill(); }
    if (rand) { c.strokeStyle = rand; c.lineWidth = dick || 2; c.stroke(); }
  };
  A.kreis = function (x, y, r, voll, rand, dick) {
    c.beginPath(); c.arc(x, y, r, 0, 7);
    if (voll) { c.fillStyle = voll; c.fill(); }
    if (rand) { c.strokeStyle = rand; c.lineWidth = dick || 2; c.stroke(); }
  };
  A.strich = function (ps, farbe, dick) {
    c.beginPath(); ps.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.strokeStyle = farbe; c.lineWidth = dick; c.lineCap = c.lineJoin = "round"; c.stroke();
  };
  A.balken = function (x, y, b, h, anteil, farbe) {
    A.kasten(x, y, b, h, h / 2, "rgba(0,0,0,.55)", "#4a4335", 1);
    const w = Math.max(0, Math.min(1, anteil)) * (b - 4);
    if (w > 2) A.kasten(x + 2, y + 2, w, h - 4, (h - 4) / 2, farbe);
  };
  // Knopf auf der Zeichenfläche, k ist { x, y, b, h }
  A.drin = (k, x, y) => x > k.x && y > k.y && x < k.x + k.b && y < k.y + k.h;
  A.knopf = function (k, t, an, gr) {
    const u = A.maus && A.drin(k, ...A.maus);
    A.kasten(k.x, k.y, k.b, k.h, 8, an ? "#c9a06a" : u ? "#54441a" : "#3a2f12", "#7a6230", 2);
    A.text(t, k.x + k.b / 2, k.y + k.h / 2 + 1, gr || 17, an ? "#1a1510" : "#f0c173", "center", true);
  };
  // Meldung in der Mitte, zum Beispiel zwischen zwei Runden
  A.meldung = function (t, klein, y) {
    y = y || 280; A.kasten(230, y - 50, 540, 100, 14, "rgba(16,14,11,.95)", "#c9a06a", 2);
    A.text(t, 500, klein ? y - 16 : y, 27, "#ffe2a0", "center", true); if (klein) A.text(klein, 500, y + 22, 17, "#ded6c2");
  };
  const bilder = {};
  A.lade = function (pfad) {
    if (!bilder[pfad]) { const b = new Image(); b.src = pfad; bilder[pfad] = b; }
    const b = bilder[pfad]; return b.complete && b.naturalWidth ? b : null;
  };
  // Die Figuren. Alle Bilder haben denselben Rahmen, siehe FIGUREN im Haus.
  const FIGUREN = { chase: "delsyn", logan: "logan", figur3: "gerda", figur4: "valentin", figur5: "maryama", figur6: "veronika" };
  const RAHMEN = { hoch: 1.184, seiten: 378 / 640, anker: 0.386 };
  // was: "stehen", "gehen1", "gehen2" oder "sprung". gespiegelt: ein Spiegelbild, dort sieht man dieselbe Körperseite wie davor
  A.figurMalen = function (welche, x, y, h, rechts, was, gespiegelt) {
    const datei = FIGUREN[welche] || FIGUREN.chase;
    if (!was) {                       // im Stehen blinzelt jede in ihrem Takt
      const t = (performance.now() / 1000 + datei.length * 1.7 + datei.charCodeAt(0)) % 11;
      was = !A.RUHIG && [1.4, 5.2, 8.7, 9].some((an) => t > an && t < an + .14) ? "zu" : "stehen";
    }
    const pfad = (p) => A.lade("../bilder/figuren/" + datei + "-" + p + ".webp"), seite = !!rechts !== !!gespiegelt && /delsyn|logan|veronika/.test(datei) ? "-r" : "",      // die rechte Seite sieht bei ihnen anders aus, siehe seitenBild im Haus
      b = pfad(was + seite) || pfad(was) || pfad("stehen");
    if (!b) return;
    const hh = h * RAHMEN.hoch, bb = hh * RAHMEN.seiten;
    c.save(); c.translate(x, y); if (rechts) c.scale(-1, 1);
    c.drawImage(b, -RAHMEN.anker * bb, -hh, bb, hh); c.restore();
  };

  // ---------- Bühne ----------
  let mass = { m: 1, x: 0, y: 0 };
  function groesse() {
    const r = $("feld").getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    bild.width = Math.max(1, r.width * d); bild.height = Math.max(1, r.height * d);
    const m = Math.min(bild.width / B, bild.height / H);
    mass = { m, x: (bild.width - B * m) / 2, y: (bild.height - H * m) / 2, d };
  }
  function zeichnen(t) {
    requestAnimationFrame(zeichnen);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#0a0908"; c.fillRect(0, 0, bild.width, bild.height);
    if (hinter && hinter.complete && hinter.naturalWidth) {
      const [, x, y, b, h] = def.bild, W = hinter.naturalWidth / 100, V = hinter.naturalHeight / 100;
      const m = Math.max(bild.width / (b * W), bild.height / (h * V)), bw = bild.width / m, bh = bild.height / m;
      c.drawImage(hinter, x * W + (b * W - bw) / 2, y * V + (h * V - bh) / 2, bw, bh, 0, 0, bild.width, bild.height);
      c.fillStyle = "rgba(8,7,6," + (def.dunkel === undefined ? .72 : def.dunkel) + ")"; c.fillRect(0, 0, bild.width, bild.height);
    }
    if (!A.s) return;
    c.setTransform(mass.m, 0, 0, mass.m, mass.x, mass.y);
    def.malen(c, A.s, t / 1000);
    if (A.laeuft) { $("stand").innerHTML = def.kopf(A.s); chatSperre(); }
  }
  let zuvor = 0;
  function takt() {
    const t = performance.now(), dt = Math.min(.1, (t - zuvor) / 1000); zuvor = t;
    if (A.host && A.geht()) {
      if (A.allein && def.bot) def.bot(A.s, dt, 1 - A.seite);
      if (def.schritt) { def.schritt(A.s, dt); if (def.schritt.length && !def.ruhend) dreckig = true; }
      if (A.s.fertig) { ende(); return; }
    }
    if (A.host && A.s && ((dreckig && t - zuletztGesendet > TAKT) || t - zuletztGesendet > 1000)) {
      zuletztGesendet = t; dreckig = false; A.senden("stand", { s: A.s, runde });
    }
    if (A.pause) pauseText();
    else if (!A.allein && A.laeuft && letzteSicht && Date.now() - letzteSicht > WEG_NACH) pausieren();
  }

  A.starten = function (d) {
    def = d; document.title = d.titel;
    document.body.innerHTML = '<div id="kopf"><span id="stand"></span><span id="rechts"></span></div>' +
      '<div id="feld"><canvas id="bild" tabindex="0" style="outline:none"></canvas><div id="tafel"><div id="karte"></div></div><div id="dialog"></div></div>' +
      '<div id="chat"><div id="verlauf"></div><div id="sperrwort" role="alert"></div><div id="reden"><input id="eingabe"><button id="schick">Senden</button></div></div>';
    bild = $("bild"); c = A.c = bild.getContext("2d");
    if (d.bild) { hinter = new Image(); hinter.src = "../bilder/" + d.bild[0]; }
    addEventListener("resize", groesse); groesse();
    const ort = (e) => { const r = bild.getBoundingClientRect(); return [((e.clientX - r.left) * mass.d - mass.x) / mass.m, ((e.clientY - r.top) * mass.d - mass.y) / mass.m]; };
    bild.addEventListener("pointerdown", (e) => { bild.focus(); if (A.geht() && d.druck) d.druck(...ort(e)); e.preventDefault(); });
    addEventListener("pointermove", (e) => { A.maus = ort(e); if (A.geht() && d.zieh) d.zieh(...A.maus); });
    ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, (e) => { if (A.geht() && d.los) d.los(...ort(e)); }));
    const unten = new Map();                             // was gerade gedrückt ist
    const loslassen = () => { if (d.taste && A.geht()) unten.forEach((pfeil, name) => d.taste(name, false, pfeil)); unten.clear(); if (d.loslassen) d.loslassen(); };
    const taste = (an) => (e) => {
      if (e.target && e.target.id === "eingabe") return;
      if (an && e.key === "Escape") { if (dialogOffen() && !dialogFest) dialogZu(); else verlassen(); return; }
      if (e.target && e.target.tagName === "BUTTON") return;
      if (!A.geht() || dialogOffen() || !d.taste || e.repeat) return;
      const k = { ArrowLeft: "a", ArrowRight: "d", ArrowUp: "w", ArrowDown: "s" }[e.key];
      const name = (k || e.key).toLowerCase(); if (an) unten.set(name, !!k); else unten.delete(name);
      d.taste(name, an, !!k); if (e.key === " " || k) e.preventDefault();
    };
    addEventListener("keydown", taste(true)); addEventListener("keyup", taste(false));
    addEventListener("blur", loslassen);
    const insSpiel = () => { try { bild.focus(); } catch (e) {} };
    $("eingabe").addEventListener("input", chatPruefen);
    window.chatOeffnen = chatFeld({ felder: [$("eingabe")], schicken: () => { const nein = schicken() === false; setTimeout(nein ? () => $("eingabe").focus() : insSpiel, 0); }, loslassen, gesperrt: dialogOffen });
    $("schick").onclick = () => { schicken(); insSpiel(); };
    $("rechts").innerHTML = (A.allein ? "" : 'Du bist <span class="' + (A.seite ? "warm" : "blau") + '">' + (A.seite ? "Gelb" : "Blau") + "</span>") + '<button id="hilfe-knopf">Hilfe</button>';
    $("hilfe-knopf").onclick = hilfe;
    // Der Knopf «Verlassen» liegt im Haus, gefragt wird hier
    addEventListener("message", (e) => { if (e.source === window.parent && e.data && e.data.verlassen) { melden({ art: "gehoert" }); verlassen(); } });
    chatSperre();
    tafel("<h2>" + d.titel + "</h2>" + startTafel(d.id) + belohnung() + '<p class="klein" id="wartet"></p>',
      [[A.allein ? "Anfangen" : "Bereit", klar, true], ["Zurück ins Haus", hinaus]]);
    verbinden(); setInterval(takt, 33); requestAnimationFrame(zeichnen);
  };
  // für den Prüflauf
  A.def = () => def;
  return A;
})();
A.zufall = (n) => Math.floor(Math.random() * n);
A.mischen = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = A.zufall(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
