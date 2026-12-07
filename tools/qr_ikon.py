#!/usr/bin/env python3
"""QR-Icon v1: kleines QR-Symbol oben rechts auf jeder Schülerseite, Klick vergrößert den Code.

Aufruf: python3 tools/qr_ikon.py seiten/<ordner>/index.html [weitere .html …]
        python3 tools/qr_ikon.py --alle      (alle .html unter seiten/)
Der Code zeigt auf die eigene Adresse der Seite (rawlander.github.io/schule/…).
Ein vorhandener Block (zwischen den Markierungen) wird ersetzt, die Seite sonst nicht verändert.
"""
import sys, re, glob, html, io
import qrcode, qrcode.image.svg

BASIS = 'https://rawlander.github.io/schule/'
START, ENDE = '<!-- ===== QR-Icon v1 ===== -->', '<!-- ===== Ende QR-Icon v1 ===== -->'
FARBE = {'nl': '#1F4E9C', 'de': '#7A5236', 'inf': '#1F4E8C', 'allg': '#5B6B8C'}

def fach(s):
    m = re.search(r'<html[^>]*data-fach="(\w+)"', s)
    if m: return m.group(1)
    k = (re.search(r'<meta name="kurs" content="([^"]*)"', s) or [None, ''])[1].lower()
    return 'nl' if 'nieder' in k else 'de' if 'deutsch' in k else 'inf' if 'informatik' in k else 'allg'

def url_von(pfad):
    p = pfad.replace('\\', '/')
    p = p[p.index('seiten/'):]
    return BASIS + (p[:-len('index.html')] if p.endswith('/index.html') else p)

def qr_pfad(url):
    q = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=1)
    q.add_data(url); q.make(fit=True)
    n = q.modules_count; d = []
    for y, row in enumerate(q.modules):
        x = 0
        while x < n:
            if row[x]:
                x0 = x
                while x < n and row[x]: x += 1
                d.append(f'M{x0+1} {y+1}h{x-x0}v1h-{x-x0}z')
            else:
                x += 1
    return n + 2, ''.join(d)

