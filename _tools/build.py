#!/usr/bin/env python3
"""Génère les pages HTML du portfolio à partir de _src/ et _content/.

Usage (depuis la racine du site) :
    python3 _tools/build.py            # version publiable : les brouillons du journal sont exclus
    python3 _tools/build.py --drafts   # aperçu local : les brouillons sont générés avec un bandeau « Brouillon » et noindex

Ce qui est généré (fichiers à committer, GitHub Pages les sert tels quels) :
    index.html, */index.html, 404.html, sitemap.xml, data/journal.json, js/media.js

Les dossiers commençant par « _ » ne sont pas publiés par GitHub Pages (traitement Jekyll par défaut).
Ne pas ajouter de fichier .nojekyll, sinon _src, _content et _tools deviendraient publics.
"""
import json, os, re, subprocess, sys, html, datetime, math

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://seyidmedsalem.github.io'
DRAFTS = '--drafts' in sys.argv
V = datetime.datetime.now().strftime('%Y%m%d%H%M%S')  # suffixe de version contre le cache (change à chaque génération)
P = lambda *a: os.path.join(ROOT, *a)
read = lambda f: open(P(f), encoding='utf-8').read()

def write(rel, s):
    os.makedirs(os.path.dirname(P(rel)) or ROOT, exist_ok=True)
    open(P(rel), 'w', encoding='utf-8').write(s)

# ---------- textes français (pré-remplissage pour le référencement et sans JavaScript) ----------
FR = json.loads(subprocess.run(['node', '-e', '''
global.window = {};
require(process.argv[1] + '/js/i18n.js'); require(process.argv[1] + '/js/content-extra.js'); require(process.argv[1] + '/js/content-v3.js'); require(process.argv[1] + '/js/content-v4.js'); require(process.argv[1] + '/js/content-v6.js');
process.stdout.write(JSON.stringify({art: window.CONTENT.art, shot: window.CONTENT.shot, fr: window.I18N.fr, projects: window.CONTENT.projects.map(p => ({slug: p.slug, id: p.id, t: p.t.fr || p.t, d: p.d.fr || p.d, repo: p.repo || null, tags: p.tags})), docs: window.CONTENT.documents || [], labs: window.CONTENT.labs.map(l => ({url: l.url, key: l.key, c: l.c, t: l.t.fr, d: l.d.fr, tags: l.tags, real: !!l.real}))}));
''', ROOT], capture_output=True, text=True, check=True).stdout)
T = FR['fr']

def prefill(s):
    def f(m):
        tag, attrs, key = m.group(1), m.group(2), m.group(3)
        v = T.get(key)
        return m.group(0) if v is None else f'<{tag}{attrs}>{html.escape(v, quote=False)}</{tag}>'
    s = re.sub(r'<(\w+)((?:\s[^>]*)?\sdata-i18n="([^"]+)"[^>]*)></\1>', f, s)
    def g(m):
        tag, attrs, key = m.group(1), m.group(2), m.group(3)
        v = T.get(key)
        return m.group(0) if v is None else f'<{tag}{attrs}>{v}</{tag}>'
    return re.sub(r'<(\w+)((?:\s[^>]*)?\sdata-i18n-html="([^"]+)"[^>]*)></\1>', g, s)

# ---------- médias réels des projets (seulement les fichiers présents) ----------
MEDIA_SPEC = json.loads(read('_src/media.json'))
media = {}
for slug, items in MEDIA_SPEC.items():
    for it in items:
        if os.path.exists(P(it['src'].lstrip('/'))):
            media.setdefault(slug, []).append(it)
write('js/media.js', '/* Généré par _tools/build.py : seuls les visuels réellement présents dans assets/projets/ sont listés. */\nwindow.MEDIA=' + json.dumps(media, ensure_ascii=False) + ';\n')

