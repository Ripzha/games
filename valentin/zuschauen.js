// ======================================================================
// Zuschauen
//
//    Die Spielleitung öffnet das Haus mit ?admin. Sie sieht es von aussen,
//    ohne eigene Figur, und niemand sieht sie. Klickt sie jemanden an,
//    sieht sie dessen Seite so, wie er sie gerade sieht, auch mitten im
//    Rätsel und mit seinem Mauszeiger.
//
//    Es wird kein Bildschirm aufgenommen. Übertragen wird nur diese eine
//    Seite: ihr Aufbau ohne Skripte und dazu die gezeichneten Flächen als
//    Bilder. Andere Fenster und Programme kommen nie mit.
//
//    Nie übertragen werden Passwörter. Alles andere sieht die Spielleitung,
//    auch Notizbuch und Stimmen. So hat Knox es am 29.12.2026 entschieden.
//
//    Wer zuschauen darf, entscheidet die Datenbank (admin.sql). Den
//    Namen des Kanals erfahren nur die Spielleitung und dieser Spieler.
//    Die Bilder gehen direkt von Browser zu Browser. Wo das nicht geht,
//    laufen sie kleiner und seltener über Supabase.
//
//    Kanal schau-…, Ereignisse:
//      lebt      Spielleitung, alle 4 Sekunden. neu: alles nochmals schicken
//      angebot   Spieler, antwort: Spielleitung   (direkte Verbindung)
//      bild      Spieler, wenn es nicht direkt geht
//      ende      Spielleitung
// ======================================================================
"use strict";
const SCHAU_WEGE = { iceServers: [{ urls: ["stun:stun.cloudflare.com:3478", "stun:stun.l.google.com:19302"] }] };
const SCHAU_DIREKT = { takt: 170, breit: 900, guete: .55 }, SCHAU_FUNK = { takt: 1500, breit: 620, guete: .4 };

// Wartet, bis alle Wege gesammelt sind, dann reicht eine einzige Nachricht
const schauGesammelt = (pc) => new Promise((fertig) => {
  if (pc.iceGatheringState === "complete") return fertig();
  setTimeout(fertig, 2500);
  pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") fertig(); });
});

// ----------------------------------------------------------------------
// Beim Spieler
// ----------------------------------------------------------------------
let schau = null;                        // { k, pc, dc, lebt, seiten, bilder }
let schauFragt = false;

async function schauGefragt() {
  if (ADMIN || schau || schauFragt || !netzDarf()) return;
  schauFragt = true;
  const name = await rundeRuf("valentin_schau", {});
  schauFragt = false;
  if (!name || name === "offline" || schau) return;
  const s = schau = { k: inventarKlient.channel("schau-" + name), lebt: Date.now(), seit: Date.now(), seiten: {}, bilder: {}, nr: 0 };
  s.k.on("broadcast", { event: "lebt" }, ({ payload }) => { s.lebt = Date.now(); if (payload && payload.neu) schauAlles(s); });
  s.k.on("broadcast", { event: "ende" }, () => schauAus(s));
  s.k.on("broadcast", { event: "antwort" }, ({ payload }) => { if (s.pc) s.pc.setRemoteDescription(payload.sdp).catch(() => {}); });
  s.k.subscribe((stand) => { if (stand === "SUBSCRIBED" && !s.los) { s.los = true; schauDirekt(s); schauTakt(s); } });
}
const schauAlles = (s) => { s.seiten = {}; s.bilder = {}; };
function schauAus(s) {
  if (schau !== s) return;
  schau = null;
  clearTimeout(s.uhr);
  try { if (s.pc) s.pc.close(); } catch (e) {}
  try { inventarKlient.removeChannel(s.k); } catch (e) {}
}
async function schauDirekt(s) {
  if (typeof RTCPeerConnection === "undefined") return;
  try {
    const pc = s.pc = new RTCPeerConnection(SCHAU_WEGE), dc = pc.createDataChannel("bild");
    dc.onopen = () => { s.dc = dc; schauAlles(s); };
    dc.onclose = () => { if (s.dc === dc) { s.dc = null; schauAlles(s); } };
    await pc.setLocalDescription(await pc.createOffer());
    await schauGesammelt(pc);
    if (schau === s) s.k.send({ type: "broadcast", event: "angebot", payload: { sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } } });
  } catch (e) {}
}

function schauTakt(s) {
  if (schau !== s) return;
  if (Date.now() - s.lebt > 15000) { schauAus(s); return; }
  const direkt = s.dc && s.dc.readyState === "open", art = direkt ? SCHAU_DIREKT : SCHAU_FUNK;
  s.uhr = setTimeout(() => schauTakt(s), art.takt);
  if (direkt && s.dc.bufferedAmount > 30000) return;                 // die Leitung ist noch voll
  if (!direkt && Date.now() - (s.voll || 0) > 9000) { s.voll = Date.now(); schauAlles(s); }   // hier geht auch einmal etwas verloren
  try {
    const m = { seiten: {}, bilder: {}, zu: document.visibilityState === "hidden", maus: s.maus || null };
    schauSeite(document, "", s, m, art);
    const roh = JSON.stringify(m);
    if (roh === s.roh && Date.now() - s.zuletzt < 2000) return;
    s.roh = roh; s.zuletzt = Date.now();
    if (direkt) {
      const nr = ++s.nr, teile = Math.ceil(roh.length / 15000);
      for (let i = 0; i < teile; i++) s.dc.send(nr + "|" + i + "|" + teile + "|" + roh.slice(i * 15000, (i + 1) * 15000));
    } else if (roh.length < 240000) s.k.send({ type: "broadcast", event: "bild", payload: m });
  } catch (e) {}
}

