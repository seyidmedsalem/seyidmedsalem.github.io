#!/usr/bin/env python3
"""Génère les pages HTML du portfolio à partir de _src/.

Usage (depuis la racine du site) :
    python3 _tools/build.py

Une seule page : l'accueil (/), plus la page d'erreur (404.html).
Les anciennes pages (version détaillée, Inside My Code, projets, parcours, contact, laboratoires…) ont été retirées : leurs adresses mènent à la bonne partie de l'accueil (REDIR).

Ce qui est généré (fichiers à committer, GitHub Pages les sert tels quels) :
    index.html, */index.html, 404.html, sitemap.xml

Les dossiers commençant par « _ » ne sont pas publiés par GitHub Pages (traitement Jekyll par défaut).
Ne pas ajouter de fichier .nojekyll, sinon _src et _tools deviendraient publics.
"""
import json, os, re, subprocess, sys, html, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://seyidmedsalem.github.io'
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
process.stdout.write(JSON.stringify({fr: window.I18N.fr, projects: window.CONTENT.projects.map(p => ({slug: p.slug, id: p.id}))}));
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

# ---------- pages ----------
SHELL = read('_src/shell.html')
# le désert (js/desert.js), un menu plein écran, ses polices et son icône
SHELL_DES = SHELL.replace('{{menu}}', read('_src/partials/menu-desert.html')).replace('/css/site.css', '/css/traversee.css')
SHELL_DES = SHELL_DES.replace('family=Archivo:wdth,wght@125,400..600&family=Inter:wght@400;500;600;700&', 'family=Geist:wght@400..700&family=Geist+Mono:wght@400..500&family=Inter:wght@400..700&')
SHELL_DES = SHELL_DES.replace('/assets/brand/favicon.svg', '/assets/brand/favicon-accueil.svg').replace('/assets/brand/favicon-32.png', '/assets/brand/favicon-accueil-32.png')
SHELL_DES = SHELL_DES.replace('<canvas id="sky" aria-hidden="true"></canvas>\n', '<canvas id="sky" aria-hidden="true"></canvas>\n<canvas id="desert" aria-hidden="true"></canvas>\n').replace('<body data-page', '<body data-desert data-page')
# la scène du contact finit la page : pas de bas de page qui répète ses liens
SHELL_DES = re.sub(r'<footer class="foot">.*?</footer>\n*', '', SHELL_DES, flags=re.S)
assert SHELL_DES.count('<main') == 1 and SHELL_DES.count('id="desert"') == 1 and '<footer' not in SHELL_DES and SHELL_DES.count('Geist+Mono') == 2 and SHELL_DES.count('favicon-accueil') == 2 and SHELL_DES.count('/css/traversee.css') == 1 and SHELL_DES.count('<body data-desert') == 1
PERSON = {"@context": "https://schema.org", "@type": "ProfilePage", "url": SITE + "/", "inLanguage": ["fr", "en"],
  "mainEntity": {"@type": "Person", "name": "Seyid Ahmedsalem Cheikh", "jobTitle": "Développeur Full-Stack",
    "description": "Étudiant en Master 2 Ingénierie du Développement Logiciel et Décisionnel à l'Université Mohammed V de Rabat, en recherche d'un stage de fin d'études (PFE) en 2027.",
    "url": SITE + "/", "image": SITE + "/assets/brand/og.png", "email": "mailto:seyidahmedsalem@gmail.com",
    "address": {"@type": "PostalAddress", "addressLocality": "Rabat", "addressCountry": "MA"}, "nationality": {"@type": "Country", "name": "Mauritanie"},
    "sameAs": ["https://github.com/seyidmedsalem", "https://www.linkedin.com/in/seyid-cheikh/"],
    "alumniOf": [{"@type": "CollegeOrUniversity", "name": "Université Mohammed V de Rabat"}, {"@type": "CollegeOrUniversity", "name": "ISCAE"}],
    "knowsLanguage": ["ar", "fr", "en"],
    "knowsAbout": ["Java", "Spring Boot", "Spring Cloud", "Microservices", "Node.js", "React", "Python", "Django", "PHP", "Laravel", "Swift", "Docker", "Machine Learning", "Business Intelligence", "IoT", "ESP32", "MQTT"]}}
S = lambda *names: '\n'.join(f'<script src="/js/{n}?v={V}" defer></script>' for n in names)

def expand(s):
    """{{part:x}} : fragment partagé."""
    s = re.sub(r'\{\{part:(\w+)\}\}', lambda m: read(f'_src/partials/{m.group(1)}.html'), s)
    return s

# ---------- une seule feuille de style publiée par page, dans l'ordre de la cascade ----------
def css_min(s):
    s = re.sub(r'/\*.*?\*/', '', s, flags=re.S)
    return '\n'.join(l.strip() for l in s.split('\n') if l.strip())
BASE = ('tokens', 'global', 'sections', 'v3', 'mobile', 'themes', 'design', 'apple', 'art', 'system', 'signal')
def sheet(name, parts):
    write(f'css/{name}.css', '/* Généré par _tools/build.py à partir des autres feuilles de css/. Ne pas modifier ici. */\n' + '\n'.join(css_min(read(f'css/{n}.css')) for n in parts) + '\n')