def block(s, url):
    nl = (re.search(r'<html[^>]*lang="(\w+)', s) or [None, 'de'])[1].startswith('nl')
    titel = html.unescape(re.sub(r'\s+', ' ', (re.search(r'<title>(.*?)</title>', s, re.S) or [None, ''])[1])).strip()
    ab = (re.search(r'<meta name="ablauf" content="(\d{4})-(\d\d)-(\d\d)"', s))
    datum = f'{ab[3]}.{ab[2]}.{ab[1]}' if ab else ''
    col = FARBE[fach(s)]
    n, d = qr_pfad(url)
    svg = lambda cls: (f'<svg class="{cls}" viewBox="0 0 {n} {n}" shape-rendering="crispEdges" aria-hidden="true">'
                       f'<rect width="{n}" height="{n}" fill="#fff"/><path fill="{col}" d="{d}"/></svg>')
    T = dict(auf='QR-Code vergrößern', zu='Schließen', bis='online tot' if nl else 'online bis',
             tipp='Scan met je tablet of telefoon' if nl else 'Mit Tablet oder Handy scannen')
    kurz = url.replace('https://', '')
    return f'''{START}
<button type="button" class="qri-knopf gn-noexport" aria-label="{T['auf']}" aria-expanded="false" aria-controls="qri-gross" style="--qri:{col}">{svg('qri-mini')}</button>
<div class="qri-gross gn-noexport" id="qri-gross" role="dialog" aria-modal="true" aria-label="QR-Code" hidden style="--qri:{col}">
 <div class="qri-karte">{svg('qri-big')}<p class="qri-t">{html.escape(titel)}</p><p class="qri-s">{T['tipp']}{(' · ' + T['bis'] + ' ' + datum) if datum else ''}</p><p class="qri-u">{html.escape(kurz)}</p>
 <button type="button" class="qri-zu">{T['zu']}</button></div>
</div>
<style>
.qri-knopf{{position:fixed;top:10px;right:10px;z-index:70;width:48px;height:48px;padding:4px;border:1.5px solid var(--qri);background:#fff;cursor:zoom-in;box-shadow:0 1px 4px rgba(0,0,0,.12);transition:transform .2s}}
.qri-knopf:hover,.qri-knopf:focus-visible{{transform:scale(1.08)}}.qri-knopf:focus-visible{{outline:3px solid var(--qri);outline-offset:2px}}
.qri-mini{{display:block;width:100%;height:100%}}
.qri-gross{{position:fixed;inset:0;z-index:80;background:rgba(20,24,30,.62);display:flex;align-items:center;justify-content:center;padding:20px;cursor:zoom-out}}
.qri-gross[hidden]{{display:none}}
.qri-karte{{background:#fff;padding:22px 22px 16px;text-align:center;max-width:min(92vw,560px);cursor:default;font-family:Assistant,Arial,sans-serif;animation:qriAuf .25s ease}}
.qri-big{{display:block;width:min(78vw,68vh,480px);height:auto;margin:0 auto}}
.qri-t{{margin:12px 0 2px;font-weight:700;font-size:20px;color:var(--qri)}}.qri-s,.qri-u{{margin:2px 0;color:#605f5f;font-size:15px}}.qri-u{{font-size:13px}}
.qri-zu{{margin-top:12px;font:700 15px Assistant,Arial,sans-serif;border:0;background:var(--qri);color:#fff;padding:10px 22px;cursor:pointer}}
@keyframes qriAuf{{from{{transform:scale(.85);opacity:0}}to{{transform:none;opacity:1}}}}
html.still .qri-karte{{animation:none}}@media (prefers-reduced-motion:reduce){{.qri-karte{{animation:none}}}}
body.qri-rand{{padding-right:64px;box-sizing:border-box}}
@media print{{.qri-knopf,.qri-gross{{display:none!important}}body.qri-rand{{padding-right:0}}}}
</style>
<script>
(function(){{var k=document.querySelector('.qri-knopf'),g=document.getElementById('qri-gross');if(!k||!g)return;
 function auf(){{g.hidden=false;k.setAttribute('aria-expanded','true');g.querySelector('.qri-zu').focus()}}
 function zu(){{g.hidden=true;k.setAttribute('aria-expanded','false');k.focus()}}
 k.addEventListener('click',auf);g.addEventListener('click',function(e){{if(e.target===g||e.target.closest('.qri-zu'))zu()}});
 document.addEventListener('keydown',function(e){{if(e.key==='Escape'&&!g.hidden)zu()}});
 /* Platz schaffen, wenn das Symbol Text, Knöpfe oder Bilder verdeckt:
    normale Inhalte oben auf der Seite -> body.qri-rand; feste/klebende Leisten -> eigener Innenabstand rechts */
 var gepolstert=[];
 function inhalt(el){{if(/^(A|BUTTON|IMG|INPUT|SELECT|TEXTAREA|LABEL)$/.test(el.tagName))return true;if(el.namespaceURI==='http://www.w3.org/2000/svg')return el.tagName==='svg';
  for(var n=el.firstChild;n;n=n.nextSibling)if(n.nodeType===3&&n.textContent.trim())return true;return false}}
 function fest(el,cache){{for(var e=el;e&&e!==document.body;e=e.parentElement){{if(cache.has(e))return cache.get(e);var p=getComputedStyle(e).position;
  if(p==='fixed'||p==='sticky'){{cache.set(e,e);return e}}}}return null}}
 function pruef(){{var B=document.body;B.classList.remove('qri-rand');k.style.top='';gepolstert.forEach(function(x){{x[0].style.paddingRight=x[1]}});gepolstert=[];
  var r=k.getBoundingClientRect(),L=r.left-6,sy=window.scrollY,hit=false,leisten=new Set(),cache=new Map();
  [].forEach.call(B.querySelectorAll('*'),function(el){{if(el.closest('.qri-knopf,.qri-gross')||!inhalt(el))return;var e=el.getBoundingClientRect();if(!e.width||!e.height||e.left>=r.right||e.right<=L)return;
   var f=fest(el,cache);if(f){{var cs=getComputedStyle(f),oben=cs.position==='sticky'?parseFloat(cs.top)||0:e.top-f.getBoundingClientRect().top+f.getBoundingClientRect().top;
     var h=e.bottom-e.top,ot=cs.position==='sticky'?oben+(e.top-f.getBoundingClientRect().top):e.top;if(ot<r.bottom&&ot+h>r.top)leisten.add(f)}}
   else if((e.top+sy<r.bottom&&e.bottom+sy>r.top)||(e.top+sy<220&&e.top<r.bottom&&e.bottom>r.top))hit=true}});
  leisten.forEach(function(f){{gepolstert.push([f,f.style.paddingRight]);f.style.paddingRight=(parseFloat(getComputedStyle(f).paddingRight)+58)+'px'}});
  if(hit){{B.classList.add('qri-rand');
   /* Notfall: Inhalt ignoriert den Rand (absolut positioniert o. Ä.) -> Symbol unter diesen Inhalt schieben */
   var r2=k.getBoundingClientRect(),unten=0;k.style.visibility='hidden';
   for(var x=r2.left-4;x<=r2.right;x+=6)for(var y=r2.top;y<=r2.bottom;y+=6){{var el=document.elementFromPoint(x,y);if(el&&el!==B&&!el.closest('.qri-gross')&&inhalt(el)&&getComputedStyle(el).position!=='fixed')unten=Math.max(unten,el.getBoundingClientRect().bottom)}}
   k.style.visibility='';if(unten)k.style.top=Math.min(unten+8,240)+'px'}}}}
 /* v1.1: nur beim Laden und bei echter Breitenänderung prüfen – nie beim Scrollen oder Pinch-Zoomen,
    sonst verschiebt sich das Layout und die gezoomte Ansicht springt zurück */
 var breite=innerWidth;function ungezoomt(){{return !window.visualViewport||visualViewport.scale<1.05}}
 if(document.readyState==='complete')setTimeout(pruef,50);else addEventListener('load',function(){{setTimeout(pruef,50)}});
 var t;addEventListener('resize',function(){{if(Math.abs(innerWidth-breite)<2||!ungezoomt())return;clearTimeout(t);t=setTimeout(function(){{breite=innerWidth;if(ungezoomt())pruef()}},300)}});}})();
</script>
{ENDE}'''

def einbauen(pfad):
    s = open(pfad, encoding='utf-8').read()
    s = re.sub(re.escape(START) + r'.*?' + re.escape(ENDE) + r'\n?', '', s, flags=re.S)
    b = block(s, url_von(pfad))
    i = s.rfind('</body>')
    s = (s[:i] + b + '\n' + s[i:]) if i >= 0 else s + b
    open(pfad, 'w', encoding='utf-8').write(s)
    return url_von(pfad)

if __name__ == '__main__':
    pf = sorted(glob.glob('seiten/**/*.html', recursive=True)) if '--alle' in sys.argv else sys.argv[1:]
    for p in pf: print('QR-Icon:', einbauen(p))
