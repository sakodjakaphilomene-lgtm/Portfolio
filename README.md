# Portfolio — Djaka Sako · BTS SIO option SLAM

Mon portfolio de compétences pour le BTS SIO (épreuve E5) et pour les recruteurs.

**En ligne : [sakodjakaphilomene-lgtm.github.io/Portfolio](https://sakodjakaphilomene-lgtm.github.io/Portfolio/)**

## Pages
| Page | Contenu |
|---|---|
| `index.html` | Accueil : présentation, compétences, expérience, diplômes, projets phares, contact |
| `bts-sio.html` | Le BTS SIO, ses blocs et épreuves, pourquoi l'option SLAM, projet professionnel |
| `projets.html` | Tous les projets ; une fiche détaillée par projet dans `projets/` |
| `veille.html` | Veille technologique : 2 catégories, 2 articles commentés chacune, fil RSS automatique |
| `tableau-synthese.html` | Correspondance réalisations ↔ compétences des blocs 1, 2 et 3 |
| `rss.xml` | Mon flux RSS de veille |
| `documents/` | Tableau de synthèse officiel (.xlsx) |

## Veille automatique
Chaque matin, GitHub Actions (`.github/workflows/veille.yml`) lance `scripts/veille.py`, qui lit des flux RSS et met à jour `veille/`. Pour la lancer à la main : onglet **Actions** → **Veille automatique** → **Run workflow**.

## Technologies
HTML5, CSS3, JavaScript, sans framework : le site s'ouvre aussi depuis une clé USB, sans connexion (copie de secours pour l'épreuve). Python et GitHub Actions pour la veille. Hébergement GitHub Pages.

## Lancer le projet
Ouvrir `index.html` dans un navigateur.

---

© 2026 DJAKA
