# Barrierefreiheit – Prüfbericht ARKANUM

Stand: **03.12.2026** · Geprüft: Landing Page, Scherben-Puzzle, Fälscher-Jagd · Maßstab: WCAG 2.1 AA (EN 301 549)

Dieser Bericht hält fest, was gemessen wurde und was noch fehlt. ARKANUM ist ein Demonstrator und **nicht** vollständig WCAG-konform. Die offenen Punkte stehen unten.

## Kurzfassung

| Seite | Lighthouse Barrierefreiheit | Best Practices | SEO | Performance* | axe-core Verstöße |
|---|---|---|---|---|---|
| Landing Page | **100** / 100 | 100 / 100 | 100 / 100 | 94 / 100 | **0** |
| Scherben-Puzzle | **100** / 100 | 100 / 100 | 100 / 100 | 29 / 38 | **0** (5 Spielzustände) |
| Fälscher-Jagd | **100** / 100 | 100 / 100 | 100 / 100 | 38 / 45 | **0** (7 Spielzustände) |

Werte jeweils *mobil / Desktop*, mit Standard-Einstellungen. **Mit hohem Kontrast, 150 % Schrift und Einfacher Sprache** ergeben sich dieselben Werte: Barrierefreiheit, Best Practices und SEO jeweils 100, axe 0 Verstöße. Im Kontrastmodus prüft axe zusätzlich die AAA-Regel „Kontrast (erhöht)“ mit 7 : 1, auch sie ohne Verstoß.

\* **Performance lokal gemessen:** mit Software-WebGL (SwiftShader), ohne Kompression und ohne Caching, mobil mit 4-fach gedrosselter CPU. Den größten Teil der Blockierzeit verursacht die Grafik: Alle Texturen und Motive werden beim Start im Browser gezeichnet. Auf Geräten mit Grafikchip ist das deutlich schneller. Nach dem Livegang messen wir gegen die echte Adresse erneut.

## Wie gemessen wurde

- **axe-core 4.14.1** über `@axe-core/playwright`, Regelsätze `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`, `best-practice`.
  - Geprüft in Desktop (1440×900) und Mobil (390×844, Touch), jeweils in diesen Zuständen:
    - Startbildschirm
    - laufendes Spiel
    - Sticker-Album
    - Optionen
    - Ergebniskarte
    - Steckbrief
    - Urteil
    - Ergebnis
    - Finale
    - Handbuch
  - Zwei Einstellungs-Kombinationen: Standard sowie hoher Kontrast + 150 % Schrift + Einfache Sprache. Im Kontrastmodus ist zusätzlich `wcag2aaa` aktiv (Kontrast 7 : 1).
  - Ergebnis: **0 Verstöße in 52 Zuständen.**
  - Bei „color-contrast“ meldet axe einige Elemente als *unvollständig*. Das betrifft Text über Verläufen und weichgezeichneten Hintergründen, den axe nicht automatisch bewerten kann. Die Textfarben haben wir gegen die Flächenfarben nachgerechnet (siehe Kontraste).
- **Lighthouse 12.8.2** (Chromium 131, headless), Voreinstellung mobil und `--preset=desktop`. Für den zweiten Durchlauf waren die Einstellungen (Kontrast, 150 %, Einfache Sprache) im Browserprofil gespeichert; der Abschluss-Screenshot von Lighthouse bestätigt, dass sie aktiv waren.
- **Layout bei 390 × 844:** automatischer Test auf Überlappung zwischen Textebenen, Text außerhalb des Bildschirms und horizontales Überlaufen. Geprüft für 100, 125 und 150 % sowie mit hohem Kontrast, in Startbildschirm, Spiel, Optionen, Ergebniskarte, Album, Steckbrief, Akte mit Sprechblase, Urteil, Ergebnis und Finale. Ergebnis: **keine Überlappung, nichts abgeschnitten.** Lange Inhalte (Dialoge, Ergebniskarte, Akte, Sprechblase) scrollen bei großer Schrift innerhalb ihres Rahmens.
- **Vorlesen:** mit einer nachgebauten Sprachausgabe getestet: drei Stimmen, eine lokale deutsche, „Google Deutsch“ online und eine lokale englische. Gewählt wird nur die lokale deutsche Stimme.
  - Ein Klick liest vor (`aria-pressed=true`), ein zweiter Klick stoppt.
  - Das Schließen eines Dialogs und ein Level- oder Spurwechsel brechen ab.
  - Das Vorlesetempo 0,75 / 1 / 1,25 wird übernommen.
  - Bei eingeschalteter Einfacher Sprache wird die einfache Fassung gelesen.
  - Gibt es nur „Google Deutsch“, verschwinden die Knöpfe und die Einstellungen zeigen einen Hinweis.
  - Ohne Nachbau findet Chromium auf macOS 11 lokale deutsche Stimmen und wählt „Anna“.
