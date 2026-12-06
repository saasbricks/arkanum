#!/usr/bin/env python3
"""Übernimmt Flos Original-Spiele (Arkanum-Minigames/*.html) in die Repo-Struktur.

Aufruf aus dem Repo-Wurzelverzeichnis:  python3 -I tools/import-flo.py [Quellordner]

Was passiert (Design, Texte und Spiellogik bleiben unverändert):
- three.js-Importmap: eingebettete Data-URIs -> ../vendor/three/… (vorher Byte-Vergleich)
- Google Fonts -> selbst gehostete Schriften (../fonts/fonts.css)
- Meta-Description, Favicon, Lizenz-Kommentar, <noscript>, WebGL-Hinweis
- Links zwischen den Spielen, Übersicht, Impressum/Datenschutz
- Barrierefreiheit: ../shared/a11y.js + spielspezifische Ergänzungen (Tastatur, Antippen,
  Screenreader-Texte, Ton/Bewegung/Pause, Kontraste)
Jede Ersetzung muss genau einmal (bzw. wie angegeben) passen, sonst bricht das Skript ab.
"""
import base64, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'Arkanum-Minigames'
IMPRESSUM = 'https://saasbricks.de/impressum'
DATENSCHUTZ = 'https://saasbricks.de/datenschutz'


def rep(h, old, new, count=1):
    n = h.count(old)
    if n != count:
        sys.exit(f'Anker {count}x erwartet, {n}x gefunden: {old[:90]!r}')
    return h.replace(old, new)


DISP_SCRIPT = "<script>try{var s=JSON.parse(localStorage.getItem('ark1-settings')||'{}'),c=document.documentElement.classList;s.contrast&&c.add('hc');(s.font==125||s.font==150)&&c.add('fs'+s.font);s.motion&&c.add('rm')}catch(e){}</script>\n"
# Darstellung (Kontrast, Schriftgröße, Bewegung) vor dem ersten Zeichnen anwenden, damit nichts springt