# ---------- journal (Markdown) ----------
def md_inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'`([^`]+)`', lambda m: '<code>' + m.group(1) + '</code>', s)
    s = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<![\w*])\*([^*\n]+)\*(?!\w)', r'<em>\1</em>', s)
    s = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', lambda m: f'<a href="{m.group(2)}">{m.group(1)}</a>', s)
    return s

def slugify(s):
    s = s.lower()
    for a, b in (('àâä', 'a'), ('éèêë', 'e'), ('îï', 'i'), ('ôö', 'o'), ('ùûü', 'u'), ('ç', 'c')):
        for c in a: s = s.replace(c, b)
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def md(text):
    out, toc, lines, i = [], [], text.split('\n'), 0
    while i < len(lines):
        l = lines[i]
        if l.startswith('```'):
            lang = l[3:].strip(); buf = []; i += 1
            while i < len(lines) and not lines[i].startswith('```'): buf.append(lines[i]); i += 1
            out.append(f'<div class="codebox"><pre class="code" data-lang="{html.escape(lang)}"><code>{html.escape(chr(10).join(buf))}</code></pre><button type="button" data-copy data-i18n="m.code">Copier</button></div>'); i += 1; continue
        m = re.match(r'^(#{2,4})\s+(.*)', l)
        if m:
            lv, title = len(m.group(1)), m.group(2).strip(); sid = slugify(title)
            if lv <= 3: toc.append((lv, sid, title))
            out.append(f'<h{lv} id="{sid}">{md_inline(title)}</h{lv}>'); i += 1; continue
        if re.match(r'^\s*[-*]\s+', l) or re.match(r'^\s*\d+\.\s+', l):
            ordered = bool(re.match(r'^\s*\d+\.', l)); tag = 'ol' if ordered else 'ul'; items = []
            while i < len(lines) and (re.match(r'^\s*[-*]\s+', lines[i]) or re.match(r'^\s*\d+\.\s+', lines[i])):
                items.append(re.sub(r'^\s*([-*]|\d+\.)\s+', '', lines[i])); i += 1
            out.append(f'<{tag}>' + ''.join(f'<li>{md_inline(x)}</li>' for x in items) + f'</{tag}>'); continue
        if l.startswith('>'):
            buf = []
            while i < len(lines) and lines[i].startswith('>'): buf.append(lines[i][1:].strip()); i += 1
            out.append('<blockquote><p>' + md_inline(' '.join(buf)) + '</p></blockquote>'); continue
        if l.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'): rows.append([c.strip() for c in lines[i].strip('|').split('|')]); i += 1
            head, body = rows[0], [r for r in rows[2:]]
            out.append('<div class="tbl"><table><thead><tr>' + ''.join(f'<th>{md_inline(c)}</th>' for c in head) + '</tr></thead><tbody>' + ''.join('<tr>' + ''.join(f'<td>{md_inline(c)}</td>' for c in r) + '</tr>' for r in body) + '</tbody></table></div>'); continue
        if not l.strip(): i += 1; continue
        buf = []
        while i < len(lines) and lines[i].strip() and not re.match(r'^(#{2,4}\s|```|>|\||\s*[-*]\s|\s*\d+\.\s)', lines[i]): buf.append(lines[i].strip()); i += 1
        out.append('<p>' + md_inline(' '.join(buf)) + '</p>')
    return '\n'.join(out), toc

def front(text):
    m = re.match(r'^---\n(.*?)\n---\n', text, re.S)
    meta = {}
    for line in m.group(1).split('\n'):
        k, _, v = line.partition(':'); v = v.strip()
        meta[k.strip()] = [x.strip() for x in v.strip('[]').split(',') if x.strip()] if v.startswith('[') else v
    return meta, text[m.end():]

