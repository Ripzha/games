// ======================================================================
// Was der Barkeeper alles erklärt
//
//    Fünf Themen mit Fragen, Hilfe zu jedem Rätsel und ein Vorschlag, was
//    man gerade tun kann. Er kam erst am Morgen. Er erklärt, wie etwas
//    geht, verrät aber keine Lösung und nichts über andere Akten.
//
//    Eine Antwort ist ein Satz oder eine Funktion, die ihn aus dem
//    wirklichen Stand zusammensetzt. Eine Zahl dahinter sagt, ab
//    welchem Akt es die Frage oder eine neue Antwort gibt, siehe barStand.
// ======================================================================
"use strict";
const HILFE = {
  "Wie das Spiel geht": [
    ["Was ist hier überhaupt passiert?", "Gestern war die Valentinsfeier. Heute wissen die Gäste nichts mehr davon. Seht euch um, sammelt Funde und versucht herauszubekommen, was passiert ist. Ich war gestern nicht hier, ich kann euch nur bei der Suche helfen."],
    ["Was soll ich im Spiel erreichen?", () => !abAkt2() ? "Findet zusammen heraus, was gestern passiert ist. Seht euch um, löst Rätsel zu zweit und vergleicht, was ihr gefunden habt. Was dein Charakter gestern gemacht hat, erfährst du nach und nach." : "Die Gruppe versucht herauszufinden, was gestern passiert ist und wer dahintersteckt. Am Ende stimmt ihr darüber ab, wer verantwortlich ist. Du möchtest natürlich nicht beschuldigt werden. Ob du gestern wirklich etwas angestellt hast, findest du beim Spielen heraus.", -2],
    ["Wie bewege ich mich im Château?", "Mit A und D läufst du, auch in den nächsten Raum. Treppen und Leitern nimmst du am Zeichen mit W hinauf und mit S hinunter. Die Leertaste hüpft. Mit Enter schreibst du den anderen, mit N schlägst du dein Notizbuch auf. Wenn etwas verschlossen ist, kannst du erst nach dem Freischalten hinein."],
    ["Wo fange ich an?", "Klick ein Zeichen an, zum Beispiel das beim Spiegel im Bad gleich nebenan. Da steht, was zu tun ist. Lade jemanden ein und lest euch die Aufgaben durch. Ihr könnt auch in einem anderen offenen Raum beginnen."],
    ["Muss ich alle Aufgaben lösen?", "Nein. Für alle eigenen Erinnerungen und persönlichen Hinweise brauchst du neun unterschiedliche Rätsel, drei aus jedem Akt. Du kannst auswählen, welche dir gefallen. In jedem Akt kommen neue dazu. Die Gruppe braucht aber auch Funde, die etwas über die Nacht verraten. Wenn ihr nur dieselben Aufgaben macht, fehlen euch eventuell wichtige Spuren."],
    ["Ich bin später eingestiegen oder war weg.", "Du kannst jederzeit aufholen, solange die Runde läuft. Deine eigenen Erinnerungen gehen der Reihe nach los. Bitte andere Spieler, dir bei Aufgaben zu helfen, auch wenn sie diese schon kennen."]
  ],
  "Einen Partner finden": [
    ["Wie finde ich einen Partner?", "Klick bei einem Rätsel auf das Zeichen und wähle einen freien Mitspieler. Die Einladung nimmt er an oder lehnt sie ab. Wenn ihr beide bereit seid, beginnt das Spiel. Ihr müsst keine festen Teams bilden. Frag jemanden, der gerade Zeit hat, und löst ein Rätsel zu zweit. Auch wer die Aufgabe schon kennt, darf dir helfen. Deine eigenen Funde und Erinnerungen erhältst du trotzdem. Seid ihr zu dritt, wechselt euch ab, damit jeder mal dran ist."],
    ["Wir sind zu dritt. Was jetzt?", "Immer zwei spielen. Der Dritte kann sich umsehen, Hinweise lesen oder warten. Danach kann er mit einem von euch zum nächsten Rätsel. Wechselt euch ab, dann kommt jeder an die Reihe."],
    ["Wir sind vier, fünf oder sechs Leute.", "Ihr könnt gleichzeitig in verschiedenen Zweierpaaren spielen. Bei einer ungeraden Zahl bleibt jemand vorübergehend frei. Ihr müsst nicht bei denselben Paaren bleiben."],
    ["Ich bin allein im Haus.", "Ohne zweiten echten Spieler kannst du noch kein Rätsel abschliessen. Du kannst dich aber schon umsehen, deine Funde lesen und mich ausfragen."],
    ["Wen kann ich gerade einladen?", () => {
      const l = Object.values(netzAndere).filter((a) => FIGUREN[a.figur]);
      if (!l.length) return "Gerade ist ausser dir niemand da.";
      return l.map((a) => (partnerWoran(a) || a.name + (a.lust ? " sucht gerade jemanden für ein Rätsel." : " ist frei.")).replace(/[«»]/g, "")).join(" ");
    }],
    ["Warum kann ich manche Figuren nicht einladen?", "Sie gehören zur Feier, aber gerade werden sie von niemandem gespielt. Für ein Rätsel brauchst du jemanden, der online ist und tatsächlich mitmacht."],
    ["Mein Partner hat die Aufgabe schon gelöst.", "Das macht nichts, er darf dir helfen. Du bekommst deinen ersten Fund und deine freigeschalteten persönlichen Hinweise. Für ihn ist der Fund bereits erledigt, also bekommt er ihn nicht zweimal."],
    ["Mein Partner ist verschwunden.", "Bei einer kurzen Unterbrechung steht das Rätsel still, und ihr habt eine Minute Zeit. Falls der Versuch beendet ist, such dir einen freien Partner und probier es noch einmal. Deine bisherigen Funde bleiben."]
  ],
  "Hinweise und Notizbuch": [
    ["Ich habe ein Rätsel gelöst. Was bekomme ich?", "Einen Fund, den ihr beide bekommt. Solange du in diesem Akt noch etwas freispielen kannst, ausserdem deine nächste eigene Erinnerung und einen persönlichen Hinweis über jemand anderen. Schau ins Notizbuch."],
    ["Warum habe ich diesmal keine neue Erinnerung?", () => "Schau auf deinen Fortschritt. Pro Akt gibt es drei. Hast du die schon, bekommst du aus weiteren Rätseln dieses Aktes noch die Funde, aber keine neuen Erinnerungen. Die nächsten gibt es mit den Rätseln des nächsten Aktes. " + rundeFortschritt()],
    ["Was sind persönliche Hinweise?", "Das sind Spuren und Beobachtungen vom gestrigen Abend, die etwas über einen anderen Gast verraten. Nur du hast sie erfahren. Der andere weiss nichts davon und muss sich auch nicht daran erinnern. Du bekommst sie beim Lösen von Rätseln, nicht indem du einer Figur heute hinterherläufst. Du entscheidest selbst, ob du sie jemandem verrätst."],
    ["Wozu soll ich Hinweise teilen?", "Einer allein kennt nicht alle Spuren. Wenn du jemandem erzählst, was du beobachtet hast, könnt ihr eure Hinweise vergleichen. Du entscheidest, was du erzählen möchtest. Manche Erinnerungen sind dir vielleicht peinlich, und manchmal ist eine Information für dich selbst nützlicher als für die anderen."],
    ["Was heisst «Erzähl ichs der Gruppe?» im Notizbuch?", "Das steht unter jedem persönlichen Hinweis. Kreuzt du Ja an, wird er zur gemeinsamen Erkenntnis: Alle lesen ihn in ihrem Notizbuch, ohne deinen Namen. Das kannst du nicht mehr zurücknehmen. Nein ist eine Notiz für dich, damit du noch weisst, was du für dich behalten willst. Die anderen Spieler sehen es nicht, und du kannst es jederzeit ändern. Erzählen darfst du natürlich auch einfach im Gespräch."],
    ["Muss ich mein Notizbuch zeigen?", "Nein. Deine Erinnerungen und persönlichen Hinweise sind deine Sache. Du kannst etwas weitergeben oder für dich behalten. Ein anderer Spieler kann dich nicht zwingen, es zu zeigen."],
    ["Wir haben einen Fehler gemacht.", "Schau, was im Rätsel steht. Manche Fehler kosten Zeit, manche setzen eine Runde zurück. Wenn der Versuch beendet ist, könnt ihr es erneut probieren. Bereits gefundene Hinweise bleiben euch."]
  ],
  "Akte und Abstimmungen": [
    ["Wann wechselt der Akt?", "Das entscheidet die Spielleitung. Den aktuellen Akt siehst du unten neben dem Notizbuch. Mit jedem Akt kommen neue Rätsel dazu. Du kannst auch dann noch frühere Erinnerungen sammeln, wenn andere schon weiter sind."],
    ["Was passiert bei der ersten Abstimmung?", "Ihr gebt nach Akt zwei eine erste Einschätzung ab. Auch wer dann verdächtigt wird, kann weiterspielen. Ihr erfahrt dadurch nicht, ob ihr richtigliegt.", 2],
    ["Wie funktioniert die letzte Abstimmung?", "Nach Akt drei stimmt ihr darüber ab, wer beschuldigt wird. Wen du wählen kannst und wie viele Stimmen du hast, steht dann bei der Abstimmung. Du kannst auch jemanden wählen, der gerade nicht von einem Spieler gesteuert wird. Du möchtest selbst nicht beschuldigt werden.", 3],
    ["Was, wenn ich eine Abstimmung verpasse?", "Deine bisherigen Funde bleiben erhalten. Wenn du die Abstimmung verpasst, wird keine Stimme für dich abgegeben. Bei der Schlussabstimmung zählt trotzdem, ob dein Charakter beschuldigt wird. Später kannst du das Ergebnis nachlesen.", 2],
    ["Was, wenn ich selbst etwas angestellt habe?", "Dann weisst du vielleicht etwas, das die anderen noch nicht wissen. Lies deine eigenen Erinnerungen. Du kannst ganz normal weiterspielen und selbst entscheiden, was du verrätst. Ich weiss nicht, was du gestern getan hast.", 2],
    ["Wer hat gewonnen?", "Dein eigenes Ziel ist erreicht, wenn du am Schluss nicht beschuldigt wurdest. Ausserdem erfahrt ihr, wie viele der Beschuldigungen richtig waren. Du musst dafür niemandem deine persönlichen Erinnerungen zeigen.", 3]
  ],
  "Die verschlossene Tür": [
    ["Wie komme ich hinter die verschlossene Tür?", () => "Du brauchst vier Ziffernfunde: Löwe, Kerze, Tasse und Spiegel. Danach folgt ein Schloss, für das du einen Partner brauchst. " + hilfeZiffern()],
    ["Mein Partner kommt durch eine Tür und ich nicht.", "Jeder öffnet seine Tür selbst. Ein Partner kann dir beim Schloss helfen, aber er kann deinen Zugang nicht für dich freischalten. Sammle zuerst deine fehlenden Ziffern."]
  ]
};
const hilfeFehlt = () => TUERCODE.filter((id) => !hatFund(id));
function hilfeZiffern() {
  const f = hilfeFehlt();
  return hatFund("tuer") ? "Du hast die Tür schon offen." : raetselStufe() < 2 ? "Noch gibt es nicht alle davon zu finden. Kümmere dich erst um die anderen Rätsel." : !f.length ? "Du hast alle vier. Geh zur Tür im Treppenhaus." : "Dir " + (f.length === 1 ? "fehlt" : "fehlen") + " noch " + f.map((id) => FUNDE[id].name + " (" + partnerRaum(id).name + ")").join(", ") + ".";
}
const hilfeZurueck = [["Noch etwas anderes", barOeffnen, true], ["Zurück", fensterZu, true]];