def common(h, title_desc):
    # Importmap prüfen und umstellen
    m = re.search(r'<script type="importmap">\s*(.*?)\s*</script>', h, re.S)
    im = json.loads(m.group(1))['imports']
    for key, path in [('three', 'vendor/three/three.module.min.js'),
                      ('three/addons/environments/RoomEnvironment.js', 'vendor/three/addons/environments/RoomEnvironment.js')]:
        data = base64.b64decode(im[key].split(',', 1)[1])
        if data != (ROOT / path).read_bytes():
            sys.exit(f'Eingebettetes {key} weicht von {path} ab – three.js-Version prüfen!')
    h = h[:m.start()] + ('<script type="importmap">\n{"imports":{"three":"../vendor/three/three.module.min.js",'
                         '"three/addons/environments/RoomEnvironment.js":"../vendor/three/addons/environments/RoomEnvironment.js"}}\n</script>'
                         '\n<link rel="stylesheet" href="../shared/a11y.css">') + h[m.end():]

    h = re.sub(r'<link rel="preconnect" href="https://fonts\.googleapis\.com">\n<link href="https://fonts\.googleapis\.com/[^"]+" rel="stylesheet">\n',
               f'<meta name="description" content="{title_desc}">\n<meta name="theme-color" content="#e8e6e1">\n'
               + DISP_SCRIPT +
               '<link rel="icon" href="../assets/favicon.svg" type="image/svg+xml">\n<link rel=\"preload\" href=\"../fonts/archivo-latin-wdth-normal.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n<link rel=\"preload\" href=\"../fonts/inter-latin-400-normal.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n<link rel=\"preload\" href=\"../fonts/inter-latin-600-normal.woff2\" as=\"font\" type=\"font/woff2\" crossorigin>\n<link rel="stylesheet" href="../fonts/fonts.css">\n', h, count=1)
    if 'googleapis' in h:
        sys.exit('Google-Fonts-Link nicht ersetzt')
    h = rep(h, '<html lang="de">\n', '<html lang="de">\n<!-- ARKANUM · © 2026 floke.studio und saasbricks · Lizenz: EUPL-1.2 (siehe LICENSE)\n'
            '     Idee, Gestaltung und Spiel: Florian Kempf / floke.studio · Technik, Barrierefreiheit, Betrieb: saasbricks\n'
            '     Drittkomponenten: three.js (MIT); Archivo, Inter, Rubik, Cormorant Garamond (SIL OFL 1.1) -->\n')
    h = re.sub(r'(<canvas id="c" )(aria-label="[^"]*"></canvas>)', r'<div id="stage" role="region" aria-label="Spielfeld">\1role="img" \2</div>', h, count=1)
    if 'id="stage"' not in h:
        sys.exit('Canvas-Anker nicht gefunden')
    h = rep(h, '<body>\n', '<body>\n<noscript><div class="ov"><div class="panel"><h2>Arkanum</h2><p>Dieses Spiel braucht JavaScript. '
            'Bitte aktiviere JavaScript in deinem Browser.</p><p><a href="../">Zur Übersicht</a></p></div></div></noscript>\n')
    # WebGL-Hinweis (klassisches Skript vor dem Modul)
    h = rep(h, '<script type="module">\n', '''<script>
(function(){var c=document.createElement('canvas'),g=null;try{g=c.getContext('webgl2')||c.getContext('webgl');}catch(e){}
if(g){var x=g.getExtension('WEBGL_lose_context');x&&x.loseContext();return;}
addEventListener('DOMContentLoaded',function(){var p=document.querySelector('#start .panel');if(!p)return;p.querySelectorAll('.row,.lv,.how,.steps,.kbdinfo').forEach(function(n){n.remove();});
var m=document.createElement('p');m.setAttribute('role','alert');m.innerHTML='<b>WebGL ist nicht verfügbar.</b> Dein Browser oder Gerät kann die 3D-Darstellung nicht anzeigen. Bitte versuche es mit einem aktuellen Browser oder aktiviere die Hardwarebeschleunigung.';p.insertBefore(m,p.querySelector('.legal'));});})();
</script>
<script type="module">
''')
    h = rep(h, "import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';\n",
            "import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';\n"
            "import * as A from '../shared/a11y.js';\n"
            "// Schriften, die auf Canvas gezeichnet werden, vorher laden\n"
            "await Promise.all(['700 72px Rubik','italic 700 40px \"Cormorant Garamond\"','600 15px Inter','800 20px Archivo'].map(f=>document.fonts.load(f))).catch(()=>{});\n")
    # Ton und Bewegung über die Einstellungen
    h = rep(h, 'function tink(f=2400,vol=.12){try{', 'function tink(f=2400,vol=.12){if(!A.sound())return;try{')
    h = rep(h, 'function buzz(){try{', 'function buzz(){if(!A.sound())return;try{')
    h = rep(h, 'function confetti(n=150){if(reduce)return;', 'function confetti(n=150){if(A.reduced())return;')
    # Sprechblase: aria-live statt doppelter Ansage; bei langsamem Spieltempo bleibt sie länger stehen
    h = rep(h, "function say(text,ms=6500){const g=$('guide');", "function say(text,ms=6500){ms*=A.capFactor();const g=$('guide');")
    # Sterne: Textalternative und Kontrast der leeren Sterne
    h = rep(h, "const starsHtml=(n,cls='')=>`<div class=\"stars ${cls}\">", "const starsHtml=(n,cls='')=>`<div class=\"stars ${cls}\" role=\"img\" aria-label=\"${n} von 3 Sternen\">")
    h = rep(h, "fill=\"${on?'#121212':'#d8d4cc'}\"", "fill=\"${on?'#121212':'#8f897d'}\"")
    h = rep(h, '<div class="guide off" id="guide">', '<div class="guide off" id="guide" aria-live="polite">')
    # Porträts von Lotte und Kobalt (floke.studio, Präsentationsversion 06.12.2026, KI-generiert) statt der SVG-Figuren;
    # als Dateien in assets/, damit beide Spiele sie aus dem Cache teilen
    for who, size in [('lotte', 160), ('kobalt', 256)]:
        h, n = re.subn(who + r":'<svg viewBox=\"0 0 64 64\">.*?</svg>'",
                       f"{who}:'<img alt=\"\" draggable=\"false\" width=\"{size}\" height=\"{size}\" src=\"../assets/{who}.webp\">'", h, flags=re.S)
        if n != 1:
            sys.exit(f'Figur {who}: 1x erwartet, {n}x gefunden')
    h = rep(h, '.av svg{width:100%;height:100%;display:block}',
            '.av svg{width:100%;height:100%;display:block}\n.av img{width:100%;height:100%;display:block;border-radius:50%;background:#fff}')
    return h