- **Einfache Sprache:** Abdeckungstest über alle Zustände beider Spiele (4 Level, 5 Spuren, Finale, Ende, Album, Handbuch). **Kein Text mit Wörterbucheintrag blieb unersetzt.** Nicht umgeschrieben sind nur kurze Bedientexte wie „Spur 2 von 5“ oder Knopf-Beschriftungen. Zurückschalten stellt die Originaltexte wieder her.
- **CSP:** Alle Tests liefen gegen einen lokalen Server mit genau der Content-Security-Policy von CloudFront. Nichts wurde blockiert.
- **Playwright-Durchläufe:** beide Spiele per Ziehen, per Antippen und per Tastatur durchgespielt. Geprüft wurden außerdem Ansagen (aria-live), Fokusführung in Dialogen und Beschreibungen der Marken.
- **Nicht durchgeführt:** Test mit echten Screenreadern (VoiceOver, NVDA, TalkBack) und Test mit Nutzerinnen und Nutzern. Beides steht noch aus.

## Was umgesetzt ist

- **Antippen statt Ziehen (Puzzle):** Scherbe antippen, dann die Vase antippen. Ziehen bleibt möglich.
- **Tastatur (Puzzle):**
  - <kbd>Tab</kbd> wählt eine Scherbe aus. Sie pulsiert im 3D-Bild, und eine Hinweisleiste nennt sie.
  - <kbd>←</kbd> <kbd>→</kbd> drehen die Vase.
  - <kbd>Enter</kbd> setzt die Scherbe ein.
- **Tastatur (Fälscher-Jagd):**
  - Alle Werkzeuge sind Knöpfe.
  - <kbd>←</kbd> <kbd>→</kbd> drehen die Vase, <kbd>↑</kbd> <kbd>↓</kbd> kippen sie.
  - Bei eingeschalteter Lupe bewegen die Pfeiltasten die Lupe.
- **Screenreader:**
  - Ansagen über `aria-live` für Levelstart, eingesetzte Scherben, Filmuntertitel, Hinweise der Begleitfiguren, Spuren und Urteile.
  - Die Vasenböden werden in Text beschrieben (Marke, Stern, Punkte, Nummer, Brennfleck), mit der Lupe auch die Lage der Marke unter oder auf der Glasur.
  - Sticker und Beweisbilder haben Textalternativen.
  - Die Scherben sind für Screenreader als Liste mit Position (obere, mittlere, untere Reihe, Boden) erreichbar.
- **Dialoge:**
  - `role="dialog"`, `aria-modal`, benannte Überschrift.
  - Beim Öffnen springt der Fokus hinein. Er bleibt im Dialog und kehrt beim Schließen zurück.
  - Mit <kbd>Esc</kbd> lassen sich Dialoge schließen, wo das sinnvoll ist.
  - Der Hintergrund ist so lange `inert`.
- **Vorlesen** (Lautsprecher-Knopf):
  - Vorhanden an Spielanleitung, Ergebniskarte, Sticker-Album, Abschluss, Steckbrief, Ermittlungsakte, Urteil/Ergebnis/Finale, Detektiv-Handbuch, den Sprechblasen von Lotte und Kommissarin Kobalt sowie auf der Landing Page.
  - Nur auf Knopfdruck, nie automatisch. So kommt es nicht zu Konflikten mit Screenreadern.
  - Es werden **nur lokal installierte deutsche Stimmen** genutzt (`localService`). Online-Stimmen wie „Google Deutsch“ würden Text an Server Dritter schicken und sind ausgeschlossen.
- **Einfache Sprache:** Schalter in den Einstellungen.
  - Rund 120 Spieltexte haben eine einfache Fassung: kurze Sätze, ein Gedanke pro Satz, schwierige Wörter erklärt (z. B. Glasur, Manufaktur, Arkanum), Zahlen als Ziffern.
  - Die Originaltexte von floke.studio bleiben unverändert und werden beim Anzeigen ersetzt.
  - Es ist *Einfache Sprache*, nicht die geprüfte *Leichte Sprache*.
- **Einstellungen** (Knopf „Optionen“, nur lokal gespeichert):
  - Töne an oder aus
  - weniger Bewegung: kein Konfetti, kein Aufblitzen, ruhigere Drehung, langsameres Daumenkino. Folgt standardmäßig `prefers-reduced-motion`.
  - langsames Spieltempo: Daumenkino 3 statt 6 Bilder/s, Untertitel 1,7-mal länger, Hinweise bleiben länger stehen
  - Einfache Sprache
  - hoher Kontrast: Text schwarz auf hellem Grund (mindestens 7 : 1), dunkle Ränder, deckende Dialoge
  - Schriftgröße 100 / 125 / 150 % für Dialoge, Karten, Akte, Sprechblasen und Untertitel. Die 3D-Szene bleibt unverändert.
  - Vorlesetempo langsam / normal / schnell
