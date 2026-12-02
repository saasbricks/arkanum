# Barrierefreiheit – Prüfbericht ARKANUM

Stand: **02.12.2026** · Geprüft: Landing Page, Scherben-Puzzle, Fälscher-Jagd · Maßstab: WCAG 2.1 AA (EN 301 549)

Dieser Bericht hält fest, was gemessen wurde und was noch fehlt. ARKANUM ist ein Demonstrator und **nicht** vollständig WCAG-konform. Die offenen Punkte stehen unten.

## Kurzfassung

| Seite | Lighthouse Barrierefreiheit | Best Practices | SEO | Performance* | axe-core Verstöße |
|---|---|---|---|---|---|
| Landing Page | **100** / 100 | 100 / 100 | 100 / 100 | 97 / 100 | **0** |
| Scherben-Puzzle | **100** / 100 | 100 / 100 | 100 / 100 | 28 / 62 | **0** (6 Spielzustände) |
| Fälscher-Jagd | **100** / 100 | 100 / 100 | 100 / 100 | 29 / 66 | **0** (6 Spielzustände) |

Werte jeweils *mobil / Desktop*.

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
  - Ergebnis: **0 Verstöße in 24 Zuständen.**
  - Bei „color-contrast“ meldet axe einige Elemente als *unvollständig*. Das betrifft Text über Verläufen und weichgezeichneten Hintergründen, den axe nicht automatisch bewerten kann. Die Textfarben haben wir gegen die Flächenfarben nachgerechnet (siehe Kontraste).
- **Lighthouse 12.8.2** (Chromium 131, headless), Voreinstellung mobil und `--preset=desktop`.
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
- **Einstellungen** (Knopf „Optionen“, nur lokal gespeichert):
  - Töne an oder aus
  - weniger Bewegung: kein Konfetti, kein Aufblitzen, ruhigere Drehung, langsameres Daumenkino. Folgt standardmäßig `prefers-reduced-motion`.
  - langsamere Untertitel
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
| 1.1.1 Nicht-Text-Inhalt | ◐ | Canvas mit Rolle und Namen, Marken und Sticker in Text. Die gemalten Motive der Vasen und der Daumenkino-Film sind nur über die Untertitel beschrieben. |
| 1.2.x Zeitbasierte Medien | – | Keine Audio- oder Videodateien. Die Töne sind reine Rückmeldung. |
| 1.3.1 Info und Beziehungen | ✔ | Überschriften, Listen, Dialoge, Regionen |
| 1.3.2 Bedeutungstragende Reihenfolge | ✔ | |
| 1.3.3 Sensorische Merkmale | ◐ | Einzelne Tipps beziehen sich auf Farbe oder Lage („gelbe Stelle“, „leuchtende Scherbe“). Die Tastatur- und Screenreader-Wege nennen die Position zusätzlich in Text. |
| 1.3.4 Ausrichtung | ✔ | Hoch- und Querformat |
| 1.4.1 Benutzung von Farbe | ✔ | Ergebnisse immer auch als Text oder Zeichen |
| 1.4.3 Kontrast (Minimum) | ✔ | siehe Tabelle |
| 1.4.4 Textgröße ändern | ◐ | Browser-Zoom möglich, Dialoge scrollen. Die Spielleiste wird bei 200 % auf kleinen Geräten eng. |
| 1.4.10 Umbruch (Reflow) | ◐ | Landing Page ✔. In den Spielen ist die Spielfläche fest auf den Bildschirm ausgelegt. |
| 1.4.11 Nicht-Text-Kontrast | ✔ | Knöpfe, Fokusrahmen, Sterne |
| 1.4.12 Textabstände | ? | Noch nicht geprüft |
| 1.4.13 Inhalte bei Hover/Fokus | – | |
| 2.1.1 Tastatur | ✔ | Beide Spiele sind vollständig per Tastatur spielbar |
| 2.1.2 Keine Tastaturfalle | ✔ | |
| 2.1.4 Tastaturkürzel | ✔ | Nur Pfeiltasten, keine Einzelbuchstaben |
| 2.2.1 Zeitbegrenzung anpassbar | ✔ | Es gibt keinen Zeitdruck |
| 2.2.2 Pausieren, beenden, ausblenden | ✔ | Film pausierbar, Untertitel verlangsamt, Dekor-Drehung über „Weniger Bewegung“ abschaltbar |
| 2.3.1 Grenzwert von drei Blitzen | ◐ | Das Daumenkino hellt die Vase bis zu 9-mal pro Sekunde leicht auf. Fläche und Helligkeitsänderung sind klein, aber nicht formal gemessen (z. B. mit PEAT). Mit „Weniger Bewegung“ ist das Aufhellen aus. |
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

Diese Punkte fordert die Ausschreibung oder sagt unser Angebot zu. Im Demonstrator sind sie noch nicht umgesetzt:

1. **Vorlesefunktion** für alle Texte (Sprachsynthese)
2. **Fassung in einfacher Sprache.** Die Texte sind kindgerecht, aber nicht nach Regeln der Leichten oder Einfachen Sprache geprüft.
3. **Kontrast und Schriftgröße im Spiel einstellbar.** Bisher geht das nur über den Browser-Zoom.
4. **Drehknöpfe für Touch,** als Alternative zum Ziehen beim Drehen (WCAG 2.2, 2.5.7)
5. **Motive der Vasen** ausführlicher als Text beschreiben
6. **Test mit Screenreadern** (VoiceOver iOS/macOS, TalkBack, NVDA) und mit Kindern, auch an Förderschulen
7. **Blitz-Analyse** des Daumenkinos (2.3.1)

**Grundsätzlich:** 3D-Szenen in WebGL lassen sich nur begrenzt für Screenreader erschließen. Die Minigames der eigentlichen App bauen wir daher auf HTML/SVG-Basis, und 3D setzen wir nur dort ein, wo es eine gleichwertige Alternative gibt. Dieser Demonstrator zeigt, wie weit man ein 3D-Spiel mit überschaubarem Aufwand zugänglich machen kann, und wo die Grenzen liegen.
