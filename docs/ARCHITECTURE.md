# Architecture

Ce document explique comment le logiciel est construit, pour pouvoir le comprendre et le
faire évoluer. Le plan détaillé et les raisons des choix sont dans le document de projet
« Logiciel de montage : solution et plan ».

## Organisation du dossier

| Dossier ou fichier | Contenu |
| --- | --- |
| `Windows/`, `Mac/`, `Linux/` | Lanceurs (installer, démarrer, mettre à jour), un dossier par système. Ils ne contiennent aucune logique : ils appellent les scripts de `code/installation/` |
| `Notice.html` | Notice d'utilisation ; son style vient de `code/interface/style.css` |
| `code/` | Tout le code source, `package.json`, les tests ; c'est le dossier de travail de `npm` |
| `docs/` | Documentation |
| `docker/` | Installation facultative avec Docker |
| `.env` | Réglages de l'utilisateur (créé à l'installation, jamais suivi par Git) |

Dans la suite, les chemins de code (`serveur/…`, `remotion/…`, `interface/…`) sont relatifs à `code/`.

## Vue d'ensemble

```
 Ton navigateur ──── http://localhost:3000 ────┐
                                               ▼
 Claude (MCP) ───── http://localhost:3000/mcp ─► Serveur Node (fenêtre du logiciel)
                                               │  ├─ serveur/      Express : API, médias, MCP, exports
                                               │  ├─ build/editeur Éditeur visuel (React, construit par esbuild)
                                               │  ├─ build/moteur  Moteur Remotion préparé
                                               │  ├─ navigateur sans écran (calcul des images)
                                               │  └─ FFmpeg        assemblage MP4 (NVENC, VideoToolbox ou x264)
                                               │
                                               └─► MONTAGE_DOSSIER = ton dossier Documents/Montage
```

Tout tourne dans un seul programme Node, sur l'ordinateur (ou dans un conteneur avec
l'installation Docker facultative). Rien ne part sur internet.

## Le chemin d'un export

1. L'interface (ou Claude via le MCP) demande un export : `POST /api/projets/:id/export`
   ou l'outil `exporter_projet` (la vidéo de test : `POST /api/export/test`).
2. `serveur/export.ts` demande au moteur Remotion de calculer chaque image (JPEG) dans un
   dossier temporaire. Remotion ouvre la composition dans un navigateur sans écran et
   photographie chaque image.
3. `serveur/encodage.ts` assemble les images en MP4 avec FFmpeg : NVENC si la carte graphique
   le permet, sinon x264. La musique du projet est ajoutée à ce moment (début dans le fichier,
   volume, fondus, silence ajouté si elle est trop courte) ; sans musique, une piste
   silencieuse est ajoutée, car les réseaux sociaux préfèrent une vidéo avec du son.
4. Le fichier arrive dans le dossier des exports (`exports/` à la racine du logiciel, voir `serveur/dossiers.ts`) ; l'interface suit la progression par `GET /api/export/:id`.

## Les fichiers du serveur

| Fichier | Rôle |
| --- | --- |
| `serveur/index.ts` | Point d'entrée : crée les dossiers, sert l'interface, déclare les routes, branche le MCP |
| `serveur/encodage.ts` | Détection de l'encodeur (essai réel de NVENC) et arguments FFmpeg |
| `serveur/export.ts` | Exports en arrière-plan avec suivi de progression |
| `serveur/medias.ts` | Bibliothèque de médias : nettoyage des noms, rangement par type, pas d'écrasement |
| `serveur/projets.ts` | Projets : un fichier JSON par projet, toujours vérifié avant écriture, sauvegardes |
| `serveur/videos-effets.ts` | Vidéos d'aperçu des effets : calcul à la demande, cache, empreinte du moteur |
| `serveur/mcp.ts` | Outils MCP ; ils appellent les mêmes fonctions que l'interface |

## L'éditeur visuel

L'éditeur (`interface/editeur.html`) est une application React écrite en TypeScript dans
`interface/editeur/`, regroupée en un seul fichier `build/editeur/editeur.js` par esbuild
(`npm run editeur`, compris dans `npm run preparer`). Il réutilise directement le code du
moteur : le **lecteur de Remotion** (`@remotion/player`) joue la composition `Projet`, donc
l'aperçu est exactement ce qui sera exporté.