- **Film anhalten:** Während der Daumenkino-Film läuft, gibt es einen Pause-Knopf.
- **Kontraste:** Ziffern, Warnhinweise, leere Sterne und Platzhalter im Lösungswort sind abgedunkelt. Der aktive Lupe-Knopf bleibt auf Touch-Geräten sichtbar; vorher stand dort weiß auf weiß.
- **Struktur:**
  - Landmarken bzw. Regionen (Spielleiste, Spielfeld, Ermittlungsakte, Werkzeuge)
  - Überschriftenhierarchie
  - `lang="de"`
  - Skip-Link auf der Landing Page
  - Zoom ist nicht gesperrt

### Kontraste (nachgerechnet)

| Element | Farben | Verhältnis | Anforderung |
|---|---|---|---|
| Fließtext Karten | `#2c2a26` auf `#fbfaf7` | 13,7 : 1 | 4,5 : 1 ✔ |
| Nebentext | `#6f6b64` auf `#fbfaf7` | 5,1 : 1 | 4,5 : 1 ✔ |
| Schritt-Ziffer 1 (groß) | `#c84b1c` auf `#f1efeb` | 4,1 : 1 | 3 : 1 ✔ |
| Schritt-Ziffer 3 (groß) | `#2e8a3b` auf `#f1efeb` | 3,8 : 1 | 3 : 1 ✔ |
| Warnhinweis „Boden noch nicht angesehen“ | `#b23c12` auf `#fbfaf7` | 5,7 : 1 | 4,5 : 1 ✔ |
| Leerer Stern (Grafik) | `#8f897d` auf `#f1efeb` | 3,0 : 1 | 3 : 1 ✔ |
| Stempel „Reingelegt!“ (groß) | `#fff` auf `#f26a3d` | 3,0 : 1 | 3 : 1 ✔ (knapp) |
| Knopf Gelb | `#121212` auf `#f2e95a` | 14,8 : 1 | ✔ |

## WCAG 2.1 AA – Stand je Kriterium

✔ erfüllt · ◐ teilweise · ✘ nicht erfüllt · – nicht anwendbar

