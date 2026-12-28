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
//    hilfe, bar   der Barkeeper, solange offen und wenn man ihm den Fund zeigt
//
//    Die Funde zeigen, WAS in der Nacht passiert ist, nie WER es war.
// ======================================================================
var FUNDE = {
  pfau: {
    name: "Der Pfau",
    haus: "Der Pfau steht neben der Bar. Zwischen seinem Podest und der Wand steckt ein zusammengefaltetes Stück Papier.",
    lobby: "Merkt euch das Pfauenrad und setzt es zu zweit wieder zusammen.",
    start: "Der Pfau zeigt euch sein Rad. Du siehst jede zweite Feder; [Partner] sieht die übrigen. Beim Nachlegen seid ihr aufeinander angewiesen: Du musst die Federn einstellen, die [Partner] gesehen hat, und umgekehrt. Beschreibt euch Farbe und Zeichen. Klick auf die Feder wechselt die Farbe, Klick auf das Zeichen wechselt das Symbol. Ihr dürft euch das Rad noch einmal ansehen.",
    gut: "Das Rad ist vollständig.",
    titel: "Der zerknitterte Rezeptrest",
    text: "Hinter dem Podest liegt ein kleiner, mit Bleistift beschriebener Zettel. Am Rand klebt ein rosa Tropfen. Lesbar ist nur noch: «Für eine Schale höchstens ein Fläschchen.»",
    hilfe: "Der Pfau zeigt euch unterschiedliche Federn. Schreibt euch auf, was der andere einstellen muss. Der Kerl ist ein ziemlicher Angeber.",
    bar: "Ein Fläschchen von was? Wenn ihr noch etwas dazu findet, legt den Zettel besser nicht weg."
  },
  klavier: {
    name: "Das Klavier",
    haus: "Aufgeschlagene Noten liegen auf dem Pult. Das Stück ist für zwei Personen geschrieben.",
    lobby: "Nehmt nebeneinander am Klavier Platz und spielt das Stück gemeinsam.",
    start: "Ihr spielt ein Stück für vier Hände. Acht Tasten gehören dir, die übrigen bedient [Partner]. Achtet auf eure eigenen Tasten und lasst dem anderen seinen Teil. Falls es euch zu schnell geht, könnt ihr den ruhigen Modus verwenden.",
    gut: "Das war eine Zugabe wert!",
    titel: "Das Abendprogramm",
    text: "Auf dem Pult steckt ein kleines Programm: «23:00 – Kanon zu vier Händen.» Darunter wurde nachträglich ergänzt: «23:30 – Zugabe. Gemeinsamer Punsch anschliessend im Salon.»",
    hilfe: "Beim Klavier fehlen dir die Tasten für die andere Hälfte. Hol dir jemanden an die zweite Seite.",
    bar: "Zwei Auftritte und danach der Punsch. Damit habt ihr schon einen Teil des Abends."
  },
  spiegel: {
    name: "Der Spiegel",
    haus: "Im beschlagenen Spiegel erkennst du am Kragen einen dunkleren Fleck. Mehr ist kaum zu erkennen.",
    lobby: "Bringt die Figur im Bad und ihr Spiegelbild gleichzeitig an ihr Ziel.",
    start: "Links siehst du das Bad, rechts sein Spiegelbild. Jede Bewegung wirkt auf beide Figuren, im Spiegel in umgekehrter Richtung. Ihr müsst beide Figuren zur selben Zeit auf die leuchtenden Zielfelder bringen. Trifft eine Figur auf ein Möbelstück, bleibt sie stehen; die andere kann weitergehen. Das könnt ihr ausnutzen. Berührt ihr Scherben, starten beide neu.",
    blau: "Du steuerst links und rechts und siehst nur die Hindernisse im Bad. [Partner] steuert hoch und runter. Sagt einander, wo der Weg frei ist.",
    gelb: "Du steuerst hoch und runter und siehst nur die Hindernisse im Spiegel. [Partner] steuert links und rechts. Sagt einander, wo der Weg frei ist.",
    gut: "Der Spiegel ist frei.",
    titel: "Der Fleck am Kragen",
    text: "Auf eurem Kragen sind kleine rosa Flecken zu sehen. Die Ränder sind eingetrocknet und klebrig. Es riecht schwach nach Orange und Zimt.",
    zeichen: "Spiegel",
    zahl: 0,
    hilfe: "Einer steuert quer, einer längs. Wenn einer von euch gegen einen Stuhl läuft, kann die andere Figur unter Umständen weiter. Probiert das aus.",
    bar: "Riecht nach Orange und Zimt. Hm, klebt offenbar nicht nur an einem von euch."
  },
  toilette: {
    name: "Die Toilette",
    haus: "Aus der geschlossenen Toilette kommt ein verdächtiges Glucksen. Weggehen löst das Problem leider nicht.",
    lobby: "Holt zwei Pümpel. Einer allein ist hier offenbar nicht genug.",
    start: "Drückt abwechselnd, damit sich die Verstopfung löst (Leertaste oder Klick). Wenn die Toilette rülpst, wartet. Zeigt sie einen Klemmer, müsst ihr gleichzeitig drücken. Achtet auf den Wasserstand – läuft die Schüssel über, beginnt ihr von vorn.",
    gut: "Endlich wieder frei.",
    fehl: "Zu spät. Das Wasser ist auf dem Boden. Wartet beim Rülpser und stimmt euch beim Klemmer ab.",
    titel: "Ein leeres Fläschchen",
    text: "Aus dem Abfluss kommt ein kleines Glasfläschchen. Es ist leer. Am Hals haftet rotes Wachs, und im Glas sitzt ein dünner rosa Film. Das Etikett fehlt.",
    hilfe: "Die Toilette gluckst schon eine Weile. Sucht euch jemanden, der mit anpackt. Ich bleibe lieber hier bei den Gläsern.",
    bar: "Eine winzige Flasche in der Toilette. Darauf wäre ich jetzt nicht gekommen. Behaltet sie lieber – den Geruch erkennt ihr vielleicht irgendwo wieder."
  },
  uhr: {
    name: "Die Kaminuhr",
    haus: "Die Kaminuhr ist beschädigt. Die Zeiger stehen nicht mehr richtig.",
    lobby: "Rekonstruiert die drei Uhrzeiten. Jeder kann nur einen Zeiger bewegen.",
    start: "Findet die gesuchten Zeiten mithilfe eurer Hinweise. Die Hinweise auf deinem Bildschirm betreffen vor allem den Zeiger von [Partner]. Benutzt die grossen Striche der Uhr; Zwischenpositionen zählen nicht. Beachtet auch die Veränderungen in den nächsten Runden. Sind beide Zeiger richtig eingestellt, setzt ihr gemeinsam das Pendel in Bewegung.",
    blau: "Dir gehört der kleine Zeiger (Stunden).",
    gelb: "Dir gehört der grosse Zeiger (Minuten).",
    gut: "Die Uhr läuft wieder.",
    titel: "Zehn vor zwölf",
    text: "Die rekonstruierte letzte Stellung der Uhr lautet 23:50. Am Sockel fehlt ein Stück; das Holzstück liegt direkt davor. Daneben ist ein Glas umgekippt.",
    hilfe: "Vergleicht eure Hinweise, bevor ihr an den Zeigern dreht. Einer hat die Stunden, einer die Minuten.",
    bar: "Zehn vor zwölf. Wer auch immer diese Uhr erwischt hat, hat ganze Arbeit geleistet."
  },
  tv: {
    name: "Die Quizshow",
    haus: "Auf dem Fernseher läuft noch die Quizshow von gestern. Die beiden Kandidatenplätze sind leer.",
    lobby: "Spielt euch gemeinsam durch zehn Fragen bis zur Million.",
    start: "Zehn Fragen trennen euch von einer Million Simoleons. Beratschlagt euch im Chat und klickt beide dieselbe Antwort an. Nur eine gemeinsame Wahl wird gewertet. Bei einer falschen Antwort beginnt ihr wieder bei Frage 1; ab 10’000 Simoleons fallt ihr nur noch auf diese Sicherheitsstufe zurück. Jeder Joker lässt sich einmal verwenden. Den Publikumsjoker könnt ihr beide nutzen.",
    blau: "Du hast den Joker 50:50; [Partner] kann den Barkeeper fragen.",
    gelb: "Du kannst den Barkeeper fragen; [Partner] hat den Joker 50:50.",
    gut: "Eine Million Simoleons!",
    titel: "Die Quiznotizen",
    text: "In der Sofaritze steckt eine Strichliste: «23:45 – 2 richtig. 23:55 – 5 richtig.» Darunter steht: «Reicht für heute. Rüber in den Salon.» Die restliche Seite ist leer. An einer Ecke ist ein getrockneter Glasring.",
    hilfe: "Zehn Fragen. Sprecht euch ab, bevor ihr beide eine Antwort bestätigt. Den Joker für mich dürft ihr einmal einsetzen.",
    bar: "Offenbar ist der Sender nicht das Einzige, das letzte Nacht irgendwann aufgehört hat. Die wollten anscheinend noch zu den anderen in den Salon."
  },
  kissen: {
    name: "Die Kissenschlacht",
    haus: "Auf dem Bett liegen Kissen in drei unterschiedlichen Grössen. Einem sieht man an, dass es gestern bereits etwas abbekommen hat.",
    lobby: "Drei Runden auf dem Bett. Wer mit einem Kissen umgehen kann, ist hier im Vorteil.",
    start: "Ihr tretet in drei Runden gegeneinander an. Jede Kissensorte verhält sich anders. Mit A/D läufst du, mit W springst du, mit S duckst du dich. Leertaste oder Klick schlägt zu; längeres Halten holt zum stärkeren Schlag aus. Treffen sich eure Schläge, prallen die Kissen ab. Passt auf die Bettkante auf. Nach der letzten Runde bekommt ihr beide den Fund – unabhängig davon, wer gewonnen hat.",
    gut: "Überall Federn!",
    titel: "Etwas in den Federn",
    text: "Zwischen den Federn des beschädigten Kissens liegt ein leeres, kleines Glasfläschchen. An der aufgerissenen Naht sind helle Fäden zu sehen. Das Glas riecht süsslich; am Hals haftet rotes Wachs.",
    hilfe: "Auf dem Bett könnt ihr gegeneinander antreten. Drei Runden – und ja, ihr dürft euch trotzdem nachher beide über den Fund freuen.",
    bar: "Das ist doch kein Platz für eine Glasflasche. Zum Glück habt ihr das Kissen erwischt, bevor sich jemand draufgesetzt hat."
  },
  duft: {
    name: "Der Nachttisch",
    haus: "Auf dem Nachttisch stehen mehrere Flakons ohne Etikett. Die Deckel wurden bunt durcheinander gelegt.",
    lobby: "Beschreibt Düfte, ohne die verbotenen Wörter zu benutzen.",
    start: "Einer von euch bekommt einen Duft und drei Wörter, die bei der Beschreibung nicht erlaubt sind. Beschreibt ihn im Chat. Der andere sieht neun Flaschen und wählt die passende. Danach tauscht ihr. Mindestens fünf der sechs Düfte müssen richtig sein. Eine falsche Flasche kostet 15 Sekunden.",
    gut: "Fünf von sechs – gute Nase!",
    fehl: "Eure Auswahl hat nicht gereicht. Probiert beim nächsten Versuch, an einen Ort oder eine Situation zu denken, statt den Duft direkt zu benennen.",
    titel: "Eine fragwürdige Duftwahl",
    text: "Neben drei offenen Parfümflaschen liegt ein Papierstreifen. Jemand hat die Düfte darauf mit kleinen Strichen bewertet. Der Streifen riecht inzwischen nach allen drei Parfüms gleichzeitig.",
    hilfe: "Versucht jemandem zu erklären, wie ein Geruch riecht, ohne ihn beim Namen zu nennen. Gar nicht so leicht.",
    bar: "Wer das alles auf einmal ausprobiert hat, war gestern wohl sehr darauf bedacht, gut zu riechen. Hat vielleicht etwas übertrieben."
  },
  loewen: {
    name: "Der linke Löwe",
    haus: "Die beiden grünen Löwen haben kein Wasser mehr. In einem Becken ist ein klebriger Rest zu sehen.",
    lobby: "Verbindet die Rohre so, dass beide Löwen wieder Wasser bekommen.",
    start: "Dreht die Rohrstücke per Klick. Das Wasser muss von der Zuleitung bis in beide Löwen gelangen. Jeder kann nur eine Hälfte des Netzes verändern. Teile [Partner] mit, wo eine Verbindung auf deiner Seite ankommt oder noch fehlt.",
    blau: "Du bedienst die linke Rohrhälfte.",
    gelb: "Du bedienst die rechte Rohrhälfte.",
    gut: "Beide Becken laufen voll.",
    titel: "Ein Korken im Becken",
    text: "Mit dem Wasser wird ein winziger Korken ins Becken gespült. Daran kleben rote Wachsreste. Der Korken ist kleiner als der Verschluss einer Weinflasche.",
    zeichen: "Löwe",
    zahl: 2,
    hilfe: "Wenn das Wasser nur einen Löwen erreicht, prüft, wo sich eure Hälften treffen. Vielleicht fehlt eine Drehung auf der anderen Seite.",
    bar: "Für eine Weinflasche ist der viel zu klein. Solche Verschlüsse gehören eher auf kleine Glasfläschchen."
  },
  loewen2: {
    name: "Der rechte Löwe",
    haus: "Der zweite Löwe bekommt sein warmes Wasser nicht. Daneben führt die Kaltwasserleitung zum anderen Becken.",
    lobby: "Führt warmes und kaltes Wasser getrennt zu den beiden Löwen.",
    start: "Der linke Löwe braucht kaltes, der rechte heisses Wasser. Dreht die Rohrstücke per Klick. Die beiden Leitungen dürfen sich nicht mischen. An Brücken können sie sich kreuzen, ohne verbunden zu sein. Ihr bearbeitet jeweils nur eine Hälfte. Sprecht euch ab, welche Leitung an welcher Stelle weitergeführt wird.",
    blau: "Du drehst die Rohre der linken Hälfte.",
    gelb: "Du drehst die Rohre der rechten Hälfte.",
    gut: "Kalt links, heiss rechts.",
    titel: "Ein weiterer kleiner Verschluss",
    text: "Aus dem rechten Becken kommt ein winziger Korken mit rotem Wachs. Seine Form und Grösse fallen auf.",
    hilfe: "Nicht die beiden Leitungen verbinden! An den Brücken kreuzen sie sich, ohne dass kalt und heiss zusammenkommen.",
    bar: "Bei diesen Löwen findet man ja erstaunliche Sachen. Was passt auf so eine kleine Öffnung?"
  },
  sauna: {
    name: "Die Sauna",
    haus: "Der Saunaofen ist kalt. Am Fenster sind im trockenen Glas einige matte, fingerbreite Linien zu sehen.",
    lobby: "Bringt die Sauna auf Temperatur. Was am Fenster steht, wird erst im Dampf sichtbar.",
    start: "Haltet die Temperatur im grünen Bereich. Der Zielbereich verschiebt sich dreimal nach oben. Bei jeder geschafften Stufe wird ein weiterer Teil der Schrift am Fenster sichtbar. Tauscht euch über die Temperatur aus. Wenn die Tür aufspringt, klickt sie zu. Leertaste oder Klick führt deine Aktion aus; bei leerem Vorrat mehrmals schnell drücken, um nachzufüllen.",
    blau: "Du legst Holz nach. Die Temperatur steigt erst mit etwas Verzögerung. Warte kurz auf die Wirkung, bevor du erneut Holz nachlegst.",
    gelb: "Du machst den Aufguss. Der Dampf kommt sofort, die Steine kühlen dabei ab. Achte auf die Temperatur.",
    gut: "Das Fenster beschlägt.",
    titel: "Eine Nachricht am Fenster",
    text: "Im Dampf erscheinen drei alte, mit dem Finger geschriebene Wörter: «WIR SIND UNTEN». Auf der Bank steht noch ein halbvolles Wasserglas.",
    hilfe: "Holz braucht etwas Zeit, Wasser wirkt sofort. Sag dem anderen lieber früh Bescheid, wenn die Temperatur aus dem grünen Bereich rutscht.",
    bar: "Offenbar hat es jemanden nach unten gezogen. Wahrscheinlich war es dort etwas geselliger als hier drin."
  },
  angeln: {
    name: "Angeln in der Wanne",
    haus: "Das Wasser in der Wanne ist kalt. Unter der Oberfläche treiben einige Dinge, die dort nicht hineingehören.",
    lobby: "Angelt die vier Gegenstände aus der Wanne, ohne die Schnur zu überlasten.",
    start: "Führt den Haken zunächst gemeinsam zu dem markierten Schatten. Du und [Partner] steuert jeweils eine Richtung. Sobald der Fang am Haken ist, zieht ihr ihn ein: Maus oder Leertaste gedrückt halten. Wird deine Schnur rot, sofort loslassen; der andere kann weiterziehen. Achtet auf eure Spannung. Insgesamt darf die Schnur dreimal reissen.",
    blau: "Du führst den Haken beim Auswerfen links und rechts.",
    gelb: "Du führst den Haken beim Auswerfen hoch und runter.",
    gut: "Vier Fänge, alles draussen.",
    fehl: "Die letzte Schnur ist gerissen. Lasst rechtzeitig los und zieht abwechselnd, sobald es für einen von euch zu viel Zug gibt.",
    titel: "Der lange Löffel",
    text: "Neben Badeente, Schwamm und Gummikrake habt ihr einen langen metallenen Löffel herausgezogen. In einer Rille am Stiel ist noch ein kleiner rosa Rest zu sehen.",
    hilfe: "Falls ihr in der Wanne etwas an der Angel habt, zieht nicht beide einfach drauflos. Einer kann nachlassen, während der andere weiterzieht.",
    bar: "Einen Löffel brauche ich wirklich nicht in der Badewanne. Wer von euch hat denn gestern alles nach oben geschleppt?"
  },
  becher: {
    name: "Die drei Becher",
    haus: "Drei umgedrehte Becher stehen auf dem Hocker. Einer wackelt leicht.",
    lobby: "Verfolgt die Kugel unter den Bechern gemeinsam. Der Dampf nimmt euch abwechselnd die Sicht.",
    start: "Merkt euch, unter welchem Becher die Kugel liegt. Danach tauschen die Becher ihre Plätze. Jeweils nur einer von euch sieht die Bewegung; der andere sieht Dampf. Sobald die Becher stehen bleiben, sag [Partner], wo die Kugel liegt. Beim nächsten Abschnitt übernimmt der andere. Am Ende müsst ihr denselben Becher anklicken. In der letzten Runde sind zwei Kugeln zu verfolgen.",
    gut: "Beide Augenpaare haben aufgepasst.",
    titel: "Die leeren Becher",
    text: "Auf den Böden der Becher sind eingetrocknete, rosafarbene Zuckerränder. Einer riecht noch schwach nach Zimt und Orange.",
    hilfe: "Wenn bei dir gerade alles beschlägt, lass dir die Position vom anderen sagen. Dann bleibst du auch beim nächsten Wechsel auf dem Laufenden.",
    bar: "Zimt und Orange. Offenbar hat jemand vom Punsch auch ein paar Becher hierher mitgenommen."
  },
  raetsel: {
    name: "Die Rätselseite",
    haus: "Auf dem Gartentisch liegt eine zerrissene Rätselseite von gestern. Die Stühle stehen einander zugewandt; jemand hat frischen Kaffee hingestellt.",
    lobby: "Löst die drei Zeitungsrätsel gemeinsam. Jeder hat einen anderen Teil der Seite.",
    start: "Ihr habt unterschiedliche Hälften der Rätselseite. Vergleicht eure Fragen, Hinweise und Antworten im Chat. Drei Rätsel warten auf euch; ihr habt dafür so viel Zeit, wie ihr braucht. Einige Antworten wurden gestern schon eingetragen. Prüft sie anhand der Fragen, statt sie ungeprüft zu übernehmen.",
    gut: "Die Rätselseite ist wieder vollständig.",
    titel: "Eine Nachricht im Kreuzworträtsel",
    text: "Drei vorausgefüllte Wörter passten überhaupt nicht zu den Fragen: «LASS DAS SEIN». In einer anderen Handschrift steht am unteren Rand: «Nur wenn du es auch lässt.» Auf der Rückseite ist ein Kaffeefleck.",
    zeichen: "Tasse",
    zahl: 1,
    hilfe: "Setzt euch in den Garten. Du hast vermutlich andere Hinweise auf der Zeitung als dein Gegenüber. Lest sie euch vor.",
    bar: "Lass das sein? Und dann auch noch eine Antwort. Das klingt, als hätten zwei Leute über etwas verhandelt."
  },
  fenster: {
    name: "Das bunte Fenster",
    haus: "Die Metalleinfassung des Küchenfensters ist leer. Die farbigen Glasscheiben stehen darunter in einer Kiste.",
    lobby: "Setzt das Fenster aus zwei übereinanderliegenden Glasschichten zusammen.",
    start: "Oben rechts seht ihr das fertige Muster. Jedes Feld braucht zwei Scheiben, eine von dir und eine von [Partner]. Rot + Gelb ergibt im Rätsel Orange; Gelb + Blau ergibt Grün; Rot + Blau ergibt Violett. Für eine reine Farbe benötigt ihr zwei Scheiben derselben Farbe. Die Vorräte sind knapp, und du siehst nicht, was der andere noch hat. Plant eure Kombinationen, bevor ihr die Scheiben einsetzt.",
    blau: "Du legst die hintere Schicht ein.",
    gelb: "Du legst die vordere Schicht ein.",
    gut: "Licht fällt durch das fertige Fenster.",
    titel: "Ein rosa Fleck",
    text: "Im Licht der eingesetzten Glasscheiben fällt ein eingetrockneter rosa Tropfen auf dem Sims auf. Neben ihm steht eine Vase mit einer geöffneten Rosenknospe.",
    hilfe: "Schaut euch an, welche Kombinationen ihr beide noch legen könnt. Es hilft nichts, wenn einer sein ganzes Rot verbraucht, während der andere noch drei rote Scheiben braucht.",
    bar: "Da hat jemand etwas verschüttet. Falls ihr irgendwo noch so einen Fleck entdeckt, könnt ihr die Farbe vergleichen."
  },
  kochen: {
    name: "Der Punsch",
    haus: "Auf der Kochinsel liegt ein Rezept. Ein grosser runder Fleck verrät, wo gestern der Topf stand.",
    lobby: "Kocht nach dem alten Rezept drei Töpfe Punsch, bevor eure Zeit abläuft.",
    start: "Oben steht das Rezept. Viele Zutaten, die du brauchst, befinden sich bei [Partner]; die Zutaten für seine Seite liegen bei dir. Reicht sie euch über die Mitte. Zum Schneiden klickst du, wenn sich der Strich im grünen Feld befindet. Zum Mörsern hältst du gedrückt und ziehst Kreise. Mit leerer Hand am Topf rührst du um. Im zweiten Durchlauf wechselt ihr die Seiten. Beim dritten passt auf den Kater auf, er stiehlt euch sonst Zutaten.",
    gut: "Der Punsch ist fertig.",
    fehl: "Die Zeit ist um. Reicht euch fehlende Zutaten schon weiter, bevor der andere darauf warten muss. Vergesst nicht, rechtzeitig umzurühren.",
    titel: "Der Zettel vom Koch",
    text: "Ihr habt den dunkelroten Punsch aus Orange, Apfel, Zimt und Nelken auf der vorhandenen Fruchtbasis nachgekocht. Beim Rezept von gestern steht: «Abgeschmeckt. Fertig für die gemeinsame Runde nach der Zugabe.»",
    hilfe: "Du musst nicht alles selber kochen. Reich deinem Partner die Zutaten weiter, sobald er sie anfordert.",
    bar: "So sieht der Punsch nach dem Rezept aus. Merkt euch die Farbe, wenn ihr irgendwo noch ein Glas oder Bilder vom Abend findet."
  },
  buecher: {
    name: "Das Bücherregal",
    haus: "Die Bücher sind in Unordnung geraten. Ein Band steht so weit vor, dass man dahinter etwas erkennen kann.",
    lobby: "Ordnet die Bücher. Du siehst andere Merkmale als dein Partner.",
    start: "Bringt jedes Buch an den Platz, den die beiden Zettel vorgeben. Klick zwei Bücher an, um ihre Positionen zu tauschen. Ohne die Angaben von [Partner] kannst du deine Regeln nicht vollständig auswerten.",
    blau: "Du siehst die Buchfarben. Dein Zettel nennt jedoch Titel, die nur [Partner] lesen kann. Frage nach den entsprechenden Büchern.",
    gelb: "Du siehst die Buchtitel. Dein Zettel nennt jedoch Farben, die nur [Partner] sehen kann. Frage nach den entsprechenden Büchern.",
    gut: "Hinter dem Regal wird etwas frei.",
    titel: "Das Wirkungsregister",
    text: "Hinter dem Regal liegt ein aufgeschlagenes Nachschlagewerk. Auf der markierten Seite steht: «Valentinszauber – Wirkung ab Mitternacht. Eine Portion: Die Trinkenden verlieben sich in die Person, an die sie beim Einsetzen der Wirkung gerade denken. Bei doppelter Menge setzt stattdessen Müdigkeit ein. Nach dem Erwachen fehlt die Erinnerung an die Feier.»",
    hilfe: "Wenn in deinen Regeln ein Titel steht, du aber nur Farben siehst, lass ihn dir zuordnen. Beim anderen ist es umgekehrt.",
    bar: "Müdigkeit und Gedächtnisverlust? Das passt zu eurem Zustand, als ich heute Morgen reinkam. Ob ihr auch herausfindet, was ihr getrunken habt?"
  },
  bett: {
    name: "Unter dem Himmelbett",
    haus: "Unter dem Bett glitzert etwas, und von dort kommt ein leises Schnarchen.",
    lobby: "Holt die drei verlorenen Dinge hervor, ohne die Katze zu wecken.",
    start: "Einer führt mit der Maus die Lampe, der andere den Greifarm. Leuchtet so, dass der Greifende den Gegenstand erkennen kann. Bringt ihn bis ganz an den vorderen Rand. Berührt möglichst keine Flaschen – sie scheppern. Leuchtet nicht direkt auf die schlafende Katze; wenn ihr sie weckt, schlägt sie euch den Gegenstand weg. Danach tauscht ihr.",
    blau: "Du beginnst mit der Lampe.",
    gelb: "Du beginnst mit dem Greifarm.",
    gut: "Alles hervorgeholt. Katze schläft noch.",
    titel: "Ein nicht abgeschickter Brief",
    text: "Ihr findet einen verlorenen Handschuh, eine gerissene Kette und ein zusammengefaltetes Blatt. Darauf steht: «Ich wollte dir heute eigentlich noch sagen, dass ich mich immer freue, wenn du da bist. Aber wenn ich es jetzt lese, klingt es bescheuert …» Der Rest fehlt. Keine Anrede, keine Unterschrift.",
    hilfe: "Da liegt etwas unter dem Himmelbett. Der eine braucht Licht vom anderen. Und passt auf das Tier auf, der Kater schläft dort gerne.",
    bar: "Den hätte man vielleicht doch zuerst jemandem zum Gegenlesen geben sollen. Ich würde ihn nicht laut vorlesen."
  },
  kerzen: {
    name: "Die Kerzen",
    haus: "Der Leuchter ist aus. Im Kerzenhalter steckt etwas, das in der Dunkelheit kaum zu erkennen ist.",
    lobby: "Bringt die richtigen Kerzen zum Brennen. Ihr kennt ab der zweiten Runde jeweils das Zielmuster des anderen.",
    start: "Wenn du auf eine normale Kerze klickst, wechselst du ihren Zustand und den ihrer beiden Nachbarn. In Runde 1 sollen alle brennen. Später müsst ihr bestimmte Kerzen an- oder ausgeschaltet lassen. Du siehst ab Runde 2 das Ziel für [Partner], nicht dein eigenes. Nutzt die Nummern der Kerzen, um euch die Ziele mitzuteilen. In Runde 3 schalten kurze Kerzen nur sich selbst um.",
    blau: "Du bedienst die Kerzen mit blauem Fuss.",
    gelb: "Du bedienst die Kerzen mit gelbem Fuss.",
    gut: "Der Raum ist beleuchtet.",
    titel: "Die angesengte Rezeptkopie",
    text: "Unter dem Leuchter steckt ein halb verbrannter Papierstreifen. In blauer Tinte steht noch: «Valentinszauber … ab Mitternacht … auf keinen Fall nachdosieren.» Am Rand ist ein rosa Fleck.",
    zeichen: "Kerze",
    zahl: 3,
    hilfe: "Bei den grossen Kerzen ändert sich auch der Zustand der Nachbarn. Helft einander mit dem Zielmuster. Die kurzen sind etwas unkomplizierter.",
    bar: "Da hat jemand etwas im Kerzenlicht verbrannt. Nicht sauber genug, um es unlesbar zu machen."
  },
  tuer: {
    name: "Die verschlossene Tür",
    haus: "Die Tür im Treppenhaus ist verschlossen. Vier Zeichen am Schloss erinnern an einen Löwen, eine Kerze, eine Tasse und einen Spiegel.",
    code: "Die zugehörigen Ziffern findest du bei vier Funden im Château. Bring sie in die Reihenfolge der Zeichen am Schloss.",
    lobby: "Der Code stimmt. Jetzt fehlen noch die sechs Zahlen hinter den Schlüssellöchern.",
    start: "Neben deinen Zahlenrädern stehen Fragen zu verschiedenen Zimmern. Die Bilder dazu kann nur [Partner] durch die Schlüssellöcher betrachten; du siehst umgekehrt die Zimmer für seine Fragen. Lest euch die Fragen vor, bewegt das Schlüsselloch mit der Maus über das Bild und zählt die gesuchten Dinge. Stellt alle sechs Räder richtig ein und drückt gemeinsam die Klinke.",
    gut: "Die Tür ist offen.",
    titel: "Die Klinke",
    text: "Neben der Klinke sind mehrere Fingerabdrücke und ältere Schuhspuren im Staub zu sehen. Die Tür ist nicht verriegelt worden; sie ist lediglich mit dem Zahlenschloss ins Schloss gefallen.",
    hilfe: "Für den ersten Code brauchst du vier Funde. Die Symbole am Schloss geben dir die Reihenfolge. Danach hilft dir ein Partner bei den Zimmerbildern.",
    bar: "Die Tür sieht ganz normal aus. Wahrscheinlich stand sie gestern offen und ist später zugefallen."
  },
  funk: {
    name: "Die Maschine",
    haus: "Auf dem Display erscheinen seltsame Zeichen. Im Gehäuse läuft ein altes Tonbandgerät.",
    lobby: "Entschlüsselt gemeinsam die gespeicherte Meldung.",
    start: "Einer von euch sieht die Zeichen der Meldung, der andere hat die Tabelle mit ihrer Bedeutung und gibt die passenden Buchstaben ein. Beschreibt euch die Zeichen sorgfältig – einige sehen ähnlich aus. Nach Runde 1 tauscht ihr. In Runde 3 erhält jeder einen Teil der Meldung und einen Teil der Tabelle. Einen falschen Buchstaben könnt ihr mit einem Klick in der Eingabe entfernen.",
    gut: "Aufnahme wiederhergestellt.",
    titel: "Das Tonband",
    text: "Auf dem Band ist zuerst das Klavier zu hören. Zwischendurch ein kurzes Plopp, dann ein metallisches Klirren. Später, während der Zugabe, ist wieder ein leises Plopp mit einem Rührgeräusch zu hören. Keine deutlichen Stimmen.",
    hilfe: "Einer kennt die Zeichen, einer hat die Tabelle. Beschreibt die kleinen Unterschiede, sonst verwechselt ihr sie. Später bekommt ihr beide bruchstückhafte Informationen.",
    bar: "Eine Konzertaufnahme. Die beiden Geräusche gehören wohl nicht zum Klavier. Ob man sie auch auf den Bildern zuordnen kann?"
  },
  pinnwand: {
    name: "Die Pinnwand",
    haus: "Einige Bilder von gestern sind von der Pinnwand abgenommen und wahllos wieder befestigt worden.",
    lobby: "Bringt die Fotos der Feier gemeinsam in die richtige zeitliche Reihenfolge.",
    start: "Sortiert die Bilder von links (früher) nach rechts (später). Du siehst nur deine eigenen Fotos, [Partner] die anderen. Beschreibt einander, wie weit die Kerze abgebrannt ist, wie viel Punsch und Torte noch da sind und welche Sterne im Fenster stehen. Auf jedem Bild sind nur zwei dieser Merkmale sichtbar. Klick ein Foto an und dann seinen Platz.",
    gut: "Die Fotos sind in Reihenfolge.",
    titel: "Die Schale im Bild",
    text: "Auf dem ersten Foto ist die Punschschale dunkelrot. Während des ersten Stücks ist sie rosa geworden; bei der Zugabe ist sie noch etwas heller. Vorher ist kein ausgeschenktes Glas zu sehen. Auf einem späteren Bild heben alle Gäste im Salon ein Glas; die Gläser enthalten den hellrosa Punsch. Erst danach ist die Schale deutlich leerer.",
    hilfe: "Beschreibt nicht nur, was auf euren Bildern zu sehen ist, sondern auch, was sich davon verändert. Vielleicht hat der andere ein Foto dazwischen.",
    bar: "Die Schale verändert ihre Farbe, noch bevor ihr die Gläser leert. Das würde ich mir merken."
  },
  schaltpult: {
    name: "Das Schaltpult",
    haus: "Zwei Monitore sind schwarz. Auf dem dritten steht ein eingefrorener Zeitstempel.",
    lobby: "Versorgt die Bildschirme gemeinsam mit Strom und stellt die Aufzeichnungen wieder her.",
    start: "Oben auf deinem Bildschirm steht eine Anweisung. Häufig befindet sich der passende Schalter bei [Partner]. Schickt euch die Anweisungen im Chat und betätigt den geforderten Schalter. Ab Bildschirm 2 werden die Schalter umschrieben statt benannt. In Runde 3 kann eine Überspannung auftreten. Haltet dann beide gleichzeitig die Leertaste oder klickt auf das Blitzsymbol, bis die Störung behoben ist.",
    gut: "Die Aufzeichnungen laufen.",
    fehl: "Die Bildschirme sind wieder dunkel. Tauscht die Anweisungen gleich zu Beginn aus und stimmt euch bei der Überspannung ab.",
    titel: "Die Zeitstempel vom Konzert",
    text: "23:10 Uhr: Am seitlichen Bildrand, neben dem Klavier, bewegt sich eine Hand am Rand der Punschschale. 23:40 Uhr: In der Zugabe ist erneut eine Hand dort zu sehen, kurz vom Pfau verdeckt. Das Bild zeigt weder Gesichter noch erkennbare Kleidung. Was sich in den Händen befindet, ist nicht erkennbar.",
    hilfe: "Die Beschriftung auf deinem Monitor ist meist für den anderen gedacht. Gib die Anweisung weiter. Falls es blitzt, müsst ihr beide eingreifen.",
    bar: "Die Kamera war wohl aufs Konzert gerichtet. Immerhin könnt ihr die beiden Bewegungen zeitlich einordnen."
  },
  malen: {
    name: "Malen und raten",
    haus: "Ein paar Halbporträts und eine frische Leinwand stehen vor einer bereits bemalten Skizze des Salons.",
    lobby: "Zeichnen und erraten. Vier Bilder, vier unterschiedliche Regeln.",
    start: "Einer von euch bekommt ein Wort und malt es; der andere tippt seinen Lösungsvorschlag in den Chat. Danach tauscht ihr. Beim ersten Bild zeichnet ihr normal, danach mit nur einem Strich, blind und schliesslich kopfüber. Drei der vier Begriffe müssen erraten werden. Pro Bild stehen euch 90 Sekunden zur Verfügung.",
    gut: "Drei Begriffe erraten!",
    fehl: "Nicht genug Bilder erraten. Vielleicht hilft ein einfacherer Umriss statt vieler Details. Neue Runde?",
    titel: "Eine Skizze vom Salon",
    text: "Hinter euren Leinwänden steht eine Skizze der Feier. Am Klavier ist eine Gruppe zu sehen, die Bar liegt weiter seitlich; der grosse Pfau verdeckt einen Teil der Schale. In der Zeichnung sind keine Gesichter ausgearbeitet.",
    hilfe: "Versucht das Merkmal zu malen, das man am Gegenstand zuerst erkennt. Bei nur einem Strich müsst ihr euch auf das Wichtigste beschränken.",
    bar: "Der Zeichner hat den Salon tatsächlich ganz gut getroffen. Vom Klavier aus versperrt der Pfau einen Teil der Sicht auf die Bar."
  },
  globus: {
    name: "Der goldene Globus",
    haus: "Mehrere goldene Ringe drehen sich um einen gemeinsamen Mittelpunkt. Eine Kerze dahinter wirft unvollständige Schatten an die Wand.",
    lobby: "Dreht die Ringe gemeinsam, bis die Schattenbilder vollständig sind.",
    start: "Bewege deine Ringe, um das Schattenbild an der Wand zu vervollständigen. Du kannst aber nur den Schatten der Ringe von [Partner] beurteilen; er sieht deinen. Mitte und Rand sind bereits richtig und für euch beide sichtbar. Leitet einander an: Richtung und kleine Drehungen helfen. In der letzten Runde bewegt ein Ring den nächstäusseren mit – plant die Reihenfolge.",
    gut: "Das Schattenbild ist vollständig.",
    titel: "Die Mitternachtsmarkierung",
    text: "Im vollständig ausgerichteten Schatten wird am Sockel des Globus eine kleine Uhrskala beleuchtet. Am Nachtpunkt steht handschriftlich: «Valentinszauber: Beginn 00:00».",
    hilfe: "Sag dem anderen, wie sein Schatten aussieht und wohin er drehen muss. Deiner ist für ihn sichtbar. Die festen Ränder zeigen euch die Richtung.",
    bar: "Mitternacht. Wenn das eine Uhrzeit für irgendetwas war, passt sie jedenfalls zum Ende eurer Feier."
  },
  truhe: {
    name: "Der Sarg",
    haus: "Der lange Sarg ist geschlossen. Durch einen Spalt sieht man eine Decke und etwas, das wie ein Kabel aussieht.",
    lobby: "Einer dreht das Zahlenschloss, der andere horcht auf den Mechanismus.",
    start: "Auf dem Zahlenrad sind mehrere Kratzspuren. Dreht es gemeinsam zu den möglichen Positionen: Nur eine pro Zahl ist richtig. Wer am Holz horcht, hört bei der richtigen Position einen einzelnen kräftigen Schlag; ein Doppelklang bedeutet falsch. Die horchende Person bestätigt die Position. Nach jeder Zahl tauscht ihr die Rollen.",
    blau: "Du drehst zuerst am Rad.",
    gelb: "Du horchst zuerst.",
    gut: "Der Sarg ist offen.",
    titel: "Die Kopfhörer",
    text: "Im Sarg liegen eine Decke, ein Kissen und ein Kopfhörer. Am Kabel ist ein kleiner Anhänger befestigt: «Aufnahmezubehör – Klavier, Salon».",
    hilfe: "Beim Sargschloss muss einer zuhören und der andere drehen. Der einzelne Schlag ist das Zeichen zum Bestätigen.",
    bar: "Manche Leute legen Kopfhörer auf einen Tisch. Hier braucht es offenbar einen Sarg dafür."
  },
  traenke: {
    name: "Die Tränke",
    haus: "Das Buch liegt offen auf einer Rezeptseite. Zwischen den Zeilen stehen handschriftliche Ergänzungen.",
    haus2: "Im Flaschenregal stehen dicht nebeneinander unterschiedliche kleine und grosse Flaschen.",
    lobby: "Lest das Rezept gemeinsam und findet die passenden Zutaten.",
    start: "Einer von euch hat das Rezeptbuch und ermittelt daraus, welche Zutat zu welchem Zeitpunkt erforderlich ist. Der andere steht vor dem Regal und hat einen zusätzlichen Hinweis auf seinem Zettel. Erst zusammen liefern eure Angaben die passende Flasche. Sprecht die Informationen ab, wählt die Zutat und tauscht danach die Rollen. Pro Trank ist ein Fehlversuch erlaubt. Mit einem Klick unter eine Flasche kannst du sie für dich ausstreichen.",
    gut: "Das Rezept ist entschlüsselt.",
    titel: "Die Herstellungsseite",
    text: "Die Seite ist mit «Valentinszauber – Festbrauch für die gemeinsame Punschrunde» überschrieben. Darunter stehen die Angaben für das kleine Fläschchen: «Farbe nach Herstellung: Rosa. Für eine Schale reicht ein Fläschchen. Nicht nachdosieren. Wirkungsbeginn: Mitternacht.» Am unteren Rand: «Wirkungsbeschreibung: siehe separates Register.»",
    hilfe: "Der Zettel vor dem Regal reicht nicht ohne die Angaben im Buch. Und das Buch allein verrät nicht, welche Flasche ausgewählt werden muss.",
    bar: "Ein Valentinszauber also. Rosa klingt ja passend. Mich würde interessieren, wofür das Zeug gedacht war."
  },
  sterne: {
    name: "Die Sternkarte",
    haus: "Auf der Sternkarte sind die Sterne sichtbar. Die Verbindungslinien fehlen.",
    lobby: "Verbindet gemeinsam die Sterne zu drei Sternbildern.",
    start: "Ihr zeichnet Herz, Kelch und Zwillinge. Beim Herz führt ihr denselben Stift gemeinsam: einer bewegt ihn seitlich, einer nach oben und unten. Wenn ihr zu weit von der Linie abkommt, geht es am letzten Stern weiter. Beim Kelch sieht jeweils nur einer den nächsten Stern. Sag dem anderen, wohin ihr müsst, sobald du ihn sehen kannst. Bei den Zwillingen müsst ihr darauf achten, dass der Faden nicht reisst.",
    blau: "Beim Herz bewegst du den Stift nach links und rechts (A/D oder Pfeiltasten).",
    gelb: "Beim Herz bewegst du den Stift hoch und runter (W/S oder Pfeiltasten).",
    gut: "Alle drei Sternbilder sind sichtbar.",
    titel: "Das leere Flaschenfach",
    text: "Hinter der Karte öffnet sich ein kleines Fach. Im Samt befinden sich zwei leere runde Vertiefungen. Ein Zettel daneben lautet: «Leere Fläschchen zur Herstellung. Bei Entnahme das Fach wieder schliessen.»",
    hilfe: "Beim ersten Bild steuert jeder nur eine Richtung. Beim Kelch musst du dem anderen sagen, wo der Stern ist, den er gerade nicht sehen kann.",
    bar: "Da fehlen offenbar kleine Fläschchen. Vergleicht die Grösse, falls ihr welche im Haus entdeckt."
  }
};

// Hängt die Ziffer für die Tür an, wenn dieser Fund eine hat
function fundZahl(id) {
  const f = FUNDE[id];
  if (!f || f.zahl === undefined) return "";
  return '<br><span style="display:inline-block;margin-top:8px;padding:3px 12px;border:1px solid #7a6230;border-radius:6px;color:#f0c173">' + f.zeichen + " &nbsp;<b>" + f.zahl + "</b></span>";
}