| Fichier | Rôle |
| --- | --- |
| `interface/editeur.html`, `interface/style.css` | Page de l'éditeur ; tout le style des pages est dans `style.css` |
| `interface/editeur/main.tsx`, `App.tsx` | Point d'entrée ; liste des projets ou éditeur selon `?projet=` dans l'adresse |
| `interface/editeur/api.ts` | Appels au serveur (mêmes routes que la page d'accueil) |
| `interface/editeur/logique/` | **Logique pure, testée** : historique (annuler/rétablir), temps de la timeline (aimantation), modifications du projet, ajustements par format, formulaires générés depuis les schémas, choix des effets |
| `interface/editeur/crochets/` | Crochets React (« hooks ») : historique du projet ouvert, enregistrement automatique, export, raccourcis clavier, suivi des changements faits ailleurs (`suiviServeur.ts`) |
| `composants/Editeur.tsx` | Assemble les panneaux et relie leurs actions au projet |
| `composants/BarreOutils.tsx` | Barre du haut : annuler, rétablir, état de l'enregistrement, visionner, export |
| `composants/Apercu.tsx` | Lecteur Remotion et poignée de déplacement |
| `composants/Visionneuse.tsx`, `logique/visionnage.ts` | Visionnage en plein écran, avec son lecteur à lui, en boucle ; un saut dans la barre ne coupe pas la lecture |
| `composants/Timeline.tsx`, `glisser.ts` | Pistes, glissements, redimensionnement, tête de lecture ; dépôt depuis la bibliothèque |
| `composants/ProprietesElement.tsx`, `ProprietesProjet.tsx` | Panneau de droite (élément sélectionné, ou projet) |
| `composants/ChoixEffets.tsx` | Apparition, disparition, mouvements et filtres d'un élément |
| `composants/Champs.tsx`, `ChampCouleur.tsx`, `ChampMorceaux.tsx`, `Section.tsx` | Formulaires fabriqués à partir des schémas zod (JSON Schema) |
| `composants/Bibliotheque.tsx`, `BibliothequeMedias.tsx`, `BibliothequeEffets.tsx` | Bibliothèque : texte, médias (import), effets (vidéo au survol) |
| `composants/VideoEffet.tsx` | Vidéo d'aperçu d'un effet |
| `composants/ListeProjets.tsx` | Liste et création des projets |

Principes :
- **Mise à jour en direct** : `serveur/annonces.ts` annonce chaque enregistrement de projet et
  chaque import de média ; le navigateur les reçoit par `GET /api/evenements` (flux
  « server-sent events »). Chaque onglet joint un identifiant (`AUTEUR`, dans `api.ts`) à ses
  enregistrements et ne recharge que les changements venus d'ailleurs (MCP, autre fenêtre) :
  la nouvelle version devient une étape d'annulation.
- Le projet n'est **jamais modifié sur place** : chaque changement fabrique un nouveau projet
  (`logique/projet.ts`), ce qui rend l'annulation simple. Un glissement ne crée qu'une étape.
- Les formulaires sont **générés** depuis les schémas (`schemaElementTexte`, réglages de
  chaque effet…) : un nouvel effet ou un nouveau réglage apparaît dans l'éditeur sans rien y
  coder. Les champs `couleur`, `police` et `fichier` ont des sélecteurs dédiés.
- Enregistrement automatique par `PUT /api/projets/:id?auto=1` : même vérification et même
  écriture que le MCP (`serveur/projets.ts`), avec une sauvegarde au plus toutes les 2 minutes.
- Les ajustements par format (`parFormat`) sont respectés : changer un champ déjà ajusté pour le
  format affiché modifie l'ajustement ; la case « Modifier seulement en format … » en crée un.
- Chaque effet a une **vidéo d'aperçu** de 3 à 6 secondes (`serveur/videos-effets.ts`,
  route `GET /api/effets/:id/video?format=`, outil MCP `video_effet`). Elle est calculée la
  première fois qu'on la demande (une à la fois, quelques secondes), puis gardée dans
  `.cache/videos-effets` du dossier de travail. Son nom contient une empreinte du moteur
  préparé : après l'ajout ou la modification d'un effet, les vidéos sont recalculées et les
  anciennes effacées. Ce dossier de cache peut être supprimé sans rien perdre.
- Toutes les actions de l'éditeur existent aussi pour Claude (outils `creer_projet`,
  `modifier_element`, `ajouter_element`, `supprimer_element`, `modifier_projet`,
  `importer_media`, `exporter_projet`…).