// Was man schon gelesen hat, je Figur und Runde. Es bleibt im Browser.
const BAR_FACH = "valentin_bar";
let barGelesen = { k: "", l: [] };
try { barGelesen = Object.assign(barGelesen, JSON.parse(localStorage.getItem(BAR_FACH))); } catch (e) {}
const barFuer = () => MEINE_FIGUR + "/" + (RUNDE ? RUNDE.runde : 0);
const barKennt = (id) => barGelesen.k === barFuer() && barGelesen.l.includes(id);
function barMerken(id) {
  if (barKennt(id)) return;
  if (barGelesen.k !== barFuer()) barGelesen = { k: barFuer(), l: [] };
  barGelesen.l.push(id);
  try { localStorage.setItem(BAR_FACH, JSON.stringify(barGelesen)); } catch (e) {}
}
// Die Zahl hinter einer Frage: ab diesem Akt gibt es sie. Mit Minus davor gibt
// es sie immer, aber ab diesem Akt mit neuer Antwort.
const barAkt = () => RUNDE ? RUNDE.akt : 1;
const barSichtbar = (t) => HILFE[t].filter((z) => !(z[2] > barAkt()));
const barId = (z) => z[0] + (z[2] < 0 && -z[2] <= barAkt() ? "/neu" : "");
const barStand = (z) => barKennt(barId(z)) ? "gelesen" : z[2] && Math.abs(z[2]) <= barAkt() ? "neu" : "offen";
const barThemaStand = (t) => { const l = barSichtbar(t).map(barStand); return l.includes("neu") ? "neu" : l.includes("offen") ? "offen" : "gelesen"; };
const barNeues = () => Object.keys(HILFE).some((t) => barThemaStand(t) === "neu");