articles = []
jdir = P('_content/journal')
for fn in sorted(os.listdir(jdir)) if os.path.isdir(jdir) else []:
    if not fn.endswith('.md'): continue
    meta, body = front(open(os.path.join(jdir, fn), encoding='utf-8').read())
    if meta.get('status') != 'published' and not DRAFTS: continue
    h, toc = md(body)
    words = len(re.findall(r'\w+', body))
    articles.append({'slug': meta['slug'], 'title': meta['title'], 'desc': meta.get('description', ''), 'date': meta.get('date', ''), 'cat': meta.get('category', ''),
                     'tags': meta.get('tags', []), 'lang': meta.get('lang', 'fr'), 'draft': meta.get('status') != 'published', 'min': max(1, math.ceil(words / 200)), 'html': h, 'toc': toc})
articles.sort(key=lambda a: a['date'], reverse=True)
write('data/journal.json', json.dumps([{k: a[k] for k in ('slug', 'title', 'desc', 'date', 'cat', 'tags', 'lang', 'draft', 'min')} for a in articles], ensure_ascii=False, indent=1) + '\n')

# ---------- pages ----------
SHELL = read('_src/shell.html').replace('{{part:frise}}', read('_src/partials/frise.html'))
# menu plein écran, feuille de style, polices et icône propres à l'accueil : ni en-tête, ni barre du bas
_cut = lambda s, a, b, new: s[:s.index(a)] + new + s[s.index(b, s.index(a)) + len(b):]
SHELL_HOME = _cut(SHELL, '<nav id="nav"', '</div></nav>\n', read('_src/partials/menu-accueil.html'))
SHELL_HOME = _cut(SHELL_HOME, '<nav class="tabbar"', '</nav>\n', '')
SHELL_HOME = SHELL_HOME.replace('/css/site.css', '/css/home.css').replace('family=Archivo:wdth,wght@125,400..600&family=Inter:wght@400;500;600;700&', 'family=Geist:wght@400..700&family=Geist+Mono:wght@400..500&family=Inter:wght@400..700&')
SHELL_HOME = SHELL_HOME.replace('/assets/brand/favicon.svg', '/assets/brand/favicon-accueil.svg').replace('/assets/brand/favicon-32.png', '/assets/brand/favicon-accueil-32.png')
# la lumière liquide de la page (js/fond.js) : une toile fixe, première dans la page, donc sous tout le reste
SHELL_HOME = SHELL_HOME.replace('<canvas id="sky" aria-hidden="true"></canvas>\n', '<canvas id="sky" aria-hidden="true"></canvas>\n<canvas id="fond" aria-hidden="true"></canvas>\n')
SHELL_HOME = SHELL_HOME.replace('<script src="/js/relief.js?v={{v}}" defer></script>\n', '').replace(read('_src/partials/frise.html'), read('_src/partials/signature.html'))
assert SHELL_HOME.count('<main') == 1 and SHELL_HOME.count('id="fond"') == 1 and '<footer' in SHELL_HOME and 'tabbar' not in SHELL_HOME and SHELL_HOME.count('Geist+Mono') == 2 and '/css/home.css' in SHELL_HOME and SHELL_HOME.count('favicon-accueil') == 2 and 'id="signature"' in SHELL_HOME and 'IoT' not in SHELL_HOME
# « La traversée » (/) : le désert (js/desert.js) remplace la lumière liquide, avec un menu plus court ; l'accueil détaillé reste entier dans /complet/
SHELL_DES = SHELL_HOME.replace('<canvas id="fond"', '<canvas id="desert"').replace('/css/home.css', '/css/traversee.css').replace(read('_src/partials/signature.html'), '').replace(read('_src/partials/menu-accueil.html'), read('_src/partials/menu-desert.html')).replace('<body data-page', '<body data-desert data-page')
assert SHELL_DES.count('id="desert"') == 1 and SHELL_DES.count('/complet/') == 1 and 'id="fond"' not in SHELL_DES and 'signature' not in SHELL_DES and SHELL_DES.count('<body data-desert') == 1
PERSON = {"@context": "https://schema.org", "@type": "ProfilePage", "url": SITE + "/", "inLanguage": ["fr", "en", "ar"],
  "mainEntity": {"@type": "Person", "name": "Seyid Ahmedsalem Cheikh", "jobTitle": "Développeur Full-Stack",
    "description": "Étudiant en Master 2 Ingénierie du Développement Logiciel et Décisionnel à l'Université Mohammed V de Rabat, en recherche d'un stage de fin d'études (PFE) en 2027.",
    "url": SITE + "/", "image": SITE + "/assets/brand/og.png", "email": "mailto:seyidahmedsalem@gmail.com",
    "address": {"@type": "PostalAddress", "addressLocality": "Rabat", "addressCountry": "MA"}, "nationality": {"@type": "Country", "name": "Mauritanie"},
    "sameAs": ["https://github.com/seyidmedsalem", "https://www.linkedin.com/in/seyid-cheikh/"],
    "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Université Mohammed V de Rabat"}, {"@type": "CollegeOrUniversity", "name": "ISCAE"}],
    "knowsLanguage": ["ar", "fr", "en"],
    "knowsAbout": ["Java", "Spring Boot", "Spring Cloud", "Microservices", "Node.js", "React", "Python", "Django", "PHP", "Laravel", "Swift", "Docker", "Machine Learning", "Business Intelligence", "IoT", "ESP32", "MQTT"]}}