## Le moteur Remotion

- `remotion/index.ts` enregistre la racine ; `remotion/Racine.tsx` déclare les compositions
  (une composition = un type de vidéo, avec sa durée et son format).
- `remotion/polices.ts` charge toutes les polices libres avant de dessiner.
- `remotion/compositions/VideoTest.tsx` : la vidéo de test, exemple de composition animée
  (`useCurrentFrame`, `spring`, `interpolate`).
- Le moteur est « préparé » (regroupé en un seul paquet) à l'installation (et pendant la construction Docker) par
  `scripts/preparer-rendu.ts`, dans `build/moteur`.
- Pour mettre au point une composition visuellement : `npm run studio`.

## Les formats et les unités

`remotion/projet/format.ts` définit les formats (vertical, paysage, carré, portrait, sur mesure)
et les unités. La scène est toujours dessinée en **points**, avec un petit côté de 1080 points,
puis agrandie ou réduite d'un seul bloc à la taille réelle de la vidéo (`Projet.tsx`). Les
positions des éléments sont en **pourcentage** de la scène. Les effets reçoivent la taille de la
scène en points (`largeur`, `hauteur`) et ne doivent jamais supposer un format vertical.
`parFormat` permet d'ajuster un élément pour un format donné (`projetPourFormat` dans `schema.ts`).

## Le format de projet

Une vidéo est décrite par un fichier JSON dans `projets/` (exemple : `remotion/projet/exemple.ts`).
Le format est défini une seule fois, avec `zod`, dans `remotion/projet/schema.ts` : le serveur,
le moteur et le MCP l'utilisent tous. Un projet contient sa durée, son fond, sa musique et une
liste d'**éléments** (texte, image, vidéo ou effet) posés sur des **pistes** : plus la piste
est haute, plus l'élément est devant. Chaque élément peut avoir une entrée, une sortie, des
mouvements continus et des filtres.

- `remotion/projet/verifier.ts` vérifie un projet en entier (format + effets bien utilisés).
- `remotion/projet/Projet.tsx` est la composition « Projet » qui joue n'importe quel projet ;
  sa durée est calculée à partir du projet (`calculateMetadata`).
- `remotion/projet/ElementRendu.tsx`, `Texte.tsx` et `combiner.ts` dessinent un élément et
  combinent ses animations à chaque image.
- `remotion/projet/demonstration.ts` fabrique un petit projet qui montre un effet (aperçus, planche).

## Les effets

Chaque effet est un dossier `remotion/effets/<identifiant>/` avec deux fichiers :

- `fiche.ts` : nom, description, famille, réglages (schéma `zod` avec valeurs par défaut).
  Sans JSX, pour que le serveur et le MCP puissent la lire.
- `dessin.tsx` : ce que fait l'effet. Quatre genres :
  - **animation** : une fonction `calculer` qui renvoie un décalage, une échelle, une
    opacité, une découpe… selon l'avancement (entrées, sorties, mouvements, texte) ;
  - **filtre** : un composant `Enveloppe` qui entoure le contenu de l'élément ;
  - **calque** : un composant `Composant` dessiné comme un élément (superpositions et
    transitions en plein écran, éléments graphiques centrés sur x, y) ;
  - **caméra** : comme une animation, mais appliquée à toute la scène.

`scripts/generer-registre-effets.ts` (`npm run effets`) écrit les registres
`registre-fiches.ts` et `registre-dessins.tsx` à partir des dossiers. `remotion/effets/outils.ts`
regroupe les aides de calcul (courbes, hasard reproductible, couleurs, transitions).
Un effet ne doit jamais utiliser `Math.random()` : chaque image doit être identique d'un
rendu à l'autre, d'où `aleatoire(graine)`.

## Les polices