// Eine Seite abschreiben. weg sagt, in welchem Rahmen sie steckt, "" ist das Haus.
const schauLeer = document.implementation.createHTMLDocument("");      // hier lädt nichts nach
const schauFlaeche = document.createElement("canvas");
function schauSeite(doc, weg, s, m, art) {
  const win = doc.defaultView, wurzel = doc.documentElement, klon = schauLeer.importNode(wurzel, true);
  if (win.__schau !== s) {
    win.__schau = s;
    win.addEventListener("pointermove", (e) => { s.maus = [weg, Math.round(e.clientX), Math.round(e.clientY)]; }, { passive: true });
  }
  const a = [wurzel, ...wurzel.querySelectorAll("*")], b = [klon, ...klon.querySelectorAll("*")], fort = [];
  let nr = 0;
  a.forEach((el, i) => {
    const k = b[i], t = el.tagName;
    if (t === "SCRIPT" || t === "NOSCRIPT" || t === "META" || t === "BASE" || t === "TITLE") { fort.push(k); return; }
    if (el.scrollTop > 0) k.setAttribute("data-rolle", Math.round(el.scrollTop));
    if (t === "CANVAS") {
      const n = weg + "/" + nr++;
      k.setAttribute("data-bild", n);
      if (!el.clientWidth || !el.width || (!weg && partnerImSpiel())) return;      // liegt unter dem Rätsel
      const m1 = Math.min(1, art.breit / el.width);
      schauFlaeche.width = Math.max(1, Math.round(el.width * m1)); schauFlaeche.height = Math.max(1, Math.round(el.height * m1));
      schauFlaeche.getContext("2d").drawImage(el, 0, 0, schauFlaeche.width, schauFlaeche.height);
      const url = schauFlaeche.toDataURL("image/jpeg", art.guete);
      if (s.bilder[n] !== url) { s.bilder[n] = url; m.bilder[n] = url; }
    } else if (t === "IFRAME") {
      const n = weg + "/r" + nr++;
      ["src", "srcdoc"].forEach((x) => k.removeAttribute(x));
      k.setAttribute("data-rahmen", n);
      let innen = null; try { innen = el.contentDocument; } catch (e) {}
      if (el.clientWidth && innen && innen.body && innen.body.children.length) schauSeite(innen, n, s, m, art);
    } else if (t === "INPUT" || t === "TEXTAREA") {
      const geheim = el.type === "password" || el.classList.contains("pw"), wert = geheim ? "•".repeat(el.value.length) : el.value;
      if (t === "TEXTAREA") k.textContent = wert; else if (el.type !== "checkbox") k.setAttribute("value", wert);
      if (geheim) k.setAttribute("type", "text");
      if (el.type === "checkbox") k.toggleAttribute("checked", el.checked);
    }
  });
  fort.forEach((k) => k.remove());
  const h = klon.outerHTML, g = win.innerWidth + "x" + win.innerHeight;
  if (s.seiten[weg] === h + g) return;
  s.seiten[weg] = h + g;
  m.seiten[weg] = { h, ort: doc.baseURI.split("?")[0], b: win.innerWidth, hh: win.innerHeight, streng: doc.compatMode === "CSS1Compat" };
}

