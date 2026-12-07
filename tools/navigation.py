#!/usr/bin/env python3
"""Stunden-Navigation v1 + One-page v4 für alle Schülerseiten.

- Ersetzt One-page v2/v3 (Bildschirm-Schritte mit 100vh, „weiter ⌄“, Lektionsende-Bildschirm)
  durch One-page v4: nur Einblenden beim Scrollen, normaler Textfluss, frei zoom- und verschiebbar.
- Schaltet Scroll-Snap überall ab.
- Fügt unten auf jeder Seite den Bereich „Alle Stunden“ ein (Sprung zum Anfang jeder Stunde/Lektion)
  plus Links zu den weiteren Seiten desselben Kurses.

Aufruf:  python3 tools/navigation.py seiten/<name>/index.html [...]   oder   --alle
Erneut ausführen, wenn Seiten dazukommen oder wegfallen (der Kurs-Abschnitt ändert sich dann).
"""
import glob, html, os, re, sys

BASIS = 'https://rawlander.github.io/schule/'
NAV_START = '<!-- ===== Stunden-Navigation v1 ===== -->'
NAV_ENDE = '<!-- ===== Ende Stunden-Navigation v1 ===== -->'
OP_START = '<!-- ===== One-page v4'
OP_ENDE = '<!-- ===== Ende One-page v4 ===== -->'
VERSTECKT = re.compile(r'-[0-9a-f]{8}$')  # Lösungsseiten mit Zufallsnamen nie verlinken

ONEPAGE_V4 = OP_START + ''': Einblenden beim Scrollen, frei zoom- und verschiebbar (keine Bildschirm-Sprünge) ===== -->
<style>
.op-step{padding:1rem 0}
.op-step>:first-child{margin-top:0}.op-step>:last-child{margin-bottom:0}
.op-rv{opacity:0;transform:translateY(24px);transition:opacity .4s ease,transform .4s ease}
.op-rv.op-in{opacity:1;transform:none}
html.still .op-rv{opacity:1!important;transform:none!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.op-rv{opacity:1!important;transform:none!important;transition:none!important}}
.op-kopie{margin:6px 0 14px;border:1px solid #b1b2b3}.op-kopie>summary{cursor:pointer;padding:10px 14px;font-weight:700;color:var(--fa,#5B6B8C);background:var(--fa-hell,#EEF1F7)}
.op-kopie>div{padding:4px 14px 10px}
.op-bar{position:fixed;left:0;top:0;height:4px;width:100%;background:var(--fa,#5B6B8C);transform-origin:0 50%;transform:scaleX(0);z-index:50;pointer-events:none}
@media print{.op-step{padding:0!important}.op-rv{opacity:1!important;transform:none!important;transition:none!important}.op-bar,.op-kopie{display:none!important}}
</style>
<script>
(function(){
 function go(){
  var R=document.documentElement,main=document.querySelector('main')||document.body;
  var nav=document.querySelector('nav.tabs');if(nav)R.style.scrollPaddingTop=(nav.offsetHeight+6)+'px';
  var bar=document.createElement('div');bar.className='op-bar noprint gn-noexport';document.body.appendChild(bar);
  function prog(){var h=R.scrollHeight-innerHeight;bar.style.transform='scaleX('+(h>0?Math.min(1,pageYOffset/h):0)+')'}
  addEventListener('scroll',prog,{passive:true});
  var IO='IntersectionObserver' in window,slot=0;
  var io=IO?new IntersectionObserver(function(es){var now=performance.now();es.sort(function(a,b){return a.boundingClientRect.top-b.boundingClientRect.top});
    es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target,d=Math.min(Math.max(0,slot-now),900);
     el.style.transitionDelay=(d/1000)+'s';slot=now+d+(el.hasAttribute('data-op-zeile')?60:120);el.classList.add('op-in');io.unobserve(el);
     setTimeout(function(){el.style.transitionDelay=''},d+700)})},{threshold:0.15}):null;
  var io2=IO?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('op-in');io2.unobserve(e.target)}})},{rootMargin:'0px 0px -15% 0px',threshold:0}):null;
  function rv(el,zeile){if(!el||el.classList.contains('op-rv')||el.matches('script,style,template,[hidden]'))return;el.classList.add('op-rv');if(zeile)el.setAttribute('data-op-zeile','');if(io)io.observe(el);else el.classList.add('op-in')}
  function inner(box){[].forEach.call(box.children,function(c){
    if(c.matches('table,.op-tabelle')||c.querySelector(':scope>table')){rv(c);[].forEach.call(c.querySelectorAll('tbody tr'),function(r){rv(r,1)})}
    else if(c.matches('ul,ol')){rv(c);[].forEach.call(c.children,function(li){rv(li,1)})}
    else rv(c)})}
  [].forEach.call(document.querySelectorAll('details.op-kopie[data-kopie]'),function(d){var src=document.querySelector(d.getAttribute('data-kopie'));if(!src)return;
   var w=document.createElement('div'),c=src.cloneNode(true);[].forEach.call(c.querySelectorAll('[id]'),function(x){x.removeAttribute('id')});c.removeAttribute('id');
   w.appendChild(c);d.appendChild(w);d.classList.add('noprint','gn-noexport')});
  var secs=[].slice.call(document.querySelectorAll('section.les'));if(!secs.length)secs=[main];
  secs.forEach(function(sec){
   [].slice.call(sec.children).filter(function(k){return !k.matches('script,style,nav,header,footer,.gn-bar,.op-skip,.sn-nav,.qri-knopf,.qri-gross')}).forEach(function(k){
    var st=document.createElement('div');st.className='op-step';sec.insertBefore(st,k);st.appendChild(k);
    if(k.classList.contains('op-samen')){st.classList.add('op-rv');if(io2)io2.observe(st);else st.classList.add('op-in')}
    else{rv(k);inner(k)}})});
  addEventListener('beforeprint',function(){[].forEach.call(document.querySelectorAll('.op-rv'),function(x){x.classList.add('op-in')})});
  prog();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
</script>
''' + OP_ENDE