THREE = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>'
S = lambda *names: '\n'.join(f'<script src="/js/{n}?v={V}" defer></script>' for n in names)
docs_row = '<li><a class="row" href="/documents/"><span class="rw-t"><b><span class="emo" aria-hidden="true"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/></svg></span> <span data-i18n="ex.doc"></span></b><span data-i18n="ex.docD"></span></span><i aria-hidden="true">→</i></a></li>' if FR['docs'] else ''
docs_link = '<a class="tlink" href="/documents/"><span data-i18n="jn.docs"></span> <i aria-hidden="true">→</i></a>' if FR['docs'] else ''
SLUG = {p['id']: p['slug'] for p in FR['projects']}

def expand(s):
    """{{part:x}} : fragment partagé ; {{art:x}} : illustration ; {{shot:x}} : visuel d'une grande carte ; {{slug:x}} : adresse d'un projet."""
    # sur la page Compétences, ces titres suivent directement le h1
    s = s.replace('{{part:skills}}', read('_src/partials/skills.html').replace('<h3>', '<h3 aria-level="2">')) if 'id="vue"' in s else s
    s = re.sub(r'\{\{part:(\w+)\}\}', lambda m: read(f'_src/partials/{m.group(1)}.html'), s)
    s = re.sub(r'\{\{art:(\w+)\}\}', lambda m: FR['art'][m.group(1)], s)
    s = re.sub(r'\{\{shot:(\w+)\}\}', lambda m: FR['shot'][m.group(1)], s)
    s = re.sub(r'\{\{slug:(\w+)\}\}', lambda m: f'/projets/{SLUG[m.group(1)]}/', s)
    return s.replace('{{docsrow}}', docs_row).replace('{{docslink}}', docs_link)

# ---------- une seule feuille de style publiée (css/site.css), dans l'ordre de la cascade ----------
def css_min(s):
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    return '\n'.join(l.strip() for l in s.split('\n') if l.strip())
BASE = ('tokens', 'global', 'sections', 'v3', 'mobile', 'themes', 'design', 'apple', 'art', 'system', 'signal')
def sheet(name, parts):
    write(f'css/{name}.css', '/* Généré par _tools/build.py à partir des autres feuilles de css/. Ne pas modifier ici. */\n' + '\n'.join(css_min(read(f'css/{n}.css')) for n in parts) + '\n')
sheet('site', BASE + ('relief', 'terminal'))
# l'accueil a sa propre identité (noir, blanc, bleu) : sans relief, avec css/accueil.css. Pour l'étendre à tout le site : la même liste pour les deux.
sheet('home', BASE + ('accueil', 'fond', 'verre', 'seyid'))
sheet('traversee', BASE + ('accueil', 'verre', 'seyid', 'desert'))

