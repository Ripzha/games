// ======================================================================
// Alle Texte der 28 Rätsel
//
//    Hier stehen sie an einer Stelle. Das Haus, die Lobby, die Seiten der
//    Aufgaben, der Barkeeper und das Notizbuch holen sich alles von hier.
//
//    name    so heisst die Aufgabe
//    haus    steht am Punkt im Haus, bevor man anfängt
//    lobby   die Einladung im Warteraum
//    start   die Starttafel, blau und gelb die Ergänzung für die eine Seite
//            [Partner] wird durch den Namen des Mitspielers ersetzt
//    gut, fehl   Überschrift nach dem Lösen, Text nach einem Fehlschlag
//    titel, text   der Fund
//    zahl, zeichen   eine Ziffer für die Tür im Nebengebäude
//    ziffer   der Satz dazu, unter dem Fund. Von der Tür verrät er nichts
//    regel   Tasten, Grenzen und was ein Fehler kostet, so wie es gebaut ist
//    hilfe, bar   der Barkeeper, solange offen und wenn man ihm den Fund zeigt
//
//    Die Funde zeigen, WAS in der Nacht passiert ist, nie WER es war.
// ======================================================================
// Ab welchem Akt man ein Rätsel spielen kann. Dieselbe Liste steht in akte.sql.
var RAETSEL_AKT = {
  klavier: 1, spiegel: 1, uhr: 1, tv: 1, duft: 1, sauna: 1, becher: 1, fenster: 1, kochen: 1,
  pfau: 2, toilette: 2, loewen: 2, raetsel: 2, buecher: 2, bett: 2, kerzen: 2, tuer: 2, traenke: 2,
  kissen: 3, loewen2: 3, angeln: 3, funk: 3, pinnwand: 3, schaltpult: 3, malen: 3, globus: 3, truhe: 3, sterne: 3
};
var FUNDE = {
  pfau: {
    name: "Der Pfau",
    haus: "Der Pfau steht neben der Bar. Zwischen seinem Podest und der Wand steckt ein zusammengefaltetes Stück Papier.",
    lobby: "Merkt euch das Pfauenrad und setzt es zu zweit wieder zusammen.",
    start: "Ihr müsst drei Pfauenräder mit 5, 7 und 9 Federn nachbauen. Beim Ansehen siehst du nur jede zweite Feder. Merke dir Position, Farbe und Zeichen und erzähle [Partner], was du siehst. Beim Nachbauen stellst du die Federn ein, die nur [Partner] gesehen hat; [Partner] stellt deine ein. Klick auf die Feder ändert die Farbe, Klick auf ihr Zeichen das Symbol. Nochmals ansehen dürft ihr im ganzen Spiel nur ein einziges Mal, und das gilt für euch beide zusammen.",
    gut: "Das Rad ist vollständig.",
    titel: "Der zerknitterte Rezeptrest",
    text: "Hinter dem Podest liegt ein kleiner, mit Bleistift beschriebener Zettel. Am Rand klebt ein rosa Tropfen. Lesbar ist nur noch: «Für eine Schale höchstens ein Fläschchen.»",
    regel: "Die Federn sind von links nach rechts nummeriert. Es gibt kein Zeitlimit. Stimmt etwas nicht, erfahrt ihr nur, wie viele Federn falsch sind.",
    hilfe: "Nummeriert die Federn der Reihe nach. Sag zum Beispiel Position, Farbe und Zeichen. Was du beim Ansehen gesehen hast, stellt dein Partner beim Nachbauen ein. Nachschauen könnt ihr nur einmal im ganzen Spiel. Hebt es euch für das grosse Rad auf.",
    bar: "Ein Fläschchen von was? Wenn ihr noch etwas dazu findet, legt den Zettel besser nicht weg."
  },
  klavier: {
    name: "Das Klavier",
    haus: "Aufgeschlagene Noten liegen auf dem Pult. Das Stück ist für zwei Personen geschrieben.",
    lobby: "Nehmt nebeneinander am Klavier Platz und spielt das Stück gemeinsam.",
    start: "Ihr spielt ein Stück für vier Hände. Von den 16 Tasten gehören acht dir, acht [Partner]. Spiele nur deinen Teil, wenn die jeweilige Taste an der Reihe ist. Achtet auf die sichtbaren Spielhinweise und den Rhythmus. Wenn euch das Tempo zu schnell ist, wählt vor dem Start den ruhigen Modus; dort läuft das Stück langsamer.",
    gut: "Das war eine Zugabe wert!",
    titel: "Das Abendprogramm",
    text: "Auf dem Pult steckt ein kleines Programm: «23:00 – Kanon.» Darunter wurde nachträglich ergänzt: «23:30 – Zugabe. Gemeinsamer Punsch anschliessend im Salon.»",
    regel: "Deine Tasten sind A S D F und G H J K. Drück sie, wenn die Note unten ankommt. Gewertet wird gemeinsam über das ganze Stück, ab 80 Prozent ist es geschafft. Ein falscher Griff kostet Punkte, eine verpasste Note bringt keine.",
    hilfe: "Jeder spielt seine acht Tasten. Konzentrier dich auf deine eigenen Spielhinweise. Falls das Tempo ein Problem ist, probiert den ruhigen Modus.",
    bar: "Zwei Auftritte und danach der Punsch. Damit habt ihr schon einen Teil des Abends."
  },
  spiegel: {
    name: "Der Spiegel",
    haus: "Im beschlagenen Spiegel erkennst du am Kragen einen dunkleren Fleck. Mehr ist kaum zu erkennen.",
    lobby: "Bringt die Figur im Bad und ihr Spiegelbild gleichzeitig an ihr Ziel.",
    start: "Ihr steuert gemeinsam zwei Figuren: eine im Badezimmer und eine im Spiegel. Bring beide gleichzeitig auf ihre leuchtenden Zielfelder. Jeder steuert nur eine Bewegungsrichtung. Eine Bewegung wirkt auf beide Figuren; das Spiegelbild reagiert spiegelverkehrt. Trifft eine Figur auf ein Möbel, bleibt sie dort stehen, die andere kann sich weiterbewegen. Das hilft euch, die Positionen anzugleichen. Vor Scherben bleiben beide stehen, der Schritt zählt nicht. Insgesamt gibt es drei Spiegel. Kommt ihr nicht weiter, könnt ihr den Spiegel dreimal freiwischen. Dann seht ihr kurz beide Seiten und die nächsten Schritte.",
    blau: "Du steuerst links und rechts und siehst nur die Hindernisse im Bad. [Partner] steuert hoch und runter. Sagt einander, wo der Weg frei ist.",
    gelb: "Du steuerst hoch und runter und siehst nur die Hindernisse im Spiegel. [Partner] steuert links und rechts. Sagt einander, wo der Weg frei ist.",
    gut: "Der Spiegel ist frei.",
    titel: "Der Fleck am Kragen",
    text: "Auf eurem Kragen sind kleine rosa Flecken zu sehen. Die Ränder sind eingetrocknet und klebrig. Es riecht schwach nach Orange und Zimt.",
    zeichen: "Spiegel",
    zahl: 0,
    ziffer: "Jemand hat eine 0 auf den Spiegel gemalt. Vielleicht braucht ihr sie noch.",
    regel: "Mit den Tasten W A S D oder den Knöpfen unten. «Von vorn» stellt beide Figuren zurück. «Freiwischen» geht im ganzen Spiel dreimal, für euch beide zusammen. Es gibt kein Zeitlimit.",
    hilfe: "Schau zuerst auf die Hindernisse, die du sehen kannst, und sag deinem Partner, wann er sich bewegen darf. Nutzt Möbel als Stopper, wenn eine Figur weiter muss als die andere. Vermeidet die Scherben. Steckt ihr fest, wischt den Spiegel frei, am besten hebt ihr euch das für den letzten auf.",
    bar: "Riecht nach Orange und Zimt. Hm, klebt offenbar nicht nur an einem von euch."
  },
  toilette: {
    name: "Die Toilette",
    haus: "Aus der geschlossenen Toilette kommt ein verdächtiges Glucksen. Weggehen löst das Problem leider nicht.",
    lobby: "Holt zwei Pümpel. Einer allein ist hier offenbar nicht genug.",
    start: "Ihr habt je einen Pümpel. Drückt mit Leertaste oder Klick abwechselnd – zuerst einer, dann der andere. Wenn die Toilette rülpst, drückt keiner. Wenn sie anzeigt, dass etwas klemmt, drückt ihr beide gleichzeitig. Behaltet den Wasserstand im Auge: Läuft die Toilette über, beginnt der Versuch erneut.",
    gut: "Endlich wieder frei.",
    fehl: "Zu spät. Das Wasser ist auf dem Boden. Wartet beim Rülpser und stimmt euch beim Klemmer ab.",
    titel: "Ein leeres Fläschchen",
    text: "Aus dem Abfluss kommt ein kleines Glasfläschchen. Es ist leer. Am Hals haftet rotes Wachs, und im Glas sitzt ein dünner rosa Film. Das Etikett fehlt.",
    regel: "Leertaste oder Klick. Fünf Dinge stecken fest. Wer zu schnell, zu spät oder ausser der Reihe drückt, lässt das Wasser steigen. Bei 100 Prozent läuft sie über und ihr fangt von vorn an.",
    hilfe: "Sag deinem Partner, wer als Nächstes drückt. Beim Rülpser macht ihr beide Pause. Beim Klemmer zählt ihr zusammen runter und drückt gleichzeitig. Beobachtet den Wasserstand.",
    bar: "Eine winzige Flasche in der Toilette. Darauf wäre ich jetzt nicht gekommen. Behaltet sie lieber – den Geruch erkennt ihr vielleicht irgendwo wieder."
  },
  uhr: {
    name: "Die Kaminuhr",
    haus: "Die Kaminuhr ist beschädigt. Die Zeiger stehen nicht mehr richtig.",
    lobby: "Rekonstruiert die drei Uhrzeiten. Jeder kann nur einen Zeiger bewegen.",
    start: "Stellt gemeinsam drei Uhren richtig. Einer bedient den Stundenzeiger, der andere den Minutenzeiger. Deine Hinweise betreffen vor allem den Zeiger von [Partner] und umgekehrt. Lest sie euch vor. Nur die grossen Striche der Uhr sind gültige Zeigerpositionen. Stösst gemeinsam das Pendel an, wenn beide Zeiger eingestellt sind. In Runde 2 fehlen die Zahlen, in Runde 3 ist die Uhr gespiegelt.",
    blau: "Dir gehört der kleine Zeiger (Stunden).",
    gelb: "Dir gehört der grosse Zeiger (Minuten).",
    gut: "Die Uhr läuft wieder.",
    titel: "Zehn vor zwölf",
    text: "Die rekonstruierte letzte Stellung der Uhr lautet 23:50. Am Sockel fehlt ein Stück; das Holzstück liegt direkt davor. Daneben ist ein Glas umgekippt.",
    regel: "A und D oder die Knöpfe drehen deinen Zeiger, die Leertaste stösst das Pendel an. Die Stunde ist immer die, die schon angefangen hat: Um 3:50 ist sie 3. Es gibt kein Zeitlimit, und falsche Versuche kosten nichts.",
    hilfe: "Der kleine Zeiger zeigt die Stunden, der grosse die Minuten. Sag deinem Partner den Hinweis für seinen Zeiger. Richtet beide aus, ehe ihr das Pendel betätigt. In den späteren Runden müsst ihr ohne Ziffern bzw. mit der gespiegelten Uhr auskommen.",
    bar: "Zehn vor zwölf. Wer auch immer diese Uhr erwischt hat, hat ganze Arbeit geleistet."
  },
  tv: {
    name: "Die Quizshow",
    haus: "Auf dem Fernseher läuft noch die Quizshow von gestern. Die beiden Kandidatenplätze sind leer.",
    lobby: "Spielt euch gemeinsam durch zehn Fragen bis zur Million. Zu gewinnen gibt es auch etwas.",
    start: "Ihr müsst gemeinsam zehn Fragen richtig beantworten, um die Million zu erreichen. Lest die Frage und besprecht im Chat, welche Antwort ihr wählen möchtet. Erst wenn ihr beide dieselbe Antwort anklickt, wird gewertet. Ist sie falsch, beginnt ihr wieder bei Frage 1; ab 10’000 Simoleons fallt ihr nur auf die Sicherheitsstufe zurück. Jeder Joker kann einmal verwendet werden. Eure persönlichen Joker stehen unten; den Publikumsjoker könnt ihr beide nutzen.",
    blau: "Du hast den Joker 50:50; [Partner] kann den Barkeeper fragen.",
    gelb: "Du kannst den Barkeeper fragen; [Partner] hat den Joker 50:50.",
    gut: "Eine Million Simoleons!",
    titel: "Die Quiznotizen",
    text: "In der Sofaritze steckt eine Strichliste: «23:45 – 2 richtig. 23:55 – 5 richtig.» Darunter steht: «Reicht für heute. Rüber in den Salon.» Die restliche Seite ist leer. An einer Ecke ist ein getrockneter Glasring.",
    regel: "Klick auf die Antwort oder die Tasten 1 bis 4. Pro Frage habt ihr 90 Sekunden. Danach zählt die Frage als falsch.",
    hilfe: "Einigt euch, bevor ihr dieselbe Antwort anklickt. Wenn ihr unsicher seid, nutzt einen der Joker. Einer von euch hat 50:50, der andere kann mich fragen. Das Publikum steht euch beiden zur Verfügung.",
    bar: "Offenbar ist der Sender nicht das Einzige, das letzte Nacht irgendwann aufgehört hat. Die wollten anscheinend noch zu den anderen in den Salon."
  },
  kissen: {
    name: "Die Kissenschlacht",
    haus: "Auf dem Bett liegen Kissen in drei unterschiedlichen Grössen. Einem sieht man an, dass es gestern bereits etwas abbekommen hat.",
    lobby: "Drei Runden auf dem Bett. Wer mit einem Kissen umgehen kann, ist hier im Vorteil.",
    start: "Ihr spielt drei Runden gegeneinander, jeweils mit einer anderen Kissensorte. Mit A/D läufst du, mit W springst du, mit S duckst du dich. Leertaste oder Klick schlägt zu; gedrückt halten holt zum stärkeren Schlag aus. Wenn ihr gleichzeitig zuschlagt, prallen die Kissen ab. Pass auf die Bettkante auf. Nach Abschluss aller drei Runden erhalten beide den Fund und die persönlichen Erstabschlussbelohnungen, unabhängig vom Gewinner.",
    gut: "Überall Federn!",
    titel: "Etwas in den Federn",
    text: "Zwischen den Federn des beschädigten Kissens liegt ein leeres, kleines Glasfläschchen. An der aufgerissenen Naht sind helle Fäden zu sehen. Das Glas riecht süsslich; am Hals haftet rotes Wachs.",
    regel: "Wer zuerst acht Federn hat, gewinnt die Runde. Ein Treffer gibt eine Feder, ein voll ausgeholter zwei. Wer vom Bett fällt, schenkt dem anderen zwei. Kopfkissen: ducken oder hüpfen. Nackenrolle: nur hüpfen hilft. Federbett: nur ducken hilft.",
    hilfe: "Du musst nicht gewinnen, um den Fund zu bekommen. Spiele alle drei Runden mit. Versuch einen Schlag aufzuladen und pass darauf auf, dass du nicht vom Bett fällst.",
    bar: "Das ist doch kein Platz für eine Glasflasche. Zum Glück habt ihr das Kissen erwischt, bevor sich jemand draufgesetzt hat."
  },
  duft: {
    name: "Der Nachttisch",
    haus: "Auf dem Nachttisch stehen mehrere Flakons ohne Etikett. Die Deckel wurden bunt durcheinander gelegt.",
    lobby: "Beschreibt Düfte, ohne die verbotenen Wörter zu benutzen.",
    start: "Ihr müsst mindestens fünf von sechs Düften erraten. Einer sieht den gesuchten Duft und drei verbotene Wörter. Beschreib ihn im Chat, ohne diese Wörter zu benutzen. Dein Partner sieht neun Flaschen und wählt die passende aus. Eine falsche Flasche kostet 15 Sekunden. Nach jedem Duft tauscht ihr die Rollen.",
    gut: "Fünf von sechs – gute Nase!",
    fehl: "Eure Auswahl hat nicht gereicht. Probiert beim nächsten Versuch, an einen Ort oder eine Situation zu denken, statt den Duft direkt zu benennen.",
    titel: "Eine fragwürdige Duftwahl",
    text: "Neben drei offenen Parfümflaschen liegt ein Papierstreifen. Jemand hat die Düfte darauf mit kleinen Strichen bewertet. Der Streifen riecht inzwischen nach allen drei Parfüms gleichzeitig.",
    regel: "Für jeden Duft habt ihr 80 Sekunden. Eine falsche Flasche kostet 15 Sekunden. Verbotene Wörter lassen sich im Chat nicht abschicken. Zwei verlorene Düfte beenden den Versuch.",
    hilfe: "Erzähl, woran dich der Duft erinnert, ohne eines der drei verbotenen Wörter zu verwenden. Wer rät, liest die Beschreibung und wählt die Flasche. Schaut vor dem nächsten Duft, wer gerade beschreibt.",
    bar: "Wer das alles auf einmal ausprobiert hat, war gestern wohl sehr darauf bedacht, gut zu riechen. Hat vielleicht etwas übertrieben."
  },
  loewen: {
    name: "Der linke Löwe",
    haus: "Die beiden grünen Löwen haben kein Wasser mehr. In einem Becken ist ein klebriger Rest zu sehen.",
    lobby: "Verbindet die Rohre so, dass beide Löwen wieder Wasser bekommen.",
    start: "Dreht die Rohrstücke mit einem Klick, bis das Wasser von der Zuleitung in beide Löwen fliesst. Du kannst nur deine Hälfte der Rohre verändern. [Partner] bedient die andere Seite. Achtet darauf, wo eure Leitungen aneinander anschliessen. Beide Löwen müssen versorgt sein.",
    blau: "Du bedienst die linke Rohrhälfte.",
    gelb: "Du bedienst die rechte Rohrhälfte.",
    gut: "Beide Becken laufen voll.",
    titel: "Ein Korken im Becken",
    text: "Mit dem Wasser wird ein winziger Korken ins Becken gespült. Daran kleben rote Wachsreste. Der Korken ist kleiner als der Verschluss einer Weinflasche.",
    zeichen: "Löwe",
    zahl: 2,
    ziffer: "Jemand hat eine 2 auf den Löwen gemalt. Vielleicht braucht ihr sie noch.",
    regel: "Es gibt kein Zeitlimit, und du kannst jedes Rohr so oft drehen, wie du willst.",
    hilfe: "Verfolgt das Wasser von der Zuleitung aus. Sag deinem Partner, an welcher Stelle es auf seiner Hälfte weiterlaufen müsste. Wenn erst ein Löwe Wasser hat, ist das Rätsel noch nicht fertig.",
    bar: "Für eine Weinflasche ist der viel zu klein. Solche Verschlüsse gehören eher auf kleine Glasfläschchen."
  },
  loewen2: {
    name: "Der rechte Löwe",
    haus: "Der zweite Löwe bekommt sein warmes Wasser nicht. Daneben führt die Kaltwasserleitung zum anderen Becken.",
    lobby: "Führt warmes und kaltes Wasser getrennt zu den beiden Löwen.",
    start: "Der linke Löwe braucht kaltes, der rechte heisses Wasser. Dreht die Rohrstücke per Klick. Jede Person bearbeitet nur ihre Hälfte. Die beiden Leitungen dürfen nicht miteinander verbunden werden. Auf einer Brücke können sie sich kreuzen und trotzdem getrennt bleiben. Beide Löwen brauchen gleichzeitig die richtige Leitung.",
    blau: "Du drehst die Rohre der linken Hälfte.",
    gelb: "Du drehst die Rohre der rechten Hälfte.",
    gut: "Kalt links, heiss rechts.",
    titel: "Ein weiterer kleiner Verschluss",
    text: "Aus dem rechten Becken kommt ein winziger Korken mit rotem Wachs. Seine Form und Grösse fallen auf.",
    regel: "Es gibt kein Zeitlimit, und du kannst jedes Rohr so oft drehen, wie du willst. Kaltes und heisses Wasser dürfen sich nur auf einer Brücke kreuzen.",
    hilfe: "Verfolgt die beiden Leitungen getrennt. An einer Brücke laufen sie übereinander hinweg, ohne sich zu verbinden. Einigt euch, wo die kalte und die heisse Leitung über eure gemeinsame Grenze wechseln.",
    bar: "Bei diesen Löwen findet man ja erstaunliche Sachen. Was passt auf so eine kleine Öffnung?"
  },
  sauna: {
    name: "Die Sauna",
    haus: "Der Saunaofen ist kalt. Am Fenster sind im trockenen Glas einige matte, fingerbreite Linien zu sehen.",
    lobby: "Bringt die Sauna auf Temperatur. Was am Fenster steht, wird erst im Dampf sichtbar.",
    start: "Haltet die Temperatur im grünen Zielbereich. Ihr müsst drei Temperaturstufen schaffen; bei jeder erscheint ein weiterer Teil der Schrift auf dem Fenster. Einer legt Holz nach, der andere macht Aufgüsse. Holz wirkt verzögert, Aufguss macht sofort Dampf und kühlt die Steine ab. Leertaste oder Klick führt deine Aktion aus. Ist dein Vorrat leer, drücke mehrmals schnell, um ihn aufzufüllen. Springt die Tür auf, schliesst sie jemand per Klick.",
    blau: "Du legst Holz nach. Die Temperatur steigt erst mit etwas Verzögerung. Warte kurz auf die Wirkung, bevor du erneut Holz nachlegst.",
    gelb: "Du machst den Aufguss. Der Dampf kommt sofort, die Steine kühlen dabei ab. Achte auf die Temperatur.",
    gut: "Das Fenster beschlägt.",
    titel: "Eine Nachricht am Fenster",
    text: "Im Dampf erscheinen drei alte, mit dem Finger geschriebene Wörter: «WIR SIND UNTEN». Auf der Bank steht noch ein halbvolles Wasserglas.",
    regel: "Leertaste oder Klick auf deine Seite, S oder Klick schliesst die Tür. Pro Stufe müsst ihr zusammen acht Sekunden im grünen Bereich bleiben. Über 112 Grad müsst ihr kurz hinaus, und die Stufe beginnt neu.",
    hilfe: "Achtet beide auf den grünen Bereich. Warte nach dem Holz kurz, bis sich die Temperatur verändert. Der Aufguss wirkt sofort. Wenn die Temperatur plötzlich fällt, prüft, ob die Tür offen steht.",
    bar: "Offenbar hat es jemanden nach unten gezogen. Wahrscheinlich war es dort etwas geselliger als hier drin."
  },
  angeln: {
    name: "Angeln in der Wanne",
    haus: "Das Wasser in der Wanne ist kalt. Unter der Oberfläche treiben einige Dinge, die dort nicht hineingehören.",
    lobby: "Angelt die vier Gegenstände aus der Wanne, ohne die Schnur zu überlasten.",
    start: "Ihr angelt vier Gegenstände aus der Wanne. Zuerst führt ihr gemeinsam einen Haken: jeder steuert eine Richtung. Trefft den Schatten mit dem Ring. Sobald ein Gegenstand am Haken ist, zieht ihr ihn mit gedrückter Maus oder Leertaste ein. Wird deine Schnur rot, lass sofort los. [Partner] kann in dieser Zeit weiterziehen. Insgesamt darf die Schnur dreimal reissen.",
    blau: "Du führst den Haken beim Auswerfen links und rechts.",
    gelb: "Du führst den Haken beim Auswerfen hoch und runter.",
    gut: "Vier Fänge, alles draussen.",
    fehl: "Die letzte Schnur ist gerissen. Lasst rechtzeitig los und zieht abwechselnd, sobald es für einen von euch zu viel Zug gibt.",
    titel: "Der lange Löffel",
    text: "Neben Badeente, Schwamm und Gummikrake habt ihr einen langen metallenen Löffel herausgezogen. In einer Rille am Stiel ist noch ein kleiner rosa Rest zu sehen.",
    regel: "Beim Auswerfen führst du den Haken mit der Maus oder den Tasten. Beim Einholen hältst du Leertaste oder Maus. Haarknäuel zählen nicht. Lasst ihr beide zu lange los, haut der Fang ab, das kostet aber keine Schnur.",
    hilfe: "Beim Auswerfen sagst du deinem Partner, in welche Richtung ihr müsst. Beim Einholen achtet jeder auf seine eigene Schnur. Sobald sie rot wird, loslassen und den anderen weiterziehen lassen.",
    bar: "Einen Löffel brauche ich wirklich nicht in der Badewanne. Wer von euch hat denn gestern alles nach oben geschleppt?"
  },
  becher: {
    name: "Die drei Becher",
    haus: "Drei umgedrehte Becher stehen auf dem Hocker. Einer wackelt leicht.",
    lobby: "Verfolgt die Kugel unter den Bechern gemeinsam. Der Dampf nimmt euch abwechselnd die Sicht.",
    start: "Ihr spielt drei Runden mit 3, 4 und 5 Bechern. Merkt euch zuerst die Position der Kugel. Während die Becher ihre Plätze tauschen, sieht jeweils nur einer von euch die Bewegungen. Sobald der Abschnitt endet, sagt die sichtende Person dem Partner die neue Position. Dann wechselt die Sicht. Am Schluss müsst ihr dieselbe Position auswählen. In der letzten Runde sind zwei Kugeln zu verfolgen; stimmt euch dort über beide Positionen ab. Dafür dürft ihr in dieser Runde einmal gemeinsam unter die Becher sehen.",
    gut: "Beide Augenpaare haben aufgepasst.",
    titel: "Die leeren Becher",
    text: "Auf den Böden der Becher sind eingetrocknete, rosafarbene Zuckerränder. Einer riecht noch schwach nach Zimt und Orange.",
    regel: "Klick auf den Becher oder drück seine Nummer. «Weiter» braucht euch beide. In der letzten Runde wählt ihr die zwei Kugeln nacheinander. Ein leerer Becher heisst, dass ihr diese Runde nochmals spielt. In der letzten Runde könnt ihr zwischen zwei Abschnitten einmal «Nachsehen», nach jedem Fehlversuch einmal mehr. Nach dem letzten Abschnitt geht es nicht mehr.",
    hilfe: "Zählt die Becher gemeinsam von derselben Seite. Wer gerade sehen kann, nennt vor dem Wechsel die neue Position. Am Ende müssen eure Auswahlen übereinstimmen; in der letzten Runde für beide Kugeln. Hebt euch das Nachsehen dort für die Mitte auf, oder für den Moment, in dem ihr unsicher seid.",
    bar: "Zimt und Orange. Offenbar hat jemand vom Punsch auch ein paar Becher hierher mitgenommen."
  },
  raetsel: {
    name: "Die Rätselseite",
    haus: "Auf dem Gartentisch liegt eine zerrissene Rätselseite von gestern. Die Stühle stehen einander zugewandt; jemand hat frischen Kaffee hingestellt.",
    lobby: "Löst die drei Zeitungsrätsel gemeinsam. Jeder hat einen anderen Teil der Seite.",
    start: "Ihr löst drei Zeitungsrätsel: Original und Fälschung, Vier auf der Bank und ein Kreuzworträtsel. Jeder sieht nur seinen Teil der Zeitung. Lest einander die Hinweise vor und kombiniert sie. Es gibt kein Zeitlimit. Beim Kreuzworträtsel sind einige Wörter bereits eingetragen; überprüft, ob sie überhaupt zur Frage passen, bevor ihr sie übernehmt.",
    gut: "Die Rätselseite ist wieder vollständig.",
    titel: "Eine Nachricht im Kreuzworträtsel",
    text: "Drei vorausgefüllte Wörter passten überhaupt nicht zu den Fragen: «LASS DAS SEIN». In einer anderen Handschrift steht am unteren Rand: «Nur wenn du es auch lässt.» Auf der Rückseite ist ein Kaffeefleck.",
    zeichen: "Tasse",
    zahl: 1,
    ziffer: "Daneben hat jemand eine Tasse mit einer 1 darin gemalt. Vielleicht braucht ihr sie noch.",
    regel: "Original und Fälschung: beide klicken dieselbe Stelle an. Vier auf der Bank: Klick auf ein Feld wechselt den Eintrag. Kreuzworträtsel: Feld oder Frage anklicken und tippen, die Rücktaste löscht. Stimmt alles, geht es von selbst weiter.",
    hilfe: "Vergleicht, was auf den beiden Zeitungshälften steht. Beim Kreuzworträtsel prüft ihr jede bereits ausgefüllte Antwort mit ihrer Frage. Die falschen Einträge gehören zum Rätsel, also übernehmt sie nicht einfach.",
    bar: "Lass das sein? Und dann auch noch eine Antwort. Das klingt, als hätten zwei Leute über etwas verhandelt."
  },
  fenster: {
    name: "Das bunte Fenster",
    haus: "Die Metalleinfassung des Küchenfensters ist leer. Die farbigen Glasscheiben stehen darunter in einer Kiste.",
    lobby: "Setzt das Fenster aus zwei übereinanderliegenden Glasschichten zusammen.",
    start: "Setzt drei Fenster mit 6, 9 und 12 Feldern zusammen. Das Zielmuster steht oben rechts. In jedes Feld kommen zwei Glasscheiben: eine von dir, eine von [Partner]. Rot + Gelb = Orange, Gelb + Blau = Grün, Rot + Blau = Violett. Für eine reine Farbe braucht ihr zwei gleiche Scheiben. Eure Vorräte sind begrenzt und die des Partners sind für dich nicht sichtbar. Sprecht vor dem Einsetzen ab, wer welche Farbe übrig hat.",
    blau: "Du legst die hintere Schicht ein.",
    gelb: "Du legst die vordere Schicht ein.",
    gut: "Licht fällt durch das fertige Fenster.",
    titel: "Ein rosa Fleck",
    text: "Im Licht der eingesetzten Glasscheiben fällt ein eingetrockneter rosa Tropfen auf dem Sims auf. Neben ihm steht eine Vase mit einer geöffneten Rosenknospe.",
    regel: "Mit den Tasten 1 bis 3 oder per Klick wählst du die Farbe, dann klickst du auf ein Feld. Nochmals dieselbe Farbe nimmt die Scheibe wieder heraus. Oben steht, wie viele Felder stimmen. Es gibt kein Zeitlimit.",
    hilfe: "Beginnt mit den Feldern, für die es nur eine mögliche Kombination gibt. Vergleicht eure Vorräte, bevor ihr die gemischten Farben verteilt. Für Orange zum Beispiel braucht ihr einmal Rot und einmal Gelb, nicht zwei orange Scheiben.",
    bar: "Da hat jemand etwas verschüttet. Falls ihr irgendwo noch so einen Fleck entdeckt, könnt ihr die Farbe vergleichen."
  },
  kochen: {
    name: "Der Punsch",
    haus: "Auf der Kochinsel liegt ein Rezept. Ein grosser runder Fleck verrät, wo gestern der Topf stand.",
    lobby: "Kocht nach dem alten Rezept drei Töpfe Punsch, bevor eure Zeit abläuft.",
    start: "Kocht vor Ablauf der Zeit drei Töpfe Punsch nach dem Rezept oben. Benötigt [Partner] eine Zutat, die auf deiner Seite liegt, reiche sie über die Mitte weiter; für deine Zutaten gilt dasselbe. Beim Schneiden klickst du, sobald der Strich im grünen Feld ist. Zum Mörsern hältst du die Maustaste gedrückt und ziehst Kreise. Mit leerer Hand am Topf rührst du um. In Runde 2 wechselt ihr die Seiten. In Runde 3 kann der Kater Zutaten stehlen.",
    gut: "Der Punsch ist fertig.",
    fehl: "Die Zeit ist um. Reicht euch fehlende Zutaten schon weiter, bevor der andere darauf warten muss. Vergesst nicht, rechtzeitig umzurühren.",
    titel: "Der Zettel vom Koch",
    text: "Ihr habt den dunkelroten Punsch aus Orange, Apfel, Zimt und Nelken auf der vorhandenen Fruchtbasis nachgekocht. Beim Rezept von gestern steht: «Abgeschmeckt. Fertig für die gemeinsame Runde nach der Zugabe.»",
    regel: "Klick nimmt eine Zutat, legt sie ab oder in den Topf. Über die Ablage in der Mitte reicht ihr euch die Sachen. Manche müssen zuerst aufs Brett oder in den Mörser. Ihr habt 190 Sekunden für alle drei Töpfe. Kocht der Topf über, fehlt wieder eine Zutat. Den Kater verjagst du mit einem Klick auf sein Fach.",
    hilfe: "Lies zuerst das Rezept und sag deinem Partner, welche Zutat du brauchst. Reiche ihm die Zutaten von deiner Seite. Schneiden braucht den richtigen Zeitpunkt, beim Mörsern machst du Kreise. Beim letzten Topf passt auf den Kater auf.",
    bar: "So sieht der Punsch nach dem Rezept aus. Merkt euch die Farbe, wenn ihr irgendwo noch ein Glas oder Bilder vom Abend findet."
  },
  buecher: {
    name: "Das Bücherregal",
    haus: "Die Bücher sind in Unordnung geraten. Ein Band steht so weit vor, dass man dahinter etwas erkennen kann.",
    lobby: "Ordnet die Bücher. Du siehst andere Merkmale als dein Partner.",
    start: "Sortiert zwei Regale mit fünf und sieben Büchern nach den Hinweisen auf euren Zetteln. Jeder sieht andere Merkmale: Farben oder Titel. Wenn eine Regel etwas nennt, das du nicht sehen kannst, frage den Partner, welches Buch gemeint ist. Klick zwei Bücher an, um ihre Positionen zu tauschen. Prüft gemeinsam, ob alle Regeln erfüllt sind.",
    blau: "Du siehst die Buchfarben. Dein Zettel nennt jedoch Titel, die nur [Partner] lesen kann. Frage nach den entsprechenden Büchern.",
    gelb: "Du siehst die Buchtitel. Dein Zettel nennt jedoch Farben, die nur [Partner] sehen kann. Frage nach den entsprechenden Büchern.",
    gut: "Hinter dem Regal wird etwas frei.",
    titel: "Das Wirkungsregister",
    text: "Hinter dem Regal liegt ein aufgeschlagenes Nachschlagewerk. Auf der markierten Seite steht: «Valentinszauber – Wirkung ab Mitternacht. Eine Portion: Die Trinkenden verlieben sich in die Person, an die sie beim Einsetzen der Wirkung gerade denken. Bei doppelter Menge setzt stattdessen Müdigkeit ein. Nach dem Erwachen fehlt die Erinnerung an die Feier.»",
    regel: "Ein angeklicktes Buch ist umrandet. Klickst du es nochmals an oder daneben, ist es wieder abgewählt. Stimmt die Reihe, geht es von selbst weiter. Es gibt kein Zeitlimit.",
    hilfe: "Ordnet euch zuerst Farben und Titel zu: beschreib deinem Partner die Position eines Buchs und lass ihn das Merkmal nennen, das du nicht lesen kannst. Danach arbeitet ihr eure beiden Regelzettel durch.",
    bar: "Müdigkeit und Gedächtnisverlust? Das passt zu eurem Zustand, als ich heute Morgen reinkam. Ob ihr auch herausfindet, was ihr getrunken habt?"
  },
  bett: {
    name: "Unter dem Himmelbett",
    haus: "Unter dem Bett glitzert etwas, und von dort kommt ein leises Schnarchen.",
    lobby: "Holt die drei verlorenen Dinge hervor, ohne die Katze zu wecken.",
    start: "Unter dem Bett liegen drei verlorene Gegenstände. Einer führt mit der Maus die Lampe, der andere den Greifarm. Leuchtet so, dass [Partner] den glitzernden Gegenstand greifen kann. Zieht ihn bis ganz nach vorn an den Rand. Berührt möglichst keine Flaschen: Sie machen Lärm. Leuchtet der Katze nicht direkt ins Gesicht; falls sie aufwacht, schlägt sie euch den Gegenstand weg. Danach tauscht ihr die Rollen.",
    blau: "Du beginnst mit der Lampe.",
    gelb: "Du beginnst mit dem Greifarm.",
    gut: "Alles hervorgeholt. Katze schläft noch.",
    titel: "Ein nicht abgeschickter Brief",
    text: "Ihr findet einen verlorenen Handschuh, eine gerissene Kette und ein zusammengefaltetes Blatt. Darauf steht: «Ich wollte dir heute eigentlich noch sagen, dass ich mich immer freue, wenn du da bist. Aber wenn ich es jetzt lese, klingt es bescheuert …» Der Rest fehlt. Keine Anrede, keine Unterschrift.",
    regel: "Lampe und Greifarm folgen deiner Maus. Wacht die Katze auf, liegt der Gegenstand danach an einer anderen Stelle, und ihr holt ihn nochmals. Verlieren könnt ihr nicht.",
    hilfe: "Wer die Lampe hat, leuchtet den Weg vor dem Greifarm aus. Wer greift, führt den Gegenstand bis ganz an die Bettkante. Passt auf die Flaschen und die Katze auf.",
    bar: "Den hätte man vielleicht doch zuerst jemandem zum Gegenlesen geben sollen. Ich würde ihn nicht laut vorlesen."
  },
  kerzen: {
    name: "Die Kerzen",
    haus: "Der Leuchter ist aus. Im Kerzenhalter steckt etwas, das in der Dunkelheit kaum zu erkennen ist.",
    lobby: "Bringt die richtigen Kerzen zum Brennen. Ihr kennt ab der zweiten Runde jeweils das Zielmuster des anderen.",
    start: "Ihr müsst drei Kerzenmuster herstellen. Beim Klick auf eine normale Kerze wechselt ihr Zustand und der ihrer beiden Nachbarn: an wird aus, aus wird an. Jeder darf nur die Kerzen mit seiner eigenen Fussfarbe anklicken. In Runde 1 sollen alle brennen. Ab Runde 2 zeigt dein Bildschirm das Zielmuster für [Partner]; deines siehst du nicht. Nennt die Kerzennummern. In Runde 3 ändern kurze Kerzen nur ihren eigenen Zustand.",
    blau: "Du bedienst die Kerzen mit blauem Fuss.",
    gelb: "Du bedienst die Kerzen mit gelbem Fuss.",
    gut: "Der Raum ist beleuchtet.",
    titel: "Die angesengte Rezeptkopie",
    text: "Unter dem Leuchter steckt ein halb verbrannter Papierstreifen. In blauer Tinte steht noch: «Valentinszauber … ab Mitternacht … auf keinen Fall nachdosieren.» Am Rand ist ein rosa Fleck.",
    zeichen: "Kerze",
    zahl: 3,
    ziffer: "Jemand hat eine 3 in eine Kerze geritzt. Vielleicht braucht ihr sie noch.",
    regel: "Die Kerzen sind nummeriert. «Von vorn» stellt die Kerzen auf den Anfang der Runde zurück. Es gibt kein Zeitlimit.",
    hilfe: "Bevor ihr klickt, sagt euch gegenseitig, welche eurer Kerzen am Schluss brennen sollen. Denk an die Nachbarn: Eine normale Kerze verändert auch sie. Die kurzen Kerzen der letzten Runde ändern nur sich selbst.",
    bar: "Da hat jemand etwas im Kerzenlicht verbrannt. Nicht sauber genug, um es unlesbar zu machen."
  },
  tuer: {
    name: "Die verschlossene Tür",
    haus: "Die Tür im Treppenhaus ist verschlossen. Vier Zeichen am Schloss erinnern an einen Löwen, eine Kerze, eine Tasse und einen Spiegel.",
    code: "Die zugehörigen Ziffern findest du bei vier Funden im Château. Bring sie in die Reihenfolge der Zeichen am Schloss.",
    lobby: "Der Code stimmt. Jetzt fehlen noch die sechs Zahlen hinter den Schlüssellöchern.",
    start: "Das erste Schloss wurde durch deinen Zifferncode geöffnet. Jetzt löst ihr gemeinsam das zweite Schloss mit sechs Zahlenrädern. Auf deinem Bildschirm stehen Fragen für deine Räder, aber nur [Partner] sieht die benötigten Zimmerbilder. Lies deine Fragen vor und lass die Gegenstände durchs Schlüsselloch zählen. Umgekehrt zählst du für [Partner]. Bewege das Schlüsselloch mit der Maus über das Bild. Sind alle sechs Zahlen eingestellt, drückt ihr beide die Klinke.",
    gut: "Die Tür ist offen.",
    titel: "Die Klinke",
    text: "Neben der Klinke sind mehrere Fingerabdrücke und ältere Schuhspuren im Staub zu sehen. Die Tür ist nicht verriegelt worden; sie ist lediglich mit dem Zahlenschloss ins Schloss gefallen.",
    regel: "Mit den Pfeilen neben den Rädern stellst du die Zahlen ein, alle liegen zwischen 1 und 9. Ein Bild wählst du per Klick oder mit den Zifferntasten. Stimmt etwas nicht, klemmt die Klinke ein paar Sekunden. Welches Rad falsch steht, verrät sie nicht. Beim dritten Mal verstellt sich das Schloss, und ihr bekommt neue Fragen.",
    hilfe: "Für den Code sammelt jeder seine vier Ziffernfunde. Beim zweiten Schloss lest ihr euch die Fragen vor. Der Partner schaut durchs Schlüsselloch nach und nennt die Anzahl. Wenn ihr beide fertig seid, drückt gemeinsam die Klinke.",
    bar: "Die Tür sieht ganz normal aus. Wahrscheinlich stand sie gestern offen und ist später zugefallen."
  },
  funk: {
    name: "Die Maschine",
    haus: "Auf dem Display erscheinen seltsame Zeichen. Im Gehäuse läuft ein altes Tonbandgerät.",
    lobby: "Entschlüsselt gemeinsam die gespeicherte Meldung.",
    start: "Ihr entschlüsselt drei Meldungen. In Runde 1 sieht einer die Zeichen, der andere die Tabelle und gibt die Buchstaben ein. Beschreibt die Zeichen in der richtigen Reihenfolge; einige sehen sich ähnlich. Nach Runde 1 tauscht ihr. In Runde 3 hat jeder einen Teil der Zeichen und einen Teil der Tabelle. Einen falschen eingegebenen Buchstaben entfernst du, indem du ihn anklickst.",
    gut: "Aufnahme wiederhergestellt.",
    titel: "Das Tonband",
    text: "Auf dem Band ist zuerst das Klavier zu hören. Zwischendurch ein kurzes Plopp, dann ein metallisches Klirren. Später, während der Zugabe, ist wieder ein leises Plopp mit einem Rührgeräusch zu hören. Keine deutlichen Stimmen.",
    regel: "Falsche Buchstaben kosten nichts. Ist die Meldung voll und falsch, klickst du einen Buchstaben an und setzt ihn neu. Es gibt kein Zeitlimit.",
    hilfe: "Lest die Zeichen der Reihe nach vor. Der Partner sucht in seiner Tabelle das passende Zeichen und gibt den Buchstaben ein. Achtet auf die kleinen Unterschiede. In Runde drei braucht ihr beide Tabellenhälften.",
    bar: "Eine Konzertaufnahme. Die beiden Geräusche gehören wohl nicht zum Klavier. Ob man sie auch auf den Bildern zuordnen kann?"
  },
  pinnwand: {
    name: "Die Pinnwand",
    haus: "Einige Bilder von gestern sind von der Pinnwand abgenommen und wahllos wieder befestigt worden.",
    lobby: "Bringt die Fotos der Feier gemeinsam in die richtige zeitliche Reihenfolge.",
    start: "Sortiert zwei Reihen mit sechs und acht Bildern von links (früher) nach rechts (später). Du siehst nur deine Fotos, [Partner] die übrigen. Auf jedem Foto sind zwei Zeitmerkmale sichtbar, etwa Kerze, Punsch, Torte oder Sterne. Beschreibt euch ihre Veränderungen und bringt die Fotos in eine gemeinsame Reihenfolge. Klick ein eigenes Foto an und danach den Platz, an den es gehört.",
    gut: "Die Fotos sind in Reihenfolge.",
    titel: "Die Schale im Bild",
    text: "Auf dem ersten Foto ist die Punschschale dunkelrot. Während des ersten Stücks ist sie rosa geworden; bei der Zugabe ist sie noch etwas heller. Vorher ist kein ausgeschenktes Glas zu sehen. Auf einem späteren Bild heben alle Gäste im Salon ein Glas; die Gläser enthalten den hellrosa Punsch. Erst danach ist die Schale deutlich leerer.",
    regel: "Ein aufgehängtes Foto kannst du anklicken und an einen anderen Platz hängen. Stimmt die Reihe, geht es von selbst weiter. Es gibt kein Zeitlimit.",
    hilfe: "Sucht zuerst Bilder mit einem gemeinsamen Merkmal, zum Beispiel eine unterschiedlich weit abgebrannte Kerze. Steckt sie gedanklich in eine Reihenfolge und fragt, welche Bilder des anderen dazwischen passen. Vergleicht auch Torte, Punsch und Sterne.",
    bar: "Die Schale verändert ihre Farbe, noch bevor ihr die Gläser leert. Das würde ich mir merken."
  },
  schaltpult: {
    name: "Das Schaltpult",
    haus: "Zwei Monitore sind schwarz. Auf dem dritten steht ein eingefrorener Zeitstempel.",
    lobby: "Versorgt die Bildschirme gemeinsam mit Strom und stellt die Aufzeichnungen wieder her.",
    start: "Ihr stellt drei Bildschirme wieder her. Oben steht deine Anweisung; oft befindet sich der passende Schalter auf [Partner]s Seite. Gib den Text weiter und betätige die Schalter, die [Partner] dir nennt. Ab dem zweiten Bildschirm sind die Schalter umschrieben. Beim dritten kann ein Blitz die Stromversorgung stören: Haltet dann beide gleichzeitig die Leertaste gedrückt oder klickt auf das Blitzsymbol, bis die Störung vorbei ist.",
    gut: "Die Aufzeichnungen laufen.",
    fehl: "Die Bildschirme sind wieder dunkel. Tauscht die Anweisungen gleich zu Beginn aus und stimmt euch bei der Überspannung ab.",
    titel: "Die Zeitstempel vom Konzert",
    text: "23:10 Uhr: Am seitlichen Bildrand, neben dem Klavier, bewegt sich eine Hand am Rand der Punschschale. 23:40 Uhr: In der Zugabe ist erneut eine Hand dort zu sehen, kurz vom Pfau verdeckt. Das Bild zeigt weder Gesichter noch erkennbare Kleidung. Was sich in den Händen befindet, ist nicht erkennbar.",
    regel: "Oben siehst du den Strom. Jede erledigte Anweisung bringt einen Punkt, jede verpasste kostet einen. Bei null wird es dunkel. Zieht ein Gewitter auf, haltet ihr beide gleichzeitig Leertaste oder Maus, bis es vorbei ist. Tippst du gerade im Chat, zählt die Leertaste nicht.",
    hilfe: "Schick deinem Partner die Anweisung, die du oben liest. Warte auf seine Anweisung für deine Schalter. Bei einem Blitz braucht es euch beide gleichzeitig; besprecht kurz, wann ihr drückt.",
    bar: "Die Kamera war wohl aufs Konzert gerichtet. Immerhin könnt ihr die beiden Bewegungen zeitlich einordnen."
  },
  malen: {
    name: "Malen und raten",
    haus: "Ein paar Halbporträts und eine frische Leinwand stehen vor einer bereits bemalten Skizze des Salons.",
    lobby: "Zeichnen und erraten. Vier Bilder, vier unterschiedliche Regeln.",
    start: "Ihr malt vier Begriffe; mindestens drei müssen erraten werden. Einer sieht das Wort und zeichnet, der andere tippt seine Vermutung in den Spielchat. Danach tauscht ihr. Pro Bild habt ihr 90 Sekunden. Die vier Zeichenregeln sind: normal zeichnen, mit einem Strich, blind und kopfüber. Vor jedem Bild wird die passende Regel angezeigt.",
    gut: "Drei Begriffe erraten!",
    fehl: "Nicht genug Bilder erraten. Vielleicht hilft ein einfacherer Umriss statt vieler Details. Neue Runde?",
    titel: "Eine Skizze vom Salon",
    text: "Hinter euren Leinwänden steht eine Skizze der Feier. Am Klavier ist eine Gruppe zu sehen, die Bar liegt weiter seitlich; der grosse Pfau verdeckt einen Teil der Schale. In der Zeichnung sind keine Gesichter ausgearbeitet.",
    regel: "Beim einen Strich darfst du nicht absetzen. Blind siehst du deine Linie nicht, und kopfüber sieht der andere dein Bild verkehrt herum. «leeren» wischt alles weg. Geraten wird im Chat, wer malt, kann dort nichts schreiben.",
    hilfe: "Als Zeichner konzentrierst du dich auf ein auffälliges Merkmal statt auf jedes Detail. Als Ratender schreibst du deinen Vorschlag ins Eingabefeld. Bei einem einzigen Strich planst du die Form vorher.",
    bar: "Der Zeichner hat den Salon tatsächlich ganz gut getroffen. Vom Klavier aus versperrt der Pfau einen Teil der Sicht auf die Bar."
  },
  globus: {
    name: "Der goldene Globus",
    haus: "Mehrere goldene Ringe drehen sich um einen gemeinsamen Mittelpunkt. Eine Kerze dahinter wirft unvollständige Schatten an die Wand.",
    lobby: "Dreht die Ringe gemeinsam, bis die Schattenbilder vollständig sind.",
    start: "Ihr stellt drei Schattenbilder aus vier, fünf und sechs Ringen her. Jeder dreht nur seine eigenen Ringe, sieht aber nur, welchen Schatten die Ringe des Partners werfen. [Partner] sieht deinen Schatten. Mitte und Rand sind richtig ausgerichtet und für beide sichtbar. Sagt einander, welche Ringe in welche Richtung gedreht werden sollen. In Runde 3 bewegt ein Ring den nächstäusseren mit.",
    gut: "Das Schattenbild ist vollständig.",
    titel: "Die Mitternachtsmarkierung",
    text: "Im vollständig ausgerichteten Schatten wird am Sockel des Globus eine kleine Uhrskala beleuchtet. Am Nachtpunkt steht handschriftlich: «Valentinszauber: Beginn 00:00».",
    regel: "Mit den Pfeilen neben deinen Ringen drehst du sie in Schritten nach links oder rechts. In Runde 3 nimmt jeder Ring den nächsten äusseren mit. Es gibt kein Zeitlimit.",
    hilfe: "Du kannst deinen eigenen Schatten nicht beurteilen. Frag den Partner, welcher deiner Ringe wie gedreht werden muss. Sag ihm dasselbe für seinen Schatten. In Runde drei achtet darauf, welcher nächste Ring sich mitbewegt.",
    bar: "Mitternacht. Wenn das eine Uhrzeit für irgendetwas war, passt sie jedenfalls zum Ende eurer Feier."
  },
  truhe: {
    name: "Der Sarg",
    haus: "Der lange Sarg ist geschlossen. Durch einen Spalt sieht man eine Decke und etwas, das wie ein Kabel aussieht.",
    lobby: "Einer dreht das Zahlenschloss, der andere horcht auf den Mechanismus.",
    start: "Das Schloss braucht vier Zahlen. Einer dreht am Zahlenrad und sieht die Kratzspuren. Der andere hört, ob eine Position stimmt. Ein einzelner kräftiger Schlag bedeutet richtig, ein doppelter hohler Schlag falsch. Der horchende Spieler bestätigt erst beim richtigen Signal. Nach jeder Zahl tauscht ihr die Rollen.",
    blau: "Du drehst zuerst am Rad.",
    gelb: "Du horchst zuerst.",
    gut: "Der Sarg ist offen.",
    titel: "Die Kopfhörer",
    text: "Im Sarg liegen eine Decke, ein Kissen und ein Kopfhörer. Am Kabel ist ein kleiner Anhänger befestigt: «Aufnahmezubehör – Klavier, Salon».",
    regel: "A und D oder die Knöpfe drehen das Rad, die Leertaste oder der Knopf «Jetzt einrasten» bestätigt. Bestätigst du zu früh, hörst du kurz nichts mehr. Dieses Rätsel braucht Ton, probiert ihn vorher aus.",
    hilfe: "Der Drehende probiert die Stellen mit Kratzspuren. Wenn du horchst, warte auf den einzelnen kräftigen Schlag und bestätige erst dann. Bei zwei hohlen Schlägen soll der andere weiterdrehen. Stelle sicher, dass du die Geräusche hörst.",
    bar: "Manche Leute legen Kopfhörer auf einen Tisch. Hier braucht es offenbar einen Sarg dafür."
  },
  traenke: {
    name: "Die Tränke",
    haus: "Das Buch liegt offen auf einer Rezeptseite. Zwischen den Zeilen stehen handschriftliche Ergänzungen.",
    haus2: "Im Flaschenregal stehen dicht nebeneinander unterschiedliche kleine und grosse Flaschen.",
    lobby: "Lest das Rezept gemeinsam und findet die passenden Zutaten.",
    start: "Einer hat das Rezeptbuch und findet heraus, welche Zutat zu welchem Zeitpunkt benötigt wird. Der andere hat das Flaschenregal und einen zusätzlichen Zettel. Nur beide Hinweise zusammen passen auf die richtige Flasche. Lest euch die Informationen vor, wählt die Flasche und tauscht anschliessend die Rollen. Pro Trank dürft ihr einmal danebengreifen. Zum Vergleichen kannst du Flaschen mit einem Klick unter ihnen persönlich ausstreichen.",
    gut: "Das Rezept ist entschlüsselt.",
    titel: "Die Herstellungsseite",
    text: "Die Seite ist mit «Valentinszauber – Festbrauch für die gemeinsame Punschrunde» überschrieben. Darunter stehen die Angaben für das kleine Fläschchen: «Farbe nach Herstellung: Rosa. Für eine Schale reicht ein Fläschchen. Nicht nachdosieren. Wirkungsbeginn: Mitternacht.» Am unteren Rand: «Wirkungsbeschreibung: siehe separates Register.»",
    regel: "Klick auf eine Flasche wählt sie aus. Ein Klick darunter streicht sie nur für dich durch. Pro Trank ist ein Fehlgriff frei, beim zweiten beginnt dieser Trank von vorn.",
    hilfe: "Wer das Buch hat, liest dem anderen die gesuchte Zutat und ihre Bedingungen vor. Wer am Regal steht, vergleicht das mit seinem Zettel und streicht Flaschen aus, die nicht passen. Erst dann auswählen.",
    bar: "Ein Valentinszauber also. Rosa klingt ja passend. Mich würde interessieren, wofür das Zeug gedacht war."
  },
  sterne: {
    name: "Die Sternkarte",
    haus: "Auf der Sternkarte sind die Sterne sichtbar. Die Verbindungslinien fehlen.",
    lobby: "Verbindet gemeinsam die Sterne zu drei Sternbildern.",
    start: "Ihr zeichnet drei Sternbilder: Herz, Kelch und Zwillinge. Beim Herz führt ihr gemeinsam einen Stift, einer horizontal, der andere vertikal. Bei zu grosser Abweichung geht es beim letzten Stern weiter. Beim Kelch sieht abwechselnd nur einer von euch den nächsten Stern. Sag dem anderen, wohin ihr den Stift bewegen müsst. Bei den Zwillingen haltet ihr den Faden intakt und sprecht jeden Schritt ab, damit er nicht reisst.",
    blau: "Beim Herz bewegst du den Stift nach links und rechts (A/D oder Pfeiltasten).",
    gelb: "Beim Herz bewegst du den Stift hoch und runter (W/S oder Pfeiltasten).",
    gut: "Alle drei Sternbilder sind sichtbar.",
    titel: "Das leere Flaschenfach",
    text: "Hinter der Karte öffnet sich ein kleines Fach. Im Samt befinden sich zwei leere runde Vertiefungen. Ein Zettel daneben lautet: «Leere Fläschchen zur Herstellung. Bei Entnahme das Fach wieder schliessen.»",
    regel: "Mit W A S D, den Pfeiltasten oder den Knöpfen. Beim Kelch geht es nach einem falschen Stern beim letzten richtigen weiter. Bei den Zwillingen führt jeder seinen eigenen Stern, und der Faden reisst, wenn einer zu weit vorausläuft.",
    hilfe: "Beim Herz sagst du dem Partner, wann ihr seitlich oder nach oben bzw. unten müsst. Beim Kelch nennst du den sichtbaren nächsten Stern, solange du ihn sehen kannst. Bei den Zwillingen bewegt euch so abgestimmt, dass der Faden nicht reisst.",
    bar: "Da fehlen offenbar kleine Fläschchen. Vergleicht die Grösse, falls ihr welche im Haus entdeckt."
  }
};

// Was es ausserhalb der 28 Rätsel zu finden gibt. Es steht im Notizbuch und
// der Barkeeper sagt etwas dazu, zählt aber nicht zum Fortschritt.
var EXTRAFUND = {
  labyrinth: {
    titel: "Lillys Notenblatt",
    text: "Am Ausgang hängt ein Notenblatt in der Hecke. Auf der Rückseite steht: «Nach der Zugabe bin ich durch den Garten raus. Da ging es noch allen gut, sie haben gelacht und sich Punsch geholt. Lilly»",
    bar: "Lilly, die am Klavier? Dann war sie wohl die Letzte, die euch noch auf den Beinen gesehen hat."
  }
};

// Hängt den Satz mit der Ziffer für die Tür an, wenn dieser Fund eine hat
function fundZahl(id) {
  const f = FUNDE[id];
  return f && f.ziffer ? '<span style="display:block;margin-top:10px;color:#f0c173">' + f.ziffer + "</span>" : "";
}
