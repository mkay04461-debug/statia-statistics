# Déploiement public de Statia

Le site est un site statique : aucun serveur, compte utilisateur, mot de passe d’application ou secret de calcul n’est requis. Le flux GitHub Pages est préparé dans `.github/workflows/pages.yml` à la racine du dépôt. À chaque mise à jour de `main`, GitHub publie les trois fichiers du site; les fiches d’agents et la documentation de développement ne sont pas incluses dans le site public.

## Étapes après connexion du dépôt

1. Créer ou choisir un dépôt GitHub pour Statia et y envoyer ce dossier.
2. Dans **Settings → Pages**, choisir **GitHub Actions** comme source de publication.
3. Fusionner ou pousser la branche `main`; suivre le résultat dans **Actions**.
4. Ouvrir l’adresse de site affichée par le déploiement et vérifier l’import, la saisie manuelle et la lecture OCR.

La première publication ne peut pas être déclenchée avant que le dépôt distant existe et que l’intégration GitHub soit autorisée. N’envoyez pas de mot de passe dans une conversation : connectez GitHub dans l’interface prévue ou utilisez une autorisation à durée limitée avec les droits minimums nécessaires.

Le moteur OCR et les polices sont chargés depuis des CDN publics. L’image choisie est traitée dans le navigateur; l’accès réseau sert à charger le moteur et le modèle OCR. Pour une version sans dépendance externe, il faudra héberger ces ressources localement et maintenir leurs mises à jour.

