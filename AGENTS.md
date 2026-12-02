# AGENTS.md – Arbeitsgrundlage für ARKANUM

Diese Datei hält fest, was das Projekt ist und nach welchen Regeln wir daran arbeiten. Sie gilt für Menschen und KI-Agenten gleichermaßen. Interne Notizen (Fristen, Strategie, Assessment) liegen in `intern/`; der Ordner ist gitignored und wird nicht veröffentlicht.

## Ziel

ARKANUM ist ein **öffentlich erreichbarer Demonstrator**: zwei Browser-Minigames zur Geschichte des Meißner Porzellans für Kinder von 10 bis 13 Jahren.

- **Spiel 1: Scherben-Puzzle.** Vasen aus Scherben zusammensetzen, danach läuft ein Zoetrop-Film.
- **Spiel 2: Fälscher-Jagd.** Porzellanmarken prüfen und Fälschungen entlarven.

Es ist eine Arbeitsprobe der SaaS Bricks Consulting GmbH und von floke.studio (Florian Kempf) für deren Angebot zu einer öffentlichen Ausschreibung. Belegen soll sie:

- eine mobile, webbasierte Anwendung mit Spielelementen
- den Bildungs- und Kulturkontext
- Barrierefreiheit
- Datenschutz
- Open Source

Links:

- Live: https://arkanum.saasbricks.de
- Repo: https://github.com/saasbricks/arkanum

## Struktur

```
index.html                  Landing Page
scherbenpuzzle/index.html   Spiel 1
faelscherjagd/index.html    Spiel 2
shared/                     gemeinsame Barrierefreiheits-Schicht
vendor/three/               three.js 0.169.0, unverändert aus npm (MIT)
fonts/                      selbst gehostete woff2 + fonts.css + OFL-Lizenzen
assets/                     Vorschaubilder, Icons
docs/ACCESSIBILITY.md       Prüfergebnisse (axe, Lighthouse) + WCAG-Checkliste
.github/workflows/deploy.yml  Deploy nach AWS (S3 Frankfurt + CloudFront)
```

## Regeln

1. **Keine Anfragen an Dritte.** Alles kommt vom eigenen Host: keine CDNs, keine Google Fonts, kein Tracking, keine Cookies. Das nach jeder Änderung prüfen.
2. **Kein Build-Schritt.** Kein Framework, keine neuen Laufzeit-Abhängigkeiten. Statisches HTML/CSS/JS, ES-Module über die Importmap.
3. **Lizenz:** Der Code steht unter EUPL-1.2, © 2026 floke.studio und saasbricks. Drittkomponenten mit Lizenztext im Repo ablegen und im README auflisten.
4. **Spiele:** Design, Texte und Spiellogik stammen von Florian Kempf (floke.studio). Änderungen daran nur nach Abstimmung mit ihm. Ausnahme: Barrierefreiheit, Datenschutz und Technik-Hygiene, ohne das Erscheinungsbild zu verändern.
5. **Auftraggeberin:** Kein Logo und kein Corporate Design der Auftraggeberin. Ihr Name erscheint nur beschreibend im Text, zusammen mit dem Hinweis, dass der Demonstrator unabhängig erstellt und nicht beauftragt wurde.
6. **Marken:** Die Porzellanmarken (gekreuzte Schwerter usw.) sind zu Bildungszwecken nachgezeichnet. Ob sie so bleiben dürfen, ist noch offen, siehe intern.
7. **Barrierefreiheit:** Nichts behaupten, was nicht geprüft ist. Scores und Lücken stehen ehrlich in `docs/ACCESSIBILITY.md`.
8. **Nicht ins Repo:** `ausschreibung/`, `intern/`, `Arkanum-Minigames/` (Flos Originale) und PDFs.
9. **Freigabe:** Nichts pushen, deployen oder an AWS bzw. GitHub ändern ohne ausdrückliches OK von Clemens.

## Lokal starten und prüfen

```sh
python3 -m http.server 8000   # http://localhost:8000
```

Prüfen mit Playwright (Chromium, Desktop 1440×900 und Mobil 390×844):

- Es dürfen nur Anfragen an den eigenen Host vorkommen.
- 0 Konsolenfehler, kein 404.
- Die Spiele über die Test-Hooks `window.T` anspielen.

Die Barrierefreiheit mit axe-core und Lighthouse prüfen. Die Ergebnisse kommen in `docs/ACCESSIBILITY.md`.

## Hosting und Deploy

- **AWS:** Konto 744807968535 (lokal Profil `default`), nach dem Muster der Website saasbricks.de.
- **S3-Bucket** `arkanum.saasbricks.de` in eu-central-1, privat.
- **CloudFront:** Distribution `E12I7BKE6APGVC` (d2pfc39fvlr40c.cloudfront.net)
  - Zugriff auf den Bucket über OAC.
  - Logging aus.
  - Response-Headers-Policy mit CSP und HSTS.
  - Die Function `redirect-function` hängt bei Unterordnern `index.html` an.
- **Route53:** Zone saasbricks.de, Alias `arkanum`.
- **Deploy:** GitHub Actions mit der OIDC-Rolle `GithubArkanumDeployRole`. Bei jedem Push auf `main` laufen `s3 sync` und eine Invalidierung.