def legal(extra=''):
    return (f'\n  <p class="small legal">{extra}<a href="../">← Alle Spiele</a> · <a href="{IMPRESSUM}">Impressum</a> · '
            f'<a href="{DATENSCHUTZ}">Datenschutz</a> · <a href="https://github.com/saasbricks/arkanum">Quellcode</a></p>')


def puzzle(h):
    h = common(h, 'Scherben-Puzzle: Setze vier zerbrochene Vasen wieder zusammen und entdecke die Geschichte des Meißner Porzellans. '
                  'Ein Minigame von floke.studio und saasbricks.')
    h = rep(h, 'href="arkanum-faelscherjagd.html"', 'href="../faelscherjagd/"')
    h = rep(h, "import * as A from '../shared/a11y.js';\n", "import * as A from '../shared/a11y.js';\nimport EINFACH from '../shared/einfach-scherbenpuzzle.js';\n")
    # Vorlesen abbrechen bei Levelwechsel und Menü
    h = rep(h, "function startLevel(n){", "function startLevel(n){A.stopSpeech();")
    h = rep(h, "function menu(){", "function menu(){A.stopSpeech();")
    # Spieltempo: Leerlauf-Hinweis später
    h = rep(h, "if(idleT>16){", "if(idleT>16*A.capFactor()){")
    h = rep(h, '  <div class="lv" id="lvl"></div>\n',
            '  <p class="small kbdinfo">Ohne Ziehen: Scherbe antippen, dann die Vase antippen. Mit Tastatur: <kbd>Tab</kbd> wählt eine Scherbe, '
            '<kbd>←</kbd> <kbd>→</kbd> drehen die Vase, <kbd>Enter</kbd> setzt ein.</p>\n  <div class="lv" id="lvl"></div>\n')
    h = rep(h, 'Demo: alle Level offen</label></div>\n</div></div>', 'Demo: alle Level offen</label></div>' + legal() + '\n</div></div>')
    h = rep(h, "flash=reduce?0:1;", "flash=A.reduced()?0:1;")
    h = rep(h, "if(state==='menu'){vase.rotation.y+=dt*.3;}", "if(state==='menu'&&!A.reduced()){vase.rotation.y+=dt*.3;}")
    # Film: Pause, langsamere Untertitel, ruhigere Drehung
    h = rep(h, "if(state==='film'||state==='done'){fT+=dt;", "if((state==='film'||state==='done')&&!A.isPaused()){fT+=dt;")
    h = rep(h, "if(!locked){spin=Math.min", "if(!locked){if(A.reduced())fT=Math.max(fT,2.61);spin=Math.min")
    h = rep(h, "if(tick>=1/9){tick-=1/9;", "const fs=A.reduced()?1:1/9;if(tick>=fs){tick-=fs;")
    h = rep(h, "const c=Math.floor((fT-2.8)/3.4);", "const c=Math.floor((fT-2.8)/(3.4*A.capFactor()));")
    h = rep(h, "function setCap(t){const c=$('cap');", "function setCap(t){if(t)A.announce(t);const c=$('cap');")
    h = rep(h, "function film(){if(state!=='win'&&state!=='done')return;", "function film(){if(state!=='win'&&state!=='done')return;A.pausable(true);")
    h = rep(h, "function hideCard(){", "function hideCard(){A.pausable(false);")
    h = rep(h, "const c=$('card');c.classList.add('on');state='done';", "const c=$('card');c.classList.add('on');state='done';A.reveal($('cT'));")
    # Ansagen + Scherbenliste
    h = rep(h, "function hud(){const p=shards.filter(s=>s.placed).length;",
            "function hud(){const p=shards.filter(s=>s.placed).length;if(p&&state==='play')A.announce(`Eingesetzt. ${p} von ${shards.length} Scherben.`);srShards();")
    h = rep(h, "loadLevel(n);state='play';camMode('play');",
            "loadLevel(n);state='play';camMode('play');A.announce(`Level ${n+1}: ${A.t(KID[n].t)}. ${shards.length} Scherben.`);srShards();"
            "if(A.kbd())setTimeout(()=>{const f=srList.querySelector('button');f&&f.focus();},400);")
    # Antippen statt Ziehen
    h = rep(h, "let rotating=false,lastX=0,ptr={x:0,y:0},dragDist=0;", "let rotating=false,lastX=0,ptr={x:0,y:0},dragDist=0,downX=0,downY=0;")
    h = rep(h, "rotating=true;lastX=e.clientX;rotVel=0;});", "rotating=true;lastX=e.clientX;downX=e.clientX;downY=e.clientY;rotVel=0;});")
    h = rep(h, "if(near)snap(s);else{const vc=",
            "if(near){select(null);snap(s);}else{if(dragDist<8){select(s===sel?null:s);if(sel){say('Ausgewählt! Tipp jetzt auf die Vase, wenn die Stelle vorne ist.',3500);}}const vc=")
    h = rep(h, "  rotating=false;}\ncv.addEventListener('pointerup',up);",
            "  if(rotating&&sel&&Math.hypot(ptr.x-downX,ptr.y-downY)<8){const vc=screenOf(new THREE.Vector3(0,vaseY+H/2,0));"
            "if(Math.hypot(vc.x-ptr.x,vc.y-ptr.y)<Math.min(innerWidth,innerHeight)*.3)tryPlace(sel);}\n  rotating=false;}\ncv.addEventListener('pointerup',up);")
    h = rep(h, "for(const s of shards){if(s.placed)continue;\n",
            "for(const s of shards){if(s.placed)continue;\n      if(s===sel&&s!==drag&&!s.home){s.mesh.scale.setScalar(trayScale*(A.reduced()?1.14:1.12+.05*Math.sin(et*5)));continue;}\n")
    h = rep(h, "loadLevel(0);camMode('play',true);menu();frame();", PUZZLE_A11Y + "loadLevel(0);camMode('play',true);menu();frame();")

    # --- Anpassungen nach Test auf dem Smartphone (02.12.2026, mit Flo abstimmen) ---
    # Hochformat: Vase und Sockel verkleinern (VS), damit die Scherben größer werden und der Sockel sie nicht verdeckt
    h = rep(h, "let L,R,mats,baseMat,shards=[],ghost=null,", "const PT=.12,PY=.55,PTOP=1.35,PBOT=1.0;let VS=1,L,R,mats,baseMat,shards=[],ghost=null,")
    h = rep(h, "if(!isPortrait){hh=Math.max(3.35,5.5/a);hw=hh*a;vaseY=-H/2-.2;", "if(!isPortrait){VS=1;hh=Math.max(3.35,5.5/a);hw=hh*a;vaseY=-H/2-.2;")
    h = rep(h, "else{hw=2.45;hh=hw/a;vaseY=hh-1.25-H;rects.push([-hw+.3,hw-.3,-hh+1.4,vaseY-.35]);}",
            "else{hw=2.45;hh=hw/a;VS=a<.8?.7:.82;vaseY=hh-PTOP-H*VS;rects.push([-hw+.15,hw-.15,-hh+PBOT,vaseY-.75*VS]);}")
    h = rep(h, "dist=hh/th;vase.position.y=vaseY;stand.position.y=vaseY;", "dist=hh/th;vase.position.y=vaseY;stand.position.y=vaseY;vase.scale.setScalar(VS);stand.scale.setScalar(VS);")
    h = rep(h, "s.mesh.scale.setScalar(lerp(s0,1,k));},", "s.mesh.scale.setScalar(lerp(s0,VS,k));},")
    h = rep(h, "s.mesh.scale.setScalar(lerp(s.mesh.scale.x,near?1.08:1,.2));", "s.mesh.scale.setScalar(lerp(s.mesh.scale.x,(near?1.08:1)*VS,.2));")
    h = rep(h, "const by=vaseY+CARTV*H,hh=isPortrait?1.55/cam.aspect:2.05;", "const by=vaseY+CARTV*H*VS,hh=(isPortrait?1.55/cam.aspect:2.05)*VS;")
    h = rep(h, "new THREE.Vector3(0,vaseY+H/2,0)", "new THREE.Vector3(0,vaseY+H*VS/2,0)", count=2)
    # Kamera leicht von oben (wirkt räumlicher, man sieht in die Vasenöffnung); hoch ~11°, quer ~6°
    h = rep(h, "else{camT.set(0,0,dist);lookT.set(0,0,0);}", "else{const tl=isPortrait?PT:.1,ly=isPortrait?PY:-.1;camT.set(0,ly+Math.sin(tl)*dist,Math.cos(tl)*dist);lookT.set(0,ly,0);}")
    # Film: ruhigeres Daumenkino (6 statt 9 Bilder/s) und mehr Lesezeit je Untertitel (4,4 statt 3,4 s)
    h = rep(h, "const fs=A.reduced()?1:1/9;", "const fs=A.reduced()?1:(A.slow()?1/3:1/6);")
    h = rep(h, "/(3.4*A.capFactor())", "/(4.4*A.capFactor())")
    return h


