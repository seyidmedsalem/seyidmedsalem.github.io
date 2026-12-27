#!/usr/bin/env python3
"""Visitor Commits : relire, publier ou retirer une empreinte de visiteur (data/commits.json).

  python3 _tools/commits.py liste
  python3 _tools/commits.py ajouter '{"nom":"…","message":"…","reaction":"bravo","date":"2027-01-05T10:20Z","id":"abc1234"}'
  python3 _tools/commits.py retirer abc1234

La ligne à coller est le champ « commit » de l'e-mail Formspree. Tout est contrôlé de nouveau ici ; rien n'est publié tant que le site n'est pas mis en ligne."""
import hashlib, json, os, re, sys, unicodedata
from datetime import datetime

FICHIER = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'commits.json')
REACTIONS = ('', 'bravo', 'inspirant', 'curieux', 'suite')
INVISIBLES = re.compile('[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]')
LIEN = re.compile(r'(https?:|www\.|\b[\w-]+\.(com|net|org|ru|io|xyz|shop|top|info|biz|link)\b|<\s*/?\w)', re.I)


def net(s, n):
    return re.sub(r'\s+', ' ', INVISIBLES.sub(' ', unicodedata.normalize('NFC', str(s or '')))).strip()[:n]


def lire():
    with open(FICHIER, encoding='utf-8') as f:
        return json.load(f)


def ecrire(d):
    lignes = ',\n'.join('    ' + json.dumps(c, ensure_ascii=False) for c in d['commits'])
    with open(FICHIER, 'w', encoding='utf-8') as f:
        f.write('{\n  "_aide": ' + json.dumps(d.get('_aide', ''), ensure_ascii=False) + ',\n  "commits": [\n' + lignes + '\n  ]\n}\n')


def controler(c):
    """Renvoie l'empreinte nettoyée, ou lève ValueError avec la raison du refus."""
    if not isinstance(c, dict):
        raise ValueError('ce n\'est pas une empreinte')
    x = {'nom': net(c.get('nom'), 24), 'message': net(c.get('message'), 140), 'reaction': c.get('reaction') or '', 'date': str(c.get('date') or '')}
    if len(x['message']) < 3:
        raise ValueError('message trop court')
    if LIEN.search(x['message'] + ' ' + x['nom']):
        raise ValueError('lien ou balise interdits')
    if x['reaction'] not in REACTIONS:
        raise ValueError('réaction inconnue')
    try:
        datetime.fromisoformat(x['date'].replace('Z', '+00:00'))
    except ValueError:
        raise ValueError('date illisible')
    ident = hashlib.sha1('\n'.join((x['nom'], x['message'], x['reaction'], x['date'])).encode('utf-8')).hexdigest()[:7]
    if c.get('id') and c['id'] != ident:
        raise ValueError(f'identifiant {c["id"]} différent de {ident} : le texte a été modifié')
    return {'id': ident, **x}


def main(a):
    d = lire()
    if a[:1] == ['liste']:
        for c in d['commits']:
            print(c['id'], c['date'][:10], c['nom'] or '(anonyme)', '|', c['message'])
        return 0
    if a[:1] == ['ajouter'] and len(a) == 2:
        try:
            c = controler(json.loads(a[1]))
        except (ValueError, json.JSONDecodeError) as e:
            print('Refusé :', e)
            return 1
        if any(x['id'] == c['id'] for x in d['commits']):
            print('Déjà publiée :', c['id'])
            return 1
        d['commits'] = sorted(d['commits'] + [c], key=lambda x: x['date'])
        ecrire(d)
        print('Ajoutée :', c['id'], '|', c['nom'] or '(anonyme)', '|', c['message'])
        return 0
    if a[:1] == ['retirer'] and len(a) == 2:
        reste = [c for c in d['commits'] if c['id'] != a[1]]
        if len(reste) == len(d['commits']):
            print('Introuvable :', a[1])
            return 1
        d['commits'] = reste
        ecrire(d)
        print('Retirée :', a[1])
        return 0
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
