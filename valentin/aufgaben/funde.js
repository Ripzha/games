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
//    zahl, zeichen   eine Ziffer für die Tür im Nebengebäude. Der Reihe
//            nach ergeben sie 2310, also zehn nach elf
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
    zahl: 2, zeichen: "Löwe",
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
    zahl: 3, zeichen: "Kerze",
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
    zahl: 1, zeichen: "Tasse",
    titel: "Das zerrissene Kreuzworträtsel",
    text: "Drei Wörter passten zu keiner Frage. Jemand hat sie gestern beim Kaffee eingetragen und das Blatt über den Tisch geschoben. Am Rand steht in einer anderen Schrift die Antwort: <i>Nur wenn du es auch lässt.</i>",
    bar: "Da sassen gestern also zwei am selben Tisch, mit demselben Einfall. Und jeder hat sich auf den anderen verlassen.",
    ort: "Im Garten liegt die Zeitung von gestern. Setzt euch hin, trinkt einen Kaffee und löst die Rätsel."
  },
  pinnwand: {
    titel: "Der Punsch auf den Fotos",
    text: "In der richtigen Reihenfolge fällt es auf. Bis elf Uhr ist der Punsch dunkelrot. Kurz danach ist er auf einmal heller und rosa, und eine halbe Stunde später noch einmal ein Stück. Dabei hat niemand nachgefüllt.",
    bar: "Ich dachte, das liegt am Licht. Man denkt ja immer, es liegt am Licht.",
    ort: "Im geheimen Raum hängt eine Pinnwand. Die Fotos vom Abend sind durcheinander."
  },
  truhe: {
    titel: "Das Nachtlager",
    text: "In der Truhe liegen eine Decke, ein Kissen und ein Zettel. <i>Falls ich hier aufwache: Ich weiss auch nicht, warum.</i> Jemand hat gespürt, dass die Erinnerung ging, und es sich noch rasch aufgeschrieben.",
    bar: "Sehr umsichtig. Ich bin einfach hinter der Bar eingeschlafen, irgendwann nach Mitternacht.",
    ort: "Die lange Truhe im Vampirzimmer hat ein Schloss. Einer dreht, einer horcht."
  },
  uhr: {
    titel: "Zehn vor zwölf",
    text: "Die Uhr war um zehn vor zwölf stehen geblieben. Am Sockel fehlt ein Stück, und auf dem Boden davor liegt es. Jemand ist dagegen gefallen. Eine Viertelstunde davor lief noch die Zugabe, und alle standen gerade. So schnell ging es.",
    bar: "Um zehn vor zwölf hat es im Spielzimmer gerumst. Ich dachte, jemand tanzt.",
    ort: "Die Uhr auf dem Kamin im Spielzimmer steht. Bringt sie wieder zum Ticken."
  },
  buecher: {
    titel: "Zwei Lesezeichen",
    text: "Hinter dem Regal liegt ein dünnes Buch über Liebestränke. Zwei Lesezeichen stecken darin, ein Band und ein abgerissener Kinoschein, beide auf derselben Seite. Zwei Leute haben dasselbe gelesen, und keiner hat das andere Lesezeichen erwähnt.",
    bar: "Zwei Leser auf einer Seite. In einem Buchklub wäre das ein Erfolg.",
    ort: "Im roten Zimmer stehen die Bücher falsch. Irgendetwas klemmt dahinter."
  },
  funk: {
    titel: "Das Tonband",
    text: "Das Band läuft. Man hört das Klavier, dann ein leises Plopp wie von einem Korken, dann rührt jemand um. Danach ist lange nichts. Beim zweiten Stück kommt alles noch einmal, Plopp und Rühren, nur klingen die Schritte anders.",
    bar: "Zweimal Plopp. Und beide Male spielte Musik, damit es keiner hört.",
    ort: "Im geheimen Raum steht eine Maschine, die gestern mitgelaufen ist. Man muss sie nur verstehen."
  },
  fenster: {
    titel: "Die Blüte auf dem Sims",
    text: "Im bunten Licht sieht man auf dem Sims einen rosa Tropfen, längst trocken. Die Knospe daneben ist aufgegangen, als Einzige im ganzen Topf. Ein Tropfen reicht also schon, damit sich etwas öffnet.",
    bar: "Hübsch. Ein Tropfen für eine Blume, eine Portion für eine ganze Schale. Und wir hatten zwei.",
    ort: "Das Küchenfenster braucht neue Scheiben. Zu zweit geht es, allein fehlen einem die Farben."
  },
  globus: {
    titel: "Die Kerbe",
    text: "Als das Bild stimmt, fällt der Schatten auf eine Kerbe am Sockel. <i>Neumond.</i> Daneben hat jemand das Datum von gestern eingeritzt und eine kleine Eins dahinter. Gestern war die Nacht dafür, und eine hätte genügt.",
    bar: "Es war also geplant. Von einem. Und dann eben noch von einem.",
    ort: "Im Vampirzimmer steht ein goldener Globus. Im Kerzenlicht wirft er einen seltsamen Schatten."
  },
  pfau: {
    titel: "Zwei Spuren",
    text: "Der Pfau macht einen Schritt zur Seite. Auf dem Podest hinter ihm sind Abdrücke von zwei verschiedenen Schuhen. Die einen liegen unter einem getrockneten Spritzer Punsch, die anderen mitten darauf. Sie standen also nacheinander hier, und jeder hielt sich für allein.",
    bar: "Hinter dem Pfau sieht einen niemand. Das wusste offenbar nicht nur einer.",
    ort: "Der Pfau im Salon steht nicht zufällig neben der Bar. Seid nett zu ihm, er prüft euch."
  },
  duft: {
    titel: "Das falsche Parfüm",
    text: "Eine der Flaschen riecht nach Rosen und darunter nach Punsch. Jemand hat sich damit die Hände eingerieben, um einen anderen Geruch loszuwerden. Ganz geklappt hat es nicht.",
    bar: "Rosen und Schuldgefühle. Eine schwere Mischung.",
    ort: "Auf dem Nachttisch im Schlafzimmer stehen Parfüms. Einer riecht, einer rät."
  },
  bett: {
    titel: "Der angefangene Brief",
    text: "Der Handschuh hat rosa Fingerspitzen, die Kette ist gerissen. Auf dem Papier steht ein Brief, der nach zwei Sätzen aufhört. <i>Morgen magst du mich vielleicht. Dann möchte ich dir sagen, dass ich ein wenig nachgeholfen habe.</i> Kein Name, keine Anrede.",
    bar: "Ich lese keine fremde Post. Was stand drin?",
    ort: "Unter dem Himmelbett im roten Zimmer liegt etwas. Und jemand schläft dort, der kein Licht mag."
  },
  becher: {
    titel: "Bis auf den letzten Tropfen",
    text: "Alle Becher sind leer getrunken, und am Boden klebt rosa Zucker. Der Trank hat den Punsch süsser gemacht. Darum haben alle noch einmal nachgeschenkt.",
    bar: "Sie haben mich gelobt! So gut sei der Punsch noch nie gewesen. Ich hätte misstrauisch werden sollen.",
    ort: "Im Bambusbad stehen Becher auf dem Hocker. Schaut gut hin, sie bleiben nicht, wo sie sind."
  },
  tuer: {
    titel: "Die klebrige Klinke",
    text: "An der Klinke klebt etwas Süsses, innen und aussen. Zweimal ist gestern jemand hinaufgegangen, und zweimal wieder herunter. Die Tür schliesst von selbst, jedes Mal musste also einer die Zahlen kennen.",
    bar: "Zweimal hinauf, zweimal hinunter. Und unten hat niemand gefragt, was es oben zu holen gab.",
    ort: "Im Nebengebäude ist auf der Treppe eine Tür mit Zahlenrädern. Dahinter wird es erst richtig spannend."
  },
  spiegel: {
    zahl: 0, zeichen: "Spiegel",
    titel: "Der Fleck am Kragen",
    text: "Jetzt seht ihr es. An beiden Kragen klebt derselbe rosa Fleck, Punsch und Zucker. Alle haben aus derselben Schale getrunken, auch die, die etwas hineingetan haben. Jeder rechnete ja nur mit seiner eigenen Portion.",
    bar: "Darum weiss es keiner mehr. Nicht einmal die, die es wissen müssten.",
    ort: "Der Spiegel im Bad ist beschlagen. Schaut zu zweit hinein, einer allein sieht nur die Hälfte."
  },
  tv: {
    titel: "Der Zettel aus der Sofaritze",
    text: "In der Sofaritze steckt ein Zettel. Gestern hat hier schon einmal jemand mitgeraten. <i>23 Uhr 45, Frage 1, gewusst. 23 Uhr 50, Frage 2, gewusst. 23 Uhr 55, Frage 3, wie heisse ich noch mal?</i> Danach kommt nur noch ein Strich quer übers Blatt.",
    bar: "Also um viertel vor zwölf wusste noch jeder alles. Zehn Minuten später hat mich einer gefragt, ob ich sein Vater bin.",
    ort: "Im Spielzimmer läuft der Fernseher. Die suchen da immer noch zwei Kandidaten."
  }
};
// Der Satz mit der Ziffer, für die Endtafel und für den Barkeeper
function fundZahl(id) {
  const f = FUNDE[id];
  return !f || f.zahl === undefined ? "" : '</p><p class="fund-zahl">Daneben ist ein Zeichen eingeritzt, <b>' + f.zeichen + "</b>, und dahinter eine <b>" + f.zahl + "</b>.";
}