PUZZLE_A11Y = r"""/* ===== Barrierefreiheit (saasbricks): Antippen, Tastatur, Screenreader ===== */
A.init({close:{album:'bAlClose'},pause:true,home:'#bHint',regions:{'.hud':'Spielleiste','#card':'Ergebnis','#guide':'Hinweise von Lotte'},hidden:['#cap','#fx'],
  simple:EINFACH,
  speak:[{sel:'#start .panel',label:'Vorlesen: Spielanleitung'},{sel:'#card .panel',label:'Vorlesen: Ergebnis',into:'.row',withText:true},
    {sel:'#album .panel',label:'Vorlesen: Sticker-Album'},{sel:'#fin .panel',label:'Vorlesen: Abschluss'},
    {sel:'#guide .bub',label:'Hinweis von Lotte vorlesen',textSel:'#gT'}]});
const srList=document.createElement('div');srList.id='srShards';srList.className='sr-only';srList.setAttribute('role','region');srList.setAttribute('aria-label','Scherben, die noch fehlen');document.body.appendChild(srList);
let sel=null;
const where=s=>s.base?'Boden, die runde Scherbe':(s.c.y/H>.66?'obere Reihe':s.c.y/H>.33?'mittlere Reihe':'untere Reihe');
const KHINT='Enter: einsetzen · ← →: Vase drehen · Tab: nächste Scherbe';
function select(s){if(sel&&sel!==s&&!sel.placed)sel.mesh.scale.setScalar(trayScale);sel=s;}
function srShards(){const had=srList.contains(document.activeElement),open=shards.filter(s=>!s.placed);
  srList.innerHTML=open.map((s,i)=>`<button type="button" data-i="${shards.indexOf(s)}">Scherbe ${i+1} von ${open.length}, ${where(s)}</button>`).join('');
  srList.querySelectorAll('button').forEach(b=>{const s=shards[+b.dataset.i];
    b.onfocus=()=>{select(s);if(A.kbd())A.kbdHint(b.textContent+' · '+KHINT);};
    b.onblur=()=>{A.kbdHint(null);};
    b.onclick=()=>tryPlace(s);});
  if(had&&state==='play'){const f=srList.querySelector('button');if(f)f.focus();}}
function tryPlace(s){if(state!=='play'||!s||s.placed)return;idleT=0;
  if(facing(s)){const tp=new THREE.Vector3();targetOf(s,tp);const p=screenOf(tp);ptr.x=p.x;ptr.y=p.y;select(null);snap(s);}
  else{misses++;buzz();const p=screenOf(s.mesh.position);pop('Dreh die Vase!',p.x,p.y-30,'meh');A.announce('Passt noch nicht. Dreh die Vase, bis die Stelle dieser Scherbe vorne ist.');}}
function turn(d){if(state!=='play')return;idleT=0;rotVel=0;const r0=vase.rotation.y,r1=r0+d*TAU/12;if(A.reduced())vase.rotation.y=r1;else tween(.3,k=>vase.rotation.y=lerp(r0,r1,k));}
addEventListener('keydown',e=>{if(A.dialogOpen()||e.target.tagName==='INPUT')return;
  if(state==='play'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1);}});
"""