| Kriterium | Stand | Anmerkung |
|---|---|---|
| 1.1.1 Nicht-Text-Inhalt | ◐ | Canvas mit Rolle und Namen, Marken und Sticker in Text. Die Porträts von Lotte und Kobalt sind dekorativ (`alt=""`), denn der Name steht in der Sprechblase. Die gemalten Motive der Vasen und der Daumenkino-Film sind nur über die Untertitel beschrieben. |
| 1.2.x Zeitbasierte Medien | – | Keine Audio- oder Videodateien. Die Töne sind reine Rückmeldung. |
| 1.3.1 Info und Beziehungen | ✔ | Überschriften, Listen, Dialoge, Regionen |
| 1.3.2 Bedeutungstragende Reihenfolge | ✔ | |
| 1.3.3 Sensorische Merkmale | ◐ | Einzelne Tipps beziehen sich auf Farbe oder Lage („gelbe Stelle“, „leuchtende Scherbe“). Die Tastatur- und Screenreader-Wege nennen die Position zusätzlich in Text. |
| 1.3.4 Ausrichtung | ✔ | Hoch- und Querformat |
| 1.4.1 Benutzung von Farbe | ✔ | Ergebnisse immer auch als Text oder Zeichen |
| 1.4.3 Kontrast (Minimum) | ✔ | siehe Tabelle |
| 1.4.4 Textgröße ändern | ✔ | Eigene Einstellung bis 150 % ohne Überlappung (getestet bei 390 × 844), zusätzlich Browser-Zoom. Die Spielleiste wird bei 200 % Browser-Zoom auf kleinen Geräten eng. |
| 1.4.10 Umbruch (Reflow) | ◐ | Landing Page ✔. In den Spielen ist die Spielfläche fest auf den Bildschirm ausgelegt. |
| 1.4.11 Nicht-Text-Kontrast | ✔ | Knöpfe, Fokusrahmen, Sterne |
| *1.4.6 Kontrast erhöht (AAA)* | ✔ im Kontrastmodus | Mit „Hoher Kontrast“ hat aller Text mindestens 7 : 1 (axe `color-contrast-enhanced` ohne Verstoß) |
| 1.4.12 Textabstände | ? | Noch nicht geprüft |
| 1.4.13 Inhalte bei Hover/Fokus | – | |
| 2.1.1 Tastatur | ✔ | Beide Spiele sind vollständig per Tastatur spielbar |
| 2.1.2 Keine Tastaturfalle | ✔ | |
| 2.1.4 Tastaturkürzel | ✔ | Nur Pfeiltasten, keine Einzelbuchstaben |
| 2.2.1 Zeitbegrenzung anpassbar | ✔ | Es gibt keinen Zeitdruck |
| 2.2.2 Pausieren, beenden, ausblenden | ✔ | Film pausierbar, Untertitel verlangsamt, Dekor-Drehung über „Weniger Bewegung“ abschaltbar |
| 2.3.1 Grenzwert von drei Blitzen | ◐ | Das Daumenkino hellt die Vase bis zu 6-mal pro Sekunde leicht auf (3-mal bei langsamem Spieltempo). Fläche und Helligkeitsänderung sind klein, aber nicht formal gemessen (z. B. mit PEAT). Mit „Weniger Bewegung“ ist das Aufhellen aus. |
| 2.4.1 Blöcke umgehen | ✔ | Skip-Link (Landing Page), Regionen (Spiele) |
| 2.4.2 Seite mit Titel | ✔ | |
| 2.4.3 Fokus-Reihenfolge | ✔ | |
| 2.4.4 Linkzweck | ✔ | |
| 2.4.6 Überschriften und Beschriftungen | ✔ | |
| 2.4.7 Fokus sichtbar | ✔ | Fokusrahmen; im 3D-Bild pulsiert die ausgewählte Scherbe, dazu eine Hinweisleiste |
| 2.5.1 Zeigergesten | ✔ | Keine Mehrfinger- oder Pfadgesten nötig |
| 2.5.2 Zeigerabbruch | ✔ | Aktionen erst beim Loslassen |
| 2.5.3 Beschriftung im Namen | ✔ | axe geprüft |
| 2.5.4 Auslösung durch Bewegung | – | |
| 3.1.1 Sprache der Seite | ✔ | |
| 3.2.1 / 3.2.2 Bei Fokus / Eingabe | ✔ | |
| 3.3.x Eingabehilfen | – | Keine Formulare |
| 4.1.2 Name, Rolle, Wert | ✔ | axe geprüft |
| 4.1.3 Statusmeldungen | ✔ | `aria-live` |
| *2.5.7 Ziehbewegungen (WCAG 2.2)* | ◐ | Scherben lassen sich per Antippen setzen. Die Vase dreht man auf Touch-Geräten aber nur durch Ziehen. Einen Ausweg bietet „Tipp“, der die Vase an die passende Stelle dreht. Drehknöpfe für Touch fehlen noch. |

## Offene Punkte

**Umgesetzt am 03.12.2026** (vorher offen): Vorlesefunktion, Einfache Sprache, einstellbarer Kontrast und einstellbare Schriftgröße. Wie gemessen wurde, steht oben.

**Grenzen dieser Umsetzung:**
- **Vorlesen braucht eine installierte deutsche Stimme.** Auf iOS, iPadOS, macOS und Windows ist meist eine vorhanden. Auf manchen Android-Geräten und unter Linux fehlt sie oft, dann gibt es dort kein Vorlesen. Die Einstellungen erklären, wie man eine Stimme installiert.
- **Die Einfache Sprache** hat weder eine Fachkraft noch die Zielgruppe geprüft. Die Freigabe durch den Autor (floke.studio) steht aus.
- **Die Schriftgrößen-Stufen** nutzen CSS `zoom` und brauchen aktuelle Browser (Chrome/Edge 128+, Safari, Firefox 126+).

**Weiterhin offen:**
1. **Drehknöpfe für Touch,** als Alternative zum Ziehen beim Drehen (WCAG 2.2, 2.5.7)
2. **Motive der Vasen** ausführlicher als Text beschreiben
3. **Test mit Screenreadern** (VoiceOver iOS/macOS, TalkBack, NVDA) und mit Kindern, auch an Förderschulen, einschließlich Vorlesen und Einfacher Sprache
4. **Blitz-Analyse** des Daumenkinos (2.3.1)

**Grundsätzlich:** 3D-Szenen in WebGL lassen sich nur begrenzt für Screenreader erschließen. Die Minigames der eigentlichen App bauen wir daher auf HTML/SVG-Basis, und 3D setzen wir nur dort ein, wo es eine gleichwertige Alternative gibt. Dieser Demonstrator zeigt, wie weit man ein 3D-Spiel mit überschaubarem Aufwand zugänglich machen kann, und wo die Grenzen liegen.