// Für ein ganzes Thema: wie viel davon man schon gelesen hat
const barGruppe = (ids) => { const n = ids.filter(barKennt).length; return [ids.length && n === ids.length ? "gelesen" : "offen", n ? n + " von " + ids.length + " gelesen" : ""]; };
const barRaetselOffen = () => mitFund().filter((id) => raetselFrei(id) && partnerRaum(id) && !verschlossen(partnerRaum(id)));

const barTitel = (t) => t === "Akte und Abstimmungen" && !abAkt2() ? "Akte" : t;
function barThemen() {
  barZeigen("«Frag ruhig. Worum geht es?»", Object.keys(HILFE).map((t) => [barTitel(t), () => barThema(t), false, barThemaStand(t), barGruppe(barSichtbar(t).map(barId))[1]]).concat(hilfeZurueck));
}
function barThema(t) {
  barZeigen("«" + barTitel(t) + ". Was willst du wissen?»", barSichtbar(t).map((z) => [z[0], () => { barMerken(barId(z)); barZeigen("«" + (typeof z[1] === "function" ? z[1]() : z[1]) + "»", [["Noch eine Frage dazu", () => barThema(t)]].concat(hilfeZurueck)); }, false, barStand(z)])
    .concat([["Anderes Thema", barThemen, true], ["Zurück", fensterZu, true]]));
}