def faelscher(h):
    h = common(h, 'Fälscher-Jagd: Prüfe Porzellanmarken mit der Lupe und entlarve die Fälschungen der Diebe. '
                  'Ein Minigame von floke.studio und saasbricks.')
    h = rep(h, 'href="arkanum-scherbenpuzzle.html"', 'href="../scherbenpuzzle/"', count=2)
    h = rep(h, "import * as A from '../shared/a11y.js';\n", "import * as A from '../shared/a11y.js';\nimport EINFACH from '../shared/einfach-faelscherjagd.js';\n")
    # Vorlesen abbrechen bei Spur-, Finale- und Neustart
    h = rep(h, "function loadRound(i){", "function loadRound(i){A.stopSpeech();")
    h = rep(h, "function loadFinal(){", "function loadFinal(){A.stopSpeech();")
    h = rep(h, "function begin(){", "function begin(){A.stopSpeech();")
    h = rep(h, '  <div class="row"><button class="btn coral" id="bGo">',
            '  <p class="small kbdinfo">Mit Tastatur: <kbd>←</kbd> <kbd>→</kbd> drehen die Vase, <kbd>↑</kbd> <kbd>↓</kbd> kippen sie. '
            'Ist die Lupe an, bewegen die Pfeiltasten die Lupe.</p>\n  <div class="row"><button class="btn coral" id="bGo">')
    h = rep(h, 'Die Merkmale der Marken sind echt.</p>\n</div></div>', 'Die Merkmale der Marken sind echt.</p>' + legal() + '\n</div></div>')
    h = rep(h, "if(obj&&!active()&&!tw.length)spinners.forEach", "if(obj&&!active()&&!tw.length&&!A.reduced())spinners.forEach")
    h = rep(h, 'style="color:var(--org);font-weight:600"', 'style="color:#b23c12;font-weight:600"', count=2)
    h = rep(h, '<div class="clue"><img alt="" src="${markImg(r.mark)}">', '<div class="clue"><img alt="${esc(markText(r.mark))}" src="${markImg(r.mark)}">')
    h = rep(h, '<div class="clue"><img alt="" src="${markImg(f.mark)}">', '<div class="clue"><img alt="${esc(markText(f.mark))}" src="${markImg(f.mark)}">')
    h = rep(h, '<div class="chip" title="Gefundene Spuren"><div class="word" id="word"></div></div>',
            '<div class="chip" title="Gefundene Spuren"><div class="word" id="word" role="img"></div></div>')
    h = rep(h, "function word(){", "function word(){$('word').setAttribute('aria-label','Lösungswort: '+[...WORD].map((ch,i)=>found[i]===1?ch:found[i]===0?'verloren':'offen').join(', '));")
    h = rep(h, "$('tFlip').innerHTML=ICON.flip+(back?'Vorderseite':'Umdrehen');}", "$('tFlip').innerHTML=ICON.flip+(back?'Vorderseite':'Umdrehen');descr(back?'base':'front');}")
    h = rep(h, "$('tLens').onclick=()=>{setLens(!lens.on);if(lens.on){",
            "$('tLens').onclick=()=>{setLens(!lens.on);if(lens.on&&A.kbd())A.kbdHint('Pfeiltasten bewegen die Lupe');if(!lens.on)A.kbdHint(null);if(lens.on&&flipped)descr('lens');if(lens.on){")
    h = rep(h, "setLens(false);layout(false);setTimeout(()=>say(r.tip,7000),600);}",
            "setLens(false);layout(false);A.announce(`Spur ${i+1} von ${ROUNDS.length}: ${A.t(r.t)}. ${A.t(r.how)} ${A.t(r.q)}`);descr('front',true);setTimeout(()=>say(r.tip,7000),600);}")
    h = rep(h, "say('Dreh alle drei um und vergleich", "descr('front',true);say('Dreh alle drei um und vergleich")
    h = rep(h, "build([{face:'blue',mark:ORIG}]);st='start';layout(true);word();frame();", FAELSCHER_A11Y + "build([{face:'blue',mark:ORIG}]);st='start';layout(true);word();frame();")
    return h


