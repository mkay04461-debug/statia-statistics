# Statia

Statia est une application pédagogique francophone qui lit un énoncé statistique depuis une photo, laisse corriger le texte reconnu et explique les calculs.

## Démarrer

Ouvrir `outputs/index.html` via un serveur statique, par exemple `python -m http.server 8000`, puis visiter `http://localhost:8000/outputs/`. L’OCR charge Tesseract.js depuis un CDN et nécessite une connexion Internet.

## Couverture actuelle

Statistiques descriptives, score z, intervalles de confiance normaux avec les paramètres requis, et probabilités binomiales P(X = k). Le texte OCR reste modifiable. Les exercices incomplets ou hors périmètre indiquent les informations manquantes.

## Déploiement

Le workflow `.github/workflows/pages.yml` publie l’application avec GitHub Pages sur chaque mise à jour de `main`. Les agents et leurs consignes sont décrits dans `outputs/agents/`. Les images de l’utilisateur sont traitées dans son navigateur; aucune API ni base de données n’est utilisée.