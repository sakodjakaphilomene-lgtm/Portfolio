"""Met à jour la veille automatique du portfolio.

Lit des flux RSS (une liste par catégorie), garde les articles les plus récents
et écrit veille/flux.json et veille/flux.js (ce dernier permet d'afficher la
veille même quand le site est ouvert depuis une clé USB, sans serveur).

Ne garde que les articles publiés dans les dernières 24 heures.
Lancé toutes les 3 heures par GitHub Actions (.github/workflows/veille.yml).
On peut aussi le lancer à la main : python scripts/veille.py
"""
import json
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

# Sources directes : chaque lien mène à l'article sur le site d'origine.
# "mots" (facultatif) : on ne garde que les articles dont le titre contient l'un de ces mots.
MOTS_CYBER = ["sécurité", "securite", "cyber", "faille", "vulnérab", "attaque", "ransomware",
              "rançongiciel", "phishing", "hameçonnage", "cve", "mfa", "piratage", "fuite", "owasp", "anssi"]
CATEGORIES = {
    "ia": {
        "titre": "Intelligence artificielle et développement",
        "flux": [
            {"url": "https://www.lemondeinformatique.fr/flux-rss/thematique/intelligence-artificielle/rss.xml"},
            {"url": "https://www.actuia.com/feed/"},
        ],
    },
    "cyber": {
        "titre": "Cybersécurité des applications web",
        "flux": [
            {"url": "https://www.lemondeinformatique.fr/flux-rss/thematique/securite/rss.xml"},
            {"url": "https://www.it-connect.fr/feed/", "mots": MOTS_CYBER},
        ],
    },
}
PAR_CATEGORIE = 10
FRAICHEUR = timedelta(hours=24)  # on ne garde que les articles des dernières 24 heures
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
    maintenant = datetime.now(timezone.utc)
    limite = (maintenant - FRAICHEUR).isoformat()
    resultat = {"mis_a_jour": maintenant.isoformat(), "categories": {}}
    flux_lus = 0
    for cle, cat in CATEGORIES.items():
        tous, vus = [], set()
        for source in cat["flux"]:
            url = source["url"]
            try:
                articles = lire_flux(url)
                flux_lus += 1
                for a in articles:
                    if not a["date"] or a["date"] < limite:
                        continue  # pas de date ou trop ancien : on l'ignore
                    mots = source.get("mots")
                    if mots and not any(m in a["titre"].lower() for m in mots):
                        continue  # hors sujet
                    if a["lien"] not in vus:
                        vus.add(a["lien"])
                        tous.append(a)
            except Exception as e:  # un flux en panne ne bloque pas les autres
                print(f"Flux ignoré ({url}) : {e}")
        tous.sort(key=lambda a: a["date"] or "", reverse=True)
        resultat["categories"][cle] = {"titre": cat["titre"], "articles": tous[:PAR_CATEGORIE]}

    if flux_lus == 0:
        print("Aucun flux n'a répondu : on garde l'ancienne version.")
        return
    DOSSIER.mkdir(exist_ok=True)
    texte = json.dumps(resultat, ensure_ascii=False, indent=2)
    (DOSSIER / "flux.json").write_text(texte + "\n", encoding="utf-8")
    (DOSSIER / "flux.js").write_text("window.VEILLE_FLUX = " + texte + ";\n", encoding="utf-8")
    print("Veille mise à jour.")


if __name__ == "__main__":
    main()