PAGES = [
  # chemin, fragment, page, section (menu), clé du titre, description, scripts avant le noyau, scripts après
  ('/', 'home', 'home', 'home', 'meta.title', "Seyid Ahmedsalem Cheikh, développeur Full-Stack, étudiant en Master 2 à l'Université Mohammed V de Rabat. Applications web et mobiles, API et architectures distribuées. Recherche un stage PFE en 2027.", '', S('volume.js', 'accueil.js', 'commandes.js', 'verre.js', 'commits.js', 'contact.js', 'details.js', 'desert.js')),
  ('/complet/', 'complet', 'home', 'home', 'meta.title', "Seyid Ahmedsalem Cheikh, développeur Full-Stack, étudiant en Master 2 à l'Université Mohammed V de Rabat. Applications web et mobiles, API et architectures distribuées. Recherche un stage PFE en 2027.", S('github-data.js'), S('fond.js', 'accueil.js', 'signal.js', 'coeur.js', 'logo3d.js', 'intro.js', 'volume.js', 'scenes.js', 'clic.js', 'capot.js', 'systeme.js', 'commandes.js', 'verre.js', 'commits.js', 'contact.js', 'details.js')),
  ('/explorer/', 'explorer', 'explorer', 'explorer', 'page.explorer', "Explorer le portfolio de Seyid Ahmedsalem Cheikh : laboratoires, terminal, assistant, études techniques et journal.", '', S('home.js', 'explorer.js')),
  ('/projets/', 'projects', 'projects', 'projects', 'page.projects', "Les projets de Seyid Ahmedsalem Cheikh : objets connectés, applications iPhone et Android, microservices Spring Boot, Java, et applications développées en stage.", '', ''),
  ('/laboratoires/', 'labs', 'labs', 'labs', 'page.labs', "Trois laboratoires interactifs : Architecture Lab (IoT et microservices simulés), Code Playground et Data Lab (machine learning et BI).", '', S('home.js')),
  ('/laboratoires/architecture/', 'lab-arch', 'lab-arch', 'labs', 'page.labArch', "Architecture Lab : suivez une mesure ESP32 jusqu'au tableau de bord via MQTT et WebSocket, ou une requête HTTP à travers une architecture Spring Cloud.", '', S('simulations/iot-engine.js', 'simulations/microservices-engine.js', 'architecture-lab.js', 'lab-page.js')),
  ('/laboratoires/playground/', 'lab-play', 'lab-play', 'labs', 'page.labPlay', "Code Playground : ascenseur concurrent, algorithmes de tri, client REST et structures de données, en démonstrations contrôlées.", '', S('simulations/iot-engine.js', 'playground.js', 'lab-page.js')),
  ('/laboratoires/data/', 'lab-data', 'lab-data', 'labs', 'page.labData', "Data Lab : K-Means, KNN, régression linéaire, arbres de décision, matrice de confusion, Apriori et mini tableau de bord BI, calculés dans le navigateur.", '', S('datalab/core.js', 'lab-page.js')),
  ('/parcours/', 'journey', 'journey', 'journey', 'page.journey', "De Nouakchott à Rabat : licence à l'ISCAE, stages chez NIC.mr et Syskat, Master 2 à l'Université Mohammed V, avec une Terre 3D facultative.", '', S('journey.js')),
  ('/competences/', 'skills', 'skills', 'more', 'page.skills', "Compétences techniques de Seyid Ahmedsalem Cheikh, langues parlées et activité GitHub mise à jour automatiquement.", S('github-data.js'), S('scenes.js')),
  ('/etudes-techniques/', 'stories', 'stories', 'more', 'page.stories', "Comment je résous les problèmes : décisions techniques tirées du code de mes projets (MQTT, Feign, concurrence Java, temps réel, erreurs REST).", '', S('content-stories.js', 'stories.js')),
  ('/journal/', 'journal', 'journal', 'more', 'page.journal', "Journal de bord technique : articles sur Java, Spring Boot, IoT, microservices, data science et retours d'expérience.", '', S('journal.js')),
  ('/terminal/', 'terminal', 'terminal', 'more', 'page.terminal', "Explorez le portfolio de Seyid Ahmedsalem Cheikh en ligne de commande.", '', ''),
  ('/contact/', 'contact', 'contact', 'contact', 'page.contact', "Contacter Seyid Ahmedsalem Cheikh pour un stage PFE 2027, un projet ou une question.", '', S('contact.js')),
]
if FR['docs']:
    PAGES.append(('/documents/', 'documents', 'documents', 'more', 'page.docs', "CV et documents professionnels publics de Seyid Ahmedsalem Cheikh.", '', S('documents.js')))