# noir, blanc, bleu : css/accueil.css est la base commune
sheet('traversee', BASE + ('accueil', 'seyid', 'desert', 'macos'))

PAGES = [
  # chemin, fragment, page, section (menu), clé du titre, description, scripts avant le noyau, scripts après
  ('/', 'home', 'home', 'home', 'meta.title', "Seyid Ahmedsalem Cheikh, développeur Full-Stack, étudiant en Master 2 à l'Université Mohammed V de Rabat. Applications web et mobiles, API et architectures distribuées. Recherche un stage PFE en 2027.", '', S('volume.js', 'accueil.js', 'commandes.js', 'verre.js', 'contact.js', 'details.js', 'pages.js', 'appareils.js', 'desert.js')),
]

def render(path, content, page, sec, tkey, desc, pre, post, *, title=None, robots='index, follow', ogtype='website', jsonld=None, css=''):
    title = title or (T.get(tkey, tkey) + ('' if page == 'home' else ' | Seyid Ahmedsalem Cheikh'))
    canonical = SITE + path
    ld = jsonld if jsonld is not None else (PERSON if page == 'home' else {"@context": "https://schema.org", "@type": "WebPage", "name": title, "url": canonical, "isPartOf": {"@type": "WebSite", "name": "Seyid Ahmedsalem Cheikh", "url": SITE + "/"}, "author": {"@type": "Person", "name": "Seyid Ahmedsalem Cheikh", "url": SITE + "/"}})
    rep = {'title': html.escape(title), 'desc': html.escape(desc), 'robots': robots, 'canonical': canonical, 'ogtype': ogtype,
           'jsonld': f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>', 'v': V, 'page': page, 'sec': sec, 'titlekey': tkey,
           'content': prefill(content), 'prescripts': pre, 'scripts': post, 'css': css, 'year': str(datetime.date.today().year)}
    out = re.sub(r'\{\{(\w+)\}\}', lambda m: rep[m.group(1)], SHELL_DES)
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
    _to = re.search(r'data-mail href="(mail' + r'to:[^"]+)"', read('_src/pages/home.html')).group(1)
    FORM_ATTR += f' action="{_to}" method="post" enctype="text/plain"'
FORM_TXT = {'{{formnote}}': '' if FORM_EP else '<p class="form-note" id="formNote" data-i18n="f.notActive"></p>',
            '{{formsend}}': 'f.send' if FORM_EP else 'f.sendMail',
            '{{formpriv}}': ('f.privacyFs' if 'formspree' in FORM_EP else 'f.privacySub' if 'formsubmit' in FORM_EP else 'f.privacySvc') if FORM_EP else 'f.privacy'}

built, sitemap = [], []
for path, frag, page, sec, tkey, desc, pre, post in PAGES:
    src = read(f'_src/pages/{frag}.html')
    for k, v in FORM_TXT.items(): src = src.replace(k, v)
    body = expand(src).replace('novalidate data-endpoint=""', 'novalidate ' + FORM_ATTR)
    built.append(render(path, body, page, sec, tkey, desc, pre, post, robots='index, follow'))
    sitemap.append(path)
# page d'erreur : autonome (style et textes dedans), GitHub Pages la montre pour toute adresse inconnue
write('404.html', read('_src/pages/404.html')); built.append('404.html')

# ---------- anciennes adresses : chacune mène à la bonne partie de l'accueil, dans la langue demandée ----------
REDIR = {'complet': '', 'inside': '', 'univers': '', 'projets': '#projets', 'parcours': '#parcours', 'competences': '#competences', 'contact': '#contact', 'documents': '#contact', 'explorer': '', 'journal': '', 'etudes-techniques': '#projets',
         'terminal': '#terminal', 'laboratoires': '#terminal', 'laboratoires/architecture': '#terminal', 'laboratoires/playground': '#terminal', 'laboratoires/data': '#terminal'}
# un projet présent dans le Mac et l'iPhone s'y ouvre (js/appareils.js) ; un stage mène au parcours
REDIR.update({f"projets/{p['slug']}": {'gestion-pharmacie-syskat': '#parcours', 'nic-mr': '#parcours', 'dari': '#projets'}.get(p['slug'], f"#projet/{p['slug']}") for p in FR['projects']})
for old, vers in REDIR.items():
    write(f'{old}/index.html', f'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Seyid Ahmedsalem Cheikh</title><link rel="canonical" href="{SITE}/">'
          f'<script>location.replace("/"+(/[?&]lang=(en)\\b/.test(location.search)?"?lang="+RegExp.$1:"")+{json.dumps(vers) if vers else "location.hash"})</script>'
          f'<meta http-equiv="refresh" content="0; url=/{vers}"></head><body><a href="/{vers}">Seyid Ahmedsalem Cheikh</a></body></html>\n')

today = datetime.date.today().isoformat()
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
      ''.join(f'  <url><loc>{SITE}{u}</loc><lastmod>{today}</lastmod>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}{u}{q}"/>' for l, q in (('fr', ''), ('en', '?lang=en'))) + '</url>\n' for u in sitemap) + '</urlset>\n')
print(f'{len(built)} pages générées, {len(REDIR)} anciennes adresses redirigées.')
