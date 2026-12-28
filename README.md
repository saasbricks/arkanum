# ARKANUM

Zwei Browser-Minigames zur Geschichte des Meißner Porzellans, für Kinder von 10 bis 13 Jahren.

- **Spiel 1: Scherben-Puzzle.** Zerbrochene Vasen werden wieder zusammengesetzt. Danach läuft ihre Malerei als Daumenkino-Film.
- **Spiel 2: Fälscher-Jagd.** Mit Lupe und Steckbrief werden gefälschte Porzellanmarken entlarvt.

**Live:** https://arkanum.saasbricks.de

Idee, Gestaltung, Figuren, Texte und Spiel: **Florian Kempf / [floke.studio](https://floke.studio)**
Technik, Barrierefreiheit, Datenschutz und Hosting: **[SaaS Bricks](https://saasbricks.de)**

## Worum es geht

ARKANUM ist ein Demonstrator. Die SaaS Bricks Consulting GmbH und floke.studio haben ihn als Arbeitsprobe für ihr Angebot im öffentlichen Vergabeverfahren „App-Entwicklung klasseSachsen (AT)“ der Staatlichen Schlösser, Burgen und Gärten Sachsen gGmbH gebaut.

ARKANUM ist unabhängig entstanden. Die Auftraggeberin hat den Demonstrator weder beauftragt noch geprüft oder freigegeben.

## Lokal starten

```sh
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

Ein Doppelklick auf `index.html` reicht nicht. Die Spiele laden three.js als ES-Modul, und Browser blockieren das bei `file://`-Adressen. Einen Build-Schritt gibt es nicht.

## Aufbau

```
index.html                  Landing Page
scherbenpuzzle/index.html   Spiel 1
faelscherjagd/index.html    Spiel 2
shared/a11y.js, a11y.css    gemeinsame Barrierefreiheits-Schicht (Ansagen, Dialoge, Vorlesen, Einstellungen)
shared/einfach-*.js         Wörterbücher Original → Einfache Sprache je Spiel
vendor/three/               three.js 0.169.0, unverändert aus dem npm-Paket
fonts/                      selbst gehostete Schriften (woff2) + Lizenzen
assets/                     Favicon, Vorschaubilder, Porträts von Lotte und Kobalt, Logo-Animation floke.studio (assets/brand/)
docs/ACCESSIBILITY.md       Prüfbericht Barrierefreiheit
tools/import-flo.py         übernimmt neue Spielversionen von floke.studio in diese Struktur
tools/einfache-sprache.mjs  erzeugt die Gegenüberstellung Original ↔ Einfache Sprache zur Freigabe
AGENTS.md                   Arbeitsregeln für dieses Repository
```

Vasen, Motive und Marken in den Spielen entstehen im Code. Einzige Bilddateien sind die Porträts der beiden Spielfiguren Lotte und Kommissarin Kobalt (`assets/lotte.webp`, `assets/kobalt.webp`, zusammen 36 KB). Florian Kempf hat sie **KI-generiert** und für ARKANUM freigegeben.

## Datenschutz

- Keine Cookies, kein Tracking, keine Analyse.
- Keine Anfragen an Drittanbieter. Schriften und Bibliotheken liegen im Repository und kommen vom selben Server.
- Der Spielfortschritt bleibt im Browser (`localStorage`) und verlässt das Gerät nie. Gespeichert werden:
  - `ark1-stickers` (gesammelte Sticker)
  - `ark1-stars` (Sterne je Level)
  - `ark1-settings` (Einstellungen):
    - `sound`: Töne an/aus
    - `motion`: weniger Bewegung
    - `slow`: langsames Spieltempo
    - `simple`: Einfache Sprache
    - `contrast`: hoher Kontrast
    - `font`: Schriftgröße 100/125/150
    - `rate`: Vorlesetempo 0,75/1/1,25
- Vorlesen nutzt die Sprachausgabe des Geräts (Web Speech API), und zwar **nur Stimmen, die auf dem Gerät rechnen** (`localService`). Online-Stimmen wie „Google Deutsch“, die Text an Server Dritter schicken, sind ausgeschlossen. Ist keine deutsche Stimme installiert, gibt es kein Vorlesen.
- Hosting: Amazon Web Services (AWS EMEA SARL), Daten in Frankfurt am Main (eu-central-1), Auslieferung über Amazon CloudFront.
  - Zugriffsprotokolle von CloudFront und S3 sind abgeschaltet.
  - Beim Abruf verarbeitet AWS technisch notwendig die IP-Adresse, um die Seite auszuliefern.
- Impressum und Datenschutzerklärung: https://saasbricks.de/impressum · https://saasbricks.de/datenschutz

## Barrierefreiheit

Stand der automatischen Prüfung (02.12.2026):
- **Lighthouse Barrierefreiheit 100** auf allen Seiten
- **0 axe-core-Verstöße** in 24 Spielzuständen

Geprüft auf Desktop und Mobil. Die Spiele lassen sich per Antippen und per Tastatur spielen. Screenreader bekommen Ansagen und Beschreibungen. Der Film lässt sich anhalten.

Unter **Optionen** lässt sich in beiden Spielen einstellen:
- Töne
- weniger Bewegung
- langsames Spieltempo
- **Einfache Sprache**
- **hoher Kontrast**
- **Schriftgröße** (100/125/150 %)
- **Vorlesetempo**

An Spielanleitung, Steckbrief, Ermittlungsakte, Ergebnissen, Sticker-Album und den Sprechblasen gibt es einen **Vorlese-Knopf**. Er liest die gerade angezeigte Sprachfassung vor. Die Landing Page übernimmt Kontrast und Schriftgröße aus diesen Einstellungen.

Was noch fehlt und wie gemessen wurde: [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md)

## Hosting und Deploy

Jeder Push auf `main` veröffentlicht die Seite über GitHub Actions ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)). Der Workflow meldet sich per OIDC bei AWS an, ohne gespeicherte Schlüssel, synchronisiert die Dateien in den S3-Bucket und leert den CloudFront-Cache.