def render(path, content, page, sec, tkey, desc, pre, post, *, title=None, robots='index, follow', ogtype='website', jsonld=None, css=''):
    title = title or (T.get(tkey, tkey) + ('' if page == 'home' else ' | Seyid Ahmedsalem Cheikh'))
    canonical = SITE + path
    ld = jsonld if jsonld is not None else (PERSON if page == 'home' else {"@context": "https://schema.org", "@type": "WebPage", "name": title, "url": canonical, "isPartOf": {"@type": "WebSite", "name": "Seyid Ahmedsalem Cheikh", "url": SITE + "/"}, "author": {"@type": "Person", "name": "Seyid Ahmedsalem Cheikh", "url": SITE + "/"}})
    rep = {'title': html.escape(title), 'desc': html.escape(desc), 'robots': robots, 'canonical': canonical, 'ogtype': ogtype,
           'jsonld': f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>', 'v': V, 'page': page, 'sec': sec, 'titlekey': tkey,
           'content': prefill(content), 'prescripts': pre, 'scripts': post, 'css': css, 'year': str(datetime.date.today().year)}
    out = re.sub(r'\{\{(\w+)\}\}', lambda m: rep[m.group(1)], SHELL_DES if path == '/' else SHELL_HOME if page == 'home' else SHELL_INSIDE if page == 'inside' else SHELL)
    rel = path.strip('/') + '/index.html' if path != '/' else 'index.html'
    if path.endswith('.html'): rel = path.strip('/')
    write(rel, prefill(out))
    return rel

# ---------- formulaire de contact : service d'envoi réglé dans _config/contact.json ----------
FORM_EP = ''
_cf = os.path.join(ROOT, '_config', 'contact.json')
if os.path.exists(_cf):
    FORM_EP = (json.load(open(_cf, encoding='utf-8')).get('endpoint') or '').strip()
    if FORM_EP and not (re.fullmatch(r'https://formspree\.io/f/[A-Za-z0-9]{6,12}', FORM_EP) or re.fullmatch(r'https://formsubmit\.co/ajax/[A-Za-z0-9]{20,64}', FORM_EP)
                        or ('--test-form' in sys.argv and FORM_EP.startswith('http://localhost:'))):
        sys.exit("_config/contact.json : adresse non reconnue. Attendu https://formspree.io/f/<identifiant> "
                 "ou https://formsubmit.co/ajax/<jeton aléatoire> (jamais l'adresse e-mail en clair).")
FORM_ATTR = f'data-endpoint="{html.escape(FORM_EP)}" action="{html.escape(FORM_EP)}" method="post"' if FORM_EP else 'data-endpoint=""'
# sans service : si le JavaScript ne se charge pas, le navigateur ouvre la messagerie (jamais les données dans l'adresse de la page)
if not FORM_EP:
    _to = re.search(r'data-mail href="(mail' + r'to:[^"]+)"', read('_src/pages/contact.html')).group(1)
    FORM_ATTR += f' action="{_to}" method="post" enctype="text/plain"'