// ----------------------------------------------------------------------
// Bei der Spielleitung
// ----------------------------------------------------------------------
if (ADMIN) (function schauAdmin() {
  // Die Leitung hat ein eigenes Passwort und eine eigene Sitzung (admin.sql).
  // So kann man im selben Browser daneben jede Figur spielen.
  const LEIT_FACH = "valentin_leitung";
  let leitung = ""; try { leitung = localStorage.getItem(LEIT_FACH) || ""; } catch (e) {}
  const leitungMerken = (s) => { leitung = s; try { if (s) localStorage.setItem(LEIT_FACH, s); else localStorage.removeItem(LEIT_FACH); } catch (e) {} };
  const $ = (id) => document.getElementById(id);
  const s = document.createElement("style");
  s.textContent = `
  body.admin #eingabe, body.admin .hinweis, body.admin #umrissfeld { display: none; }
  body.admin #buehne > *:not(canvas) { display: none !important; }
  body.admin #buehne { aspect-ratio: 2.85; }
  body.admin #huelle > h1 { margin: 0 0 10px; color: #f0c173; }
  #admin-leute { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 8px; margin: 0 0 12px; }
  #admin-leute button { display: flex; align-items: center; min-width: 0; padding: 0; overflow: hidden; text-align: left; background: #131210; color: #ded6c2; border: 1px solid #262218; border-radius: 9px; font: 13px/1.35 sans-serif; cursor: pointer; }
  #admin-leute button:disabled { cursor: default; } #admin-leute button:not(:disabled):hover { border-color: #5a4a1c; } #admin-leute button.an { border-color: #f0c173; background: #1f1a10; }
  #admin-leute img { display: block; flex: none; align-self: stretch; width: 68px; height: 78px; object-fit: cover; } #admin-leute button:disabled img { filter: grayscale(.8) brightness(.55); }
  #admin-leute span { min-width: 0; padding: 6px 10px; } #admin-leute b { display: block; font-size: 14px; font-weight: 600; color: #f0c173; } #admin-leute button:disabled b { color: #a39b8a; }
  #admin-leute i { font-style: normal; color: #a39b8a; }
  #admin-schau { display: none; } #admin-schau.auf { display: block; } #admin-schau.auf + #buehne { display: none; }
  #admin-kopf { display: flex; align-items: center; gap: 14px; margin: 0 0 8px; font-size: 14px; color: #ded6c2; } #admin-kopf b { color: #f0c173; font-weight: 500; }
  #admin-kopf button, #admin-tor button { margin-left: auto; padding: 7px 16px; background: #3a2f12; color: #f0c173; border: 1px solid #5a4a1c; border-radius: 6px; font: inherit; cursor: pointer; }
  #admin-feld { position: relative; overflow: hidden; border: 1px solid #5a4a1c; border-radius: 10px; background: #0d0c0b; min-height: 120px; }
  #admin-feld iframe { position: absolute; left: 0; top: 0; border: 0; transform-origin: 0 0; pointer-events: none; }
  #admin-maus { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; border: 2px solid #f0c173; border-radius: 50%; background: rgba(240,193,115,.25); display: none; pointer-events: none; transition: left .15s, top .15s; }
  #admin-tor { max-width: 380px; margin: 60px auto; padding: 22px 24px; background: #131210; border: 1px solid #5a4a1c; border-radius: 12px; } #admin-tor h2 { margin: 0 0 6px; font-size: 19px; font-weight: 500; color: #f0c173; }
  #admin-tor p { margin: 0 0 12px; font-size: 14px; line-height: 1.5; } #admin-tor input { width: 100%; margin: 0 0 10px; padding: 9px 11px; background: #0c0b09; color: #ded6c2; border: 1px solid #3a352c; border-radius: 7px; font: 16px sans-serif; } #admin-tor .sagt { color: #e8907a; min-height: 20px; margin: 0; }
  #admin-spoiler { margin: 22px 0 0; font-size: 14px; line-height: 1.7; color: #ded6c2; } #admin-spoiler summary { cursor: pointer; color: #f0c173; } #admin-spoiler p { margin: 6px 0 0; }
  #admin-szenen { margin: 22px 0 0; font-size: 14px; color: #ded6c2; } #admin-szenen h2 { margin: 0 0 8px; font-size: 17px; font-weight: 500; color: #f0c173; } #admin-szenen p { margin: 0 0 10px; } #admin-szenen label { display: inline-block; margin: 0 16px 6px 0; }
  #admin-szenen select { padding: 5px 8px; background: #131210; color: #ded6c2; border: 1px solid #3a352c; border-radius: 6px; font: inherit; } #admin-szenen button { padding: 7px 14px; margin: 0 4px 6px 0; background: #1f1a10; color: #f0c173; border: 1px solid #5a4a1c; border-radius: 6px; font: inherit; cursor: pointer; } #admin-szenen .leise { color: #a39b8a; }
  #admin-stand { margin: 16px 0 0; font-size: 14px; color: #ded6c2; } #admin-stand h2 { margin: 0 0 8px; font-size: 17px; font-weight: 500; color: #f0c173; } #admin-stand .tab { overflow-x: auto; }
  #admin-stand table { width: 100%; border-collapse: collapse; } #admin-stand th { padding: 6px 10px; text-align: left; font-size: 12px; font-weight: 500; color: #a39b8a; } #admin-stand td { padding: 8px 10px; border-top: 1px solid #262218; vertical-align: top; }
  #admin-stand td b { font-weight: 500; color: #f0c173; } #admin-stand .frei td, #admin-stand .frei b, #admin-stand .spaeter { color: #7d766a; } #admin-stand .ja { color: #8fd49a; } #admin-stand .nein { color: #e8b07a; }
  #admin-stand summary { cursor: pointer; } #admin-stand details p { max-width: 380px; margin: 6px 0; font-size: 13px; line-height: 1.45; } #admin-stand details i { font-style: normal; color: #a39b8a; } #admin-stand .leise { font-size: 13px; color: #a39b8a; } #admin-stand .rand { margin-top: 22px; padding-top: 14px; border-top: 1px solid #262218; } #admin-stand .warnt { color: #e8907a; font-weight: 500; }
  #admin-stand button { padding: 4px 10px; background: transparent; color: #a39b8a; border: 1px solid #3a352c; border-radius: 6px; font: inherit; font-size: 13px; cursor: pointer; } #admin-stand .weiter { padding: 8px 16px; background: #3a2f12; color: #f0c173; border-color: #5a4a1c; font-size: 14px; }
  body.zu #admin-stand, body.zu #admin-szenen, body.zu #admin-spoiler, body.zu #buehne, body.zu #admin-leute, body.zu #admin-schau { display: none; }
  @media (max-width: 760px) { #admin-leute { grid-template-columns: repeat(3, minmax(0, 1fr)); } }`;
  document.head.appendChild(s);
  document.body.classList.add("admin");
  // Ändert sich die Form der Bühne, muss die Zeichenfläche mit, sonst wird das Haus verzerrt
  new ResizeObserver(() => { if (leinwand.clientWidth) groesseAnpassen(); }).observe(leinwand);
  document.querySelector("#huelle > h1").textContent = "Château Le Baux von aussen";
  document.title = "Château Le Baux, Zuschauen";
  const leute = document.createElement("div"), feld = document.createElement("div");
  leute.id = "admin-leute"; feld.id = "admin-schau";
  feld.innerHTML = '<div id="admin-kopf"><b></b><span></span><button type="button">Zurück zum Haus</button></div><div id="admin-feld"></div>';
  $("buehne").before(leute, feld);
  const stand = document.createElement("div"); stand.id = "admin-stand"; $("buehne").after(stand);
  // Hier läuft keine Figur, also hört das Haus auf keine Taste
  ["keydown", "keyup"].forEach((art) => addEventListener(art, (e) => {
    if (art === "keydown" && e.key === "Escape") zu();
    if (!e.target.closest || !e.target.closest("#admin-tor, #admin-stand, #admin-szenen, #admin-spoiler")) e.stopImmediatePropagation();
  }, true));

  // ---------- Wer ist gerade wo ----------
  const da = (f) => Object.values(netzAndere).find((a) => a.figur === f);
  const wer = (f) => { const a = da(f), n = FIGUREN[f].name; return a && a.name !== n ? a.name + " · " + n : n; };
  function treibt(f) {
    const a = da(f);
    if (!a) return belegt[f] ? "offline, läuft allein herum" : "noch frei, läuft allein herum";
    const raum = (RAEUME[a.raum] || {}).name || "", t = a.tut;
    if (t && t.a !== undefined) return "spielt " + (t.a && partnerRaetsel(t.a) ? "«" + partnerTitel(t.a) + "»" : "am Automaten oder im Labyrinth") + (t.m ? " mit " + t.m : "");
    if (t && t.w) return raum + ", sucht jemanden" + (partnerRaetsel(t.w) ? " für «" + partnerTitel(t.w) + "»" : "");
    return raum;
  }
  Object.keys(FIGUREN).forEach((f) => {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.f = f;
    b.innerHTML = '<img src="' + FIGUREN[f].portrait + '" alt=""><span><b>' + FIGUREN[f].name + "</b><i></i></span>";
    b.onclick = () => auf(f);
    leute.appendChild(b);
  });
  setInterval(() => {
    [...leute.children].forEach((b) => {
      const t = treibt(b.dataset.f), i = b.querySelector("i");
      if (i.textContent !== t) i.textContent = t;
      const n = wer(b.dataset.f), k = b.querySelector("b"); if (k.textContent !== n) k.textContent = n;
      b.disabled = !da(b.dataset.f); b.classList.toggle("an", !!blick && blick.f === b.dataset.f);
    });
  }, 400);
  setInterval(belegungLaden, 60000);

  // ---------- Fortschritt und Aktwechsel ----------
  // Nur Zahlen. Wer pausiert, zählt beim Aktwechsel nicht mit, unbesetzte Figuren auch nicht.
  let lage0 = null, sicher = "", sagtStand = "";
  const vor = (s) => (s < 90 ? "gerade eben" : s < 5400 ? "vor " + Math.round(s / 60) + " Min." : s < 129600 ? "vor " + Math.round(s / 3600) + " Std." : "vor " + Math.round(s / 86400) + " Tagen");
  const jeAkt = (n) => [1, 2, 3].map((a) => Math.max(0, Math.min(3, n - 3 * (a - 1))) + "/3");
  async function rufen(wie, was) {
    try { const { data, error } = await inventarKlient.rpc(wie, Object.assign({ p_sitzung: leitung }, was)); return error ? null : data; } catch (e) { return null; }
  }
  async function standHolen() {
    if (!leitung || document.visibilityState === "hidden") return;
    const l = await rufen("valentin_uebersicht", {});
    if (l) { if (lage0 && lage0.runde !== l.runde) spoiler.open = false; lage0 = l; standMalen(); }
    else if (!lage0 && leitung) { const { data, error } = await inventarKlient.rpc("valentin_uebersicht", { p_sitzung: leitung }).then((x) => x, () => ({ error: true })); if (!error && !data) { leitungMerken(""); anmelden("Bitte melde dich nochmals an."); } }
  }
  const brauchtZeit = () => Object.keys(FIGUREN).filter((f) => lage0.spieler[f] && !lage0.spieler[f].pausiert && lage0.spieler[f].hinweise < 3 * lage0.akt);
  function standMalen() {
    const l = lage0, spielt = Object.keys(FIGUREN).filter((f) => l.spieler[f]), dabei = spielt.filter((f) => !l.spieler[f].pausiert), offen = brauchtZeit(), wahl = !l.phase.startsWith("akt") && l.phase !== "ende";
    const alle = Object.keys(FUNDE), zeile = (f) => {
      const s = l.spieler[f], a = da(f), name = "<td><b>" + fzeichen(wer(f)) + "</b></td>";
      if (!s) return "<tr class='frei'>" + name + "<td colspan='8'>noch frei, zählt nicht mit</td></tr>";
      const bereit = s.hinweise >= 3 * l.akt, je = jeAkt(s.hinweise), geloest = s.funde.filter((id) => FUNDE[id]);
      return "<tr" + (s.pausiert ? " class='frei'" : "") + ">" + name + "<td>" + (s.pausiert ? "pausiert" : a ? "online" : "offline, " + vor(s.gesehen)) + "</td><td>" + new Date(s.dabei).toLocaleDateString("de-CH", { day: "numeric", month: "numeric" }) + "</td>" +
        je.map((t, i) => "<td class='" + (i >= l.akt ? "spaeter" : t === "3/3" ? "ja" : "nein") + "'>" + t + "</td>").join("") +
        "<td><details data-f='" + f + "'" + (auf0.has(f) ? " open" : "") + "><summary>" + geloest.length + " von " + alle.length + "</summary>" + [1, 2, 3].map((n) => { const g = alle.filter((id) => RAETSEL_AKT[id] === n), ja = g.filter((id) => geloest.includes(id)), nein = g.filter((id) => !geloest.includes(id));
          return "<p><i>Akt " + n + ", " + ja.length + " von " + g.length + ":</i> " + ja.map((id) => FUNDE[id].name + " ✓").concat(nein.map((id) => "<span class='spaeter'>" + FUNDE[id].name + "</span>")).join(", ") + "</p>"; }).join("") + "</details></td>" +
        "<td>" + (s.funde.includes("tuer") ? "offen" : s.funde.includes("tuercode") ? "Code gelöst" : "zu") + "</td><td>" + (wahl ? (s.gestimmt ? "hat abgestimmt" : "Stimme fehlt") : bereit ? "bereit" : "braucht noch Zeit") +
        " <button type='button' data-p='" + f + "'>" + (s.pausiert ? "wieder dabei" : "pausieren") + "</button></td></tr>";
    };
    const fehltStimme = wahl ? dabei.filter((f) => !l.spieler[f].gestimmt) : [], warnt = wahl ? fehltStimme : offen, w = WEITER[l.phase];
    stand.innerHTML = "<h2>" + PHASE_NAME[l.phase] + (l.phase === "stich" && l.stich > 1 ? " Nr. " + l.stich : "") + " · " + (wahl ? dabei.length - fehltStimme.length + " von " + dabei.length + " haben abgestimmt" : dabei.length - offen.length + " von " + dabei.length + " bereit") + "</h2>" +
      "<div class='tab'><table><tr><th>Spieler</th><th>Zuletzt</th><th>Dabei seit</th><th>Akt 1</th><th>Akt 2</th><th>Akt 3</th><th>Rätsel</th><th>Tür</th><th>Stand</th></tr>" + Object.keys(FIGUREN).map(zeile).join("") + "</table></div>" +
      "<p class='leise'>Die Zahlen je Akt gelten für eigene Erinnerungen und für persönliche Hinweise, beide kommen immer zusammen. Rollen und Texte stehen in dieser Tabelle nicht.</p>" +
      (w ? "<p>" + (sicher === "weiter" ? (warnt.length ? "<b class='warnt'>" + warnt.map((f) => fzeichen(wer(f))).join(", ") + (warnt.length === 1 ? " ist" : " sind") + " noch nicht so weit.</b> " : "") + "Das gilt sofort für alle und lässt sich nicht zurücknehmen. " : "") +
        "<button type='button' class='weiter'>" + (sicher === "weiter" ? "Ja, " + w : w) + "</button>" + (sicher === "weiter" ? " <button type='button' class='doch'>Doch nicht</button>" : "") + "</p>" : "") +
      (l.phase === "stich" && l.stich > 1 && sicher !== "weiter" ? "<p>" + (sicher === "los" ? "<b class='warnt'>Der freie Platz wird unter den Gleichstehenden ausgelost.</b> Die Runde endet damit sofort. <button type='button' class='los'>Ja, auslosen</button> <button type='button' class='doch'>Doch nicht</button>" : "Kommt ihr so nicht weiter? <button type='button' class='los'>Los entscheiden lassen</button>") + "</p>" : "") +
      "<p class='rand'>" + (sicher === "neu" ? "<b class='warnt'>Alle fangen von vorn an.</b> Funde, Erinnerungen und Stimmen dieser Runde zählen nicht mehr, und die beiden werden neu ausgelost. <button type='button' class='neu'>Ja, neue Runde starten</button> <button type='button' class='doch'>Doch nicht</button>" : "<button type='button' class='neu'>Neue Runde starten</button>") + "</p>" + (sagtStand ? "<p>" + sagtStand + "</p>" : "");
    stand.querySelectorAll("[data-p]").forEach((b) => { b.onclick = async () => { b.disabled = true; await rufen("valentin_pause", { p_figur: b.dataset.p, p_an: !l.spieler[b.dataset.p].pausiert }); standHolen(); }; });
    stand.querySelectorAll("details").forEach((d) => { d.ontoggle = () => { if (d.open) auf0.add(d.dataset.f); else auf0.delete(d.dataset.f); }; });
    const weiter = stand.querySelector(".weiter"), doch = stand.querySelector(".doch");
    if (doch) doch.onclick = () => { sicher = ""; standMalen(); };
    [[weiter, "weiter"], [stand.querySelector(".neu"), "neu"], [stand.querySelector(".los"), "los"]].forEach(([knopf, was]) => { if (knopf) knopf.onclick = async () => {
      if (sicher !== was) { sicher = was; sagtStand = ""; standMalen(); return; }
      sicher = ""; knopf.disabled = true;
      const wie = await rufen("valentin_leitung", { p_was: was, p_von: l.phase });
      sagtStand = wie === "ok" ? "" : wie === "gleich" ? "Nochmals Gleichstand. Eine neue Stichwahl ist offen, und alle können wieder abstimmen." : wie === "leer" ? "Es hat noch niemand abgestimmt." : wie === "veraltet" ? "Es war schon weitergeschaltet." : "Das hat gerade nicht geklappt.";
      if ((wie === "ok" || wie === "gleich") && netzKanal) try { netzKanal.send({ type: "broadcast", event: "runde", payload: {} }); } catch (e) {}
      await standHolen(); if (lage0) standMalen();
    }; });
  }
  // ---------- Die drei Schlussszenen zur Probe ----------
  // Öffnet ein eigenes Fenster und hat mit der laufenden Runde nichts zu tun
  const probe = document.createElement("div"); probe.id = "admin-szenen";
  probe.innerHTML = "<h2>Schlussszenen ansehen</h2><p>" + ["Erster Trank", "Zweiter Trank", "Unschuldig 1", "Unschuldig 2"].map((t, i) => "<label>" + t + " <select>" + Object.keys(FIGUREN).map((f, j) => "<option value='" + f + "'" + (i === j ? " selected" : "") + ">" + FIGUREN[f].name + "</option>").join("") + "</select></label>").join("") + "</p><p>" +
    ["Beide richtig", "Eine richtig (erster Trank)", "Eine richtig (zweiter Trank)", "Keine richtig", "Abspann"].map((t) => "<button type='button'>" + t + "</button>").join(" ") + "</p><p class='leise' role='status'>Nur zum Anschauen, frei wählbar. Mit der laufenden Runde hat das nichts zu tun.</p>";
  stand.after(probe);
  probe.querySelectorAll("button").forEach((k, i) => { k.onclick = () => {
    if (i === 4) { window.open(location.pathname + "?abspann", "_blank"); return; }
    const [a, b, x, y] = [...probe.querySelectorAll("select")].map((s) => s.value), sagt = probe.querySelector(".leise");
    if (new Set([a, b, x, y]).size < 4) { sagt.textContent = "Wähle vier verschiedene Figuren."; return; }
    sagt.textContent = "Nur zum Anschauen, frei wählbar. Mit der laufenden Runde hat das nichts zu tun.";
    window.open(location.pathname + "?film=ende," + [a, b].concat([[a, b], [a, x], [b, x], [x, y]][i]).join(","), "_blank");
  }; });
  // ---------- Wer ausgelost wurde (zum Testen, siehe taeter.sql) ----------
  // Zugeklappt und erst beim Öffnen geholt. Nach jedem Laden wieder zu.
  const spoiler = document.createElement("details"); spoiler.id = "admin-spoiler";
  spoiler.innerHTML = "<summary>Spoiler: Wer ausgelost wurde</summary><p role='status'></p>";
  stand.after(spoiler);
  spoiler.ontoggle = async () => {
    const p = spoiler.querySelector("p"); p.textContent = "";
    if (!spoiler.open) return;
    p.textContent = "Einen Moment …";
    const t = await rufen("valentin_taeter", {});
    if (spoiler.open) p.innerHTML = t ? "Runde " + t.runde + "<br>23:10, erster Trank: <b>" + FIGUREN[t.a].name + "</b><br>23:40, zweiter Trank: <b>" + FIGUREN[t.b].name + "</b>" : "Das hat gerade nicht geklappt.";
  };
  const auf0 = new Set();
  setTimeout(standHolen, 1200);
  setInterval(() => { if (!sicher) standHolen(); }, 15000);

  // ---------- Figuren im Haus anklicken ----------
  function unter(e) {
    const r = leinwand.getBoundingClientRect(), d = leinwand.width / r.width, H = leinwand.height, L = lage(), m = massstabMerk;
    let nah = null, weit = 26 * d;
    andereJetzt.forEach((a) => {
      if (!da(a.figur) || !RAEUME[a.raum]) return;
      const x = (L.x[a.raum] + a.x / 100 * L.breit[a.raum] - kameraMerk) * m + leinwand.width / 2;
      const y = (weltY(a.raum) + (RAEUME[a.raum].boden - FIGURHOEHE / 2) / 100 * H - ZEILEN * H / 2) * m + H / 2;
      const w = Math.hypot((e.clientX - r.left) * d - x, (e.clientY - r.top) * d - y);
      if (w < weit) { weit = w; nah = a.figur; }
    });
    return nah;
  }
  leinwand.addEventListener("click", (e) => { const f = unter(e); if (f) auf(f); });
  leinwand.addEventListener("pointermove", (e) => { leinwand.style.cursor = unter(e) ? "pointer" : ""; });

  // ---------- Anmelden ----------
  let tor = null;
  const LEIT_GRUND = { falsch: "Das Passwort stimmt nicht.", gesperrt: "Zu oft falsch. Warte eine Minute und versuch es dann nochmals.", laenge: "Mindestens acht Zeichen, höchstens etwa siebzig.",
    vergeben: "Es gibt inzwischen schon ein Passwort. Lade die Seite neu und melde dich damit an.", nein: "Das geht nur, wenn du in diesem Browser mit Delsyn angemeldet bist." };
  async function anmelden(satz) {
    if (tor) return;
    document.body.classList.add("zu");
    tor = document.createElement("form"); tor.id = "admin-tor";
    $("huelle").appendChild(tor);
    let da = true;
    try { const { data, error } = await inventarKlient.rpc("valentin_admin_da", {}); if (!error) da = data !== false; } catch (e) {}
    const neu = !da, darf = !!meineSchluessel.chase;
    tor.innerHTML = "<h2>Spielleitung</h2><p>" + (!neu ? "Melde dich mit dem Admin-Passwort an." : darf ? "Leg ein eigenes Admin-Passwort fest. Ab dann hängt die Leitung an keiner Figur mehr, und du kannst spielen, wen du willst."
      : "Es gibt noch kein Admin-Passwort. Festlegen kannst du es in dem Browser, in dem du mit Delsyn angemeldet bist.") + "</p>" +
      (neu && !darf ? "" : '<input type="text" autocomplete="username" value="Spielleitung" hidden><input type="password" autocomplete="' + (neu ? "new-password" : "current-password") + '" placeholder="Admin-Passwort" aria-label="Admin-Passwort">' +
        (neu ? '<input type="password" autocomplete="new-password" placeholder="Nochmals" aria-label="Admin-Passwort nochmals">' : "") + '<p class="sagt" role="alert"></p><button type="submit">' + (neu ? "Festlegen" : "Anmelden") + "</button>");
    const sagt = tor.querySelector(".sagt"), feld = [...tor.querySelectorAll("[type=password]")];
    if (sagt) sagt.textContent = satz || "";
    tor.onsubmit = async (e) => {
      e.preventDefault();
      if (neu && feld[0].value !== feld[1].value) { sagt.textContent = "Die beiden Passwörter sind verschieden."; return; }
      let a = null;
      try { a = (await inventarKlient.rpc(neu ? "valentin_admin_setzen" : "valentin_admin_anmelden", Object.assign({ p_passwort: feld[0].value }, neu ? { p_sitzung: meineSchluessel.chase } : {}))).data; } catch (x) {}
      if (!a || !a.sitzung) { sagt.textContent = LEIT_GRUND[a && a.grund] || ANMELDE_GRUND.offline; return; }
      leitungMerken(a.sitzung);
      tor.remove(); tor = null; document.body.classList.remove("zu"); groesseAnpassen(); standHolen();
    };
  }
  async function kanalHolen(f) {
    try {
      const { data, error } = await inventarKlient.rpc("valentin_schauen", { p_sitzung: leitung, p_figur: f });
      if (error) return "";
      if (!data) { leitungMerken(""); zu(); anmelden("Bitte melde dich nochmals an."); }
      return data === "frei" ? "" : data || "";
    } catch (e) { return ""; }
  }
  if (!leitung) anmelden();

  // ---------- Einem Spieler zuschauen ----------
  let blick = null;                      // { f, k, pc, seiten, letzte, … }
  function sagt(t) { $("admin-kopf").querySelector("span").textContent = t; }
  function zu() {
    const b = blick; blick = null;
    feld.classList.remove("auf");
    if (!b) return;
    clearInterval(b.uhr);
    try { b.k.send({ type: "broadcast", event: "ende", payload: {} }); } catch (e) {}
    try { if (b.pc) b.pc.close(); } catch (e) {}
    setTimeout(() => { try { inventarKlient.removeChannel(b.k); } catch (e) {} }, 400);
    setTimeout(groesseAnpassen, 0);
  }
  $("admin-kopf").querySelector("button").onclick = zu;

  async function auf(f) {
    if (blick && blick.f === f) return;
    zu();
    const name = await kanalHolen(f);
    if (!name || blick) return;
    const b = blick = { f, k: inventarKlient.channel("schau-" + name), seiten: {}, rahmen: {}, seit: Date.now(), letzte: 0, stueck: {} };
    feld.classList.add("auf");
    $("admin-kopf").querySelector("b").textContent = wer(f);
    sagt("verbindet …");
    const box = $("admin-feld"); box.innerHTML = '<div id="admin-maus"></div>'; box.style.height = "";
    b.wurzel = document.createElement("iframe"); b.wurzel.setAttribute("sandbox", "allow-same-origin"); b.wurzel.title = "Bildschirm von " + FIGUREN[f].name;
    box.prepend(b.wurzel); b.rahmen[""] = b.wurzel;
    b.k.on("broadcast", { event: "bild" }, ({ payload }) => { if (blick === b && !b.direkt) zeigen(b, payload); });
    b.k.on("broadcast", { event: "angebot" }, ({ payload }) => antworten(b, payload.sdp));
    const lebt = (neu) => { try { b.k.send({ type: "broadcast", event: "lebt", payload: { neu: !!neu } }); } catch (e) {} };
    const rufen = () => { try { netzKanal.send({ type: "broadcast", event: "schau", payload: { figur: f } }); } catch (e) {} };
    b.k.subscribe((stand) => { if (stand === "SUBSCRIBED") { lebt(true); rufen(); } });
    let n = 0;
    b.uhr = setInterval(() => {
      if (blick !== b) return;
      const still = Date.now() - b.letzte;
      if (++n % 4 === 0) lebt();
      if (n % 25 === 0) kanalHolen(f);                       // die Minute verlängern
      if (still > 5000 && n % 3 === 0) rufen();
      sagt(!da(f) ? "ist gerade offline" : !b.letzte ? (Date.now() - b.seit > 12000 ? "antwortet nicht. Vielleicht läuft dort noch die alte Version, dann hilft neu laden." : "verbindet …")
        : still > 6000 ? "Verbindung unterbrochen, versucht es weiter …" : b.zuSeite ? "hat gerade ein anderes Fenster offen" : treibt(f) + (b.direkt ? "" : " · langsame Verbindung, etwa ein Bild pro Sekunde"));
    }, 1000);
  }
  async function antworten(b, sdp) {
    if (blick !== b || typeof RTCPeerConnection === "undefined") return;
    try {
      if (b.pc) b.pc.close();
      const pc = b.pc = new RTCPeerConnection(SCHAU_WEGE);
      pc.ondatachannel = ({ channel }) => {
        channel.onopen = () => { b.direkt = true; };
        channel.onclose = () => { if (b.pc === pc) b.direkt = false; };
        channel.onmessage = ({ data }) => {
          b.direkt = true;
          const [nr, i, von] = data.split("|", 3), kopf = nr.length + i.length + von.length + 3;
          if (b.stueck.nr !== nr) b.stueck = { nr, t: [] };
          b.stueck.t[i] = data.slice(kopf);
          if (Number(i) === von - 1) { try { zeigen(b, JSON.parse(b.stueck.t.join(""))); } catch (e) {} b.stueck = {}; }
        };
      };
      await pc.setRemoteDescription(sdp);
      await pc.setLocalDescription(await pc.createAnswer());
      await schauGesammelt(pc);
      if (blick === b) b.k.send({ type: "broadcast", event: "antwort", payload: { sdp: { type: pc.localDescription.type, sdp: pc.localDescription.sdp } } });
    } catch (e) {}
  }

  // ---------- Die Seite nachbauen ----------
  // Der Rahmen ist abgeschottet (sandbox), darin läuft kein Skript.
  function angleichen(alt, neu) {
    if (alt.nodeType !== 1) { if (alt.nodeValue !== neu.nodeValue) alt.nodeValue = neu.nodeValue; return; }
    [...alt.attributes].forEach((x) => { if (!neu.hasAttribute(x.name)) alt.removeAttribute(x.name); });
    [...neu.attributes].forEach((x) => { if (alt.getAttribute(x.name) !== x.value) alt.setAttribute(x.name, x.value); });
    if (alt.tagName === "INPUT") { alt.value = neu.getAttribute("value") || ""; alt.checked = neu.hasAttribute("checked"); }
    if (alt.tagName === "CANVAS" || alt.tagName === "IFRAME") return;
    const a = [...alt.childNodes], n = [...neu.childNodes];
    n.forEach((k, i) => {
      const v = a[i];
      if (v && v.nodeType === k.nodeType && v.nodeName === k.nodeName && (v.nodeType !== 1 || v.id === k.id)) angleichen(v, k);
      else { const x = alt.ownerDocument.importNode(k, true); if (v) alt.replaceChild(x, v); else alt.appendChild(x); }
    });
    a.slice(n.length).forEach((k) => k.remove());
  }
  function bauen(b, weg) {
    const r = b.rahmen[weg], p = b.seiten[weg];
    if (!r || !p || !r.contentDocument) return;
    let d = r.contentDocument;
    const streng = (p.streng ? "ja" : "nein");
    if (r.__fuer !== d || r.__streng !== streng) {
      d.open(); d.write((p.streng ? "<!DOCTYPE html>" : "") + "<html><head></head><body></body></html>"); d.close();
      d = r.contentDocument; r.__fuer = d; r.__streng = streng;
    }
    const neu = new DOMParser().parseFromString(p.h, "text/html"), ort = neu.createElement("base");
    ort.href = p.ort; neu.head.prepend(ort);
    neu.querySelectorAll("script, meta, object, embed").forEach((x) => x.remove());
    neu.querySelectorAll("iframe").forEach((x) => { x.setAttribute("sandbox", "allow-same-origin"); x.removeAttribute("src"); x.removeAttribute("srcdoc"); });
    angleichen(d.documentElement, neu.documentElement);
    d.querySelectorAll("[data-rolle]").forEach((x) => { x.scrollTop = Number(x.getAttribute("data-rolle")); });
    if (d.documentElement.hasAttribute("data-rolle")) d.documentElement.scrollTop = Number(d.documentElement.getAttribute("data-rolle"));
    d.querySelectorAll("[data-rahmen]").forEach((x) => {
      const n = x.getAttribute("data-rahmen");
      if (b.rahmen[n] === x) return;
      b.rahmen[n] = x;
      x.onload = () => { if (blick === b && x.contentDocument !== x.__fuer) bauen(b, n); };
      bauen(b, n);
    });
  }
  function zeigen(b, m) {
    if (!m || !m.seiten) return;
    b.letzte = Date.now(); b.zuSeite = !!m.zu;
    Object.keys(m.seiten).sort((x, y) => x.length - y.length).forEach((weg) => { b.seiten[weg] = m.seiten[weg]; bauen(b, weg); });
    const h = b.seiten[""]; if (!h) return;
    const box = $("admin-feld"), platz = Math.max(260, innerHeight - box.getBoundingClientRect().top - scrollY - 24);
    const mass = Math.min(box.clientWidth / h.b, platz / h.hh);
    b.wurzel.style.width = h.b + "px"; b.wurzel.style.height = h.hh + "px";
    b.wurzel.style.transform = "translateX(" + Math.max(0, (box.clientWidth - h.b * mass) / 2) + "px) scale(" + mass + ")";
    box.style.height = h.hh * mass + "px";
    Object.keys(m.bilder || {}).forEach((n) => {
      const weg = n.slice(0, n.lastIndexOf("/")), bild = new Image();
      if (!String(m.bilder[n]).startsWith("data:image/jpeg")) return;
      bild.onload = () => {
        const d = b.rahmen[weg] && b.rahmen[weg].contentDocument, c = d && d.querySelector('[data-bild="' + CSS.escape(n) + '"]');
        if (!c) return;
        // Ohne Skripte zeigt ein Browser nicht die Fläche selbst, sondern was darin steht
        let i = c.firstElementChild;
        if (!i) { i = d.createElement("img"); i.alt = ""; i.style.cssText = "display:block;width:100%;height:100%"; c.appendChild(i); }
        i.src = bild.src;
      };
      bild.src = m.bilder[n];
    });
    const maus = $("admin-maus"), z = m.maus;
    let x = z && z[1], y = z && z[2], r = z && b.rahmen[z[0]];
    if (!r || !r.isConnected) { maus.style.display = "none"; return; }
    while (r !== b.wurzel) { const q = r.getBoundingClientRect(); x += q.left; y += q.top; r = r.ownerDocument.defaultView.frameElement; if (!r) return; }
    maus.style.display = "block"; maus.style.left = Math.max(0, (box.clientWidth - h.b * mass) / 2) + x * mass + "px"; maus.style.top = y * mass + "px";
  }
})();