// Hilfe zu einem Rätsel: erst der Raum, dann das Rätsel. Was hinter der Tür
// liegt, kommt erst vor, wenn man sie selbst offen hat.
function barRaetsel() {
  const raeume = RAEUME.filter((r) => !verschlossen(r) && mitFund().some((id) => raetselFrei(id) && partnerRaum(id) === r));
  barZeigen("«Sag mir, um welches Rätsel es geht. In welchem Raum steht es?»", raeume.map((r) => [r.name, () => barRaetselIn(r), false, ...barGruppe(barRaetselOffen().filter((id) => partnerRaum(id) === r).map((id) => "hilfe/" + id))]).concat(hilfeZurueck));
}
function barRaetselIn(r) {
  barZeigen("«" + r.name + ". Welches davon?»", mitFund().filter((id) => raetselFrei(id) && partnerRaum(id) === r).map((id) =>
    [FUNDE[id].name + (hatFund(id) ? " (gelöst)" : ""), () => barErklaert(id), false, barKennt("hilfe/" + id) ? "gelesen" : "offen"]).concat([["Anderer Raum", barRaetsel, true], ["Zurück", fensterZu, true]]));
}
function barErklaert(id) {
  barMerken("hilfe/" + id);
  barZeigen("«" + FUNDE[id].hilfe + "»</p><p style='font-size:14px;color:#b9b09c'>" + FUNDE[id].regel, [["Anderes Rätsel", barRaetsel]].concat(hilfeZurueck));
}

