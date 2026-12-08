TARTIL AI — VERSION 1
=====================

Contenu
-------
- index.html : structure de l'application
- style.css : design responsive
- app.js : choix du verset, microphone, niveau sonore et enregistrement
- manifest.webmanifest : paramètres d'installation comme application web
- service-worker.js : cache de base pour un usage hors ligne après le premier chargement

IMPORTANT
---------
Cette version ne reconnaît pas encore les phonèmes et ne corrige pas le tajwid.
Le niveau sonore n'est pas une mesure de justesse de récitation.
Le texte affiché est la sourate Al-Fatiha en arabe ; fais vérifier toute édition coranique
par une source de référence avant une diffusion publique.

UTILISATION SUR IPHONE
---------------------
1. Héberge les fichiers sur un site HTTPS (l'accès au microphone exige un contexte sécurisé).
2. Ouvre l'adresse du site dans Safari.
3. Appuie sur « Activer le micro » et autorise Safari à utiliser le microphone.
4. Pour ajouter un raccourci : bouton Partager de Safari > Sur l'écran d'accueil.

Le microphone peut ne pas fonctionner si tu ouvres simplement index.html depuis l'application
Fichiers. Utilise une adresse HTTPS.

ÉTAPE SUIVANTE
--------------
Intégrer le SDK TajweedFormer Web, vérifier la compatibilité avec Safari iOS et construire
un moteur qui compare les phonèmes reconnus au texte de référence. Il faudra calibrer
les alertes avec des enseignants qualifiés. Ne pas présenter les résultats automatiques
comme un jugement religieux définitif.
