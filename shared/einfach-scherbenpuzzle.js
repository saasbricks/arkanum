/* ARKANUM – Einfache Sprache für Spiel 1: Scherben-Puzzle.
   Original (Florian Kempf / floke.studio) → einfache Fassung (saasbricks). Freigabe durch Flo steht aus.
   Regeln: kurze Sätze, ein Gedanke pro Satz, schwierige Wörter erklärt, Zahlen als Ziffern.
   Das ist „Einfache Sprache“, nicht die geprüfte „Leichte Sprache“. */
import common from './einfach-gemeinsam.js';

const exact = {
  ...common,
  // Startbildschirm
  'In der Porzellan-Manufaktur Meißen ist ein Regal umgekippt. Vier wertvolle Vasen liegen in Scherben! Kleb sie wieder zusammen. Jede reparierte Vase erzählt dir ein Stück Geschichte, und auf ihrem Boden findest du ein Geheimzeichen für dein Sticker-Album.':
    'In Meißen gibt es eine Werkstatt für Porzellan. Dort ist ein Regal umgefallen. 4 wertvolle Vasen sind kaputt. Kleb die Scherben wieder zusammen. Jede Vase erzählt dir dann eine Geschichte. Auf dem Boden jeder Vase ist ein geheimes Zeichen. Das Zeichen kommt in dein Sticker-Album.',
  'Zieh eine Scherbe an die passende Stelle der Vase.': 'Zieh eine Scherbe an ihren Platz an der Vase.',
  'Zieh neben der Vase, um sie zu drehen.': 'Willst du die Vase drehen? Dann zieh neben der Vase.',
  'Die runde Scherbe ist der Boden. Die gehört unten in den Fuß.': 'Die runde Scherbe ist der Boden. Sie gehört ganz nach unten.',
  // Level-Titel
  'Das Geheimrezept': 'Das geheime Rezept',
  'Höroldts Farben': 'Die Farben von Höroldt',
  'Kaendlers Schwäne': 'Die Schwäne von Kaendler',
  'Das Zwiebelmuster': 'Das Zwiebel-Muster',
  // Film-Untertitel Level 1
  'Dresden, um 1708: Der Alchemist Böttger soll für den König Gold herstellen.':
    'Dresden, um 1708. Der König will Gold. Der Forscher Böttger soll Gold machen.',
  'Gold klappt nicht. Aber mit Tschirnhaus findet er etwas fast genauso Wertvolles: das Rezept für Porzellan!':
    'Gold schafft er nicht. Aber mit seinem Helfer Tschirnhaus findet er etwas anderes. Das Rezept für Porzellan!',
  'Weil es so kostbar ist, nennt man Porzellan bald „weißes Gold“.':
    'Porzellan ist sehr wertvoll. Darum sagt man bald: „weißes Gold“.',
  '1710 wird in Meißen die erste Porzellan-Manufaktur Europas gegründet.':
    '1710 öffnet in Meißen die erste Porzellan-Werkstatt in Europa.',
  // Level 2
  '1720 kommt der Maler Höroldt nach Meißen.': '1720 kommt der Maler Höroldt nach Meißen.',
  'Er mischt neue, leuchtende Farben, die das Brennen im Ofen überstehen.':
    'Er mischt neue, leuchtende Farben. Die Farben halten auch im heißen Ofen.',
  'Er malt Fantasie-Bilder von China und Japan, obwohl er nie dort war.':
    'Er malt Bilder von China und Japan. Dabei war er nie dort. Er denkt sich die Bilder aus.',
  'Weil andere Meißen nachmachen, bekommt jedes Stück ein Erkennungszeichen: zwei gekreuzte Schwerter.':
    'Andere machen das Porzellan nach. Darum bekommt jedes Stück aus Meißen ein Zeichen: 2 gekreuzte Schwerter.',
  // Level 3
  '1731 kommt der Bildhauer Kaendler nach Meißen.': '1731 kommt Kaendler nach Meißen. Er ist Bildhauer. Er macht Figuren.',
  'Er macht aus Porzellan Figuren: Tiere, Schauspieler, ganze Szenen.': 'Er macht Figuren aus Porzellan. Zum Beispiel Tiere und Schauspieler.',
  'Für Graf Brühl entsteht ab 1737 ein riesiges Service mit Schwänen.': 'Ab 1737 macht er Geschirr für Graf Brühl. Auf dem Geschirr sind Schwäne.',
  'Es hat mehr als 2.000 Teile!': 'Es hat mehr als 2.000 Teile!',
  // Level 4
  'Um 1739 entsteht das Zwiebelmuster, ganz in Kobaltblau.': 'Um 1739 malt man das Zwiebel-Muster. Es ist ganz in Kobalt-Blau. Das ist ein kräftiges Blau.',
  'Das Blau wird unter die Glasur gemalt und dann im Ofen gebrannt.':
    'Das Blau kommt unter die Glasur. Die Glasur ist die glänzende Schicht. Dann kommt die Vase in den heißen Ofen.',
  'Fun Fact: Die „Zwiebeln“ sind eigentlich Granatäpfel und Pfirsiche.':
    'Lustig: Die „Zwiebeln“ sind gar keine Zwiebeln. Es sind Früchte: Granatäpfel und Pfirsiche.',
  'Das Muster wird bis heute in Meißen gemalt.': 'Das Muster wird bis heute in Meißen gemalt.',
  // Wusstest-du-Karten
  'Wusstest du? Das Arkanum': 'Wusstest du? Das Arkanum heißt: das Geheimnis',
  'Das Rezept war streng geheim und hieß „Arkanum“. Schau mal auf den Boden dieser Vase: Die ersten Stücke hatten noch gar kein Zeichen.':
    'Das Rezept war streng geheim. Das Geheimnis hieß „Arkanum“. Schau auf den Boden dieser Vase. Die ersten Vasen hatten noch kein Zeichen.',
  'Wusstest du? Das Erkennungszeichen': 'Wusstest du? Das Erkennungs-Zeichen',
  'Die Schwerter gehören zu den ältesten Marken der Welt, die bis heute benutzt werden. Stücke für den König bekamen ein „AR“ für Augustus Rex.':
    'Das Zeichen sind 2 gekreuzte Schwerter. Es ist eines der ältesten Zeichen der Welt. Man benutzt es bis heute. Stücke für den König bekamen die Buchstaben „AR“. AR steht für König August.',
  'Wusstest du? Marken verraten das Alter': 'Wusstest du? Das Zeichen verrät das Alter',
  'Auf diesem Boden sitzt ein Punkt zwischen den Schwertergriffen. Das heißt: hergestellt zwischen 1763 und 1774. Die eingeprägte Nummer gehört zur Form.':
    'Auf diesem Boden ist ein Punkt zwischen den Griffen der Schwerter. Das heißt: Die Vase ist von 1763 bis 1774. Die Nummer ist in den Boden gedrückt. Sie gehört zur Form der Vase.',
  'Wusstest du? Der Stern': 'Wusstest du? Der Stern',
  'Unter dem Chef Marcolini bekam die Marke einen Stern (1774 bis 1814). Und Kerben durch die Marke? Die zeigen: zweite Wahl.':
    'Von 1774 bis 1814 war Marcolini der Chef. In dieser Zeit hat das Zeichen einen Stern. Manchmal gehen Striche durch das Zeichen. Sie zeigen: Das Stück hat kleine Fehler.',
  // Tipps von Lotte
  'Zieh eine Scherbe an die richtige Stelle der Vase. Wenn sie passt, macht es Klick!':
    'Zieh eine Scherbe an ihren Platz an der Vase. Passt sie, macht es Klick!',
  'Schau dir den Boden genau an, bevor du ihn einsetzt. Da ist ein Zeichen drauf!': 'Schau dir den Boden genau an. Da ist ein Zeichen drauf!',
  'Mehr Scherben! Die Bilder in den Rahmen helfen dir beim Zuordnen.': 'Jetzt gibt es mehr Scherben. Schau auf die Bilder in den Rahmen. Sie helfen dir.',
  'Letzte Vase: das berühmte Zwiebelmuster. 19 Scherben, du schaffst das!': 'Das ist die letzte Vase. Sie hat 19 Scherben. Du schaffst das!',
  'Super! Ist eine Stelle hinten? Zieh neben der Vase, dann dreht sie sich.': 'Super! Ist ein Platz hinten? Dann zieh neben der Vase. So dreht sie sich.',
  'Die runde Scherbe ist der Boden. Die kommt unten in den Fuß!': 'Die runde Scherbe ist der Boden. Sie kommt ganz nach unten!',
  'Hängst du fest? Drück auf „Tipp“!': 'Weißt du nicht weiter? Drück auf „Tipp“!',
  'Der leuchtende Boden gehört unten in den Fuß der Vase.': 'Der Boden leuchtet. Er gehört ganz nach unten in die Vase.',
  'Die leuchtende Scherbe gehört an die gelbe Stelle vorne.': 'Eine Scherbe leuchtet. Sie gehört an den gelben Platz vorne.',
  'Ausgewählt! Tipp jetzt auf die Vase, wenn die Stelle vorne ist.': 'Ausgewählt! Ist der Platz vorne? Dann tipp auf die Vase.',
  // Sticker-Album und Abschluss
  'Geheimzeichen echter Meißner Marken': 'Geheime Zeichen von echtem Meißner Porzellan',
  'Mit deinen Stickern weißt du jetzt, woran man echtes Meißner Porzellan erkennt. Bereit für den nächsten Fall?':
    'Mit deinen Stickern kennst du jetzt die Zeichen von echtem Meißner Porzellan. Bist du bereit für den nächsten Fall?',
};

const patterns = [
  // „Noch ohne Marke · neu“ im Ergebnis
  [/^(.+) · neu$/, (m, L) => `${L(m[1]) ?? m[1]} · neu`],
];

export default { exact, patterns };