FORM_TXT = {'{{formnote}}': '' if FORM_EP else '<p class="form-note" id="formNote" data-i18n="f.notActive"></p>',
            '{{formsend}}': 'f.send' if FORM_EP else 'f.sendMail',
            '{{formpriv}}': ('f.privacyFs' if 'formspree' in FORM_EP else 'f.privacySub' if 'formsubmit' in FORM_EP else 'f.privacySvc') if FORM_EP else 'f.privacy'}

# cartes des laboratoires écrites en HTML : les liens marchent même si le JavaScript échoue
E = lambda x: html.escape(x, quote=True)
LABCARDS = ''.join(f'<a class="pcard" href="{l["url"]}">{FR["art"][l["key"]]}<span class="pc-in"><h2 class="ptitle">{E(l["t"])}</h2><span class="pc-d">{E(T["lbs." + l["key"]])}</span>'
                   f'<span class="go">{E(T["labs.go"])} <i aria-hidden="true">→</i></span></span></a>' for l in FR['labs'])

built, sitemap = [], []
for path, frag, page, sec, tkey, desc, pre, post in PAGES:
    src = read(f'_src/pages/{frag}.html')
    for k, v in FORM_TXT.items(): src = src.replace(k, v)
    body = expand(src).replace('id="labcards"></div>', f'id="labcards">{LABCARDS}</div>').replace('novalidate data-endpoint=""', 'novalidate ' + FORM_ATTR)
    det = path == '/complet/'   # l'accueil détaillé : accessible, mais c'est « / » que les moteurs doivent montrer
    built.append(render(path, body, page, sec, tkey, desc, pre, post, robots='noindex, follow' if det else 'index, follow'))
    if not det: sitemap.append(path)
assert all('id="labcards"></div>' not in read(f'_src/pages/{f}.html').replace('id="labcards"></div>', 'X') for _, f, *_ in PAGES)

# fiches projets : une page par projet
CASE = read('_src/pages/case.html')
for p in FR['projects']:
    body = CASE.replace('{{slug}}', p['slug']).replace('{{t}}', html.escape(p['t'])).replace('{{d}}', html.escape(p['d'])).replace('{{tags}}', html.escape(', '.join(p['tags'])))
    ld = {"@context": "https://schema.org", "@type": "SoftwareSourceCode" if p['repo'] else "CreativeWork", "name": p['t'], "description": p['d'], "url": f"{SITE}/projets/{p['slug']}/",
          "author": {"@type": "Person", "name": "Seyid Ahmedsalem Cheikh", "url": SITE + "/"}, "keywords": ', '.join(p['tags'])}
    if p['repo']: ld["codeRepository"] = f"https://github.com/seyidmedsalem/{p['repo']}"
    built.append(render(f"/projets/{p['slug']}/", body, 'case', 'projects', 'proj:' + p['slug'], p['d'], S('media.js', 'gallery.js'), S('content-stories.js'),
                        title=f"{p['t']} | Projets de Seyid Ahmedsalem Cheikh", ogtype='article', jsonld=ld))
    sitemap.append(f"/projets/{p['slug']}/")

# articles du journal : on supprime d'abord les pages d'articles générées avant (sinon un brouillon
# produit par un aperçu --drafts resterait en ligne dans la version publique)
import shutil
_jd = P('journal')
if os.path.isdir(_jd):
    for _n in os.listdir(_jd):
        if os.path.isdir(os.path.join(_jd, _n)): shutil.rmtree(os.path.join(_jd, _n))
