// Erzeugt intern/einfache-sprache.md: Gegenüberstellung Original ↔ Einfache Sprache zur Freigabe durch Florian Kempf.
// Aufruf aus dem Repo-Wurzelverzeichnis: node tools/einfache-sprache.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import puzzle from '../shared/einfach-scherbenpuzzle.js';
import faelscher from '../shared/einfach-faelscherjagd.js';
import common from '../shared/einfach-gemeinsam.js';

const cell = (s) => String(s).replace(/<[^>]+>/g, '').replace(/\|/g, '\\|');
function table(dict, skip = {}) {
  const rows = Object.entries(dict).filter(([k]) => !(k in skip));
  const lines = rows.map(([k, v], i) => `| ${i + 1} | ${cell(k)} | ${k === v ? '*(unverändert)*' : cell(v)} | ☐ |`);
  return ['| # | Original (Florian Kempf) | Einfache Sprache | OK |', '|---|---|---|---|', ...lines].join('\n');
}
const md = `# Einfache Sprache – Gegenüberstellung zur Freigabe

Erzeugt am ${new Date().toISOString().slice(0, 10)} aus \`shared/einfach-*.js\`. Bitte je Zeile ☐ → ☑ oder Änderungswunsch notieren.

**Regeln:** kurze Sätze, ein Gedanke pro Satz, schwierige Wörter erklärt (z. B. Glasur, Manufaktur, Arkanum), Zahlen als Ziffern.
Das ist **Einfache Sprache**, nicht die geprüfte „Leichte Sprache“. Kurze Bedientexte (z. B. „Spur 2 von 5“, Knöpfe) bleiben unverändert.

**Technik:** Die Originaltexte im Spiel bleiben unverändert. Ist „Einfache Sprache“ eingeschaltet, ersetzt \`shared/a11y.js\` die Texte beim Anzeigen. Das Vorlesen liest die gerade angezeigte Fassung.

## Beide Spiele: Sticker und Detektiv-Handbuch

${table(common)}

## Spiel 1: Scherben-Puzzle

${table(puzzle.exact, common)}

Muster: „<Sticker-Titel> · neu“ → einfacher Sticker-Titel + „ · neu“.

## Spiel 2: Fälscher-Jagd

${table(faelscher.exact, common)}

Muster:
- „Spur N · <Titel>“ → Titel in einfacher Fassung
- „Super! Neuer Buchstabe fürs Versteck: X“ → „Super! Du bekommst einen neuen Buchstaben für das Versteck: X“
- „Du hast die echte Vase erkannt (+N Punkte). Sie steht wieder sicher im Museum, und die Diebe sitzen hinter Gittern.“ → „Du hast die echte Vase gefunden (+N Punkte). Sie ist wieder sicher im Museum. Die Diebe sind im Gefängnis.“
`;
mkdirSync(new URL('../intern/', import.meta.url), { recursive: true });
writeFileSync(new URL('../intern/einfache-sprache.md', import.meta.url), md);
const n = Object.keys(common).length + Object.keys(puzzle.exact).length + Object.keys(faelscher.exact).length - 2 * Object.keys(common).length;
console.log(`intern/einfache-sprache.md geschrieben (${n} Einträge)`);