`polices/catalogue.json` liste 28 familles libres et leur catégorie. Les fichiers viennent des
paquets npm `@fontsource/<id>`. À l'installation (`npm install`), `scripts/copier-polices.ts`
copie les fichiers utiles (jeu de caractères latin, français compris) et les licences dans
`public/polices/`, et produit `polices.json` (pour le moteur et le MCP) et `polices.css`
(pour l'interface).

## Installation, encodage et carte graphique

- `code/installation/installer.sh` (Linux, Mac) et `code/installation/installer.ps1` (Windows) :
  Node.js de l'ordinateur s'il est assez récent, sinon la version de `version-node.txt`
  téléchargée sur nodejs.org (empreinte SHA-256 vérifiée) dans `code/installation/node` ; puis
  `npm ci`, navigateur Remotion, `npm run preparer` et création de `.env` à la racine du logiciel.
- `code/installation/demarrer.sh` et `mettre-a-jour.sh` : démarrage et mise à jour (Linux, Mac).
- Lanceurs : `Windows/*.bat` (le démarrage est écrit en `cmd`, l'installation appelle le `.ps1`),
  `Linux/*.sh` et `Mac/*.command`, qui appellent les scripts de `code/installation/` ;
  `Linux/installer-raccourci.sh` ajoute une entrée au menu. Le démarrage lance, depuis `code/`,
  `node --env-file-if-exists=../.env serveur/index.ts` avec `OUVRIR_NAVIGATEUR=1` ;
  `serveur/navigateur.ts` ouvre alors la page. Fermer la fenêtre arrête le logiciel.
- `Notice.html` est servie par le logiciel à `/notice.html` (liens « Notice » de l'accueil et
  « Aide » de l'éditeur).
- `serveur/ffmpeg.ts` : FFmpeg est celui fourni par Remotion (paquet `@remotion/compositor-*`
  du système), sauf si `FFMPEG` en désigne un autre.
- `serveur/encodage.ts` : choisit l'encodeur en faisant un vrai essai d'encodage court. NVENC
  (carte NVIDIA, pilote récent) sous Windows et Linux, VideoToolbox sur Mac, sinon x264 par le
  processeur. `serveur/export.ts` repasse par le processeur si l'encodeur matériel échoue.
- Le serveur n'écoute que sur `HOTE` (127.0.0.1 par défaut).

## Installation Docker (facultative)

Tout est dans `docker/` : `Dockerfile` (construit à partir du dossier `code`, en amd64 et arm64, il utilise aussi le
FFmpeg de Remotion), `docker-compose.yml` (port 3000 ouvert seulement sur ce PC, `HOTE=0.0.0.0`
dans le conteneur, dossier de travail branché sur `/donnees`), `docker-compose.gpu.yml` (carte
NVIDIA, avec `NVIDIA_DRIVER_CAPABILITIES` contenant `video`, sans quoi NVENC est absent) et ses
lanceurs. Les commandes s'écrivent
`docker compose --project-directory . -f docker/docker-compose.yml …` depuis la racine. Sous
Linux, le conteneur tourne avec l'identité de l'utilisateur (`UID_HOTE`/`GID_HOTE` dans `.env`).

## Tests

Les tests unitaires (Vitest) sont dans `tests/`. Ils couvrent : choix de l'encodeur et
arguments FFmpeg (musique comprise), médias, renommage des images, projets (création,
modifications, sauvegardes, sécurité des noms), format de projet et vérification, calcul des
animations, découpage du texte, logique de l'éditeur (historique, timeline, modifications, ajustements par format, formulaires générés pour chaque effet), outils MCP (avec un vrai client MCP branché en mémoire),
polices, et **chaque effet** : fiche cohérente, réglages par défaut valides, calcul sans
erreur du début à la fin, projet de démonstration valide.
`npm run verifier` vérifie que les registres d'effets sont à jour, puis les types, puis lance
les tests. `npm run planche` produit une image de chaque effet pour un contrôle visuel.

## Feuille de route

| Étape | Contenu | État |
| --- | --- | --- |
| 0 | Socle Docker, NVENC, interface d'accueil, médias, polices, premier MCP, tests | fait (à valider sur le PC) |
| 1 | Format de projet (fichier texte), moteur de projet, export d'un projet avec musique, image d'aperçu par le MCP | fait |
| 2 | Éditeur : timeline à pistes, aperçu en direct (Remotion Player), réglages, annuler/rétablir | fait |
| 3 | Texte : couleurs dans une ligne, styles Accroche et Narration, animations, zone sûre | à faire |
| 4 | Système de modules d'effets et grande bibliothèque d'effets | fait en avance (95 effets) ; effets perso à venir |
| 5 | Modèles de série, écran de fin (appel à l'action) et carton d'épisode réutilisables | à faire |
| 6 | Contrôles avant export et planche de 3 images | à faire |
| 7 | Recette sur de vraies vidéos, guide d'utilisation | à faire |