FAELSCHER_A11Y = r"""/* ===== Barrierefreiheit (saasbricks): Tastatur, Screenreader-Beschreibungen ===== */
A.init({close:{wanted:'bWClose',book:'bBkClose',verd:'vBack'},refocus:['vP'],home:'#tFlip',regions:{'.hud':'Spielleiste','#akte':'Ermittlungsakte','#tools':'Werkzeuge','#guide':'Hinweise von Kommissarin Kobalt'},hidden:['#labels','#lens','#fx'],
  simple:EINFACH,
  speak:[{sel:'#start .panel',label:'Vorlesen: Spielanleitung'},{sel:'#wanted .panel',label:'Vorlesen: Steckbrief'},{sel:'#akte .panel',label:'Vorlesen: Ermittlungsakte'},
    {sel:'#vP',label:'Vorlesen'},{sel:'#book .panel',label:'Vorlesen: Detektiv-Handbuch'},{sel:'#guide .bub',label:'Hinweis von Kommissarin Kobalt vorlesen',textSel:'#gT'}]});
const srDesc=document.createElement('p');srDesc.className='sr-only';srDesc.id='srDesc';$('akte').querySelector('.panel').appendChild(srDesc);
function markText(m){if(!m||m.type==='none')return 'Keine Marke.';const p=[];
  if(m.type==='swords')p.push('gekreuzte Schwerter');else if(m.type==='L')p.push('zwei gekreuzte L mit drei Punkten darunter');else if(m.type==='ar')p.push('verschlungenes Monogramm AR');
  if(m.star)p.push('ein Stern unter den Schwertern');if(m.dot)p.push('ein Punkt zwischen den Griffen');if(m.pfeiffer)p.push('ein Punkt oben zwischen den Klingen');
  if(m.schleif)p.push(`${m.schleif===2?'zwei':m.schleif} Kerben quer durch die Marke`);if(m.model)p.push(`eingeprägte Nummer ${m.model}`);
  if(m.painter)p.push(`${m.painter===2?'zwei':m.painter} blaue Malerpunkte rechts neben der Marke`);if(m.speck)p.push('ein kleiner brauner Brennfleck links unten');
  const t=p.join(', ');return t.charAt(0).toUpperCase()+t.slice(1)+'.';}
function descr(kind,quiet){if(!obj)return;
  const list=st==='final'?finalOrder.map((k,i)=>({n:'Vase '+'ABC'[i],m:FINAL[k].mark,face:'blue'})):[{n:'Die Vase',m:ROUNDS[ri].mark,face:ROUNDS[ri].face}];
  const t=list.map(x=>kind==='front'?`${x.n}, Vorderseite: ${x.face==='poly'?'bunte Blumenmalerei in vielen Farben.':'Malerei nur in Kobaltblau, zwölf Bildrahmen mit Granatäpfeln.'}`
    :kind==='base'?`${x.n}, Boden: ${markText(x.m)}`
    :`${x.n}, mit der Lupe: ${x.m.over?'Die Marke ist knackscharf und liegt oben auf der Glasur.':'Die Marke ist leicht verschwommen, sie liegt unter der Glasur.'}`).join(' ');
  srDesc.textContent=t;if(!quiet)A.announce(t);}
addEventListener('keydown',e=>{const k=e.key;if(!k.startsWith('Arrow')||A.dialogOpen()||!active()||!obj)return;e.preventDefault();
  if(lens.on){const d=24;lens.x=Math.max(0,Math.min(innerWidth,lens.x+(k==='ArrowLeft'?-d:k==='ArrowRight'?d:0)));lens.y=Math.max(0,Math.min(innerHeight,lens.y+(k==='ArrowUp'?-d:k==='ArrowDown'?d:0)));return;}
  if(k==='ArrowLeft'||k==='ArrowRight'){spinners.forEach(s=>s.rotation.y+=(k==='ArrowLeft'?-1:1)*.35);return;}
  const was=obj.rotation.x<-1;obj.rotation.x=Math.max(-1.7,Math.min(1.7,obj.rotation.x+(k==='ArrowUp'?-1:1)*.3));
  if(obj.rotation.x<-1){looked=true;if(!was)descr('base');}});
"""


def main():
    jobs = [('arkanum-scherbenpuzzle.html', 'scherbenpuzzle', puzzle), ('arkanum-faelscherjagd.html', 'faelscherjagd', faelscher)]
    for src, out, fn in jobs:
        h = (SRC / src).read_text(encoding='utf-8')
        res = fn(h)
        if re.search(r'(?:src|href)="https?://(?!saasbricks\.de|github\.com|floke\.studio)', res) or 'data:text/javascript' in res:
            sys.exit(f'{out}: externe Ressource oder eingebettetes Skript übrig')
        d = ROOT / out
        d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(res, encoding='utf-8')
        print(f'{src} ({len(h)//1024} KB) -> {out}/index.html ({len(res)//1024} KB)')


if __name__ == '__main__':
    main()
