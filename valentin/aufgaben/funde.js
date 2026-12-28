// ======================================================================
// Was die Aufgaben über die Nacht verraten
//
//    Hier stehen alle Funde an einer Stelle. Die Aufgabenseiten zeigen
//    den Text am Schluss, das Haus merkt sich, was jemand gefunden hat,
//    und der Barkeeper sagt etwas dazu.
//
//    Die Täter werden ausgelost. Deshalb darf hier nur stehen, WAS in
//    der Nacht passiert ist, nie WER es war.
//
//    titel   so heisst der Fund
//    text    steht auf der Endtafel der Aufgabe
//    bar     das sagt der Barkeeper, wenn man ihm den Fund zeigt
//    ort     so umschreibt er die Aufgabe, solange sie noch offen ist
// ======================================================================
var FUNDE = {
  klavier: {
    titel: "Das Programm vom Abend",
    text: "Hinter den Noten klemmt das Programm von gestern. <i>23 Uhr, Kanon für vier Hände.</i> Darunter mit Bleistift: <i>Zugabe um halb zwölf, weil alle so gebettelt haben.</i>",
    bar: "Beide Male standen alle ums Klavier und haben mir den Rücken zugedreht. Mir und dem Punsch.",
    ort: "Das Klavier hier vorne ist für vier Hände. Allein klingt es traurig."
  },
  kochen: {
    titel: "Der Punsch vom Koch",
    text: "Ihr probiert. Orange, Apfel, Zimt, Nelken. Er schmeckt nach Punsch und nach sonst gar nichts, und euch geht es bestens. In der Küche war also noch alles in Ordnung.",
    bar: "Natürlich war er in Ordnung. Ich habe ihn selbst probiert, bevor er hinausging. Danach stand er den ganzen Abend offen da.",
    ort: "In der Küche steht noch das Rezept vom Punsch. Kocht ihn doch einmal nach."
  },
  traenke: {
    titel: "Die Seite im Buch",
    text: "Ein Liebestrank. Unter dem Rezept steht noch eine Zeile, ganz klein: <i>Eine Portion öffnet das Herz. Zwei löschen die Nacht.</i> Im Regal daneben sind zwei Plätze leer, und im Staub sieht man, dass dort bis gestern Fläschchen standen.",
    bar: "Zwei Plätze? Dann hoffe ich, dass jemand beide zusammen genommen hat. Alles andere wäre ein sehr dummer Zufall.",
    ort: "Oben im Vampirzimmer liegt ein Buch offen. Einer liest, der andere mischt."
  },
  toilette: {
    titel: "Das Fläschchen im Rohr",
    text: "Ein kleines Fläschchen, leer. Es riecht süss. Jemand wollte, dass es verschwindet, und hat nicht mit euch gerechnet.",
    bar: "So eines stand hier nie. Meine Flaschen sind grösser. Leider.",
    ort: "Die Toilette unten im Bad ist verstopft. Ich gehe da nicht hin. Nehmt einen Pümpel mit."
  },
  kissen: {
    titel: "Das zweite Fläschchen",
    text: "Zwischen den Federn liegt ein Fläschchen, leer. Süsser Geruch, roter Wachsrest am Hals. Jemand hat es ins Kissen eingenäht, mit sehr eiligen Stichen.",
    bar: "Im Kissen. Wer versteckt denn etwas dort, wo jemand den Kopf hinlegt?",
    ort: "Im Schlafzimmer liegen zwei Kissen, die eine Abreibung verdient haben."
  },
  loewen: {
    titel: "Ein Korken mit Wachs",
    text: "Das Wasser spült etwas aus dem Löwenmaul. Ein winziger Korken mit rotem Wachs. Er gehört auf kein Weinglas und in keine Bierflasche.",
    bar: "Rotes Wachs. So verschliesst man etwas, das man nicht aus Versehen trinken soll.",
    ort: "Die Löwen im Schlafzimmer sind trocken. Da steckt etwas in den Rohren."
  },
  loewen2: {
    titel: "Noch ein Korken",
    text: "Auch dieser Löwe spuckt etwas aus. Wieder ein winziger Korken, wieder mit rotem Wachs. Er sieht aus wie der vom anderen Löwen. Es gab also zwei Fläschchen.",
    bar: "Zwei Korken in zwei Löwen. Da wollte jemand gründlich sein. Oder zwei Leute hatten dieselbe schlechte Idee.",
    ort: "Einer der Löwen im Schlafzimmer trinkt nicht alles. Der rechte will sein Wasser heiss."
  },
  kerzen: {
    titel: "Der angebrannte Zettel",
    text: "Im Licht sieht man ihn endlich. Unter dem Leuchter klemmt ein Zettel, halb verbrannt: <i>… dann lass ich es eben. Ich verlasse mich darauf, dass du es auch …</i> Der Rest ist Asche.",
    bar: "Klingt nach einer Abmachung. Klingt auch danach, als hätte sie keiner von beiden eingehalten.",
    ort: "Im roten Zimmer sind die Kerzen aus. Zündet sie an, dann seht ihr mehr."
  },
  sterne: {
    titel: "Die Zwillinge",
    text: "Hinter der Sternkarte springt ein Fach auf. Es ist leer, bis auf zwei runde Abdrücke im Samt. Daneben steht mit Bleistift: <i>Nur bei Neumond. Und nur eines.</i>",
    bar: "Neumond war gestern. Den Rest könnt ihr euch selbst zusammenreimen.",
    ort: "An der Wand im Vampirzimmer hängt eine Sternkarte. Da fehlen die Linien."
  },
  schaltpult: {
    titel: "Die Aufnahmen",
    text: "Die Bildschirme gehen an. 23 Uhr 10: Jemand beugt sich über den Punsch. 23 Uhr 40: Wieder jemand am Punsch, andere Grösse, anderer Gang. Beide Male ist das Gesicht nicht zu sehen. Die Zeit dazwischen fehlt nicht. Es waren zwei.",
    bar: "Zweimal. Und ich habe die ganze Zeit danebengestanden und Gläser poliert.",
    ort: "Hinter der verschlossenen Tür im Nebengebäude stehen Bildschirme. Die brauchen Strom."
  },
  malen: {
    titel: "Das Bild vom Abend",
    text: "Hinter euren Blättern steht eine Leinwand, die noch feucht ist. Jemand hat gestern den Salon gemalt. Alle tanzen. Die Schale mit dem Punsch steht am Rand, und niemand schaut hin.",
    bar: "Ich bin auch drauf. Ich sehe müde aus.",
    ort: "Im geheimen Raum stehen Leinwände. Einer malt, einer rät."
  },
  angeln: {
    titel: "Der lange Löffel",
    text: "Der Löffel aus der Punschschale. Er hat am Stiel einen rosa Rand, dort wo die Flüssigkeit stand. Jemand hat damit umgerührt und ihn danach in der Wanne versenkt.",
    bar: "Da ist er ja! Ich habe ab Mitternacht mit einer Gabel ausgeschenkt.",
    ort: "In der Wanne im Bambusbad schwimmt etwas. Oder es sinkt gerade."
  },
  sauna: {
    titel: "Die Schrift am Fenster",
    text: "Auf dem beschlagenen Fenster steht, mit dem Finger geschrieben: <i>ZWEI WAREN ZU VIEL</i>. In der Nacht sass hier jemand und hat begriffen, warum plötzlich alle umfielen. Im Punsch war nicht eine Portion gelandet. Es waren zwei.",
    bar: "Eine hätte uns alle ein bisschen verliebt gemacht. Zwei haben uns den Abend gekostet.",
    ort: "Heizt die Sauna ein. Auf kalten Fenstern liest man nichts."
  },
  raetsel: {
    titel: "Das zerrissene Kreuzworträtsel",
    text: "Drei Wörter passten zu keiner Frage. Jemand hat sie gestern beim Kaffee eingetragen und das Blatt über den Tisch geschoben. Am Rand steht in einer anderen Schrift die Antwort: <i>Nur wenn du es auch lässt.</i>",
    bar: "Da sassen gestern also zwei am selben Tisch, mit demselben Einfall. Und jeder hat sich auf den anderen verlassen.",
    ort: "Im Garten liegt die Zeitung von gestern. Setzt euch hin, trinkt einen Kaffee und löst die Rätsel."
  },
  tv: {
    titel: "Der Zettel aus der Sofaritze",
    text: "In der Sofaritze steckt ein Zettel. Gestern hat hier schon einmal jemand mitgeraten. <i>23 Uhr 45, Frage 1, gewusst. 23 Uhr 50, Frage 2, gewusst. 23 Uhr 55, Frage 3, wie heisse ich noch mal?</i> Danach kommt nur noch ein Strich quer übers Blatt.",
    bar: "Also um viertel vor zwölf wusste noch jeder alles. Zehn Minuten später hat mich einer gefragt, ob ich sein Vater bin.",
    ort: "Im Spielzimmer läuft der Fernseher. Die suchen da immer noch zwei Kandidaten."
  }
};
