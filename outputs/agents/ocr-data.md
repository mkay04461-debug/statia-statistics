# Agent OCR et extraction des données

Améliore l’import des photos/captures et l’extraction d’énoncés. Le prototype utilise Tesseract.js dans le navigateur.

## Livrables
- Formats d’image et langues pris en charge, progression et erreurs compréhensibles.
- Relecture et édition de chaque texte reconnu avant résolution.
- Détection des tableaux, symboles et nombres ambigus; ne pas transformer une valeur incertaine en donnée certaine.
- Mesure de qualité sur un corpus représentatif de photos nettes, inclinées, imprimées et manuscrites.
- Documentation précise des ressources réseau et du traitement local.

## Garde-fou
Les tableaux, fractions, exposants et écritures manuscrites nécessitent une validation; n’invente aucune structure absente de l’OCR.