NAV_CSS_JS = '''<style>
.sn-nav{margin:3rem auto 1.5rem;max-width:48rem;padding:1.2rem 1rem 1rem;border-top:3px solid var(--fa,#5B6B8C);font-family:Assistant,Arial,sans-serif;font-size:1rem;line-height:1.4;clear:both}
.sn-t{margin:0 0 .6rem;font-weight:700;font-size:1.2rem;color:var(--fa,#3d4a66)}
.sn-t2{margin:1.2rem 0 .5rem;font-weight:700;font-size:1rem;color:var(--fa,#3d4a66)}
.sn-liste{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,15rem),1fr));gap:.45rem}
.sn-liste a{display:block;padding:.55rem .8rem;background:var(--fa-hell,#EEF1F7);color:var(--fa,#3d4a66);text-decoration:none;font-weight:700;border-left:4px solid transparent}
.sn-liste a:hover,.sn-liste a:focus-visible{border-left-color:var(--fa,#3d4a66)}
.sn-liste a[aria-current]{background:var(--fa,#3d4a66);color:#fff}
.sn-liste small{display:block;font-weight:400;font-size:.9rem;opacity:.85}
.sn-hoch{display:inline-block;margin-top:1rem;color:var(--fa,#3d4a66);font-weight:700;text-decoration:none}
@media print{.sn-nav{display:none!important}}
</style>
<script>
(function(){var N=document.querySelector('.sn-nav');if(!N)return;
 function markiere(id){[].forEach.call(N.querySelectorAll('[data-sn-tab]'),function(a){if(a.getAttribute('data-sn-tab')===id)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
 var tabs=document.querySelector('nav.tabs');
 if(tabs){tabs.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(b)markiere(b.getAttribute('data-go'))});
  var akt=tabs.querySelector('[data-go][aria-selected="true"],[data-go].on,[data-go].aktiv,[data-go].active');markiere(akt?akt.getAttribute('data-go'):(tabs.querySelector('[data-go]')||{getAttribute:function(){return''}}).getAttribute('data-go'))}
 N.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;
  if(a.hasAttribute('data-sn-tab')){var t=tabs&&tabs.querySelector('[data-go="'+a.getAttribute('data-sn-tab')+'"]');if(!t)return;e.preventDefault();t.click();markiere(a.getAttribute('data-sn-tab'));
   var ziel=document.getElementById(a.getAttribute('data-sn-tab'));var y=ziel&&!ziel.hidden&&ziel.offsetParent?ziel.getBoundingClientRect().top+pageYOffset-tabs.offsetHeight-8:0;window.scrollTo(0,Math.max(0,y))}
  else if(a.classList.contains('sn-hoch')){e.preventDefault();window.scrollTo(0,0)}});
})();
/* Breiten-Schutz v1: nichts darf breiter als der Bildschirm sein, sonst springt die gezoomte Ansicht beim Verschieben.
   Läuft nur beim Laden und bei echter Breitenänderung (nie beim Scrollen oder Pinch-Zoomen). */
(function(){var R=document.documentElement,breite=0;
 function ungezoomt(){return !window.visualViewport||visualViewport.scale<1.05}
 function pass(){var W=R.clientWidth;if(R.scrollWidth<=W+1)return;
  [].forEach.call(document.body.querySelectorAll('*'),function(e){if(e.closest('.qri-knopf,.qri-gross'))return;var b=e.getBoundingClientRect();if(b.right<=W+1||!b.width)return;
   for(var x=e.parentElement;x&&x!==document.body;x=x.parentElement){var o=getComputedStyle(x).overflowX;if(o==='auto'||o==='scroll'||o==='hidden')return}
   var p=e.parentElement&&getComputedStyle(e.parentElement).display;if(p&&/grid|flex/.test(p))e.style.minWidth='0';
   if(/^(TABLE|PRE)$/.test(e.tagName)&&!e.parentElement.classList.contains('bs-rolle')){var w=document.createElement('div');w.className='bs-rolle';w.style.cssText='overflow-x:auto;max-width:100%';e.parentNode.insertBefore(w,e);w.appendChild(e)}
   if(/^(IMG|SVG|VIDEO|CANVAS|IFRAME)$/i.test(e.tagName)){e.style.maxWidth='100%';e.style.height='auto'}})}
 function los(){if(!ungezoomt())return;breite=innerWidth;pass();pass()}
 if(document.readyState==='complete')setTimeout(los,60);else addEventListener('load',function(){setTimeout(los,60)});
 var t;addEventListener('resize',function(){if(Math.abs(innerWidth-breite)<2||!ungezoomt())return;clearTimeout(t);t=setTimeout(los,300)})})();
</script>'''

