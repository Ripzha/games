// ======================================================================
// Die gemeinsame Grundlage aller Aufgaben in diesem Ordner
//
//    Eine Aufgabe beschreibt nur noch sich selbst: wie der Stand am
//    Anfang aussieht, was ein Zug bewirkt und wie man ihn zeichnet.
//    Verbindung, Chat, Tafeln und das Alleinspielen stehen hier.
//
//    Wer die kleinere Kennung hat, führt den Stand (host). Der andere
//    schickt seine Züge und bekommt den Stand zurück. Gespielt wird immer
//    zu zweit. Springt einer ab, wartet der andere oder geht ins Haus.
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
  const B = 1000, H = 560, TAKT = 100, WEG_NACH = 12000;

  const A = {
    B, H, s: null, allein: !KANAL, laeuft: false,
    host: !KANAL || String(ICH) < String(PARTNER),
    seite: !KANAL || String(ICH) < String(PARTNER) ? 0 : 1,
    FARBE: ["#8cc3e6", "#f0c173"],
    RUHIG: q.get("ruhig") === "1",
    figur: [], er: (q.get("partnername") || "der andere").slice(0, 20)
  };
  A.figur[A.seite] = q.get("figur") || "chase";
  A.figur[1 - A.seite] = q.get("partnerfigur") || (A.figur[A.seite] === "logan" ? "chase" : "logan");
  A.darf = (seite) => A.allein || seite === A.seite;
  // Wie die Seite in Texten heisst
  A.werIst = (seite) => A.allein ? (seite ? "Gelb" : "Blau") : seite === A.seite ? "du" : A.er;

  let hab = q.get("hab") === "1";      // den Fund hat diese Figur schon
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
        letzteSicht = Date.now();
        if (!erDa) { erDa = true; startText(); }
        $("hinweis").classList.remove("auf");
        tun(payload);
      });
      an("hallo", (p) => { erBereit = p.bereit === runde + 1; startText(); vielleichtLos(); });
      an("stand", standBekommen);
      an("tu", (p) => { if (A.host && A.laeuft && p.runde === runde) { def.tu(A.s, 1 - A.seite, p.zug); dreckig = true; } });
      an("sagt", (p) => gesagt("er", String(p.text).slice(0, 120), p.name));
      an("weg", () => { letzteSicht = 1; erDa = false; });
      an("frei", (p) => { if (hoerer[p.art]) hoerer[p.art](p.nutz); });
      kanal.subscribe();
      setInterval(() => A.senden("hallo", { bereit: bereit ? runde + 1 : 0 }), 1000);
      addEventListener("pagehide", () => A.senden("weg", {}));
    } catch (e) { kanal = null; }
  }
  A.frei = (art, nutz) => A.senden("frei", { art, nutz });

  function standBekommen(p) {
    if (A.host || p.runde <= beendet) return;
    if (!A.laeuft) { if (p.s.fertig) return; losgehen(p.runde); }
    A.s = p.s;
    if (p.s.fertig) ende();
  }

  // Ein Zug. Der Führende wendet ihn an, der andere schickt ihn hin.
  A.tu = function (zug) {
    if (!A.laeuft || !A.s || A.s.fertig) return;
    if (A.host) { def.tu(A.s, zug.als === undefined || !A.allein ? A.seite : zug.als, zug); dreckig = true; }
    else A.senden("tu", { zug, runde });
  };

  // ---------- Ablauf ----------
  function losgehen(nr) {
    runde = nr; bereit = erBereit = false; A.laeuft = true;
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
    bereit = true; tonAn();
    A.senden("hallo", { bereit: runde + 1 });
    if (!A.allein) startText();
    vielleichtLos();
  }
  function ende() {
    if (!A.laeuft) return;
    A.laeuft = false; beendet = runde;
    if (A.host) { zuletztGesendet = 0; A.senden("stand", { s: A.s, runde }); }
    chatSperre();
    const gut = A.s.fertig === "gut", f = typeof FUNDE !== "undefined" && FUNDE[def.id];
    const hatte = hab; if (gut) hab = true;
    if (gut) { melden({ art: "geloest", schluessel: KANAL ? KANAL + "#" + runde : "" }); A.klang([523, 659, 784, 1047], .11); }
    else A.klang([220, 196, 165], .16);
    tafel("<h2>" + (gut ? (f && f.gut || "Geschafft") : "Nochmal") + "</h2>" +
      (gut ? (!f ? "" : hatte ? "<p>Den Fund von hier hast du schon: <b class=\"warm\">" + f.titel + "</b>. Der Barkeeper sagt dir gern etwas dazu." + fundZahl(def.id) + "</p>"
                 : '<p class="fund"><small>Gemeinsamer Fund</small><b>' + f.titel + "</b>" + f.text + fundZahl(def.id) + "</p>")
           : "<p>" + (f && f.fehl || def.verloren(A.s)) + "</p>") + '<p class="klein" id="wartet"></p>',
      [[gut ? "Noch einmal spielen" : "Nochmal versuchen", klar], ["Zurück ins Haus", () => melden({ art: "fertig" })]]);
  }
  function tafel(html, knoepfe) {
    $("karte").innerHTML = html;
    const l = document.createElement("div");
    knoepfe.forEach(([t, tun], i) => {
      const b = document.createElement("button"); b.textContent = t; b.onclick = tun; if (!i) b.id = "los"; l.appendChild(b);
    });
    $("karte").appendChild(l);
    $("tafel").classList.remove("weg");
    startText();
  }
  // Starttafel aus funde.js, mit dem Namen des Mitspielers und der eigenen Rolle
  function startTafel(id) {
    const f = FUNDE[id], mit = (t) => sicher(t).replace(/\[Partner\]/g, "<b>" + sicher(A.er) + "</b>");
    const rolle = (n) => (f[n ? "gelb" : "blau"] ? '<p class="rolle ' + (n ? "warm" : "blau") + '">' + mit(f[n ? "gelb" : "blau"]) + "</p>" : "");
    return "<p>" + mit(f.start) + "</p>" + (A.allein ? rolle(0) + rolle(1) : rolle(A.seite));
  }
  function startText() {
    const w = $("wartet"); if (!w || A.laeuft) return;
    $("los").disabled = bereit && !A.allein;
    w.textContent = A.allein ? "Du spielst allein."
      : !erDa ? "Warte auf " + A.er + " …"
      : bereit ? "Warte, bis " + A.er + " auch so weit ist …"
      : erBereit ? A.er + " ist bereit und wartet auf dich." : A.er + " ist da.";
  }

  // ---------- Chat ----------
  function gesagt(wer, t, name) {
    const d = document.createElement("div"); d.className = wer;
    d.innerHTML = (wer === "spiel" ? "" : "<b>" + sicher(wer === "ich" ? "Du" : name || A.er) + "</b>") + sicher(t);
    $("verlauf").appendChild(d);
    while ($("verlauf").children.length > 20) $("verlauf").firstChild.remove();
    $("verlauf").scrollTop = 1e6;
    if (def.sagt && A.host && A.laeuft) { def.sagt(A.s, wer === "ich" ? A.seite : 1 - A.seite, t); dreckig = true; }
  }
  A.notiz = (t) => gesagt("spiel", t);
  function schicken() {
    const e = $("eingabe"), t = e.value.trim().slice(0, 120);
    if (!t || e.disabled) return;
    e.value = ""; A.senden("sagt", { text: t, name: NAME }); gesagt("ich", t);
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
      g.gain.setValueAtTime((laut || .12) * (A.RUHIG ? .4 : 1), t); g.gain.exponentialRampToValueAtTime(.0001, t + dauer);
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
  // was: "stehen", "gehen1", "gehen2" oder "sprung"
  A.figurMalen = function (welche, x, y, h, rechts, was) {
    const datei = FIGUREN[welche] || FIGUREN.chase;
    if (!was) {                       // im Stehen blinzelt jede in ihrem Takt
      const t = (performance.now() / 1000 + datei.length * 1.7 + datei.charCodeAt(0)) % 11;
      was = !A.RUHIG && [1.4, 5.2, 8.7, 9].some((an) => t > an && t < an + .14) ? "zu" : "stehen";
    }
    const pfad = (p) => A.lade("../bilder/figuren/" + datei + "-" + p + ".webp"), b = pfad(was) || pfad("stehen");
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
    if (A.host && A.laeuft) {
      if (A.allein && def.bot) def.bot(A.s, dt, 1 - A.seite);
      if (def.schritt) { def.schritt(A.s, dt); if (def.schritt.length && !def.ruhend) dreckig = true; }
      if (A.s.fertig) { ende(); return; }
    }
    if (A.host && A.s && ((dreckig && t - zuletztGesendet > TAKT) || t - zuletztGesendet > 1000)) {
      zuletztGesendet = t; dreckig = false; A.senden("stand", { s: A.s, runde });
    }
    if (!A.allein && A.laeuft && letzteSicht && Date.now() - letzteSicht > WEG_NACH && !$("hinweis").classList.contains("auf")) {
      $("hinweis").innerHTML = sicher(A.er) + " ist weg. Kommt niemand zurück, versucht es später nochmals. "; const b = document.createElement("button");
      b.textContent = "Zurück ins Haus"; b.onclick = () => melden({ art: "fertig" }); $("hinweis").appendChild(b); $("hinweis").classList.add("auf");
    }
  }

  A.starten = function (d) {
    def = d; document.title = d.titel;
    document.body.innerHTML = '<div id="kopf"><span id="stand"></span><span id="rechts"></span></div>' +
      '<div id="feld"><canvas id="bild" tabindex="0" style="outline:none"></canvas><div id="hinweis"></div><div id="tafel"><div id="karte"></div></div></div>' +
      '<div id="chat"><div id="verlauf"></div><div id="reden"><input id="eingabe" maxlength="80"><button id="schick">Senden</button></div></div>';
    bild = $("bild"); c = A.c = bild.getContext("2d");
    if (d.bild) { hinter = new Image(); hinter.src = "../bilder/" + d.bild[0]; }
    addEventListener("resize", groesse); groesse();
    const ort = (e) => { const r = bild.getBoundingClientRect(); return [((e.clientX - r.left) * mass.d - mass.x) / mass.m, ((e.clientY - r.top) * mass.d - mass.y) / mass.m]; };
    bild.addEventListener("pointerdown", (e) => { bild.focus(); if (A.laeuft && A.s && d.druck) d.druck(...ort(e)); e.preventDefault(); });
    addEventListener("pointermove", (e) => { A.maus = ort(e); if (A.laeuft && A.s && d.zieh) d.zieh(...A.maus); });
    ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, (e) => { if (A.laeuft && A.s && d.los) d.los(...ort(e)); }));
    const taste = (an) => (e) => {
      if (e.target && e.target.id === "eingabe") { if (an && e.key === "Enter") { e.preventDefault(); schicken(); } return; }
      if (an && e.key === "Escape") { melden({ art: "fertig" }); return; }
      if (e.target && e.target.tagName === "BUTTON") return;
      if (!A.laeuft || !A.s || !d.taste || e.repeat) return;
      const k = { ArrowLeft: "a", ArrowRight: "d", ArrowUp: "w", ArrowDown: "s" }[e.key];
      d.taste((k || e.key).toLowerCase(), an, !!k); if (e.key === " " || k) e.preventDefault();
    };
    addEventListener("keydown", taste(true)); addEventListener("keyup", taste(false));
    addEventListener("blur", () => { if (d.loslassen) d.loslassen(); });
    $("schick").onclick = schicken;
    $("rechts").innerHTML = A.allein ? "" : 'Du bist <span class="' + (A.seite ? "warm" : "blau") + '">' + (A.seite ? "Gelb" : "Blau") + "</span>";
    chatSperre();
    tafel("<h2>" + d.titel + "</h2>" + startTafel(d.id) + '<p class="klein" id="wartet"></p>',
      [["Anfangen", klar], ["Zurück ins Haus", () => melden({ art: "fertig" })]]);
    verbinden(); setInterval(takt, 33); requestAnimationFrame(zeichnen);
  };
  // für den Prüflauf
  A.def = () => def;
  return A;
})();
A.zufall = (n) => Math.floor(Math.random() * n);
A.mischen = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = A.zufall(i + 1); [l[i], l[j]] = [l[j], l[i]]; } return l; };
