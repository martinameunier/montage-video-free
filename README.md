# Logiciel de montage

Logiciel de montage vidéo simple, généraliste et évolutif pour les vidéos courtes des réseaux
sociaux et du web, quel que soit le sujet et le format : vertical 9:16, paysage 16:9, carré,
portrait 4:5 ou sur mesure (jusqu'à la 4K). Il tourne sur ton ordinateur, sans abonnement
ni compte, s'utilise dans ton navigateur, et Claude peut le piloter grâce à son serveur MCP.

Ce que tu peux faire avec :

- monter tes vidéos dans un **éditeur visuel** : aperçu en direct, timeline à pistes, textes,
  photos, vidéos, musique, annuler / rétablir, export MP4 ;
- choisir parmi **95 effets** (entrées, sorties, mouvements, filtres, superpositions, éléments
  graphiques, transitions, caméra), chacun avec sa vidéo d'aperçu, et **28 polices libres** ;
- laisser **Claude** créer, modifier, prévisualiser et exporter les mêmes projets grâce au
  serveur MCP intégré (facultatif).

Il fonctionne sous **Windows**, **Linux** (Ubuntu…) et **Mac** à puce Apple. Une carte graphique
NVIDIA accélère les exports, mais n'est pas nécessaire.

> **Partage gratuit, sans assistance.** Ce logiciel est partagé tel quel, gratuitement, sous
> [licence MIT](LICENSE). Il n'y a ni support garanti ni suivi des demandes : la documentation
> ci-dessous est faite pour que tu puisses l'installer et le faire évoluer seul.
>
> **À savoir avant de l'utiliser** : le moteur d'animation, [Remotion](https://www.remotion.dev/license),
> est gratuit pour les particuliers et les structures de 3 personnes au plus ; au-delà, une
> licence Remotion payante est obligatoire. Voir [Licences](#licences).

## Installation

Le guide complet, pas à pas, pour un ordinateur où rien n'est installé :
**[docs/INSTALLATION.md](docs/INSTALLATION.md)** (Windows, Ubuntu, Mac, carte graphique,
réglages, mise à jour, désinstallation, dépannage).

En bref :

1. Télécharge ce dépôt (**Code > Download ZIP**, ou `git clone`).
2. Lance une fois `Windows/Installer.bat`, `Linux/installer.sh` ou `Mac/Installer.command`. Il récupère tout ce qu'il faut (Node.js compris) dans le dossier du logiciel, sans
   droits administrateur, en quelques minutes.
3. Lance `Demarrer` dans le dossier de ton système : le logiciel s'ouvre sur
   http://localhost:3000. Ferme sa fenêtre pour l'arrêter.

Une installation avec Docker reste possible (dossier `docker/`, voir le guide).

Tes vidéos exportées arrivent dans le dossier `exports` du logiciel ; tes projets et médias sont
rangés dans `Documents/Montage`.

## L'éditeur visuel

Sur la page d'accueil, clique sur **Ouvrir l'éditeur** (ou va sur http://localhost:3000/editeur.html).
Crée un projet (nom, format, durée) ou ouvre-en un.

| Zone | Ce qu'on y fait |
| --- | --- |
| En haut | Retour aux projets, **Annuler** / **Rétablir**, état de l'enregistrement, **▶ Visionner** (tout le montage en plein écran, avec le son, en boucle ; le curseur se déplace sans arrêter la lecture ; `Échap` ou **Fermer** pour revenir), **Exporter la vidéo** (avec la progression puis le lien du fichier) |
| À gauche | La bibliothèque : **Texte** (nouveau texte), **Médias** (tes photos, vidéos et musiques ; clique ou dépose des fichiers pour les importer), **Effets** (neige, cadres, transitions, caméra… avec une recherche) |
| Au centre | L'aperçu en direct, calculé par le même moteur que l'export. La poignée ronde déplace l'élément sélectionné. |
| À droite | Les propriétés de l'élément sélectionné : contenu, temps et position, apparition, disparition, mouvements, filtres et leurs réglages. Sans sélection : les réglages du projet (nom, durée, format, fond, musique). |
| En bas | La timeline : une ligne par piste (la plus haute passe devant). Glisse une barre pour la déplacer (aussi d'une piste à l'autre), ses bords pour la raccourcir ; elles s'aimantent aux autres. Clique sur la règle pour te placer. |

Un clic sur un objet de la bibliothèque l'ajoute à la tête de lecture ; tu peux aussi le faire
glisser sur la timeline, à l'endroit et sur la piste voulus.

**Voir un effet en vidéo** : survole un effet dans la bibliothèque, ou clique sur « Voir l'effet
en vidéo » dans les réglages d'une apparition, d'un mouvement ou d'un filtre. La vidéo est
calculée la première fois (quelques secondes), puis elle s'affiche tout de suite. Elle est dans
le format du projet ouvert.

**Tout s'enregistre tout seul** quelques instants après chaque changement. Le projet est
vérifié à chaque fois ; s'il y a un problème (par exemple une saisie incomplète), l'éditeur
l'indique et n'enregistre pas tant qu'il n'est pas corrigé. Les versions précédentes sont
gardées dans `projets/.sauvegardes` (une toutes les 2 minutes pendant que tu travailles).

**Voir le montage se construire** : quand Claude modifie le projet ouvert par le MCP (ou quand
tu le modifies dans une autre fenêtre), l'éditeur se met à jour tout seul, sans recharger la
page, et l'aperçu continue de jouer. La barre du haut indique « Mis à jour de l'extérieur » ;
`Ctrl + Z` annule ce changement comme les tiens. Les médias importés par Claude apparaissent
aussi tout de suite dans la bibliothèque.

**Raccourcis** : `V` visionner tout le montage, `Ctrl + Z` annuler, `Ctrl + Maj + Z` ou `Ctrl + Y` rétablir, `Suppr`
supprimer l'élément, `Ctrl + D` le dupliquer, `Espace` lecture / pause, `Échap` désélectionner
(sur Mac, `Cmd` à la place de `Ctrl`).

**Formats** : change le format dans les réglages du projet, tout s'adapte. Si un élément doit
être placé autrement dans un format précis, coche **Modifier seulement en format …** avant de
le déplacer ou de le régler : le changement ne vaudra que pour ce format (voir
[Les formats](#les-formats)).

## Laisser Claude piloter le logiciel (MCP)

Le logiciel expose un serveur MCP à l'adresse `http://localhost:3000/mcp`, joignable seulement
depuis ton PC. Outils disponibles :

| Outil | Ce qu'il fait |
| --- | --- |
| `etat_systeme` | Version, encodeur utilisé, état du dossier de travail |
| `lister_polices` | Les polices libres, par catégorie |
| `importer_media` | Ajoute une photo, une musique ou une vidéo (depuis une adresse web ou un fichier en base64) |
| `lister_medias` | Liste la bibliothèque de médias |
| `lister_effets` | Liste les effets (par famille ou par mot-clé, avec leurs réglages si besoin) |
| `decrire_effet` | Tout sur un effet : où l'utiliser et ses réglages |
| `apercu_effet` | Image d'un effet appliqué à un exemple |
| `video_effet` | Vidéo de quelques secondes qui montre un effet (adresse à ouvrir dans le navigateur) |
| `aide_format_projet` | Explique le format d'un projet (coordonnées, pistes, effets) |
| `lister_projets`, `lire_projet` | Liste et lit les projets |
| `creer_projet`, `remplacer_projet`, `modifier_projet` | Crée un projet, le remplace entièrement ou change ses réglages (durée, fond, musique) |
| `ajouter_element`, `modifier_element`, `supprimer_element` | Modifie le contenu d'un projet élément par élément |
| `verifier_projet` | Vérifie un projet (format, effets, médias manquants) |
| `apercu_image` | Image de la vidéo à une seconde donnée |
| `exporter_projet` | Exporte le projet en MP4 (avec sa musique) |
| `exporter_video_test` | Exporte la vidéo de test et renvoie le nom du fichier |

Chaque modification d'un projet garde l'ancienne version dans `projets/.sauvegardes`
(les 20 dernières), pour pouvoir revenir en arrière.

Exemple de demande à Claude : « Crée un short de 15 s avec la photo
`paysage.png` en fond, le titre en Bangers qui apparaît avec un tampon, de la neige, et une
transition iris bleue à la fin. Montre-moi l'image à 2 s puis exporte. »

Pour le brancher (le logiciel doit être lancé), voir aussi
[docs/INSTALLATION.md](docs/INSTALLATION.md#10-brancher-claude-mcp) :

- **Claude Code** : `claude mcp add --transport http montage-video http://localhost:3000/mcp`
- **Claude Desktop** : dans *Réglages > Développeur > Modifier la configuration*, ajoute :

  ```json
  {
    "mcpServers": {
      "montage-video": { "command": "npx", "args": ["-y", "mcp-remote", "http://localhost:3000/mcp"] }
    }
  }
  ```

  (nécessite Node.js ; redémarre Claude Desktop ensuite.)
- **Sous Ubuntu et sur Mac** : Claude Code se branche avec la même commande ; Claude Desktop pour
  Mac avec la même configuration que sous Windows.

## Les formats

Chaque projet choisit son format : `vertical` (1080 × 1920, TikTok, Reels, Shorts), `paysage`
(1920 × 1080, YouTube), `carre` (1080 × 1080), `portrait` (1080 × 1350) ou une taille sur mesure,
à 24, 25, 30, 50 ou 60 images par seconde.

Tout s'adapte au format, parce que le projet ne parle jamais en pixels :

- les **positions** sont en pourcentage (x = 50, y = 50 : le centre, dans tous les formats) ;
- les **tailles** sont en points, et le petit côté de la vidéo mesure toujours 1080 points.
  Un texte de 80 points garde donc la même taille relative en vertical, en paysage ou en 4K ;
- une image ou une vidéo peut occuper **tout l'écran** (`pleinEcran`), quel que soit le format ;
- les effets s'adaptent aussi (centres en %, bandes cinéma proportionnelles, écran partagé
  côte à côte en paysage et l'un au-dessus de l'autre en vertical…).

On peut donc changer le format d'un projet existant. Si la mise en page doit être différente
dans un format (un format moins haut laisse moins de place), chaque élément accepte des
ajustements par format, par exemple `"parFormat": { "paysage": { "y": 15, "taille": 60 } }`.

## Les effets

Le logiciel contient 95 effets, rangés en familles : entrées et sorties (fondu, pop, tampon,
glitch, néon…), animations de texte (machine à écrire, mot par mot, barré), mouvements continus
(flottement, pulsation, battement de cœur…), filtres (lueur, sépia, duotone, pixeliser…),
superpositions plein écran (traits de vitesse manga, trame, neige, braises, éclairs, bandes
cinéma…), éléments graphiques (onomatopée, tampon encreur, bulle de dialogue, boîte de dialogue
de jeu, sondage, notification, fiche personnage, carton d'épisode…), transitions (iris, rideau,
encre, pixels, glitch…) et effets de caméra (secousse, zoom, travelling).

Pour les voir tous d'un coup d'œil, dans le dossier `code` : `npm run planche` (après `npm run preparer`), puis ouvre
`donnees/planche-effets/index.html`.

## Pour aller plus loin

- [docs/INSTALLATION.md](docs/INSTALLATION.md) : installation complète, réglages, dépannage.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) : comment le logiciel est construit, feuille de route.
- [docs/MAINTENANCE.md](docs/MAINTENANCE.md) : travailler sur le code, ajouter un effet, une police ou un outil MCP.
- [docs/LICENCES-TIERS.md](docs/LICENCES-TIERS.md) : licences de tous les composants.
- [AGENTS.md](AGENTS.md) : règles à suivre par les assistants IA qui modifient le projet.

## Licences

- **Ce logiciel** : [licence MIT](LICENSE). Tu peux l'utiliser, le modifier et le partager
  librement, en gardant la mention de l'auteur et la licence. Il est fourni sans garantie.
- **Remotion** (moteur d'animation et lecteur de l'éditeur) : [Remotion License](https://www.remotion.dev/license),
  gratuite pour les particuliers, les associations et les entreprises de 3 personnes au plus ;
  licence entreprise obligatoire au-delà.
- **Node.js** : licence MIT, téléchargé depuis nodejs.org pendant l'installation.
- **FFmpeg** : fourni avec Remotion, téléchargé pendant l'installation. **Polices** : SIL Open Font License 1.1
  ou Apache 2.0. Autres bibliothèques : MIT, BSD, Apache 2.0, ISC…

Le détail est dans [docs/LICENCES-TIERS.md](docs/LICENCES-TIERS.md).