T = {'de': {'stunden': 'Alle Stunden', 'abschnitte': 'Abschnitte dieser Seite', 'kurs': 'Weitere Seiten im Kurs „{}“',
            'hoch': '↑ nach oben', 'aria': 'Stunden-Navigation', 'uebersicht': 'Übersicht der Reihe'},
     'nl': {'stunden': 'Alle lessen', 'abschnitte': 'Onderdelen van deze pagina', 'kurs': 'Meer pagina’s voor „{}“',
            'hoch': '↑ naar boven', 'aria': 'Lesnavigatie', 'uebersicht': 'Overzicht van de reeks'}}


def text(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s)).strip()


def titel(s):
    m = re.search(r'<title>(.*?)</title>', s, re.S)
    return text(m.group(1)) if m else ''


def meta(s, name):
    m = re.search(r'<meta name="%s" content="([^"]*)"' % name, s)
    return m.group(1) if m else ''


def ausserhalb_scripts(s, fn):
    """fn nur auf Teile außerhalb von <script>/<style> anwenden."""
    teile = re.split(r'(<script\b.*?</script>|<style\b.*?</style>)', s, flags=re.S)
    return ''.join(t if i % 2 else fn(t) for i, t in enumerate(teile))


def onepage(s):
    for marker in ('<!-- ===== One-page v2', '<!-- ===== One-page v3', OP_START):
        i = s.find(marker)
        while i >= 0:
            nxt = s.find('<!-- =====', i + 10)
            if s.startswith(OP_START, i):
                j = s.find(OP_ENDE, i) + len(OP_ENDE)
            else:
                grenze = nxt if nxt >= 0 else s.find('</body>', i)
                j = s.rfind('</script>', i, grenze) + len('</script>')
            s = s[:i] + ONEPAGE_V4 + s[j:]
            i = s.find(marker, i + len(ONEPAGE_V4))
            if marker == OP_START:
                break
    return s


def snap_aus(s):
    s = re.sub(r'scroll-snap-type\s*:\s*(?!none)[^;}"]+', 'scroll-snap-type:none', s)
    s = re.sub(r'scroll-snap-align\s*:\s*(?!none)[^;}"]+', 'scroll-snap-align:none', s)
    return s


def tabs_von(s):
    m = re.search(r'<nav class="tabs[" ][^>]*>(.*?)</nav>', s, re.S)
    if not m:
        return []
    return [(g, text(t)) for _, g, t in re.findall(r'<(button|a)\b[^>]*data-go="([^"]+)"[^>]*>(.*?)</\1>', m.group(1), re.S)]


def h2_mit_ids(s):
    eintraege, n = [], [0]

    def fn(teil):
        def ersetze(m):
            attrs, inhalt = m.group(1), m.group(2)
            t = text(inhalt)
            if not t or 'class="sn-' in attrs:
                return m.group(0)
            idm = re.search(r'\bid="([^"]+)"', attrs)
            if idm:
                hid = idm.group(1)
            else:
                n[0] += 1
                hid = 'sn-a%d' % n[0]
                attrs = attrs + ' id="%s"' % hid
            eintraege.append((hid, t))
            return '<h2%s>%s</h2>' % (attrs, inhalt)
        return re.sub(r'<h2\b([^>]*)>(.*?)</h2>', ersetze, teil, flags=re.S)
    s = ausserhalb_scripts(s, fn)
    return s, eintraege


