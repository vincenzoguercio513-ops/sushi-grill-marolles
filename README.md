# Sushi Grill, Marolles-en-Brie

Site vitrine statique (HTML, CSS, JS sans dépendance) du restaurant Sushi Grill : buffet asiatique à volonté à la carte.

- `index.html` : accueil, formules du buffet, cuisine, horaires et accès
- `carte.html` : la carte complète, illustrée, avec recherche et navigation par catégorie
- `js/menu-data.js` : les plats et les prix (à modifier ici pour mettre la carte à jour)
- `tools/build_carte.py` : écrit la carte dans `carte.html` à partir de `js/menu-data.js`, pour qu'elle soit lisible sans JavaScript (Google, robots des IA). À relancer après chaque modification : `python tools/build_carte.py`
- `robots.txt`, `sitemap.xml`, `llms.txt` : fichiers pour les moteurs de recherche et les IA
- `404.html` : page affichée pour une adresse inexistante

Hébergement : Render, *Static Site* (plan gratuit), publication du dossier racine, sans commande de build.

Polices : Fredoka (titres) et DM Sans (texte), sous-ensemble latin, plus Noto Serif JP réduite au caractère 寿 du logo (licence SIL Open Font License 1.1). Elles sont hébergées dans `fonts/` : aucune requête vers Google.
