/* ARKANUM – Einfache Sprache für Spiel 2: Fälscher-Jagd.
   Original (Florian Kempf / floke.studio) → einfache Fassung (saasbricks). Freigabe durch Flo steht aus.
   Regeln: kurze Sätze, ein Gedanke pro Satz, schwierige Wörter erklärt, Zahlen als Ziffern.
   Das ist „Einfache Sprache“, nicht die geprüfte „Leichte Sprache“. */
import common from './einfach-gemeinsam.js';

const exact = {
  ...common,
  // Startbildschirm
  // Sprechblase im Startbildschirm: Name und Text stehen im selben Element
  'Kommissarin KobaltAlarm! Heute Nacht wurde im Museum die Kobaltkönigin gestohlen, eine der kostbarsten Vasen aus Meißen. Die Diebe wollen uns austricksen und schicken uns Fälschungen. Hilf mir, jede zu entlarven. Jede entlarvte Fälschung verrät uns einen Buchstaben vom Versteck!':
    '<b>Kommissarin Kobalt</b>Alarm! Heute Nacht hat jemand im Museum eine Vase gestohlen. Sie heißt <span class="hl">Kobaltkönigin</span>. Sie ist eine der wertvollsten Vasen aus Meißen. Die Diebe wollen uns reinlegen. Sie schicken uns falsche Vasen. Hilf mir, die Fälschungen zu finden. Für jede Fälschung bekommen wir einen Buchstaben. Die Buchstaben verraten das Versteck!',
  'Lies den Steckbrief. So sieht das Original aus.': 'Lies den Steckbrief. Dort steht, wie die echte Vase aussieht.',
  'Dreh jede Vase um und prüf die Marke mit der Lupe.': 'Dreh jede Vase um. Prüf das Zeichen mit der Lupe.',
  'Sag, was nicht stimmt, oder ob es das Original ist.': 'Sag dann: Was stimmt nicht? Oder ist es die echte Vase?',
  'Die Kobaltkönigin und der Diebstahl sind ausgedacht. Die Merkmale der Marken sind echt.':
    'Die Kobaltkönigin und der Diebstahl sind ausgedacht. Die Zeichen auf den Vasen gibt es wirklich.',
  // Steckbrief
  'Gestohlen · Fahndung läuft': 'Gestohlen · Die Polizei sucht',
  'Malerei: nur Kobaltblau, zwölf Bildrahmen mit Granatäpfeln': '<b>Bilder:</b> nur in Blau. 12 Rahmen mit Granatäpfeln. Granatäpfel sind Früchte.',
  'Marke: gekreuzte Schwerter, blau UNTER der Glasur, leicht verschwommen':
    '<b>Zeichen:</b> 2 gekreuzte Schwerter. Sie sind blau. Sie liegen UNTER der Glasur. Die Glasur ist die glänzende Schicht. Darum sind die Schwerter etwas unscharf.',
  'Unter den Schwertern: ein Stern (Marcolini-Zeit, 1774–1814)': '<b>Unter den Schwertern:</b> ein Stern. Er ist aus der Zeit von 1774 bis 1814.',
  'Eingeprägte Nummer: E 115': '<b>Nummer im Boden:</b> E 115',
  'Malerzeichen: zwei blaue Punkte rechts neben der Marke': '<b>Zeichen vom Maler:</b> 2 blaue Punkte rechts neben den Schwertern',
  'Kennzeichen: ein kleiner brauner Brennfleck links unten': '<b>Besonderheit:</b> ein kleiner brauner Fleck links unten. Der Fleck kommt vom heißen Ofen.',
  // Spur 1
  'Vor dem Präsidium steht ein Paket. Darin: eine Vase und ein Zettel.': 'Vor der Polizei-Wache steht ein Paket. Darin sind eine Vase und ein Zettel.',
  '„Hier habt ihr eure Vase zurück. Wir haben sie nur ein bisschen hübscher gemacht. – Die Diebe“': '„Hier ist eure Vase. Wir haben sie nur schöner gemacht. – Die Diebe“',
  'Vergleich zuerst die Malerei mit dem Steckbrief. Manchmal sieht man es schon von vorne!':
    'Vergleich zuerst die Bilder auf der Vase mit dem Steckbrief. Manchmal sieht man den Fehler schon von vorne!',
  'Die Kobaltkönigin ist nur in Kobaltblau bemalt. Diese hier ist bunt. Die Diebe haben einfach eine Kopie mit Blumen bemalt.':
    'Die Kobaltkönigin ist nur blau bemalt. Diese Vase ist bunt. Die Diebe haben eine Kopie mit Blumen bemalt.',
  // Spur 2
  'Ein Sammler aus London bietet die Vase im Internet an. Wir lassen sie uns schicken.': 'Ein Mann aus London will die Vase im Internet verkaufen. Wir lassen sie uns schicken.',
  '„Gekreuzte Zeichen auf dem Boden. Eindeutig die Kobaltkönigin!“': '„Auf dem Boden ist ein Kreuz. Das ist ganz sicher die Kobaltkönigin!“',
  'Das sind zwei gekreuzte L mit Punkten darunter, das Zeichen der englischen Firma Longton Hall. Ähnlich, aber nicht Meißen.':
    'Das sind 2 gekreuzte L mit Punkten. Das ist das Zeichen von einer Firma aus England. Die Firma heißt Longton Hall. Es sieht ähnlich aus. Aber es ist nicht Meißen.',
  // Spur 3
  'Das Hinterzimmer': 'Das Zimmer hinten im Laden',
  'Ein anonymer Anruf: Die Vase steht im Hinterzimmer eines Antikladens in Dresden.':
    'Jemand ruft an. Er sagt seinen Namen nicht. Er sagt: Die Vase ist in Dresden. Sie steht in einem Laden für alte Sachen, im Zimmer hinten.',
  '„Schwerter, Nummer E 115, Malerpunkte. Alles da, oder?“': '„Schwerter, Nummer E 115, Punkte vom Maler. Alles ist da, oder?“',
  'Schau genau, was bei den Schwertern sitzt. Stern oder Punkt? Und wo?': 'Schau genau: Was ist bei den Schwertern? Ein Stern oder ein Punkt? Und wo ist er?',
  'Fast perfekt! Aber da ist ein Punkt zwischen den Griffen statt eines Sterns darunter. Das ist eine echte Meißen-Vase aus der Punktzeit 1763–1774, aber nicht unsere.':
    'Fast richtig! Aber da ist ein Punkt zwischen den Griffen. Unten fehlt der Stern. Die Vase ist echt aus Meißen. Sie ist von 1763 bis 1774. Aber es ist nicht unsere Vase.',
  // Spur 4
  'Auf dem Flohmarkt verkauft ein Mann eine Vase, die genau wie die Kobaltkönigin aussieht.': 'Auf dem Flohmarkt verkauft ein Mann eine Vase. Sie sieht genau aus wie die Kobaltkönigin.',
  '„Stern unter den Schwertern! Für euch nur 500 Euro.“': '„Da ist ein Stern unter den Schwertern! Für euch kostet sie nur 500 Euro.“',
  'Nimm die Lupe. Ist die Marke so verschwommen wie beim Original?': 'Nimm die Lupe. Ist das Zeichen so unscharf wie bei der echten Vase?',
  'Mit der Lupe sieht man es: Die Marke ist knackscharf und liegt oben auf der Glasur. Echte Schwerter sind unter die Glasur gemalt und leicht verschwommen. Aufgemalt, also gefälscht!':
    'Mit der Lupe sieht man es: Das Zeichen ist ganz scharf. Es liegt oben auf der Glasur. Echte Schwerter sind unter der Glasur. Darum sind sie etwas unscharf. Dieses Zeichen ist also gefälscht!',
  // Spur 5
  'Ein Taxi liefert eine schwere Kiste ins Präsidium. Der Fahrer weiß von nichts.': 'Ein Taxi bringt eine schwere Kiste zur Polizei-Wache. Der Fahrer weiß nichts davon.',
  '„Diesmal ist sie wirklich echt. Ehrenwort! – Die Diebe“': '„Diesmal ist sie wirklich echt. Versprochen! – Die Diebe“',
  'Das ist die beste Fälschung bisher. Prüf auch die kleinen Details vom Steckbrief!': 'Das ist die beste Fälschung bis jetzt. Prüf auch die kleinen Dinge auf dem Steckbrief!',
  'Marke, Stern und Nummer stimmen. Aber die zwei Malerpunkte und der braune Brennfleck fehlen. Die Diebe haben nicht genau genug hingeschaut, du schon!':
    'Zeichen, Stern und Nummer stimmen. Aber es fehlen die 2 Punkte vom Maler. Und es fehlt der braune Fleck. Die Diebe haben nicht genau geschaut. Du schon!',
  // Antworten im Urteil
  'Die Malerei ist bunt statt nur kobaltblau': 'Die Bilder sind bunt. Sie sollten nur blau sein.',
  'Keine Schwerter, sondern gekreuzte L': 'Das sind keine Schwerter. Das sind 2 gekreuzte L.',
  'Punkt zwischen den Griffen statt Stern darunter': 'Da ist ein Punkt zwischen den Griffen. Unten fehlt der Stern.',
  'Die Marke liegt scharf OBEN auf der Glasur': 'Das Zeichen ist scharf. Es liegt OBEN auf der Glasur.',
  'Malerpunkte und Brennfleck fehlen': 'Die Punkte vom Maler und der braune Fleck fehlen.',
  'Die eingeprägte Nummer ist falsch': 'Die Nummer im Boden ist falsch.',
  'Kerben gehen durch die Marke': 'Striche gehen durch das Zeichen.',
  'Punkt oben zwischen den Klingen statt Stern': 'Da ist ein Punkt oben zwischen den Klingen. Der Stern fehlt.',
  'Alles stimmt: Das ist die Kobaltkönigin!': 'Alles stimmt. Das ist die echte Kobaltkönigin!',
  'Du hast dir den Boden noch nicht angesehen!': 'Du hast den Boden noch nicht angeschaut!',
  // Ergebnis
  'Entlarvt!': 'Erwischt!',
  'Die Diebe lachen sich ins Fäustchen: Das war eine Fälschung! Der Buchstabe für diese Spur ist verloren.':
    'Die Diebe lachen. Das war eine Fälschung! Den Buchstaben für diese Spur bekommst du nicht.',
  'Es ist eine Fälschung, aber aus einem anderen Grund. Der Buchstabe für diese Spur ist verloren.':
    'Es ist eine Fälschung. Aber der Grund ist ein anderer. Den Buchstaben für diese Spur bekommst du nicht.',
  // Finale
  'Deine Spuren ergeben „MÜHLE“: die alte Mühle an der Elbe! Dort stehen drei Vasen. Nur eine ist die Kobaltkönigin.':
    'Deine Buchstaben ergeben das Wort „MÜHLE“. Das Versteck ist die alte Mühle an der Elbe! Dort stehen 3 Vasen. Nur eine ist die echte Kobaltkönigin.',
  'Mit Mühe finden wir das Versteck: eine alte Mühle an der Elbe! Dort stehen drei Vasen. Nur eine ist die Kobaltkönigin.':
    'Wir finden das Versteck trotzdem. Es ist eine alte Mühle an der Elbe! Dort stehen 3 Vasen. Nur eine ist die echte Kobaltkönigin.',
  '„Die echte kriegt ihr nie! – Die Diebe“': '„Die echte Vase bekommt ihr nie! – Die Diebe“',
  'Dreh alle drei um und vergleich jede Marke mit dem Steckbrief. Die Lupe hilft!': 'Dreh alle 3 Vasen um. Vergleich jedes Zeichen mit dem Steckbrief. Die Lupe hilft dir!',
  'Die Marke ist auf dem Boden. Dreh die Vase um!': 'Das Zeichen ist auf dem Boden. Dreh die Vase um!',
  'Welche ist die Kobaltkönigin?': 'Welche Vase ist die echte Kobaltkönigin?',
  'Schau dir erst die Böden an!': 'Schau dir zuerst die Böden an!',
  'Kerben gehen durch die Marke. Das ist zweite Wahl, nicht die Kobaltkönigin.':
    'Striche gehen durch das Zeichen. Das Stück hat kleine Fehler. Es ist nicht die Kobaltkönigin.',
  'Der Punkt sitzt oben zwischen den Klingen: 1924–1934. Zu jung für die Kobaltkönigin.':
    'Der Punkt ist oben zwischen den Klingen. Die Vase ist von 1924 bis 1934. Sie ist zu jung für die Kobaltkönigin.',
  // Ende
  'Die Diebe sind entkommen': 'Die Diebe sind weg',
  'Beide Versuche waren Fälschungen. Die echte Kobaltkönigin hatte den Stern, die Nummer E 115, zwei Malerpunkte und den Brennfleck.':
    'Beide Vasen waren falsch. Die echte Kobaltkönigin hat: den Stern, die Nummer E 115, 2 Punkte vom Maler und den braunen Fleck.',
  'Merke: Ein Zeichen allein beweist nichts. Erst wenn alle Details stimmen, ist es das Original.':
    'Merke: Ein Zeichen allein reicht nicht. Nur wenn alles stimmt, ist die Vase echt.',
};

const patterns = [
  [/^Spur (\d) · (.+)$/, (m, L) => `Spur ${m[1]} · ${L(m[2]) ?? m[2]}`],
  [/^Super! Neuer Buchstabe fürs Versteck: (\S)$/, (m) => `Super! Du bekommst einen neuen Buchstaben für das Versteck: <b>${m[1]}</b>`],
  [/^Du hast die echte Vase erkannt( \(\+\d+ Punkte\))?\. Sie steht wieder sicher im Museum, und die Diebe sitzen hinter Gittern\.$/,
    (m) => `Du hast die echte Vase gefunden${m[1] || ''}. Sie ist wieder sicher im Museum. Die Diebe sind im Gefängnis.`],
];

export default { exact, patterns };