# articles du journal
ART = read('_src/pages/article.html')
for k, a in enumerate(articles):
    prev_a, next_a = (articles[k + 1] if k + 1 < len(articles) else None), (articles[k - 1] if k > 0 else None)
    toc = ''.join(f'<li class="l{lv}"><a href="#{sid}">{md_inline(tt)}</a></li>' for lv, sid, tt in a['toc'])
    nav = (f'<a class="btn alt" href="/journal/{prev_a["slug"]}/" rel="prev">← {html.escape(prev_a["title"])}</a>' if prev_a else '<span></span>') + \
          (f'<a class="btn alt" href="/journal/{next_a["slug"]}/" rel="next">{html.escape(next_a["title"])} →</a>' if next_a else '')
    rep = {'slug': a['slug'], 'title': html.escape(a['title']), 'desc': html.escape(a['desc']), 'date': a['date'], 'cat': html.escape(a['cat']), 'min': str(a['min']),
           'tags': ''.join(f'<li>#{html.escape(x)}</li>' for x in a['tags']), 'toc': toc, 'html': a['html'], 'nav': nav, 'lang': a['lang'],
           'draft': '<p class="draft-banner" role="note">Brouillon non publié : cet article attend la relecture et la validation de Seyid. Il n\'apparaît pas sur le site public.</p>' if a['draft'] else ''}
    body = re.sub(r'\{\{(\w+)\}\}', lambda m: rep[m.group(1)], ART)
    ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": a['title'], "description": a['desc'], "datePublished": a['date'], "inLanguage": a['lang'],
          "author": {"@type": "Person", "name": "Seyid Ahmedsalem Cheikh", "url": SITE + "/"}, "url": f"{SITE}/journal/{a['slug']}/"}
    built.append(render(f"/journal/{a['slug']}/", body, 'article', 'more', 'raw', a['desc'], '', S('journal.js'), title=f"{a['title']} | Journal de bord",
                        robots='noindex, nofollow' if a['draft'] else 'index, follow', ogtype='article', jsonld=ld))
    if not a['draft']: sitemap.append(f"/journal/{a['slug']}/")

# page 404 (GitHub Pages) : redirige les anciens liens connus, sinon propose la recherche
# ---------- /inside/ : page plein écran, autonome. Sa 3D n'est chargée que là, jamais par l'accueil ----------
_head = SHELL_HOME[:SHELL_HOME.index('</head>') + len('</head>\n')]
_head = _head.replace('/css/home.css', '/css/inside.css'); _head = re.sub(r'\n<link rel="stylesheet" href="/css/print[^\n]*', '', _head)
SHELL_INSIDE = _head + read('_src/pages/inside.html'); assert SHELL_INSIDE.count('/css/inside.css') == 1 and 'home.css' not in SHELL_INSIDE and SHELL_INSIDE.count('<main') == 1
INSIDE_JS = S('inside/moteur.js', 'inside/gravures.js', 'inside/extraits.js', 'inside/ecommerce.js', 'inside/projets.js', 'inside/app.js')
built.append(render('/inside/', '', 'inside', '', 'page.inside', "Et si vous pouviez entrer dans mes applications ? Suivez une commande depuis l'écran jusqu'à la base de données, dans une architecture en verre et en 3D.", '', INSIDE_JS, title='Inside My Code | Seyid Ahmedsalem Cheikh')); sitemap.append('/inside/')
built.append(render('/404.html', read('_src/pages/404.html'), '404', '', 'page.404', "Page introuvable.", '', '', robots='noindex'))

# ancienne page « univers 3D », retirée : les liens déjà partagés mènent à l'accueil
write('univers/index.html', '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Seyid Ahmedsalem Cheikh</title><meta name="robots" content="noindex"><link rel="canonical" href="' + SITE + '/"><meta http-equiv="refresh" content="0; url=/"></head><body><a href="/">Accueil</a></body></html>\n')

today = datetime.date.today().isoformat()
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
      ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{today}</lastmod>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}{u}{q}"/>' for l, q in (('fr', ''), ('en', '?lang=en'), ('ar', '?lang=ar'))) + '</url>\n' for u in sitemap) + '</urlset>\n')
print(f'{len(built)} pages générées ({len(articles)} articles{", brouillons inclus" if DRAFTS else ""}), {sum(len(v) for v in media.values())} visuels de projet.')