## Lizenz

© 2026 floke.studio und SaaS Bricks Consulting GmbH

Der Code von ARKANUM steht unter der [European Union Public Licence 1.2](LICENSE) (EUPL-1.2).

### Drittkomponenten

| Komponente | Lizenz | Datei |
|---|---|---|
| [three.js](https://threejs.org) 0.169.0 | MIT | [vendor/three/LICENSE](vendor/three/LICENSE) |
| [Archivo](https://github.com/Omnibus-Type/Archivo) (über Fontsource) | SIL Open Font License 1.1 | [fonts/OFL-Archivo.txt](fonts/OFL-Archivo.txt) |
| [Inter](https://github.com/rsms/inter) (über Fontsource) | SIL Open Font License 1.1 | [fonts/OFL-Inter.txt](fonts/OFL-Inter.txt) |
| [Rubik](https://github.com/googlefonts/rubik) (über Fontsource) | SIL Open Font License 1.1 | [fonts/OFL-Rubik.txt](fonts/OFL-Rubik.txt) |
| [Cormorant Garamond](https://github.com/CatharsisFonts/Cormorant) (über Fontsource) | SIL Open Font License 1.1 | [fonts/OFL-CormorantGaramond.txt](fonts/OFL-CormorantGaramond.txt) |
| [Orbitron](https://github.com/theleagueof/orbitron) (über Fontsource, nur Schriftzug SaaS Bricks) | SIL Open Font License 1.1 | [fonts/OFL-Orbitron.txt](fonts/OFL-Orbitron.txt) |

### Logos

Die Logos und Logo-Animationen von floke.studio (`assets/brand/floke-logo.*`) und SaaS Bricks (Landing Page) sind Marken ihrer Inhaber und **nicht** Teil der EUPL-Lizenz. Sie dürfen nicht ohne Erlaubnis weiterverwendet werden.

### Vorschaubild Burg Meißen

`assets/preview-meissen.webp` zeigt den 3D-Rundgang von SaaS Bricks (https://3d.saasbricks.com/meissen/), der von der Landing Page aus verlinkt ist. Er liegt nicht in diesem Repository und wird über Cloudflare ausgeliefert. Geodaten: Landesamt für Geobasisinformation Sachsen (GeoSN), [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), Daten geändert; © [OpenStreetMap-Mitwirkende](https://www.openstreetmap.org/copyright), ODbL.

### Porträts

Die Porträts von Lotte und Kommissarin Kobalt (`assets/lotte.webp`, `assets/kobalt.webp`) sind KI-generiert und von floke.studio für ARKANUM ausgewählt. Die Figuren sind erfunden. Die Bilder sind wie die Logos **nicht** Teil der EUPL-Lizenz.

### Marken

Die Porzellanmarken in den Spielen (u. a. die gekreuzten Schwerter) sind zu Bildungszwecken nachgezeichnet. ARKANUM steht in keiner Verbindung zur Staatlichen Porzellan-Manufaktur Meissen GmbH. Die „Kobaltkönigin“ und der Diebstahl in Spiel 2 sind ausgedacht.