// Ein Vorschlag, der zur Lage passt
let barTippNr = 0;
function barWasJetzt() {
  const r = RUNDE || {}, da = Object.values(netzAndere).filter((a) => FIGUREN[a.figur]), frei = da.filter((a) => !partnerWoran(a));
  const offen = mitFund().filter((id) => !hatFund(id) && raetselFrei(id) && !verschlossen(partnerRaum(id) || {}) && !(id === "tuer" && !hatFund("tuercode")));
  const vorschlag = offen.length ? offen[barTippNr++ % offen.length] : null, wo = (id) => FUNDE[id].name + " (" + partnerRaum(id).name + ")";
  const s = [], mehr = [];
  if (r.wahl && !r.wahl.meine) { s.push("Die Abstimmung ist offen, und deine Stimme fehlt noch."); mehr.push(["Zur Abstimmung", () => { fensterZu(); rundeAuf(); }]); }
  else if (r.phase === "ende") s.push("Die Runde ist vorbei. Schau dir das Ende an und vergleicht, was ihr herausgefunden habt.");
  if (!da.length) s.push("Du bist gerade allein im Haus. Sieh dich um, lies deine Funde und komm wieder, sobald jemand da ist.");
  else if (!frei.length) s.push("Alle anderen spielen gerade. Schau dich um, bis jemand frei ist.");
  else s.push((frei.length === 1 ? frei[0].name + " ist" : frei.map((a) => a.name).join(" und ") + " sind") + " gerade frei.");
  if (r.akte && r.akte.length >= 3 * r.akt && r.akt < 3) s.push("Du hast alle Erinnerungen für diesen Akt gesammelt. Du kannst weitere Funde suchen oder anderen Gästen bei ihren Rätseln helfen. Neue Erinnerungen gibt es im nächsten Akt.");
  else if (r.akte && r.akte.length < 3 * (r.akt - 1)) s.push("Du kannst frühere Erinnerungen noch nachholen. Such dir für jedes Rätsel einen Partner.");
  if (vorschlag) s.push("Noch nicht gelöst hast du zum Beispiel " + wo(vorschlag) + ".");
  else s.push("Du hast alles gelöst, was dir offensteht. Du kannst anderen helfen und deine Funde vergleichen.");
  const f = hilfeFehlt();
  if (!hatFund("tuer") && raetselStufe() > 1 && f.length && f.length < 4) s.push("Für die verschlossene Tür " + (f.length === 1 ? "fehlt" : "fehlen") + " dir noch " + f.map(wo).join(" und ") + ".");
  const gruppe = (r.fehlt || []).map((k) => BAR_FEHLT[k]).filter(Boolean)[0];
  if (gruppe) s.push(gruppe);
  if (vorschlag) mehr.push(["Erklär mir das", () => barErklaert(vorschlag)]);
  if (offen.length > 1) mehr.push(["Und sonst?", barWasJetzt]);
  barZeigen("«" + s.join(" ") + "»", mehr.concat(hilfeZurueck));
}