def seiten_info():
    info = {}
    for ordner in sorted(glob.glob('seiten/*/')):
        idx = os.path.join(ordner, 'index.html')
        if not os.path.exists(idx):
            continue
        s = open(idx, encoding='utf-8').read()
        info[ordner.rstrip('/')] = {'kurs': meta(s, 'kurs'), 'titel': titel(s), 'ablauf': meta(s, 'ablauf')}
    return info


def nav_block(pfad, s, info):
    lang = 'nl' if re.search(r'<html[^>]*lang="nl', s) else 'de'
    L = T[lang]
    ordner = os.path.dirname(pfad)
    datei = os.path.basename(pfad)
    kurs = meta(s, 'kurs')
    teile, lis = [], []
    ueberschrift = L['stunden']

    serie = sorted(f for f in glob.glob(os.path.join(ordner, '*.html')))
    tabs = tabs_von(s)
    mars = re.findall(r"id: '(s\d+)', nav: '([^']+)', kicker: '([^']+)'", s)
    if len(serie) > 1:
        serie.sort(key=lambda f: (os.path.basename(f) != 'index.html', f))
        for f in serie:
            b = os.path.basename(f)
            t = L['uebersicht'] if b == 'index.html' else titel(open(f, encoding='utf-8').read())
            t = re.sub(r'^Tell – ', '', t)
            href = './' if b == 'index.html' else b
            cur = ' aria-current="page"' if b == datei else ''
            lis.append('<li><a href="%s"%s>%s</a></li>' % (href, cur, html.escape(t)))
    elif tabs:
        for gid, t in tabs:
            lis.append('<li><a href="#%s" data-sn-tab="%s">%s</a></li>' % (gid, gid, html.escape(t)))
    elif mars:
        for sid, navt, kick in mars:
            lis.append('<li><a href="#%s">%s<small>%s</small></a></li>' % (sid, html.escape(kick), html.escape(re.sub(r'^\d+ · ', '', navt))))
    else:
        s, h2s = h2_mit_ids(s)
        if len(h2s) >= 3:
            ueberschrift = L['abschnitte']
            for hid, t in h2s:
                lis.append('<li><a href="#%s">%s</a></li>' % (hid, html.escape(t)))
    if lis:
        teile.append('<p class="sn-t">%s</p>\n<ol class="sn-liste">%s</ol>' % (ueberschrift, ''.join(lis)))

    andere = []
    for o, d in info.items():
        if d['kurs'] != kurs or o == ordner or VERSTECKT.search(o):
            continue
        rel = os.path.relpath(o, ordner) + '/'
        andere.append('<li><a href="%s">%s</a></li>' % (rel, html.escape(d['titel'])))
    if VERSTECKT.search(ordner) and lis == []:
        pass
    if andere:
        kname = kurs.replace('Niederländisch', 'Nederlands') if lang == 'nl' else kurs
        teile.append('<p class="sn-t2">%s</p>\n<ul class="sn-liste">%s</ul>' % (L['kurs'].format(html.escape(kname)), ''.join(andere)))
    teile.append('<a class="sn-hoch" href="#">%s</a>' % L['hoch'])
    blk = '%s\n<nav class="sn-nav noprint gn-noexport" aria-label="%s">\n%s\n</nav>\n%s\n%s' % (
        NAV_START, L['aria'], '\n'.join(teile), NAV_CSS_JS, NAV_ENDE)
    return s, blk


def einbauen(pfad, info):
    s = open(pfad, encoding='utf-8').read()
    alt = s
    s = re.sub(re.escape(NAV_START) + r'.*?' + re.escape(NAV_ENDE) + r'\n?', '', s, flags=re.S)
    s = onepage(s)
    s = snap_aus(s)
    s, blk = nav_block(pfad, s, info)
    i = -1
    for m in re.finditer(r'<script\b.*?</script>|</main>', s, re.S):
        if m.group(0) == '</main>':
            i = m.start()
    if i >= 0:
        i += len('</main>')
        s = s[:i] + '\n' + blk + s[i:]
    else:
        i = s.rfind('<!-- ===== QR-Icon v1')
        if i < 0:
            i = s.rfind('</body>')
        s = s[:i] + blk + '\n' + s[i:]
    if s != alt:
        open(pfad, 'w', encoding='utf-8').write(s)
    return s != alt


if __name__ == '__main__':
    os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    args = sys.argv[1:]
    dateien = sorted(glob.glob('seiten/*/*.html')) if args == ['--alle'] else [os.path.relpath(a) for a in args]
    info = seiten_info()
    for d in dateien:
        print(('geändert  ' if einbauen(d, info) else 'unverändert ') + d)
