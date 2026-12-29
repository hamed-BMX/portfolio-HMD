# Portfolio BTS SIO SISR de Hamed

[Ouvrir le portfolio](https://hamed-bmx.github.io/portfolio-HMD/bts-sio/) · [Voir le schéma](https://hamed-bmx.github.io/portfolio-HMD/bts-sio/#infra)

## Ouvrir le site

Après avoir extrait le ZIP, ouvre `index.html` dans un navigateur récent. Garde les dossiers à côté du fichier. Les documents, les illustrations et Bootstrap sont locaux. Les polices Google utilisent une connexion quand elle est disponible.

Chaque rubrique possède son fichier HTML dans `pages/`. Ces fragments sont assemblés dans une seule page afin de conserver le défilement, le mode projection et les liens comme `#infra`. Le fichier `index.html` contient des commentaires qui indiquent la source de chaque rubrique.

## Trouver le bon fichier

| Modification | Fichiers à ouvrir |
| --- | --- |
| Présentation et liens de l’accueil | [pages/accueil.html](pages/accueil.html) et [pages/navigation.html](pages/navigation.html) |
| Formation, compétences et stages | [pages/formation.html](pages/formation.html), [pages/competences.html](pages/competences.html) et [pages/experiences.html](pages/experiences.html) |
| Situations professionnelles et veille | [pages/situations.html](pages/situations.html) et [pages/veille.html](pages/veille.html) |
| Cartes des certifications et fenêtre de détail | [pages/certifications.html](pages/certifications.html) et [pages/detail-certifications.html](pages/detail-certifications.html) |
| Liste des VM, zones et adresses IP initiales | [js/inventaire.js](js/inventaire.js) |
| Dessin et comportement du réseau | [pages/infrastructure.html](pages/infrastructure.html), [js/infrastructure.js](js/infrastructure.js) et [css/infrastructure.css](css/infrastructure.css) |
| Contenu des ateliers | [js/ateliers.js](js/ateliers.js) |
| Réponses du chatbot | [js/assistant.js](js/assistant.js) |
| Couleurs, mise en page et animations | [css/](css/) et [js/animations.js](js/animations.js) |
| CV, certificats, grille Excel et images | [documents/](documents/) et [images/](images/) |

## Enregistrer une modification

1. Modifie le fichier source de la rubrique. Pour une adresse IP, cherche le nom de la VM dans `js/inventaire.js`. Les valeurs déjà enregistrées par le navigateur peuvent prendre le dessus. Utilise une fenêtre privée pour vérifier les valeurs initiales.
2. Ouvre un terminal dans le dossier contenant ce guide. Avec Node.js 18 ou plus récent, lance la commande suivante. Aucune installation de paquet npm n’est nécessaire.

   ```sh
   node construire.mjs
   ```

3. Recharge `index.html`. Vérifie les liens et la rubrique modifiée. Publie les sources modifiées avec les deux fichiers générés, `index.html` et `export/modele.js`, dans le dossier `bts-sio/` du dépôt.

Le script remplace ces deux fichiers à chaque exécution. Pour ajouter une nouvelle rubrique, crée son fichier dans `pages/`, puis ajoute son nom dans la liste `pages` de [construire.mjs](construire.mjs).

## Exporter une copie personnelle

Le bouton de téléchargement du schéma charge le modèle compressé uniquement au moment de l’export. [js/export.js](js/export.js) y ajoute les IP et les captures choisies dans le navigateur. Le fichier HTML téléchargé est autonome. Ces données personnelles restent locales. Vérifie leur contenu avant de partager une copie.

La feuille [Bootstrap 5.3.8](vendor/bootstrap.min.css) contient les modules de grille, de cartes et de mise en page avec leur licence MIT. Les styles propres au portfolio se trouvent dans `css/`.
