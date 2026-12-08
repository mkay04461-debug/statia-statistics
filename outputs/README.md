# Statia

Statia est un prototype web statique en français qui lit une photo ou une capture d’écran, laisse l’utilisateur corriger le texte reconnu, puis explique les calculs pour quelques familles statistiques courantes.

## Lancer en local

Depuis ce dossier, ouvrez un terminal et lancez un serveur HTTP local :

```powershell
python -m http.server 8000
```

Ouvrez ensuite <http://localhost:8000>. L’ouverture directe de `index.html` fonctionne pour la saisie manuelle. Pour l’OCR, il faut une connexion Internet afin de charger Tesseract.js et ses modèles. Le texte et l’image sont traités dans le navigateur; cette version ne contient pas de serveur applicatif.

## Résolveurs inclus

- Statistiques descriptives sur une série numérique : moyenne, médiane, mode, quartiles, étendue, variance et écart-type.
- Score z lorsque la valeur, la moyenne et l’écart-type sont fournis.
- Intervalles de confiance normaux pour une proportion ou une moyenne lorsque les paramètres requis sont présents.
- Probabilité binomiale pour P(X = k) lorsque n, k et p sont explicites.

Chaque réponse affiche la formule, les valeurs reconnues, les étapes de calcul et les hypothèses utiles. Les demandes incomplètes ou non reconnues signalent les données attendues au lieu de les inventer. Cette première version ne prend pas en charge toutes les branches des statistiques, les tableaux complexes, les formules manuscrites, les tests t ou les modèles avancés.

## Déploiement

Le dossier peut être publié comme site statique : aucune étape de compilation n’est requise. Le workflow GitHub Pages est déjà préparé à la racine du projet et publie uniquement les fichiers nécessaires. Consultez [`DEPLOYMENT.md`](DEPLOYMENT.md) pour les étapes de connexion. `netlify.toml` reste disponible comme configuration alternative. L’application ne requiert ni clé secrète ni base de données.

## Agents du projet

Les fiches dans [`agents/`](agents/) définissent les rôles à utiliser pour poursuivre le produit : superviseur, produit/UX, OCR, méthodes statistiques, assurance qualité et déploiement. Chaque rôle a un mandat et des critères de passage pour que les contributions puissent être relues avant intégration.

