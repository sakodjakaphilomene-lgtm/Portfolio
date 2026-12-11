"""Met à jour la veille automatique du portfolio.

Lit des flux RSS (une liste par catégorie), garde les articles les plus récents
et écrit veille/flux.json et veille/flux.js (ce dernier permet d'afficher la
veille même quand le site est ouvert depuis une clé USB, sans serveur).

Lancé chaque matin par GitHub Actions (.github/workflows/veille.yml).
On peut aussi le lancer à la main : python scripts/veille.py
"""
import json
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

CATEGORIES = {
    "ia": {
        "titre": "Intelligence artificielle et développement",
        "flux": [
            "https://news.google.com/rss/search?q=%22intelligence+artificielle%22+d%C3%A9veloppeurs+code&hl=fr&gl=FR&ceid=FR:fr",
            "https://news.google.com/rss/search?q=%22agents+IA%22+d%C3%A9veloppement+logiciel&hl=fr&gl=FR&ceid=FR:fr",
        ],
    },
    "cyber": {
        "titre": "Cybersécurité des applications web",
        "flux": [
            "https://www.cert.ssi.gouv.fr/feed/",
            "https://news.google.com/rss/search?q=faille+s%C3%A9curit%C3%A9+application+web+OR+OWASP&hl=fr&gl=FR&ceid=FR:fr",
        ],
    },
}
PAR_CATEGORIE = 8
DOSSIER = Path(__file__).resolve().parent.parent / "veille"


def lire_flux(url):
    req = urllib.request.Request(url, headers={"User-Agent": "portfolio-veille/1.0"})
    with urllib.request.urlopen(req, timeout=20) as r:
        racine = ET.fromstring(r.read())
    canal = racine.findtext("channel/title") or url
    articles = []
    for item in racine.iter("item"):
        titre = (item.findtext("title") or "").strip()
        lien = (item.findtext("link") or "").strip()
        source = item.findtext("source") or canal
        date = item.findtext("pubDate")
        try:
            iso = parsedate_to_datetime(date).astimezone(timezone.utc).isoformat()
        except Exception:
            iso = None
        if titre and lien:
            articles.append({"titre": titre, "lien": lien, "source": source.strip(), "date": iso})
    return articles


def main():
    resultat = {"mis_a_jour": datetime.now(timezone.utc).isoformat(), "categories": {}}
    for cle, cat in CATEGORIES.items():
        tous, vus = [], set()
        for url in cat["flux"]:
            try:
                for a in lire_flux(url):
                    if a["lien"] not in vus:
                        vus.add(a["lien"])
                        tous.append(a)
            except Exception as e:  # un flux en panne ne bloque pas les autres
                print(f"Flux ignoré ({url}) : {e}")
        tous.sort(key=lambda a: a["date"] or "", reverse=True)
        resultat["categories"][cle] = {"titre": cat["titre"], "articles": tous[:PAR_CATEGORIE]}

    if not any(c["articles"] for c in resultat["categories"].values()):
        print("Aucun article récupéré : on garde l'ancienne version.")
        return
    DOSSIER.mkdir(exist_ok=True)
    texte = json.dumps(resultat, ensure_ascii=False, indent=2)
    (DOSSIER / "flux.json").write_text(texte + "\n", encoding="utf-8")
    (DOSSIER / "flux.js").write_text("window.VEILLE_FLUX = " + texte + ";\n", encoding="utf-8")
    print("Veille mise à jour.")


if __name__ == "__main__":
    main()
